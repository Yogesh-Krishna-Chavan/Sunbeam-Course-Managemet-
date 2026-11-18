from datetime import datetime, timedelta
import bcrypt, jwt
from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.core.config import Settings, get_settings
from app.core.database import get_session
from app.core.errors import AppError
from app.core.security import current_claims
from app.models.staff import Role, Staff, User

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
class Credentials(BaseModel): model_config=ConfigDict(extra="forbid"); email:str=Field(min_length=3,max_length=254); password:str=Field(min_length=1,max_length=128)
def issue(session, user, settings):
    access=jwt.encode({"sub":str(user.id),"role":user.role,"iss":settings.jwt_issuer,"aud":settings.jwt_audience,"exp":datetime.utcnow()+timedelta(seconds=settings.access_token_ttl_seconds)},settings.jwt_secret,algorithm="HS256")
    session.commit(); return {"accessToken":access,"tokenType":"Bearer","expiresIn":settings.access_token_ttl_seconds}
@router.post("/login")
def login(body:Credentials, session:Session=Depends(get_session), settings:Settings=Depends(get_settings)):
    user=session.execute(select(User.id,User.email,User.password_hash,Role.code.label("role")).join(Role).where(User.email==body.email.lower(),User.is_active==True)).mappings().first()
    if not user or not bcrypt.checkpw(body.password.encode(),user.password_hash.encode()): raise AppError(401,"INVALID_CREDENTIALS","Email or password is incorrect.")
    session.execute(update(User).where(User.id==user.id).values(last_login_at=datetime.utcnow())); return {"success":True,"data":issue(session,user,settings)}
@router.post("/logout",status_code=204)
def logout(_claims:dict=Depends(current_claims)):
    pass
@router.get("/me")
def me(claims:dict=Depends(current_claims),session:Session=Depends(get_session)):
    row=session.execute(select(User.id,User.email,Role.code.label("role"),User.is_active.label("isActive"),Staff.id.label("staffId"),Staff.employee_code.label("employeeCode"),Staff.first_name.label("firstName"),Staff.last_name.label("lastName")).join(Role).outerjoin(Staff).where(User.id==int(claims["sub"]))).mappings().first()
    if not row: raise AppError(404,"USER_NOT_FOUND","User not found.")
    data=dict(row); data["id"]=str(data["id"]); data["staffId"]=str(data["staffId"]) if data["staffId"] else None; return {"success":True,"data":data}
