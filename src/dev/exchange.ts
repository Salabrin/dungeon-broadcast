import {gone,splitOld} from './oldBudgets';
import {label} from './controls';
import {wireId,editorId} from './mix';
import {contentLines,importCatalog} from './catalogText';
import type {Catalog} from '../sim/catalog';
import {enemyKey} from './enemyWeights';
import {apply,accepts,description,type Changes} from './tuning';
import {sets as t} from './words';

export interface Preset {name:string; changes:Changes}
export function encode(set:Preset,stamp:string,c?:Catalog) {
  return [t.format+' · '+stamp+(c?' · catalog v4':''),JSON.stringify(set.name),
    ...(c?contentLines(c):[]),
    ...Object.entries(apply(set.changes,c).changes).map(([k,v])=>
      (enemyKey(k)?k:wireId(k))+' = '+JSON.stringify(v)+'  # '+label(description(k,c)!))].join('\n');
}
export type Imported=Preset & {catalog?:Catalog;legacyCatalog?:boolean;stale?:string[];oldWeights?:boolean};
export function decode(raw:string):Imported {
  const [stamp,title,...lines]=raw.trim().split(/\r?\n/),errors:string[]=[],changes:Changes={};
  const bad=(i:number,line:string)=>errors.push(t.line+' '+i+' · '+line);
  if(!stamp.startsWith(t.format+' · ')) bad(1,stamp);
  const version=/ · catalog v(\S+)$/.exec(stamp)?.[1];
  if(version&&version!=='1'&&version!=='2'&&version!=='3'&&version!=='4')throw Error('Unknown catalog version '+version);
  const content=new Map<string,unknown>();
  let name='';
  try {name=JSON.parse(title);} catch { /* reported below */ }
  if(typeof name!=='string'||!name.trim()) bad(2,title??'');
  lines.forEach((line,i)=>{
    const eq=line.indexOf('='),id=editorId(line.slice(0,eq).trim());
    if(eq<1||id in changes) return bad(i+3,line);
    try {
      if(id.startsWith('catalog.')){
        if(!version||content.has(id))return bad(i+3,line);
        content.set(id,JSON.parse(line.slice(eq+1)));return;
      }
      const v=JSON.parse(line.slice(eq+1).split(/\s+#/)[0]);
      if(!gone(id)&&!enemyKey(id)&&!/^mix\.room\d+\./.test(id)&&!accepts(id,v)) return bad(i+3,line);
      changes[id]=v;
    } catch {bad(i+3,line);}
  });
  if(errors.length) throw Error(errors.join('\n'));
  try {
    const catalog=version?importCatalog(content,version):undefined;
    const stale=new Set<string>(),clean=splitOld(changes,stale);
    return {name,changes:apply(clean,catalog).changes,...(stale.size?{stale:[...stale]}:{}),
      ...(version!=='3'&&version!=='4'&&Object.keys(clean).some(enemyKey)?{oldWeights:true}:{}),...(catalog?{catalog}:{}),...(version==='1'?{legacyCatalog:true}:{})};
  }
  catch(e) {throw Error((e as Error).message+'\n'+lines.map((l,i)=>t.line+' '+(i+3)+' · '+l).join('\n'));}
}
