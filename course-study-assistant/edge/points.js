const pointSummary=cards=>cards.flatMap(({name,text})=>{
 const ms=[...text.matchAll(/任务点进度\s*[:：]\s*(\d+)\s*\/\s*(\d+)/g)];
 if(ms.length!==1||!name||/课程已结束/.test(text))return [];
 const [,a,b]=ms[0],left=Number(b)-Number(a);
 return left>0?[{name,left}]:[];
}).sort((a,b)=>a.left-b.left);
if(typeof module!=='undefined')module.exports=pointSummary;
else if(window!==window.top){
 let box;
 setInterval(()=>{
 const rows=pointSummary([...document.querySelectorAll('h3')].filter(e=>e.getClientRects().length).map(e=>({name:e.innerText.trim(),text:e.parentElement?.parentElement?.innerText||''})));
 if(!rows.length){box?.remove();box=null;return}
 if(!box){box=document.createElement('details');box.style.cssText='position:fixed;bottom:8px;right:8px;z-index:9999;background:#102839;color:white;padding:10px;max-height:40vh;overflow:auto;white-space:pre-wrap';box.append(document.createElement('summary'),document.createElement('div'));document.body.append(box)}
 box.firstChild.textContent='未完成任务点 · '+rows.length+' 门';
 box.lastChild.textContent=rows.map(r=>r.name+'  剩 '+r.left+' 项').join('\n');
 },2500);
}
