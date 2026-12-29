const {W,H,PAD,background,ball,cue,circle,path,rounded,gradient}=TableArt;
$('surface').getContext('2d').drawImage(background(),0,0);
const g=$('scene').getContext('2d');
g.setTransform(2,0,0,2,2*PAD,2*PAD);
function line(x,y,a,b,color,width=2,dashes=[]){
  g.setLineDash(dashes);path(g,[x,y,a,b],color,width);g.setLineDash([])
}
function label(text,x,y,size=18,color='#fff'){
  g.save();g.fillStyle=color;g.font='600 '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.shadowColor='#003f32aa';g.shadowOffsetY=2;g.shadowBlur=3;g.fillText(text,x,y);g.restore()
}
function ballLabel(name,b){
  const sign=b.y<95?1:-1;
  line(b.x,b.y+sign*27,b.x,b.y+sign*49,'#effff8a8',1.5);
  label(name,b.x,b.y+sign*69,innerWidth<600?27:19)
}
function drawAim(c,o,ang){
  const rad=ang*Math.PI/180,ux=Math.cos(rad),uy=Math.sin(rad);
  let d=Math.min(ux>0?(1000-c.x)/ux:-c.x/ux,uy>0?(500-c.y)/uy:uy===0?2000:-c.y/uy);
  if(o){
    const along=(o.x-c.x)*ux+(o.y-c.y)*uy,offset=(o.x-c.x)*uy-(o.y-c.y)*ux;
    if(along>0&&Math.abs(offset)<=32){
      d=along-Math.sqrt(32**2-offset**2);
      const x=c.x+d*ux,y=c.y+d*uy;
      if(L!==1){
        if(canAim()){
          g.beginPath();g.arc(x,y,16,0,2*Math.PI);g.lineWidth=1.7;g.strokeStyle='#ffffffa6';g.stroke();
          const dist=L===2?150:128;
          line(o.x,o.y,o.x+(o.x-x)/32*dist,o.y+(o.y-y)/32*dist,'#ffe191c7',2.5,[7,8])
        }
      }
    }
  }
  if(L===1){
    line(0,c.y,c.x-15,c.y,'#ffffff77',2.1,[11,10]);
    line(o.x+17,c.y,1000,c.y,'#ffffff77',2.1,[11,10]);d=o.x-c.x-18;
  }
  line(c.x,c.y,c.x+ux*d,c.y+uy*d,'#fcfff5da',2.6,[11,10]);
}
function target(z){
  const {x,y,name}=z;
  g.save();rounded(g,x-58.5,y-41.5,117,83,5,'#ffed992c');
  g.lineWidth=3;g.setLineDash([8,5]);g.strokeStyle='#ffe89d';g.stroke();g.setLineDash([]);
  label(name,x,y-60,21,'#ffe89d');circle(g,x,y,5,'#fff1af');
  g.restore()
}
function trails(frame){
  if(!sim||mode==='ready')return;
  ['object','cue'].forEach(key=>{
    if(!sim.frames[0][key])return;
    g.beginPath();
    for(let f of sim.frames){
      if(f.t>frame.t)break;
      g.lineTo(f[key].x,f[key].y);
    }
    g.strokeStyle=key==='object'?'#ffb386c7':'#ffffffbb';g.lineWidth=2.8;g.setLineDash(key==='object'?[6,6]:[]);g.stroke();g.setLineDash([]);
  });
  if(sim.contact&&frame.t>=sim.contact.t){
    const {x,y}=sim.contact;
    g.beginPath();g.arc(x,y,16,0,2*Math.PI);g.strokeStyle='#fff9b4aa';g.lineWidth=2;g.stroke()
  }
}
function oldMarks(){
  if(!guideOn)return;
  for(const v of trail){
    const {x,y,k}=v;
    if(L===9){line(984,250,x,y,'#ffe29394',1.8,[6,6])}
    else if(L===7){line(x,219,x,281,'#ffe2939c',1.8,[6,6])}
    else if(L>=3&&L<=6){
      const i=slots().indexOf(k);
      const targetX=L===3?x+100*(1-i):L===4?x+(i-1)*48:L===5?x+(1-i)*48:L===6&&k==='bottom'?x-35:x;
      const targetY=y+69;
      const dir=targetY>y?1:-1;
      path(g,[x,y+dir*18,x,y+dir*27,targetX,targetY-dir*21],'#ffefadad',1.8);
      label(nameOf(k),targetX,targetY,innerWidth<600?24:18,'#ffe9a8');
    }
    circle(g,x,y,4,'#ffe9a8');
    if(L===9)label(nameOf(k),x-55,y+(k==='center'?-20:0),innerWidth<600?25:18,'#ffe9a8')
  }
}
function drawTable(){
  g.clearRect(-PAD,-PAD,W,H);
  const frame=pose?.frame||start;
  const c=frame.cue,o=frame.object;
  const a=pose?.angle??angle;
  const setup=!pose?.frame;
  if(L===8)target(zones[zone]);
  if(guideOn&&setup)drawAim(c,o,a);
  oldMarks();
  if(!setup)trails(frame);
  if(c&&!c.sunk)ball(g,c.x,c.y);
  if(o&&!o.sunk)ball(g,o.x,o.y,true,1,setup?-.15:((o.x-start.object.x)+(o.y-start.object.y))/32-.15);
  if(setup&&guideOn&&L!==0){
    ballLabel('母球',c);if(o)ballLabel('目标球',o)
  }
  if(setup){
    const shift=pose?.offset||0;
    cue(g,c.x,c.y,a,(L===1?24:9)+(pose?.back||0),shift+(hit==='left'?-5:hit==='right'?5:0));
    if(pull?.type==='power'){
      const n=L===7?5:3,x=335,y=310;
      for(let j=0;j<n;j++){
        rounded(g,x-j*53-51,y,48,10,4,pull.back>=25&&j<power?'#ffd56c':'#ffffff55')
      }
    }
    if(L===1){
      if(guideOn){
        const x=219,y=294;
        line(x-68,y,x+68,y,'#ffdc7c',3.3);
        for(const sign of [-1,1]){
          const u=x+68*sign;
          path(g,[u-sign*11,y-9,u,y,u-sign*11,y+9],'#ffdc7c',3.4)
        }
      }
      if(pull?.points?.length>1){
        path(g,pull.points.flatMap(p=>[p.x,p.y]),pull.maxErr>(pull.tol||12)?'#ffa387':'#ffe482',3);
      }
    }
  }
}
function cancelAction(){
  cancelAnimationFrame(raf);clearTimeout(timerId);
  pull=grab=pose=null;$('timing').hidden=true;$('scene').classList.remove('drag');
}
function record(title,desc,pass){
  const r=records[L];r.attempts++;r.passed||=pass;r.last=title;r.items=items;
  save();drawSide();
  return {title,desc,pass}
}
function evaluateShot(){
  const f=last(sim.frames),c=f.cue,o=f.object,ct=sim.contact;
  if(!L){
    return record(c.sunk?'母球落袋':o?.sunk?'目标球进袋':ct?'击中目标球':'未击中目标球',
      '母球走过 '+balls(sim.distance)+'。'+(c.sunk||o?.sunk?'继续练习会补回落袋的球。':'可从当前停点继续击球。'),false);
  }
  if(L===2){
    const ok=!!ct&&ct.fullness>=.9985;
    const note=ok?'杆头、母球、目标球基本成一直线。':!ct?'没有撞上目标球，点红球中心重新瞄准。':'目标球偏离原线，把角度调得更接近 0°。';
    return record(ok?'直线命中 · 已过关':!ct?'未击中目标球':'击球偏薄',note+' 方向 '+degree(angle),ok)
  }
  const k=slot();let outcome='',msg='',valid=true;
  if(L===8){
    const z=zones[k];
    valid=!c.sunk&&Math.abs(c.x-z.x)<=58.5&&Math.abs(c.y-z.y)<=41.5;
    outcome=valid?'已入区':c.sunk?'母球落袋':'未入区';
    msg=valid?'球心停在指定区域。':c.sunk?'瞄准区域中心，避开袋口。':
      (c.y<z.y?'停点偏上，向下微调。':'停点偏下，向上微调。')+' 以最终停点为准。';
  }else if(L===9){
    const rail=sim.rails.find(v=>v.ball==='cue');
    const deg=rail?Math.atan2(c.y-rail.y,rail.x-c.x)*180/Math.PI:0;
    outcome=Math.abs(deg)<.5?'原路返回':(deg<0?'向上 ':'向下 ')+Math.abs(deg).toFixed(1)+'°';
    msg='看碰库后的路线。'+(hit==='center'?'中心击球作对照。':'这次只改了水平方向的击点。');
  }else if(L===7){
    outcome=balls(sim.distance);
    msg=sim.rails.length?'总路程包括碰库后的回程。':'这是母球从出发到停下的总路程。';
    if(items[k]?.length===1){
      const delta=Number.parseFloat(outcome)/Number.parseFloat(items[k][0])-1;
      valid=Math.abs(delta)<=.101;
      msg='和第一杆相差 '+Math.round(Math.abs(delta)*100)+'%。'+(valid?'这一档已达标。':(delta>0?'少拉一点':'再多拉一点')+'，差距控制在 10% 以内。');
    }
  }else{
    const dx=c.x-ct.x;
    outcome=Math.abs(dx)<6?'近似定住':(dx<0?'回缩 ':dx<16?'微跟 ':'跟进 ')+balls(dx);
    if(L===3)msg=dx>16?'母球已自然前滚，下一杆试着加点力。':'母球停在碰撞处附近，记住这档力度。';
    if(L===4)msg='保持中上击点，比较不同力度的跟进距离。';
    if(L===5)msg=dx>-6?'后旋在碰撞前几乎耗尽，试着平顺加力。':'母球出现回缩。实台也要放平球杆，别挑杆。';
    if(L===6)msg='同一力度打不同击点，观察碰撞后的停点。';
  }
  if(valid){
    items[k]=items[k]||[];if(items[k].length<required())items[k].push(outcome);
    if(L!==8){trail=trail.filter(v=>v.k!==k);trail.push({x:c.x,y:c.y,k})}
  }
  const pass=slots().every(has);
  if(pass)msg=['','','','实台也用近距离正撞，找出能定住的力度。','同一击点下，跟进距离随力度增加而变长。','球速足够时，后旋能保留到碰撞。','中心微跟、中上跟进、中下回缩。','两轮五档已完成，到实台试试能否重复相同距离。','三个区域都已停准，试着在实台复现。','中心直返，左右塞向两侧偏转。'][L];
  return {...record(nameOf(k)+' · '+outcome,(pass?'已过关。':'')+msg,pass),valid}
}
function showOutcome(){
  const old=mode;
  cancelAction();
  if(old==='demo'){
    ready();hint('示范结束，轮到你了','play');timerId=setTimeout(defaultHint,1550);return
  }
  if(old==='play')report=evaluateShot();
  mode='result';pose={frame:last(sim.frames)};
  badge('');hint(report.title,report.pass?'done':'aim');drawTable();controls();
}
function animateShot(kind,fromPull=0,factor=1){
  cancelAction();mode=kind;hint();
  const a=mode==='demo'?(L===8?zones[zone].a:0):angle;
  if(mode!=='replay')sim=PoolSim.run({...start,power,hit,angle:a,factor});
  const prev=mode==='replay';
  const windup=fromPull?205:prev?340:mode==='demo'?710:410;
  const duration=last(sim.frames).t;
  const scale=prev?.58:mode==='demo'?.85:1.28;
  badge((prev?'慢放':mode==='demo'?'示范':'击球中')+' · '+spots[hit]+' · '+powers[power]+'力');
  controls();const t0=performance.now();
  let n=0;
  const tick=now=>{
    const d=now-t0;
    if(d<windup){
      const s=d/windup;
      const travel=37+power*12;
      pose={angle:a,back:fromPull?fromPull-(fromPull+9)*s*s:s<.72?travel*(1-Math.cos(s/.72*Math.PI))*.5:travel-(travel+9)*((s-.72)/.28)**2};
    }else{
      const t=(d-windup)/1000*scale;
      while(n<sim.frames.length-1&&sim.frames[n+1].t<=t)n++;
      pose={frame:sim.frames[n]};
      if(t>=duration){
        drawTable();
        if(kind==='demo'){
          hint(L===2?'三点一线，目标球沿直线走':L===8?'母球停在 '+zones[zone].name+' 区':'看清停点，再自己试一次','done');
          timerId=setTimeout(showOutcome,1200);
        }else showOutcome();
        return;
      }
    }
    drawTable();raf=requestAnimationFrame(tick)
  };
  raf=requestAnimationFrame(tick)
}
function showDryDemo(){
  cancelAction();mode='demo';controls();badge('示范 · '+(pace?'中速':'慢速'));
  const t0=performance.now(),dur=moment();
  const tick=now=>{
    const p=(now-t0)/dur;
    if(p>2.4){showOutcome();return}
    const s=p<1?p:limit(1-(p-1.16)/.83,0,1);
    pose={back:130*(1-Math.cos(s*Math.PI))*.5};
    hint(p<1?'沿直线向后拉':p<1.99?'平稳向前送':'停在母球前，不碰球','slide');
    drawTable();raf=requestAnimationFrame(tick)
  };
  raf=requestAnimationFrame(tick)
}
function completeDry(ok,feedback){
  cancelAction();
  tries.push(ok);const n=tries.length,good=tries.filter(Boolean).length;
  const passed=n===10&&good>=8;
  report=record(n===10?(passed?'本关通过':'再练一组')+' · 达标 '+good+' / 10':feedback,
    '空杆练习，'+(passed?'保持架手稳定，去实台重复这组动作。':'目标是 10 次中至少 8 次达标。'),passed);
  if(n===5&&pace===0){pace=1;feedback+=' · 改用中速'}
  mode=n===10?'result':'ready';
  badge(n===10?'':('第 '+(n+1)+' / 10 次'));
  hint(n===10?report.title:feedback,ok?'done':'aim');
  controls();drawTable();
  if(n!==10)timerId=setTimeout(()=>{defaultHint();badge('')},1400)
}
function startRhythm(id){
  if(L!==1||mode!=='ready'||pull||grab)return;
  clearTimeout(timerId);
  pull={id,type:'timed',time:performance.now()};
  $('fire').classList.add('held');$('fire').innerHTML=icon('slide')+'松开送杆';
  hint();$('timing').hidden=false;
  const tick=now=>{
    const t=(now-pull.time)/moment();
    const u=limit(t*.55,0,1);
    $('band').querySelector('i').style.left=(u*100)+'%';
    pose={back:u*169};
    drawTable();raf=requestAnimationFrame(tick)
  };
  raf=requestAnimationFrame(tick)
}
function releaseRhythm(id){
  if(!pull||pull.id!==id||pull.type!=='timed')return;
  const n=(performance.now()-pull.time)/moment();
  cancelAnimationFrame(raf);$('timing').hidden=true;
  if(n<.18){
    ready();hint('请按住按钮，指针到绿区时松开','hand');return
  }
  const ok=n*.55>=.4&&n*.55<=.71;
  const begin=performance.now(),from=pose?.back||100;
  pull.type='sending';
  const tick=now=>{
    const t=limit((now-begin)/260,0,1);
    pose={back:from*(1-t*t)};
    drawTable();
    if(t>=1){
      ready();badge('节奏热身 · 不计次');
      hint(ok?'节奏准确，拖动球杆练直线':n<1?'松早了，下次慢一点':'松晚了，下次快一点',ok?'done':'speed');
      timerId=setTimeout(()=>{defaultHint();badge('')},1900)
    }
    else raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick)
}
function scenePoint(e){
  const box=$('scene').getBoundingClientRect();
  return pt((e.clientX-box.left)/box.width*W-PAD,(e.clientY-box.top)/box.height*H-PAD)
}
const apart=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function pointAngle(a){
  if(!canAim()||mode!=='ready')return;
  angle=limit(Math.round(a*10)/10,-angleMax(),angleMax());
  $('angle').value=angle;$('degrees').textContent=degree(angle);drawTable()
}
function aimAt(p,flip){
  if(L===2&&grab?.touch&&!flip&&apart(p,start.object)<9){
    pointAngle(0);return
  }
  const dx=p.x-start.cue.x,dy=p.y-start.cue.y;
  if(Math.hypot(dx,dy)<12)return;
  const s=flip?-1:1;pointAngle(Math.atan2(s*dy,s*dx)*180/Math.PI)
}
const powerDrag=()=>[3,4,5,7].includes(L);
function down(e){
  if(e.button!==0||mode!=='ready'||grab||pull)return;
  if(!canAim()&&L!==1&&!powerDrag()){
    hint('本关方向固定，请在下方调整'+(L===6||L===9?'击球点':'力度'),'lock');clearTimeout(timerId);timerId=setTimeout(defaultHint,1500);return
  }
  e.preventDefault();clearTimeout(timerId);
  const p=scenePoint(e);
  $('scene').setPointerCapture(e.pointerId);
  $('scene').classList.add('drag');
  if(powerDrag()){
    pull={id:e.pointerId,type:'power',p,old:power,back:0};
    hint('向左拉，松开出杆 · 推回原位取消','slide')
  }else if(L===1){
    pull={id:e.pointerId,type:'manual',p,back:0,maxErr:0,points:[pt(374,250)],time:performance.now()};
    badge(pace?'中速 · 约 1 秒往返':'慢速 · 约 2 秒往返');
    hint(guideOn?'向左拉杆，沿黄箭头往返':'先向左拉，再向右送','slide');
  }else{
    const rad=angle*Math.PI/180,dx=p.x-start.cue.x,dy=p.y-start.cue.y;
    const onStick=dx*Math.cos(rad)+dy*Math.sin(rad)<-20&&Math.abs(dx*Math.sin(rad)-dy*Math.cos(rad))<28;
    const near=L===0?['cue','object'].find(k=>apart(p,start[k])<(innerWidth<720?34:24)):null;
    grab={id:e.pointerId,p,near,touch:e.pointerType==='touch',flip:L===0?onStick:dx<0};
    if(!near)aimAt(p,grab.flip);
    else hint('拖动调整球位，松开放下','move')
  }
}
function move(e){
  if(mode!=='ready')return;
  const p=scenePoint(e);
  if(grab?.id===e.pointerId){
    if(grab.near){
      const t=pt(limit(p.x,22,978),limit(p.y,22,478));
      const other=start[grab.near==='cue'?'object':'cue'];
      if(apart(t,other)>33&&!(Math.abs(t.y-250)>213&&(Math.abs(t.x-500)>462||Math.abs(t.x-500)<33)))start[grab.near]=t;
      drawTable()
    }else aimAt(p,grab.flip);
  }
  if(pull?.id===e.pointerId&&pull.type==='power'){
    const max=L===7?5:3;
    const back=limit(pull.p.x-p.x,0,25+max*53);
    const level=(back-25)/53;
    pull.back=back;pull.factor=1;
    power=back<25?pull.old:limit(1+Math.floor(level),1,max);
    if(L===7&&back>=25)pull.factor=1+(level-power+.5)*.16;
    pose={back};
    document.querySelectorAll('#console [data-key="power"]').forEach(el=>el.setAttribute('aria-pressed',power===Number(el.dataset.v)));
    if(back>=25){
      hint(powers[power]+'力 · 松开出杆','speed');
      badge('后拉 '+(back/32).toFixed(1)+' 颗球');
    }else{badge();hint('向左拉杆，松开击球','slide')}
    drawTable();return
  }
  if(pull?.id!==e.pointerId||pull.type!=='manual')return;
  const back=limit(pull.p.x-p.x,0,170),err=limit(p.y-pull.p.y,-70,70);
  pull.back=Math.max(back,pull.back);pull.maxErr=Math.max(Math.abs(err),pull.maxErr);
  const tol=innerWidth<720?19:12;
  pull.tol=tol;
  pull.points.push(pt(374-back,250+err));pose={back,offset:err};drawTable();
  if(pull.back>=82&&back<14){
    const ok=pull.maxErr<=tol;const dt=Math.round((performance.now()-pull.time)/100)/10;
    const rhythm=dt<moment()*.00115?'稍快':dt>moment()*.0026?'稍慢':'节奏稳';
    completeDry(ok,ok?'轨迹直 · '+dt.toFixed(1)+' 秒 · '+rhythm:'杆头偏离，下次保持水平');
  }else if(pull.back>=82&&!pull.returning){
    pull.returning=true;hint('沿原路向右送回','arrow')
  }
}
function up(e){
  $('scene').classList.remove('drag');
  if(grab?.id===e.pointerId){move(e);grab=null;defaultHint()}
  if(pull?.id===e.pointerId&&pull.type==='power'){
    move(e);
    if(pull.back<25)ready();
    else animateShot('play',pull.back,pull.factor);
    return
  }
  if(pull?.id===e.pointerId&&pull.type==='manual'){
    move(e);
    if(pull){
      const pulled=pull.back>=82;
      ready();hint(pulled?'请保持按住，向右送回再松开':'再往左多拉一点，然后向右送回','slide')
    }
  }
}
function abortMove(){
  $('scene').classList.remove('drag');
  if(pull?.type==='power')power=pull.old;
  if(mode==='ready'&&(pull||grab))ready()
}

function continueFree(){
  const {cue:c,object:o}=last(sim.frames);
  const again=(p,newX)=>p.sunk?pt(newX,250):pt(p.x,p.y);
  start={cue:again(c,380),object:again(o,610)};
  if(apart(start.cue,start.object)<32){
    const k=c.sunk?'cue':'object';
    const other=start[k==='cue'?'object':'cue'];
    start[k]=pt(other.x>500?300:700,250);
  }
  ready()
}
function toggleFocus(){
  const active=document.body.classList.toggle('focus');
  $('expand').innerHTML=icon(active?'collapse':'expand');
  $('expand').setAttribute('aria-label',active?'退出专注模式':'专注模式');
  $('expand').title=$('expand').getAttribute('aria-label');
  window.scrollTo(0,0)
}
function choose(k){
  if($('modal').open)$('modal').close();
  if(k!==L)enter(k);window.scrollTo(0,0)
}
function onClick(e){
  const el=e.target.closest('button');
  if(!el||el.disabled)return;
  const id=el.id,{level,key,v,nudge,place}=el.dataset;
  if(level)return choose(Number(level));
  if(id==='close'){$('modal').close();return}
  if(id==='course')return choose(selected);
  if(id==='free')return choose(0);
  if(id==='reset'||place){enter(L);showToast(L?'本组已重置，已过关的成绩会保留':'已恢复初始球位');return}
  if(id==='expand')return toggleFocus();
  if(id==='assist'){
    guideOn=!guideOn;el.setAttribute('aria-checked',guideOn);drawTable();return
  }
  if(id==='explain')return realTable();
  if(id==='dismiss')return $('modal').close();
  if(id==='watch'){
    $('modal').close();
    ready();if(L===1)showDryDemo();else animateShot('demo');
    return
  }
  if(id==='history')return history();
  if(id==='help')return help();
  if(id==='stage')return modal('选择关卡',levelList('m'));
  if(id==='stop'){if(mode==='demo')ready();else showOutcome();return}
  if(id==='retry'){
    if(report.pass||L===1)enter(L);else ready();return
  }
  if(id==='next'){
    if(L===9)history();else choose(L+1);return
  }
  if(id==='continue'){
    if(L===7){
      const min=Math.min(...slots().map(k=>items[k]?.length||0));
      power=slots().find(k=>(items[k]?.length||0)===min)
    }else if(L!==8||has(zone))setSlot(pending());
    if(L===8)angle=0;
    ready();return
  }
  if(id==='keep')return continueFree();
  if(id==='replay'&&sim)return animateShot('replay');
  if(!L&&key&&mode==='result')ready();
  if(mode!=='ready'||pull||grab)return;
  if(nudge)pointAngle(angle+Number(nudge)*(L===0?.5:.1));
  if(key){
    if(key==='power')power=Number(v);
    if(key==='hit')hit=v;
    if(key==='pace')pace=Number(v);
    if(key==='zone')zone=Number(v);
    controls();drawTable();defaultHint();return
  }
  if(id==='fire'){
    if(L===1){if(e.detail===0)hint('按住空格，指针到绿区时松开','hand')}
    else animateShot('play')
  }
  if(id==='demo'){
    if(L===1)showDryDemo();else animateShot('demo')
  }
}
$('scene').addEventListener('pointerdown',down);
$('scene').addEventListener('pointermove',move);
$('scene').addEventListener('pointerup',up);
$('scene').addEventListener('pointercancel',abortMove);
$('table').oncontextmenu=e=>e.preventDefault();
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('#fire');
  if(b&&L===1&&e.button===0){
    e.preventDefault();b.setPointerCapture(e.pointerId);startRhythm(e.pointerId)
  }
});
document.addEventListener('pointerup',e=>releaseRhythm(e.pointerId));
document.addEventListener('pointercancel',abortMove);
window.addEventListener('blur',abortMove);
document.addEventListener('click',onClick);
document.addEventListener('input',e=>{if(e.target.id==='angle')pointAngle(+e.target.value)});
$('modal').addEventListener('click',e=>{
  if(e.target===$('modal')){
    const box=$('modal').getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)$('modal').close()
  }
});
$('modal').addEventListener('close',()=>$('content').innerHTML='');
document.addEventListener('keydown',e=>{
  if($('modal').open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Escape'){
    if(document.body.classList.contains('focus'))toggleFocus();
    else if(mode==='demo')ready();
    return
  }
  if(mode!=='ready'||grab||pull){if(pull&&e.code==='Space')e.preventDefault();return}
  if(['ArrowLeft','ArrowRight'].includes(e.code)&&canAim()){
    e.preventDefault();pointAngle(angle+(e.code==='ArrowLeft'?-1:1)*(e.shiftKey?1:.1))
  }
  if(e.code==='Space'&&!e.repeat){
    e.preventDefault();if(L===1)startRhythm('key');else animateShot('play')
  }
  if(e.code==='Space')e.preventDefault();
});
document.addEventListener('keyup',e=>{if(e.code==='Space')releaseRhythm('key')});
window.addEventListener('resize',drawTable);
enter(1);
