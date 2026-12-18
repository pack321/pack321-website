import test from "node:test";
import assert from "node:assert/strict";
import {onRequestGet} from "../functions/rsvp/[slug].js";
const origin="https://codex-family-rsvp-staging.pack321-website.pages.dev";
test("event route preserves the stylesheet and JavaScript sibling assets",async()=>{
 for(const [slug,type] of [["rsvp.css","text/css"],["form.js","application/javascript"]]){
  const url=origin+"/rsvp/"+slug;
  const response=await onRequestGet({request:new Request(url),params:{slug},env:{ASSETS:{fetch:async r=>{
   assert.equal(r.url,url);return new Response("asset",{headers:{"content-type":type}});
  }}}});
  assert.equal(response.status,200);assert.equal(response.headers.get("content-type"),type);assert.equal(await response.text(),"asset");
 }
});
test("only valid event slugs resolve to the common HTML form",async()=>{
 const slug="pinewood-derby-2027";
 const response=await onRequestGet({request:new Request(origin+"/rsvp/"+slug),params:{slug},env:{ASSETS:{fetch:async r=>{
  assert.equal(r.url,origin+"/rsvp/");return new Response("form",{headers:{"content-type":"text/html"}});
 }}}});
 assert.equal(response.status,200);assert.equal(response.headers.get("x-robots-tag"),"noindex, nofollow");
 assert.equal((await onRequestGet({request:new Request(origin+"/rsvp/not-an-asset.txt"),params:{slug:"not-an-asset.txt"},env:{ASSETS:{fetch:()=>{throw Error("must not fetch")}}}})).status,404);
});
