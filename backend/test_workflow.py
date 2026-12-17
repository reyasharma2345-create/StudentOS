import os, tempfile, unittest, sys
from pathlib import Path
from unittest.mock import patch
from io import BytesIO
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject

class Workflow(unittest.TestCase):
    def test_workspace(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ,STUDENTOS_DATA=folder,GROQ_API_KEY=""):
            from fastapi.testclient import TestClient
            from main import server, get_student_context
            from database import get_db
            c=TestClient(server)
            def call(method,path,data=None):
                r=c.request(method,"/api/"+path,json=data)
                self.assertTrue(r.is_success,(method,path,r.text[:300]))
                return r.json()
            self.assertEqual(c.get("/api/tasks").status_code,401)
            a={"email":"a@example.org","password":"a-test-password"}
            call("POST","auth/register",a)
            call("POST","subjects",{"name":"Math"})
            self.assertEqual(call("PUT","subjects/1",{"name":"Math","short_name":"M"})["short_name"],"M")
            call("POST","syllabus/import",{"name":"Math","units":[{"unit_name":"Basics","topics":["Sets","Relations"]}]})
            self.assertEqual(len(call("GET","subjects")),1)
            self.assertEqual(call("GET","subjects/1")["syllabus_topics"],2)
            self.assertEqual(len(call("GET","syllabus/1")["units"]),1)
            call("PUT","syllabus/topics/1",{"status":"completed","mastery":100})
            self.assertEqual(call("GET","progress")["progress"],50)
            task={"title":"Read","due_date":"2026-12-19","subject_id":1}
            call("POST","tasks",task)
            call("PUT","tasks/1",dict(task,title="Review"))
            self.assertEqual(call("GET","tasks")[0]["title"],"Review")
            session={"subject_id":1,"topic":"Sets","start_time":"2026-12-18T12:00:00","duration_minutes":45}
            call("POST","study-sessions",session)
            call("PUT","study-sessions/1",dict(session,duration_minutes=60))
            self.assertEqual(call("GET","study-sessions")[0]["duration_minutes"],60)
            self.assertIn("Review",call("POST","ai/chat",{"message":"overview"})["answer"])
            dbgen=get_db({"id":1})
            self.assertTrue(get_student_context(next(dbgen),1))
            dbgen.close()
            call("POST","ai/confirm",{"action":"mark_topic_completed","arguments":{"topic_id":2}})
            self.assertEqual(call("GET","progress")["progress"],100)
            call("PUT","preferences",{"profile":{"name":"A"}})
            pdf=PdfWriter()
            page=pdf.add_blank_page(400,400)
            from pypdf.generic import DictionaryObject
            font=DictionaryObject({NameObject(k):NameObject(v) for k,v in {"/Type":"/Font","/Subtype":"/Type1","/BaseFont":"/Helvetica"}.items()})
            page[NameObject("/Resources")]=DictionaryObject({NameObject("/Font"):DictionaryObject({NameObject("/F1"):font})})
            stream=DecodedStreamObject()
            stream.set_data(b"BT /F1 12 Tf 30 350 Td (Unit one) Tj ET")
            page[NameObject("/Contents")]=pdf._add_object(stream)
            buf=BytesIO()
            pdf.write(buf)
            r=c.post("/api/syllabus/upload",files={"file":("test.pdf",buf.getvalue())})
            self.assertIn("Unit one",r.text)
            self.assertEqual(c.post("/api/syllabus/upload",files={"file":("bad.pdf",b"bad")}).status_code,400)
            self.assertTrue(c.post("/api/notes",files={"file":("notes.txt",b"Algebra studies mathematical structures.")}).is_success)
            self.assertIn("notes.txt",call("POST","ai/chat",{"message":"Explain algebra"})["answer"])
            call("PUT","history",[{"text":"first account"}])
            call("POST","auth/logout")
            self.assertEqual(c.get("/api/tasks").status_code,401)
            call("POST","auth/register",dict(a,email="b@example.org"))
            self.assertEqual(call("GET","tasks"),[])
            self.assertEqual(call("GET","preferences"),{})
            self.assertEqual(call("GET","notes"),[])
            self.assertEqual(call("GET","history"),[])
            self.assertEqual(c.get("/api/subjects/1").status_code,404)
            call("POST","auth/login",a)
            self.assertEqual(call("GET","preferences")["profile"]["name"],"A")
            self.assertEqual(call("GET","history")[0]["text"],"first account")
            call("DELETE","notes/1")
            self.assertEqual(call("GET","notes"),[])
            call("DELETE","tasks/1")
            call("DELETE","study-sessions/1")
            call("DELETE","subjects/1")
            self.assertEqual(call("GET","subjects"),[])
            if Path("../frontend/dist").exists():
                self.assertIn("StudentOS",c.get("/").text)

if __name__=="__main__":
    unittest.main()

