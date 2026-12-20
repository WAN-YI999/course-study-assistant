'use strict';
// Pure decision function. No access to browser, network, credentials or files.
function decide(s) {
 const {rows, current, player:p,quiz:q}=s;
 if(!Array.isArray(rows)||!rows.length||rows.length!==s.total||
    rows.some(x=>!x.id||!['pending','done','submitted'].includes(x.status))||
    new Set(rows.map(x=>x.id)).size!==rows.length)return ['review','directory'];
 if(s.warning)return ['stop','warning'];
 const i=rows.findIndex(x=>x.id===current);
 if(current!=null&&i<0)return ['review','changed'];
 const task=rows[i];
 if(task&&task.type==='video'&&p){
  if(p.rate>2||p.rate<=0||p.blocked)return ['stop','player'];
  if(!p.ended){
   if(p.paused)return ['review','paused'];
   if(!Number.isFinite(p.remaining)||p.remaining<0||!Number.isFinite(p.rate))return ['review','timing'];
   return ['wait',Math.max(1,Math.ceil(p.remaining/p.rate))];
  }
  if(task.status!=='done')return [s.rechecked?'stop':'refresh','completion'];
 }
 if(task?.status==='pending'){
  if(task.type==='video')return ['open-video',task.id];
  if(!['practice','exam'].includes(task.type)||task.draft||task.forbidden||!Array.isArray(s.allowed)||!s.allowed.includes(task.id))return ['review','scope'];
  const restricted=task.type==='exam'||task.timed;
  if(restricted&&(!Array.isArray(s.examAllowed)||!s.examAllowed.includes(task.id)||s.supervised!==true||task.rulesChecked!==true||task.ready!==true))return ['review','scope'];
  if(s.sent?.includes(task.id))return [s.rechecked?'stop':'refresh','receipt'];
  if(!q)return [task.type==='exam'?'read-exam':'read-practice',task.id];
  if(q.id!==task.id||!q.verified||!(Number.isInteger(q.count)&&q.count>0)||q.count!==q.answered)return ['review','answers'];
  return ['submit-once',task.id];
 }
 const next=rows.find(x=>x.status==='pending');
 if(!next)return ['end',rows.length];
 if(!['video','practice','exam'].includes(next.type))return ['review','type'];
 return ['inspect',next.id];
}
module.exports=decide;
if(require.main===module){
 const fs=require('node:fs');
 console.log(JSON.stringify(decide(JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,'')))));
}
