import {createClient} from '@supabase/supabase-js';
export async function authed(req){
 const t=(req.headers.get('authorization')||'').replace('Bearer ','');if(!t)return null;
 const s=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{global:{headers:{Authorization:'Bearer '+t}}});
 const {data}=await s.auth.getUser(t);return data?.user?{s,user:data.user}:null;}
