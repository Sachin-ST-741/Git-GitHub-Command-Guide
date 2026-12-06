const $=s=>document.querySelector(s);
const SYN={undo:'reset revert restore',upload:'push',download:'pull clone fetch',delete:'branch -d restore reset',save:'commit stash',remove:'restore reset branch -d',history:'log show',compare:'diff',combine:'merge rebase',new:'init create switch -c',copy:'clone',login:'auth ssh',pr:'pull request',key:'ssh',connect:'remote',change:'diff status',branch:'switch',fix:'amend restore revert'};
const QUICK=['undo','upload','new branch','stash','merge','clone'];
let cat='All',q='';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

function score(m,words){
  const hay=(m.cmd+' '+m.t+' '+m.d+' '+m.c).toLowerCase();let s=0;
  for(const w of words){
    const alts=[w,...(SYN[w]||'').split(' ').filter(Boolean)];
    let best=0;
    for(const a of alts){
      if(m.cmd.toLowerCase().includes(a))best=Math.max(best,a===w?4:2);
      else if(m.t.toLowerCase().includes(a))best=Math.max(best,a===w?3:1.5);
      else if(hay.includes(a))best=Math.max(best,a===w?1:.5);
    }
    if(!best)return 0;s+=best;
  }
  return s;
}
function search(text){
  const words=text.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return CMDS.map(m=>({m,s:score(m,words)})).filter(r=>r.s>0).sort((a,b)=>b.s-a.s).map(r=>r.m);
}
function typeInto(term,m){
  term.textContent='';
  const p=el('b',null,'$ ');term.append(p);
  const line=document.createTextNode('');term.append(line);
  const out=el('span','o');term.append(out);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(reduce){line.data=m.ex;out.textContent='\n'+m.out;return}
  let i=0;
  (function tick(){
    if(i<=m.ex.length){line.data=m.ex.slice(0,i++);setTimeout(tick,18)}
    else setTimeout(()=>{out.textContent='\n'+m.out},250);
  })();
}
function card(m,open){
  const it=el('article','item');it.style.setProperty('--c',COL[m.c]);
  it.append(el('span','dot'));
  const c=el('div','card');
  const h=el('div','head');h.append(el('h2',null,m.t),el('span','tag',m.c));
  const cmd=el('div','cmd');cmd.append(el('code',null,m.cmd));
  const cp=el('button','cp','Copy');cp.type='button';
  cp.onclick=async()=>{try{await navigator.clipboard.writeText(m.cmd);cp.textContent='Copied';setTimeout(()=>cp.textContent='Copy',1200)}catch{cp.textContent='Press Ctrl+C'}};
  cmd.append(cp);
  const pv=el('button','pv',open?'Hide preview':'Preview');pv.type='button';pv.setAttribute('aria-expanded',open);
  const term=el('div','term');term.hidden=!open;
  const toggle=()=>{const o=term.hidden;term.hidden=!o;pv.setAttribute('aria-expanded',o);pv.textContent=o?'Hide preview':'Preview';if(o)typeInto(term,m)};
  pv.onclick=toggle;
  if(open)typeInto(term,m);
  c.append(h,cmd,el('p',null,m.d),pv,term);it.append(c);return it;
}
function render(){
  let list=q.trim()?search(q):CMDS;
  if(cat!=='All')list=list.filter(m=>m.c===cat);
  const box=$('#list');box.textContent='';
  $('#count').textContent=q.trim()?`${list.length} result${list.length===1?'':'s'} for "${q.trim()}"`:`${list.length} commands`;
  if(!list.length){
    const e=el('div','empty','No command matches that. Try a goal like push, undo, branch or stash.');
    box.append(e);return;
  }
  list.forEach((m,i)=>box.append(card(m,!!q.trim()&&i===0)));
}
function suggest(){
  const s=$('#sug');s.textContent='';
  if(!q.trim()){s.hidden=true;return}
  const r=search(q).slice(0,5);
  r.forEach(m=>{
    const li=el('li');li.tabIndex=0;li.setAttribute('role','option');
    li.append(el('code',null,m.cmd),el('span',null,m.t));
    const pick=()=>{q=m.cmd;$('#q').value=q;cat='All';sync();s.hidden=true;$('#list').scrollIntoView()};
    li.onclick=pick;li.onkeydown=e=>{if(e.key==='Enter')pick()};
    s.append(li);
  });
  s.hidden=!r.length;
}
function chips(box,items,fn,pressed){
  box.textContent='';
  items.forEach(i=>{const b=el('button','chip',i);b.type='button';if(pressed)b.setAttribute('aria-pressed',pressed(i));b.onclick=()=>fn(i);box.append(b)});
}
function sync(){
  chips($('#filters'),['All',...CATS],c=>{cat=c;sync()},c=>c===cat);
  render();
}
$('#q').addEventListener('input',e=>{q=e.target.value;suggest();render()});
$('#q').addEventListener('keydown',e=>{if(e.key==='Escape'){q='';e.target.value='';suggest();render()}if(e.key==='Enter'){$('#sug').hidden=true}});
document.addEventListener('click',e=>{if(!e.target.closest('.search'))$('#sug').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement.id!=='q'){e.preventDefault();$('#q').focus()}});
chips($('#quick'),QUICK,w=>{q=w;$('#q').value=w;suggest();$('#sug').hidden=true;render()});
sync();
