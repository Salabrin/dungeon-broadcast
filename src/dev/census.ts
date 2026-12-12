import {defaults,type FloorData} from '../sim/floorData';
import {generate} from '../sim/floorgen';
import {measure} from './measure';
import {measures as t,ui} from './words';

type Figures=ReturnType<typeof measure>;
type Value=string|number;
function line(label:string,a:Value,b:Value,bar=false) {
  const diff=Number((parseFloat(String(b))-parseFloat(String(a))).toFixed(2));
  const delta=Number.isNaN(diff)?a===b?'–':'≠':(diff>0?'+':'')+diff+(String(b).endsWith('%')?'%':'');
  return `<div class="metric"><span>${label}${bar?`<i style="--now:${b};--base:${a}"></i>`:''}</span>
    <span>${a}</span><span>${b}</span><span class="${diff?'diff':''}">${delta}</span></div>`;
}
function comparison(base:Figures,current:Figures,stat:number) {
  let html='<h3>'+t.overview+'</h3>';
  Object.keys(base.summary).forEach((k,i)=>html+=line(t.summary[i],base.summary[k],current.summary[k]));
  for(const k of Object.keys({...base.reasons,...current.reasons})) html+=line(k,base.reasons[k]??0,current.reasons[k]??0);
  const kinds=base.sections[2];
  html+='<h3>'+t.kinds+'</h3><small>'+t.bars+'</small>';
  for(const [k,row] of Object.entries(kinds.rows)) html+=line(k,row[0],current.sections[2].rows[k][0],true);
  base.sections.forEach(({title,rows},i)=>{
    html+='<h3>'+title+' · '+t.stats[stat]+'</h3>';
    const other=current.sections[i].rows;
    for(const name of Object.keys({...rows,...other})) html+=line(name,rows[name]?.[stat]??0,other[name]?.[stat]??0);
  });
  html+='<h3>'+t.first+'</h3>';
  current.first.forEach((row,i)=>{
    html+='<details><summary>#'+(i+1)+' · '+row[0]+'</summary>';
    row.forEach((v,j)=>html+=line(t.sample[j],base.first[i][j],v));
    html+='</details>';
  });
  return html;
}

export function census(tabs:HTMLElement,tune:HTMLElement,host:HTMLElement) {
  tabs.innerHTML=`<button>${ui.tune}</button><button>${t.title} <output></output></button>`;
  const buttons=tabs.querySelectorAll('button'),status=tabs.querySelector('output')!;
  function toggle(show:boolean) {
    tune.hidden=show;host.hidden=!show;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(show))));
  }
  buttons[0].onclick=()=>toggle(false);buttons[1].onclick=()=>toggle(true);toggle(false);
  host.innerHTML=`<div><select>${t.stats.map(l=>'<option>'+l+'</option>').join('')}</select>
    <div class="metric"><span></span><span>${t.defaults}</span><span>${t.current}</span><span>${t.delta}</span></div></div><div></div>`;
  const select=host.querySelector('select')!,body=host.lastElementChild!;
  select.selectedIndex=1;
  let baseline:Figures|undefined,current:Figures|undefined,timer=0;
  const render=()=>{if(baseline && current) body.innerHTML=comparison(baseline,current,select.selectedIndex);};
  select.onchange=render;
  return (data:FloorData)=>{
    clearTimeout(timer);
    current=undefined;body.replaceChildren();
    function count(config:FloorData,done:(result:Figures)=>void) {
      const floors:ReturnType<typeof generate>[]=[];
      const batch=()=>{
        const until=performance.now()+8;
        do {floors.push(generate({s:floors.length+1},config));} while(floors.length<200 && performance.now()<until);
        status.textContent=floors.length+'/200';
        if(floors.length<200) timer=window.setTimeout(batch,0);
        else done(measure(floors));
      };
      status.textContent='0/200';
      timer=window.setTimeout(batch,80);
    }
    function compare() {
      if(data===defaults) {current=baseline;status.textContent='200/200';render();}
      else count(data,r=>{current=r;render();});
    }
    if(!baseline) count(defaults,r=>{baseline=r;compare();});else compare();
  };
}
