import {encode,decode,type Preset} from './exchange';
import {apply,type Changes} from './tuning';
import {sets as t,ui} from './words';

declare const __BUILD__:string;
const key='floor-workbench-v1';
export function library(host:HTMLElement,transfer:HTMLElement,load:(c:Changes)=>void) {
  host.innerHTML=`<select aria-label="${t.name}"></select><button>${t.duplicate}</button>
    <button>${t.rename}</button><button>${t.remove}</button><small></small>`;
  transfer.innerHTML=`<button>${t.copy}</button><button>${t.paste}</button>`;
  const [copy,paste]=transfer.querySelectorAll('button');
  const select=host.querySelector('select')!,[duplicate,rename,remove]=host.querySelectorAll('button'),status=host.querySelector('small')!;
  const all:Preset[]=[{name:ui.defaults,changes:{}}];
  let index=0;
  try {
    const saved=JSON.parse(localStorage.getItem(key)??'null');
    if(saved) {
      for(const set of saved.sets) all.push({name:String(set.name),changes:apply(set.changes).changes});
      if(Number.isInteger(saved.index)&&all[saved.index]) index=saved.index;
    }
  } catch {status.textContent=t.bad;}
  const current=()=>all[index];
  function refresh() {
    select.replaceChildren(...all.map((s,i)=>new Option(s.name,String(i))));
    select.selectedIndex=index;
    rename.disabled=remove.disabled=!index;
    try {localStorage.setItem(key,JSON.stringify({sets:all.slice(1),index}));}
    catch {status.textContent=t.storage;}
  }
  function save(changes:Changes) {
    if(!index && Object.keys(changes).length) index=all.push({name:t.scratch+' '+all.length,changes})-1;
    else if(index) current().changes=changes;
    refresh();
  }
  const box=document.createElement('dialog');
  box.id='exchange';host.closest('dialog')!.append(box);
  function form(title:string,text:string,action:string,ok?:(text:string)=>void,short=false) {
    box.innerHTML=`<h2>${title}</h2>${short?'<input maxlength="60">':'<textarea spellcheck="false"></textarea>'}
      <p></p><div class="wb-row"><button>${t.close}</button>${ok?'<button>'+action+'</button>':''}</div>`;
    const input=box.querySelector('input,textarea') as HTMLInputElement|HTMLTextAreaElement;
    input.value=text;
    const [cancel,submit]=box.querySelectorAll('button');
    cancel.onclick=()=>box.close();
    if(ok) submit.onclick=()=>{
      try {ok(input.value.trim());box.close();}
      catch(e) {box.querySelector('p')!.textContent=(e as Error).message;}
    };
    box.showModal();input.select();
    return box.querySelector('p')!;
  }
  function add(set:Preset) {index=all.push(set)-1;load(set.changes);}
  duplicate.onclick=()=>add({name:current().name+' '+t.copyName,changes:{...current().changes}});
  rename.onclick=()=>form(t.name,current().name,t.ok,name=>{
    if(!name) throw Error(t.name);
    current().name=name;refresh();
  },true);
  remove.onclick=()=>{
    const msg=form(t.removeAsk,current().name,t.remove,()=>{all.splice(index,1);index=0;load({});},true);
    msg.previousElementSibling!.setAttribute('readonly','');
  };
  select.onchange=()=>{index=select.selectedIndex;load(current().changes);};
  copy.onclick=()=>{
    const text=encode(current(),__BUILD__),msg=form(t.copy,text,'');
    msg.textContent=t.manual;
    navigator.clipboard?.writeText(text).then(()=>msg.textContent=t.copied,()=>msg.textContent=t.manual);
  };
  paste.onclick=()=>{form(t.paste,'',t.create,text=>add(decode(text))).textContent=t.reading;};
  return {current,save};
}
