// Side view of a level cue. For left/right spin the same plane is shown from above.
function realTable(){
  const side=hit==='left'||hit==='right'||L===9;
  const tips={
    center:'皮头瞄准母球中心，杆身尽量水平。',
    top:'从中心向上约三分之一球半径，平稳送杆。',
    bottom:'从中心向下约三分之一球半径，保持杆尾低平。',
    left:'从持杆方向看偏左少许，击点与球心等高。',
    right:'从持杆方向看偏右少许，击点与球心等高。'
  };
  const note=L===1?'对准母球中心，前送时留一点空隙，不碰球。':tips[hit];
  const canWatch=L&&mode==='ready';
  modal('实台图解 · '+lessons[L][0],`
    <canvas id="sketch" width="1100" height="408" aria-label="${note}"></canvas>
    <p class="sketch-caption">${note}</p>
    <h3>在球台上这样练</h3><p>${details[L]}</p>
    <div class="instruction-note">${icon('flag')}<span>${lessons[L][3]}</span></div>
    <div class="buttons">${button('dismiss','回到球台')}${canWatch?button('watch','看球路示范','play','primary'):''}</div>`);
  $('modal').classList.add('instruction');
  const canvas=$('sketch'),q=canvas.getContext('2d');
  q.scale(2,2);
  const x=236,y=105,r=43;
  const amount=(side?spotXY[hit][0]:spotXY[hit][1])/50-1;
  const off=amount*r,contact=x-Math.sqrt(r*r-off*off);
  const t0=performance.now(),slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text=(s,x,y,color='#fff',size=16)=>{
    q.textAlign='center';q.fillStyle=color;q.font='600 '+size+'px sans-serif';q.fillText(s,x,y)
  };
  const draw=now=>{
    if(!$('modal').open||canvas!==$('sketch'))return;
    const d=(now-t0)/1000%(L===1&&pace?1.9:3.1);
    const f=slow?2:d/(L===1&&pace?.61:1);
    const back=f<1?70*(1-Math.cos(f*Math.PI))*.5:f<1.25?70:f<2?70*(1-((f-1.25)/.75)**2):0;
    const gap=(L===1?14:0)+back;
    q.fillStyle=gradient(q,[0,0,0,204],['#11372f','#125542','#14765b']);
    q.fillRect(0,0,550,204);
    if(!side){
      q.fillStyle=gradient(q,[0,y+r-8,0,204],['#0c9471','#076c50']);
      q.fillRect(0,y+r-8,340,70);
      path(q,[0,y+r,340,y+r],'#a2e9bf63',1)
    }
    q.fillStyle='#061c2440';q.fillRect(340,0,210,204);
    path(q,[340,0,340,204],'#dbeade47',1);
    text(side?'俯视 · 球杆方向':'侧视 · 球杆高度',170,31,'#e4f4e5',16);
    text('持杆视角',445,31,'#e4f4e5',16);
    ball(q,x,y,false,r/16.4);
    q.setLineDash([6,6]);path(q,[5,y,302,y],'#fafffaab',1.4);path(q,[x-r,y,x+r,y],'#29564977',1.4);q.setLineDash([]);
    q.save();q.translate(contact-gap,y+off);q.scale(1.5,1.5);
    cue(q,16,0,0,0,0);q.restore();
    const coral='#e64325';
    circle(q,contact,y+off,5.6,'#fff5d2');circle(q,contact,y+off,3.9,coral);
    const dest=445;
    ball(q,dest,y,false,2.92);
    q.setLineDash([4,4]);
    path(q,[dest-44,y,dest+44,y],'#34564f6b',1.35);
    path(q,[dest,y-44,dest,y+44],'#34564f6b',1.35);
    q.setLineDash([]);
    const [u,v]=spotXY[hit];
    circle(q,dest+(u-50)*.96,y+(v-50)*.96,8,'#fff');
    circle(q,dest+(u-50)*.96,y+(v-50)*.96,6.5,coral);
    text('击球点 · '+spots[hit],445,186,'#ffdf92');
    text(slow?'对准击点':f<1?'缓慢后拉':f<1.25?'稍停一下':f<2?'向前送杆':L===1?'停在球前':'接触母球',170,186,'#ffdf92');
    if(!slow)requestAnimationFrame(draw)
  };
  draw(t0)
}
