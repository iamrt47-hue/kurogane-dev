import {systems} from './registry.js';
export function parse(raw) {
  const v=raw.trim().toLowerCase();
  if(!v)return {kind:'empty'};
  if(v.length>120)return {kind:'unknown'};
  if(['ls','systems','help','status','archive','clear'].includes(v))return {kind:v};
  if(v==='ls facilities')return {kind:'facilities'};
  if(v==='status all')return {kind:'status'};
  if(v==='ls divisions')return {kind:'divisions'};
  const [cmd,arg,...rest]=v.split(/\s+/);
  if(cmd==='search' && arg)return {kind:'search',arg:[arg,...rest].join(' ')};
  if(rest.length)return {kind:'unknown'};
  if(['open','status','launch'].includes(cmd)) {
    const system=systems.find(s=>s.id===arg||s.aliases.includes(arg));
    if(system)return {kind:{open:'profile',status:'systemStatus',launch:'launch'}[cmd],system};
  }
  if(cmd==='lang'&&['dual','ja','en'].includes(arg))return {kind:'lang',arg};
  if(cmd==='visual'&&['emblem','sphere'].includes(arg))return {kind:'visual',arg};
  return {kind:'unknown'};
}
