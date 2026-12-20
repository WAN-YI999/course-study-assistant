const studyLogic = {
 clean:s=>s.trim().replace(/\s+/g,' '),
 grade(text){
  const lines=text.split(/\n/).map(this.clean).filter(Boolean), rows=[];
  for(let i=0;i<lines.length-3;i++){
   if(lines[i]!=='视频')continue;
   const status=lines[i+3];
   if(!/^(已完成|未开始|\d+(\.\d+)?%)(\s*详情)?$/.test(status))continue;
   rows.push({name:lines[i+1],done:/^已完成/.test(status),status,score:lines[i+4]||''});
  }
  return rows;
 },
 next(rows,name){
  if(!rows.length||new Set(rows.map(x=>x.name)).size!==rows.length)return null;
  const i=rows.findIndex(x=>x.name===name);
  if(i<0)return null;
  return rows.slice(i+1).find(x=>!x.done)?.name||null;
 },
 speed(dt,ds){return dt>=15&&ds>0&&ds<=2.1*dt?Math.round(ds/dt*10)/10:null},
 action(x){
  if(x.alert||x.rate>2)return 'stop';
  if(!x.front)return 'hold';
  if(!x.ended)return 'wait';
  return x.done&&x.next&&x.unique?'next':'check';
 }
};
if(typeof module!=='undefined')module.exports=studyLogic;
