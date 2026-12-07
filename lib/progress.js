export function stats(rm,done){
 if(!rm)return{all:[],n:0,t:0,by:{}};
 const all=rm.content.weeks.flatMap((w,wi)=>w.tasks.map((t,ti)=>({k:wi+'-'+ti,w:wi,a:String(t.area),t:String(t.task),d:!!done[rm.id+'|'+wi+'-'+ti]})));
 const by={};all.forEach(x=>{const b=by[x.a]||(by[x.a]={d:0,t:0});b.t++;if(x.d)b.d++});
 return{all,n:all.filter(x=>x.d).length,t:all.length,by}}
export const badges=(s)=>{const w0=s.all.filter(x=>x.w===0);return[['First step',s.n>=1],['On a roll',s.n>=5],['Week 1 done',w0.length>0&&w0.every(x=>x.d)],['Halfway there',s.t>0&&s.n>=s.t/2],['Roadmap complete',s.t>0&&s.n===s.t]]};
export async function loadAll(sb){
 const {data:k}=await sb.from('children').select('*').order('created_at');
 const {data:r}=await sb.from('roadmaps').select('*').order('created_at',{ascending:false});const maps={};(r||[]).forEach(x=>{if(!maps[x.child_id])maps[x.child_id]=x});
 const {data:p}=await sb.from('progress').select('*');const done={};(p||[]).forEach(x=>{if(x.done)done[x.roadmap_id+'|'+x.task_key]=1});
 return{kids:k||[],maps,done}}
