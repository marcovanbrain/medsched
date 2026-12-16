import os, secrets, sqlite3, re
from contextlib import contextmanager
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from fastapi import FastAPI, Request, HTTPException, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict
import psycopg

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
url = os.getenv("DATABASE_URL")
doctors = [
    ("Dra. Helena Costa", "Clínica geral"),
    ("Dr. Rafael Lima", "Cardiologia"),
    ("Dra. Marina Alves", "Dermatologia"),
]

@contextmanager
def database():
    db = psycopg.connect(url) if url else sqlite3.connect("demo.db")
    try:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS bookings (owner TEXT, slot TEXT, PRIMARY KEY(owner,slot))")
            yield lambda sql, args: db.execute(sql.replace("?", "%s") if url else sql, args)
    finally:
        db.close()

def schedule():
    today = datetime.now(ZoneInfo("America/Sao_Paulo")).date()
    return {f"{i}/{day}/{time}": [name, specialty, str(day), time]
            for i, (name, specialty) in enumerate(doctors)
            for n in range(1, 10) if (day := today + timedelta(days=n)).weekday() < 5
            for time in ("08:30","09:00","10:30","13:30","15:00","16:30")}

@app.middleware("http")
async def protect(request: Request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'; base-uri 'none'"
    return response

@app.get("/health")
def health():
    with database() as query:
        query("SELECT 1", ()).fetchone()
    return {"ok": True}

@app.get("/api/agenda")
def agenda(request: Request, response: Response):
    owner = request.cookies.get("demo", "")
    if not re.fullmatch("[a-f0-9]{64}", owner):
        owner = secrets.token_hex(32)
        response.set_cookie("demo", owner, httponly=True, secure=bool(os.getenv("RAILWAY_ENVIRONMENT") or request.url.scheme=="https"), samesite="strict", max_age=28800)
    with database() as query:
        taken = [r[0] for r in query("SELECT slot FROM bookings WHERE owner=?", (owner,))]
    return [{"id": k,"doctor":v[0],"specialty":v[1],"day":v[2],"time":v[3],"booked":k in taken} for k,v in schedule().items()]

class Change(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    id: str
    book: bool

@app.post("/api/agenda")
def change(data: Change, request: Request):
    owner = request.cookies.get("demo","")
    if not re.fullmatch("[a-f0-9]{64}", owner) or request.headers.get("x-medsched") != "demo":
        raise HTTPException(403)
    if data.id not in schedule():
        raise HTTPException(409)
    with database() as query:
        if data.book:
            result = query("INSERT INTO bookings VALUES (?,?) ON CONFLICT DO NOTHING", (owner,data.id))
        else:
            result = query("DELETE FROM bookings WHERE owner=? AND slot=?", (owner,data.id))
        if not result.rowcount:
            raise HTTPException(409)
    return {"ok": True}

from office import router
app.include_router(router)
app.mount("/", StaticFiles(directory="dist", html=True))

