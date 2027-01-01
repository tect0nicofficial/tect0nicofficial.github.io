(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function initials(n){return n.split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w[0]}).join("").toUpperCase()}
var ICON={
 shield:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4.5"/></svg>',
 shieldOff:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/></svg>',
 alert:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4L2.8 20h18.4z"/><path d="M12 10v4.5M12 17.4v.1"/></svg>',
 ext:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>',
 mail:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
 copy:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
 share:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
 check:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>'
};
var ROOT=(function(){var i=location.pathname.indexOf("/verify/");if(i>=0)return location.pathname.slice(0,i+1);return location.pathname.replace(/[^/]*$/,"")})();
function loadData(base){return fetch(base+"data/members.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}

/* ---------- landing ---------- */
if(document.body.dataset.page==="landing"){
 loadData(ROOT).then(function(d){
  var c=d.config||{};
  var map={official:c.officialWebsite,tectobox:c.tectoboxUrl,tectoid:c.tectoIdUrl};
  Object.keys(map).forEach(function(k){var el=document.querySelector('[data-link="'+k+'"]');if(el&&map[k])el.href=map[k]});
  var m=document.querySelector('[data-link="email"]');
  if(m&&c.supportEmail){m.href="mailto:"+c.supportEmail;var s=m.querySelector("span span");if(s)s.textContent=c.supportEmail}
 }).catch(function(){});
 document.body.classList.add("reveal-card");
 return;
}

/* ---------- verify ---------- */
var id=(function(){var m=location.pathname.match(/\/verify\/([A-Za-z0-9-]+)\/?$/);if(m)return m[1].toUpperCase();return (new URLSearchParams(location.search).get("id")||"").toUpperCase()})();
var intro=document.getElementById("intro");
var cardBox=document.getElementById("card-box");
var actions=document.getElementById("actions");
var switcher=document.getElementById("switcher");
var skipped=false,finished=false;
function finish(){if(finished)return;finished=true;document.body.classList.add("reveal-logo");
 setTimeout(function(){intro.classList.add("done");document.body.classList.add("reveal-card")},reduced?0:420)}
intro.addEventListener("click",function(){skipped=true;finish()});
if(reduced)document.body.classList.add("no-anim");

function statusMeta(st){
 if(st==="active")return{label:"Active",cls:"",seal:"",icon:ICON.shield,head:"Verified Profile"};
 if(st==="suspended")return{label:"Suspended",cls:"warn",seal:"warn",icon:ICON.alert,head:"Suspended Identity"};
 if(st==="expired")return{label:"Expired",cls:"warn",seal:"warn",icon:ICON.alert,head:"Expired Identity"};
 return{label:"Unverified",cls:"bad",seal:"bad",icon:ICON.shieldOff,head:"Unverified"};
}
function render(m,cfg){
 if(!m){document.body.classList.add("invalid");actions.innerHTML="";if(switcher)switcher.innerHTML="";cardBox.innerHTML='<div class="unverified"><div class="cross" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></div><h1>Unverified</h1><p>'+esc(id||"—")+'</p></div>';return}
 var st=m?statusMeta(m.status):statusMeta("invalid");
 var photo=m&&m.photo?'<img class="photo" src="'+ROOT+esc(m.photo)+'" alt="'+esc(m.name)+'">'
   :'<div class="medallion" aria-hidden="true">'+esc(m?initials(m.name):"?")+'</div>';
 var rows="";
 if(m){
  var fields=[["ID No",m.id],["Department",m.department],["Blood Group",m.bloodGroup],["Status",st.label]];
  if(m.issuedDate)fields.push(["Issued",m.issuedDate]);
  if(m.validUntil)fields.push(["Valid Until",m.validUntil]);
  rows='<dl class="grid">'+fields.map(function(f){return"<div><dt>"+esc(f[0])+"</dt><dd>"+esc(f[1]||"—")+"</dd></div>"}).join("")+"</dl>";
 }
 cardBox.innerHTML=
 '<article class="card"><div class="mono" aria-hidden="true">Tectonic</div>'+
 '<div class="card-top"><div class="verified"><div class="seal '+st.seal+'">'+st.icon+'</div>'+
 '<div><b>'+esc(st.head)+'</b></div></div>'+
 '<span class="status-pill '+st.cls+'">'+esc(st.label)+'</span></div>'+
 '<div class="person">'+photo+'<div><h2>'+esc(m?m.name:"Unknown ID")+'</h2>'+
 (m?'<p class="role">'+esc(m.role)+'</p>'+(m.secondaryTitle?'<p class="secondary">'+esc(m.secondaryTitle)+"</p>":"")
   :'<p class="secondary">'+esc(id||"—")+'</p>')+
 '</div></div>'+rows+
 (m&&m.pdf417?'<div class="pdf417-row"><div class="pdf417-meta"><span>'+esc(m.id)+'</span></div><img src="'+ROOT+esc(m.pdf417)+'" alt="PDF417 · '+esc(m.id)+'"></div>':"")+
 '</article>';
 var pf=m&&m.portfolioUrl;
 actions.innerHTML=
  (pf?'<a class="btn primary" href="'+esc(pf)+'" target="_blank" rel="noopener">Portfolio '+ICON.ext+"</a>"
     :'<button class="btn primary" disabled>Portfolio</button>')+
  '<a class="btn" href="'+esc(cfg.officialWebsite||"#")+'" target="_blank" rel="noopener">Website '+ICON.ext+"</a>"+
  '<a class="btn" href="mailto:'+esc(cfg.supportEmail||"")+'">'+ICON.mail+" "+esc(cfg.supportEmail||"Email")+"</a>"+
  '<button class="btn" id="share-btn">'+ICON.share+' Share</button>'+
  '<button class="btn wide" id="copy-btn">'+ICON.copy+' Copy Link</button>';
 var copyBtn=document.getElementById("copy-btn");
 function copied(){copyBtn.innerHTML=ICON.check+" Copied";setTimeout(function(){copyBtn.innerHTML=ICON.copy+" Copy Link"},2000)}
 var canon=m?("https://tect0nicofficial.github.io/verify/"+m.id+"/"):location.href;
 copyBtn.addEventListener("click",function(){
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(canon).then(copied).catch(copied);
  else copied();
 });
 document.getElementById("share-btn").addEventListener("click",function(){
  if(navigator.share)navigator.share({title:"Tectonic Verified Identity",url:canon}).catch(function(){});
  else copyBtn.click();
 });
 if(cfg.sample){
  var pill=document.getElementById("sample-pill");if(pill)pill.hidden=false;
 }
}
function renderSwitcher(members){
 switcher.innerHTML=members.map(function(m){
  var label=m.id.replace(/[0-9]+$/,"");
  return '<a class="'+(m.id===id?"on":"")+'" href="'+ROOT+'verify/'+esc(m.id)+'/">'+label+"</a>";
 }).join("");
}
var started=Date.now();
loadData(ROOT).then(function(d){
 var cfg=d.config||{};
 var m=(d.members||[]).filter(function(x){return x.id===id})[0]||null;
 render(m,cfg);
 if(cfg.sample)renderSwitcher(d.members||[]);
 document.title=m?m.name+" — Tectonic Verified Identity":"Unverified";
 /* tick only for a real, active identity */
 var ok=m&&m.status==="active";
 intro.querySelector(".tick-check").style.display=ok?"":"none";
 intro.querySelector(".tick-x").style.display=ok?"none":"";
 intro.querySelector("p").textContent=ok?"Verified":(m?statusMeta(m.status).label:"Unverified");
 if(reduced){finish();return}
 intro.classList.add("play");
 var wait=Math.max(0,1500-(Date.now()-started));
 setTimeout(function(){if(!skipped)finish()},wait);
}).catch(function(){
 render(null,{});
 document.title="Unverified";
 intro.querySelector(".tick-check").style.display="none";
 intro.querySelector(".tick-x").style.display="";
 intro.querySelector("p").textContent="Unverified";
 if(reduced){finish();return}
 intro.classList.add("play");
 setTimeout(function(){if(!skipped)finish()},1100);
});
})();
