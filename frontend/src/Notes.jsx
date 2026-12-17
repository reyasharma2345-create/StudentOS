import {useState} from "react"

export default function Notes(){
  const [items,setItems]=useState(null)
  async function refresh(){
    const r=await fetch("/api/notes")
    if(r.ok)setItems(await r.json())
  }
  async function upload(e){
    if(!e.target.files[0])return
    const body=new FormData()
    body.append("file",e.target.files[0])
    const r=await fetch("/api/notes",{method:"POST",body})
    if(!r.ok)alert((await r.json()).detail)
    else await refresh()
    e.target.value=""
  }
  return <><button className="linkBtn" onClick={refresh}>Study materials</button>
    {items&&<div className="shade"><div className="entry" role="dialog">
      <h2>Study materials</h2>
      <p>Ask about a term to find passages in your notes. With cloud chat enabled, matching text and study information go to your configured AI provider.</p>
      <label>Add PDF or text file<input type="file" accept=".pdf,.txt" onChange={upload}/></label>
      {items.map(n=><div key={n.id}>{n.title} <button className="linkBtn" onClick={async()=>{
        if(confirm("Remove "+n.title+" from search?")){await fetch("/api/notes/"+n.id,{method:"DELETE"});await refresh()}
      }}>Remove</button></div>)}
      <button className="primary-button" onClick={()=>setItems(null)}>Done</button>
    </div></div>}
  </>
}
