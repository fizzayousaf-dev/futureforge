'use client';
import {useState} from 'react';
import {sb} from '@/lib/sb';
export default function Login(){
 const [mode,setMode]=useState('in'),[email,setEmail]=useState(''),[pw,setPw]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 async function go(e){e.preventDefault();setBusy(true);setMsg('');
  const {data,error}=mode==='in'?await sb().auth.signInWithPassword({email,password:pw}):await sb().auth.signUp({email,password:pw});
  setBusy(false);if(error)return setMsg(error.message);
  if(data.session){const n=new URLSearchParams(location.search).get('next');location.href=n&&n.startsWith('/')&&!n.startsWith('//')?n:'/dashboard'}else setMsg('Check your email to confirm your account, then sign in.')}
 return <div className="wrap" style={{maxWidth:460,paddingTop:90}}><a href="/">← FutureForge</a><h1 style={{fontSize:'2.4rem',margin:'18px 0'}}>{mode==='in'?'Welcome back':'Create parent account'}</h1>
  <form className="card" onSubmit={go}><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>
  <label>Password (8+ characters)</label><input type="password" required minLength={8} value={pw} onChange={e=>setPw(e.target.value)} autoComplete={mode==='in'?'current-password':'new-password'}/>
  {msg&&<p className="err" role="alert">{msg}</p>}<button className="btn" disabled={busy}>{mode==='in'?'Sign in':'Sign up'}</button>
  <p className="mut">{mode==='in'?'New here? ':'Already have an account? '}<a href="#" onClick={e=>{e.preventDefault();setMode(mode==='in'?'up':'in')}}>{mode==='in'?'Create an account':'Sign in'}</a></p></form></div>}
