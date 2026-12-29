// All table graphics use the same coordinates as the simulation, with 55 units for the rail.
const TableArt = (() => {
  const PAD=55, W=1110, H=610, PI=Math.PI, TAU=2*PI;
  const circle=(g,x,y,r,color)=>{
    g.fillStyle=color; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill();
  };
  const gradient=(g,a,colors)=>{
    const l=a.length===4 ? g.createLinearGradient(...a) : g.createRadialGradient(...a);
    colors.forEach((col,i)=>Array.isArray(col)?l.addColorStop(...col):l.addColorStop(i/(colors.length-1),col));
    return l;
  };
  const rounded=(g,x,y,w,h,r,color)=>{
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  };
  const path=(g,pts,color,stroke=0)=>{
    g.beginPath();
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    if(stroke){g.lineWidth=stroke;g.strokeStyle=color;g.stroke()}
    else{g.closePath();g.fillStyle=color;g.fill()}
  };
  let seed=31415;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  function wood(g,len){
    const colors=['#482417','#66351e','#844826','#98502b','#924725','#803b1e','#622811','#55230f','#35190e'];
    g.fillStyle=gradient(g,[0,-52,0,-20],colors);g.fillRect(0,-52,len,32);
    // Fine wavy grain with occasional long darker streaks
    g.save();g.beginPath();g.rect(0,-52,len,32);g.clip();
    for(let i=0;i<380;i++){
      const x=random()*(len+280)-280,y=-52+random()*33,d=random()*280+20;
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+d*.26,y+(random()-.5)*4,x+d*.7,y+(random()-.5)*3,x+d,y+(random()-.5)*4);
      g.lineWidth=.25+random()**2*1.4;
      g.strokeStyle=random()<.52?'rgba(45,11,0,'+random()*.35+')':'rgba(255,187,105,'+random()*.23+')';g.stroke();
    }
    g.restore();
    g.fillStyle=gradient(g,[0,-53,0,-20],['#190d0c88',[.08,'#ffbe8260'],[.16,'#ffc48e12'],[.69,'#21070016'],[.78,'#ffd49540'],[.83,'#180805a0'],[.89,'#57220840'],'#0f0e0d']);
    g.fillRect(0,-53,len,33);
    for(let x=125;x<len;x+=125){
      if(x===500)continue;
      g.save();g.translate(x,-37);
      path(g,[-5.8,0,0,-3.6,5.8,0,0,3.9],'#431905');
      path(g,[-5.3,-.3,0,-3.6,5.3,-.3,0,2.9],gradient(g,[0,-4,0,4],['#fffdeb','#f9e9c4','#c69b5f']));
      g.restore();
    }
  }
  function cushion(g,start,end,corner1,corner2){
    const a=start+(corner1?39:28), b=end-(corner2?39:28);
    const c=corner1?21:8, d=corner2?21:8;
    const pts=[a-c,-22,b+d,-22,b,0,a,0];
    g.save();
    g.shadowColor='#00241eba';g.shadowBlur=11;g.shadowOffsetY=4;
    path(g,pts,'#014335');
    g.shadowColor='transparent';
    path(g,pts,gradient(g,[0,-23,0,0],['#042b22',[.08,'#03503d'],[.24,'#087a5b'],[.63,'#14996f'],[.86,'#29aa7e'],[.92,'#118861'],'#00573e']));
    path(g,[a-c,-22,a,0,a+5,-3,a-c+5,-22],'#022d254b');
    path(g,[b+d,-22,b,0,b-5,-3,b+d-5,-22],'#022d254b');
    path(g,[a,-2,b,-2],'#58d79f80',.95);
    g.restore();
  }
  function pocket(g,side){
    g.save();
    if(side){
      rounded(g,-38,-54,76,34,5,gradient(g,[0,-54,0,-21],['#161915','#3a3931','#24221e','#120f0e']));
      for(const dir of [-1,1]){
        g.save();g.scale(dir,1);
        g.fillStyle=gradient(g,[0,-54,0,-22],['#66431f','#e5c084','#97672f','#503310']);
        g.fillRect(36,-52,3,28);g.restore();
      }
    }else{
      g.beginPath();g.moveTo(-54,40);g.lineTo(-54,-17);g.quadraticCurveTo(-54,-54,-17,-54);
      g.lineTo(40,-54);g.lineTo(40,-21);g.lineTo(24,-20);g.lineTo(-20,24);g.lineTo(-21,40);g.closePath();
      g.fillStyle=gradient(g,[-47,-47,1,1],['#0d0f10','#363733','#272720','#141411','#100f0d']);g.fill();
      g.save();g.clip();
      g.lineWidth=1.6;
      for(let i=0;i<4;i++){
        g.beginPath();g.roundRect(-51+i*2,-51+i*2,145,145,34-i*2);
        g.strokeStyle=['#ffffff24','#11090099','#ffffff10','#ffffff10'][i];g.stroke()
      }
      g.restore();
      for(let i=0;i<2;i++){
        g.save();if(i)g.transform(0,1,1,0,0,0);
        g.fillStyle=gradient(g,[0,-54,0,-21],['#4c301b','#987347','#efce93','#81552a','#3a2412']);
        g.fillRect(38,-53,4,31);
        g.restore();
      }
    }
    const x=side?0:-5, y=side?-12:-5, r=side?29:32;
    g.translate(x,y);
    circle(g,0,0,r+2,gradient(g,[0,-r,0,r],['#121110','#181716','#030504','#152e22']));
    circle(g,0,0,r,gradient(g,[0,-r,0,r],['#050404','#282722','#312d25','#070908']));
    circle(g,0,0,r-3,gradient(g,[0,-r,0,r],['#080808','#060707','#101110','#292721']));
    circle(g,0,.6,r-5,gradient(g,[0,-7,0,0,4,r-5],['#030605','#040605','#070a09','#100f0b']));
    g.restore();
  }
  function background(){
    const c=document.createElement('canvas'); c.width=W*2;c.height=H*2;
    const g=c.getContext('2d');g.scale(2,2);g.translate(PAD,PAD);
    rounded(g,-55,-55,W,H,39,'#190f09');
    rounded(g,-53,-53,W-4,H-4,37,gradient(g,[0,-55,0,555],['#a86235','#522715','#35190e']));
    g.fillStyle=gradient(g,[470,200,20,500,250,600],['#14916e','#0c8764','#097859','#00503d']);
    g.fillRect(-23,-23,1046,546);
    g.save();g.beginPath();g.rect(-20,-20,1040,540);g.clip();
    g.lineWidth=1.1;g.strokeStyle='#d1ffe035';
    g.beginPath();g.moveTo(232,0);g.lineTo(232,500);
    g.moveTo(232,352);g.arc(232,250,102,PI/2,PI*1.5);g.stroke();
    for(const x of [232,500,768])circle(g,x,250,2.8,'#deffe54a');
    for(let i=0;i<4;i++){
      g.save();g.translate(i===1||i===2?1000:0,i>1?500:0);g.rotate(i*PI/2);
      g.fillStyle=gradient(g,[0,0,0,25],['#00171050','#0639260a','#00312400']);
      g.fillRect(0,0,1000,25);g.restore();
    }
    g.restore();
    for(let i=0;i<4;i++){
      g.save();g.translate(i===1||i===2?1000:0,i>1?500:0);g.rotate(i*PI/2);
      wood(g,i%2?500:1000);
      if(i%2)cushion(g,0,500,true,true);
      else {cushion(g,0,500,true,false);cushion(g,500,1000,false,true)}
      g.restore();
    }
    for(let i=0;i<4;i++){
      g.save();g.translate(i===1||i===2?1000:0,i>1?500:0);g.rotate(i*PI/2);
      pocket(g,false);
      if(i%2===0){g.translate(500,0);pocket(g,true)}
      g.restore();
    }
    // Seeded, low-contrast cloth fibres and rail texture, baked once.
    const bits=g.getImageData(0,0,c.width,c.height),d=bits.data;
    for(let j=0;j<d.length;j+=4){
      const n=(random()+random()-1)*(d[j+1]>d[j]+35?19:7);
      d[j]+=n;d[j+1]+=n;d[j+2]+=n;
    }
    g.putImageData(bits,0,0);
    return c;
  }
  function ball(g,x,y,red=false,s=1,a=0){
    if(s<=0)return;
    g.save();g.translate(x,y);g.scale(s,s);
    g.save();g.scale(1,.81);
    circle(g,2,9,24,gradient(g,[1,7,6,2,9,24],['#001911dc','#00120db0','#00140e00']));
    g.restore();
    circle(g,0,0,16.4,gradient(g,[-5,-7,0,0,0,16.5],red?
      ['#ff795b','#f64025','#d62312','#ac160c','#71170e']:
      ['#ffffff',[.44,'#fffef4'],[.68,'#eeeadd'],[.88,'#c9c6b7'],'#8f9584']));
    if(red){
      g.save();g.rotate(a);circle(g,0,-1,8.7,'#fff9e6');
      g.fillStyle='#211c17';g.font='bold 14px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('3',0,0);g.restore();
    }
    g.fillStyle=red?'rgba(255,255,255,.66)':'white';
    g.beginPath();g.ellipse(-6,-10,4.8,2.2,-.45,0,TAU);g.fill();circle(g,-11,-6,1.3,'#ffffff85');
    g.restore();
  }
  function cue(g,x,y,angle,back=0,offset=0,opacity=1){
    g.save();g.globalAlpha=opacity;g.translate(x,y);g.rotate(angle*PI/180);g.translate(-16-back,offset);
    const shape=[-820,-11,-10,-5.6,0,-5.6,0,5.6,-10,5.6,-820,11];
    g.shadowColor='#00130ed9';g.shadowOffsetY=7;g.shadowBlur=9;
    path(g,shape,'#41230c');g.shadowColor='transparent';g.clip();
    const band=(a,b,r,colors)=>{
      g.fillStyle=gradient(g,[0,-r,0,r],colors);g.fillRect(a,-15,b-a,30);
    };
    const black=['#080808','#493c31','#15110f','#1e1513','#060504'];
    const gold=['#7b4820','#ffe8a2','#d69544','#f7bf57','#723c16'];
    band(-820,-140,11,black);
    band(-802,-798,11,gold);band(-793,-790,11,gold);band(-465,-460,9,gold);
    band(-245,-12,7.2,['#845122','#e9ba7c','#ffe7b7','#f2cc93','#d4a060','#94501e','#432d0c']);
    for(let i=0;i<10;i++){
      const y=-5+i*1.1;
      path(g,[-210,y*1.3,-175,y,-16,y*.88],'#7d421326',.48);
    }
    band(-450,-267,9,['#090806','#673517','#ad6434','#7d3717','#421a0a','#140d08']);
    for(let i=-420;i< -290;i+=27){
      path(g,[i,-10,i+19,0,i,10,i+4,0],'#dc974338');
    }
    band(-318,-235,8.6,black);
    for(const i of [-319,-313,-275,-247,-239])band(i,i+(i===-275?6:2.6),8.5,gold);
    path(g,[-236,-5,-155,-3,-236,-.5],'#3b1a0b');
    path(g,[-236,1,-178,3,-236,5],'#572c0e');
    band(-15,-4,5.8,['#7e715e','#f9f1d9','#fff6e8','#b3a48b','#726554']);
    band(-4,0,5.8,['#162320','#86bbbb','#497a8b','#112f3c']);
    g.restore();
  }
  return {W,H,PAD,background,ball,cue,circle,path,rounded,gradient};
})();
