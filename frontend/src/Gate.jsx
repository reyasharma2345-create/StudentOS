import {useEffect,useState} from "react"
import "./local.css"

export default function Gate({children}){
  const [ready,setReady]=useState(null)
  const [register,setRegister]=useState(false)
  const [error,setError]=useState("")
  const [busy,setBusy]=useState(false)
  async function load(){
    try{
      const r=await fetch("/api/auth/me")
      if(r.status===401)return setReady(false)
      if(!r.ok)throw Error()
      window.student=await r.json()
      const prefs=await fetch("/api/preferences")
      if(!prefs.ok)throw Error()
      window.prefs=await prefs.json()
      document.documentElement.dataset.theme=window.prefs.appearance || "light"
      const chat=await fetch("/api/history")
      if(!chat.ok)throw Error()
      window.chat=await chat.json()
      setReady(true)
    }catch{setError("Unable to reach StudentOS. Check the server.");setReady(false)}
  }
  useEffect(()=>{load()},[])
  async function submit(e){
    e.preventDefault()
    setBusy(true)
    setError("")
    try{
      const r=await fetch("/api/auth/"+(register?"register":"login"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))})
      if(r.ok)await load()
      else {const d=await r.json();setError(typeof d.detail==="string"?d.detail:"Enter a valid email and at least 10 password characters.")}
    }catch{setError("Connection failed. Try again.")}
    finally{setBusy(false)}
  }
  if(ready===null)return <div className="access">Opening StudentOS…</div>
  if(ready)return children
  return <main className="access"><form onSubmit={submit} className="entry">
    <span className="eyebrow">STUDENTOS / LOCAL WORKSPACE</span>
    <h1>{register?"Create an account":"Welcome back"}</h1>
    <p>{register?"Your subjects, tasks and sessions stay on this computer.":"Sign in to pick up where you left off."}</p>
    <label>Email<input name="email" required type="email" autoComplete="username"/></label>
    <label>Password<input name="password" type="password" minLength={10} required placeholder="At least 10 characters" autoComplete={register?"new-password":"current-password"}/></label>
    {error&&<p role="alert">{error}</p>}
    <button className="primary-button" disabled={busy}>{register?"Create account":"Sign in"}</button>
    <button type="button" className="linkBtn" onClick={()=>{setRegister(!register);setError("")}}>{register?"Already registered? Sign in":"First time here? Create an account"}</button>
  </form></main>
}
