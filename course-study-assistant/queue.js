'use strict';
// One page per visible list page. Preserve the first occurrence of overlapping cards.
function queue({pages,total,blocked=[],warning=false}){
 if(warning)return ['stop','warning'];
 if(!Array.isArray(pages)||!Number.isSafeInteger(total)||total<0||!Array.isArray(blocked))return ['review','inventory'];
 const due=new Map(),seen=new Map(),todo=[],held=new Set(blocked);
 for(const page of pages){
  if(!Array.isArray(page))return ['review','page'];
  for(const row of page){
   if(!row||typeof row.id!=='string'||!row.id.trim()||!['done','pending','closed','unknown'].includes(row.status))return ['review','card'];
   if(row.due!=null){
    if(!Number.isSafeInteger(row.due)||row.due<0)return ['review','deadline'];
    due.set(row.id,Math.min(due.get(row.id)??Infinity,row.due));
   }
   if(seen.has(row.id)&&seen.get(row.id)!==row.status)return ['review','conflict'];
   if(!seen.has(row.id)&&!held.has(row.id)&&['pending','unknown'].includes(row.status))todo.push(row.id);
   seen.set(row.id,row.status);
  }
 }
 if(seen.size!==total)return ['review','count',seen.size,total];
 todo.sort((a,b)=>(due.get(a)??Infinity)-(due.get(b)??Infinity));
 const skipped=[...seen].filter(([id,s])=>held.has(id)&&['pending','unknown'].includes(s)).length;
 return [todo.length?'inspect':skipped?'blocked':'end',todo.length,skipped,...todo.slice(0,2)];
}
module.exports=queue;
if(require.main===module)console.log(JSON.stringify(queue(JSON.parse(require('node:fs').readFileSync(0,'utf8').replace(/^\uFEFF/,'')))));
