import {useState,useEffect} from 'react'
import './local.css'
export default function Gate({children}){
 const [state,set]=useState('loading')
 useEffect(()=>{(async()=>{
   try{
    const r=await fetch('/api/auth/me')
    if(r.status===401)return set('guest')
    if(!r.ok)throw Error()
    window.student=await r.json()
    const [prefs,history]=await Promise.all(['/api/preferences','/api/history'].map(async url=>{
      const res=await fetch(url);if(!res.ok)throw Error();return res.json()
    }))
    window.prefs=prefs;window.chat=history
    document.documentElement.dataset.theme=prefs.appearance||'light'
    set('ready')
   }catch{set('error')}
 })()},[])
 if(state==='ready')return children
 if(state==='loading')return <main className="access">Opening StudentOS…</main>
 if(state==='error')return <main className="access"><p>Couldn’t load your workspace. <button onClick={()=>location.reload()}>Retry</button></p></main>
 return <main className="landing"><header><b>S</b> StudentOS</header><section>
 <div><small>YOUR STUDY WORKSPACE</small>
 <h1>What will you<br/>learn today?</h1>
 <p>Bring your subjects, notes and tasks together. Plan a study session and track progress one topic at a time.</p>
 <a href="/signin-with-chatgpt?return_to=%2F" target="_top">Continue with ChatGPT</a>
 <p className="fine">Your first sign-in creates a workspace. Start with your first subject.</p></div>
 <article><small>SAMPLE STUDY PLAN</small><h2>Today’s focus</h2>
 <div><b>✓</b> Review fractions <em>15 min</em></div>
 <div><b>✓</b> Map the water cycle <em>25 min</em></div>
 <div><b>○</b> Practice vocabulary <em>20 min</em></div>
 <footer>2 of 3 tasks complete<progress value="2" max="3"/></footer></article>
 </section><details><summary>How your data is used</summary>
 <p>StudentOS saves study records, extracted notes and chat history under your sign-in. The site operator can access stored records. Avoid sensitive information. Research queries go to OpenAlex. When AI chat is available and personalized responses are enabled, messages, recent chat and relevant study records are sent to Groq. Turn personalized responses off in Settings to keep using note search alone.</p></details></main>
}
