import { RULES } from '../sim/rules';
export const stepX=(step:number)=>27+step*(203-27)/RULES.steps;
export const stepAt=(x:number)=>Math.min(RULES.steps,Math.max(0,Math.round((x-stepX(0))/(stepX(1)-stepX(0)))));
