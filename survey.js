'use strict';
const get=id=>document.getElementById(id);
const sample = [
  [-147,42],[-171,39],[174,34],[158,29],[146,22],[129,15],[118,8],[103,-2],[93,-12],[80,-16]
].map(([lon,lat],i)=>({lon,lat,date:'2025-08-'+String(i+1).padStart(2,'0'),label:'Station '+String.fromCharCode(65+i)}));
let rows=[],timer=null,revision=0;
function draw(group,type,attrs){
  const n=document.createElementNS('http://www.w3.org/2000/svg',type);
  for(const key in attrs)n.setAttribute(key,attrs[key]);
  get(group).append(n);
}
function render(n) {
  get('count').textContent=n+' of '+rows.length;
  get('date').textContent=n?rows[n-1].date:'—';
  get('cursor').value=n||1;
  get('trail').replaceChildren();
  get('marker').replaceChildren();
  if(!n)return;
  const paths=[];
  const dots=[];
  for(let i=0;i<n;i++){
    const [x,y]=Track.project(rows[i]);
    if(i)for(const [x1,y1,x2,y2] of Track.segments(rows[i-1],rows[i]))
      paths.push('M'+x1+' '+y1+'L'+x2+' '+y2);
    dots.push('M'+x+' '+y+'h0.01');
  }
  draw('trail','path',{d:paths.join(''),stroke:'#ffd48d',fill:'none','stroke-width':1.8});
  draw('trail','path',{d:dots.join(''),stroke:'#fff7df',fill:'none','stroke-width':6,'stroke-linecap':'round'});
  const [cx,cy]=Track.project(rows[n-1]);
  draw('marker','circle',{cx,cy,r:6,fill:'#ffb556',stroke:'#fff1cd','stroke-width':2});
  const list=get('list');
  list.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const active=list.children[n-1];
  active.setAttribute('aria-current','true');
  list.scrollTop=active.offsetTop-list.firstElementChild.offsetTop-list.clientHeight/2+active.clientHeight/2;
}
function stop(){clearInterval(timer);timer=null;get('play').textContent='Play'}
function replace(data,title){
  ++revision;stop();rows=data;
  get('error').textContent='';
  get('source').textContent=title;
  get('cursor').max=rows.length||1;
  get('cursor').disabled=get('play').disabled=rows.length<2;
  get('save').disabled=get('clear').disabled=!rows.length;
  const list=get('list');list.replaceChildren();
  rows.forEach((p,i)=>{
    const button=document.createElement('button');button.className='point';
    for(const [tag,text] of [['small',p.date],['strong',p.label],['small',p.lon+'°, '+p.lat+'°']]){
      const part=document.createElement(tag);part.textContent=text;button.append(part);
    }
    button.onclick=()=>{stop();render(i+1)};list.append(button);
  });
  render(rows.length);
}
get('demo').onclick=()=>replace(sample,'Synthetic survey');
get('clear').onclick=()=>replace([],'Open a survey to start');
get('cursor').oninput=e=>{stop();render(+e.target.value)};
get('play').onclick=()=>{
  if(timer){stop();return}
  if(+get('cursor').value===rows.length)render(1);
  get('play').textContent='Pause';
  timer=setInterval(()=>{
    const n=+get('cursor').value+1;render(n);if(n===rows.length)stop();
  },1000);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
get('load').onclick=()=>{stop();get('file').click()};
get('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  const token=++revision;
  try{
    if(file.size>2097152)throw Error('File exceeds 2 MiB.');
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
    if(token===revision)replace(Track.parse(JSON.parse(text)),'Local survey');
  }catch(error){
    if(token===revision)get('error').textContent=error instanceof SyntaxError?'Invalid JSON. Check the file format.':error.message;
  }
};
get('save').onclick=()=>{
  const prefix=Track.build(rows.slice(0,+get('cursor').value));
  const a=document.createElement('a');a.download='survey-through-'+get('date').textContent+'.geojson';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(prefix,null,2)],{type:'application/geo+json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
get('demo').click();
