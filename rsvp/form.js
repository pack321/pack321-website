"use strict";
const by=id=>document.getElementById(id),form=by("rsvp-form"),status=by("status"),error=by("error"),counts=by("counts"),button=form.querySelector("button");
const slug=location.pathname.match(/^\/rsvp\/([a-z0-9][a-z0-9-]{1,100})\/?$/)?.[1];
const api=slug?"/api/rsvp/"+encodeURIComponent(slug):null;
function attending(){return form.querySelector("input[name=attending]:checked")?.value==="yes";}
function update(){const yes=attending();counts.hidden=!yes;by("adults").disabled=!yes;by("youth").disabled=!yes;by("adults").required=yes;by("youth").required=yes;by("total").textContent=yes?String(Number(by("adults").value||0)+Number(by("youth").value||0)):"0";}
function message(text){error.textContent=text;error.hidden=false;}
async function load(){
 if(!api){status.textContent="Open the event-specific RSVP link provided by Pack leadership.";by("event-details").textContent="Event registration";return;}
 try{const response=await fetch(api,{cache:"no-store",credentials:"omit"});const event=await response.json();if(!response.ok)throw Error(event.error||"Registration unavailable.");
 by("event-title").textContent=event.title;document.title=event.title+" | Pack 321 RSVP";
 const formatter=new Intl.DateTimeFormat("en-US",{dateStyle:"full",timeStyle:"short",timeZone:event.timezone});by("event-details").textContent=formatter.format(new Date(event.startsAt))+(event.closesAt?" · RSVP by "+formatter.format(new Date(event.closesAt)):"");
 if(!event.open){status.textContent="Registration is not currently open.";return;}status.hidden=true;form.hidden=false;update();
 }catch{status.textContent="Registration is unavailable. Check your event link or contact Pack leadership.";by("event-details").textContent="Event registration";}
}
form.addEventListener("input",update);
form.addEventListener("submit",async e=>{
 e.preventDefault();error.hidden=true;if(!form.reportValidity()||!api)return;
 const yes=attending(),adults=yes?Number(by("adults").value):0,youth=yes?Number(by("youth").value):0;
 if(yes&&adults+youth===0){message("Enter at least one adult or youth.");return;}
 button.disabled=true;button.textContent="Submitting…";
 try{const response=await fetch(api,{method:"POST",credentials:"omit",headers:{"content-type":"application/json"},body:JSON.stringify({familyName:by("family").value,email:by("email").value,attending:yes,adults,youth})});const result=await response.json();
 if(!response.ok||!result.ok){message(result.error||"Unable to submit your RSVP. Please try again.");return;}
 form.reset();form.hidden=true;status.hidden=false;status.textContent=yes?"Thank you! Your family RSVP has been received.":"Thank you! Your response has been received.";by("form-title").textContent="Response received";
 }catch{message("Unable to submit your RSVP. Please try again or contact leadership.");}
 finally{button.disabled=false;button.textContent="Submit RSVP";}
});
void load();
