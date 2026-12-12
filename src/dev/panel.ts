import {descriptions,kindsGroup,ui as t,type Setting} from './words';
import {apply,original,type Changes} from './tuning';

export function panel(host:HTMLElement,changed:(result:ReturnType<typeof apply>)=>void) {
  host.innerHTML=`<div class="wb-tools"><input type="search" placeholder="${t.search}" aria-label="${t.search}">
    <div id="sets">${t.edit}</div></div><div id="groups"></div>`;
  const search=host.querySelector('input')!,groups=host.querySelector<HTMLElement>('#groups')!;
  const folders=new Map<string,HTMLDetailsElement>();
  let changes:Changes={};
  const rows=descriptions.map(d=>{
    let folder=folders.get(d.group);
    if(!folder) {
      folder=document.createElement('details');folder.open=!folders.size;
      folder.innerHTML='<summary>'+d.group+'<b></b></summary><div></div>';
      folders.set(d.group,folder);groups.append(folder);
    }
    const field=document.createElement('div');
    field.className='setting'+(d.row?' compact':'');field.dataset.id=d.id;
    const label=(d.row?d.row+' · ':'')+d.label;
    const attrs=`min="${d.min}" max="${d.max}" step="${d.step}" aria-label="${label}"`;
    field.title=d.help+' '+d.unit;
    field.innerHTML=`<div>${d.row?'<strong>'+d.row+'</strong> ':''}${d.label}
      <small>${d.row?'':d.help+' '}${d.unit}</small><em></em></div>
      ${d.choices?'<select aria-label="'+label+'">'+d.choices.map(v=>'<option value="'+v+'">'+(v===true?t.yes:v===false?t.no:v)+'</option>').join('')+'</select>':
        '<input type="range" '+attrs+'><input type="number" '+attrs+'>'}
      <button title="${t.resetOne} ${label}">↶</button><span role="alert"></span>`;
    const list=folder.lastElementChild!;
    if(d.row) {
      list.setAttribute('role','table');
      let row=list.lastElementChild;
      if(row?.getAttribute('aria-label')!==d.row) {
        row=document.createElement('div');row.setAttribute('role','row');row.setAttribute('aria-label',d.row);list.append(row);
        if(d.group===kindsGroup) {
          row.className='kindRow';
          row.innerHTML='<strong>'+d.row+'</strong>';
        }
      }
      field.setAttribute('role','cell');row!.append(field);
    } else list.append(field);
    const reset=field.querySelector('button')!,error=field.querySelector('span')!,was=field.querySelector('em')!;
    const controls=field.querySelectorAll<HTMLInputElement|HTMLSelectElement>('input,select');
    const base=original(d.id);
    function refresh(source?:HTMLInputElement|HTMLSelectElement) {
      const dirty=d.id in changes;
      field.classList.toggle('dirty',dirty);
      reset.hidden=!dirty;was.textContent=dirty?' ● '+t.was+' '+base:'';
      error.textContent='';
      for(const input of controls) if(input!==source) input.value=String(changes[d.id]??base);
    }
    function edit(v:Setting,source?:HTMLInputElement|HTMLSelectElement) {
      try {
        const result=apply({...changes,[d.id]:v});
        changes=result.changes;refresh(source);count();changed(result);
      } catch(e) {
        if(source?.type==='range') controls[1].value=String(v);
        error.textContent=(e as Error).message;
        reset.hidden=false;
      }
    }
    reset.onclick=()=>edit(base);
    controls.forEach(input=>{
      input.oninput=()=>edit(d.choices?.find(v=>String(v)===input.value)??(input.value===''?NaN:Number(input.value)),input);
      input.onkeydown=e=>{
        if(e.key==='Escape' && error.textContent) {e.preventDefault();refresh();}
      };
    });
    refresh();
    return {field,refresh,folder,match:(label+' '+d.group+' '+d.help+' '+d.unit).toLowerCase()};
  });
  function count() {
    for(const f of folders.values()) {
      const n=f.querySelectorAll('.dirty').length;
      f.querySelector('b')!.textContent=n?' ● '+n:'';
    }
  }
  const opened=new Set<HTMLDetailsElement>();
  let filtering=false;
  search.oninput=()=>{
    const q=search.value.trim().toLowerCase();
    if(!filtering) {opened.clear();for(const f of folders.values()) if(f.open) opened.add(f);}
    filtering=!!q;
    for(const row of rows) row.field.hidden=!row.match.includes(q);
    for(const f of folders.values()) {
      f.hidden=!f.querySelector('.setting:not([hidden])');f.open=!!q||opened.has(f);
    }
    groups.dataset.empty=groups.querySelector('details:not([hidden])')?'':t.none;
    groups.scrollTop=0;
  };
  return (input:Changes)=>{
    const result=apply(input);changes=result.changes;
    rows.forEach(r=>r.refresh());count();changed(result);
  };
}
