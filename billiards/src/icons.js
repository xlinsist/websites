const shapes={
  book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  chart:'<path d="M4 20V10m8 10V4m8 16v-7" stroke-width="2.6"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.2c-1.2.9-2 1.2-2 2.3M12 17h.01" stroke-width="2"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  collapse:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  reset:'<path d="M3.5 10a8.5 8.5 0 1 1 1.7 7m-1.7-12v5.3H9"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="2.6"/>',
  done:'<circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/>',
  speed:'<path d="M3.3 18a9.5 9.5 0 1 1 17.4 0M12 15l4-6M5 13h1m1-5 1 1m4-3v1m6 6h1"/><circle cx="12" cy="15" r="1.2"/>',
  aim:'<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="2.6"/><path d="M1 12h4m14 0h4M12 1v4m0 14v4"/>',
  flag:'<path d="M5 21V4c5-5 9 4 15 0v10c-6 4-10-5-15 0"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/>',
  play:'<circle cx="12" cy="12" r="9.5"/><path d="M10 8.5v7l5.3-3.5z" fill="currentColor" stroke-width="1.2"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  mouse:'<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',
  slide:'<path d="M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
  hand:'<path d="M8.5 12V4a1.6 1.6 0 0 1 3.2 0v7-3a1.6 1.6 0 0 1 3.2 0v3-2a1.6 1.6 0 0 1 3.2 0v3-1a1.6 1.6 0 0 1 3 0v3c0 4.5-2.5 7.5-7 7.5h-1c-2.6 0-4.5-1.3-6-3.4L3 12.6c-1.1-1.6 1.1-3.6 2.7-2.2l2.8 2.8"/>',
  cue:'<path d="m3 18 14-14 2 2L6 21z"/><circle cx="20" cy="4" r="2.5"/><path d="m8 13 2.5 2.5"/>',
  move:'<path d="M2 12h20M12 2v20M8 6l4-4 4 4m-8 12 4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',
  bulb:'<path d="M8 17c0-4-3-4-3-9a7 7 0 0 1 14 0c0 5-3 5-3 9zM9.5 21h5"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h.6M3 12h.6M3 18h.6" stroke-width="2.2"/>',
  replay:'<path d="M4 9a8.5 8.5 0 1 1 1 8M4 4v5h5"/><path d="m11 9 4.5 3-4.5 3z" fill="currentColor"/>'
};
function icon(key){
  return '<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[key]+'</svg>';
}
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));

// Nine small course diagrams. Each diagram has its own gradient references.
function thumbnail(k,active,id){
  const p='t'+id+k,ink=active?'#ffdb78':'#5d8975';
  const white=(x,y,r=10)=>'<ellipse cx="'+(x+.8)+'" cy="'+(y+r*.8)+'" rx="'+r+'" ry="2.9" fill="#112014" opacity=".16"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+p+'w)" stroke="#263b2d" stroke-opacity=".14" stroke-width=".6"/>';
  const ball=(x,y,r=10)=>white(x,y,r)+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+p+'r)"/><ellipse cx="'+(x-3)+'" cy="'+(y-5)+'" rx="3" ry="1.5" fill="#fff" opacity=".6" transform="rotate(-28 '+(x-3)+' '+(y-5)+')"/>';
  const stick='<path d="M0 17.8L36 18.5v3L0 22z" fill="url(#'+p+'c)"/><path d="M0 17.8h10v4H0z" fill="#6b351c"/><path d="M6 17.8h1.6v4H6z" fill="#f7c072"/><path d="M32 18.5h4v3h-4z" fill="#e3e7db"/><path d="M36 18.5h1.5v3H36z" fill="#517e8b"/>';
  const mark=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="2.5" fill="#ed6041" stroke="white" stroke-width=".6"/>';
  const line=(d,extra='')=>'<path d="'+d+'" stroke="'+ink+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" '+extra+'/>';
  const images=[
    stick+white(52,20,10.8)+line('M6 11h24m-4-3 4 3-4 3M10 8l-4 3 4 3'),
    white(13,20)+line('M27 20h20','stroke-dasharray="2.5 4"')+ball(60,20),
    white(27,20)+ball(48,20)+line('M4 20h8m-4-4 4 4-4 4M61 20h7','stroke-dasharray="2 3"'),
    white(15,20)+line('M30 20h34m-6-5 6 5-6 5')+mark(15,15),
    white(55,20)+line('M40 20H6m6-5-6 5 6 5')+mark(55,25),
    white(12,20,9)+white(36,20,9)+white(60,20,9)+mark(12,20)+mark(36,16)+mark(60,24),
    [9,14,19,24,29].map((h,i)=>'<rect x="'+(6+i*13)+'" y="'+(34-h)+'" rx="2" width="8" height="'+h+'" fill="'+(i<3?['#a1cead','#69af8d','#398766'][i]:['#e5b451','#ea8a40'][i-3])+'"/>').join(''),
    '<rect x="38" y="5" width="30" height="30" rx="5" fill="#cee6d5" stroke="#659b80" stroke-width="1.3" stroke-dasharray="3 2"/>'+line('M21 22l20-2','stroke-dasharray="2 4"')+white(15,24,9)+'<circle cx="53" cy="20" r="5" fill="#469472"/>',
    white(35,20,12.5)+mark(29,20)+line('M49 7q20 11 3 20m0-6v6h6M19 32Q1 22 17 13m0 6v-6h-6')
  ];
  return '<svg class="drill" viewBox="0 0 72 40" aria-hidden="true"><defs><radialGradient id="'+p+'w" cx=".32" cy=".22" r=".82"><stop stop-color="#fff"/><stop offset=".5" stop-color="#f8f7ef"/><stop offset=".82" stop-color="#dfded5"/><stop offset="1" stop-color="#b0b4a9"/></radialGradient><radialGradient id="'+p+'r" cx=".28" cy=".23" r=".82"><stop stop-color="#ff8763"/><stop offset=".56" stop-color="#f23415"/><stop offset="1" stop-color="#ad2214"/></radialGradient><linearGradient id="'+p+'c" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b5753b"/><stop offset=".35" stop-color="#ffdead"/><stop offset="1" stop-color="#ae6730"/></linearGradient></defs>'+images[k-1]+'</svg>';
}
