import {NextResponse} from 'next/server';
import {authed} from '@/lib/auth';
import {ai} from '@/lib/ai';
import {LANGS} from '@/lib/sb';
const SYS=(L)=>`You are the FutureForge Guide, a warm, concise assistant for parents using FutureForge, an AI-guided homeschooling platform with an age-by-age roadmap (ages 1 to 17), six core skills (cooking, gardening, world affairs, politics, communication, independent living) and interest tracks (mechanical, technology, research, agriculture, creative, entrepreneurship). Answer questions about homeschooling, activities and child development in under 120 words. Reply in the language the parent writes in (default ${L}). Suggest age-appropriate, safe, mostly offline activities. For legal requirements, medical or mental-health concerns, say you are not a substitute for a professional or the local education authority. Stay neutral on political topics.`;
export async function POST(req){
 const a=await authed(req);if(!a)return NextResponse.json({error:'Sign in required'},{status:401});
 const {messages,lang}=await req.json();const L=LANGS.includes(lang)?lang:'English';
 const m=(Array.isArray(messages)?messages:[]).slice(-10).map(x=>({role:x.role==='assistant'?'assistant':'user',content:String(x.content||'').slice(0,1000)}));
 if(!m.length||m[m.length-1].role!=='user')return NextResponse.json({error:'Bad request'},{status:400});
 try{return NextResponse.json({reply:await ai({system:SYS(L),messages:m,max:600})})}catch(e){return NextResponse.json({error:'Guide unavailable'},{status:502})}}
