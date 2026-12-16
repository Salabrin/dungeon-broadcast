import {selectedTable} from './tables';
import {get,esc} from './frame';
import type {Library} from './sets';
import type {Sheet} from './navigation';
import {ref} from './libraryContent';
import {nearIds,original} from './tuning';
import {itemName} from '../ui/strings';
import {pieceIcon,addMenu} from './addMenu';
import type {Metrics} from './census';

export function budgetPanel(book:Library,change:(fn:()=>void)=>void,open:(s:Sheet)=>void){
  const host=get('budgetLinks');
  const val=(id:string)=>book.current().draft[id]??original(id);
  function render(){
    const c=book.live,near=nearIds(val('budget.near'));
    host.replaceChildren();
    for(const [id,category,tables,label] of [
      ['budget.lootTable',6,c.lootTables,'Loot table'],['budget.enemyTable',7,c.enemyTables,'Enemy table']
    ] as const){
      const row=document.createElement('div');row.className='wb-row';
      row.innerHTML=`<label>${label} <select aria-label="${label}">${tables.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('')}</select></label><button>Open</button>`;
      const sel=row.querySelector('select')!;sel.value=selectedTable(c,book.current().draft,category).id;
      sel.onchange=()=>change(()=>book.edit(id,sel.value));
      row.querySelector('button')!.onclick=()=>open(ref(category,sel.value));
      host.append(row);
    }
    host.insertAdjacentHTML('beforeend','<h3>Always near the start</h3>');
    const set=(ids:string[])=>change(()=>book.edit('budget.near',ids.join(',')));
    for(const id of near){
      const row=document.createElement('div');row.className='wb-row';
      row.innerHTML=pieceIcon(id,c)+'<span>'+esc(itemName(id,c))+'</span><button aria-label="Remove '+esc(itemName(id,c))+'">×</button>';
      row.querySelector('button')!.onclick=()=>set(near.filter(k=>k!==id));
      host.append(row);
    }
    const add=document.createElement('button');add.textContent='+ Add equipment…';
    add.onclick=()=>addMenu(c,false,near,ids=>set([...near,...ids]));host.append(add);
  }
  function metrics(m?:Metrics){
    const b=m?.budget;
    const boxes=b?.containers;
    get('boxTotal').textContent=boxes?boxes.mean+' containers / floor · '+boxes.lo+'–'+boxes.hi+' · 200 floors':'Counting…';
    for(const name of ['groups','finds','supplies','hiddenFinds','hiddenSupplies','hiddenDraughts','sparePickaxe','carried','repeatDivisor']){
      const row=document.querySelector<HTMLElement>('[data-id="budget.'+name+(name==='carried'||name==='repeatDivisor'||name==='sparePickaxe'?'':'.0')+'"]')!.closest('.setting')!;
      const range=b?.ranges[name]??b?.hiddenRanges[name],div=Number(val('budget.repeatDivisor'));
      const odds=div===1?'just as likely':div===2?'half as likely':div===4?'a quarter as likely':'1/'+div+' as likely';
      row.querySelector('output')!.textContent=!b?'Counting 200 floors…':range?
        (range.note?'Note · ':'')+range.mean+' placed / '+range.asked+' asked · '+range.lo+'–'+range.hi+' · '+range.short+'/200 short'+(range.cause?' · '+range.cause:''):
        name==='carried'?b.carried+' carried · '+b.lying+' lying · '+b.sealed+' sealed · '+b.near+' near':
        odds+' · '+b.copies+' copies · '+b.different+' different per floor';
    }
  }
  return {render,metrics};
}
