import app from './dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
const env={DB:{prepare(q){const stmt=db.prepare(q);let a=[];return {bind(...args){a=args;return this},run(){return {meta:stmt.run(...a)}},first(){return stmt.get(...a)}}}}}
const base='http://127.0.0.1:18623'
let calls=0
globalThis.fetch=async(url,opt)=>{calls++;assert.equal(opt.headers.Authorization,'Bearer example-user-key');return Response.json({choices:[{message:{content:'Success'}}]})}
function call(user,path,body,headers={}){
 return app.fetch(new Request(base+'/api/'+path,{method:body?'POST':'GET',headers:{Origin:base,...(user?{'oai-authenticated-user-id':user}:{}),...headers},body:body?JSON.stringify(body):undefined}),env)
}
assert.equal((await call(null,'subjects')).status,401)
await call('a','subjects',{name:'Only me'})
assert.deepEqual(await (await call('b','subjects')).json(),[])
const h={'X-Study-Provider':'groq','X-Study-Account':'a','X-Study-Key':'example-user-key'}
const ask=u=>call(u,'ai/chat',{message:'hello'},h)
const quota=async u=>(await call(u,'ai/usage')).json()
await ask('b')
assert.equal(calls,0)
env.STUDENTOS_GROQ_KEY='example-user-key'
await ask('b')
assert.equal(calls,0)
env.STUDENTOS_DAILY_REQUESTS='12'
await Promise.all(Array.from({length:16},()=>ask('a')))
assert.equal(calls,10)
assert.equal((await quota('a')).remaining,0)
assert.equal((await quota('b')).remaining,10)
await Promise.all([ask('b'),ask('b'),ask('b')])
assert.equal(calls,12)
assert.equal((await quota('b')).mode,'full')
const clock=Date.now
Date.now=()=>clock()+86400000
assert.equal((await quota('a')).remaining,10)
globalThis.fetch=async()=>new Response('failed',{status:429})
await ask('a')
assert.equal((await quota('a')).remaining,10)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM daily_ai').get().n,1)
Date.now=clock
delete env.STUDENTOS_GROQ_KEY
console.log('Limits, concurrent requests, account isolation, reset, refund and no-key mode passed')
