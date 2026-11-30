const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store'};
export async function onRequestGet({env}){
 const providers=[];
 if(env.GROQ_API_KEY){try{const r=await fetch('https://api.groq.com/openai/v1/models',{headers:{Authorization:`Bearer ${env.GROQ_API_KEY}`}});const d=await r.json();providers.push({provider:'Groq',available:r.ok,models:(d.data||[]).map(x=>({id:x.id,owned_by:x.owned_by}))})}catch{providers.push({provider:'Groq',available:false,models:[]})}}
 if(env.OPENROUTER_API_KEY){try{const r=await fetch('https://openrouter.ai/api/v1/models',{headers:{Authorization:`Bearer ${env.OPENROUTER_API_KEY}`}});const d=await r.json();providers.push({provider:'OpenRouter',available:r.ok,models:(d.data||[]).map(x=>({id:x.id,name:x.name,pricing:x.pricing,architecture:x.architecture}))})}catch{providers.push({provider:'OpenRouter',available:false,models:[]})}}
 return new Response(JSON.stringify({providers,notes:'Model availability, pricing and rate limits can change. Filter and validate model capabilities before production use.'}),{headers});
}