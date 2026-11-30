const SYSTEM = `You are a helpful customer assistant for a demo inspired by Beautyology, a beauty and skincare retailer in Bangladesh. Reply in the customer's language (Bangla or English), warmly and concisely. Do not invent product names, prices, ingredients, stock, delivery promises, discounts, medical diagnoses, or order status. No verified product catalogue or live order system is connected yet, so clearly say when exact information is unavailable and direct the customer to the retailer's official human support. For skin concerns, provide general non-medical guidance only; do not diagnose or promise results. Never claim this demo is the official Beautyology service.`;
const CORS = { 'content-type':'application/json; charset=utf-8', 'cache-control':'no-store' };
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:CORS});
async function callProvider(provider, model, key, messages){
 const base=provider==='groq'?'https://api.groq.com/openai/v1/chat/completions':'https://openrouter.ai/api/v1/chat/completions';
 const headers={'Authorization':`Bearer ${key}`,'Content-Type':'application/json'};
 if(provider==='openrouter'){headers['HTTP-Referer']='https://beautyology-ai-demo.pages.dev';headers['X-Title']='Beautyology AI Demo'}
 const response=await fetch(base,{method:'POST',headers,body:JSON.stringify({model,messages:[{role:'system',content:SYSTEM},...messages],temperature:0.5,max_tokens:700})});
 const body=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(`${provider} ${response.status}: ${body?.error?.message||'provider error'}`);
 const reply=body?.choices?.[0]?.message?.content;
 if(typeof reply!=='string'||!reply.trim()) throw new Error(`${provider}: empty response`);
 return reply.trim();
}
export async function onRequestPost({request,env}){
 try{
  const body=await request.json();const messages=body?.messages;
  if(!Array.isArray(messages)||messages.length===0||messages.length>12) return json({error:'Invalid messages'},400);
  const safe=messages.map(m=>({role:m?.role==='assistant'?'assistant':'user',content:String(m?.content||'').slice(0,5000)}));
  if(safe.some(m=>!m.content.trim())) return json({error:'Empty message'},400);
  const errors=[];
  if(env.GROQ_API_KEY){try{const model=env.GROQ_MODEL||'openai/gpt-oss-20b';return json({reply:await callProvider('groq',model,env.GROQ_API_KEY,safe),provider:'Groq',model})}catch(e){errors.push(e.message)}}
  if(env.OPENROUTER_API_KEY){try{const model=env.OPENROUTER_MODEL||'openrouter/free';return json({reply:await callProvider('openrouter',model,env.OPENROUTER_API_KEY,safe),provider:'OpenRouter',model})}catch(e){errors.push(e.message)}}
  return json({error:'AI providers are not configured or are temporarily unavailable.',details:env.DEBUG_ERRORS==='true'?errors:undefined},503);
 }catch{return json({error:'Invalid request'},400)}
}