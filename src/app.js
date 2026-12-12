import { byDistance, selectionHash, selectionFromHash, forts, maps, listing, gallery, evaluation, project, searchForts, collection, distanceKm } from './catalog.js';

const $=s=>document.querySelector(s);
const e = n => document.createElement(n);
const ns='http://www.w3.org/2000/svg';
let {selected,pinned}=selectionFromHash(location.hash);
let terrain='all';
function syncLink(){
  history.replaceState(null,'',selectionHash(selected,pinned));
}
const query=$('#query'), entries=$('#entries'), map=$('#map'), detail=$('#detail');
const number=new Intl.NumberFormat('en-IN',{maximumFractionDigits:2});
const svgEl=(n,attrs={})=>{const node=document.createElementNS(ns,n);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;};
function addText(svg,x,y,value,attrs={}) {
  const el=svgEl('text',{x,y,...attrs}); el.textContent=value; svg.append(el);
}
function select(f, where) {
  selected=f;
  syncLink();
  render();
  document.getElementById(`${where}-${f.id}`)?.focus({preventScroll:true});
}
function renderList(visible) {
  entries.replaceChildren();
  $('#count').textContent=`${visible.length} OF ${forts.length} COMPONENTS`;
  if(!visible.length){const p=e('p');p.className='empty';p.textContent='No matching forts. Try another name or terrain.';entries.append(p);return}
  if(pinned) $('#count').textContent+=' · STRAIGHT-LINE KM FROM '+pinned.name.toUpperCase();
  for(const f of pinned ? byDistance(visible,pinned) : visible){
    const b=e('button');
    b.type='button';b.className='entry';b.id='list-'+f.id;b.setAttribute('aria-pressed',String(f===selected));
    b.innerHTML=`<span class="ordinal">${f.id}</span><span><b>${f.name}</b><small lang="mr">${f.marathi}</small></span><span class="legend ${f.terrain}" aria-label="${f.type}"></span>`;
    if(pinned){
      const hint=e('small');
      hint.textContent=f===pinned?'Pinned':number.format(distanceKm(f,pinned))+' km';
      hint.style.display='block';
      b.children[1].append(hint);
    }
    b.addEventListener('click',()=>select(f,'list'));entries.append(b);
  }
}
function renderMap(visible) {
  const svg=svgEl('svg',{viewBox:'0 0 500 590','aria-label':'UNESCO reference coordinates with schematic coastline',role:'group'});
  const coast='M90 0L103 25L104 47L113 65L92 83L116 106L102 126L101 145L78 162L91 190L77 222L89 246L100 272L106 294L128 320L137 341L128 358L150 386L143 412L168 434L177 456L161 475L183 504L192 523L180 561L206 590';
  svg.append(svgEl('rect',{width:500,height:590,fill:'#1c3432'}));
  svg.append(svgEl('path',{d:`${coast}H500V0Z`,fill:'#27372d',stroke:'#607166','stroke-width':1.6}));
  // Intentionally decorative landform lines, not geometries or contours.
  const contours=svgEl('g',{class:'contours','aria-hidden':'true'});
  for(let i=0;i<8;i++){
    const d=Array.from({length:17},(_,j)=>{const y=j*38;const x=218+i*11+y*.145+18*Math.sin(j*.73+i*.14)+10*Math.sin(j*1.41);return `${j?'L':'M'}${x.toFixed(1)} ${y}`}).join('');
    contours.append(svgEl('path',{d}));
  }
  svg.append(contours);
  for(const lat of [16,17,18,19,20,21]) {
    const [,y]=project(73,lat);
    svg.append(svgEl('path',{d:`M0 ${y}H500`,class:'grid'}));
    addText(svg,482,y-5,`${lat}°N`,{'text-anchor':'end',class:'grids'});
  }
  for(const lng of [73,74]) {
    const [x]=project(lng,18);
    svg.append(svgEl('path',{d:`M${x} 0V590`,class:'grid'}));
    addText(svg,x+5,577,`${lng}°E`,{class:'grids'});
  }
  addText(svg,29,62,'N',{class:'north'});svg.append(svgEl('path',{d:'M32 68L24 89L32 84L40 89Z',class:'arrow'}));
  addText(svg,26,367,'ARABIAN SEA',{class:'geography',transform:'rotate(-90 26 367)'});
  addText(svg,374,92,'DECCAN',{class:'geography'});
  if(pinned && pinned!==selected) {
    const [x1,y1]=project(pinned.lng,pinned.lat),[x2,y2]=project(selected.lng,selected.lat);
    svg.append(svgEl('path',{d:`M${x1} ${y1}L${x2} ${y2}`,class:'measure'}));
  }
  const labelPositions={ '04':[-13,22,'end'], '03':[14,-10,'start'], '05':[-10,-13,'end'], '06':[13,-10,'start'], '07':[14,18,'start'], '08':[-11,17,'end']};
  for(const f of visible){
    const [x,y]=project(f.lng,f.lat), active=f===selected;
    const g=svgEl('g',{id:'pin-'+f.id,role:'button',tabindex:0,'aria-label':f.name,'aria-pressed':String(active),class:`pin ${f.terrain}${active?' active':''}`});
    const title=svgEl('title');title.textContent=f.name;g.append(title);
    g.append(svgEl('circle',{cx:x,cy:y,r:17,class:'hit'}),svgEl('circle',{cx:x,cy:y,r:11,class:'ring'}),svgEl('circle',{cx:x,cy:y,r:5,class:'dot'}));
    const [dx,dy,anchor]=labelPositions[f.id]||[12,-9,'start'];
    addText(g,x+dx,y+dy,f.name.replace(' Fort',''),{'text-anchor':anchor,class:'pin-label'});
    g.addEventListener('click',()=>select(f,'pin'));
    g.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(f,'pin')}});
    svg.append(g);
  }
  map.replaceChildren(svg);
}
function section(f) {
  const ridge=f.terrain==='ridge';
  const line=ridge?'M0 83L43 76L74 62L100 57L128 36L152 31L167 26L223 26L233 37L256 49L283 56L315 67L360 82':'M0 79H104L131 76L152 58L173 50H235L251 63L271 75L298 79H360';
  return `<svg class="section" viewBox="0 0 360 108" role="img" aria-label="Illustrative ${ridge?'hill':'maritime'} fort cross-section, not measured"><path d="M0 25H360M0 50H360M0 75H360M0 100H360" class="grid"/><path d="${line}V108H0Z" fill="${ridge?'#394a36':'#294c49'}"/><path d="${line}" fill="none" stroke="${ridge?'#d0ac71':'#76cfc3'}" stroke-width="2"/><path d="${ridge?'M178 26V16h7v5h6v-5h7v5h6v-5h7v10':'M178 50V40h7v5h6v-5h7v5h6v-5h7v10'}" fill="none" stroke="#f1cf93" stroke-width="2"/></svg>`;
}
function renderDetail() {
  const f=selected;
  const same=pinned===f;
  detail.innerHTML=`<div class="panel-head"><span class="kicker">FIELD NOTE ${f.id}</span><span>UNESCO / 1739-0${f.id}</span></div>
    <div class="detail-body"><p class="tag"><span class="legend ${f.terrain}"></span>${f.type}</p><h2>${f.name}</h2><p class="marathi" lang="mr">${f.marathi}</p><p class="story">${f.story}</p>
    <dl><div><dt>Property</dt><dd>${number.format(f.area)} <small>ha</small></dd></div><div><dt>Reference point</dt><dd class="coordinates">${f.lat.toFixed(3)}° N<br>${f.lng.toFixed(3)}° E</dd></div></dl>
    <figure>${section(f)}<figcaption>LANDSCAPE SCHEMATIC · NO ELEVATION SCALE</figcaption></figure>
    <button class="compare" type="button" id="compare">${same?'Remove comparison pin':pinned?'Replace comparison pin':'Pin for comparison'} <span aria-hidden="true">${same?'−':'+'}</span></button>
    ${pinned? `<div class="comparison"><p><b>${pinned.name}</b> pinned</p>${same?'<p>Choose another fort to compare.</p>':`<p>${number.format(Math.round(distanceKm(f,pinned)))} km in a straight line · ${number.format(Math.abs(f.area-pinned.area))} ha difference</p><button id="clear" type="button">Clear pin</button>`}</div>`:''}
    <footer class="refs"><a href="${maps}" target="_blank" rel="noopener noreferrer">Coordinates &amp; area ↗</a><a href="${f.id==='02'?evaluation:['05','06','09','10','11'].includes(f.id)?gallery:listing}" target="_blank" rel="noopener noreferrer">Heritage context ↗</a></footer></div>`;
  $('#compare').addEventListener('click',()=>{pinned=same?null:f;syncLink();render();$('#compare').focus()});
  $('#clear')?.addEventListener('click',()=>{pinned=null;syncLink();render();$('#compare').focus()});
}
function render() {
  const visible=searchForts(query.value,terrain);
  $('#matches').hidden=visible.length===0 || visible.length===forts.length;
  $('#matches').textContent='Download '+visible.length+' as GeoJSON';
  renderList(visible);renderMap(visible);renderDetail();
}
query.addEventListener('input',render);
for(const b of document.querySelectorAll('[data-terrain]')) b.addEventListener('click',()=>{
  terrain=b.dataset.terrain;
  for(const other of document.querySelectorAll('[data-terrain]')) other.setAttribute('aria-pressed',String(b===other));
  render();
});
window.addEventListener('hashchange',()=>{({selected,pinned}=selectionFromHash(location.hash));render()});
function download(entries,filename){
  const href=URL.createObjectURL(new Blob([JSON.stringify(collection(entries),null,2)+'\n'],{type:'application/geo+json'}));
  const a=e('a');a.href=href;a.download=filename;a.click();
  setTimeout(()=>URL.revokeObjectURL(href),1000);
}
$('#download').addEventListener('click',()=>download(forts,'fort-atlas-maharashtra.geojson'));
$('#matches').addEventListener('click',()=>download(searchForts(query.value,terrain),'fort-atlas-selection.geojson'));
render();
