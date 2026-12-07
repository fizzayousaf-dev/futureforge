export const maxDuration=60;
import {NextResponse} from 'next/server';
import {authed} from '@/lib/auth';
import {ai,parse} from '@/lib/ai';
import {LANGS} from '@/lib/sb';
import {SK} from '@/lib/skills';
const err=(m,s)=>NextResponse.json({error:m},{status:s});
const SYS=`You write learning missions for FutureForge, a homeschooling platform where a child learns one skill at a time.
Create exactly 4 missions for the skill and age group given. Each mission is safe, concrete, mostly offline, and doable at home with ordinary items.
Safety: ages 1-2 and 3-7 are always parent-led and play-based; never ask a child to use sharp tools, heat, mains electricity or strangers unless the age and level clearly allow it with an adult present. Level 0 = can do alone, 1 = adult in the room, 2 = do it with a parent.
Stay neutral on politics. No medical or legal advice.
Return ONLY JSON: {"missions":[{"title":"","level":0,"minutes":20,"motivation":["two short encouraging lines"],"materials":["what is needed (ingredients, tools or items)"],"steps":["5 to 8 clear steps"],"dos":["3 items"],"donts":["3 items"],"checklist":["5 items"],"videoQuery":"short English YouTube search for a good tutorial"}]}
Write every text value except videoQuery in the requested language.`;
export async function POST(req){
 const a=await authed(req);if(!a)return err('Sign in required',401);
 const {skill,age,lang}=await req.json();const S=SK.find(x=>x.slug===skill);if(!S)return err('Unknown skill',400);
 const ag=Math.min(18,Math.max(1,+age||8)),grp=ag<=2?'1-2':ag<=5?'3-5':ag<=8?'6-8':ag<=12?'9-12':'13-17',L=LANGS.includes(lang)?lang:'English';
 const {data:hit}=await a.s.from('skill_content').select('content').eq('skill',skill).eq('grp',grp).eq('lang',L).maybeSingle();
 if(hit)return NextResponse.json(hit.content);
 let j;try{j=parse(await ai({json:true,system:SYS,messages:[{role:'user',content:`Skill: ${S.name}\nAge group: ${grp}\nLanguage: ${L}`}],max:6000}))}catch(e){return err('The AI could not build this page. Please try again.',502)}
 if(!Array.isArray(j.missions)||!j.missions.length)return err('Invalid AI response',502);
 j.missions=j.missions.slice(0,4);const yk=process.env.YOUTUBE_API_KEY;
 await Promise.all(j.missions.map(async m=>{m.videos=[];if(!yk)return;
  try{const u=new URL('https://www.googleapis.com/youtube/v3/search');
   Object.entries({part:'snippet',type:'video',maxResults:'3',videoEmbeddable:'true',safeSearch:'strict',q:String(m.videoQuery||m.title)+(ag<13?' for kids':' for beginners'),key:yk}).forEach(([k,v])=>u.searchParams.set(k,v));
   const y=await (await fetch(u)).json();
   m.videos=(y.items||[]).filter(i=>/^[\w-]{11}$/.test(i.id?.videoId||'')).map(i=>({id:i.id.videoId,title:String(i.snippet.title).slice(0,120),channel:String(i.snippet.channelTitle).slice(0,60)}))}catch{}}));
 await a.s.from('skill_content').insert({skill,grp,lang:L,content:j});
 return NextResponse.json(j)}
