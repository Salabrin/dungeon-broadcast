import {roomProtection} from '../sim/roomTypes';
import {useOf,roomProblems} from './roomUse';
import {beside,ruleChanges} from './neighbours';
import {roomName} from '../sim/catalog';
import {finds,type Floor} from './diagram';
import {enemyWeight} from './enemyWeights';
import {removed,changed,records,editable,title} from './libraryContent';
import {gameCatalog,emptyTiers,protection} from '../sim/catalog';
import {mixId} from './mix';
import {differences,preview,saved,uniqueName,type FloorType,type Library} from './sets';
import {encode,decode} from './exchange';
import {label,reason} from './controls';
import {description,original} from './tuning';
import {get,button,esc} from './frame';
import {editor as t,sets as w,ui} from './words';
import type {Place,Sheet} from './navigation';
import {browser} from './browser';

declare const __BUILD__:string;
export function actions(book:Library,change:(fn:()=>void)=>void,navigate:(p:Partial<Place>)=>void,
  issues:Map<number,Map<string,string>>,openSheet:(s:Sheet)=>void,missing:(draft:FloorType['draft'])=>string[],currentSheet:()=>Sheet|undefined,floor:()=>Floor){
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
  function duplicate(s:Sheet,asNew=true){
    dialog(asNew?t.saveAs:w.duplicate,`<label>${s.category===1?'Room type':s.category===2?'Enemy':'Equipment'} name<input maxlength="60" value="${esc(title(book.live,s)+' '+w.copyName)}"></label>`,t.save,()=>{
      let copy!:Sheet;
      change(()=>{copy=book.duplicate(s,box.querySelector('input')!.value.trim(),asNew);});
      hide();openSheet(copy);
      get('message').textContent=title(book.live,copy)+(s.category===1?' · added only to '+book.current().name+' at weight '+book.current().changes[mixId(copy.key)]+'.':s.category===2?' · added to Group enemy on every floor type at weight 1.':' · added to tier '+book.live.items[copy.key].tier+' finds.');
    });
  }
  button('saveAs').onclick=()=>{const s=currentSheet();if(editable(s))duplicate(s);else named(t.saveAs);};
  function copy(){
    const f=book.current(),raw=encode(saved(f),__BUILD__,book.content);
    const pending=preview(f)||book.unsaved>0;
    dialog(w.copy,`${pending?`<p>${t.copyHint} ${book.unsaved?'Content drafts stay here. Save each on its own sheet.':''}</p>`:''}<textarea readonly aria-label="${w.copy}"></textarea><p id="feedback"></p>`,
      preview(f)?t.saveFirst+(book.unsaved?' · floor only':''):undefined,()=>{change(()=>book.save());queueMicrotask(copy);});
    const area=box.querySelector('textarea')!,feedback=get('feedback');
    area.value=raw;area.select();feedback.textContent=w.manual;
    function write(){
      area.select();
      navigator.clipboard?.writeText(area.value).then(()=>feedback.textContent=w.copied,()=>feedback.textContent=w.manual);
    }
    if(pending){
      const b=document.createElement('button');b.type='button';b.textContent=t.copySaved;
      b.onclick=write;box.querySelector('.wb-row')!.append(b);
    }else write();
  }
  button('copy').onclick=copy;
  button('paste').onclick=()=>dialog(w.paste,`<p>A catalog replaces shared saved content and its drafts across all floor types if different. Undo restores them. Older floor-only text keeps the library. Content alone adds no floor type.</p><textarea aria-label="${w.paste}" placeholder="${w.reading}"></textarea>`,w.paste,()=>{
    const f=decode(box.querySelector('textarea')!.value);
    change(()=>book.importType(unique(f.name),f));hide();
    if(f.catalog&&!Object.keys(f.changes).length)get('message').textContent='Shared content applied · floor types kept.';
  });
  function manage(s:Sheet,action:string){
    if(action===w.duplicate)return duplicate(s,false);
    const name=title(book.live,s);
    if(action===w.rename){
      dialog(action,`<label>New name<input maxlength="60" value="${esc(name)}"></label>`,t.save,()=>{
        change(()=>book.renameThing(s,box.querySelector('input')!.value.trim()));
        get<HTMLInputElement>('libraryQuery').value='';browse.render();
      });
      return;
    }
    const room=s.category===1;
    const why=room?roomProtection(s.key):protection(s.key);
    if(why)return dialog(name,`<p>${esc(why)} You can still edit its values.</p>`);
    const c=book.live,f=floor(),enemy=s.category===2;
    const uses:string[]=[],owners:string[]=[];
    if(room){
      for(const t of book.types){
        const was=useOf(t.changes,s.key),now=useOf(t.draft,s.key);
        if(!was.used&&!now.used)continue;
        owners.push(t.name);
        uses.push(t.name+' · '+was.text+(was.text===now.text?'':' → '+now.text+' in preview'));
      }
      const rules=new Set([...c.pairs,...book.content.pairs].map(p=>beside(p,s.key)).filter(k=>k!==undefined));
      for(const key of rules)uses.push('Rule beside '+roomName(key,c));
    }
    if(enemy)for(const type of book.types){
      const saved=enemyWeight(type.changes,s.key),draft=enemyWeight(type.draft,s.key);
      owners.push(type.name);
      uses.push(type.name+' · weight '+saved+(saved===draft?'':' → '+draft+' in preview'));
    }
    const weapon=[c,book.content].some(c=>c.mara.weapon===s.key);
    if(weapon)uses.push('Mara · starting weapon');
    for(const r of f.rooms){
      if(room?r.name===s.key:enemy?f.groups.some(g=>g.home===r.id&&g.foes[0].kind===s.key):finds(r).includes(s.key))
        uses.push('This seed · '+roomName(r.name,c)+' #'+(r.id+1));
    }
    if(!uses.length){change(()=>book.deleteThing(s));return;}
    const options=records(c).filter(r=>r.category===s.category&&r.key!==s.key&&r.key!==c.boss.kind&&
      (room?!useOf({},r.key).fixed:enemy||c.items[r.key].slot==='weapon'&&book.content.items[r.key].slot==='weapon'));
    const choice=room||enemy||weapon?`<label>Replace with <select>${options.map(r=>'<option value="'+r.key+'">'+esc(title(c,r))+'</option>').join('')}</select></label>`:
      '<p>Replace with a new draw from the remaining finds.</p>';
    dialog(w.remove+' '+name,`<ul>${uses.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>
      ${choice}
      <p>Rooms draw again on this seed. ${room?'Existing weights and rules take priority. Disabled replacements inherit the weight.':enemy?'The replacement keeps its weight, or returns to 1 if disabled.':'Finds are drawn by tier.'}</p>`,
      w.remove,()=>{
        const id=box.querySelector('select')?.value;
        change(()=>book.deleteThing(s,id));
        const replacement=id?title(c,{...s,key:id}):'a new draw';
        get('message').textContent=name+' → '+replacement+' · '+(owners.join(', ')||(weapon?'Mara on every floor type':'this seed'));
      });
  }
  const browse=browser(book,named,navigate,openSheet,manage);
  function render(){
    const pending=book.types.filter(preview),things=book.pending,tiers=emptyTiers(book.live);
    const edited=records(book.live).filter(s=>changed(book.live,gameCatalog,s).length);
    const n=book.unsaved+pending.length;
    const rules=ruleChanges(book.live,gameCatalog);
    const contentCount=edited.reduce((a,s)=>a+changed(book.live,gameCatalog,s).length,0);
    const changes=book.types.flatMap(f=>Object.keys(f.draft).map(id=>({f,id})));
    const problems=book.types.flatMap(f=>[...(issues.get(f.id)??[])].map(([id,msg])=>({f,id,msg})));
    const absent=book.types.flatMap(f=>missing(f.draft).map(name=>({f,name,id:f.draft[mixId(name,"max")]===0?mixId(name,"max"):mixId(name)})));
    const stale=book.types.flatMap(f=>(f.stale??[]).map(v=>f.name+' · no longer applies · '+v));
    const rooms=roomProblems(book);
    const count=rooms.length+stale.length+tiers.length+problems.length+absent.length+Number(!!book.problem);
    const total=rules.length+changes.length+contentCount+removed(book.live).length;
    button('changed').textContent=`${pending.length} floor type${pending.length===1?'':'s'} + ${book.unsaved} thing${book.unsaved===1?'':'s'} unsaved · ${total} value${total===1?'':'s'} changed · ${count} ${count===1?t.problem:t.problems}`;
    button('changed').classList.toggle('attention',!!n||!!count);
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
    const display=(d:NonNullable<ReturnType<typeof description>>)=>label(d.id.startsWith('mix.')?{...d,row:roomName(d.row!,book.live)}:d);
    function row(f:FloorType,id?:string){
      const line=document.createElement('div');line.className='wb-row';status.append(line);
      function add(text:string,fn:()=>void){
        const b=document.createElement('button');b.textContent=text;b.onclick=fn;line.append(b);return b;
      }
      const d=id?description(id,book.live):undefined;
      add(f.name+(d?' · '+display(d):''),()=>{
        navigate({owner:f.id,selected:undefined,sheet:undefined,filter:d?.id.startsWith('mix.')?d.row:d?.label??'',total:-1,query:''});
        if(d) get('groups').querySelector(`[data-id="${d.id}"]`)?.scrollIntoView({block:'center'});
      });
      return {line,add};
    }
    heading(count===1?t.problem:t.problems,count);if(book.problem)status.append(book.problem);
    for(const {id,message} of rooms){
      const b=document.createElement('button');
      b.textContent=roomName(id,book.live)+' · '+message;
      b.onclick=()=>{hide();openSheet({category:1,key:id,level:1});};
      status.append(b);
    }
    for(const issue of stale){const line=document.createElement('p');line.textContent=issue;status.append(line);}
    for(const {f,id,msg} of problems){
      const {line,add}=row(f,id);
      line.append(msg);
      add(t.dismiss,()=>{issues.get(f.id)?.delete(id);render();});
    }
    for(const {f,id,name} of absent){
      const {line}=row(f,id);
      if(id.endsWith('.weight'))line.querySelector('button')!.textContent=f.name+' · '+roomName(name,book.live);
      line.append(t.missingRoom+(id.endsWith('.max')?' · At most 0':''));
    }
    for(const tier of tiers){const p=document.createElement('p');p.textContent='Tier '+tier+' has no gear left to find.';status.append(p);}
    function contentRow(s:Sheet,comparison:typeof gameCatalog){
      const line=document.createElement('div');line.className='wb-row';
      const b=document.createElement('button');b.textContent=title(book.live,s);
      b.onclick=()=>{hide();openSheet(s);};
      line.append(b,changed(book.live,comparison,s).join(', '));status.append(line);
    }
    function ruleRow(key:string){
      const [a,b]=key.split('|'),button=document.createElement('button');
      button.textContent=[a,b].map(x=>roomName(x,book.live)).join(' ↔ ');
      const owner=book.live.rooms.find(r=>r.id===a||r.id===b);
      button.disabled=!owner;
      button.onclick=()=>{hide();openSheet({category:1,key:owner!.id,level:1});};
      status.append(button);
    }
    heading(t.draft,n);book.pendingRules.forEach(ruleRow);
    for(const s of things)contentRow(s,book.content);
    for(const f of pending){
      const {line,add}=row(f);
      add(t.save,()=>change(()=>book.save(f)));add(t.discard,()=>change(()=>book.discard(f)));
      for(const id of differences(f)){
        const detail=document.createElement('small');
        detail.textContent=display(description(id,book.live)!)+' · '+(f.changes[id]??original(id))+' → '+(f.draft[id]??original(id));line.append(detail);
      }
    }
    heading(t.different,total);rules.forEach(ruleRow);
    for(const s of removed(book.live)){
      const line=document.createElement('p');line.textContent=title(gameCatalog,s)+' · deleted';status.append(line);
    }
    for(const s of edited)contentRow(s,gameCatalog);
    for(const {f,id} of changes){
      const {line,add}=row(f,id);line.append(original(id)+' → '+f.draft[id]);
      add(ui.resetOne,()=>{
        navigate({owner:f.id,selected:undefined,sheet:undefined,filter:description(id,book.live)!.label});
        try{change(()=>book.edit(id,original(id)));}
        catch(error){
          const map=issues.get(f.id)??new Map();map.set(id,reason(description(id,book.live)!,error));issues.set(f.id,map);
          button('changed').click();
        }
      });
    }
    const close=document.createElement('button');close.textContent=t.close;close.onclick=hide;status.prepend(close);
  }
  return {hide,render};
}
