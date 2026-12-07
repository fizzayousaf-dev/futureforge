'use client';
import {useState,useEffect,useCallback} from 'react';
import {sb} from '@/lib/sb';
import {stats,badges,loadAll} from '@/lib/progress';
import Chat from '@/components/Chat';
export default function Child(){
 const [ok,setOk]=useState(false),[d,setD]=useState({kids:[],maps:{},done:{}}),[sel,setSel]=useState(null);
 const load=useCallback(async()=>setD(await loadAll(sb())),[]);
 useEffect(()=>{sb().auth.getSession().then(({data})=>{if(!data.session)location.href='/login';else{setOk(true);load()}})},[load]);
 async function tick(rid,key,v){setD(x=>{const n={...x.done};v?n[rid+'|'+key]=1:delete n[rid+'|'+key];return{...x,done:n}});await sb().from('progress').upsert({roadmap_id:rid,task_key:key,done:v})}
 if(!ok)return <div className="wrap">Loading…</div>;
 const k=d.kids.find(c=>c.id===sel)||d.kids[0];
 return <div className="wrap"><div className="top"><a href="/dashboard">← Parent view</a></div>
  {!k?<p className="mut">Add a child in the parent dashboard first.</p>:(()=>{const m=d.maps[k.id],s=stats(m,d.done),next=s.all.filter(x=>!x.d).slice(0,3);
   return <>
    <div className="chips">{d.kids.map(c=><button key={c.id} className={c.id===k.id?'on':''} onClick={()=>setSel(c.id)}>{c.name}</button>)}</div>
    <h1 style={{fontSize:'clamp(2rem,6vw,3.2rem)'}}>Hi {k.name}! <em style={{color:'var(--am)'}}>Ready?</em></h1>
    <p className="mut">{s.n} of {s.t} missions done</p><div className="bar"><i style={{width:(s.t?s.n/s.t*100:0)+'%'}}/></div>
    <div className="badges">{badges(s).map(([n,on])=><span key={n} className={'bd'+(on?' on':'')}>{on?'★ ':'🔒 '}{n}</span>)}</div>
    {k.age<8&&<p className="mut">Parent-led missions: do these together with your child.</p>}<h2>Today’s missions</h2>
    {next.length?<div className="mis">{next.map(x=><label key={x.k}><small>{x.a}</small><span>{x.t}</span><br/><input type="checkbox" style={{width:'auto',margin:'10px 6px 0 0'}} checked={x.d} onChange={e=>tick(m.id,x.k,e.target.checked)}/><span className="mut">Mark as done</span></label>)}</div>
     :<p>{s.t?'All missions complete. Amazing work!':'No roadmap yet. Ask your parent to generate one.'}</p>}</>})()}
  <Chat lang="English"/></div>}
