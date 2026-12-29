// Two views of Tokyo. Coordinates are in the panorama's original 1200 × 186 space.
function urban(n){
  const dusk=n===4;
  const sea=dusk?145:156;
  const lamps=['#ffc27d','#ffe3a2','#ffd7a9','#fff0ca','#f5a578'];
  const far=dusk?['#9d7684','#917588','#806c85','#ae8288']:['#829ea4','#91acb6','#7397ab','#abbcb5'];
  const faces=dusk?['#524962','#6c536a','#504964','#63506d','#434665']:['#cacbbf','#f4e7cd','#d6d7ca','#c5d7d7','#8badb8'];
  const sides=dusk?['#293451','#373b5b','#253351']:['#466781','#67849a','#527386'];
  const dark=dusk?'#1d2e49':'#39576a';
  function glint(x,y,tint='#ffb054',size=3){
    const shine=c.createRadialGradient(x,y,0,x,y,size);
    shine.addColorStop(0,tint+'cf'); shine.addColorStop(.4,tint+'44');shine.addColorStop(1,tint+'00');
    circle(x,y,size,shine);circle(x,y,size*.17,'#fff4cc');
  }
  // Distant office blocks on the far shore.
  for(let x=357;x<1155;){
    const height=23+r()*20+8*Math.cos(x*.063),w=4+r()*11,y=sea-height;
    const col=pick(far);
    rect(x,y,w,height,col);
    rect(x+2,y-1-r()*4,w*.38,6,col);
    rect(x+w*.68,y,w*.32,height,'#1f45642c');
    if(r()>.53)rect(x+w*.6,y-7,.6,9,col);
    for(let i=x+1;i<x+w*.75;i+=2.55)for(let j=y+2;j<sea;j+=3.4){
      if(r()>.43)rect(i,j,1.45,1.6,dusk&&r()>.74?'#fed0a2':'#243b554c');
    }
    x+=w-r()*1.3;
  }
  // Two visible elevations share a vertical edge. Each reflects a different part of the sky.
  function office(x,top,w,style=0,turn=false){
    const h=sea-top, lit=pick(faces),shadow=pick(sides);
    const wide=w*(.57+r()*.12),narrow=w-wide;
    const pane=style===1?5:3.8,level=style===2?5.5:4;
    const rise=Math.min(w*.14,4.1),mid=turn?x+narrow:x+wide;
    if(style===1){
      rect(mid-2.5,top-4,5,7,shadow);
      rect(mid+.3,top-11,.8,10,shadow);
      if(dusk)glint(mid+.7,top-11,'#ff574d',3);
    }else if(style===0){
      rect(x+w*.2,top-2,w*.44,6,shadow);rect(x+w*.21,top-2,w*.28,6,lit);
    }
    function face(a,b,pale,toLeft){
      const width=b-a;
      c.save();
      c.transform(1,(toLeft?-1:1)*rise/width,0,1,a,top+(toLeft?rise:0));
      const glaze=pale?grad(0,0,0,h,lit,dusk?'#313b57':'#8b9e9d'):grad(0,0,width,0,shadow,dark);
      rect(0,0,width+.2,h+1,glaze);
      const count=Math.max(1,Math.round(width/(pale?pane:pane*.78))),gap=(width-1.6)/count;
      if(style===2)for(let i=0;i<=count;i++)rect(i*gap+.38,0,.65,h,pale?'#ffebbb70':'#cad3db48');
      for(let k=2.3;k<h;k+=level){
        if(style===1)rect(0,k-.5,width,level*.77,dusk?'#1e2d4b':'#284c66');
        else if(style===0)rect(.25,k-.3,width-.5,.5,'#19294255');
        const warmRow=dusk&&r()>.73;
        for(let i=0;i<count;i++){
          let glass;
          if(dusk)glass=warmRow&&r()>.18||r()>(pale?.67:.79)?pick(lamps):pick(['#283855','#303b59','#384669','#788499']);
          else glass=pale?pick(['#568099','#7095a5','#3b617a','#6f8691','#9ab0b3']):pick(['#253d58','#516e86','#264661','#88a1b6']);
          const start=.95+i*gap,sw=gap-.93;
          rect(start,k,sw,level*(style===2?.69:.54),glass);
          if(style===1)rect(start,k,sw,.54,'#ffdda968');
        }
      }
      rect(0,.2,width,pale?1.25:.75,pale?(dusk?'#e89a74':'#fff6df'):shadow);
      rect(toLeft?width-.5:0,0,.6,h,pale?'#fff9e15a':'#111e354d');
      c.restore();
    }
    face(x,mid,true,true);face(mid,x+w,false,false);
    if(dusk&&w>26)glint(mid,top,'#ff734b',3.2);
  }
  c.save();c.beginPath();c.rect(347,0,850,sea);c.clip();
  const blocks=dusk?[
    [384,85,35],[427,70,51,2],[475,88,28],[492,55,40,1],[523,73,25,0,true],[592,99,22],
    [639,86,29,2],[664,65,31,1],[691,81,18],[706,104,26,2],[733,110,16],
    [774,95,28],[797,67,39,2],[824,88,23,1],[902,76,36,1],[928,43,34,2],
    [949,69,38,0,true],[988,36,45,1],[1027,69,32],[1061,80,48,1],[1093,43,50]
  ]:[
    [398,100,26],[435,89,44,2],[472,77,35,1],[505,44,34,0],[531,72,22,2],
    [558,102,19],[598,107,31,0,true],[635,99,22],[675,84,32,2],
    [703,109,25],[744,118,20],[771,92,22],[792,72,35,1],[897,100,24],
    [913,64,29,2],[939,42,46,0,true],[980,90,27],[1007,68,48,1],[1057,81,42],[1095,53,32,1]
  ];
  for(const b of blocks)office(...b);
  for(let x=390;x<1112;){
    const w=12+r()*16;
    office(x,sea-18-r()*33,w,pick([2,1,0]),r()>.6);x+=w-1;
  }
  c.restore();
  if(!dusk){
    // The vermilion and ivory lattice of Tokyo Tower, with two observation decks.
    move(869,10,()=>{
      const red='#c93524',darker='#8e3325',cream='#fff7dc',sunlit='#ee6531';
      const segments=[[30,1.1],[46,2.4],[58,3.7],[72,5.1],[84,6.5],[93,8],[104,11.5],[116,16],[130,23]];
      for(let i=1;i<segments.length;i++){
        const [y1,a]=segments[i-1],[y2,b]=segments[i];
        const paint=i===1||i===3?cream:red;
        for(let side of [-1,1]){
          path(`M${a*side} ${y1}L${b*side} ${y2}L${(b*.59)*side} ${y2}L${a*.58*side} ${y1}Z`,paint+'75');
          stroke(`M${side*a} ${y1}L${side*b} ${y2} M${a*.59*side} ${y1}L${b*.59*side} ${y2}`,paint,1.35+i*.095);
          stroke(`M${a*side} ${y1}L${b*.59*side} ${y2} M${a*.59*side} ${y1}L${b*side} ${y2}`,side===1?darker:paint,.87);
        }
        if(y1<106)stroke(`M-${a} ${y1}L${b} ${y2}H-${b}L${a} ${y1}H-${a}`,paint,1.3);
      }
      stroke('M-15 121 Q0 95 15 121 M-14 114H14',red,1.9);
      stroke('M-11 110L11 114M11 110L-11 114 M-7 103L7 110M7 103L-7 110',red,1.45);
      for(let i=0;i<=32;i+=4)rect(-.65-i*.04,i,1.3+i*.08,4,i%8===0?red:cream);
      rect(-1.8,31,3.6,3,darker);rect(-2.5,32,5,5,red);
      rect(-1,52,2,32,darker);
      for(const [y,z] of [[38,.53],[73,1]]){
        move(0,y,()=>{
          path('M-10 0H10L9 10H-9Z',cream,darker,.75);
          rect(-9.7,1,19.4,2,red);rect(-9,4,18,3,'#344759');rect(-9.7,8,19.4,2,darker);
          for(let t=-8;t<8;t+=2.5)rect(t,4,.66,3,cream);
          rect(-9,8.1,11,1.5,sunlit);rect(-7,-1,14,1.6,red);
        },z);
      }
      for(let i=0;i<4;i++)rect(-6-i*.5,86+i*3.2,12+i,.8,sunlit);
      stroke('M-5 74L-2 45M-6 82Q-9 107 -24 130',sunlit,.95);
    });
    return;
  }
  // The warm lights of the waterfront are broken into short reflections in Tokyo Bay.
  rect(350,sea,850,46,grad(0,sea,0,186,'#273855','#524e64','#283750'));
  rect(350,sea-3,850,4,'#202e4b');
  for(let x=364;x<1140;x+=2+r()*10){
    let hue=pick(lamps);
    circle(x,sea-3,.78,hue);
    if(r()>.45)glint(x,sea-3,'#ffac54',3+r()*3);
    const h=7+r()*39;
    for(let k=0;k<h;k+=r()*4+1.3){
      const width=1+r()*(k*.2+3);
      rect(x-width*.6+(r()-.5)*k*.33,sea+2+k,width,r()+.4,hue+pick(['72','55','b2','38','44']));
    }
  }
  for(let i=0;i<330;i++)rect(386+r()*720,146+r()*40,2+14*r(),r()*.95,pick(['#9096ac78','#282c4e85','#10254488']));
  // Twin suspension cables, each suspended above the deck by fine vertical hangers.
  const stone='#f4dbb8',steel='#606177';
  function cables(offset){
    const parts=[[392,145,578,64,119],[578,64,876,51,174],[876,51,1090,145,131]];
    for(const [x,y,X,Y,control] of parts){
      const profile=t=>y*(1-t)**2+2*t*(1-t)*control+t*t*Y;
      const d=`M${x+offset} ${y}Q${(x+X)/2+offset} ${control} ${X+offset} ${Y}`;
      stroke(d,steel,1.9);stroke(d,stone,1.15);
      for(let px=x+8;px<X;px+=8){
        const py=profile((px-x)/(X-x));
        if(py<132){
          rect(px+offset,py,.7,133-py,offset?'#ffd8af8f':'#f5e4d6');
          if(!offset)circle(px,py,.77,'#fff0bd');
        }
      }
    }
  }
  cables(10);
  for(const [x,y,z] of [[578,64,.87],[876,51,1]]){
    move(x,y,()=>{
      const span=60+z*57;
      path(`M-6 ${span}L-2 -4H2L.3 ${span}Z M13 ${span}L9 -4H13L19 ${span}Z`,steel,'#343d52',.6);
      path(`M-6 ${span}L-2 -4H.7L-2 ${span}Z M13 ${span}L9 -4H12L16 ${span}Z`,stone);
      for(let k of [2,16,34,77]){
        let e=k*.034;
        rect(-e,k,11+2*e,4.5,steel);rect(-e,k,11+2*e,2.8,stone);
        stroke(`M${-e} ${k+4}l${10+2*e} -4 M${-e} ${k}l${10+2*e} 4`,'#fff1ce',.8);
      }
      for(let px of [-1,10]){rect(px-.3,-7,.85,3,stone);glint(px,-7,'#ff5a3d',4)}
      rect(-8,span-8,30,8,'#252a44');rect(-8,span-8,30,2,'#b88068');
    },z);
  }
  cables(0);
  for(let x=398;x<1130;x+=58){
    if(x<550||x>922)rect(x,135,7,19,dark);
  }
  rect(364,132,781,9,'#24304b');rect(364,131,781,2,stone);
  for(let x=391;x<1140;x+=8){
    stroke(`M${x} 134l4 5l4 -5`,'#8c8790',1);
    circle(x,133,.8,'#ffd59d');
    if((x-391)%32===0){
      rect(x,126,.75,6,'#d3ced0');
      glint(x+.3,126,'#ffbf73',4.2);
    }
  }
  rect(365,139,780,1,'#d19977');
}
