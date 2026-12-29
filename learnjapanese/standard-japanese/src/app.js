'use strict';
const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>[...root.querySelectorAll(q)];
const {lessons,grammar,glossary,units}=JSON.parse($('#model').textContent);
const sounds=JSON.parse($('#clips').textContent);
const online=sounds===null;
const art=JSON.parse($('#art').textContent);
const covers=online?art.covers:art.map(src=>'data:image/webp;base64,'+src);
const thumbs=online?art.thumbs:covers;
for(const id of ['#model','#clips','#art'])$(id).remove();
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const titleList=['基本课文','应用课文','语法要点'];
const types=['basic','applied','grammar'];
const index={}, all=[];
lessons.forEach((lesson,i)=>{
  for(const part of ['basic','applied']){
    lesson[part].forEach((row,n)=>{
      if(!row.id)return;
      row.lesson=i;row.part=part;row.ix=n;
      index[row.id]=row;all.push(row);
    });
  }
});
const root=$('.reader'), content=$('#content'), dialog=$('#dialog'), tip=$('#tooltip');
let lesson=0, page='basic', tipAnchor=null, pinned=false, hoverTimer, noticeTimer, topTimer;
let prefs={kana:true,romaji:true,tone:true,cn:true,rate:1,saved:[],places:{},last:0};
try{ Object.assign(prefs,JSON.parse(localStorage.getItem('jp-notebook.1')||'{}')) }catch{}
const saved=new Set(prefs.saved.filter(k=>index[k]));
const unitFor = n=>Math.floor(n/4);
function restoreUnit(u){
  const place=prefs.places[u];
  if(place&&lessons[place.lesson]&&unitFor(place.lesson)===u&&types.includes(place.page)){
    lesson=place.lesson;page=place.page;
  }else{
    lesson=u*4;page='basic';
  }
}
if(units[prefs.last])restoreUnit(prefs.last);
function persist(){
  prefs.saved=[...saved];
  try{localStorage.setItem('jp-notebook.1',JSON.stringify(prefs))}catch{}
}
function notify(t){
  const el=$('#toast');
  el.textContent=t;el.hidden=false;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,1850);
}
function syncCount(){
  $('#count').textContent=saved.size;
  $('#count').hidden=!saved.size;
}
function syncStars(id){
  $$('.entry[data-id="'+id+'"] .star').forEach(b=>{
    b.classList.toggle('saved',saved.has(id));b.setAttribute('aria-pressed',saved.has(id));
    b.title=saved.has(id)?'取消收藏':'收藏这句';
    b.setAttribute('aria-label',b.title);
  });
  syncCount();
}
function saveLine(id){
  if(saved.has(id))saved.delete(id);else saved.add(id);
  persist();syncStars(id);notify(saved.has(id)?'已加入我的收藏':'已取消收藏');
}
const switches={kana:'假名',romaji:'罗马音',tone:'音调',cn:'中文'};
$('#checks').innerHTML=Object.entries(switches).map(([key,label])=>`<label class="check"><input type="checkbox" id="${key}"><span class="box">${icon('check')}</span>${label}</label>`).join('');
function applyPrefs(){
  measureLine=true;
  for(const key in switches){
    $('#'+key).checked=prefs[key];
    root.classList.toggle('no-'+key,!prefs[key]);
  }
  $('#tone').disabled=!prefs.kana&&!prefs.romaji;
  const rate=$('#rate');
  rate.selectedIndex=[...rate.options].findIndex(o=>Number(o.value)===prefs.rate);
  $('#rateText').textContent=rate.options[rate.selectedIndex].text;
}
$('#checks').onchange=e=>{closeTip();prefs[e.target.id]=e.target.checked;applyPrefs();persist()};
$('#rate').onchange=e=>{prefs.rate=+e.target.value;audio.playbackRate=prefs.rate;applyPrefs();persist()};
function navigation(){
  const u=unitFor(lesson),banner=$('.hero');
  if(banner.dataset.unit===String(u))return;
  const [order,title,subtitle]=units[u];
  banner.dataset.unit=u;
  $('#panorama').src=covers[u];
  $('#unitPicker span').textContent=order;
  $('#unitPicker').setAttribute('aria-label',order+'，切换单元');
  $('#chapter').textContent=title;
  $('h1').classList.toggle('wide',title.length>6);
  $('.sub').textContent=subtitle;
  $('#lessons').innerHTML=lessons.slice(u*4,u*4+4).map((l,n)=>{
    const i=u*4+n;
    return `<button data-n="${i}" class="lesson" aria-label="第 ${i+1} 课，${l.title}"><span class="num">第 ${i+1} 课</span><span class="name" lang="ja">${l.title}</span>${icon('chev')}</button>`;
  }).join('');
}
function unitMenu(){
  const chosen=unitFor(lesson);
  const list=units.map(([order,title],u)=>{
    return `<button class="unitItem" data-choose="${u}" ${chosen===u?'aria-current="true"':''}>
      <span class="thumb"><img decoding="async" alt=""></span>
      <span class="unitInfo"><span>${order} <small>第 ${u*4+1}–${u*4+4} 课</small></span>
      <strong>${title}</strong></span>${chosen===u?icon('check'):''}</button>`;
  });
  modal('切换单元',`<nav class="unitGrid" aria-label="初级上册">${list.join('')}</nav>`);
  $$('.thumb img').forEach((img,i)=>img.src=thumbs[i]);
  $$('.unitItem').forEach(btn=>btn.onclick=()=>{
    dialog.close();
    const u=Number(btn.dataset.choose);
    if(u!==chosen){
      restoreUnit(u);change(lesson,page,'top');
    }
  });
}
function ord(row){
  const {part,who,ix}=row;
  if(part==='applied'){
    const person=['','李','小野','森','店員','吉田','長島','清水','医者'].indexOf(who);
    return `<div class="index person p${person}" lang="ja">${who}</div>`;
  }
  if(ix<4)return `<div class="index">${who}</div>`;
  let begin=ix;
  while(begin>4&&!lessons[row.lesson].basic[begin].who)begin--;
  return who?`<span class="index letter">${who}</span>`:
    `<span class="index reply" aria-label="${(ix-begin)%2?'乙':'甲'}">${icon('turn')}</span>`;
}
// Each beat stores kana, romanization, lexical index, start/end ms, pitch, phrase boundary, length and devoicing.
function reading({beats}){
  let html='';
  for(let i=0;i<beats.length;i++){
    const [h,r,g,,,high,start]=beats[i], next=beats[i+1];
    if(start)html+='<span class="shape">';
    const join=next&&!next[6],fall=join&&next[5]!==high;
    const text=`第 ${i+1} 拍，${h}，${r}，${high?'高':'低'}音`;
    html+=`<button type="button" class="beat" data-g="${g}" data-m="${i}" aria-label="${text}"><i class="tone ${high?'hi':''} ${fall?'corner':''}"></i><span class="kana" lang="ja">${h}</span><span class="rom" lang="ja-Latn">${r}</span></button>`;
    if(!join)html+='</span>';
  }
  return html;
}
function entry(row,accents=null){
  const {words,zh,id}=row;
  // Grammar examples can emphasize a suffix or a phrase crossing word boundaries.
  const emphasis=new Set();
  for(const phrase of accents||[]){
    let pos=0;
    for(const [w,p] of words){
      if(w===phrase)for(let i=0;i<w.length;i++)emphasis.add(pos+i);
      pos+=w.length+p.length;
    }
    if(!words.some(([word])=>word===phrase)){
      let start=row.ja.indexOf(phrase);
      while(start>=0){
        for(let i=0;i<phrase.length;i++)emphasis.add(start+i);
        start=row.ja.indexOf(phrase,start+phrase.length);
      }
    }
  }
  let cursor=0;
  const written=words.map(([w,p],g)=>{
    let body='',marked=false;
    for(const ch of w){
      const state=emphasis.has(cursor++);
      if(state!==marked)body+=state?'<span class="emph">':'</span>';
      body+=ch;marked=state;
    }
    if(marked)body+='</span>';
    cursor+=p.length;
    return `<span class="token${w.length>6?" longword":""}" data-g="${g}">${body}</span>${p}`;
  }).join('');
  const starred=saved.has(id),action=starred?'取消收藏':'收藏这句';
  return `<div class="entry" data-id="${id}">
    ${accents?'<span class="index reply">例</span>':ord(row)}
    <div class="original"><div class="ja" lang="ja">${written}</div><p class="zh">${zh}</p></div>
    <div class="sounds">${reading(row)}</div>
    <div class="actions"><button class="audio" title="听这句" aria-label="听这句">${icon('volume')}</button>
    <button class="star${starred?' saved':''}" aria-pressed="${starred}" aria-label="${action}" title="${action}">${icon('save')}</button></div>
  </div>`;
}
function render(){
  closeTip();stop();
  navigation();
  const l=lessons[lesson];
  for(const [sel,k,expected] of [['.lesson','n',lesson],['#tabs button','page',page]]){
    $$(sel).forEach(btn=>{if(btn.dataset[k]===String(expected))btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')});
  }
  let html='';
  if(page==='grammar'){
    html=grammar[lesson].map(([title,form,info,part,i,focus],n)=>`<section class="gram"><div class="ginfo">
       <h3><small>0${n+1}</small>${title}</h3><div class="formula" lang="ja">${form}</div><p>${info}</p></div>
       ${entry(l[part][i],focus)}</section>`).join('');
  }else{
    if(page==='applied'){
      const {sceneReading:kana,sceneRoman:roman}=l;
      html=`<div class="sectionName"><strong lang="ja">${l.scene}</strong><small>${l.sceneZh}</small><span class="sk" lang="ja">${kana}</span><span class="sr" lang="ja-Latn">${roman}</span></div>`;
    }
    l[page].forEach((row,n)=>{
      if(page==='applied'&&l.scenes?.[n])html+=`<p class="situation">${l.scenes[n]}</p>`;
      if(page==='basic'&&n===4)html+=`<div class="groupTitle">${icon('wave')}基本会话</div>`;
      html+=row.scene?`<p class="situation">${row.scene}</p>`:entry(row);
    });
  }
  content.innerHTML=html;
  syncCount();
  const next=types.indexOf(page)+1;
  const boundary=(lesson+1)%4===0;
  const label=next<3?titleList[next]:(lesson===lessons.length-1?'回到第 1 课':(boundary?units[unitFor(lesson)+1][0]+' · ':'')+`第 ${lesson+2} 课`);
  $('#finish').innerHTML=`<span>第 ${lesson+1} 课　/　${page==='grammar'?'6 个语法要点':$$('.entry').length+' 条跟读'}</span><button id="next">${label}${icon('arrow')}</button>`;
  $('#next').onclick=()=>{
    change(next===3?(lesson+1)%lessons.length:lesson,types[next%3],next===3&&boundary?'top':true);
  };
  document.title=`第 ${lesson+1} 课 · ${titleList[types.indexOf(page)]} ｜ 新标日初级上册 · ${units[unitFor(lesson)][0]}`;
}
function change(i,part,force=false){
  lesson=i;page=part;
  prefs.last=unitFor(lesson);prefs.places[prefs.last]={lesson,page};persist();
  // Scroll using the current layout before rebuilding the sentence list.
  if(force==='top'){
    if(scrollY)window.scrollTo({top:0,behavior:'instant'});
  }else if(force!=='result'&&(force||scrollY)){
    const top=root.getBoundingClientRect().top;
    if(force||top<0)window.scrollTo({top:scrollY+top-12,behavior:'instant'});
  }
  render();
}
$('#lessons').onclick=e=>{const b=e.target.closest('.lesson');if(b&&+b.dataset.n!==lesson)change(+b.dataset.n,page)};
$('#tabs').onclick=e=>{const b=e.target.closest('[data-page]');if(b&&b.dataset.page!==page)change(lesson,b.dataset.page)};

// One player avoids simultaneous voices. The paused queue retains its place and speed.
const audio=new Audio(),playAll=$('#playAll');
let active=null, continuous=false, paused=false, raf=0, waitTimer, mark=-1, runId=0, gap=false;
let cells=[],tokens=[],cue=null,measureLine=true,tallLine=false;
let prepared=null,objectURL=null;
const trackPath=id=>'./audio/'+id+'.mp3';
window.addEventListener('resize',()=>{measureLine=true},{passive:true});
function clearBeat(){
  if(mark!==-1&&cue){
    cells[mark].classList.remove('beatNow');
    tokens[cue[mark][2]].classList.remove('sayNow');
  }
  mark=-1;
}
function tick(){
  if(!active||paused||gap)return;
  const pos=audio.currentTime*1000;
  const beat=cue.findIndex(b=>pos>=b[3]&&pos<b[4]);
  if(beat!==mark){
    // Read the layout before changing highlights, and only for long dialogues.
    if(continuous&&beat>=0){
      if(measureLine){
        tallLine=active.offsetHeight>innerHeight-$('.readerhead').offsetHeight-36;
        measureLine=false;
      }
      if(tallLine){
        const current=cells[beat].getBoundingClientRect();
        if(current.height&&current.bottom>innerHeight-12){
          window.scrollTo({top:scrollY+current.top-innerHeight*.45,behavior:'instant'});
        }
      }
    }
    clearBeat();mark=beat;
    if(mark>=0){
      cells[mark].classList.add('beatNow');
      tokens[cue[mark][2]].classList.add('sayNow');
    }
  }
  raf=requestAnimationFrame(tick);
}
// Only continuous listening buffers a single upcoming clip. A failed prefetch
// is harmless since playLine can still play the MP3 directly.
function prepareNext(){
  if(!online||!continuous||!active||prepared||!window.AbortController)return;
  const els=$$('.entry',content),id=els[els.indexOf(active)+1]?.dataset.id;
  if(!id)return;
  const job=prepared={id,controller:new AbortController()};
  fetch(trackPath(id),{signal:job.controller.signal})
    .then(res=>res.ok?res.blob():null)
    .then(blob=>{if(job===prepared)job.blob=blob})
    .catch(()=>{});
}
function setAudio(el,name,text){
  const b=$('.audio',el);
  b.innerHTML=icon(name);b.title=text;b.setAttribute('aria-label',text);
}
function playUI(){
  if(active){
    active.classList.toggle('hot',!paused);
    setAudio(active,paused?'play':'pause',paused?'继续朗读':'暂停朗读');
  }
  playAll.innerHTML=continuous&&active?paused?icon('play')+'继续播放':icon('pause')+'暂停播放':icon('play')+'连续播放';
}
function stop(){
  runId++;
  clearTimeout(waitTimer);cancelAnimationFrame(raf);
  audio.onended=null;audio.onerror=null;audio.onplaying=null;audio.pause();
  if(prepared){prepared.controller.abort();prepared=null}
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
  if(active){
    clearBeat();active.classList.remove('hot');setAudio(active,'volume','听这句');
  }
  cells=[];tokens=[];cue=null;
  active=null;continuous=false;paused=false;gap=false;
  playUI();
}
function focusLine(el){
  const box=el.getBoundingClientRect(),head=$('.readerhead').offsetHeight;
  if(box.top<head+5||box.bottom>innerHeight-16){
    window.scrollTo({top:Math.max(0,scrollY+box.top-Math.max(head+20,(innerHeight-box.height)/2)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
}
function nextLine(){
  const els=$$('.entry'),i=els.indexOf(active);
  if(continuous&&i>=0&&els[i+1])playLine(els[i+1],true);
  else stop();
}
function resume(){
  const tag=runId;
  const failed=()=>{if(tag===runId&&!paused){stop();notify(online?'朗读加载失败，请检查网络后重试。':'无法播放，请用浏览器打开下载的 HTML 文件。')}};
  audio.onerror=failed;audio.playbackRate=prefs.rate;
  audio.play().catch(failed);
  cancelAnimationFrame(raf);tick();
}
function playLine(el,seq=false){
  const id=el.dataset.id,buffer=prepared?.id===id?prepared.blob:null;
  closeTip();stop();
  continuous=seq;active=el;
  cells=$$('.beat',el);tokens=$$('.token',el);cue=index[id].beats;measureLine=true;
  if(buffer)objectURL=URL.createObjectURL(buffer);
  audio.src=online?(objectURL||trackPath(id)):'data:audio/mpeg;base64,'+sounds[id];
  if(online&&seq)audio.onplaying=prepareNext;
  audio.onended=()=>{
    cancelAnimationFrame(raf);clearBeat();
    if(!continuous)return stop();
    gap=true;waitTimer=setTimeout(nextLine,540);
  };
  playUI();if(seq)focusLine(el);
  resume();
}
function pausePlay(){
  if(!active)return;
  paused=!paused;
  if(paused){audio.pause();clearTimeout(waitTimer);cancelAnimationFrame(raf)}
  else if(gap){nextLine();return}
  else resume();
  playUI();
}
playAll.onclick=()=>{
  if(active&&continuous)pausePlay();
  else playLine($('.entry'),true);
};

function katakana(s){
  return Array.from(s,x=>x==='ー'?x:String.fromCharCode(x.charCodeAt(0)+96)).join('');
}
const kanaRows=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ',
  'まみむめも','や_ゆ_よ','らりるれろ','わ___を','がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ'];
function describe(row,m,word){
  const [k,r,g,,,high,,long,soft]=row.beats[m], lead=k[0];
  const next=row.beats[m+1], voiced='がぎぐげござじずぜぞだぢづでどばびぶべぼ'.includes(lead);
  let what=voiced?'浊音':'ぱぴぷぺぽ'.includes(lead)?'半浊音':'清音';
  let detail='';
  if(k==='ん'){
    what='拨音';detail='让气流从鼻腔通过，保持一拍。后面不用加元音。';
  }else if(k==='っ'){
    what='促音';
    detail=!next||next[2]!==g?'感叹词末尾的小「っ」让声音突然收住。':next[1][0]==='s'?'把下一个音开头的 s 音延长一拍。':`先准备好下一个音「${next[0]}」的口形，停一拍再发音。`;
  }else if(long){
    what='长音';detail=`把前一拍「${row.beats[m-1][0]}」的 ${r} 音再延长一拍。`;
  }else if(k==='わ'&&word.endsWith('は')){
    what=word==='こんにちは'?'问候语':'助词';detail=word==='は'?'「は」把前面的人或事物提示为话题。':'原文写「は」，这里读「わ」(wa)。';
  }else if(word==='へ'||word==='を'){
    what='助词';detail=word==='へ'?'表示方向的「へ」读作「え」(e)。':'作助词时「を」读作「お」(o)，输入法一般输入 wo。';
  }else if(k.length===2){
    what='ゃゅょ'.includes(k[1])?'拗音':'外来语音';
    detail=`「${k[0]}」和小写的「${k[1]}」合起来读 ${r}，只占一拍。`;
  }else if(soft){
    what+=' · 元音清化';detail='这句朗读中，元音发得很轻，节拍仍要保留。';
  }else if(next?.[7]&&next[2]===g){
    what+=' · 长音起点';detail=`和后面的「${next[0]}」连读，共占两拍。`;
  }
  const label=k==='っ'?(next?.[2]===g?'停一拍':'收音'):r;
  const line=kanaRows.find(a=>a.includes(lead));
  const position=line&&k.length===1&&!long?'　·　'+line[0]+'行 '+'あいうえお'[line.indexOf(lead)]+'段':'';
  return `<div class="soundHead"><big lang="ja">${k} <small>／</small> ${katakana(k)}</big><b>${label}</b><span>${what}</span></div>
   <div class="sndpos">第 ${m+1} 拍 / 共 ${row.beats.length} 拍　·　${high?'高音':'低音'}${high&&next&&!next[6]&&!next[5]?'，此拍后降调':''}${position}</div>
   ${detail?'<p>'+detail+'</p>':''}`;
}
function tipData(el){
  const line=el.closest('.entry'),row=index[line.dataset.id];
  const g=+el.dataset.g,word=row.words[g][0];
  const parts=row.beats.filter(k=>k[2]===g);
  let [cn,help]=glossary[word];
  const isBeat=el.hasAttribute('data-m');
  const reading=parts.map(x=>x[0]).join('');
  const after=row.words[g+1]?.[0];
  if(word==='人')cn=reading==='じん'?'某国人':'人';
  if(word==='何'&&after==='で')help='问手段或交通工具时，「何で」这里读「なにで」，意思是“用什么、乘什么”。问原因时常读「なんで」。';
  if(word==='な'&&after==='ん'){
    cn='连接「んです」';help='「おなかがいっぱい」用来说明吃不下的原因。接「んです」时，在「いっぱい」后加「な」。';
  }
  const title=`<div class="wtitle"><strong lang="ja">${word}</strong>${reading!==word?'<b lang="ja">'+reading+'</b>':''}<span>${cn}</span></div>`;
  if(isBeat)return describe(row,+el.dataset.m,word)+`<div class="wordBox">${title}<p>${help}</p></div>`;
  return title+`<div class="wB">${parts.map(x=>'<span lang="ja">'+x[0]+'<small>'+x[1]+'</small></span>').join('')}</div><p>${help}</p>`;
}
function closeTip(){
  clearTimeout(hoverTimer);
  if(!tipAnchor)return;
  tip.hidden=true;
  const line=tipAnchor.closest('.entry');
  if(line)$$('.hovermora,.hoverword',line).forEach(n=>n.classList.remove('hovermora','hoverword'));
  tipAnchor=null;pinned=false;
}
function showTip(el,lock=false){
  closeTip();tipAnchor=el;pinned=lock;
  const rect=el.getBoundingClientRect();
  const line=el.closest('.entry');
  $$('[data-g="'+el.dataset.g+'"]',line).forEach(a=>a.classList.add('hoverword'));
  if(el.classList.contains('beat'))el.classList.add('hovermora');
  tip.innerHTML=tipData(el);
  tip.hidden=false;
  const w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.max(9,Math.min(rect.left+rect.width/2-w/2,innerWidth-w-9))+'px';
  let top=rect.top>h+14?rect.top-h-10:rect.bottom+10;
  tip.style.top=Math.min(top,innerHeight-h-8)+'px';
}
content.addEventListener('pointerover',e=>{
  if(pinned||e.pointerType!=='mouse')return;
  const el=e.target.closest('[data-g]');
  if(!el||el===tipAnchor||active&&!paused)return;
  closeTip();hoverTimer=setTimeout(()=>showTip(el),100);
});
content.addEventListener('pointerout',e=>{
  const el=e.target.closest('[data-g]');
  if(!pinned&&el&&!el.contains(e.relatedTarget))closeTip();
});
content.addEventListener('focusin',e=>{
  if(e.target.matches('.beat:focus-visible'))showTip(e.target);
});
content.addEventListener('focusout',e=>{if(e.target===tipAnchor&&!pinned)closeTip()});
window.addEventListener('scroll',()=>{if(tipAnchor)closeTip()},{passive:true});
window.addEventListener('resize',closeTip);
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-g]');
  if(el){
    if(tipAnchor===el&&pinned)closeTip();else showTip(el,true);
    return;
  }
  closeTip();
  const l=e.target.closest('.entry');
  if(!l)return;
  if(e.target.closest('.star'))saveLine(l.dataset.id);
  if(e.target.closest('.audio')){
    if(active===l)pausePlay();
    else playLine(l);
  }
});
const modalBody=$('#modalBody');
function modal(title,html){
  closeTip();if(active&&!paused)pausePlay();
  $('#dtitle').textContent=title;modalBody.innerHTML=html;
  dialog.showModal();modalBody.scrollTop=0;
}
function help(){
  modal('标音与跟读说明',`<div class="explain">
    ${online?`<h3>离线学习</h3><p>${$('[data-download]').outerHTML}（约 23 MB），保存后用浏览器打开，随时听完全册。在线版和离线版的学习记录各自保存在本机。</p>`:''}
    <h3>六个单元，随时切换</h3>
    <p>点横幅上的单元名，从六个单元中选择一个，再选课次。浏览器允许本地存储时，网页会记住每个单元上次打开的课次和栏目。搜索框可以查全册，也可以只查一个单元。</p>
    <h3>一格就是一拍</h3>
    <div class="demo" lang="ja"><b>ちゅ<small>chu</small></b><b>う<small>u</small></b><b>ご<small>go</small></b><b>く<small>ku</small></b></div>
    <p>「中国」读作「ちゅうごく」，共四拍。「ちゅ」合读一拍，接着把 u 拉长一拍。「ん」、促音「っ」和长音符「ー」也各占一拍。句尾感叹的「っ」表示突然收音。</p>
    <h3>怎么读折线</h3>
    <p>假名上方的折线标记音高。横线在上方读高，在下方读低。竖线表示高低变化，空隙分开重音短语。标记按合成朗读的东京式重音分析整理，供跟读参考，实际说话时的语调还会变化。</p>
    <h3>假名与罗马音</h3>
    <p>原文保留助词「は、へ、を」的写法，读音栏分别标「わ、え、お」和 wa、e、o。罗马音逐拍标实际读法，比如「学生」标 ga ku se e，「時計」标 to ke e。遇到促音，双写后一个辅音，如「いっかい」标 i k ka i。</p>
    <h3>怎么用读音卡片</h3>
    <p>指向或轻点原文，看词义和用法。点假名或罗马音，看这一拍的读音、音高和对应词语。再点一次或点空白处即可收起。</p>
    <h3>朗读与复习</h3>
    <p>点喇叭听一句，点「连续播放」顺序听完当前页。点语速可调快慢。取消勾选提示可以自测，点书签收藏句子。浏览器允许时，收藏和显示设置会记在这台设备的本地存储中。</p>
    <button class="textLink" id="showCredits">查看课文与朗读来源 ${icon('chev')}</button>
  </div>`);
  $('#showCredits').onclick=()=>{dialog.close();about()};
}
function about(){
  modal('课文与朗读来源',`<div class="explain">
    <h3>课文资料</h3>
    <p>《新版中日交流标准日本语》初级上册，第一至第六单元，共 24 课。日文参照公开学习笔记核对，中文译文、场景提示、词义和语法解说为自学整理。不同印次的汉字、数字和标点可能略有差别。</p>
    <p><a href="https://github.com/bingoyesbingoyes/BingoJP/blob/main/data/lessons.json" rel="noopener noreferrer" target="_blank">BingoJP</a>　<a href="https://github.com/wizicer/LearnJapan/blob/gh-pages/_data/lessons.yml" rel="noopener noreferrer" target="_blank">LearnJapan</a>　<a href="https://github.com/bingwb/Whiteboard/tree/main/2026/Japanese/text/elementary" rel="noopener noreferrer" target="_blank">Whiteboard</a></p>
    <h3>逐句朗读</h3><div class="credits"></div>
    <p><a rel="noopener noreferrer" target="_blank" href="https://github.com/st00rz/StandardJapanese/tree/master/%E5%9F%BA%E6%9C%AC%E5%8D%95%E5%85%83">另有分课音频目录（联网访问）</a></p>
    <p>${online?'在线版按需加载插画和朗读。可在页尾下载完整离线版。':'离线文件包含全册课文、标音、语法和全部合成朗读。仅点击外部资料链接时需要联网。'}</p>
  </div>`);
  $('.credits').textContent=$('#credits').content.textContent;
}
function norm(s){
  return s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,x=>String.fromCharCode(x.charCodeAt(0)-96))
  .replace(/ā/g,'aa').replace(/ī/g,'ii').replace(/ū/g,'uu').replace(/ē/g,'ee').replace(/ō/g,'oo')
  .replace(/[\s。、「」・？！,.?!'\-]/g,'');
}
function matchText(row){
  const hiragana=row.beats.map(b=>b[0]).join(''),rom=row.beats.map(b=>b[1]).join('');
  const alt=row.beats.map(([h,r])=>h==='う'&&r==='o'?'u':h==='い'&&r==='e'?'i':r).join('');
  return [row.ja,row.zh,hiragana,rom,alt,row.beats.map(b=>({'を':'を','へ':'へ'})[row.words[b[2]][0]]||(row.words[b[2]][0].endsWith('は')&&b[0]==='わ'?'は':b[0])).join('')].map(norm);
}
function showList(rows,bookmarked,term){
  const el=$('#results');
  loadObserver?.disconnect();
  if(!rows.length){
    el.innerHTML=bookmarked?`<div class="empty">${icon('save')}<h3>还没有收藏</h3><p>点课文右侧的书签，就能在这里复习。</p></div>`:
      `<div class="empty">${icon('search')}<h3>没有找到相关句子</h3><p>试试「中国」「がくせい」或「doko」。</p></div>`;
    return;
  }
  el.innerHTML=`<div class="summary">${term?'找到 ':''}${rows.length} 条${bookmarked?'收藏':'课文'}</div>`+
    '<div class="hits"></div><button type="button" class="moreResults">显示更多</button>';
  const hits=$('.hits',el),more=$('.moreResults',el);
  let offset=0;
  function append(){
    const batch=rows.slice(offset,offset+24);
    hits.insertAdjacentHTML('beforeend',batch.map(r=>`<div class="result"><button data-go="${r.id}">
      <span>${units[unitFor(r.lesson)][0]} · 第 ${r.lesson+1} 课 · ${titleList[types.indexOf(r.part)]}${r.part==='applied'?' · '+r.who:''}</span>
      <b lang="ja">${r.ja}</b><small>${r.zh}</small></button>${bookmarked?'<button data-remove="'+r.id+'" class="star saved" aria-label="取消收藏" title="取消收藏">'+icon('save')+'</button>':icon('chev')}</div>`).join(''));
    offset+=batch.length;
    more.hidden=offset>=rows.length;
    if(more.hidden)loadObserver?.disconnect();
  }
  more.onclick=append;
  append();
  if(!more.hidden&&'IntersectionObserver' in window){
    loadObserver=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting&&more.isConnected&&dialog.open)append();
    },{root:modalBody,rootMargin:'400px'});
    loadObserver.observe(more);
  }
}
let loadObserver;
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  loadObserver?.disconnect();loadObserver=null;
  modalBody.replaceChildren();
});
function browse(bookmarked=false){
  const title=bookmarked?'我的收藏':'搜索课文';
  modal(title,(bookmarked?'':`<div class="searchfield">${icon('search')}<input id="query" type="search" placeholder="输入日语、假名、罗马音或中文" aria-label="搜索课文" autocomplete="off"><select id="scope" aria-label="搜索范围"><option value="-1">全册</option>${units.map(([label],i)=>`<option value="${i}">${label}</option>`).join('')}</select></div>`)+'<div id="results"></div>');
  const q=$('#query');
  function update(){
    const term=norm(q?.value||'');
    const u=Number($('#scope')?.value??-1);
    const rows=bookmarked?[...saved].reverse().map(id=>index[id]):all.filter(r=>{
      if(u>=0&&unitFor(r.lesson)!==u)return false;
      if(!term)return true;
      r.search??=matchText(r);
      return r.search.some(s=>s.includes(term));
    });
    showList(rows,bookmarked,term);
  }
  if(q){
    q.focus();
    let last='';
    const filter=()=>{
      const state=$('#scope').value+'|'+q.value;
      if(state===last)return;
      last=state;modalBody.scrollTop=0;update();
    };
    $('#scope').onchange=q.oncompositionend=filter;
    q.oninput=e=>{if(!e.isComposing)filter()};
  }
  update();
}
modalBody.addEventListener('click',e=>{
  const remove=e.target.closest('[data-remove]');
  if(remove){const id=remove.dataset.remove;saved.delete(id);syncStars(id);persist();showList([...saved].reverse().map(k=>index[k]),true);return}
  const link=e.target.closest('[data-go]');
  if(!link)return;
  dialog.close();
  const row=index[link.dataset.go];change(row.lesson,row.part,'result');
  const target=$('.entry[data-id="'+row.id+'"]');
  target.scrollIntoView({block:'center',behavior:'instant'});
  clearTimeout(topTimer);target.classList.add('found');
  topTimer=setTimeout(()=>target.classList.remove('found'),2100);
});
$('[data-close]').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$$('[data-units]').forEach(b=>b.onclick=unitMenu);
$('#search').onclick=()=>browse();
$('#saved').onclick=()=>browse(true);
$('#tipHelp').onclick=$('#help').onclick=help;
$('#about').onclick=about;
document.addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){if(tipAnchor)closeTip();else stop()}
  if(e.key==='/'){e.preventDefault();browse()}
  if(e.key===' '&&e.target===document.body&&active){e.preventDefault();pausePlay()}
});
applyPrefs();render();