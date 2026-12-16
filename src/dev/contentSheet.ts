import {roomName,enemyById} from '../sim/catalog';
import {makeFoe} from '../sim/fill';
import {drawEnemy} from './portraits';
import {foeAtk,foeHp,foeXp} from '../sim/content';
import {itemName} from '../ui/strings';
import {maxHp,maxStamina,xpNeed,RULES} from '../sim/rules';
import {bonus,statKeys} from '../sim/pack';
import type {Cell} from '../sim/content';
import {floorIcon} from '../ui/floorArt';
import {esc} from './frame';
import {fields,searching,type Field} from './contentFields';
import {changed,title,canCopy} from './libraryContent';
import type {Library} from './sets';
import type {Sheet} from './navigation';
import type {Metrics} from './census';
import {finds,type Floor} from './diagram';
import {editor as t} from './words';

const options=(list:string[],value:string,label=(k:string)=>k)=>list.map(k=>`<option ${k===value?'selected':''} value="${esc(k)}">${esc(label(k))}</option>`).join('');
function control(f:Field,dirty:boolean,c:Library['live'],flying=false){
  const {key,label,value,lo,hi,step}=f;
  const props=`data-field="${key}" aria-label="${label}"`;
  const bounds=`min="${lo}" max="${hi}" step="${step}" value="${value}"`;
  const number=`<input type="number" ${props} ${bounds}>`;
  const mark=dirty?'modified':'';
  const widget=key==='flies'?`<input type="checkbox" ${props} ${value?'checked':''}>`:
    key==='dropsAnyway'?`<select ${props} ${flying?'disabled':''}>${options(['false','true'],String(value),k=>k==='true'?t.drop:t.avoid)}</select>`:
    f.options?`<select ${props}>${options(f.options,String(value),f.key==='weapon'?k=>itemName(k,c):undefined)}</select>`:
    typeof value==='boolean'?`<button ${props} role="switch" aria-checked="${value}">${value?'Yes':'No'}</button>`:
    f.slider?`<input type="range" ${props} ${bounds}>${number}`:
    `<span><button aria-label="Decrease ${label}" data-field="${key}" data-step="-1">−</button>${number}<button aria-label="Increase ${label}" data-field="${key}" data-step="1">+</button></span>`;
  return `<label class="${mark} ${f.slider||key==='weapon'||key==='dropsAnyway'?'thingWide':''}">${label}${widget}</label>`;
}
const stat=(label:string,value:number|string)=>`<div><small>${esc(label)}</small><strong>${esc(String(value))}</strong></div>`;
function shapeGrid(shape:Cell[],problem:string){
  return `<h3>Pack shape · ${shape.length} cells</h3><div class="shapeBox"><div class="shapeGrid">`+
    Array.from({length:RULES.packHeight*RULES.packWidth},(_,i)=>{
      const x=i%RULES.packWidth,y=Math.floor(i/RULES.packWidth);
      return `<button data-cell="${x},${y}" aria-label="Column ${x+1}, row ${y+1}" aria-pressed="${shape.some(([a,b])=>a===x&&b===y)}"></button>`;
    }).join('')+'</div><div><div class="shapeError">'+esc(problem)+'</div><small>Press a cell to add or remove it. Keep one connected shape within the pack.</small></div></div>';
}
export function contentSheet(book:Library,host:HTMLElement,change:(fn:()=>void)=>void,select:(id:number)=>void){
  let current:Sheet,problem='',fieldError='',shapeError=false;
  function metrics(m?:Metrics){
    const line=host.querySelector('output');
    if(line&&current)line.textContent=m?(m.appearances.get(current.key)??0)+' of 200 floors':'Counting…';
  }
  function render(s:Sheet,floor:Floor){
    if(current!==s)problem='';
    current=s;
    const c=book.live,key=s.key,item=c.items[key];
    const lines=s.category>=4,mara=s.category===4;
    const foe=s.category===2?enemyById(key,c):undefined;
    const min=lines?1:foe?.minLevel??0,max=lines?RULES.maxLevel:foe?Math.min(foe.maxLevel,RULES.maxLevel):RULES.mergeCap;
    const level=s.level=Math.min(max,Math.max(min,s.level));
    const piece={def:key,id:0,level,turn:0,count:1,usesLeft:0,place:{type:'pack' as const,x:0,y:0}};
    const art=lines?'':foe?'<canvas></canvas>':floorIcon(piece,c);
    const numbers=(l:number)=>mara?[maxHp(l,c),maxStamina(l,c),xpNeed(l,c)]:
      [foeHp(l,c.enemy),foeAtk(l,c.enemy),foeXp(l,c.enemy)].map(n=>Number(n.toFixed(6)));
    const headings=mara?[t.hp,t.stamina,t.next]:[t.hp,t.atk,t.xp];
    const progression=lines?`<p>Base + gain × level. ${mara?'Stamina gains start at level 2.':'Pairs share health and experience.'}</p>
      <table class="growth"><thead><tr><th>Level</th>${headings.map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
      <tbody>${Array.from({length:max},(_,i)=>`<tr class="${level===i+1?'picked':''}"><th>${i+1}</th>${numbers(i+1).map(n=>'<td>'+n+'</td>').join('')}</tr>`).join('')}</tbody></table>`:'';
    const cases=[[t.base,1],[t.group,c.enemy.groupShare]] as const;
    const stats=lines?numbers(level).map((n,i)=>stat(headings[i],n)).join(''):foe?cases.map(([label,share])=>{
      const f=makeFoe(foe,level,share,c);
      return '<h3>'+label+'</h3>'+stat(t.hp,f.hp)+stat(t.atk,f.atk)+stat(t.xp,f.xp);
    }).join(''):stat(t.slot,item.slot)+stat(item.giftTier?'Gift tier':t.tier,item.giftTier??item.tier)+stat(t.cells,item.shape.length)+
      (item.uses?stat(t.uses,item.uses+level):'')+(item.restore?stat(t.restore,item.restore==='hp'?t.hp:t.stamina):'')+
      statKeys.map(k=>stat(t[k],bonus(piece,k,c))).join('');
    const rooms=floor.rooms.filter(r=>foe?floor.groups.some(g=>g.home===r.id&&g.foes[0].kind===key):finds(r).includes(key));
    const skill=searching(c,s),rows=fields(c,s),dirty=changed(c,book.content,s);
    const controls=rows.map(f=>{
      if(f.key==='maxLevel')return '';
      if(f.key==='minLevel'){
        const bounds=rows.filter(r=>r.key.endsWith('Level'));
        const limit=bounds[1].hi;
        return `<div class="thingWide"><small>Levels · ${min} – ${foe!.maxLevel}</small>
          <div class="levels">${bounds.map(r=>`<input type="range" aria-label="${r.label} level" data-field="${r.key}" min="1" max="${limit}" value="${r.value}">`).join('')}</div>
          <div class="thingFields">${bounds.map(r=>control(r,dirty.includes(r.key),c)).join('')}</div></div>`;
      }
      return control(f,dirty.includes(f.key),c,foe?.flies);
    }).join('');
    const markup=`<div class="thingHead">${art?'<div class="portrait">'+art+'</div>':''}<h2>${esc(title(c,s))}</h2><button data-close>${t.close}</button></div>
      ${item&&!canCopy(c,s)?'<small>Fixed find · no gear tier for a copy</small>':''}
      <div class="wb-row">${lines||foe?'Level':'Merge level'} <select id="sheetLevel" aria-label="Level">${options(Array.from({length:max-min+1},(_,i)=>String(min+i)),String(level))}</select></div>
      <div class="stats">${stats}</div>
      ${foe&&foe!==c.boss?`<h3>Drops</h3><select id="drops" aria-label="Drops"><option value="">Floor’s loot table</option>${c.lootTables.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('')}</select>
      <p>A group carries at most one find from the floor’s budget. Its last member drops it. Guaranteed pieces keep their identity.</p>`:''}
      <div id="sheetError" role="alert">${shapeError||fieldError?'':esc(problem)}</div>
      <div class="thingFields">${controls}</div>
      ${mara?`<h3>Searching</h3><div class="thingFields">${skill.map(f=>control(f,dirty.includes(f.key),c)).join('')}</div>
      <p>At level ${c.mara.searchLimit} · ${c.mara.searchLimit*c.mara.searchSaving}% less time and stamina · ${Math.min(100,Math.floor(c.mara.searchLimit/c.mara.upgradeEvery)*c.mara.upgradeChance)}% chance of a higher tier when available</p>`:''}
      ${lines?progression:`${foe?'':shapeGrid(item.shape,shapeError?problem:'')}
      <h3>Where it turns up</h3><output></output><small> · ${foe?'at home on this floor':'on arrival or hidden in a room'}</small>
      <div class="wb-row">This seed · ${rooms.map(r=>`<button data-where="${r.id}">${esc(roomName(r.name,c))} #${r.id+1}</button>`).join('')||'none'}</div>`}`;
    host.innerHTML=markup;
    if(foe)drawEnemy(host.querySelector('canvas')!,foe.art??key);
    const bad=problem&&fieldError?host.querySelector('[data-field="'+fieldError+'"]')?.closest('label'):undefined;
    if(bad){
      const line=document.createElement('small');
      line.className='fieldError';line.role='alert';line.textContent=problem;bad.append(line);
      bad.querySelector('input[type=number]')?.setAttribute('aria-invalid','true');
      bad.scrollIntoView({block:'nearest'});
    }else if(problem)host.querySelector(shapeError?'.shapeError':'#sheetError')?.scrollIntoView({block:'nearest'});
    const drops=host.querySelector<HTMLSelectElement>('#drops');
    if(drops){
      drops.value=foe?.drops??'';
      drops.onchange=()=>update({drops:drops.value||undefined});
    }
    const choose=host.querySelector<HTMLSelectElement>('#sheetLevel')!;
    choose.onchange=()=>{s.level=Number(choose.value);change(()=>{});host.querySelector<HTMLSelectElement>('#sheetLevel')!.focus({preventScroll:true});};
    host.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>select(-1);
    host.querySelectorAll<HTMLButtonElement>('[data-where]').forEach(b=>b.onclick=()=>select(Number(b.dataset.where)));
    function update(patch:object){
      try{fieldError=problem='';shapeError='shape' in patch;change(()=>book.editThing(s,patch));}
      catch(err){fieldError=shapeError?'':Object.keys(patch)[0];problem='Refused · '+(err as Error).message.replace(/custom\d+/g,id=>c.items[id]?itemName(id,c):enemyById(id,c)?.name??id);change(()=>{});}
    }
    host.querySelectorAll<HTMLButtonElement>('[data-cell]').forEach(b=>b.onclick=()=>{
      const [x,y]=b.dataset.cell!.split(',').map(Number);
      const shape=item.shape.filter(([a,d])=>a!==x||d!==y);
      if(shape.length===item.shape.length)shape.push([x,y]);
      update({shape});
    });
    host.querySelectorAll<HTMLInputElement|HTMLButtonElement|HTMLSelectElement>('[data-field]').forEach(el=>{
      const f=[...rows,...skill].find(r=>r.key===el.dataset.field)!;
      if(el instanceof HTMLButtonElement)el.onclick=()=>update({[f.key]:typeof f.value==='boolean'?!f.value:Number((Number(f.value)+f.step*Number(el.dataset.step)).toFixed(6))});
      else el.onchange=()=>{
        const value=el instanceof HTMLInputElement?(el.type==='checkbox'?el.checked:el.valueAsNumber):
          f.key==='dropsAnyway'?el.value==='true':el.value;
        update({[f.key]:value,...(f.key==='slot'&&value==='weapon'?{hands:item.hands??1}:{})});
      };
      if(el instanceof HTMLInputElement)el.onkeydown=ev=>{if(ev.key==='Enter')el.blur();};
    });
  }
  return {render,metrics};
}
