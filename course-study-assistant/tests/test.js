const A=require('node:assert/strict'),L=require('../edge/logic'),C=require('../edge/points');
let r=L.grade('视频\n课程导学\n2026-12-17 00:03\n已完成 详情\n3.000/3.000\n视频\n就业政策解读\n2026-12-17 00:18\n已完成 详情\n3.000/3.000\n视频\n就业信息填报与档案派遣流程\n- -\n0.0% 详情\n0.000/3.000');
A.equal(r.length,3);A.equal(L.next(r,r[0].name),r[2].name);A.equal(L.next([...r,r[0]],r[0].name),null);
A.equal(L.speed(30,60),2);A.equal(L.speed(30,30),1);A.equal(L.speed(1,30),null);
const x={front:true,ended:true,done:true,next:'a',unique:true,rate:2};
A.equal(L.action(x),'next');A.equal(L.action({...x,done:false}),'check');
for(const patch of [{alert:true},{rate:3}])A.equal(L.action({...x,...patch}),'stop');
let cards=['0/49','0/133','0/43','0/8','43/46','9/9','6/3'].map((v,i)=>({name:String(i),text:'任务点进度: '+v}));
A.deepEqual(C(cards).map(r=>r.left),[3,8,43,49,133]);A.deepEqual(C([{name:'a',text:'课程已结束 任务点进度：0/1'}]),[]);
A.equal(L.action({...x,front:false}),'hold');
const scan=require('../scan');
const p=['1.3、电子商务与物流\t-\t\n商物分离的几种形式\t章节测验 (11题)\t未完成\t-','7.1、电子商务物流服务细则\t-\t\n7-1电子商务物流服务细则.mp4\t视频 (4.9分钟)\t未完成\t-\n电子商务物流服务细则\t章节测验 (3题)\t未完成\t-','8.1、示例\t-\t\n示例\t视频\t已完成'];
A.equal(scan('cx',4,p).remaining.length,3);
A.throws(()=>scan('cx',4,p.slice(1)));
A.throws(()=>scan('cx',5,[...p,p[0]]));
A.equal(scan('rain',1,['视频\n课程导学\n- -\n0.0% 详情\n0.000/3.000']).remaining.length,1);
console.log('17 assertions passed')
