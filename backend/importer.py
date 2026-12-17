import io
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import text
from database import get_db
from syllabus_parser import parse_syllabus
from pypdf import PdfReader

router = APIRouter()

@router.post("/syllabus/upload")
def preview(file:UploadFile=File(...), db=Depends(get_db)):
    data=file.file.read(10_000_001)
    if len(data)>10_000_000 or not data.startswith(b"%PDF-"):
        raise HTTPException(400,"Choose a PDF under 10 MB.")
    try:
        reader=PdfReader(io.BytesIO(data))
        if len(reader.pages)>100:
            raise ValueError()
        raw="\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception:
        raise HTTPException(422,"Use an unlocked PDF with up to 100 pages.")
    if not raw.strip():
        raise HTTPException(422,"No selectable text found. Enter topics manually.")
    courses=parse_syllabus(raw)["courses"]
    return {"courses":courses,"text":raw[:50000]}

class Unit(BaseModel):
    unit_name:str=Field(min_length=1,max_length=300)
    topics:list[str]=Field(min_length=1,max_length=300)

class Course(BaseModel):
    name:str=Field(min_length=1,max_length=200)
    units:list[Unit]=Field(min_length=1,max_length=100)

@router.post("/syllabus/import")
def add(course:Course,db=Depends(get_db)):
    name=course.name.strip()
    db.execute(text("INSERT INTO subjects(name) VALUES(:n) ON CONFLICT(name) DO NOTHING"),{"n":name})
    sid=db.scalar(text("SELECT id FROM subjects WHERE name=:n"),{"n":name})
    start=db.scalar(text("SELECT COALESCE(MAX(unit_number),0) FROM syllabus_units WHERE subject_id=:s"),{"s":sid})
    for i,unit in enumerate(course.units,1):
        uid=db.scalar(text("INSERT INTO syllabus_units(subject_id,unit_number,unit_name) VALUES(:s,:i,:n) RETURNING id"),
                      {"s":sid,"i":start+i,"n":unit.unit_name.strip()})
        if not unit.unit_name.strip() or any(not t.strip() for t in unit.topics):
            raise HTTPException(422,"Fill in all units and topics.")
        db.execute(text("INSERT INTO syllabus_topics(unit_id,topic_name) VALUES(:u,:t)"),
                   [{"u":uid,"t":t.strip()} for t in dict.fromkeys(unit.topics)])
    db.commit()
    return {"subject_id":sid}

