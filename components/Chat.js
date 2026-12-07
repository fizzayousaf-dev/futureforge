'use client';
import {useState,useRef,useEffect} from 'react';
import {token} from '@/lib/sb';
export default function Chat({lang}){
 const [open,setOpen]=useState(false),[msgs,setMsgs]=useState([{role:'assistant',content:'Hello! Ask me about activities, routines or planning your child’s week.'}]),[q,setQ]=useState(''),[busy,setBusy]=useState(false),end=useRef();
 useEffect(()=>{end.current?.scrollIntoView()},[msgs]);
 async function send(e){e.preventDefault();const t=q.trim();if(!t||busy)return;setQ('');const next=[...msgs,{role:'user',content:t}];setMsgs(next);setBusy(true);
  try{const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+await token()},body:JSON.stringify({messages:next.slice(1),lang})});const j=await r.json();
   setMsgs(m=>[...m,{role:'assistant',content:j.reply||j.error||'Sorry, something went wrong.'}]);}catch{setMsgs(m=>[...m,{role:'assistant',content:'Sorry, the guide is unavailable.'}])}setBusy(false)}
 return <div className="cw">{open?<div className="panel"><div style={{padding:'14px 18px',borderBottom:'1px solid var(--line)',display:'flex',justifyContent:'space-between'}}><b>FutureForge Guide</b><button className="btn o" onClick={()=>setOpen(false)}>Close</button></div>
  <div className="msgs">{msgs.map((m,i)=><div key={i} className={'m '+(m.role==='user'?'u':'a')}>{m.content}</div>)}{busy&&<div className="m a">…</div>}<div ref={end}/></div>
  <form className="cf" onSubmit={send}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Ask a question…" maxLength={1000}/><button className="btn" disabled={busy}>Send</button></form></div>
  :<button className="tab" onClick={()=>setOpen(true)}>Ask the Guide</button>}</div>}
