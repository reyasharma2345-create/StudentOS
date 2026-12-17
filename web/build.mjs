import {existsSync} from 'node:fs'
import {build} from 'vite'
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync,readdirSync} from 'node:fs'
await build({build:{outDir:'client'}})
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
if(existsSync('.openai/hosting.json')) copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const files={}
for(const f of readdirSync('client',{recursive:true,withFileTypes:true})){
 if(!f.isFile())continue
 const path=f.parentPath+'/'+f.name
 const url='/'+path.replaceAll('\\','/').split('client/').pop()
 files[url]=read(path,'utf8')
}
if(!files['/index.html'])throw Error('Build incomplete')
write('dist/server/index.js','const files='+JSON.stringify(files)+';\n'+read('server.js','utf8'))
