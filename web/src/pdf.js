export async function extract(file){
 if(file.size>10000000)throw Error('Choose a file under 10 MB.')
 if(file.name.toLowerCase().endsWith('.txt'))return file.text()
 const pdf=await import('pdfjs-dist')
 pdf.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 try{
  if(doc.numPages>100)throw Error("Use up to 100 pages.")
  const parts=[]
  for(let i=1;i<=doc.numPages;i++){
   const page=await doc.getPage(i)
   const {items}=await page.getTextContent()
   parts.push(items.map(it=>(it.str||'')+(it.hasEOL?'\n':' ')).join(''))
  }
  const text=parts.join('\n').trim()
  if(!text)throw Error('No selectable text found.')
  return text
 }finally{await doc.destroy()}
}
