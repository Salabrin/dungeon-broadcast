import { placeCard } from './itemCard';
import { exhaustedHelp, exhaustedLabel } from './strings';

export function exhaustionBadge() {
  const badge=document.createElement('span');
  badge.className='exhaustion-badge';badge.hidden=true;badge.tabIndex=0;
  badge.setAttribute('role','img');badge.setAttribute('aria-label',exhaustedHelp);
  badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#31242a" stroke="#e7b988" stroke-width="1.5"/><path d="m14 3-7 10h5l-2 8 8-12h-6z" fill="#f9d17d"/><path d="m4 4 16 16" stroke="#31242a" stroke-width="4"/><path d="m4 4 16 16" stroke="#faab92" stroke-width="2"/></svg>';
  const tip=document.createElement('div');
  tip.className='item-card exhausted-tip';tip.hidden=true;
  tip.setAttribute('role','tooltip');tip.textContent=exhaustedHelp;
  document.body.append(tip);
  const show=()=>{
    const box=badge.getBoundingClientRect();
    placeCard(tip,box.right,box.top);
  };
  badge.title=exhaustedLabel;
  badge.onpointerenter=badge.onfocus=show;
  badge.onpointerleave=badge.onblur=()=>{tip.hidden=true;};
  return {badge,display(spent:boolean){badge.hidden=!spent;if(!spent) tip.hidden=true;}};
}
