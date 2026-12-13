import {mixId} from './mix';
import {differences,preview,saved,uniqueName,type FloorType,type Library} from './sets';
import {encode,decode} from './exchange';
import {label,reason} from './controls';
import {byId,original} from './tuning';
import {get,button,esc} from './frame';
import {editor as t,sets as w,ui} from './words';
import type {Place,Sheet} from './navigation';
import {browser} from './browser';

declare const __BUILD__:string;
export function actions(book:Library,change:(fn:()=>void)=>void,navigate:(p:Partial<Place>)=>void,
  issues:Map<number,Map<string,string>>,openSheet:(s:Sheet)=>void,missing:(draft:FloorType['draft'])=>string[]){
  const status=get('status'),drawer=get('drawer'),box=get<HTMLDialogElement>('exchange');
  let trigger:HTMLElement|undefined;
  function hide(){
    if(drawer.hidden&&status.hidden)return false;
    status.hidden=drawer.hidden=true;
    for(const id of ['browser','changed'])button(id).setAttribute('aria-expanded','false');
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    return true;
  }
  function toggle(which:HTMLElement,b:HTMLElement){
    const opening=which.hidden;hide();
    if(!opening)return;
    trigger=b;which.hidden=false;b.setAttribute('aria-expanded','true');
    render();which.querySelector<HTMLElement>('input,button')?.focus();
  }
  button('changed').onclick=()=>toggle(status,button('changed'));
  button('browser').onclick=()=>toggle(drawer,button('browser'));
  function dialog(title:string,body:string,ok?:string,submit?:()=>void){
    box.innerHTML=`<form><h2>${esc(title)}</h2>${body}<p role="alert"></p>
      <div class="wb-row"><button type="button">${w.close}</button>${ok?`<button class="primary">${ok}</button>`:''}</div></form>`;
    box.querySelector('button')!.onclick=()=>box.close();
    box.querySelector('form')!.onsubmit=ev=>{
      ev.preventDefault();
      try{submit?.();box.close();}
      catch(error){box.querySelector('p[role=alert]')!.textContent=(error as Error).message;}
    };
    box.showModal();box.querySelector<HTMLInputElement>('input,textarea')?.select();
  }
  const unique=(name:string)=>uniqueName(book.types,name);
  function named(action:string,f=book.current()){
    if(action===w.remove){
      dialog(w.removeAsk,`<p>${esc(f.name)} · ${t.undo} (Ctrl Z)</p>`,w.remove,()=>{change(()=>book.remove(f));hide();});
      return;
    }
    const initial=action===w.rename?f.name:unique(action===t.new?t.floor:f.name+' '+w.copyName);
    dialog(action,`<label>${w.name}<input maxlength="60" value="${esc(initial)}"></label>`,action,()=>{
      const name=box.querySelector('input')!.value.trim();
      if(!name)throw Error(t.name);
      if(book.types.some(x=>x.name===name&&!(action===w.rename&&x===f)))throw Error(t.lost);
      change(()=>{
        if(action===w.rename)book.rename(f,name);
        else if(action===t.saveAs)book.saveAs(name);
        else book.create(name,action===t.new?{}:f.changes);
      });
      hide();
    });
  }
  button('saveAs').onclick=()=>named(t.saveAs);
  function copy(){
    const f=book.current(),raw=encode(saved(f),__BUILD__);
    dialog(w.copy,`${preview(f)?`<p>${t.copyHint}</p>`:''}<textarea readonly aria-label="${w.copy}"></textarea><p id="feedback"></p>`,
      preview(f)?t.saveFirst:undefined,()=>{change(()=>book.save());queueMicrotask(copy);});
    const area=box.querySelector('textarea')!,feedback=get('feedback');
    area.value=raw;area.select();feedback.textContent=w.manual;
    function write(){
      area.select();
      navigator.clipboard?.writeText(area.value).then(()=>feedback.textContent=w.copied,()=>feedback.textContent=w.manual);
    }
    if(preview(f)){
      const b=document.createElement('button');b.type='button';b.textContent=t.copySaved;
      b.onclick=write;box.querySelector('.wb-row')!.append(b);
    }else write();
  }
  button('copy').onclick=copy;
  button('paste').onclick=()=>dialog(w.paste,`<textarea aria-label="${w.paste}" placeholder="${w.reading}"></textarea>`,w.create,()=>{
    const f=decode(box.querySelector('textarea')!.value);
    change(()=>book.create(unique(f.name),f.changes));hide();
  });
  const browse=browser(book,named,navigate,openSheet);
  function render(){
    const pending=book.types.filter(preview);
    const changes=book.types.flatMap(f=>Object.keys(f.draft).map(id=>({f,id})));
    const problems=book.types.flatMap(f=>[...(issues.get(f.id)??[])].map(([id,msg])=>({f,id,msg})));
    const absent=book.types.flatMap(f=>missing(f.draft).map(name=>({f,id:mixId(name)})));
    const count=problems.length+absent.length+Number(!!book.problem);
    button('changed').textContent=`${pending.length} ${t.unsaved} · ${changes.length} ${ui.changed} · ${count} ${count===1?t.problem:t.problems}`;
    button('changed').classList.toggle('attention',!!pending.length||!!count);
    if(!drawer.hidden){
      const focused=drawer.contains(document.activeElement)?document.activeElement:null;
      const index=Array.from(get('cards').querySelectorAll('button')).findIndex(b=>b===focused);
      browse.render();
      if(index>=0)get('cards').querySelectorAll('button')[index]?.focus({preventScroll:true});
    }
    if(status.hidden)return;
    status.replaceChildren();
    function heading(title:string,n:number){
      const h=document.createElement('h3');h.textContent=title+' · '+n;status.append(h);
    }
    function row(f:FloorType,id?:string){
      const line=document.createElement('div');line.className='wb-row';status.append(line);
      function add(text:string,fn:()=>void){
        const b=document.createElement('button');b.textContent=text;b.onclick=fn;line.append(b);return b;
      }
      const d=id?byId.get(id):undefined;
      add(f.name+(d?' · '+label(d):''),()=>{
        navigate({owner:f.id,selected:undefined,sheet:undefined,filter:d?.id.startsWith('mix.')?d.row:d?.label??'',total:-1,query:''});
        if(d) get('groups').querySelector(`[data-id="${d.id}"]`)?.scrollIntoView({block:'center'});
      });
      return {line,add};
    }
    heading(count===1?t.problem:t.problems,count);if(book.problem)status.append(book.problem);
    for(const {f,id,msg} of problems){
      const {line,add}=row(f,id);
      line.append(msg);
      add(t.dismiss,()=>{issues.get(f.id)?.delete(id);render();});
    }
    for(const {f,id} of absent)row(f,id).line.append(t.missingRoom);
    heading(t.draft,pending.length);
    for(const f of pending){
      const {line,add}=row(f);
      add(t.save,()=>change(()=>book.save(f)));add(t.discard,()=>change(()=>book.discard(f)));
      for(const id of differences(f)){
        const detail=document.createElement('small');
        detail.textContent=label(byId.get(id)!)+' · '+(f.changes[id]??original(id))+' → '+(f.draft[id]??original(id));line.append(detail);
      }
    }
    heading(t.different,changes.length);
    for(const {f,id} of changes){
      const {line,add}=row(f,id);line.append(original(id)+' → '+f.draft[id]);
      add(ui.resetOne,()=>{
        navigate({owner:f.id,selected:undefined,sheet:undefined,filter:byId.get(id)!.label});
        try{change(()=>book.edit(id,original(id)));}
        catch(error){
          const map=issues.get(f.id)??new Map();map.set(id,reason(byId.get(id)!,error));issues.set(f.id,map);
          button('changed').click();
        }
      });
    }
    const close=document.createElement('button');close.textContent=t.close;close.onclick=hide;status.prepend(close);
  }
  return {hide,render};
}
