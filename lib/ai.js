 export async function ai({system,messages,json=false,image,max=3000}){
 const g=process.env.GEMINI_API_KEY,a=process.env.ANTHROPIC_API_KEY;
 if(g){const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
  const contents=messages.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));
  if(image)contents[contents.length-1].parts.push({inlineData:{mimeType:'image/jpeg',data:image}});
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':g},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents,generationConfig:{maxOutputTokens:max+2000,...(json?{responseMimeType:'application/json'}:{})}})});
  if(!r.ok){const t=await r.text().catch(()=>'');console.error('Gemini error',r.status,t.slice(0,500));throw new Error('Gemini '+r.status)}
  const j=await r.json();const out=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');
  if(!out){console.error('Gemini empty',JSON.stringify(j).slice(0,500));throw new Error('Gemini empty')}
  return out}
 if(a){const ms=messages.map(m=>({role:m.role,content:m.content}));
  if(image)ms[ms.length-1].content=[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:image}},{type:'text',text:ms[ms.length-1].content}];
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':a,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:process.env.CLAUDE_MODEL||'claude-sonnet-5-5',max_tokens:max,system,messages:ms})});
  if(!r.ok)throw new Error('Claude '+r.status);const j=await r.json();return j.content.map(b=>b.text||'').join('')}
 throw new Error('No AI key set');}
export const parse=t=>JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
