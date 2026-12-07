export async function ai({system,messages,json=false,image,max=3000}){
 const g=process.env.GEMINI_API_KEY,a=process.env.ANTHROPIC_API_KEY;
 if(g){const model=process.env.GEMINI_MODEL||'gemini-2.5-flash';
  const contents=messages.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));
  if(image)contents[contents.length-1].parts.push({inlineData:{mimeType:'image/jpeg',data:image}});
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':g},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents,generationConfig:{maxOutputTokens:max+2000,thinkingConfig:{thinkingBudget:0},...(json?{responseMimeType:'application/json'}:{})}})});
  if(!r.ok)throw new Error('Gemini '+r.status);const j=await r.json();return(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('')}
 if(a){const ms=messages.map(m=>({role:m.role,content:m.content}));
  if(image)ms[ms.length-1].content=[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:image}},{type:'text',text:ms[ms.length-1].content}];
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':a,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:process.env.CLAUDE_MODEL||'claude-sonnet-5-5',max_tokens:max,system,messages:ms})});
  if(!r.ok)throw new Error('Claude '+r.status);const j=await r.json();return j.content.map(b=>b.text||'').join('')}
 throw new Error('No AI key set');}
export const parse=t=>JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
