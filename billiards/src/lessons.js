const lessons=[
  ['自由练习','球位、方向、力度和击球点都可调。','拖动球摆位，点台面瞄准。可以沿用上一杆的停点。','先摆一颗直线球，再逐渐增加角度和距离。'],
  ['直出杆空杆','站姿、握杆、架手固定，瞄准母球中心。','沿直线慢拉、平送，在母球前停下。前 5 次慢，后 5 次中速。','往返算 1 次，10 次里至少 8 次走直线。'],
  ['中杆直线推杆','近距离、中轻力，击打母球中心。','让杆头、母球中心和目标球中心排成一条直线。','正撞目标球，让它沿原线走。打偏先查出杆方向。'],
  ['定杆实验','近距离直线球，球杆放平，击打中心。','从轻力逐档加到中力，观察撞球后母球停在哪里。','试完三档，找到母球停住或只微跟半颗球以内的一档。'],
  ['跟杆实验','近距离直线球，击打母球中上点。','从轻到中逐档加力，出杆平顺，杆头自然向前送。','试完三档，正撞后母球继续向前。比较跟进距离。'],
  ['缩杆实验','近距离直线球，击打母球中下点。','从小力开始，球杆放平、顺畅加速，别抬杆尾或挑杆。','试完三档，至少一杆能回缩。先求能缩，再求缩得远。'],
  ['击球点对比','同一球位、直线方向、中轻力，球杆放平。','依次击打中心、中上、中下，其他动作保持一致。','打齐三个点，对比微跟、明显跟进和回缩三种停点。'],
  ['力度五档','只摆母球，固定球位和方向，击打中心。','从轻到重各打一杆，再重复一轮，尽量复现相同力度。','每档打两次，总路程相差不超过 10%。碰库后的回程也要算。'],
  ['走位落点','只摆母球，固定球位、中心击点和中轻力。','按目标区调整瞄准方向，避开袋口和库边，再出杆。','母球静止时球心落在 A4 大小的区域内，完成 A、B、C 三区。'],
  ['加塞实验','中等力度，固定球距，垂直瞄准右侧库边。','先打中心，再水平偏左、偏右少许，别混入高低杆。','打齐三种击点，比较碰库后母球与原线的夹角。']
];
const details=[
  '拖动白球和红球可以改变球距。点击白球前方瞄准，或拖动杆尾转向。选择击点和力度后击球，试着把 3 号球送入球袋。',
  '下巴顺着球杆方向，握杆放松，架手稳住。让前臂自然摆动，先慢拉，再平顺送回。找一条台呢上的直线作参照，别碰到白球。',
  '实台把两颗球摆成直线，相距约 7 个球直径。先看目标球中心，再确认皮头对准母球中心。击球后保持姿势，观察目标球偏向哪边。',
  '正撞瞬间，母球若还处在无前后旋的滑动状态，就容易定住。轻推时，台呢摩擦可能让它在撞球前自然前滚。实台若总是跟进，先缩短球距再试。',
  '皮头从中心向上移动约三分之一球半径。保持球杆接近水平，挥杆后自然延伸。实台跟距也受台呢速度和球距影响。',
  '在皮头上擦好巧粉，从中心向下少许开始试。平顺地加速通过击球点。距离过长或杆速不够，后旋可能在碰撞前耗尽。',
  '在台面上记住起始球位，每杆复原。保持杆速和球距一致，观察白球相对碰撞点向前或向后的距离。击点示意图从持杆者视角看。',
  '实台可用库边的菱形标记记下每次停点。固定运杆节奏，逐渐增加后拉长度，再重复一轮。拖动球杆时，后拉距离会影响同一档内的初速。点选档位可用标准力度做对照。',
  '在实台上想象一张 A4 纸大小的矩形。先把落点放在远离库边和袋口的位置，在近似相同的走球距离上换方向。以球停稳时的球心为准。',
  '从持杆视角看，左塞是击打母球中心左侧，右塞相反。实台先只偏少许，观察回程偏角。此处简化了出杆偏移、弧线和台呢差异。'
];
const powers=['','轻','中轻','中','中重','重'];
const spots={center:'中心',top:'中上',bottom:'中下',left:'左塞',right:'右塞'};
const spotXY={center:[50,50],top:[50,33],bottom:[50,67],left:[33,50],right:[67,50]};
const zones=[-18,18,0].map((a,i)=>({a,x:300+540*Math.cos(a*Math.PI/180),y:250+540*Math.sin(a*Math.PI/180),name:'ABC'[i]}));
const pad=n=>String(n).padStart(2,'0');
const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
const degree=n=>(n>0?'+':'')+n.toFixed(1)+'°';
const balls=d=>(Math.abs(d)/32).toFixed(1)+' 颗球';
const pt=(x,y)=>({x,y});
const $=id=>document.getElementById(id);
const last=a=>a[a.length-1];
const simKey='pool-room-zh.v2';
const records=Array.from({length:10},()=>({attempts:0,passed:false,last:'',items:{}}));
let saved=true;
try{
  const prev=JSON.parse(localStorage.getItem(simKey));
  if(Array.isArray(prev)&&prev.length===10)prev.forEach((v,i)=>{
    if(typeof v?.attempts==='number' && v.items)records[i]=v;
  });
}catch{saved=false}
function save(){try{localStorage.setItem(simKey,JSON.stringify(records))}catch{saved=false}}
let L=1,selected=1,guideOn=true,mode='ready',power=2,hit='center',angle=0,pace=0,zone=0;
let start,items={},tries=[],trail=[],sim=null,report=null,pose=null;
let pull=null,grab=null,raf=0,timerId=0,msgId=0;
function slots(){
  if(L===6)return ['center','top','bottom'];
  if(L===9)return ['center','left','right'];
  if(L===8)return [0,1,2];
  if(L===7)return [1,2,3,4,5];
  if(L>=3&&L<=5)return [1,2,3];
  return [];
}
const slot=()=>L===8?zone:L===6||L===9?hit:power;
const required=()=>L===7?2:1;
const has=k=>(items[k]?.length||0)>=required();
const pending=()=>slots().find(k=>!has(k));
const nameOf=k=>L===8?zones[k].name+' 区':spots[k]||powers[k]+'力';
const setSlot=k=>{if(L===8)zone=k;else if(L===6||L===9)hit=k;else power=k};
const doneCount=()=>records.slice(1).filter(r=>r.passed).length;
const canAim=()=>[0,2,8].includes(L);
const angleMax=()=>[180,0,18,0,0,0,0,0,30][L];
const moment=()=>pace?520:920;
