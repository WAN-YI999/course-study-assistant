'use strict';
// Local submission guard. Input never includes any answer, cookie or URL.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const decide=require('./decide');
function guard(dir,scope,state,commit=false){
 if(typeof scope!=='string'||!scope.trim()||!state.current||typeof state.current!=='string')return ['review','identity'];
 const name=crypto.createHash('sha256').update(JSON.stringify([scope,state.current])).digest('hex');
 const lock=path.join(dir,name+'.pending');
 const task=state.rows?.find(r=>r.id===state.current);
 if(!['practice','exam'].includes(task?.type))return ['review','type'];
 if(fs.existsSync(lock)&&task.status==='pending')return [state.rechecked?'stop':'refresh','receipt'];
 const action=decide(state);
 if(action[0]!=='submit-once')return action;
 if(!commit)return ['ready',state.current];
 fs.mkdirSync(dir,{recursive:true});
 try{fs.writeFileSync(lock,JSON.stringify({at:new Date().toISOString()}),{flag:'wx',mode:0o600})}
 catch(err){if(err.code==='EEXIST')return ['refresh','receipt'];throw err}
 return action;
}
module.exports=guard;
if(require.main===module){
 const {scope,state}=JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,''));
 console.log(JSON.stringify(guard(path.join(process.cwd(),'.study-state'),scope,state,process.argv[2]==='reserve')));
}
