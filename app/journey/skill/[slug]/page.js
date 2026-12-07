'use client';
import {useState,useEffect} from 'react';
import {useParams} from 'next/navigation';
import {sb,api,curLang} from '@/lib/sb';
import {SK} from '@/lib/skills';
import Chat from '@/components/Chat';
const LV=['Can do alone','Adult in the room','Do it with a parent'];
async function shrink(f){const b=await createImageBitmap(f),k=Math.min(1,1024/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.82);return{url:u,b64:u.split(',')[1]}}
function Mission({m,i,child,skill}){
 const [open,setOpen]=useState(i===0),[ck,setCk]=useState({}),[vid,setVid]=useState(null),[ph,setPh]=useState(null),[res,setRes]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 const all=m.checklist.every((_,j)=>ck[j]);
 async function rate(){setBusy(true);setErr('');try{setRes(await api('/api/photo',{childId:child.id,skill,mission:m.title,image:ph.b64,lang:curLang()}))}catch(e){setErr(e.message)}setBusy(false)}
 const say=t=>{try{const u=new SpeechSynthesisUtterance(t);speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}};
 return <div className="card"><button className="btn o" onClick={()=>setOpen(!open)} style={{float:'right'}}>{open?'Hide':'Open'}</button>
  <span className={'lvl l'+m.level}>{LV[m.level]||LV[1]}</span> <span className="mut">· about {m.minutes} min</span><h2 style={{marginTop:8}}>{m.title}</h2>
  {m.motivation?.map((t,j)=><p key={j} className="note" style={{margin:'4px 0'}}>{t}</p>)}
  {open&&<>
   <h3 style={{marginTop:18}}>1. Watch</h3>
   {m.videos?.length?<><div className="vids">{m.videos.map(v=><button key={v.id} className="vid" onClick={()=>setVid(v.id)}><img alt="" src={'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg'}/><span><b>Watch now</b><br/>{v.title}</span></button>)}</div>
    {vid&&<iframe className="frame" src={'https://www.youtube-nocookie.com/embed/'+vid} title="Video" allow="encrypted-media; picture-in-picture" allowFullScreen/>}</>
   :<a className="btn" target="_blank" rel="noopener noreferrer" href={'https://www.youtube.com/results?search_query='+encodeURIComponent(m.videoQuery||m.title)}>Find videos on YouTube</a>}
   <p className="mut" style={{fontSize:'.8rem'}}>Videos come from YouTube. A parent should watch first.</p>
   <h3 style={{marginTop:18}}>2. Get ready</h3><ul className="l">{m.materials.map((x,j)=><li key={j}>{x}</li>)}</ul>
   <h3>3. Steps</h3><ol>{m.steps.map((x,j)=><li key={j}>{x}</li>)}</ol>
   <div className="two"><div><h3 style={{color:'#8FD19E'}}>Do</h3><ul className="l">{m.dos.map((x,j)=><li key={j}>{x}</li>)}</ul></div><div><h3 style={{color:'#ff8a7a'}}>Do not</h3><ul className="l">{m.donts.map((x,j)=><li key={j}>{x}</li>)}</ul></div></div>
   <h3>4. Checklist</h3>{m.checklist.map((x,j)=><label key={j} className="task"><input type="checkbox" checked={!!ck[j]} onChange={e=>setCk({...ck,[j]:e.target.checked})}/><span>{x}</span></label>)}
   <h3 style={{marginTop:18}}>5. Show what you made</h3><p className="mut" style={{fontSize:'.85rem'}}>Photo of your work only. No faces, please. The photo is checked by AI and is not stored.</p>
   <input type="file" accept="image/*" capture="environment" onChange={async e=>{const f=e.target.files[0];if(f){try{setPh(await shrink(f));setRes(null)}catch{setErr('Could not read that photo.')}}}}/>
   {ph&&<img className="pre" alt="Your photo" src={ph.url}/>}
   <button className="btn" disabled={!all||!ph||busy} onClick={rate}>{busy?'Looking at your work…':'Rate my work'}</button>{!all&&<span className="mut"> Finish the checklist first.</span>}
   {err&&<p className="err" role="alert">{err}</p>}
   {res&&<div className="fbk"><div style={{color:'var(--am)',fontSize:'1.3rem'}}>{'★'.repeat(res.rating)+'☆'.repeat(5-res.rating)} <span className="mut" style={{fontSize:'.9rem'}}>{res.rating} / 5</span></div><p><b>{res.cheer}</b></p><p>I can see: {res.looks}</p><p>Good: {res.good}</p><p>Try next time: {res.tip}</p>{res.safety&&<p>Safety: {res.safety}</p>}<p>Next challenge: {res.next}</p><button className="btn o" onClick={()=>say([res.cheer,res.good,res.tip,res.next].join('. '))}>Read aloud</button></div>}
  </>}</div>}
export default function Skill(){
 const {slug}=useParams(),S=SK.find(x=>x.slug===slug),[ok,setOk]=useState(false),[child,setChild]=useState(null),[c,setC]=useState(null),[err,setErr]=useState(''),[tries,setTries]=useState([]);
 useEffect(()=>{(async()=>{const {data:s}=await sb().auth.getSession();if(!s.session){location.href='/login?next='+encodeURIComponent(location.pathname+location.search);return}
  const id=new URLSearchParams(location.search).get('child');const {data:k}=await sb().from('children').select('*').order('created_at');const ch=(k||[]).find(x=>x.id===id)||(k||[])[0];
  if(!ch||!S){setErr('Child or skill not found.');setOk(true);return}setChild(ch);setOk(true);
  const {data:a}=await sb().from('attempts').select('*').eq('child_id',ch.id).eq('skill',slug).order('created_at',{ascending:false}).limit(8);setTries(a||[]);
  try{setC(await api('/api/skill',{skill:slug,age:ch.age,lang:curLang()}))}catch(e){setErr(e.message)}})()},[slug,S]);
 if(!ok)return <div className="wrap">Loading…</div>;
 return <><video className="bgv" autoPlay muted loop playsInline src="/landing/videos/sunrise.mp4"/><div className="veil"/>
  <div className="wrap"><div className="top"><a href="/journey">← My journey</a></div>
  <h1 className="hero">{S?.name} <em>missions</em></h1>{child&&<p className="mut">For {child.name}, age {child.age}.{child.age<8?' Parent-led: do every mission together.':''}</p>}
  {err&&<p className="err" role="alert">{err}</p>}{!c&&!err&&<p className="mut">Your coach is preparing missions for this age… this can take up to a minute the first time.</p>}
  {c?.missions.map((m,i)=><Mission key={i} m={m} i={i} child={child} skill={slug}/>)}
  {tries.length>0&&<div className="card"><h3>Recent tries</h3>{tries.map(t=><p key={t.id} className="mut" style={{margin:'4px 0'}}>{'★'.repeat(t.rating)} {t.mission}</p>)}</div>}
  <Chat lang={curLang()}/></div></>}
