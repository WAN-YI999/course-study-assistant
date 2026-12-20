(()=>{
 const L=studyLogic, key='course-study-v1:', path=()=>location.pathname.match(/^\/ai-workspace\/lms-graph\/(\d+)\/video\/(\d+)/);
 let id='',host,root,video,armed=false,rows=[],sample,rate='',last='',timer=0;
 const el=s=>root.querySelector(s), note=s=>el('output').textContent=s;
 function stop(s){armed=false;el('#start').textContent='开始本页辅助';note(s)}
 const fmt=s=>Number.isFinite(s)?Math.floor(s/60)+'分'+Math.floor(s%60)+'秒':'未知';
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible';
 function panel(m){
  id=m[0];video=null;armed=false;sample=null;rate='';timer=0;
  last=sessionStorage.getItem(key+id)||'无';rows=JSON.parse(sessionStorage.getItem(key+m[1])||'[]');
  host=document.createElement('aside');host.style.cssText='position:fixed;bottom:12px;right:12px;z-index:9999';root=host.attachShadow({mode:'closed'});
  root.innerHTML=`<style>details{font:14px/1.6 system-ui;background:#102839;color:white;border-radius:12px;padding:10px;max-width:285px}summary,button{cursor:pointer}textarea{width:96%}button{border:0;border-radius:5px;padding:6px;margin:3px;background:#ace7df}output{display:block;color:#ffd783;white-space:pre-wrap}</style>
  <details open><summary>顺序学习助手</summary><div id="time"></div><div id="info"></div>
  <details><summary>更新本课成绩单</summary><textarea placeholder="粘贴本课成绩单的视频明细，保留换行"></textarea><button id="load">读取明细</button><button id="clear">清除本课队列</button></details>
  <button id="pip">画中画</button><button id="start">开始本页辅助</button><output></output></details>`;
  document.body.append(host);
  const info=()=>el('#info').textContent='视频 '+rows.length+' 节 · 已完成 '+rows.filter(r=>r.done).length+' 节';
  info();note('上次位置 '+last+'。请用播放器选择最高 2 倍速。');
  el('#load').onclick=()=>{let data=L.grade(el('textarea').value);el('textarea').value='';
   if(!data.length||new Set(data.map(x=>x.name)).size!==data.length){stop('未识别到唯一视频列表，请检查成绩单格式。');return}
   rows=data.map(({name,done})=>({name,done}));sessionStorage.setItem(key+m[1],JSON.stringify(rows));info();stop('请核对数量和课程，再开始。')};
  el('#clear').onclick=()=>{rows=[];sessionStorage.removeItem(key+m[1]);info();stop('队列已清除')};
  el('#pip').onclick=async()=>{
   try{
    if(!video||!document.pictureInPictureEnabled||video.disablePictureInPicture)return note('当前页面不支持画中画。');
    if(document.pictureInPictureElement===video)await document.exitPictureInPicture();
    else await video.requestPictureInPicture();
   }catch{note('浏览器或播放器未允许画中画。')}
  };
  el('#start').onclick=()=>{if(armed){stop('辅助已停止，播放由你控制');return}
   if(!video||!rows.length){note('请等待视频加载并导入本课成绩单');return}
   armed=true;sample=null;timer=0;el('#start').textContent='停止辅助';note('单节辅助中。切换后请确认下一节。')};
 }
 function tick(){
  let m=path();if(!m||m[0]!==id){host?.remove();id='';armed=false;if(m)panel(m);return}
  let vs=[...document.querySelectorAll('video')].filter(visible);
  if(vs.length!==1){if(armed)stop('未识别到唯一播放器，请检查页面');video=null;return}
  let v=vs[0];if(video!==v){sample=null;rate='';video=v;v.addEventListener('seeking',()=>{sample=null;rate=''})}
  let t=v.currentTime,now=performance.now()/1000;
  if(v.paused||v.seeking||v.readyState<3)sample=null;
  else if(!sample)sample=[now,t];
  else if(now-sample[0]>=15){rate=L.speed(now-sample[0],t-sample[1]);sample=null}
  el('#time').textContent=fmt(t)+' / '+fmt(v.duration)+' · 实测 '+(rate?rate+'×':'采样中')+' · 预计剩余 '+fmt((v.duration-t)/(rate||1));
  if(t>0)sessionStorage.setItem(key+id,fmt(t));
  if(!armed)return;
  let body=document.body.innerText,warning=/人机验证|请完成验证|异常学习|学习异常|随堂测验|请先答题|请完成下列/.test(body)||[...document.querySelectorAll('[role=dialog],iframe[id*=captcha],.el-message-box')].some(e=>visible(e)&&e.getBoundingClientRect().width>90);
  const state={front:document.visibilityState==='visible'&&document.hasFocus(),rate:v.playbackRate,alert:warning,ended:v.ended};
  if(L.action(state)==='stop'){v.pause();stop('已暂停。请检查验证、弹题或速度。');return}
  if(!state.front){timer=0;return}
  if(!v.ended){if(v.paused){if(++timer>8)stop('播放已暂停，请检查是否需要互动。')}else timer=0;return}
  const head=body.split('考核截止时间')[0].trim().split('\n'),name=L.clean(head.at(-1));
  let done=/^已完成\s*$/m.test((body.split('考核截止时间')[1]||'').split('详情')[0].slice(0,100));
  if(!done&&++timer<20){note('正在等待页面完成标记');return}
  const next=L.next(rows,name);
  const hits=next?[...document.querySelectorAll('span,div,p,a')].filter(e=>!e.children.length&&visible(e)&&L.clean(e.innerText)===next&&L.clean(e.parentElement.innerText)==='视频 '+next):[];
  if(L.action({...state,done,next,unique:hits.length===1})!=='next'){stop('本节结束，请核对成绩单。未找到可安全切换的下一节。');return}
  stop('已选择 '+next+'，请核对成绩单。');hits[0].click()
 }
 setInterval(()=>{try{tick()}catch{armed=false;if(root)note('页面格式不兼容，辅助已停止。')}},1000)
})();
