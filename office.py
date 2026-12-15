"""Isolated synthetic workspaces. No clinical records."""
import base64, hashlib, hmac, json, re, secrets, time
from datetime import datetime
from zoneinfo import ZoneInfo
from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field
from contextlib import contextmanager
from threading import Lock
from collections import defaultdict, deque

router = APIRouter(prefix="/api/office")
roles = ("Recepção", "Médico", "Enfermagem", "Suporte", "Paciente")
admin = "Administrador"
kinds = ["units", "specialties", "doctors", "patients", "visits"]
attempts = defaultdict(deque)
mutex = Lock()

def require(ok, msg="Acesso negado.", code=403):
    if not ok:
        raise HTTPException(code, msg)

def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()

def password(value, salt):
    return hashlib.scrypt(value.encode(), salt=salt.encode(), n=32768, r=8, p=1, maxmem=67108864).hex()

def otp(key, step):
    data = hmac.digest(base64.b32decode(key), step.to_bytes(8, "big"), "sha1")
    offset = data[-1] & 15
    return "%06d" % ((int.from_bytes(data[offset:offset+4], "big") & 0x7fffffff) % 1000000)

def now():
    return int(time.time())

def uid():
    return secrets.token_hex(16)

def schedule_day():
    return datetime.now(ZoneInfo("America/Sao_Paulo")).date().isoformat()

@contextmanager
def storage():
    from server import database
    with database() as q:
        for statement in [
            "CREATE TABLE IF NOT EXISTS offices (id TEXT PRIMARY KEY, version INTEGER, data TEXT)",
            "CREATE TABLE IF NOT EXISTS members (login TEXT PRIMARY KEY, org TEXT, role TEXT, link TEXT, salt TEXT, pw TEXT, seed TEXT, laststep BIGINT)",
            "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, login TEXT, created BIGINT, seen BIGINT)",
            "CREATE TABLE IF NOT EXISTS invites (token TEXT PRIMARY KEY, org TEXT, role TEXT, link TEXT, expires BIGINT)",
            "CREATE TABLE IF NOT EXISTS audit (org TEXT, actor TEXT, action TEXT, item TEXT, stamp BIGINT)"
        ]:
            q(statement, ())
        yield q

class Form(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    action: str = Field(max_length=32)
    fields: dict[str, str] = Field(default_factory=dict, max_length=14)
    version: int = -1

def guard(key):
    with mutex:
        hits = attempts[key]
        while hits and hits[0] < now()-300:
            hits.popleft()
        require(len(hits)<15, "Muitas tentativas. Aguarde cinco minutos.", 429)
        hits.append(now())

def authenticate(q, fields, action, response, request):
    login = fields.get("login","").lower().strip()
    pw = fields.get("password","")
    guard(login[:40])
    require(re.fullmatch("[a-z0-9_.-]{4,40}",login) and 12<=len(pw)<=128,
            "Use um usuário de 4 a 40 caracteres sem espaços e senha de 12 a 128 caracteres.",400)
    if action=="register":
        seed = fields.get("seed","")
        require(re.fullmatch("[A-Z2-7]{32}",seed),"Chave inválida.",400)
        salt = uid()
        invite = fields.get("invite","").strip()
        if invite:
            row = q("DELETE FROM invites WHERE token=? AND expires>? RETURNING org,role,link",(digest(invite),now())).fetchone()
            require(row,"Convite inválido ou expirado.",400)
            org,role,link = row
        else:
            name = fields.get("name","").strip()
            require(2<=len(name)<=90,"Informe o nome fictício da clínica.",400)
            org,role,link = uid(),admin,""
            data = {k:[] for k in kinds}
            data["name"]=name
            q("INSERT INTO offices VALUES (?,0,?)",(org,json.dumps(data)))
        require(q("INSERT INTO members VALUES (?,?,?,?,?,?,?,-1) ON CONFLICT DO NOTHING",
                  (login,org,role,link,salt,password(pw,salt),seed)).rowcount,"Usuário indisponível.",409)
    row = q("SELECT org, salt, pw, seed FROM members WHERE login=?",(login,)).fetchone()
    invalid = "Usuário, senha ou código inválido. Use um código novo."
    valid = hmac.compare_digest(password(pw,row[1] if row else "dummy"),row[2] if row else "-")
    require(valid,invalid,400)
    step = now()//30
    match = next((s for s in (step,step-1) if otp(row[3],s)==fields.get("code")),None)
    require(match is not None and q("UPDATE members SET laststep=? WHERE login=? AND laststep<?",(match,login,match)).rowcount,invalid,400)
    token = secrets.token_urlsafe(32)
    q("DELETE FROM sessions WHERE seen<? OR created<?",(now()-900,now()-28800))
    q("INSERT INTO sessions VALUES (?,?,?,?)",(digest(token),login,now(),now()))
    q("INSERT INTO audit VALUES (?,?,?,?,?)",(row[0],login,action,"",now()))
    response.set_cookie("office",token,secure=request.url.scheme=="https" or bool(request.headers.get("x-forwarded-proto")=="https"),httponly=True,samesite="strict",max_age=28800,path="/api/office")
    return {"ok":True}

def view(q,data,org,login,role,link,version):
    result = dict(data,login=login,role=role,version=version,day=schedule_day())
    if role==admin:
        result["team"]=[dict(login=x,role=y) for x,y in q("SELECT login,role FROM members WHERE org=? ORDER BY login",(org,))]
        result["audit"]=[dict(actor=x,action=y,stamp=z) for x,y,z in q("SELECT actor,action,stamp FROM audit WHERE org=? ORDER BY stamp DESC LIMIT 30",(org,))]
    if role=="Suporte":
        result["patients"],result["visits"]=[],[]
    if role in ("Médico","Paciente"):
        key="doctor" if role=="Médico" else "patient"
        result["visits"]=[v for v in data["visits"] if v[key]==link]
        ids={v["patient"] for v in result["visits"]}
        result["patients"]=[p for p in data["patients"] if (p["id"]==link if role=="Paciente" else p["id"] in ids)]
    if role not in (admin,"Recepção"):
        result["patients"]=[{"name":p["name"],"id":p["id"]} for p in result["patients"]]
    return result

def mutate(data,action,f,role,link):
    def field(key,minimum=1):
        value=f.get(key,"").strip()
        require(minimum<=len(value)<=90,"Confira os campos obrigatórios.",400)
        return value
    def find(kind,key):
        item=next((x for x in data[kind] if x["id"]==field(key)),None)
        require(item,"Registro não encontrado.",404)
        return item
    if action=="advance":
        require(role in (admin,"Recepção","Enfermagem","Médico"))
        v=find("visits","id")
        require(role!="Médico" or link==v["doctor"])
        transitions={"Aguardando":"Em atendimento","Em atendimento":"Concluído"}
        require(v["status"] in transitions,"Atendimento já encerrado.",409)
        v["status"]=transitions[v["status"]]
        v["updated"]=now()
        return v["id"]
    require(action in kinds and (role==admin or (role=="Recepção" and action in ("patients","visits"))))
    item={"id":uid()}
    if action=="visits":
        patient=find("patients","patient")
        doctor=find("doctors","doctor")
        require(not any(v["patient"]==patient["id"] and v["status"]!="Concluído" for v in data["visits"]),"Paciente já está na fila.",409)
        item.update(patient=patient["id"],doctor=doctor["id"],unit=doctor["unit"],status="Aguardando",day=schedule_day(),created=now(),updated=now())
    else:
        item["name"]=field("name",2)
        if action=="units":
            item["city"]=field("city",2)
        if action=="doctors":
            item.update(unit=find("units","unit")["id"],specialty=find("specialties","specialty")["id"],crm=field("crm").upper())
            require(re.fullmatch(r"[A-Z]{2}-[0-9]{1,9}",item["crm"]),"Use CRM no formato SP-12345.",400)
        if action=="patients":
            item["reference"]=field("reference",2).upper()
        key={"patients":"reference","doctors":"crm"}.get(action,"name")
        require(not any(r[key].casefold()==item[key].casefold() for r in data[action]),"Cadastro já existente.",409)
    data[action].append(item)
    return item["id"]

@router.post("")
def office(form:Form,request:Request,response:Response):
    require(request.headers.get("x-office")=="1")
    a,f=form.action,form.fields
    require(all(len(v)<=128 for v in f.values()),"Campo muito longo.",400)
    if a=="seed":
        return {"seed":base64.b32encode(secrets.token_bytes(20)).decode()}
    token=digest(request.cookies.get("office",""))
    with storage() as q:
        if a in ("register","login"):
            return authenticate(q,f,a,response,request)
        if a=="logout":
            q("DELETE FROM sessions WHERE token=?",(token,))
            response.delete_cookie("office",path="/api/office")
            return {"ok":True}
        user=q("SELECT m.org,m.login,m.role,m.link FROM members m JOIN sessions s ON m.login=s.login WHERE s.token=? AND s.seen>? AND s.created>?",(token,now()-900,now()-28800)).fetchone()
        require(user,"Entre novamente para continuar.",401)
        org,login,role,link=user
        q("UPDATE sessions SET seen=? WHERE token=?",(now(),token))
        version,raw=q("SELECT version,data FROM offices WHERE id=?",(org,)).fetchone()
        data=json.loads(raw)
        if a=="read":
            return view(q,data,org,login,role,link,version)
        if a=="invite":
            target=f.get("role")
            require(role==admin and target in roles)
            ref=""
            if target in ("Paciente","Médico"):
                ref=f.get("link","")
                require(any(x["id"]==ref for x in data["patients" if target=="Paciente" else "doctors"]),"Selecione o cadastro vinculado.",400)
            code=secrets.token_urlsafe(24)
            q("INSERT INTO invites VALUES (?,?,?,?,?)",(digest(code),org,target,ref,now()+3600))
            q("INSERT INTO audit VALUES (?,?,?,?,?)",(org,login,a,target,now()))
            return {"invite":code}
        require(form.version==version,"A lista mudou. Atualize antes de continuar.",409)
        item=mutate(data,a,f,role,link)
        require(q("UPDATE offices SET version=version+1,data=? WHERE id=? AND version=?",(json.dumps(data),org,version)).rowcount,"Atualize e tente novamente.",409)
        q("INSERT INTO audit VALUES (?,?,?,?,?)",(org,login,a,item,now()))
        return {"ok":True}

