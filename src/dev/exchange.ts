import {label} from './controls';
import {wireId,editorId} from './mix';
import {apply,accepts,byId,type Changes} from './tuning';
import {sets as t} from './words';

export interface Preset {name:string; changes:Changes}
export function encode(set:Preset,stamp:string) {
  return [t.format+' · '+stamp,JSON.stringify(set.name),
    ...Object.entries(apply(set.changes).changes).map(([k,v])=>wireId(k)+' = '+JSON.stringify(v)+'  # '+label(byId.get(k)!))].join('\n');
}
export function decode(raw:string):Preset {
  const [stamp,title,...lines]=raw.trim().split(/\r?\n/),errors:string[]=[],changes:Changes={};
  const bad=(i:number,line:string)=>errors.push(t.line+' '+i+' · '+line);
  if(!stamp.startsWith(t.format+' · ')) bad(1,stamp);
  let name='';
  try {name=JSON.parse(title);} catch { /* reported below */ }
  if(typeof name!=='string'||!name.trim()) bad(2,title??'');
  lines.forEach((line,i)=>{
    const eq=line.indexOf('='),id=editorId(line.slice(0,eq).trim());
    if(eq<1||id in changes) return bad(i+3,line);
    try {
      const v=JSON.parse(line.slice(eq+1).split(/\s+#/)[0]);
      if(!accepts(id,v)) return bad(i+3,line);
      changes[id]=v;
    } catch {bad(i+3,line);}
  });
  if(errors.length) throw Error(errors.join('\n'));
  try {return {name,changes:apply(changes).changes};}
  catch(e) {throw Error((e as Error).message+'\n'+lines.map((l,i)=>t.line+' '+(i+3)+' · '+l).join('\n'));}
}
