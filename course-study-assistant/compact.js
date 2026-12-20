const scan=require('./scan');
function windowed(result,offset=0){
 if(!Number.isInteger(offset)||offset<0||offset>result.remaining.length)throw Error('无效位置');
 return [result.completed,result.total,...result.remaining.slice(offset,offset+2).map(x=>[x.section||'',x.type,x.name,x.status])];
}
module.exports=windowed;
if(require.main===module){
 const [platform,total,offset,...files]=process.argv.slice(2);
 const data=files.map(x=>require('fs').readFileSync(x,'utf8'));
 console.log(JSON.stringify(windowed(scan(platform,Number(total),data),Number(offset))));
}
