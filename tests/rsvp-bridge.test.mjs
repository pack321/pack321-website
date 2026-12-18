import test from "node:test";
import assert from "node:assert/strict";
import {onRequest} from "../functions/api/rsvp/[slug].js";
const origin="https://rsvp-preview.pack321-website.pages.dev",token="a".repeat(40),slug="pinewood-derby-test";
function env(fetch){return {SCOUTHQ_RSVP_ENABLED:"true",SCOUTHQ_RSVP_PUBLIC_ORIGIN:origin,SCOUTHQ_RSVP_BRIDGE_TOKEN:token,RSVP_HQ:{fetch}}}
function req(method="GET",options={}){return new Request(origin+"/api/rsvp/"+slug,{method,...options});}
test("production host and missing config fail closed",async()=>{
 const e=env(()=>{throw Error("must not fetch")});assert.equal((await onRequest({request:new Request("https://pack321wi.org/api/rsvp/"+slug),env:e,params:{slug}})).status,404);assert.equal((await onRequest({request:req(),env:{},params:{slug}})).status,404);
});
test("GET forwards only the allowed staging request and strips caller credentials",async()=>{
 const e=env(async r=>{assert.equal(r.url,"https://staging-hq.pack321wi.org/api/public/family-rsvp/"+slug);assert.equal(r.headers.get("x-rsvp-bridge-token"),token);assert.equal(r.headers.get("cookie"),null);assert.equal(r.headers.get("authorization"),null);return Response.json({open:true});});
 const r=await onRequest({request:req("GET",{headers:{cookie:"private",authorization:"ignored"}}),env:e,params:{slug}});assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"no-store");assert.deepEqual(await r.json(),{open:true});
});
test("POST checks origin and body limits",async()=>{
 const e=env(()=>{throw Error("must not fetch")});
 for(const [request,code] of [[req("POST",{headers:{origin:"https://evil.test","content-type":"application/json"},body:"{}"}),403],[req("POST",{headers:{origin,"content-type":"application/json"},body:"a".repeat(5000)}),413]])assert.equal((await onRequest({request,env:e,params:{slug}})).status,code);
});
test("POST forwards bounded JSON without cookies; errors do not expose upstream body on invalid content type",async()=>{
 const e=env(async r=>{assert.equal(r.method,"POST");assert.equal(await r.text(),'{"familyName":"Test"}');return Response.json({ok:true},{status:201});});
 const request=req("POST",{headers:{origin,"content-type":"application/json"},body:'{"familyName":"Test"}'});
 assert.equal((await onRequest({request,env:e,params:{slug}})).status,201);
 assert.equal((await onRequest({request:req(),env:env(async()=>new Response("private stack trace")),params:{slug}})).status,503);
});
