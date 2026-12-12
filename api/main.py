import os,json,time,secrets,hashlib
from typing import Literal
from fastapi import FastAPI,Depends,HTTPException,Header
from pydantic import BaseModel,Field
from sqlalchemy import create_engine,String,JSON,select
from sqlalchemy.orm import DeclarativeBase,Mapped,mapped_column,Session
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from celery import Celery
from redis import Redis
from cloud import forecast,discover

app=FastAPI(title="Nephora")
engine=create_engine(os.environ["DB"],pool_pre_ping=True)
cache=Redis.from_url("redis://redis",decode_responses=True)
worker=Celery("main",broker="redis://redis/1")
ph=PasswordHasher()
class Base(DeclarativeBase): pass
class User(Base):
    __tablename__="users"
    name:Mapped[str]=mapped_column(String(80),primary_key=True)
    password:Mapped[str]=mapped_column(String(200))
    role:Mapped[str]=mapped_column(String(30))
class Event(Base):
    __tablename__="events"
    id:Mapped[int]=mapped_column(primary_key=True)
    data:Mapped[dict]=mapped_column(JSON)
def db():
    with Session(engine) as s: yield s
class Credentials(BaseModel):
    name:str=Field(pattern=r"^[a-z0-9._@-]{3,80}$")
    password:str=Field(min_length=12,max_length=128)
@app.post("/api/register")
def register(c:Credentials,s=Depends(db)):
    if s.get(User,c.name): raise HTTPException(409)
    s.add(User(name=c.name,password=ph.hash(c.password),role="Viewer"))
    s.commit()
    return True
@app.post("/api/login")
def login(c:Credentials,s=Depends(db)):
    key="limit:"+c.name
    if cache.incr(key)==1: cache.expire(key,60)
    if int(cache.get(key) or 0)>8: raise HTTPException(429)
    u=s.get(User,c.name)
    try:
        if not u: raise HTTPException(401)
        ph.verify(u.password,c.password)
    except VerifyMismatchError: raise HTTPException(401)
    token=secrets.token_urlsafe(32)
    cache.setex(hashlib.sha256(token.encode()).hexdigest(),3600,u.name)
    return token
def user(authorization:str=Header(""),s=Depends(db)):
    key=hashlib.sha256(authorization.removeprefix("Bearer ").encode()).hexdigest()
    name=cache.get(key)
    if not name: raise HTTPException(401)
    return s.get(User,name)
@app.post("/api/logout")
def logout(authorization:str=Header("")):
    cache.delete(hashlib.sha256(authorization.removeprefix("Bearer ").encode()).hexdigest())
data=json.load(open("data.json"))
@worker.task
def refresh():
    cache.set("forecast",json.dumps(forecast(data["daily"])))
worker.conf.beat_schedule={"forecast":{"task":refresh.name,"schedule":300}}
@app.get("/api/state")
def state(u=Depends(user),s=Depends(db)):
    return dict(**data,name=u.name,role=u.role,users={v.name:v.role for v in s.scalars(select(User))} if u.role=="Administrator" else {},events=[e.data for e in s.scalars(select(Event).order_by(Event.id.desc()))],model=json.loads(cache.get("forecast") or "null") or forecast(data["daily"]))
class Action(BaseModel):
    kind:Literal["Budget","Threshold","Resolve","Accept","Role","Acknowledge"]
    target:str=Field(max_length=100)
    value:str=Field(max_length=40)
@app.post("/api/events")
def record(a:Action,u=Depends(user),s=Depends(db)):
    needed="Financial Analyst" if a.kind=="Budget" else "Cloud Engineer"
    if u.role!="Administrator" and (a.kind=="Role" or u.role!=needed): raise HTTPException(403)
    if a.kind=="Role":
        v=s.get(User,a.target)
        if not v or v==u or a.value not in ["Administrator","Viewer","Financial Analyst","Cloud Engineer"]: raise HTTPException(400)
        v.role=a.value
    if a.kind in ["Budget","Threshold"] and (not a.value.isdecimal() or not 0<int(a.value)<= (100 if a.kind=="Threshold" else 10000000)): raise HTTPException(400)
    s.add(Event(data=dict(**a.model_dump(),actor=u.name,at=int(time.time()*1000))))
    s.commit()
    return True
@app.get("/api/live")
def live(u=Depends(user)):
    if u.role!="Administrator" or os.getenv("LIVE")!="enabled": raise HTTPException(403)
    return discover(os.getenv("AWS_REGION","us-east-1"),os.getenv("ROLE_ARN"),include_metrics=os.getenv("METRICS")=="enabled",include_costs=os.getenv("BILLING")=="enabled")
if __name__=="__main__":
    Base.metadata.create_all(engine)
    with Session(engine) as s:
        if not s.get(User,"admin"):
            s.add(User(name="admin",password=ph.hash(os.environ["ADMIN"]),role="Administrator"))
            s.commit()
