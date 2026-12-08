import { edgeBetween, obstacleAt, solidWall, RULES, type EdgeOrder, type ObstacleKind, type GameState, type Room } from '../sim';
import { ROOM, ui, walls } from './strings';
import { edgeOptions } from './edgeControls';

type Point = {x:number; y:number};
export function createMapEdges(select:(id:number)=>void, issue:(order:EdgeOrder)=>void, center:(a:number,b:number)=>void) {
  const map = document.getElementById('map')!;
  const layer = document.createElement('div');
  layer.className = 'edge-layer';
  const hint = document.createElement('div');
  hint.className = 'edge-hint'; hint.hidden = true;
  map.append(layer,hint);
  const warnings = document.getElementById('breaches')!;
  const nodes = new Map<string,HTMLButtonElement>();
  let hover = '', warningKey = '', s:GameState;
  function make(key:string,a:number,b:number) {
    const node=document.createElement('button');
    node.className='edge-mark'; node.dataset.edge=key;
    node.innerHTML='<i></i><span class="edge-life"><b></b></span>';
    node.onpointerenter=node.onfocus=()=>{hover=key;};
    node.onpointerleave=node.onblur=()=>{if(hover===key) hover='';};
    node.onclick=()=>{
      hover=key;
      const from=s.hero.at;
      if (from!==a && from!==b) return;
      select(from);
      const to=from===a?b:a;
      const options=edgeOptions(s,from,to);
      if ((solidWall(s,from,to) || obstacleAt(s,from,to)==='cracked') && options.length===1 && !options[0]!.why) issue(options[0]!.order);
    };
    layer.append(node); nodes.set(key,node);
    return node;
  }
  warnings.onclick=event=>{
    const button=(event.target as HTMLElement).closest('button');
    if (!button) return;
    const pack=document.querySelector<HTMLDialogElement>('#inventory')!;
    if (pack.open) pack.close();
    center(Number(button.dataset.a),Number(button.dataset.b));
    map.scrollIntoView({block:'nearest'});
  };
  function update(state:GameState,project:(a:Room,b:Room)=>Point) {
    s=state;
    const active=new Set<string>();
    const attacks:string[]=[];
    let detail='';
    function mark(a:number,b:number,kind:ObstacleKind|'barricade') {
      const key=[Math.min(a,b),Math.max(a,b)].join('-');
      active.add(key);
      const node=nodes.get(key) ?? make(key,a,b);
      const near=s.rooms[a]!, far=s.rooms[b]!, p=project(near,far);
      node.style.left=p.x+'px'; node.style.top=p.y+'px';
      const attack=edgeBetween(s,a,b)?.barricade?.attack;
      node.dataset.kind=kind;
      node.dataset.axis=near.row===far.row?'door':'ladder';
      node.classList.toggle('attacked',!!attack);
      if (attack) {
        node.style.setProperty('--life',String(attack.remaining/RULES.breachTime));
        const name=ROOM[s.rooms[attack.from]!.name] ?? ui.room;
        attacks.push(`<button data-a="${a}" data-b="${b}"><strong>${walls.attack(name)}</strong><span>${walls.remaining(attack.remaining)} · ${walls.locate} ↗</span></button>`);
      }
      const from = b===s.hero.at ? b : a, to = from===a ? b : a;
      const options=edgeOptions(s,from,to);
      const task=s.act.type==='work' ? s.act : s.act.type==='fight' ? s.act.removal : undefined;
      const work=task?.order.from===from && task.order.to===to ? task : null;
      node.classList.toggle('working',!!work && !attack);
      if (work && !attack) node.style.setProperty('--life',String(work.t/work.duration));
      node.classList.toggle('unavailable',(kind==='wall' || kind==='cracked') && !!options[0]?.why);
      const title=walls.kindName(kind)+' · '+walls.kind[near.row===far.row?'door':'ladder'];
      node.setAttribute('aria-label',title);
      if (hover===key || work && !hover) {
        const costs=options.map(o=>o.label+(o.why==='noPickaxe' ? ' ('+o.refusal+')' : '')).join('  /  ');
        detail=work ? walls.working(work.order.method,kind==='wall' || kind==='cracked')+' · '+walls.remaining(work.duration-work.t) :
          title+' — '+costs+(from!==s.hero.at ? ' · '+walls.approach : kind==='rubble' ? ' · '+walls.choose : '');
      }
    }
    for (const e of s.edges) {
      if (s.rooms[e.a]!.knowledge==='unknown' && s.rooms[e.b]!.knowledge==='unknown') continue;
      if (e.kind==='wall' && (s.rooms[e.a]!.wallKnown || s.rooms[e.b]!.wallKnown)) mark(e.a,e.b,'cracked');
      else if (e.obstacle || e.barricade) mark(e.a,e.b,e.obstacle ?? 'barricade');
    }
    for (const r of s.rooms) if (obstacleAt(s,s.hero.at,r.id)==='wall') mark(s.hero.at,r.id,'wall');
    for (const [key,node] of nodes) if (!active.has(key)) {
      node.remove(); nodes.delete(key);
      if (hover===key) hover='';
    }
    hint.hidden=!detail;
    if(hint.textContent!==detail) hint.textContent=detail;
    const html=attacks.join('');
    const pack=document.querySelector<HTMLDialogElement>('#inventory')!;
    const parent=pack.open?pack:document.querySelector('.app')!;
    if(warnings.parentElement!==parent) parent.prepend(warnings);
    if (html!==warningKey) {warnings.innerHTML=html;warningKey=html;}
    warnings.hidden=!html;
  }
  return {update};
}
