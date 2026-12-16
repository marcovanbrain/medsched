import os, tempfile, secrets
from pathlib import Path
from fastapi.testclient import TestClient
import server
import office

assert not server.url, "Use only local SQLite for this test"
folder = tempfile.TemporaryDirectory()
old = os.getcwd()
os.chdir(folder.name)

def call(c,a="read",status=200,v=-1,**kw):
    r=c.post("/api/office",json={"action":a,"fields":kw,"version":v},headers={"x-office":"1"})
    assert r.status_code==status,(a,r.status_code,r.text)
    return r.json()

def account(invite=""):
    c=TestClient(server.app)
    seed=call(c,"seed")["seed"]
    login=secrets.token_hex(6)
    fields=dict(login=login,password=secrets.token_hex(12),seed=seed,name="Teste",invite=invite,code=office.otp(seed,office.now()//30))
    call(c,"register",**fields)
    call(c,"login",400,**fields)
    return c,fields

def add(c,kind,**kw):
    call(c,kind,v=call(c)["version"],**kw)
    return call(c)[kind][-1]["id"]

def employee(role,link=""):
    inv=call(a,"invite",role=role,link=link)["invite"]
    c,f=account(inv)
    call(c,"register",400,**f)
    return c

a,creds=account()
b,_=account()
unit=add(a,"units",name="Centro",city="Curitiba")
spec=add(a,"specialties",name="Pediatria")
doc=add(a,"doctors",name="Teste",crm="PR-123",unit=unit,specialty=spec)
assert not call(b)["doctors"]
call(b,"doctors",404,v=0,name="Teste",crm="PR-222",unit=unit,specialty=spec)
call(a,"units",409,v=0,name="Antiga",city="Curitiba")
front=employee("Recepção")
call(front,"units",403,v=3,name="Outra",city="Recife")
p=add(front,"patients",name="Paciente A",reference="P01")
p2=add(front,"patients",name="Paciente B",reference="P02")
visit=add(front,"visits",patient=p,doctor=doc)
call(front,"visits",409,v=6,patient=p,doctor=doc)
nurse=employee("Enfermagem")
dr=employee("Médico",doc)
patient=employee("Paciente",p2)
support=employee("Suporte")
assert len(call(dr)["patients"])==1
assert not call(patient)["visits"] and not call(support)["patients"]
call(patient,"advance",403,v=6,id=visit)
call(nurse,"advance",v=6,id=visit)
call(dr,"advance",v=7,id=visit)
assert call(a)["visits"][0]["status"]=="Concluído"
call(front,"logout")
call(front,status=401)
clock=office.now
office.now=lambda:clock()+901
call(a,status=401)
creds["code"]=office.otp(creds["seed"],office.now()//30)
call(a,"login",**creds)
assert call(a)["role"]=="Administrador"
os.chdir(old)
folder.cleanup()
print("OK: MFA, replay, login, logout, idle expiry, 6 roles, tenant isolation, invites, concurrency, records, check-in, queue")

