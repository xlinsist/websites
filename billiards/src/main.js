function showToast(s){
  $('toast').textContent=s;$('toast').hidden=false;
  clearTimeout(msgId);msgId=setTimeout(()=>$('toast').hidden=true,2200)
}
function hint(s='',sym=''){
  $('hint').innerHTML=s?(sym?icon(sym):'')+s:'';
}
function badge(s=''){
  $('shotBadge').hidden=!s;
  $('shotBadge').innerHTML=s;
}
function defaultHint(){
  if(L===1)hint('按住球杆，向左拉再向右送','hand');
  else if(L===2)hint('点击目标球或拖动球杆，调整方向','aim');
  else if(L===8)hint('瞄准 '+zones[zone].name+' 区，让母球停在区内','aim');
  else if(L===0)hint('拖动球摆位，点击台面瞄准','move');
  else if(L===9)hint('观察母球碰库后的反弹方向','aim');
  else if(L===6)hint('只换击球点，观察母球停点','aim');
  else if(L===7)hint('在台面向左拉，松开出杆 · 也可点选力度','slide');
  else hint('向左拉杆，松开击球 · 也可点选力度','slide');
}
function levelList(prefix='s'){
  return '<div class="levels">'+lessons.slice(1).map(([title],j)=>{
    const k=j+1;
    return `<button class="level ${L===k?'active':''}" data-level="${k}" ${L===k?'aria-current="step"':''}><span class="num">${records[k].passed?icon('done'):pad(k)}</span><span>${title}</span>${thumbnail(k,L===k,prefix)}</button>`
  }).join('')+'</div>'
}
function drawSide(){
  if(L){
    $('side').innerHTML=`<div class="panel"><div class="lessonhead"><h2>训练关卡</h2><small>已完成　<b>${doneCount()}</b> / 9</small></div>
      <div class="meter">${records.slice(1).map(r=>'<i class="'+(r.passed?'on':'')+'"></i>').join('')}</div>${levelList()}</div>`;
  }else{
    $('side').innerHTML=`<div class="panel settings"><h2>击球设置</h2>${freeSettings()}<button class="btn" data-place="line">${icon('reset')} 恢复初始球位</button>
      <p>拖动白球和红球可以摆位。点台面改变瞄准方向，或用方向键微调。进球后可以重新摆球。</p></div>`;
  }
}
function guide(){
  $('guide').innerHTML=lessons[L].slice(1).map((s,i)=>`<div class="tip"><h3>${icon((L?['lock','cue','flag']:['speed','cue','flag'])[i])}${(L?['固定不变','怎么打','成功标准']:['自由调节','怎么打','练习建议'])[i]}</h3><p>${s}</p></div>`).join('');
}
function enter(k){
  cancelAction();L=k;if(k)selected=L;
  start={cue:pt(k===8?300:k===1?414:k===9?575:380,250),object:k<=6?pt(k===1?680:610,250):null};
  power=k===9?3:k>=3&&k<=5||k===7?1:2;
  hit=k===4?'top':k===5?'bottom':'center';
  angle=k===2?3:0;zone=pace=0;
  items={};tries=[];trail=[];report=sim=null;
  $('course').classList.toggle('active',!!k);
  $('free').classList.toggle('active',!k);
  $('stage').innerHTML=(k?'第 <b>'+pad(k)+'</b> 关':'练习台')+icon('down');
  $('heading').textContent=lessons[k][0];
  $('scene').className=canAim()?'aim':'';
  $('reset').title=k?'重置本关':'重置球位';
  $('reset').setAttribute('aria-label',$('reset').title);
  $('quickset')?.remove();
  if(!L)$('guide').insertAdjacentHTML('beforebegin','<div class="panel settings" id="quickset" style="display:none;margin-top:14px;padding:16px"></div>');
  drawSide();guide();ready();
}
function ready(){
  cancelAction();mode='ready';report=null;sim=null;
  badge();defaultHint();controls();drawTable()
}
function seg(key,values,on,labels,show=false){
  return '<div class="seg">'+values.map((v,i)=>`<button data-key="${key}" data-v="${v}" aria-pressed="${v===on}">${show&&has(v)?icon('check'):''}${labels[i]}</button>`).join('')+'</div>'
}
function field(title,ico,body,extra='',more=''){
  return `<div class="field ${extra}"><div class="fieldname"><span class="row">${icon(ico)}${title}</span>${more}</div>${body}</div>`;
}
function progressField(){
  const n=L===1?tries.length:slots().reduce((a,k)=>a+Math.min(required(),items[k]?.length||0),0);
  const total=L===1?10:slots().length*required();
  const dots=Array.from({length:total},(_,i)=>`<i class="${i<n?L===1&&!tries[i]?'miss':'ok':n===i?'current':''}"></i>`).join('');
  return field(L===1?'直线练习':'本关进度','flag','<div class="dotprogress">'+dots+'</div>','progress','<small><strong>'+n+'</strong> / '+total+'</small>');
}
function angleField(){
  return field('出杆方向','aim',`<div class="range"><button data-nudge="-1" aria-label="逆时针微调">${icon('minus')}</button><input id="angle" aria-label="出杆方向" type="range" min="${-angleMax()}" max="${angleMax()}" step="0.1" value="${angle}"><button data-nudge="1" aria-label="顺时针微调">${icon('plus')}</button></div>`,'','<span id="degrees" class="value">'+degree(angle)+'</span>');
}
function hitView(interactive=false){
  const pos=k=>'left:'+spotXY[k][0]+'%;top:'+spotXY[k][1]+'%';
  return `<div class="hitview"><i style="${pos(hit)}"></i>${interactive?Object.keys(spots).map(k=>`<button aria-label="${spots[k]}" aria-pressed="${hit===k}" data-key="hit" data-v="${k}" style="${pos(k)}"></button>`).join(''):''}</div>`;
}
function freeSettings(){
  return field('击球点','aim',hitView(true)+seg('hit',Object.keys(spots),hit,Object.values(spots)))+field('击球力度','speed',seg('power',[1,2,3,4,5],power,powers.slice(1)));
}
function strength(){
  return '<div class="strength">'+[1,2,3,4,5].map(v=>`<b class="${power>=v?'lit':''}" style="height:${4+v*3}px"></b>`).join('')+'</div>';
}
const button=(id,txt,key='',cl='',title='')=>`<button class="btn ${cl}" id="${id}" ${title?'title="'+title+'" aria-label="'+title+'"':''}>${key?icon(key):''}${txt}</button>`;
function controls(){
  const busy=mode==='demo'||mode==='play'||mode==='replay';
  const consoleEl=$('console');
  if(!L){
    $('quickset').innerHTML=freeSettings();
    drawSide();
    document.querySelectorAll('.settings button').forEach(b=>b.disabled=busy);
  }
  if(mode==='result'){
    const {title,desc,pass}=report;
    let btns=[];
    if(sim)btns.push(button('replay','回放','replay','replay','回放这一杆'));
    const needsRetry=(L===8||L===7)&&!report.valid;
    btns.push(button('retry',L===1||pass?'重新玩':L===8&&needsRetry?'重新瞄准':'重打','reset',needsRetry?'primary':''));
    if(!L)btns.push(button('keep','继续练习','arrow','primary'));
    else if(pass||L===1||L===2)btns.push(button('next',L===9?'查看成绩':'下一关','arrow','primary'));
    else if(!needsRetry)btns.push(button('continue',L===8?'下一区':L===6||L===9?'下一击点':'下一档','arrow','primary'));
    consoleEl.innerHTML=`<div class="feedback"><b>${icon(pass?'done':'flag')}${title}</b><p>${desc}</p></div><div class="buttons ${btns.length===3?'three':''}">${btns.join('')}</div>`;
  }else{
    let left,right;
    if(L===1){
      left=field('出杆节奏','speed',seg('pace',[0,1],pace,['慢速','中速']),'tempo');
      right=progressField();
    }else if(canAim()){
      left=angleField();
      right=L===8?field('目标落点区','flag',seg('zone',slots(),zone,['A','B','C'],true),'progress'):
        field(L?'中杆 · 中轻力':spots[hit]+' · '+powers[power]+'力',L?'lock':'speed','<div class="hitline">'+hitView()+strength()+'</div>','locked');
    }else if(L===6||L===9){
      left=field('击球点','aim','<div class="hitline">'+hitView()+seg('hit',slots(),hit,slots().map(k=>spots[k]),true)+'</div>','wide');
      right=progressField();
    }else{
      left=field('击球力度','speed',seg('power',slots(),power,slots().map(k=>powers[k]),true),L===7?'wide':'');
      right=L===7?progressField():field('击球点','lock','<div class="hitline">'+hitView()+'<span>'+spots[hit]+'</span></div>','locked');
    }
    const btns=busy?button('stop',mode==='play'?'跳到结果':'结束播放','stop','dark'):
      (L?button('demo','看示范','play'):'')+button('fire',L===1?'按住练节奏':'出 杆',L===1?'slide':'cue','primary');
    consoleEl.innerHTML=left+'<div class="ctrlsep"></div>'+right+'<div class="buttons">'+btns+'</div>';
    if(busy)consoleEl.querySelectorAll('.field button,.field input').forEach(el=>el.disabled=true)
  }
  const r=$('results');
  r.hidden=true;
  if(L===1&&tries.length){
    r.hidden=false;
    r.innerHTML='<b>直线达标 '+tries.filter(Boolean).length+' 次</b><span>目标 8 次。绿色为达标，橙色为偏离。</span>';
  }else if(slots().length&&Object.keys(items).length){
    r.hidden=false;
    r.innerHTML='<b>本组对比</b><span>'+slots().filter(k=>items[k]).map(k=>nameOf(k)+'　'+items[k].join(' / ')).join('　 ·　 ')+'</span>';
  }
}
function modal(title,html){
  $('modal').classList.remove('instruction');
  $('dialogTitle').textContent=title;$('content').innerHTML=html;
  if(!$('modal').open)$('modal').showModal();
  $('modal').scrollTop=0
}
function history(){
  modal('练习记录',`<p>已完成 ${doneCount()} / 9 关　累计 ${records.reduce((n,r)=>n+r.attempts,0)} 次练习</p>`+lessons.map(([title],k)=>{
    const r=records[k];
    return `<div class="record">${r.passed?icon('done'):k?pad(k):'◇'}<span>${title}</span><small>${r.attempts?r.attempts+' 次':'未练习'}</small><b>${r.passed?'已通过':r.attempts?(k?'练习中':''):'—'}</b></div>`
  }).join('')+`<p style="margin-top:15px">${saved?'成绩保存在此浏览器，示范和回放不计入。':'此浏览器未开放本地存储，成绩仅本次打开有效。'}</p>`);
}
function help(){
  modal('操作说明',`<h3>${lessons[L][0]} · 实台练法</h3><p>${details[L]}</p><h3>空杆怎么练</h3>
  <p>在球台向左拖约 3 颗球的距离，保持按住，沿原路送回。10 次中至少 8 次笔直即可过关。按住黄色按钮或空格键，在指针到绿区时松开，可单练节奏。节奏热身不计直线成绩。</p>
  <h3>瞄准和出杆</h3><p>第 2、8 关和自由练习可以点台面瞄准，或拖动杆尾、滑动角度条、按左右键微调。第 3、4、5、7 关还可以向左拖动球杆，后拉越长，力度越大，松开即击球。点击出杆或按空格键。关闭辅助线可以独立瞄准。</p>
  <h3>换关和重练</h3><p>点击标题左边的关卡编号或关卡列表可随时切换。右上角重置键重开本组，已通过的关卡会保留。示范不计成绩。右上角展开键可切换专注模式。</p>
  <h3>实台与模拟</h3><p>网页用简化的摩擦、碰撞和旋转模型比较轨迹。距离以球的直径为单位。球距、台呢和杆速都会影响实际结果。动作要在实台复查。</p>`);
}
