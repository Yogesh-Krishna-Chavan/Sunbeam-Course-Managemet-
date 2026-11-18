from datetime import date
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.core.database import get_session
from app.core.errors import AppError
from app.core.security import require_admin
from app.models.course import Course, Module

router=APIRouter(prefix='/api/v1',tags=['courses'])
class CourseBody(BaseModel):
 model_config=ConfigDict(extra='forbid'); code:str|None=Field(None,max_length=50); name:str|None=Field(None,max_length=200); description:str|None=None; startDate:date|None=None; endDate:date|None=None; status:str|None=None
 @model_validator(mode='after')
 def dates(self):
  if self.startDate and self.endDate and self.endDate<self.startDate: raise ValueError('endDate must be on or after startDate.')
  return self
class ModuleBody(BaseModel):
 model_config=ConfigDict(extra='forbid'); code:str|None=Field(None,max_length=50); name:str|None=Field(None,max_length=200); description:str|None=None; plannedHours:float|None=Field(None,ge=0); sequenceNo:int|None=Field(None,ge=1); status:str|None=None
def c(x): return {'id':str(x.id),'code':x.code,'name':x.name,'description':x.description,'startDate':x.start_date,'endDate':x.end_date,'status':x.status,'createdAt':x.created_at,'updatedAt':x.updated_at}
def m(x): return {'id':str(x.id),'courseId':str(x.course_id),'code':x.code,'name':x.name,'description':x.description,'plannedHours':float(x.planned_hours),'sequenceNo':x.sequence_no,'status':x.status,'createdAt':x.created_at,'updatedAt':x.updated_at}
def course(session,i):
 x=session.get(Course,i)
 if not x: raise AppError(404,'COURSE_NOT_FOUND','Course not found.')
 return x
def module(session,i):
 x=session.get(Module,i)
 if not x: raise AppError(404,'MODULE_NOT_FOUND','Module not found.')
 return x
@router.get('/courses')
def courses(page:int=Query(1,ge=1),pageSize:int=Query(20,ge=1,le=100),search:str|None=None,status:str|None=None,_=Depends(require_admin),s:Session=Depends(get_session)):
 q=select(Course); filters=[]
 if search: filters.append((Course.code.like(f'%{search}%'))|(Course.name.like(f'%{search}%')))
 if status: filters.append(Course.status==status)
 total=s.scalar(select(func.count()).select_from(Course).where(*filters)); rows=s.scalars(q.where(*filters).order_by(Course.start_date.desc()).offset((page-1)*pageSize).limit(pageSize)).all(); return {'success':True,'data':[c(x) for x in rows],'meta':{'page':page,'pageSize':pageSize,'total':total,'totalPages':(total+pageSize-1)//pageSize}}
@router.post('/courses',status_code=201)
def create_course(b:CourseBody,_=Depends(require_admin),s:Session=Depends(get_session)):
 if not all([b.code,b.name,b.startDate,b.endDate]): raise AppError(422,'VALIDATION_ERROR','Invalid request.')
 x=Course(code=b.code.strip(),name=b.name.strip(),description=b.description,start_date=b.startDate,end_date=b.endDate,status=b.status or 'PLANNED');s.add(x);s.commit();s.refresh(x);return {'success':True,'data':c(x)}
@router.get('/courses/{course_id}')
def get_course(course_id:int,_=Depends(require_admin),s:Session=Depends(get_session)): return {'success':True,'data':c(course(s,course_id))}
@router.patch('/courses/{course_id}')
def update_course(course_id:int,b:CourseBody,_=Depends(require_admin),s:Session=Depends(get_session)):
 x=course(s,course_id); d=b.model_dump(exclude_unset=True); mp={'startDate':'start_date','endDate':'end_date'}
 if not d: raise AppError(422,'VALIDATION_ERROR','Invalid request.')
 for k,v in d.items(): setattr(x,mp.get(k,k),v.strip() if isinstance(v,str) and k in ('code','name') else v)
 s.commit();s.refresh(x);return {'success':True,'data':c(x)}
@router.delete('/courses/{course_id}',status_code=204)
def archive_course(course_id:int,_=Depends(require_admin),s:Session=Depends(get_session)): x=course(s,course_id);x.status='ARCHIVED';s.commit()
@router.get('/courses/{course_id}/modules')
def modules(course_id:int,_=Depends(require_admin),s:Session=Depends(get_session)): course(s,course_id);return {'success':True,'data':[m(x) for x in s.scalars(select(Module).where(Module.course_id==course_id).order_by(Module.sequence_no,Module.id)).all()]}
@router.post('/courses/{course_id}/modules',status_code=201)
def create_module(course_id:int,b:ModuleBody,_=Depends(require_admin),s:Session=Depends(get_session)):
 course(s,course_id)
 if any(getattr(b,k) is None for k in ('code','name','plannedHours','sequenceNo')): raise AppError(422,'VALIDATION_ERROR','Invalid request.')
 x=Module(course_id=course_id,code=b.code.strip(),name=b.name.strip(),description=b.description,planned_hours=b.plannedHours,sequence_no=b.sequenceNo,status=b.status or 'PLANNED');s.add(x);s.commit();s.refresh(x);return {'success':True,'data':m(x)}
@router.get('/modules/{module_id}')
def get_module(module_id:int,_=Depends(require_admin),s:Session=Depends(get_session)): return {'success':True,'data':m(module(s,module_id))}
@router.patch('/modules/{module_id}')
def update_module(module_id:int,b:ModuleBody,_=Depends(require_admin),s:Session=Depends(get_session)):
 x=module(s,module_id);d=b.model_dump(exclude_unset=True);mp={'plannedHours':'planned_hours','sequenceNo':'sequence_no'}
 if not d: raise AppError(422,'VALIDATION_ERROR','Invalid request.')
 for k,v in d.items():setattr(x,mp.get(k,k),v.strip() if isinstance(v,str) and k in ('code','name') else v)
 s.commit();s.refresh(x);return {'success':True,'data':m(x)}
@router.delete('/modules/{module_id}',status_code=204)
def archive_module(module_id:int,_=Depends(require_admin),s:Session=Depends(get_session)):x=module(s,module_id);x.status='ARCHIVED';s.commit()
