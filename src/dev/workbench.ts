import {ruleChanges} from './neighbours';
import {editable,changed,title,canCopy,record} from './libraryContent';
import {roomName,gameCatalog} from '../sim/catalog';
export * from './run';
export {watchFloor} from './watch';
export {mountProving} from './proving';
import type {Run} from './run';
import {library,preview} from './sets';
import {apply} from './tuning';
import {locationHistory,type Place,type Sheet} from './navigation';
import {frame,get,button,input} from './frame';
import {viewer} from './viewer';
import {outline} from './outline';
import {panel} from './panel';
import {census} from './census';
import {actions} from './actions';
import {ui,editor as t,nav} from './words';
import type {GameState} from '../sim';
import {giftTiers} from '../sim/content';
import {giveDevGift} from '../sim/gifts';
import {devGiftText,giftText} from '../ui/strings';
import {tierInk} from '../ui/itemCard';
import './workbench.css';

export function mountGifts(current:()=>GameState,save:(s:GameState)=>void) {
  const group=document.createElement('div');
  group.id='dev-gifts';
  group.setAttribute('role','group');
  group.setAttribute('aria-label',devGiftText.group);
  group.innerHTML=`<strong>${devGiftText.group}</strong>
    <button id="gift-better" class="ghost" role="switch" aria-checked="false">${devGiftText.better}</button>
    <div class="gift-tiers"></div>`;
  const better=group.querySelector('button')!;
  better.onclick=()=>better.setAttribute('aria-checked',String(better.ariaChecked!=='true'));
  // Space activates the focused control without also pausing the game.
  group.onkeydown=e=>{if(e.key===' ') e.stopPropagation();};
  const tiers=group.querySelector('.gift-tiers')!;
  for(const tier of giftTiers){
    const button=document.createElement('button');
    button.className='ghost';
    button.id='gift-'+tier;
    button.textContent=giftText.tiers[tier];
    button.style.color=tierInk[tier];
    button.onclick=()=>{
      const s=current();
      giveDevGift(s,tier,better.ariaChecked==='true');
      save(s);
    };
    tiers.append(button);
  }
  document.getElementById('dev-tools')!.append(group);
}

const typing=(target:EventTarget|null)=>target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement||target instanceof HTMLSelectElement;
export function mount(seed:number,pause:(open:boolean)=>void,begin:(seed:number,run:Run)=>void) {
  const dev=document.createElement('button');
  dev.id='dev';dev.textContent=ui.dev;dev.className='ghost';
  const controls=document.createElement('div');
  controls.id='dev-tools';
  const label=document.createElement('strong');
  label.textContent=ui.strip;
  controls.append(label,dev);
  document.getElementById('strip')!.append(controls);
  const dialog=document.createElement('dialog');
  dialog.id='workbench';dialog.setAttribute('aria-label',ui.title);
  document.body.append(dialog);
  let editor:ReturnType<typeof init>|undefined;
  function open(){
    if(dialog.open)return;
    dialog.showModal();pause(true);
    if(!editor)editor=init(dialog,seed,begin);
    editor.render();
  }
  dialog.oncancel=event=>event.preventDefault();
  dialog.onclose=()=>{
    pause(false);
    if(location.hash==='#dev')history.replaceState(null,'',location.pathname+location.search);
  };
  dev.onclick=open;
  window.addEventListener('hashchange',()=>{if(location.hash==='#dev')open();});
  if(location.hash==='#dev')open();
}

function init(dialog:HTMLDialogElement,seed:number,begin:(seed:number,run:Run)=>void){
  dialog.innerHTML=frame;
  const book=library({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
  const history=locationHistory();
  let loc:Place={owner:book.current().id,seed,pass:3,view:0,layers:[true,false,false,false,false,false],query:'',total:-1,filter:''};
  const key='floor-editor-location';
  try {
    const kept=Number(sessionStorage.getItem('floor-editor-seed'));
    if(Number.isInteger(kept)&&kept>=1&&kept<=2147483647)loc.seed=kept;
    const previous=JSON.parse(sessionStorage.getItem(key)??'null');
    sessionStorage.removeItem(key);
    if(sessionStorage.getItem('dungeon-broadcast-tuned-v1')&&previous&&book.types.some(f=>f.id===previous.owner)){
      loc=previous;book.use(loc.owner);
    }
  }catch {/* Session storage is optional. */}
  function pick(id:number){
    if(id>=0&&loc.selected?.id===id&&!loc.sheet){
      navigate({sheet:{category:1,key:loc.selected.name,level:1},view:0});
    }else select(id);
  }
  const view=viewer(pick,navigate,(id,step)=>form.spot(id,step),()=>render());
  const list=outline(pick,navigate);
  const tally=census(book,()=>menu.render(true));
  const issues=new Map<number,Map<string,string>>();
  const errors=()=>{
    if(!issues.has(loc.owner))issues.set(loc.owner,new Map());
    return issues.get(loc.owner)!;
  };
  const openSheet=(sheet:Sheet,instance=false)=>navigate({sheet,...(sheet.category===1?{selected:instance?loc.selected:undefined,view:0}:{})});
  const form=panel(book,change,errors,openSheet,select,(owner,id)=>{
    if(!id){navigate({owner,selected:undefined,sheet:undefined,view:0,filter:'',query:'',total:-1});
      const section=get('groups').querySelector<HTMLDetailsElement>('[data-group="Budgets"]')!;
      section.open=true;return;}
    navigate({owner,selected:undefined,sheet:undefined,view:0,filter:roomName(id,book.live),query:'',total:-1});
    get('groups').querySelector(`[data-mix="${id}"],[data-fixed="${id}"]`)?.scrollIntoView({block:'center'});
  });
  const menu=actions(book,change,navigate,issues,openSheet,tally.missing,tally.warnings,()=>loc.sheet,()=>loaded.floor);
  let lastContent=book.live,lastDraft=book.current().draft,data=apply(lastDraft,lastContent).data;
  const past:Place[]=[],future:Place[]=[];
  function remember(){view.remember();}
  function change(action:()=>void,field=false){
    remember();
    const before=structuredClone(loc),types=book.types,checkpoint=book.checkpoint;
    action();
    if(types!==book.types||book.checkpoint!==checkpoint){
      if(book.checkpoint!==checkpoint){
        past.push(before);if(past.length>100)past.shift();future.length=0;
      }
      if(!field)for(const f of types){
        if(book.types.find(x=>x.id===f.id)?.draft!==f.draft)issues.delete(f.id);
      }
    }
    if(book.current().id!==loc.owner){
      history.visit(before);
      loc={...loc,owner:book.current().id,sheet:undefined,filter:'',query:'',total:-1,camera:undefined};
    }
    render(false,field);
  }
  function undo(back=true){
    const target=(back?past:future).pop();if(!target)return;
    remember();(back?future:past).push(structuredClone(loc));
    if(back)book.undo();else book.redo();
    loc=target;issues.clear();render();
  }
  function navigate(patch:Partial<Place>,frameRoom=false){
    remember();if(!patch.sheet||!loc.sheet||patch.sheet.category===1||loc.sheet.category===1)history.visit(loc);
    loc={...loc,...patch};
    book.use(loc.owner);
    if(!patch.sheet)menu.hide();
    render(frameRoom);get('groups').scrollTop=0;
    if(patch.sheet&&window.innerWidth<1280)get('rail').scrollIntoView({block:'start'});
  }
  function travel(back=true){
    remember();const target=history.travel(loc,back);if(!target)return;
    const absent=!book.types.some(f=>f.id===target.owner);
    loc=target;if(absent)loc.owner=0;
    book.use(loc.owner);render();get('groups').scrollTop=0;
    if(absent)get('message').textContent=t.missing+' '+get('message').textContent;
  }
  function select(id:number){
    const room=loaded.floor.rooms[id];
    const selected=room?{id,name:room.name}:undefined;
    navigate({selected,sheet:undefined,view:0,filter:'',total:-1,query:''},!!room&&loc.selected?.id===id);
  }
  let loaded:ReturnType<typeof view.load>;
  function render(frameRoom=false,field=false){
    const f=book.current();
    if(lastDraft!==f.draft||lastContent!==book.live){
      lastDraft=f.draft;lastContent=book.live;data=apply(f.draft,lastContent).data;
    }
    if(editable(loc.sheet)&&!record(book.live,loc.sheet))loc.sheet=undefined;
    loaded=view.load(loc,data);
    const {floor,message,nearest}=loaded;
    const r=loc.selected,siblings=nearest.filter(x=>x.name===r?.name);
    const name=r?`${roomName(r.name,book.live)} · ${siblings.findIndex(x=>x.id===r.id)+1} ${t.of} ${siblings.length}`:'';
    if(message){
      loc.query='';loc.total=-1;loc.camera=undefined;
      if(!r){field=false;loc.filter='';get('groups').scrollTop=0;}
    }
    get('message').textContent=message||book.problem;
    get('owner').textContent=f.name;
    input('seed').value=String(loc.seed);
    try{sessionStorage.setItem('floor-editor-seed',String(loc.seed));}catch{/* Keep the seed in memory. */}
    button('crumb').hidden=!r;get('crumb').textContent=name;
    get('viewing').textContent=loc.sheet?.category===1&&!r?'Sample / '+title(book.live,loc.sheet):[f.name,nav.seed+' '+loc.seed,name].filter(Boolean).join(' / ');
    get('viewing').dataset.room=r?String(r.id):'';
    const s=editable(loc.sheet)?loc.sheet:undefined;
    const affected=(c:typeof gameCatalog)=>s&&(changed(book.live,c,s).length>0||s.category===1&&ruleChanges(book.live,c,s.key).length>0);
    const dirty=s?affected(book.content):preview(f);
    const differs=s?affected(gameCatalog):!!Object.keys(f.draft).length;
    get('editing').textContent=s?title(book.live,s)+' · shared by every floor type':loc.sheet?t.sheet:f.name;
    get('saveRow').hidden=get('state').hidden=!!loc.sheet&&!s;
    button('saveAs').hidden=!!s&&!canCopy(book.live,s);
    get('state').textContent=[dirty?t.draft:book.problem||t.saved,differs?t.different:t.same].join(' · ');
    button('save').disabled=button('discard').disabled=!dirty;
    button('past').disabled=!history.canBack;button('future').disabled=!history.canForward;
    button('undo').disabled=!book.canUndo;button('redo').disabled=!book.canRedo;
    const matches=list.render(loc,floor,f.name,nearest,book.live);
    view.paint(matches,frameRoom);
    form.render(loc,loaded,field);
    tally.update(data,f.changes,form.metrics);
    menu.render();
  }
  const setSeed=(value:number)=>navigate({seed:Math.min(2147483647,Math.max(1,Math.round(value)||loc.seed)),camera:undefined});
  input('seed').onchange=()=>setSeed(input('seed').valueAsNumber);
  input('seed').onkeydown=ev=>{if(ev.key==='Enter')input('seed').blur();};
  button('prev').onclick=()=>setSeed(loc.seed-1);
  button('next').onclick=()=>setSeed(loc.seed+1);
  button('random').onclick=()=>setSeed(1+Math.floor(Math.random()*1e9));
  button('past').onclick=()=>travel();button('future').onclick=()=>travel(false);
  button('undo').onclick=()=>undo();button('redo').onclick=()=>undo(false);
  button('owner').onclick=()=>select(-1);
  button('seedPath').onclick=()=>navigate({sheet:undefined,view:0});
  button('crumb').onclick=()=>loc.sheet?.category===1?navigate({sheet:undefined,view:0}):select(loc.selected!.id);
  button('exit').onclick=()=>{remember();menu.hide();dialog.close();};
  function finish(save:boolean){
    try{
      change(()=>{
        if(editable(loc.sheet)){
          if(save)book.saveThing(loc.sheet);else book.discardThing(loc.sheet);
        }else if(save)book.save();else book.discard();
      });
    }catch(error){get('message').textContent=t.refused+' · '+(error as Error).message;}
  }
  button('save').onclick=()=>finish(true);
  button('discard').onclick=()=>finish(false);
  button('play').onclick=()=>{
    remember();
    try {sessionStorage.setItem(key,JSON.stringify(loc));}catch {/* Return in this tab still works. */}
    const f=book.current();
    begin(loc.seed,{name:f.name,changes:f.draft,reveal:input('reveal').checked,catalog:book.live,unsaved:preview(f)||book.unsaved>0});
    menu.hide();dialog.close();
  };
  document.addEventListener('keydown',ev=>{
    if(!dialog.open)return;
    ev.stopPropagation();
    if(dialog.querySelector('dialog[open]'))return;
    const k=ev.key.toLowerCase();
    if(k==='escape'){
      ev.preventDefault();
      if(!menu.hide()&&!get('legend').hidden)button('key').click();
    } else if(ev.altKey&&['arrowleft','arrowright'].includes(k)){
      ev.preventDefault();travel(k==='arrowleft');
    } else if(ev.ctrlKey&&k==='s'){
      ev.preventDefault();if(loc.sheet&&!editable(loc.sheet))return;
      if(typing(ev.target))(ev.target as HTMLElement).blur();button('save').click();
    } else if(ev.ctrlKey&&k==='z'){
      ev.preventDefault();undo(!ev.shiftKey);
    } else if(!typing(ev.target)&&!ev.ctrlKey&&!ev.altKey){
      if(k==='delete'&&!ev.repeat&&loc.sheet?.category===1)dialog.querySelector<HTMLButtonElement>('#removeSpot')?.click();
      if(k==='b'){ev.preventDefault();button('browser').click();}
      if(k==='/'){ev.preventDefault();menu.hide();input('query').focus();}
    }
  });
  return {render};
}
