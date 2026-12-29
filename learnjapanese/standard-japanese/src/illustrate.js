// Draw the panorama at print resolution, then store a compact, self-contained WebP.
async function draw({unit=1, width, quality}={}){
const canvas=document.createElement('canvas'), W=1200,H=186,Z=width?width/W:(unit===1?3:2)
const city=unit===2||unit===4, evening=unit===4, autumn=unit===3, winter=unit===5, farewell=unit===6
const c=canvas.getContext('2d')
canvas.width=W*Z;canvas.height=Math.round(H*Z);c.scale(Z,Z)
let seed=7019
const r=()=>((seed=seed*16807%2147483647)/2147483647), pick=a=>a[~~(r()*a.length)]
const path=(d,fill,stroke,w=1)=>{let p=new Path2D(d); if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
const stroke=(d,color,w)=>path(d,null,color,w)
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
const circle=(x,y,a,col,b=a)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
const grad=(x,y,X,Y,...stops)=>{let g=c.createLinearGradient(x,y,X,Y);stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g}
const move=(x,y,f,scale=1,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);f();c.restore()}
const paper='#f5edda', light='#fff9e9', ink='#294157'
const skies=[
 ['#a1c4d3','#d4ded9','#fff1cf'],['#76abc8','#b4d6da','#f9edcb'],
 ['#e8b26e','#fada9d','#fff0c8'],['#4b567d','#e99778','#ffdc83'],
 ['#6596ae','#bcd2d8','#fff5e7'],['#d9977e','#ffcca5','#ffefbd']
]
rect(0,0,W,H,grad(0,0,0,145,...skies[unit-1]))
circle(unit===6?677:625,evening?49:76,evening?28:46,evening?'#ffebbf':grad(0,20,0,130,'#d94434','#ed7051','#ff9b64'))
// Bands of wind-swept cloud
function cloud(x,y,s,opacity){
 move(x,y,()=>{c.globalAlpha=opacity*(evening?.34:1);path('M0 0 Q28 -4 62 -6 Q81 -10 96 -9 Q111 -9 137 -7 Q152 -5 207 -4 L270 -1 L125 -2 Q143 0 168 1 Q135 1 115 1 L60 1Z',light)
 rect(113,4,94,.8,light);rect(24,-4,45,.7,light)},s)
}
cloud(704,21,.96,.58);cloud(826,40,1.24,.82);cloud(895,51,.85,.95);cloud(931,65,.96,.68);
cloud(286,57,.99,.58);cloud(370,68,1.04,.82);cloud(476,86,.68,.85);cloud(536,98,.63,.95);cloud(778,68,.43,.55)
for(let i=0;i<48;i++)rect(350+r()*800,8+r()*120,8+r()*110,r()*.52,'#fffbeb88')
// A snowy ridgeline and blue folds of Mount Fuji.
const fuji='M479 149 Q535 139 579 122 L632 102 L659 87 L688 70 L708 54 L717 48 L734 31 L740 32 L747 31 L749 33 L759 31 L767 32 L770 30 L775 31 L805 56 L823 68 L839 76 L869 93 L911 111 Q975 135 1041 149Z'
path(fuji,grad(0,33,0,140,'#3d6b99','#688db0','#b6cbd1'))
c.save();c.clip(new Path2D(fuji))
path('M768 27L701 148H470V28Z',grad(0,33,0,135,'#809eba','#c1d2da'))
path('M774 29 L794 60 L815 78 L804 66 L852 99 L835 82 L909 118 L979 141 L1003 115Z','#294f7da0')
path('M764 33 L745 84 L756 65 L738 113 L800 159 L835 155 L793 89Z','#32568145')
for(let i=0;i<195;i++){
 let a=r()*2-1,x=755+19*a,y=30+r()*8,dx=(175+r()*128)*a,dy=53+65*r(),b=y+dy,d=x+dx
 const j=()=>r()*7-3.5
 path(`M${x} ${y} Q${x+dx*.33+j()} ${y+dy*.5} ${d} ${b} L${d+2+j()} ${b+2+j()} Q${x+dx*.32+j()} ${y+dy*.48} ${x} ${y}`,pick(['#284f7c38','#fbf4e466','#f6f8e752','#20447036','#224d7a43']))
}
path('M666 85 L702 62 L685 78 L724 54 L716 65 L733 51 L717 79 L734 58 L732 66 L747 46 L745 60 L751 52 L753 72 L760 43 L768 53 L773 67 L772 53 L784 70 L778 54 L788 63 L783 48 L814 71 L796 52 L839 77 L833 23 H662Z',light)
path('M768 31L777 38L786 54L776 44L786 62L776 50L771 50L766 40L765 46L760 40L758 56L754 61L757 40L750 50L754 37Z','#b8cad9')
path('M734 31L717 56L725 49L708 69L689 82L707 64L675 82L663 78L691 46Z','#fff8e7')
for(let i=0;i<90;i++){
 let x=730+r()*49,d=(x-756)*2*r(),y=46+r()*24
 stroke(`M${x} 33l${d*.4} ${(y-33)*.53}l${d*.6} ${(y-33)*.47}`,'#fffbedb0',r()*1.45)
}
c.restore()
cloud(793,96,1.34,.73);cloud(520,108,.75,.76);cloud(654,118,.61,.6)
function ridge(x,y,end,col,small=0,tree=false){
 let line='M'+x+' '+H
 const slope=(end-x)/(y.length-1)
 for(let i=x;i<end;i+=1.3){
 const pt=(i-x)/slope,n=~~pt,f=pt-n
 const h=y[n]+(y[n+1]-y[n])*f+Math.sin(i/7)*small+Math.sin(i/2.6)*small*.6+r()*small
 line+='L'+i+' '+h
 if(tree&&r()<.6){let a=2+r()*9;path('M'+i+' '+(h-a)+'l'+a*.36+' '+(a+3)+'h-'+a*.68+'Z',col)}
 }
 path(line+'L'+end+' '+H+'Z',col)
}
ridge(95,[124,100,115,107,85,93,78,92,95,105,110,111,125,134,147,146,139,130,128,120,105,89,96,68,58,75],1202,'#91acb5',1.25)
ridge(110,[109,105,126,122,99,107,118,102,116,121,132,137,145,150,142,132,140,124,112,115,87,94,72,92],1202,'#668ca1',1.6)
ridge(140,[118,124,135,110,123,126,127,135,134,148,143,153,155,150,136,127,110,100,120,97],1202,'#466e83',1.3,true)
rect(111,146,1100,60,'#9cbdc4')
for(let i=0;i<280;i++)rect(312+r()*765,146+r()*45,3+r()*32,r()+.1,pick(['#f4e9cb','#c2d2cd','#648698']))
for(let i=0;i<126;i++)move(384+r()*660,138+r()*9,()=>{
 const w=7+r()*12,h=4+r()*6;rect(0,-h,w,h,pick([paper,'#93a8ae','#bdbfb1','#eee1bf']));path(`M-2 ${-h}l4 -3h${w-4}l4 3Z`,pick(['#334960','#516477','#a05d4e']))
 for(let j=0;j<w-3;j+=3.8)rect(j+1,-h+1,2,2,'#526776')
 if(r()<.2)rect(1,-h-5,2,4,'#36495b')
},.55+r()*.7)
ridge(278,[109,122,135,153,151,155,149,153,136,113,104],1202,'#365d66',1.6,true)
rect(306,155,900,32,'#99b7b9')
for(let i=0;i<110;i++)rect(308+r()*650,156+r()*32,3+r()*38,.3+r()*1,pick(['#f4e9cb','#c2d2cd','#608793']))
// Railway viaduct
if(evening)rect(0,0,1200,H,grad(0,0,0,179,'#6b417109','#e070594e','#5424549a'))
if(autumn)rect(0,0,1200,H,grad(0,0,0,159,'#cb571100','#cd4a1715','#7c42384d'))
if(city)urban(unit)
if(autumn)lake()
if(winter)temple()
if(farewell)airport()
if(unit<3){
for(let i=422;i<1102;i+=98){
 rect(i,165,12,25,'#6d7370');rect(i,165,5,25,'#b6a690');rect(i-4,166,20,5,ink)
 for(let t=0;t<98;t+=14)stroke(`M${i+t} 164l7 9l7 -9`,ink,1.6)
}
rect(360,162,840,4,ink);rect(360,166,840,1.4,'#57777b');rect(360,172,840,2,ink)
for(let i=411;i<1140;i+=133){
 rect(i,115,1.9,48,ink);rect(i+2,115,.6,48,'#b4c0b2')
 stroke(`M${i} 130h22l-22 -10v5h16`,ink,.9)
 stroke(`M${i} 117q65 10 133 0M${i} 130q65 3 133 0`,ink,.6)
}
function train(x,y,n){
 move(x,y,()=>{
 if(n>0)rect(-4,3,6,20,ink)
 for(let i of [8,83]){rect(i,22,21,4,ink);circle(i+5,26,2.6,ink);circle(i+16,26,2.6,ink)}
 rect(0,2,112,21,'#bd3a2a')
 rect(2,2,110,10,'#d95135')
 rect(0,6,112,10,'#fff1c7')
 rect(0,16,112,1.2,'#9a241e')
 rect(0,21.7,112,2.3,'#732d2c')
 for(let i=0;i<13;i++){
 let xx=2+i*8.4
 if(i===1||i===6||i===11){
 rect(xx-.5,4.6,8,16.2,'#ad3428');rect(xx,5,7,15.4,'#da5335')
 rect(xx,6,7,10,'#efc18e');rect(xx+3.3,5,.4,15,'#8b3c2f')}
 rect(xx,7,6.7,6.6,ink);rect(xx+.5,7.5,5.6,4,'#486478');rect(xx+3.2,7,.36,7,'#d8c69b')
 }
 rect(2,1,108,1.5,'#e2decc');rect(4,0,104,1,'#344755')
 for(let a of [18,43,68])rect(a,-2,17,2,'#727775')
 if(n!==1)stroke('M75 0l8 -3l-8 -3l7 -1h-12',ink,1)
 if(n===0){rect(0,4,2,17,'#ba3428');circle(.8,17,1,light);rect(1,4,6,1,'#fcdb8b')}
 },.98)
}
for(let n=0;n<4;n++)train(564+n*112,136,n)
}
// Evergreen banks
c.save()
if(unit>1)c.translate(evening?110:55,12)
ridge(0,[166,124,131,136,148,139,154,171,182,185,192],683,'#274458',1.5,true)
ridge(763,[206,188,178,170,169,155,139,126,114,106],1202,'#1d3845',1.8,true)
function sprays(x,y,size,palette,count){
 for(let i=0;i<count;i++){
 let a=r()*Math.PI*2,b=r()**.5*size
 let X=x+Math.cos(a)*b*1.45,Y=y+Math.sin(a)*b
 let col=pick(palette)
 circle(X,Y,1+r()*size*.23,col)
 }
}
for(let i=0;i<45;i++)sprays(390+i*4,139+i*1.26+10*r(),7+r()*12,['#56716a','#304c51','#6f806c','#243f4b'],55)
for(let i=0;i<50;i++)sprays(901+i*6,183-i*1.4+17*r(),14,['#244551','#213742','#4a635c','#61746a'],54)
for(let i=0;i<24;i++)sprays(428+i*6,140+i*2.1+r()*12,5+r()*10,foliage(1),65)
for(let i=0;i<42;i++)sprays(874+i*8,190-i*1.9+20*r(),8+r()*12,foliage(2),76)
for(let i=0;i<32;i++)sprays(965+i*9,201-i*1.3+13*r(),10+r()*12,['#203942','#1d333f','#30484c'],50)
c.restore()
// Foreground flowering cherry
c.save()
if(unit>1)c.translate(city?85:farewell?60:25,0)
if(evening)c.globalAlpha=.84
function blossom(x,y,z){
 move(x,y,()=>{
 if(autumn){
  path('M0 5L-9 8L-6 4L-12 2L-7 0L-10 -8L-3 -5L0 -15L3 -5L10 -8L7 0L12 2L6 4L9 8Z',pick(['#d04521','#b72f1d','#ff9426','#e35b23','#ad2516','#faad3c']))
  stroke('M0 11V-10M0 2L-7 -5M0 2L7 -5M0 2L-7 3M0 2L7 3','#963121',.55)
  return
 }
 if(winter){
  for(let i=0;i<22;i++)stroke('M0 0l'+(r()*19-10)+' '+(-3-r()*13),pick(['#153c45','#283f46','#346561','#587265']),1.7)
  circle(0,-11,7,light,3.7);circle(-4,-10,5,'#e0ebeb',2);return
 }
 let a=pick(['#f9c5b4','#ffdfcb','#fff1d9','#f9c7bc','#f6ac9f'])
 for(let i=0;i<5;i++){c.rotate(Math.PI*.4);path('M0 0Q-5 -2 -4 -7Q-3 -10 -1.3 -10L0 -8.3L1 -10Q5 -10 4 -5Q3 -1 0 0Z',a);path('M0 0L-2 -5L0 -4L1 -6L2 -2Z','#dc706166')}
 circle(0,0,1.8,'#b74540')
 for(let i=0;i<6;i++){c.rotate(1.047);stroke('M0 0L0 3.2','#c96859',.35);circle(0,3.2,.57,'#ffe19b')}
 },z,r()*3)
}
const bark='#3a3740'
path('M1200 9Q1141 37 1111 43L1062 70L1032 76L1088 49L1075 50L1030 42L971 51L1005 41L1048 39L1096 44L1143 22L1175 1L1200 -8Z',bark)
path('M1200 72L1179 76L1141 69L1110 77L1075 106L1118 77L1155 75L1200 82Z',bark)
for(let d of ['M1134 35L1090 16L1026 13L990 -3','M1068 64L1058 91L1031 110','M1038 74l-45 6l-20 10','M1084 45l-29 -18l-57 -5','M1010 45l-31 -7l-61 19','M1161 78l-35 31l-46 18','M1174 77l-18 44l-33 19','M1110 43l29 22l49 41','M1172 18l-55 -12l-95 -8','M1071 65l-29 6l-44 -10','M1156 18l-39 19l-18 31'])stroke(d,bark,2.25)
for(let [x,y,b] of [[1180,14,32],[1091,15,19],[1022,11,24],[1065,43,21],[962,43,19],[1020,72,18],[1054,94,16],[1132,65,23],[1201,84,32],[1142,118,21],[1095,113,12],[966,1,17],[1130,1,25],[1092,67,13]]){
 for(let i=0;i<14;i++){let a=r()*7,t=r()*b,dx=Math.cos(a)*t*1.4,dy=Math.sin(a)*t
 stroke(`M${x} ${y}l${dx} ${dy}`,bark,.8)
 if(i%4===1)move(x+dx,y+dy,()=>path('M0 0Q2 -10 14 -9Q9 0 0 0',pick(['#574751','#954b45','#905041'])),.87,a)
 blossom(x+dx,y+dy,.35+r()*.63)
 }}
for(let i=0;i<20;i++)move(905+r()*255,45+r()*127,()=>path('M0 0Q-4 -3 0 -7L3 -5L3 -7Q5 0 0 0',autumn?'#dc492a':winter?light:pick(['#f7ad9b','#e58882','#ffe3d2'])),.5+r()*.8,r()*6)
c.restore()
if(winter)for(let i=0;i<320;i++)circle(350+r()*850,r()*190,r()*1.8,'#fffef1cd')
// Birds
for(let [x,y,z,a] of [[503,48,.86,-.1],[526,36,.63,-.27],[545,53,.47,.09],[856,31,.48,.08]])if(unit===1||x<820)move(x,y-(city?12:0),()=>path('M-12 -5Q-4 -5 0 0Q6 -6 14 -3Q5 -3 0 3Q-4 -2 -12 -5',ink),z,a)
rect(0,0,540,H,grad(0,0,520,0,'#f8edd9','#fbefdc','#f9eedbfa','#f9efddd9','#f7efdb00'))
// Printed-paper texture
let raster=c.getImageData(0,0,canvas.width,canvas.height)
for(let i=0;i<raster.data.length;i+=4){
 let noise=(r()+r()+r()-1.5)*(width?8:16)
 for(let j=0;j<3;j++)raster.data[i+j]+=noise
}
c.putImageData(raster,0,0)
return canvas.toDataURL('image/webp',quality??(unit===1?.90:.86)).split(',')[1]
}
