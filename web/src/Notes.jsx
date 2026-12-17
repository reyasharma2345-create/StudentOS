import {extract} from "./pdf.js"
import {useState} from "react"

export default function Notes(){
  const [items,setItems]=useState(null)
  async function refresh(){
    const r=await fetch("/api/notes")
    if(r.ok)setItems(await r.json())
  }
  async function upload(e){
    if(!e.target.files[0])return
    const file=e.target.files[0]
    try{
      const text=await extract(file)
      const r=await fetch("/api/notes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:file.name,text})})
      if(!r.ok)alert((await r.json()).detail)
      else await refresh()
    }catch(err){alert(err.message)}
    e.target.value=""
  }
  return <><button className="linkBtn" onClick={refresh}>Study materials</button>
    {items&&<div className="shade"><div className="entry" role="dialog">
      <h2>Study materials</h2>
      <p>Ask about a term to find passages in your notes. With cloud chat enabled, matching text and study information go to Groq.</p>
      <label>Add PDF or text file (up to 200,000 characters)<input type="file" accept=".pdf,.txt" onChange={upload}/></label>
      {items.map(n=><div key={n.id}>{n.title} <button className="linkBtn" onClick={async()=>{
        if(confirm("Remove "+n.title+" from search?")){await fetch("/api/notes/"+n.id,{method:"DELETE"});await refresh()}
      }}>Remove</button></div>)}
      <button className="primary-button" onClick={()=>setItems(null)}>Done</button>
    </div></div>}
  </>
}
