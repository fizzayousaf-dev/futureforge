'use client';
import {useState,useEffect,useCallback} from 'react';
import {sb,api,curLang} from '@/lib/sb';
import {SK} from '@/lib/skills';
import {loadAll} from '@/lib/progress';
import Chat from '@/components/Chat';
export default function J(){
 const [ok,setOk]=useState(false),[d,setD]=useState({kids:[],maps:{}}),[sel,setSel]=useState(null),[pend,setPend]=useState(null),[cons,setCons]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[att,setAtt]=useState({});
 const load=useCallback(async()=>{setD(await loadAll(sb()));const {data}=await sb().from('attempts').select('child_id,skill,rating');const a={};(data||[]).forEach(r=>{const k=r.child_id+'|'+r.skill;(a[k]=a[k]||[]).push(r.rating)});setAtt(a)},[]);
 useEffect(()=>{sb().auth.getSession().then(({data})=>{
  if(!data.session){location.href='/login?next='+encodeURIComponent('/journey'+location.search);return}
  const q=new URLSearchParams(location.search);
  if(q.get('name'))setPend({name:q.get('name').slice(0,40),age:Math.min(18,Math.max(1,+q.get('age')||8)),ints:(q.get('ints')||'').split(',').filter(Boolean).slice(0,3)});
  setOk(true);load()})},[load]);
 async function gen(id){setBusy(true);setMsg('');try{await api('/api/roadmap',{childId:id,lang:curLang()})}catch(e){setMsg(e.message)}setBusy(false);load()}
 async function create(){if(!cons)return setMsg('Parent or guardian consent is required.');setBusy(true);setMsg('');
  const {data,error}=await sb().from('children').insert({name:pend.name,age:pend.age,interests:pend.ints,consent:true}).select().single();
  if(error){setBusy(false);return setMsg(error.message)}
  history.replaceState(null,'','/journey');setPend(null);setSel(data.id);await load();await gen(data.id)}
 if(!ok)return <div className="wrap">Loading…</div>;
 const k=d.kids.find(c=>c.id===sel)||d.kids[d.kids.length-1],m=k&&d.maps[k.id],sk=m?.content.skills||[];
 return <><video className="bgv" autoPlay muted loop playsInline src="/landing/videos/sunrise.mp4"/><div className="veil"/>
  <div className="wrap"><div className="top"><a href="/">FutureForge</a><div style={{display:'flex',gap:10}}><a className="btn o" href="/dashboard" style={{textDecoration:'none'}}>Parent dashboard</a></div></div>
  {msg&&<p className="err" role="alert">{msg}</p>}
  {pend&&<div className="card"><h2>Create {pend.name}’s profile</h2><p className="mut">Age {pend.age}{pend.ints.length?' · Interests: '+pend.ints.join(', '):''}</p>
   <label className="task"><input type="checkbox" checked={cons} onChange={e=>setCons(e.target.checked)}/><span>I am this child’s parent or guardian and I agree to create their profile.</span></label><button className="btn" disabled={busy} onClick={create}>{busy?'Building their journey…':'Create profile and start'}</button></div>}
  {!k&&!pend&&<p className="mut">No child yet. Go back to the letter on the home page, or add a child in the parent dashboard.</p>}
  {k&&<>
   <div className="chips">{d.kids.map(c=><button key={c.id} className={c.id===k.id?'on':''} onClick={()=>setSel(c.id)}>{c.name}</button>)}</div>
   <h1 className="hero">{k.name}’s <em>journey</em></h1><p className="mut">Age {k.age} · Tracks: {k.interests.join(', ')||'none yet'} · <span className="id">FF-{k.code}</span></p>
   {!m?<div className="card"><p>No roadmap yet.</p><button className="btn" disabled={busy} onClick={()=>gen(k.id)}>{busy?'Building…':'Build my AI roadmap'}</button></div>
   :<><div className="card"><h2>Your roadmap</h2><p>{m.content.summary}</p><p className="mut note">{m.content.watch}</p><button className="btn o" disabled={busy} onClick={()=>gen(k.id)}>{busy?'Building…':'Rebuild roadmap'}</button></div>
    <h2 style={{marginTop:28}}>Skills to master</h2>
    <div className="grid">{SK.map((s,i)=>{const r=att[k.id+'|'+s.slug]||[],avg=r.length?(r.reduce((a,b)=>a+b,0)/r.length).toFixed(1):null,g=sk[i];
     return <a key={s.slug} className="sc" href={'/journey/skill/'+s.slug+'?child='+k.id}><small>0{i+1}</small><h3>{s.name}</h3><p>{g?.goal||s.blurb}</p>{g?.steps&&<ul className="l mut" style={{margin:'8px 0 0',fontSize:'.85rem'}}>{g.steps.slice(0,3).map((x,j)=><li key={j}>{x}</li>)}</ul>}<p style={{marginTop:10,color:'var(--am)'}}>{avg?'Average rating '+avg+' / 5 · '+r.length+' tries':'Open skill →'}</p></a>})}</div></>}
  </>}
  <Chat lang={curLang()}/></div></>}
