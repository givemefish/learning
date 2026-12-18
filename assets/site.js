'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const normalized = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const store = {
  get(key){ try { return localStorage.getItem('notes.'+key); } catch { return null; } },
  set(key, value){ try { localStorage.setItem('notes.'+key,value); return true; } catch { return false; } }
};
$('.theme').onclick = () => {
  const root=document.documentElement;
  root.dataset.theme = root.dataset.theme==='dark'?'light':'dark';
  store.set('theme',root.dataset.theme);
};
const dialog=$('#lookup'), query=$('input',dialog);
function findNotes(){
  const key=normalized(query.value);
  let count=0;
  for(const hit of $$('.hits a')){
    hit.hidden=key ? !normalized(hit.textContent+' '+(hit.dataset.text||'')).includes(key) :
      hit.classList.contains('term-result');
    if(!hit.hidden)count++;
  }
  $('.zero').hidden=count>0;
}
function openFind(){
  dialog.showModal(); query.value=''; findNotes(); query.focus();
}
$('[data-search]').onclick=openFind;
query.oninput=findNotes;
dialog.addEventListener('submit',e=>{
  e.preventDefault();
  const first=$('.hits a:not([hidden])');
  if(first)first.click();
});
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.addEventListener('keydown',e=>{
  if(e.isComposing || !['ArrowDown','ArrowUp'].includes(e.key))return;
  const results=$$('.hits a:not([hidden])');
  if(!results.length)return;
  e.preventDefault();
  const position=results.indexOf(document.activeElement);
  const target=position<0 ? (e.key==='ArrowDown'?0:results.length-1)
    : position+(e.key==='ArrowDown'?1:-1);
  (results[target]||query).focus();
});
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()};
document.addEventListener('keydown',e=>{
  if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!e.target.closest('input,textarea,select,[contenteditable]')){
    e.preventDefault(); openFind();
  }
});
const filter=$('.filter input');
if(filter)filter.oninput=()=>{
  const key=normalized(filter.value);
  for(const group of $$('.dictionary section')){
    const skill=$('h2',group).textContent;
    for(const entry of $$(':scope > a',group))entry.hidden=!normalized(skill+entry.textContent).includes(key);
    group.hidden=!$(':scope > a:not([hidden])',group);
  }
  $('.empty').hidden=!!$('.dictionary section:not([hidden])');
};
let saved=new Set();
const onlySaved=$('#saved'), list=$('.entries'), order=$('#order');
function syncSaved(){
  try{saved=new Set(JSON.parse(store.get('saved')||'[]'))}catch{saved=new Set()}
  drawSaved();
}
function drawSaved(){
  for(const btn of $$('[data-save]')){
    const on=saved.has(btn.dataset.save);
    btn.setAttribute('aria-pressed',String(on)); btn.title=on?'取消收藏':'收藏文章';
    btn.setAttribute('aria-label',btn.title+' '+btn.dataset.save);
  }
  if(!list)return;
  for(const row of $$('.entry'))row.hidden=onlySaved.getAttribute('aria-pressed')==='true'&&!saved.has(row.dataset.slug);
  $('.empty').hidden=!!$('.entry:not([hidden])');
}
for(const btn of $$('[data-save]'))btn.onclick=()=>{
  const slug=btn.dataset.save;
  if(saved.has(slug))saved.delete(slug);else saved.add(slug);
  const ok=store.set('saved',JSON.stringify([...saved]));
  drawSaved();
  if(!ok)btn.title='瀏覽器限制儲存，收藏僅在本頁有效';
};
if(list){
  onlySaved.onclick=()=>{
    onlySaved.setAttribute('aria-pressed',String(onlySaved.getAttribute('aria-pressed')!=='true'));
    drawSaved();
  };
  function sort(){
    const direction=order.value==='new'?-1:1;
    list.append(...$$('.entry').sort((a,b)=>(a.dataset.part-b.dataset.part)*direction));
  }
  order.value=store.get('sort')==='old'?'old':'new';
  order.onchange=()=>{store.set('sort',order.value);sort()};
  sort();
}
syncSaved();
window.addEventListener('storage',syncSaved);
window.addEventListener('pageshow',e=>{if(e.persisted)syncSaved()});
for(const table of $$('.prose table')){
  const wrapper=document.createElement('div');wrapper.className='tablewrap';wrapper.tabIndex=0;
  table.replaceWith(wrapper);wrapper.appendChild(table);
}
for(const pre of $$('.prose pre')){
  const name=pre.closest('[class*="language-"]')?.className.match(/language-([\w+-]+)/)?.[1]||'text';
  const bar=document.createElement('div');bar.className='bar';
  bar.textContent=({csharp:'C#',plaintext:'文字',text:'文字',sql:'SQL',markdown:'Markdown'})[name]||name;
  const button=document.createElement('button');button.textContent='複製';button.setAttribute('aria-live','polite');
  bar.appendChild(button); pre.before(bar);
  button.onclick=async()=>{
    try{await navigator.clipboard.writeText(pre.textContent.trimEnd());button.textContent='已複製'}
    catch{
      const range=document.createRange();range.selectNodeContents(pre);const sel=getSelection();
      sel.removeAllRanges();sel.addRange(range);button.textContent='已選取，請手動複製';
    }
    setTimeout(()=>button.textContent='複製',1700);
  };
}
const prose=$('.prose');
if(prose){
  const heads=$$('h2',prose),nav=$('.toc nav'),mobile=$('.mobile-toc');
  heads.forEach((h,i)=>{
    if(!h.id)h.id='heading-'+i;
    const a=document.createElement('a');a.textContent=h.textContent;a.href='#'+encodeURIComponent(h.id);nav.append(a);
    const link=a.cloneNode(true); link.onclick=()=>{mobile.open=false};
    $('nav',mobile).append(link);
  });
  const progress=$('.read-progress');
  function position(){
    let idx=0;
    for(const [i,h] of heads.entries())if(h.getBoundingClientRect().top<=130)idx=i;
    const height=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    if(scrollY+2>=height)idx=heads.length-1;
    [...nav.children].forEach((item,i)=>item.classList.toggle('current',i===idx));
    progress.style.width=Math.min(100,Math.max(0,100*scrollY/height))+'%';
  }
  position();
  addEventListener('scroll',position,{passive:true});
  addEventListener('resize',position);
}
