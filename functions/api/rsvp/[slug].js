const headers={"cache-control":"no-store","x-content-type-options":"nosniff","content-type":"application/json"};
const reply=(body,status)=>new Response(JSON.stringify(body),{status,headers});
export async function onRequest({request,env,params}){
  const url=new URL(request.url),slug=params.slug;
  // This implementation is staging only. No calls to the live HQ worker.
  if(env.SCOUTHQ_RSVP_ENABLED!=="true"||!url.hostname.endsWith(".pages.dev")||url.origin!==env.SCOUTHQ_RSVP_PUBLIC_ORIGIN||!env.RSVP_HQ?.fetch||typeof env.SCOUTHQ_RSVP_BRIDGE_TOKEN!=="string"||env.SCOUTHQ_RSVP_BRIDGE_TOKEN.length<32||!(/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug)))return reply({error:"Registration unavailable."},404);
  if(!["GET","POST"].includes(request.method))return reply({error:"Method unavailable."},405);
  const outgoing={"x-rsvp-bridge-token":env.SCOUTHQ_RSVP_BRIDGE_TOKEN,"x-rsvp-requester":request.headers.get("cf-connecting-ip")??"unknown"};
  let body;
  if(request.method==="POST"){
    if(request.headers.get("origin")!==url.origin||request.headers.get("content-type")?.split(";")[0]!=="application/json")return reply({error:"Invalid request."},403);
    if(Number(request.headers.get("content-length")??0)>4096)return reply({error:"Request too large."},413);
    // Limit streamed bodies as well as declared lengths.
    const reader=request.body?.getReader();if(!reader)return reply({error:"Request body required."},400);
    let total=0;const decoder=new TextDecoder();body="";
    try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>4096){await reader.cancel();return reply({error:"Request too large."},413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}catch{return reply({error:"Invalid request."},400);}finally{reader.releaseLock();}
    outgoing["content-type"]="application/json";
  }
  try{
    const upstream=await env.RSVP_HQ.fetch(new Request("https://staging-hq.pack321wi.org/api/public/family-rsvp/"+slug,{method:request.method,headers:outgoing,body,redirect:"manual",signal:AbortSignal.timeout(10000)}));
    if(!upstream.headers.get("content-type")?.includes("application/json"))return reply({error:"Registration temporarily unavailable."},503);
    return new Response(upstream.body,{status:upstream.status,headers});
  }catch{return reply({error:"Registration temporarily unavailable."},503);}
}
