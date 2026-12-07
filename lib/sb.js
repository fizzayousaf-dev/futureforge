import {createClient} from '@supabase/supabase-js';
let c;
export const sb=()=>c||(c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
export const token=async()=>(await sb().auth.getSession()).data.session?.access_token;
export const LANGS=['English','Urdu','Hindi','Arabic','Bengali','Spanish','French','German','Portuguese','Russian','Turkish','Chinese','Indonesian','Persian','Punjabi'];
export const RTL=['Urdu','Arabic','Persian','Punjabi'];
export const LC={en:'English',ur:'Urdu',hi:'Hindi',ar:'Arabic',bn:'Bengali',es:'Spanish',fr:'French',de:'German',pt:'Portuguese',ru:'Russian',tr:'Turkish',zh:'Chinese',id:'Indonesian',fa:'Persian',pa:'Punjabi'};
export const curLang=()=>{try{return LC[localStorage.getItem('ff-lang')]||'English'}catch{return 'English'}};
export async function api(p,b){const r=await fetch(p,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+await token()},body:JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Something went wrong');return j}
