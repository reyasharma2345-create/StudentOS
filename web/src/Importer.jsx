import {extract} from "./pdf.js"
import {useState} from "react"

export default function Importer({subjects}){
  const [open,show]=useState(false),[name,setName]=useState(""),[outline,setOutline]=useState("")
  const [courses,setCourses]=useState([]),[busy,wait]=useState(false),[error,warn]=useState("")
  function choose(c){
    setName(c.course_name)
    setOutline(c.units.map(u=>[u.unit_name,...u.topics].join("\n")).join("\n\n"))
  }
  async function send(path,options){
    warn("");wait(true)
    try{
      if(path==="upload"){
        const text=await extract(options.body.get("file"))
        setOutline(text);warn("Review the text below. Separate units with blank lines, one topic per line.")
        return
      }
      const r=await fetch("/api/syllabus/"+path,{method:"POST",...options})
      const d=await r.json()
      if(!r.ok)throw Error(typeof d.detail==="string"?d.detail:"Check the subject, unit names and topics.")
      if(path==="import"){location.reload();return}
      setCourses(d.courses)
      if(d.courses.length)choose(d.courses[0])
      else {setOutline(d.text);warn("No subject headings detected. Review the extracted text and format it as shown.")}
    }catch(e){warn(e.message)}finally{wait(false)}
  }
  function save(){
    const units=outline.trim().split(/\n\s*\n/).map(block=>{
      const [unit_name,...topics]=block.split("\n").map(x=>x.trim()).filter(Boolean)
      return {unit_name,topics}
    })
    if(!name.trim()||units.some(u=>!u.topics.length))return warn("Each unit needs a heading and at least one topic.")
    send("import",{headers:{"Content-Type":"application/json"},body:JSON.stringify({name,units})})
  }
  return <><button className="linkBtn" onClick={()=>show(true)}>+ Add units or import a PDF</button>
    {open&&<div className="shade"><section role="dialog" aria-label="Add units" className="entry">
      <h2>Add syllabus units</h2>
      <label>Optional PDF<input type="file" accept=".pdf" disabled={busy} onChange={e=>{
        if(!e.target.files[0])return
        const body=new FormData();body.append("file",e.target.files[0]);send("upload",{body})
      }}/></label>
      {courses.length>1&&<select onChange={e=>choose(courses[e.target.value])}>{courses.map((c,i)=><option key={i} value={i}>{c.course_name}</option>)}</select>}
      <label>Existing or new subject<input list="names" value={name} onChange={e=>setName(e.target.value)}/></label>
      <datalist id="names">{subjects.map(s=><option key={s.id} value={s.name}/>)}</datalist>
      <label>Start each unit with its title, then one topic per line. Leave a blank line between units.
      <textarea rows="8" placeholder={"Weather\nClouds\nRainfall\n\nClimate\nSeasons"} value={outline} onChange={e=>setOutline(e.target.value)}/></label>
      {error&&<small role="alert">{error}</small>}
      <button className="primary-button" disabled={busy} onClick={save}>{busy?"Working…":"Append units to subject"}</button>
      <button className="linkBtn" disabled={busy} onClick={()=>show(false)}>Cancel</button>
    </section></div>}
  </>
}
