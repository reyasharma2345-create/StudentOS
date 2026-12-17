import hashlib, hmac, os, secrets, sqlite3, time
from pathlib import Path
from contextlib import closing
from fastapi import APIRouter, Request, Response, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import Session
from sqlalchemy.pool import NullPool

root = Path(os.getenv("STUDENTOS_DATA", Path(__file__).parent / "data")).resolve()
root.mkdir(parents=True, exist_ok=True)
router = APIRouter()

def accounts():
    return sqlite3.connect(root / "accounts.db", timeout=10)

with closing(accounts()) as con:
    con.executescript("""
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, salt BLOB, password BLOB);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid INTEGER, expires INTEGER);
    """)

class Login(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=10, max_length=256)

def derive(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=32768, r=8, p=1, maxmem=67108864)

def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()

@router.post("/auth/register")
@router.post("/auth/login")
def login(body: Login, request: Request, response: Response):
    email = body.email.lower()
    with closing(accounts()) as con, con:
        if request.url.path.endswith("register"):
            salt = os.urandom(16)
            try:
                uid = con.execute("INSERT INTO users(email,salt,password) VALUES(?,?,?)",
                                  (email,salt,derive(body.password,salt))).lastrowid
            except sqlite3.IntegrityError:
                raise HTTPException(409, "Email already registered")
        else:
            row = con.execute("SELECT id,salt,password FROM users WHERE email=?", (email,)).fetchone()
            if not row or not hmac.compare_digest(row[2],derive(body.password,row[1])):
                raise HTTPException(401, "Check your email and password")
            uid = row[0]
        token = secrets.token_urlsafe(32)
        con.execute("DELETE FROM sessions WHERE expires<=? OR token=?", (time.time(),digest(request.cookies.get("sid",""))))
        con.execute("INSERT INTO sessions VALUES(?,?,?)",(digest(token),uid,time.time()+604800))
        response.set_cookie("sid",token,httponly=True,samesite="strict",max_age=604800,secure=request.url.scheme=="https")
    return {"email":email}

@router.post("/auth/logout")
def logout(request: Request,response: Response):
    with closing(accounts()) as con, con:
        con.execute("DELETE FROM sessions WHERE token=?", (digest(request.cookies.get("sid","")),))
    response.delete_cookie("sid")
    return {"ok":True}

@router.get("/auth/me")
def identity(request: Request):
    with closing(accounts()) as con:
        row = con.execute("SELECT uid,email FROM sessions JOIN users ON users.id=uid WHERE token=? AND expires>?",
                          (digest(request.cookies.get("sid","")), time.time())).fetchone()
    if not row:
        raise HTTPException(401,"Sign in first")
    return {"id":row[0],"email":row[1]}

def get_db(user=Depends(identity)):
    path = root / f"student-{user['id']}.db"
    engine = create_engine(f"sqlite:///{path}",poolclass=NullPool,connect_args={"check_same_thread":False,"timeout":10})
    @event.listens_for(engine,"connect")
    def setup(conn, _):
        conn.execute("PRAGMA foreign_keys=ON")
        if conn.execute("PRAGMA user_version").fetchone()[0] < 2:
            conn.executescript(Path(__file__).with_name("schema.sql").read_text())
    with Session(engine) as db:
        yield db

@router.get("/preferences")
def preferences(db=Depends(get_db)):
    import json
    return json.loads(db.scalar(text("SELECT payload FROM preferences WHERE id=1")) or "{}")

@router.put("/preferences")
def save_preferences(body:dict,db=Depends(get_db)):
    import json
    db.execute(text("INSERT OR REPLACE INTO preferences VALUES(1,:data)"),{"data":json.dumps(body)})
    db.commit()
    return {"ok":True}

