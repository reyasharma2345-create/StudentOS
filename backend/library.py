import io, re
from fastapi import APIRouter, Depends, UploadFile, HTTPException
from pypdf import PdfReader
from sqlalchemy import text
from database import get_db

library=APIRouter()

@library.get("/notes")
def list_notes(db=Depends(get_db)):
    return [dict(r) for r in db.execute(text("SELECT id,title FROM notes ORDER BY id DESC")).mappings()]

@library.post("/notes")
def upload(file:UploadFile,db=Depends(get_db)):
    data=file.file.read(10_000_001)
    if len(data)>10_000_000:
        raise HTTPException(413,"Max file size is 10 MB")
    try:
        if data.startswith(b"%PDF-"):
            reader=PdfReader(io.BytesIO(data))
            if len(reader.pages)>100: raise ValueError()
            pages=[p.extract_text() or "" for p in reader.pages]
        elif file.filename.lower().endswith(".txt"):
            pages=[data.decode("utf-8")]
        else: raise ValueError()
    except Exception:
        raise HTTPException(422,"Use a UTF-8 text file or a PDF with up to 100 pages.")
    chunks=[]
    for page,raw in enumerate(pages,1):
        clean=" ".join(raw.split())
        for start in range(0,len(clean),850):
            chunks.append({"p":page,"body":clean[start:start+1000]})
    if not chunks or len(chunks)>1500:
        raise HTTPException(422,"No text found or document too large.")
    uid=db.scalar(text("INSERT INTO notes(title) VALUES(:t) RETURNING id"),{"t":file.filename[:200]})
    db.execute(text("INSERT INTO passages(note,page,body) VALUES(:n,:p,:body)"),[dict(c,n=uid) for c in chunks])
    db.commit()
    return {"id":uid}

@library.delete("/notes/{uid}")
def remove(uid:int,db=Depends(get_db)):
    db.execute(text("DELETE FROM notes WHERE id=:id"),{"id":uid})
    db.commit()
    return {"ok":True}

def search_notes(query,db):
    terms=set(re.findall(r"\w{3,}",query.lower()))-set("can what when how the are about explain from notes please this that with".split())
    if not terms:return []
    ranked=[]
    for title,page,body in db.execute(text("SELECT title,page,body FROM notes JOIN passages ON note=notes.id")):
        words=set(re.findall(r"\w+",body.lower()))
        score=len(words&terms)
        if score:
            ranked.append((score,f"{title} · p. {page}",body))
    return sorted(ranked,reverse=True)[:3]

@library.get("/history")
def history(db=Depends(get_db)):
    import json
    return json.loads(db.scalar(text("SELECT payload FROM preferences WHERE id=2")) or "[]")

@library.put("/history")
def save_history(body:list[dict],db=Depends(get_db)):
    import json
    db.execute(text("INSERT OR REPLACE INTO preferences VALUES(2,:payload)"),{"payload":json.dumps(body[-80:])})
    db.commit()
    return {"ok":True}

