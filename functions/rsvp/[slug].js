// Route a shareable event-specific path to the common, non-indexed form.
export async function onRequestGet({request,env,params}) {
  // Pages matches this route for sibling assets as well as event slugs.
  if(params.slug==="rsvp.css"||params.slug==="form.js")return env.ASSETS.fetch(request);
  if(!/^[a-z0-9][a-z0-9-]{1,100}$/.test(params.slug))return new Response("Registration unavailable.",{status:404});
  const url=new URL(request.url);url.pathname="/rsvp/";url.search="";
  const asset=await env.ASSETS.fetch(new Request(url,{method:"GET"}));
  const headers=new Headers(asset.headers);
  headers.set("Cache-Control","no-store");headers.set("X-Robots-Tag","noindex, nofollow");headers.set("Referrer-Policy","no-referrer");
  return new Response(asset.body,{status:asset.status,headers});
}
