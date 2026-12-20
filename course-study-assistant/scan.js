const L=require('./edge/logic'),fs=require('node:fs');
function scan(platform,total,pages){
 if(!['cx','rain'].includes(platform)||!Number.isInteger(total)||total<1)throw Error('使用 cx 或 rain 并指定正整数总数');
 let rows=[],section='';
 for(const page of pages){
 if(platform==='rain'){rows.push(...L.grade(page).map(r=>({...r,type:'视频'})));continue}
 for(const line of page.split(/\r?\n/)){
 const [name,type,status]=line.split('\t').map(x=>x.trim());
 if(type==='-'&&/^\d/.test(name))section=name;
 if(!name||!type||!status||!/^([已未]完成)/.test(status))continue;
 rows.push({section,name,type,status,done:status.startsWith('已完成')});
 }}
 const unique=new Set(rows.map(r=>[r.section,r.type,r.name].join('|')));
 if(unique.size!==rows.length||rows.length!==total)throw Error('总数不符或重名，请复核分页和章节');
 return {total,completed:rows.filter(x=>x.done).length,remaining:rows.filter(x=>!x.done)};
}
module.exports=scan;
if(require.main===module){const [platform,n,...files]=process.argv.slice(2);console.log(JSON.stringify(scan(platform,Number(n),files.map(f=>fs.readFileSync(f,'utf8'))),null,2))}
