(function(){
"use strict";
var RES = {compute:"Compute", data:"Data", funding:"Funding", talent:"Talent"};
var SNAP = window.__SNAP||null; /* the shared read-only copy carries its record in the page and has no database */
var CACHE = SNAP?"pooling-tracker.shared.v1":"pooling-tracker.cache.v2";
var GRADE = /^(Primary|Secondary|Informal)$/;
var TOPICS = ["Runs","Actors","Programmes","Regulation","Hardware","Software"];
function tdot(t){ var i=TOPICS.indexOf(t); return '<i class="td" style="--c:var(--t'+(i<0?1:i)+')"></i>'; }
var REGIONS = ["Europe","North America","Asia","Global"];
var KIND = {Run:"Runs",Actor:"Actors",Programme:"Programmes"};

/* The record lives in the artifact's private database. The page keeps a copy on the device so it opens at once. */
var S = {view:"map",dbTab:"runs",rules:[],concepts:[],companies:[],sites:[],filter:null,runs:[],figs:[],trLoaded:false,trReal:false,trExt:"",trRange:"all",trSel:{size:null,eff:null},trQ:"",trKind:"",fgMetric:"",fgBasis:"",sel:null,dbTopic:"",dbRegion:"",dbQ:"",items:[],steps:[],reports:[],questions:[],sources:[],scan:null,fmt:"report",draft:null,polished:false,dirty:false,busy:false,loaded:false,dead:false,nulled:false,slow:false};
var BY = {}, db = null, pending = {}, pendingSteps = {}, chains = {}, unsubs = [], loadT = 0, detailSig = "", itemsSig = "";

var $=function(id){return document.getElementById(id);};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];});}
function str(v){ return typeof v==="string"?v:""; }
var MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function longDate(d){ return isNaN(d)?"":d.getDate()+" "+MONTHS[d.getMonth()]+" "+d.getFullYear(); }
function dayMonth(iso){ var p=str(iso).slice(0,10).split("-"); return p.length===3&&MONTHS[+p[1]-1]?(+p[2])+" "+MONTHS[+p[1]-1]:""; }
function plural(n,w){ return n+" "+(n===1?w:w.replace(/([^aeiou])y$/,"$1ie")+"s"); }
function wide(){ return window.matchMedia("(min-width:720px)").matches; }
function roomy(){ return window.matchMedia("(min-width:900px)").matches; }
function canWrite(){ return !!db&&!S.dead&&!SNAP; }
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
var CHEV='<svg class="chev" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 7 4.5 4.5L13.5 7"/></svg>';
var CHECK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';

/* ---------- data ---------- */
function norm(d){
  if(!d||!str(d.id)||!str(d.title)) return null;
  var res=(Array.isArray(d.res)?d.res:[]).filter(function(r,i,a){return RES[r]&&a.indexOf(r)===i;});
  var sources=(Array.isArray(d.sources)?d.sources:[]).filter(function(s){return s&&str(s.n)&&/^https?:\/\//.test(str(s.u));}).map(function(s){return {n:s.n,u:s.u,g:GRADE.test(s.g)?s.g:"Secondary"};});
  var conflict=(Array.isArray(d.conflict)?d.conflict:[]).filter(function(c){return c&&str(c.fig);}).map(function(c){return {fig:c.fig,note:str(c.note),src:str(c.src),g:GRADE.test(c.g)?c.g:"Secondary"};});
  return {id:d.id,run:str(d.run),title:d.title,res:res,topic:TOPICS.indexOf(d.topic)>=0?d.topic:(KIND[d.kind]||""),region:REGIONS.indexOf(d.region)>=0?d.region:"",kind:str(d.kind),subject:str(d.subject),when:str(d.when),found:str(d.found),sum:str(d.sum),why:str(d.why),sources:sources,conflict:conflict.length>1?conflict:null,status:/^(approved|dismissed)$/.test(d.status)?d.status:"new",pred:/^(approve|dismiss)$/.test(d.pred)?d.pred:"",predWhy:str(d.predWhy),review:str(d.review),by:str(d.by),decided:str(d.decided),order:typeof d.order==="number"?d.order:999};
}
function normStep(d){ return d&&str(d.id)&&str(d.text)?{id:d.id,text:d.text,why:str(d.why),done:d.done===true,order:typeof d.order==="number"?d.order:999}:null; }
function normReport(d){ return d&&str(d.id)&&str(d.title)&&str(d.md)&&str(d.date)?{id:d.id,title:d.title,md:d.md,date:d.date,count:typeof d.count==="number"?d.count:0,fmt:str(d.fmt)}:null; }
function normQ(d){ return d&&str(d.id)&&str(d.q)?{id:d.id,q:d.q,topic:TOPICS.indexOf(d.topic)>=0?d.topic:"",note:str(d.note),updated:str(d.updated),order:typeof d.order==="number"?d.order:999}:null; }
function normSrc(d){ return d&&str(d.id)&&str(d.n)&&/^https?:\/\//.test(str(d.u))?{id:d.id,n:d.n,u:d.u,covers:(Array.isArray(d.covers)?d.covers:[]).filter(function(t){return TOPICS.indexOf(t)>=0;}),g:GRADE.test(d.g)?d.g:"Secondary",ok:d.ok===true?true:d.ok===false?false:null,order:typeof d.order==="number"?d.order:999}:null; }
function byOrder(a,b){ return a.order-b.order; }
function fromSnap(snap,fn){ var out=[]; (snap.docs||[]).forEach(function(doc){ var x=doc.data&&doc.data(); if(!x) return; var o=fn(Object.assign({},x,{id:doc.id})); if(o) out.push(o); }); return out; }
function sortItems(list){ return list.sort(function(a,b){ return (a.found<b.found?1:a.found>b.found?-1:0)||(a.order-b.order)||(a.title<b.title?-1:1); }); }
function setItems(list){
  list.forEach(function(it){ var p=pending[it.id]; if(!p) return; if(p.status===it.status||Date.now()-p.t>8000) delete pending[it.id]; else { it.status=p.status; it.decided=p.decided; } });
  S.items=sortItems(list.filter(function(it){return !it.res.length||it.res.indexOf("compute")>=0||/^(Runs|Hardware|Software)$/.test(it.topic);})); BY={}; S.items.forEach(function(it){ BY[it.id]=it; });
  var sig=S.items.map(function(it){return it.id+it.status+it.found;}).join("|");
  if(sig!==itemsSig){ itemsSig=sig; S.dirty=true; }
}
function setSteps(list){
  list.forEach(function(s){ var p=pendingSteps[s.id]; if(!p) return; if(p.done===s.done||Date.now()-p.t>8000) delete pendingSteps[s.id]; else s.done=p.done; });
  S.steps=list.sort(function(a,b){return a.order-b.order;});
}
/* The offline copy is written when the browser is idle, once per burst of updates, so it never holds up a frame. */
var SAVEQ=0;
function saveCache(){ if(SAVEQ) return; SAVEQ=1; var go=function(){ SAVEQ=0; saveCacheNow(); }; if(window.requestIdleCallback) requestIdleCallback(go,{timeout:2500}); else setTimeout(go,900); }
try{ window.addEventListener("pagehide",function(){ if(SAVEQ){ SAVEQ=0; saveCacheNow(); } }); }catch(e){}
function saveCacheNow(){
  var c={items:S.items,steps:S.steps,reports:S.reports.slice(0,12),questions:S.questions,sources:S.sources,scan:S.scan,runs:S.runs,figs:S.figs,sites:S.sites,rules:S.rules,concepts:S.concepts,companies:S.companies,frontier:S.frontier||[]};
  try{ localStorage.setItem(CACHE,JSON.stringify(c)); }catch(e){ c.runs=[]; c.figs=[]; c.sites=[]; try{ localStorage.setItem(CACHE,JSON.stringify(c)); }catch(e2){} }
}
try{
  var c=JSON.parse(localStorage.getItem(CACHE)||"null");
  if(c&&Array.isArray(c.items)&&c.items.length){
    setItems(c.items.map(norm).filter(Boolean)); setSteps((c.steps||[]).map(normStep).filter(Boolean));
    S.reports=(c.reports||[]).map(normReport).filter(Boolean); S.questions=(c.questions||[]).map(normQ).filter(Boolean); S.sources=(c.sources||[]).map(normSrc).filter(Boolean); S.scan=c.scan&&typeof c.scan==="object"?c.scan:null; S.loaded=S.items.length>0;
    S.runs=(c.runs||[]).filter(function(r){return r&&str(r.id)&&str(r.name)&&Array.isArray(r.sources);}).map(function(r){ if(!Array.isArray(r.placed)) r.placed=[]; return r; }); S.figs=(c.figs||[]).filter(function(f){return f&&str(f.id)&&str(f.subject)&&Array.isArray(f.sources);}); S.trLoaded=S.runs.length>0; S.frontier=Array.isArray(c.frontier)?c.frontier.filter(function(m){return m&&str(m.id)&&typeof m.params==='number';}):[];
    S.rules=(c.rules||[]).map(normRule).filter(Boolean); S.concepts=(c.concepts||[]).map(normConcept).filter(Boolean); S.companies=(c.companies||[]).map(normCompany).filter(Boolean);
    setSites((c.sites||[]).filter(function(s){return s&&str(s.id)&&typeof s.lat==="number"&&typeof s.lon==="number";}));
  }
}catch(e){}

function offline(){ S.dead=true; S.nulled=true; clearTimeout(loadT); S.slow=false; renderAll(); }
/* A database that serves the snapshot and refuses every write. */
function snapDb(){
  var no=function(){ return Promise.reject({code:"permission_denied",message:"read only"}); };
  var snap=function(name){ var o=SNAP[name]||{}; return {docs:Object.keys(o).map(function(id){ return {id:id,data:function(){ return o[id]; }}; }),metadata:{fromCache:false}}; };
  var coll=function(name){ return {onSnapshot:function(next){ setTimeout(function(){ next(snap(name)); },0); return function(){}; },add:no,doc:function(){ return {update:no,set:no}; }}; };
  return {collection:coll,doc:function(){ return {onSnapshot:function(next){ setTimeout(function(){ next({exists:false,data:function(){}}); },0); return function(){}; },update:no,set:no}; }};
}
function connect(tries){
  if(SNAP){ db=snapDb(); subscribe(); return; }
  if(!window.claude||typeof window.claude.use!=="function"){ if(tries>0) setTimeout(function(){connect(tries-1);},700); else offline(); return; }
  window.claude.use("db").then(function(d){ if(!d){ offline(); return; } db=d; subscribe(); },offline);
}
function subscribe(){
  unsubs.forEach(function(u){ try{u();}catch(e){} }); unsubs=[];
  S.dead=false; S.nulled=false; S.slow=false; clearTimeout(loadT);
  loadT=setTimeout(function(){ S.slow=true; renderAll(); },10000);
  var settle=function(snap){ if(!snap.metadata||!snap.metadata.fromCache){ clearTimeout(loadT); if(S.slow){ S.slow=false; } } };
  try{
    unsubs.push(db.collection("developments").onSnapshot(function(snap){ settle(snap); setItems(fromSnap(snap,norm)); S.loaded=true; saveCache(); renderAll(); if(!snap.metadata||!snap.metadata.fromCache){ gotItems=true; setTimeout(migrate,0); } },function(){ clearTimeout(loadT); S.slow=false; S.dead=true; renderAll(); }));
    unsubs.push(db.collection("steps").onSnapshot(function(snap){ setSteps(fromSnap(snap,normStep)); saveCache(); renderSteps(); },function(){}));
    unsubs.push(db.collection("reports").onSnapshot(function(snap){ S.reports=fromSnap(snap,normReport).sort(function(a,b){return a.date<b.date?1:-1;}); saveCache(); renderArchive(); if(!snap.metadata||!snap.metadata.fromCache){ gotReports=true; setTimeout(migrate,0); } },function(){}));
    unsubs.push(db.collection("questions").onSnapshot(function(snap){ S.questions=fromSnap(snap,normQ).sort(byOrder); saveCache(); renderWatch(); },function(){}));
    unsubs.push(db.collection("sources").onSnapshot(function(snap){ S.sources=fromSnap(snap,normSrc).sort(byOrder); saveCache(); renderWatch(); },function(){}));
    unsubs.push(db.collection("runs").onSnapshot(function(snap){ S.runs=fromSnap(snap,normRun); normRun.all=true; S.pend={}; fromSnap(snap,normRun).forEach(function(r){ if(r.pend) S.pend[r.id]=r; }); normRun.all=false; if(S.view==="inbox") renderDetail(true); S.trLoaded=true; saveCache(); if(S.view==="trends") renderTrends(); if(S.view==="database") renderDatabase(); renderMap(); },function(){ S.trLoaded=true; if(S.view==="trends") renderTrends(); renderMap(); }));
    unsubs.push(db.collection("rules").onSnapshot(function(snap){ S.rules=fromSnap(snap,normRule); saveCache(); if(S.view==="database") renderDatabase(); renderMap(); },function(){}));
    unsubs.push(db.collection("concepts").onSnapshot(function(snap){ S.concepts=fromSnap(snap,normConcept); saveCache(); if(S.view==="database") renderDatabase(); },function(){}));
    unsubs.push(db.collection("companies").onSnapshot(function(snap){ S.companies=fromSnap(snap,normCompany); saveCache(); if(S.view==="map") renderPanel(true); if(S.view==="database") renderDatabase(); },function(){}));
    unsubs.push(db.collection("frontier").onSnapshot(function(snap){ S.frontier=fromSnap(snap,normFront); saveCache(); if(S.view==="trends") renderTrends(); },function(){}));
    unsubs.push(db.collection("figures").onSnapshot(function(snap){ S.figs=fromSnap(snap,normFig); saveCache(); if(S.view==="trends") renderTrends(); renderMap(); },function(){}));
    unsubs.push(db.collection("sites").onSnapshot(function(snap){ setSites(fromSnap(snap,normSite)); saveCache(); renderMap(); if(S.view==="database") renderDatabase(); },function(){})); /* run entries show their sites, and Compare, once the sites are in */
    unsubs.push(db.doc("state/scan").onSnapshot(function(snap){ var x=snap.exists&&snap.data&&snap.data(); S.scan=x?{last:str(x.last),next:str(x.next)}:null; saveCache(); renderHead(); },function(){}));
  }catch(e){ clearTimeout(loadT); S.dead=true; renderAll(); }
}
/* One time: carry over the decisions and saved drafts made in the earlier version, which were kept on this device only. */
var MIG="pooling-tracker.migrated.v2", migrating=false, gotItems=false, gotReports=false;
function migrate(){
  if(migrating||!gotItems||!gotReports||!canWrite()) return;
  var old=null;
  try{ if(localStorage.getItem(MIG)) return; old=JSON.parse(localStorage.getItem("pooling-tracker.v1")||localStorage.getItem("pooling-ledger.v1")||"null"); }catch(e){ return; }
  migrating=true;
  var finish=function(){ try{ localStorage.setItem(MIG,"1"); localStorage.removeItem("pooling-tracker.v1"); localStorage.removeItem("pooling-ledger.v1"); }catch(e){} };
  if(!old||typeof old!=="object"){ finish(); return; }
  var todo=[], when=new Date().toISOString();
  Object.keys(old.status||{}).forEach(function(id){ var v=old.status[id]; if(v==="accepted") v="approved"; var it=BY[id]; if(it&&it.status==="new"&&(v==="approved"||v==="dismissed")) todo.push({id:id,to:v}); });
  var drafts=(Array.isArray(old.archive)?old.archive:[]).filter(function(a){ return a&&str(a.title)&&str(a.md)&&str(a.date)&&!S.reports.some(function(r){return r.title===a.title&&r.date===a.date;}); }).slice(0,12);
  if(!todo.length&&!drafts.length){ finish(); return; }
  todo.forEach(function(p){ var it=BY[p.id]; it.status=p.to; it.decided=when; pending[p.id]={status:p.to,decided:when,t:Date.now()}; });
  S.dirty=true; renderAll();
  var jobs=todo.map(function(p){ return writeDoc("developments/"+p.id,{status:p.to,decided:when}); }).concat(drafts.map(function(a){ return db.collection("reports").add({title:a.title,date:a.date,md:a.md,count:typeof a.count==="number"?a.count:0,fmt:"report"}); }));
  Promise.all(jobs.map(function(j){ return j.then(function(){return true;},function(){return false;}); })).then(function(res){
    if(res.every(Boolean)){ finish(); if(todo.length) toast("Restored "+plural(todo.length,"earlier decision")); }
    else { migrating=false; todo.forEach(function(p){ delete pending[p.id]; }); }
  });
}
function writeDoc(path,data){
  var run=function(){ return db.doc(path).update(data); };
  var p=(chains[path]||Promise.resolve()).then(function(){
    return run().catch(function(e){ if(e&&e.code==="unavailable") return wait(500+Math.random()*700).then(run); throw e; });
  });
  chains[path]=p.then(function(){},function(){});
  return p;
}

/* ---------- shared pieces ---------- */
function st(it){ return it.status; }
function grade(it){ if(it.conflict) return ["conflict","Conflicting figures"]; if(!it.sources.length) return ["conflict","Source missing"]; var g=it.sources.some(function(s){return s.g==="Primary";})?"Primary":it.sources[0].g; return [g==="Primary"?"primary":"", g+" source"]; }
function waiting(list){ return list.filter(function(it){return st(it)==="new";}); }
function sourcesHtml(it){ return it.sources.length?'<ul class="sources">'+it.sources.map(function(x){return '<li><a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.n)+'</a><span class="chip '+(x.g==="Primary"?"primary":"")+'">'+x.g+'</span></li>';}).join("")+'</ul>':'<p class="quiet">This entry has no source on file yet.</p>'; }

/* ---------- inbox ---------- */
function pool(){ return S.items; }
function renderHead(){
  var open=waiting(S.items).length, scan=S.scan&&dayMonth(S.scan.last)?"Last scan "+dayMonth(S.scan.last)+". ":"";
  $("tabCount").textContent=S.loaded&&open?open:"";
  $("inboxSub").textContent=!S.loaded?(S.dead?"":"Loading the tracker."):scan+(open?plural(open,"development")+(open===1?" waits":" wait")+" for your decision.":S.items.length?"Every development is decided.":"");
  var note="", retry=false;
  if(S.dead&&S.nulled&&S.loaded) note="Showing the copy saved on this device. Changes cannot be saved from this view.";
  else if(S.dead&&!S.nulled&&S.loaded){ note="The live data stopped answering. This is the last copy received."; retry=true; }
  else if(S.slow&&S.loaded) note="This copy may be out of date. The live data has not answered yet.";
  var el=$("dataNote"); el.hidden=!note; el.innerHTML=note?esc(note)+(retry?' <button type="button" class="link inline" id="retryBtn">Try again</button>':""):"";
}
function renderSteps(){
  var open=S.steps.filter(function(s){return !s.done;}).slice(0,3), el=$("steps");
  if(!open.length||!S.loaded){ el.innerHTML=""; return; }
  el.innerHTML='<section class="steps" aria-label="Next steps"><h2 class="steps-h">Next steps</h2>'+open.map(function(s){
    return '<div class="step"><button type="button" class="tick" data-tick="'+esc(s.id)+'" aria-label="Mark as done: '+esc(s.text)+'"><i>'+CHECK+'</i></button><p><b>'+esc(s.text)+'</b>'+(s.why?'<small>'+esc(s.why)+'</small>':"")+'</p></div>';
  }).join("")+'</section>';
}
function rowHtml(it){
  var g=grade(it), s=st(it), done=s!=="new";
  var chip=done?'<span class="chip'+(s==="approved"?" ok":"")+'">'+(s==="approved"?"Approved":"Dismissed")+'</span>':'<span class="chip '+g[0]+'">'+g[1]+'</span>';
  return '<li><button type="button" class="row'+(done?" done":"")+'" data-id="'+esc(it.id)+'" aria-current="'+(S.sel===it.id)+'"><span class="row-in"><span><span class="t">'+esc(it.title)+'</span><span class="meta">'+(it.topic?'<span class="tp">'+it.topic+'</span>':"")+(it.subject?'<span>'+esc(it.subject)+'</span>':"")+chip+'</span></span></span></button></li>';
}
function renderRows(){
  var el=$("rows");
  if(!S.loaded){
    if(S.dead) el.innerHTML='<div class="empty"><p><b>The tracker\'s data cannot be reached from this view.</b></p><p>Open the page inside Claude while signed in.</p>'+(S.nulled?"":'<p><button type="button" class="btn quiet" id="retryBtn">Try again</button></p>')+'</div>';
    else el.innerHTML=(S.slow?'<p class="quiet" style="margin-top:18px">The data has not answered yet. Still trying.</p>':"")+'<div class="sk" style="margin-top:22px"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>';
    return;
  }
  if(!S.items.length){ el.innerHTML='<p class="empty">The inbox is empty. The weekly scan files new developments here.</p>'; return; }
  var list=pool(), todo=waiting(list), done=list.filter(function(it){return st(it)!=="new";}).sort(function(a,b){return a.decided<b.decided?1:a.decided>b.decided?-1:0;});
  var approved=S.items.filter(function(it){return st(it)==="approved";}).length;
  var h='<div class="grp">'+(S.filter?RES[S.filter]+", to decide":"To decide")+' <span class="n">'+todo.length+'</span>'+(S.filter?'<button type="button" class="link" data-f="">Show all</button>':"")+'</div>';
  h+=todo.length?'<ul class="rows">'+todo.map(rowHtml).join("")+'</ul>':'<p class="empty">'+(S.filter?"Every "+RES[S.filter].toLowerCase()+" item is decided.":"Every development is decided.")+'</p>';
  if(done.length) h+='<div class="grp">Decided <span class="n">'+done.length+'</span></div><ul class="rows">'+done.map(rowHtml).join("")+'</ul>';
  if(approved) h+='<div class="cta"><p><b>'+approved+' approved</b> and in the database.</p><button type="button" class="btn quiet" data-write>Write draft</button></div>';
  el.innerHTML=h;
}
function renderDetail(force){
  var it=BY[S.sel], el=$("detail");
  var sig=it?[it.id,it.status,it.title,it.sum.length,it.sources.length,it.res.join(),it.pred,canWrite(),waiting(pool()).length].join("|"):"none|"+S.loaded;
  if(!force&&sig===detailSig) return; detailSig=sig;
  if(!it){ el.innerHTML='<div class="d-empty"><p>'+(S.loaded&&S.items.length?"Choose a development on the left to see its evidence.":"")+'</p></div>'; return; }
  var s=st(it), left=waiting(pool()).length, h='<div class="d-top"><button type="button" class="back" id="backBtn"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>Inbox</button><span class="left n">'+(left?left+" to decide":"All decided")+'</span></div>';
  h+='<div class="d-body">';
  h+='<h2 class="d-title">'+esc(it.title)+'</h2>';
  var facts=[it.topic,it.subject,it.when,it.region].filter(Boolean);
  if(facts.length) h+='<p class="d-facts">'+facts.map(function(f){return '<span>'+esc(f)+'</span>';}).join("")+'</p>';
  if(it.conflict) h+='<div class="claims">'+it.conflict.map(function(c){return '<div class="claim"><b class="n">'+esc(c.fig)+'</b>'+(c.note?'<p>'+esc(c.note)+'</p>':"")+'<div class="src"><span>'+esc(c.src)+'</span><span class="chip '+(c.g==="Primary"?"primary":"")+'">'+c.g+'</span></div></div>';}).join("")+'</div>';
  if(s==="new"&&it.pred) h+='<p class="hint"><b>The scan would '+it.pred+' this.</b>'+(it.predWhy?" "+esc(it.predWhy):"")+'</p>';
  if(it.sum) h+='<div class="d-sec"><h4>What happened</h4><p>'+esc(it.sum)+'</p></div>';
  if(it.why) h+='<div class="d-sec"><h4>Why it matters</h4><p>'+esc(it.why)+'</p></div>';
  var pr=it.run&&S.pend?S.pend[it.run]:null; if(pr) h+='<div class="d-sec"><h4>Run waiting for you</h4>'+(pr.plain?'<p>'+esc(pr.plain)+'</p>':'')+runFacts(pr)+quotesHtml(pr,true)+'</div>';
  h+='<div class="d-sec"><h4>Sources</h4>'+sourcesHtml(it)+'</div>'+(it.review?'<div class="d-sec d-review"><h4>Review</h4><p>'+esc(it.review)+'</p></div>':'')+'</div>';
  h+='<div class="actions">';
  if(!canWrite()) h+='<span class="chip">'+(s==="approved"?"Approved":s==="dismissed"?"Dismissed":"Waiting")+'</span><span class="quiet">Changes cannot be saved from this view.</span>';
  else if(s==="new") h+='<button type="button" class="btn primary" data-act="approved">'+(it.conflict?"Approve the primary figure":"Approve")+'</button><button type="button" class="btn quiet" data-act="dismissed">Dismiss</button><span class="kbd"><kbd>A</kbd> approve <kbd>D</kbd> dismiss <kbd>J</kbd> <kbd>K</kbd> move</span>';
  else h+='<span class="chip'+(s==="approved"?" ok":"")+'">'+(s==="approved"?"Approved":"Dismissed")+'</span><button type="button" class="btn bare" data-act="new">Move back to the inbox</button>';
  h+='</div>';
  el.innerHTML=h; el.scrollTop=0;
}
function select(id,open){
  S.sel=id; renderRows(); renderDetail(true);
  if(open&&!wide()) $("app").setAttribute("data-open","1");
}
function firstWaiting(){ var t=waiting(pool()); return t.length?t[0].id:null; }
function decide(id,to,quiet){
  var it=BY[id]; if(!it||it.status===to) return;
  if(!canWrite()){ toast("Changes cannot be saved from this view"); return; }
  var prev=it.status, prevWhen=it.decided, when=to==="new"?"":new Date().toISOString();
  it.status=to; it.decided=when; pending[id]={status:to,decided:when,t:Date.now()}; S.dirty=true;
  var moved=to!=="new";
  if(moved&&S.view==="inbox"&&S.sel===id){ var nx=firstWaiting(); if(wide()) S.sel=nx||id; else if(nx) S.sel=nx; else $("app").removeAttribute("data-open"); }
  renderAll();
  if(it.run&&S.pend&&S.pend[it.run]&&to==="approved") writeDoc("runs/"+it.run,{scope:"in"}).catch(function(){ toast("The run did not go on the map. Try again."); });
  if(it.run&&to!=="approved"&&prev==="approved") writeDoc("runs/"+it.run,{scope:"pending"}).catch(function(){});
  writeDoc("developments/"+id,{status:to,decided:when}).catch(function(){
    delete pending[id]; var cur=BY[id]; if(cur){ cur.status=prev; cur.decided=prevWhen; } renderAll(); toast("That change did not save. Try again.");
  });
  if(!quiet) toast(to==="approved"?"Approved":to==="dismissed"?"Dismissed":"Moved back to the inbox",function(){ if(S.view==="inbox") S.sel=id; decide(id,prev,true); });
}
function tick(id,done,quiet){
  var s=S.steps.filter(function(x){return x.id===id;})[0]; if(!s) return;
  if(!canWrite()){ toast("Changes cannot be saved from this view"); return; }
  s.done=done; pendingSteps[id]={done:done,t:Date.now()};
  writeDoc("steps/"+id,{done:done,doneAt:done?new Date().toISOString():""}).catch(function(){ delete pendingSteps[id]; s.done=!done; renderSteps(); toast("That change did not save. Try again."); });
  if(quiet){ renderSteps(); return; }
  var btn=document.querySelector('[data-tick="'+id+'"]'); if(btn) btn.parentNode.classList.add("done");
  setTimeout(renderSteps,420);
  toast("Step done",function(){ tick(id,false,true); });
}

/* ---------- trends ---------- */
var KINDS=["one owner, several sites","several owners","federated","single site"];
var KLAB=["Single coordinator","Multiple coordinators","Federated","Single site"];
var EVID={real:"Real run",emulated:"Emulated",simulated:"Simulated",reported:"Reported",claim:"Claim",deployment:"Deployment","not stated":"Evidence not stated"};
/* Two groups: a real run across the sites is Demonstrated; everything else points to pooled training without showing it, and is Indicative. */
function demo(r){ return r.ev==="real"; }
function evLabel(r){ return demo(r)?"Demonstrated":"Indicative"+(r.ev==="not stated"?"":" · "+EVID[r.ev]); }
var METRICS=[["fibre_km","Fibre"],["inter_site_bandwidth_gbps","Bandwidth between sites"],["gpus_in_cluster","Cluster size"],["cluster_power_mw","Power"],["sites_linked","Sites linked"],["nodes","Nodes"],["latency_ms","Latency"],["other","Other"]];
var BASIS=["deployment","measured","product claim","forecast","estimate"];
function num(v){ return typeof v==="number"&&isFinite(v)&&v>0?v:null; }
function cleanSources(a){ return (Array.isArray(a)?a:[]).filter(function(s){return s&&str(s.n)&&/^https?:\/\//.test(str(s.u));}).map(function(s){return {n:s.n,u:s.u,g:GRADE.test(s.g)?s.g:"Secondary"};}); }
/* Where each figure was read: the field, the sentence it was read from and the page, kept with the run. */
var QLAB={extent:"Training",params_b:"Parameters",tokens_b:"Tokens",gpus:"Accelerators",chips:"Chips",sites:"Sites",nodes:"Nodes",owners:"Owners",distance_km:"Distance",link_gbps:"Link",latency_ms:"Latency",efficiency_pct:"Efficiency",duration_days:"Duration",date:"Date",org:"Organisation",evidence:"Evidence",method:"Technical method",efficiencyNote:"Efficiency",linkNote:"Link",distanceNote:"Distance",latencyNote:"Latency",name:"Name",datePrecision:"Date"};
/* A quote may support several fields ("gpus/chips", "params_b, tokens_b") or carry a working remark ("note (workers)"): the label names the fields in words and drops the rest. */
var QLAB2={note:"Note",region:"Region",plain:"Summary",placed:"Sites"};
function qLabel(f){ var out=[]; String(f).split(/[\/,]/).forEach(function(p){ var k=p.trim().replace(/\s*\(.*\)\s*$/,"").split(/\s+/)[0], l=QLAB[k]||QLAB2[k]; if(l&&out.indexOf(l)<0) out.push(l); }); return out; }
function normQuotes(a){ return (Array.isArray(a)?a:[]).filter(function(x){ return x&&str(x.field)&&str(x.quote)&&/^https?:\/\//.test(str(x.url)); }).map(function(x){ return {f:x.field,l:qLabel(x.field),v:x.value==null?"":String(x.value),q:x.quote,u:x.url,n:str(x.n)}; }); }
/* Inbox items that propose a run, a rule or a company ("Run: …", "Rule: …", "Rule update: …", "Company: …", "Company update: …") are working material: once decided they stay in the Inbox and never show as news. */
function wfItem(it){ return /^(Run|Rule|Rule update|Company|Company update):\s/i.test(String(it&&it.title||"")); }
/* The quotes behind a run's figures, folded under "Read in the sources" with their count; a quote that backs several figures shows once, with all their labels.
   Opened once, it stays open for the rest of the visit, across runs and redraws; in the Inbox it is open. */
var QOPEN=false;
/* Text copied from web pages can carry spaces left by the page's markup ("Run 003 , Crucible", "( v1 )"): they are
   closed up for reading; the words themselves stay as the source has them. */
/* Where a quotation ends with our note on where it was read ("byline of the post", "page metadata", "Figure 1 labels"),
   the note stands after the closing mark, so the quotation holds only the source's words. */
function qRem(t){ var m=String(t).match(/^([\s\S]*?)\s*\(((?:page dated|page metadata|byline of the post|[A-Z][A-Za-z ]* byline|Figure \d+ labels?)[^)]*)\)\s*$/); return m?[m[1],m[2]]:[t,""]; }
function qTidy(t){ return String(t).replace(/\s+([,.;:!?)\]])/g,"$1").replace(/([(\[])\s+/g,"$1"); }
function quotesHtml(r,open){ var q=r.quotes||[]; if(!q.length) return "";
  var host=function(u){ try{ return new URL(u).hostname.replace(/^www\./,""); }catch(e){ return u; } };
  var m=[], by={};
  q.forEach(function(x){ var k=x.q+"\u0000"+x.u, L=Array.isArray(x.l)?x.l:qLabel(x.f||"");
    if(by[k]){ L.forEach(function(l){ if(by[k].l.indexOf(l)<0) by[k].l.push(l); }); return; }
    by[k]={l:L.slice(),q:x.q,u:x.u,n:x.n}; m.push(by[k]); });
  return '<details class="rqd"'+(open||QOPEN?' open':'')+'><summary class="mlab" data-mquotes="">Read in the sources<span class="n">'+m.length+'</span>'+CHEV+'</summary><ul class="rquotes">'+m.map(function(x){ return '<li>'+(x.l.length?'<span class="rq-f">'+x.l.map(function(l){ return termLabel(l); }).join(" · ")+'</span>':"")+'<q>'+esc(qTidy(qRem(x.q)[0]))+'</q>'+(qRem(x.q)[1]?'<span class="rq-w">'+esc(qRem(x.q)[1])+'</span>':'')+'<a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.n||host(x.u))+'</a></li>'; }).join("")+'</ul></details>'; }
document.addEventListener("toggle",function(e){ var d=e.target; if(d&&d.classList&&d.classList.contains("rqd")&&!d.closest("#v-inbox")) QOPEN=d.open; },true);
function normRun(d){
  if(!d||!str(d.id)||!str(d.name)||d.scope==="out"||(d.scope==="pending"&&!normRun.all)) return null;
  return {id:d.id,pend:d.scope==="pending",quotes:normQuotes(d.quotes),name:str(d.name).replace(/(\d) (km|Gbps|Mbps|ms|MW|GW|B|T)\b/g,"$1\u00a0$2"),added:str(d.added),org:str(d.org),date:/^\d{4}-\d{2}-\d{2}$/.test(str(d.date))?d.date:"",prec:str(d.datePrecision),k:KINDS.indexOf(d.kind),region:str(d.region),params:num(d.params_b),tokens:num(d.tokens_b),gpus:num(d.gpus),chips:str(d.chips),mixed:d.mixedChips===true,sites:num(d.sites),nodes:num(d.nodes),owners:num(d.owners),dist:num(d.distance_km),distNote:str(d.distanceNote),link:num(d.link_gbps),linkNote:str(d.linkNote),eff:num(d.efficiency_pct),effFloor:d.efficiencyFloor===true,effNote:str(d.efficiencyNote),days:num(d.duration_days),method:str(d.method),plain:str(d.plain),self:d.selfReported===true,ev:EVID[d.evidence]?d.evidence:"not stated",note:str(d.note),dev:str(d.dev),sources:cleanSources(d.sources),software:str(d.software),mesh:/^(pair|star|ring|mesh|none)$/.test(d.mesh)?d.mesh:"",x:/^(full|test)$/.test(d.extent)?d.extent:"",xn:str(d.extentNote),lat:num(d.latency_ms),latNote:str(d.latencyNote),placed:(Array.isArray(d.placed)?d.placed:[]).filter(function(p){return p&&str(p.site);}).map(function(p){return {site:p.site,at:str(p.at)};})};
}
/* Frontier models from Epoch AI's database, for comparison in Trends only: sizes the developers state. */
function normFront(d){ if(!d||!str(d.id)||!str(d.name)||num(d.params_b)===null||!/^\d{4}-\d{2}-\d{2}$/.test(str(d.date))) return null; return {id:d.id,name:d.name,org:str(d.org),date:d.date,prec:"day",params:d.params_b,sources:cleanSources(d.sources)}; }
function normFig(d){
  if(!d||!str(d.id)||!str(d.subject)||num(d.value)===null) return null;
  var m=METRICS.map(function(x){return x[0];}).indexOf(d.metric);
  return {id:d.id,subject:d.subject,value:d.value,unit:str(d.unit),m:m<0?METRICS.length-1:m,basis:BASIS.indexOf(d.basis)>=0?d.basis:"estimate",date:/^\d{4}-\d{2}-\d{2}$/.test(str(d.date))?d.date:"",prec:str(d.datePrecision),note:str(d.note),self:d.selfReported===true,sources:cleanSources(d.sources),say:str(d.say)};
}
/* A figure's value and unit, or its words where a number reads oddly ("One third of ..."). */
function figVal(f,sm){ return f.say?esc(f.say):fmtN(f.value)+' '+(sm?'<small>'+esc(f.unit)+'</small>':esc(f.unit)); }
/* Estimates, always marked: chip count times a datasheet figure, for runs on one named chip type whose NVIDIA datasheet was read.
   Peak dense BF16 or FP16 tensor TFLOPS (half the sparsity figure where only that is given) and maximum board power in watts, SXM where a part comes in several forms. */
var CHIPS=[[/\bH100\b/i,"H100",989.5,700,"https://www.nvidia.com/en-us/data-center/h100/"],[/\bH200\b/i,"H200",989.5,700,"https://www.nvidia.com/en-us/data-center/h200/"],[/\bA100\b/i,"A100",312,400,"https://www.nvidia.com/en-us/data-center/a100/"],[/\bL40S\b/i,"L40S",362.05,350,"https://www.nvidia.com/en-us/data-center/l40s/"],[/\bL4\b/i,"L4",121,72,"https://www.nvidia.com/en-us/data-center/l4/"],[/\bT4\b/i,"T4",65,70,"https://www.nvidia.com/en-us/data-center/tesla-t4/"]];
var OTHER=/\b(RTX|GTX|V100|A800|H800|A40|A4000|Ascend|MI\d+\w*|Instinct|AMD|Intel|Max \d+|Data Center GPU|TPU|B200|B300|GB200|GB300|Gaudi|consumer|mixed|heterogeneous)\b/i;
function chipOf(r){ if(!r.gpus||!r.chips||r.mixed||OTHER.test(r.chips)) return null; var hit=CHIPS.filter(function(c){ return c[0].test(r.chips); }); return hit.length===1?hit[0]:null; }
function h100eq(r){ var c=chipOf(r); return c?r.gpus*c[2]/989.5:0; }
function powerW(r){ var c=chipOf(r); return c?r.gpus*c[3]:0; }
function fmtPower(w){ return w>=1e9?sig4(w/1e9)+" GW":w>=1e6?sig4(+(w/1e6).toFixed(2))+" MW":w>=1e3?fmtN(Math.round(w/1e3))+" kW":Math.round(w)+" W"; }
function estLink(id){ return '<a class="est" href="#knowledge/methods/'+id+'" aria-label="Estimated. How this is estimated"><span>est.</span></a>'; }
function sig4(x){ return +x.toPrecision(4); }
/* Terms with a Concept entry are tappable in run text. A tap opens the short definition in place, with a link to the full entry;
   without the script the link opens the entry itself. Each term is linked once per passage, longest match first. */
var GLX={sig:null,re:null,by:{}};
/* Words too common to underline in running text; they are tappable as figure labels only. */
var GLOSS_LABEL_ONLY={site:1,owner:1};
/* Figure labels that open a basic term: run tiles, facts, Compare and the notes under figures. */
var TERMLBL={"Model size":"parameter","Parameters":"parameter","parameters":"parameter","Tokens":"token","training tokens":"token","Chips":"accelerator","Accelerators":"accelerator","Sites":"site","Nodes":"node","Owners":"owner","Link":"bandwidth","Bandwidth":"bandwidth","Latency":"latency","Efficiency":"efficiency","Power":"power","Power, est.":"power"};
/* A pointer resting on a term shows its short definition; a tap opens it in place. */
function glTitle(c){ var t=c&&(c.short||firstSentence(c.def)); return t?' title="'+esc(t)+'"':''; }
function termLabel(l,id){ id=id||TERMLBL[l]; var c=id&&(S.concepts||[]).filter(function(x){ return x.id===id; })[0]; return c?'<a class="gl" href="#knowledge/concepts/'+encodeURIComponent(id)+'" data-gl="'+esc(id)+'"'+glTitle(c)+'>'+esc(l)+'</a>':esc(l); }
/* A count with its unit as a term, for the short fact lines under a run's name: "303 owners", the word opening its definition. */
/* An efficiency as the source states it: "over 96%" where the source gives a minimum. */
function effVal(r){ return (r.effFloor?"over ":"")+sig4(r.eff)+"%"; }
function factTerm(n,one,many,id){ var v=parseFloat(String(n).replace(/,/g,"")); return '<span class="nw">'+esc(String(n))+' '+termLabel(v===1?one:many,id)+'</span>'; }
function glossIndex(){
  var cs=S.concepts||[], sig=cs.map(function(c){ return c.id+":"+c.term+":"+(c.aka||[]).join("|"); }).join(",");
  if(GLX.sig===sig) return GLX;
  var terms=[], by={};
  cs.forEach(function(c){
    if(GLOSS_LABEL_ONLY[c.id]) return;
    var forms=[c.term].concat(c.aka||[]);
    if(/ parallelism$/i.test(c.term)) forms.push(c.term.replace(/ parallelism$/i,"-parallel"));
    forms.forEach(function(t){ t=String(t||"").trim(); if(t.length<2) return; var key=t.length<=5?t:t.toLowerCase(); if(by[key]) return; by[key]=c.id; terms.push(t); });
  });
  terms.sort(function(a,b){ return b.length-a.length; });
  var rx=function(t){ return t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/[-\s]+/g,"[-\\s]?"); };
  GLX={sig:sig,by:by,re:terms.length?new RegExp("(^|[^A-Za-z0-9-])((?:"+terms.map(rx).join("|")+")s?)(?![A-Za-z0-9])","gi"):null,terms:terms};
  return GLX;
}
function glossId(m){
  var id=glossId1(m); return id||(/s$/i.test(m)?glossId1(m.slice(0,-1)):"");
}
function glossId1(m){
  var by=GLX.by, k=m.length<=5?m:m.toLowerCase();
  if(by[k]) return by[k];
  var n=m.toLowerCase().replace(/[-\s]+/g,""), hit=GLX.terms.filter(function(t){ return (t.length<=5?t===m:t.toLowerCase().replace(/[-\s]+/g,"")===n); })[0];
  return hit?by[hit.length<=5?hit:hit.toLowerCase()]:"";
}
function gloss(text){
  var s=String(text||""), ix=glossIndex(); if(!ix.re) return esc(s);
  var out="", last=0, used={}; ix.re.lastIndex=0;
  s.replace(ix.re,function(all,pre,term,off){
    var id=glossId(term), at=off+pre.length;
    if(!id||used[id]||(term.replace(/s$/,"").length<=5&&!ix.by[term]&&!ix.by[term.replace(/s$/,"")])) return all;
    used[id]=1; out+=esc(s.slice(last,at))+'<a class="gl" href="#knowledge/concepts/'+encodeURIComponent(id)+'" data-gl="'+esc(id)+'"'+glTitle((S.concepts||[]).filter(function(x){ return x.id===id; })[0])+'>'+esc(term)+'</a>'; last=at+term.length; return all;
  });
  return out+esc(s.slice(last));
}
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("a.gl[data-gl]"); if(!a||e.metaKey||e.ctrlKey||e.shiftKey) return;
  var c=(S.concepts||[]).filter(function(x){ return x.id===a.getAttribute("data-gl"); })[0]; if(!c) return;
  e.preventDefault();
  var dt=a.closest("dt"), grid=a.closest(".mkey,.mfigs,.mcmp,.board header"), box, inside;
  if(dt&&dt.nextElementSibling){ box=dt.nextElementSibling; inside=true; }
  else if(grid){ box=grid; inside=false; }
  else { box=a.closest("dd,li")||a.closest("p")||a.parentNode; inside=box.tagName==="DD"||box.tagName==="LI"; }
  var old=inside?box.querySelector(":scope>.gdef"):(box.nextElementSibling&&box.nextElementSibling.classList.contains("gdef")?box.nextElementSibling:null);
  Array.prototype.forEach.call(document.querySelectorAll("a.gl[aria-expanded=true]"),function(x){ if(x.closest("dd,li,p")===a.closest("dd,li,p")) x.setAttribute("aria-expanded","false"); });
  if(old){ var same=old.getAttribute("data-gl")===c.id; old.parentNode.removeChild(old); if(same) return; }
  /* One definition open at a time: opening another closes the rest. */
  glClose();
  var card=document.createElement(inside?"span":"div"); card.className="gdef"; card.setAttribute("data-gl",c.id); card.setAttribute("role","note");
  card.innerHTML='<b>'+esc(c.term)+'</b> '+esc(c.short||firstSentence(c.def))+' <a href="#knowledge/concepts/'+encodeURIComponent(c.id)+'">Full entry</a>';
  if(inside) box.appendChild(card); else box.parentNode.insertBefore(card,box.nextSibling);
  a.setAttribute("aria-expanded","true");
});
/* An open sheet (filters, Cite, What is this tracker?) holds the keyboard: Tab and Shift-Tab cycle inside it. */
function openSheet(){ var o=Array.prototype.filter.call(document.querySelectorAll(".mfilt.on,#fbSheet"),function(m){ return !m.hidden&&getComputedStyle(m).display!=="none"&&!!m.getClientRects().length; }); return o.length?o[o.length-1]:null; } /* a sheet fading out no longer counts */
document.addEventListener("keydown",function(e){ if(e.key!=="Tab") return; var m=openSheet(); if(!m) return;
  var f=Array.prototype.filter.call(m.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'),function(x){ return x.offsetParent!==null; }); if(!f.length) return;
  var a=document.activeElement, i=f.indexOf(a);
  if(i<0){ e.preventDefault(); f[0].focus(); } else if(e.shiftKey&&i===0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } });
function glClose(){ Array.prototype.forEach.call(document.querySelectorAll(".gdef"),function(g){ g.parentNode.removeChild(g); }); Array.prototype.forEach.call(document.querySelectorAll("a.gl[aria-expanded=true]"),function(x){ x.setAttribute("aria-expanded","false"); }); }
/* In the public build "Full method" in the footers opens its Method tab. */
if(document.documentElement.classList.contains("public")) Array.prototype.forEach.call(document.querySelectorAll('.sig a[href="#knowledge/methods"]'),function(a){ a.setAttribute("href","#method"); });
/* On the Method tab itself, Full method goes back to the top of the method. */
document.addEventListener("click",function(e){ var a=e.target.closest&&e.target.closest('.sig a[href="#method"]'); if(!a||S.view!=="method") return; e.preventDefault(); var v=$("v-method"), rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; try{ v.scrollTo({top:0,behavior:rm?"auto":"smooth"}); }catch(x){ v.scrollTop=0; } });
/* Escape closes an open definition first, before it closes the run or entry it sits in. */
window.addEventListener("keydown",function(e){ if(e.key!=="Escape"||openSheet()||!document.querySelector(".gdef")) return; e.preventDefault(); e.stopImmediatePropagation(); glClose(); },true);
/* A tap anywhere else closes an open definition. */
document.addEventListener("click",function(e){ if(!e.target.closest||e.target.closest("a.gl[data-gl],.gdef")) return; if(document.querySelector(".gdef")) glClose(); });
function fmtN(v){
  if(v>=1e15){ var e=Math.floor(Math.log(v)/Math.LN10+1e-9), mnt=sig4(v/Math.pow(10,e)); return (mnt===1?"":mnt+" × ")+"10"+String(e).replace(/\d/g,function(c){return "⁰¹²³⁴⁵⁶⁷⁸⁹".charAt(+c);}); }
  return (v>=1000?Math.round(v):sig4(v)).toLocaleString("en-GB",{maximumFractionDigits:4});
}
function fmtParams(b){ return b>=1000?sig4(b/1000)+"T":b>=1?sig4(b)+"B":b>=.001?sig4(b*1000)+"M":sig4(b*1e6)+"K"; }
/* A derived figure (parameters per Gbps) to three significant figures, as it is a ratio and not a stated value. */
function fmtParams3(b){ var t=function(x){ return +x.toPrecision(3); }; return b>=1000?t(b/1000)+"T":b>=1?t(b)+"B":b>=.001?t(b*1000)+"M":t(b*1e6)+"K"; }
function fmtTokens(b){ return b>=1000?sig4(b/1000)+" trillion":b>=1?sig4(b)+" billion":sig4(b*1000)+" million"; }
function fmtLink(g){ return g>=1000?sig4(g/1000)+" Tbps":g>=1?sig4(g)+" Gbps":sig4(g*1000)+" Mbps"; }
function fmtDate(x){ if(!x.date) return "Undated"; var p=x.date.split("-"); return x.prec==="year"?p[0]:x.prec==="month"?MONTHS[+p[1]-1]+" "+p[0]:(+p[2])+" "+MONTHS[+p[1]-1]+" "+p[0]; }
function kdot(k){ return '<i class="kd" style="--c:var(--k'+(k<0?3:k)+')"></i>'; }
function trRuns(){ return S.runs.filter(function(r){return (!S.trReal||r.ev==="real")&&extOk(r);}); }
/* Training, 2 December 2026: a full training run trained a model to the end its source states; a test run ran briefly across the sites to measure speed or stability. */
var XLAB={full:"Full training run",test:"Test run"};
function extOk(r){ return !S.trExt||r.x===S.trExt; }
function xChip(r){ return r.x?'<span class="chip xchip">'+XLAB[r.x]+'</span>':""; }
function runChips(r){
  return '<span class="meta">'+(r.k>=0?'<span class="mtag">'+kdot(r.k)+KLAB[r.k]+'</span>':"")+'<span class="chip '+(r.ev==="real"?"primary":"ind")+'">'+evLabel(r)+'</span>'+xChip(r)+(r.self?'<span class="chip">Self-reported</span>':"")+(r.mixed?'<span class="chip">Mixed chips</span>':"")+'</span>';
}
function runFacts(r){
  var f=[];
  if(r.params) f.push(["Model size",fmtParams(r.params)+" parameters"]);
  if(r.tokens) f.push(["Tokens",fmtTokens(r.tokens)]);
  if(r.gpus||r.chips) f.push(["Chips",(r.gpus?fmtN(r.gpus):"")+(r.gpus&&r.chips?" \u00d7 ":"")+r.chips]); /* "3,072 × NVIDIA GPUs": a count and a kind, not a list */
  if(r.sites) f.push(["Sites",fmtN(r.sites)]);
  if(r.nodes) f.push(["Nodes",fmtN(r.nodes)]);
  if(r.owners) f.push(["Owners",fmtN(r.owners)]);
  if(r.dist) f.push(["Distance",fmtN(Math.round(r.dist))+" km"+(r.distNote?". "+r.distNote:"")]);
  if(r.link||r.linkNote) f.push(["Link",(r.link?fmtLink(r.link):"")+(r.link&&r.linkNote?". ":"")+r.linkNote]);
  if(r.eff||r.effNote) f.push(["Efficiency",(r.eff?effVal(r):"")+(r.eff&&r.effNote?". ":"")+r.effNote]);
  if(powerW(r)) f.push(["Power",esc(fmtPower(powerW(r))+" for the accelerators ")+estLink("power"),1]);
  if(r.x) f.push(["Training",XLAB[r.x]+(r.xn?": "+r.xn:"")]);
  if(r.days) f.push(["Duration",plural(r.days,"day")]);
  if(r.method) f.push(["Technical method",gloss(r.method.charAt(0).toUpperCase()+r.method.slice(1)),1]);
  return f.length?'<dl class="facts">'+f.map(function(x){return '<dt>'+termLabel(x[0])+'</dt><dd>'+(x[2]?x[1]:esc(x[1]))+'</dd>';}).join("")+'</dl>':"";
}
function runBody(r){
  return runChips(r)+(r.plain?'<p class="plain">'+gloss(r.plain)+'</p>':"")+runFacts(r)+(r.note?'<p>'+gloss(r.note)+'</p>':"")+quotesHtml(r)+sourcesHtml(r);
}
function headline(r){
  var a=[];
  if(r.params) a.push(fmtParams(r.params)+" parameters");
  if(r.dist) a.push(fmtN(Math.round(r.dist))+" km");
  if(r.eff) a.push(effVal(r)+" efficiency");
  if(r.sites&&a.length<3) a.push(plural(r.sites,"site"));
  return a.join(", ");
}

/* ---------- Policy: laws, rules and programmes that matter for pooled compute ---------- */
var JUR={EU:"EU",US:"US","US-CA":"California","US-NY":"New York",CN:"China",UK:"UK",KR:"South Korea",JP:"Japan",IN:"India",Global:"Global"};
function normRule(d){
  if(!d||!str(d.id)||!str(d.title)) return null;
  var arr=function(a){ return Array.isArray(a)?a:[]; }, dt=d.dates&&typeof d.dates==="object"?d.dates:{};
  return {id:d.id,title:d.title,short:str(d.short),jur:str(d.jurisdiction),inst:str(d.instrument),status:str(d.status),dates:dt,relevance:str(d.relevance),pooled:str(d.pooled),treat:/^(explicit|limits)$/.test(d.treat)?d.treat:"",pq:d.pooledQuote&&str(d.pooledQuote.quote)?{ref:str(d.pooledQuote.ref),q:d.pooledQuote.quote,u:str(d.pooledQuote.url)}:null,
    thresholds:arr(d.thresholds).filter(function(t){return t&&str(t.what);}),provisions:arr(d.provisions).filter(function(p){return p&&str(p.quote);}),
    sources:arr(d.sources).filter(function(s){return s&&str(s.n)&&/^https?:\/\//.test(str(s.u));}).map(function(s){return {n:s.n,u:s.u,g:GRADE.test(s.g)?s.g:"Secondary"};}),devs:arr(d.devs).filter(str),note:str(d.note)};
}
function jurGroup(j){ return j==="EU"?"EU":/^US/.test(j)?"US":j==="CN"?"CN":j==="UK"?"UK":"other"; }
function polStatus(r){ var s=r.status.toLowerCase(); return /revoked|rescinded|expired|withdrawn/.test(s)?"gone":/proposed|negotiation|bill|draft|consultation|planned|announced/.test(s)||r.inst==="bill"||r.inst==="proposal"?"proposed":"force"; }
function isoDay(x){ var p=str(x).split("-"); return p.length===3&&MONTHS[+p[1]-1]?(+p[2])+" "+MONTHS[+p[1]-1]+" "+p[0]:str(x); }
function ruleYear(r){ var d=r.dates, x=str(d.inForce||d.adopted||d.applies||d.proposed||d.revoked); return x.slice(0,4); }
/* Powers of ten written 10^25 or 1e25 in the record read as 10 with a raised exponent. */
function escPow(s){ return esc(s).replace(/10\^(\d+)/g,'10<sup>$1</sup>').replace(/\b1e(\d+)\b/g,'10<sup>$1</sup>'); }
function ruleBody(r){
  var f=[], d=r.dates, L={proposed:"Proposed",adopted:"Adopted",inForce:"In force",applies:"Applies",revoked:"Revoked"};
  if(r.short&&r.title!==r.short) f.push(["Title",r.title]);
  if(r.inst) f.push(["Instrument",r.inst.charAt(0).toUpperCase()+r.inst.slice(1)]);
  Object.keys(L).forEach(function(k){ if(str(d[k])) f.push([L[k],isoDay(d[k])]); });
  if(r.pq) f.push(["Pooled compute","\u201C"+r.pq.q+"\u201D"+(r.pq.ref?" ("+r.pq.ref+")":"")]); /* the sentence itself stands under the title, so the row gives the text it rests on */
  r.thresholds.forEach(function(t){ f.push(["Threshold",t.what+(t.value?": "+t.value:"")+(t.ref?" ("+t.ref+")":"")]); });
  var cap=function(x){ x=String(x); return x.charAt(0).toUpperCase()+x.slice(1); }; /* every fact begins with a capital, whatever case the record holds */
  var h=(r.relevance?'<p>'+escPow(cap(r.relevance))+'</p>':"")+'<dl class="facts">'+f.map(function(x){return '<dt>'+esc(x[0])+'</dt><dd>'+escPow(cap(x[1]))+'</dd>';}).join("")+'</dl>';
  if(r.provisions.length) h+='<p class="pol-h">Provisions</p>'+r.provisions.map(function(p){ return '<blockquote class="pol-q">'+(p.ref?'<b>'+esc(p.ref)+'</b>':"")+(/[“"]/.test(p.quote)?'‘'+escPow(p.quote)+'’':'“'+escPow(p.quote)+'”')+(p.point?'<span>'+escPow(p.point)+'</span>':"")+'</blockquote>'; }).join("");
  var tl=r.devs.map(function(id){ return BY[id]; }).filter(function(x){ return x&&st(x)==="approved"&&!wfItem(x); }).sort(function(a,b){ return newsKey(a)<newsKey(b)?1:-1; }); /* newest event first, as in News */
  if(tl.length) h+='<p class="pol-h">News</p><ul class="pol-tl">'+tl.map(function(x){ return '<li><time>'+esc(x.when||x.found||"")+'</time><button type="button" class="link" data-rundb="'+esc(x.id)+'">'+esc(x.title)+'</button></li>'; }).join("")+'</ul>';
  return h+(r.note?'<p class="quiet">'+esc(r.note)+'</p>':"")+sourcesHtml(r);
}
function renderFigList(){
  var el=$("fgList"), list=S.figs.filter(function(f){ return (S.fgMetric===""||f.m===+S.fgMetric)&&(!S.fgBasis||f.basis===S.fgBasis); }).sort(function(a,b){return a.m-b.m||(a.date<b.date?1:a.date>b.date?-1:0);});
  var any=S.fgMetric!==""||S.fgBasis, open=keepOpen(el,"data-fig");
  var h='<div class="grp">'+(any?"Matching figures":"All figures")+' <span class="n">'+list.length+'</span>'+(any?'<button type="button" class="link" data-fgclear>Show all</button>':"")+'</div>';
  if(!list.length){ el.innerHTML=h+'<p class="empty">These filters leave the list empty.</p>'; return; }
  h+='<div class="ents">';
  list.forEach(function(f){
    var firm=f.basis==="deployment"||f.basis==="measured";
    h+='<details class="ent" data-fig="'+esc(f.id)+'"'+(open[f.id]?" open":"")+'><summary><span class="ent-s"><span><span class="fv n">'+figVal(f,1)+'</span><span class="t">'+esc(f.subject)+'</span><span class="meta"><span class="chip '+(firm?"primary":"")+'">'+f.basis.charAt(0).toUpperCase()+f.basis.slice(1)+'</span><span class="tp">'+METRICS[f.m][1]+'</span><span>'+fmtDate(f)+'</span></span></span>'+CHEV+'</span></summary><div class="ent-body">'+(f.note?'<p>'+esc(f.note)+'</p>':"")+sourcesHtml(f)+'</div></details>';
  });
  el.innerHTML=h+'</div>';
}
/* Scroll the view itself, never the page, so the tab bar stays put. */
function intoView(el,instant){ var v=el.closest(".view"); if(!v) return; var top=v.scrollTop+el.getBoundingClientRect().top-v.getBoundingClientRect().top-12; if(instant||!v.scrollTo) v.scrollTop=top; else v.scrollTo({top:top,behavior:"smooth"}); }
/* Opens an entry with its height animation, scrolls it into view and marks it briefly. */
function reveal(d){
  if(!d) return; var b=d.querySelector(":scope>.ent-body");
  if(!d.open){ d.open=true; if(b&&b.animate){ var h=b.offsetHeight; b.animate([{height:"0px",opacity:0},{height:h+"px",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.8,.2,1)"}); } }
  intoView(d); d.classList.remove("flash"); void d.offsetWidth; d.classList.add("flash"); setTimeout(function(){ d.classList.remove("flash"); },1600);
}
/* ---------- database ---------- */
function keepOpen(el,attr){ var o={}; Array.prototype.forEach.call(el.querySelectorAll("details[open]["+attr+"]"),function(d){ o[d.getAttribute(attr)]=1; }); return o; }
function renderWatch(){
  var el=$("watch");
  if(!S.loaded||(!S.questions.length&&!S.sources.length)){ el.innerHTML=""; return; }
  var open=keepOpen(el,"data-w"), h='<h2 class="h2">What the scan watches</h2><p class="sub">Standing questions get a sourced answer that the scan keeps current. The sources are where it looks each week.</p>';
  if(S.questions.length){
    h+='<div class="grp">Standing questions <span class="n">'+S.questions.length+'</span></div><div class="ents">';
    S.questions.forEach(function(q){
      h+='<details class="ent" data-w="'+esc(q.id)+'"'+(open[q.id]?" open":"")+'><summary><span class="ent-s"><span><span class="t">'+esc(q.q)+'</span><span class="meta">'+(q.topic?'<span class="tp">'+q.topic+'</span>':"")+'<span>'+(q.note?(dayMonth(q.updated)?"Answered "+dayMonth(q.updated):"Answered"):"Waiting for the first scan")+'</span></span></span>'+CHEV+'</span></summary>';
      h+='<div class="ent-body">'+(q.note?q.note.split(/\n+/).filter(function(p){return p.trim();}).map(function(p){return '<p>'+inline(p.trim())+'</p>';}).join(""):'<p class="quiet">The scan has not answered this yet.</p>')+'</div></details>';
    });
    h+='</div>';
  }
  if(S.sources.length){
    var ok=S.sources.filter(function(x){return x.ok===true;}).length, bad=S.sources.filter(function(x){return x.ok===false;}).length;
    var state=ok+bad?ok+" reachable"+(bad?", "+bad+" not reached":""):"first check pending";
    h+='<div class="grp">Sources <span class="n">'+S.sources.length+'</span></div><div class="ents"><details class="ent" data-w="sources"'+(open.sources?" open":"")+'><summary><span class="ent-s"><span><span class="t">Where the scan looks</span><span class="meta"><span>'+S.sources.length+" sources, "+state+'</span></span></span>'+CHEV+'</span></summary><div class="ent-body"><ul class="sources">';
    S.sources.forEach(function(x){
      h+='<li><a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.n)+'</a>'+(x.covers.length?'<span class="cov">'+x.covers.join(", ")+'</span>':"")+'<span class="chip '+(x.ok===true?"primary":x.ok===false?"conflict":"")+'">'+(x.ok===true?"Reachable":x.ok===false?"Not reached":"Not checked yet")+'</span></li>';
    });
    h+='</ul></div></details></div>';
  }
  el.innerHTML=h;
}

/* ---------- reports ---------- */
function chosen(){
  var period=$("period").value, inc=$("include").value;
  /* A saved post, such as the launch post, is not a periodic draft and does not move the start of the next one. */
  var last=(S.reports.filter(function(r){ return r.fmt!=="post"; })[0]||{}).date||"";
  return S.items.filter(function(it){
    var s=st(it);
    if(s==="dismissed"||wfItem(it)) return false; /* proposals of runs and rules are Inbox material, never news in a draft */
    if(inc==="approved"&&s!=="approved") return false;
    if(period==="since"&&last&&(it.decided||it.found)<=last) return false;
    return true;
  });
}
function listWords(a){ return a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:a[0]||""; }
function firstSentence(t){ var m=String(t).match(/^(.*?[.!?])(\s|$)/); return m?m[1]:String(t); }
function srcLinks(it){ return it.sources.length?it.sources.map(function(x){return "["+x.n+"]("+x.u+"), "+x.g.toLowerCase();}).join("; "):"source missing"; }
function compose(){
  var list=chosen(), today=longDate(new Date()), f=S.fmt;
  var title=(f==="letter"?"The Pooling Letter, ":f==="brief"?"Briefing notes, ":"Pooling update, ")+today;
  var md=f==="letter"?"# The Pooling Letter\n\n*Issue of "+today+", curated by Rafael Andersson Lipcsey*\n\n":f==="brief"?"# Briefing notes, "+today+"\n\n*Curated by Rafael Andersson Lipcsey*\n\n":"# Pooling update, "+today+"\n\n*Curated by Rafael Andersson Lipcsey*\n\n";
  if(!list.length){ md+=S.items.length?"This selection is empty. Approve developments in the inbox, or set the period to everything on record.":"The record is empty, so there is no draft to write yet."; return {title:title,md:md,count:0}; }
  var open=list.filter(function(it){return it.conflict;});
  var openMd=function(){ var o="## Open questions\n\n"; open.forEach(function(it){ o+="- "+(it.subject||it.title)+": "+it.conflict.map(function(c){return c.fig+(c.src?" ("+c.src+")":"");}).join(" against ")+".\n"; }); return o+"\n"; };
  if(f==="brief"){
    var ranked=list.slice().sort(function(a,b){ return (st(a)==="approved"?0:1)-(st(b)==="approved"?0:1); });
    md+="## Top lines\n\n"; ranked.slice(0,5).forEach(function(it){ md+="- "+it.title+(it.when?" ("+it.when+")":"")+".\n"; }); md+="\n";
    ["Regulation","Runs","Actors","Programmes","Hardware","Software",""].forEach(function(t){
      var g=list.filter(function(it){return it.topic===t;}); if(!g.length) return;
      md+="## "+(t||"Other")+"\n\n"; g.forEach(function(it){ md+="- **"+it.title+".** "+firstSentence(it.sum)+" "+srcLinks(it)+(st(it)==="new"?". Not yet approved.":".")+"\n"; }); md+="\n";
    });
    if(open.length) md+=openMd();
    var ans=S.questions.filter(function(q){return q.note;});
    if(ans.length){ md+="## If asked\n\n"; ans.forEach(function(q){ md+="- **"+q.q+"** "+firstSentence(q.note)+"\n"; }); md+="\n"; }
    return {title:title,md:md,count:list.length};
  }
  var used=TOPICS.concat([""]).filter(function(t){return list.some(function(it){return it.topic===t;});});
  md+=(f==="letter"?"This issue follows ":"This update covers ")+plural(list.length,"development")+" in how compute for AI is pooled.\n\n";
  used.forEach(function(t){
    md+="## "+(t||"Other")+"\n\n";
    list.filter(function(it){return it.topic===t;}).forEach(function(it){
      md+="### "+it.title+"\n\n"+[it.sum,it.why].filter(Boolean).join(" ")+"\n\n";
      md+="*Source: "+srcLinks(it)+(st(it)==="new"?". Not yet approved.":".")+"*\n\n";
    });
  });
  if(open.length) md+=openMd();
  md+=f==="letter"?"## Corrections\n\nReply to this letter if a figure here is wrong. Corrections run in the next issue.\n":"## Method\n\nEvery figure carries a named source. Conflicting sources are listed as open questions until one is confirmed.\n";
  return {title:title,md:md,count:list.length};
}
function inline(s){
  return esc(s).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>");
}
function mdToHtml(md){
  var out=[], ul=false;
  String(md).split(/\n/).forEach(function(line){
    var l=line.trim();
    if(/^[-*] /.test(l)){ if(!ul){out.push("<ul>");ul=true;} out.push("<li>"+inline(l.slice(2))+"</li>"); return; }
    if(ul){ out.push("</ul>"); ul=false; }
    if(!l) return;
    if(/^### /.test(l)) out.push("<h3>"+inline(l.slice(4))+"</h3>");
    else if(/^## /.test(l)) out.push("<h2>"+inline(l.slice(3))+"</h2>");
    else if(/^# /.test(l)) out.push("<h1>"+inline(l.slice(2))+"</h1>");
    else if(/^\*Source:/.test(l)) out.push('<p class="src">'+inline(l.replace(/^\*|\*$/g,""))+"</p>");
    else out.push("<p>"+inline(l)+"</p>");
  });
  if(ul) out.push("</ul>");
  return out.join("");
}
function plain(md){ return md.replace(/^#{1,3} /gm,"").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,"$1 ($2)").replace(/\*\*?/g,""); }
function showDraft(d,note,polished){ S.draft=d; S.polished=!!polished; S.dirty=false; $("paper").innerHTML=mdToHtml(d.md); $("draftNote").textContent=note||""; }
function writeDraft(){ var d=compose(); showDraft(d,d.count?plural(d.count,"item"):""); }
function renderArchive(){
  $("archCard").hidden=!S.reports.length;
  $("archCount").textContent=S.reports.length||"";
  $("arch").className=S.reports.length?"arch":"";
  $("arch").innerHTML=S.reports.length?S.reports.slice(0,20).map(function(a){return '<button type="button" data-arch="'+esc(a.id)+'">'+esc(a.title)+'<small>Saved '+esc(longDate(new Date(a.date)))+'</small></button>';}).join(""):'<p class="arch-empty">A saved draft is kept here. The next one then covers only what is new since.</p>';
}
function copy(text,msg){
  /* Where the clipboard is refused, an older route is tried; failing that, the toast says where the link can be found. */
  var old=function(){ var ok=false; try{ var ta=document.createElement("textarea"); ta.value=text; ta.setAttribute("readonly",""); ta.style.cssText="position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); ok=document.execCommand("copy"); ta.remove(); }catch(e){} return ok; };
  var fail=function(){ if(old()) toast(msg); else toast(/^https?:|^file:/.test(text)?"Copying was blocked. The address bar holds the link.":"Copying was blocked. Select the text and copy it by hand."); };
  try{ navigator.clipboard.writeText(text).then(function(){toast(msg);},fail); }catch(e){ fail(); }
}
function saveReport(){
  if(!S.draft) return;
  if(!S.draft.count){ toast("An empty draft cannot be saved"); return; }
  if(!canWrite()){ toast("Drafts cannot be saved from this view"); return; }
  var btn=$("saveBtn"); if(btn.disabled) return; btn.disabled=true;
  db.collection("reports").add({title:S.draft.title,date:new Date().toISOString(),md:S.draft.md,count:S.draft.count,fmt:S.fmt}).then(function(){ toast("Draft saved"); },function(){ toast("The draft did not save. Try again."); }).then(function(){ btn.disabled=false; });
}

/* Claude writes the polished version on request. The page works without it. */
var sample=null;
function wireSample(tries){
  if(SNAP) return;
  if(!window.claude||typeof window.claude.use!=="function"){ if(tries>0) setTimeout(function(){wireSample(tries-1);},700); return; }
  window.claude.use("sample").then(function(sm){ if(sm){ sample=sm; $("polishBtn").hidden=false; } },function(){});
}
function polish(){
  if(!sample||!S.draft||!S.draft.count||S.busy) return;
  S.busy=true; var btn=$("polishBtn"); btn.disabled=true; btn.textContent="Writing";
  var base=S.draft, f=S.fmt;
  var prompt="You are editing "+(f==="letter"?"a Substack post":f==="brief"?"briefing notes that a principal will speak from":"an update report")+" for a specialist readership in AI policy, research and infrastructure investment. Rewrite the draft below into its finished form.\n\nRules:\n- Use only the facts in the draft. Add no figures, names, dates or claims.\n- Keep every source link exactly as given, next to the claim it supports.\n- Keep the Markdown structure of the draft: one # title and the same ## sections.\n- "+(f==="letter"?"Give it a specific title and a one-line subtitle in italics. Open with a short paragraph that tells the reader what changed and why it matters, then let each section read as connected prose.":f==="brief"?"Keep it as bullets. Strongest point first, one or two sentences per bullet, each bullet able to stand alone when read aloud.":"Keep it tight: each item states what happened, then why it matters, in two to four sentences.")+"\n- Precise specialist register. British spelling. Explain an organisation or programme in a few words the first time it appears.\n- Never use em dashes. Do not start a sentence with Nothing, No one or None. No colon lead-ins such as 'The takeaway:'. No stock phrases.\n- Mark anything listed under open questions as unconfirmed.\n- Return Markdown only.\n\nDraft:\n\n"+base.md;
  sample(prompt,{modelTier:"default",onText:function(e){ if(e&&e.text) $("paper").innerHTML=mdToHtml(e.text); }}).then(function(r){
    if(r&&r.text) showDraft({title:base.title,md:r.text,count:base.count},"Polished by Claude from the same record",true);
    else $("paper").innerHTML=mdToHtml(base.md);
  },function(err){
    $("paper").innerHTML=mdToHtml(base.md);
    if(err&&err.code==="not_granted"){ btn.hidden=true; toast("Claude is not available on this page. The draft stays as it is."); }
    else toast(err&&err.code==="rate_limited"?"Claude is busy. Try again in a minute.":"The polished version did not arrive. The draft stays as it is.");
  }).then(function(){ S.busy=false; btn.disabled=false; btn.textContent="Polish with Claude"; });
}

/* ---------- shell ---------- */
var toastT;
function hideToast(){ clearTimeout(toastT); $("toast").classList.remove("on"); }
function toast(msg,undo){
  var t=$("toast"); t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button" id="undoBtn">Undo</button>':"");
  t.classList.add("on"); clearTimeout(toastT);
  if(undo) $("undoBtn").onclick=function(e){ e.stopPropagation(); hideToast(); undo(); };
  toastT=setTimeout(hideToast,undo?3200:2200);
}
/* Appearance: Light for everyone by default, whatever the device is set to, and Dark when chosen with the button at the end of the header.
   Every visit opens light: Dark is kept only for this tab (sessionStorage), never across visits; the page's colours follow data-theme on the root, and the map and the corridor repaint on "dtt-theme".
   A host page that sets its own theme is overruled, so the tracker stays light unless Dark was chosen here. */
var THEME={word:{light:"Light",dark:"Dark"},
  icon:{light:'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="3.4"/><path d="M9 1.8v1.6M9 14.6v1.6M1.8 9h1.6M14.6 9h1.6M3.9 3.9l1.1 1.1M13 13l1.1 1.1M3.9 14.1 5 13M13 5l1.1-1.1"/></svg>',
    dark:'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M14.8 11.2A6.3 6.3 0 0 1 6.8 3.2a6.3 6.3 0 1 0 8 8z"/></svg>'}};
function themeNow(){ try{ return sessionStorage.getItem("dtt-theme")==="dark"?"dark":"light"; }catch(e){ return document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light"; } }
function themeBtnSync(){ var b=$("themeBtn"); if(!b) return; var t=themeNow(), nx=t==="dark"?"light":"dark";
  if(b._t!==t){ b._t=t; b.innerHTML=""; b.setAttribute("data-mode",t); } /* drawn as on Accelerate Europe's other trackers: a ring, filled in dark (ae.css) */
  var l="Appearance: "+THEME.word[t]+". Switch to "+THEME.word[nx]; b.setAttribute("aria-label",l); b.title=l; }
function themeApply(t,say){
  try{ if(t==="dark") sessionStorage.setItem("dtt-theme","dark"); else sessionStorage.removeItem("dtt-theme"); }catch(e){}
  document.documentElement.setAttribute("data-theme",t);
  themeBtnSync(); try{ window.dispatchEvent(new Event("dtt-theme")); }catch(e){}
  if(say) toast(THEME.word[t]+" appearance"); }
document.addEventListener("click",function(e){ if(!e.target.closest("[data-themecycle]")) return; themeApply(themeNow()==="dark"?"light":"dark",true); });
/* A host that sets another theme later is overruled. */
try{ new MutationObserver(function(){ var r=document.documentElement, t=themeNow(); if(r.getAttribute("data-theme")!==t) r.setAttribute("data-theme",t); }).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]}); }catch(e){}
themeBtnSync();
(function(){
  var t=$("toast"), x=0, y=0, down=false;
  t.addEventListener("click",function(e){ if(e.target.id!=="undoBtn") hideToast(); });
  t.addEventListener("pointerdown",function(e){ down=true; x=e.clientX; y=e.clientY; });
  t.addEventListener("pointermove",function(e){ if(down&&(Math.abs(e.clientX-x)>18||Math.abs(e.clientY-y)>12)){ down=false; hideToast(); } });
  t.addEventListener("pointerup",function(){ down=false; }); t.addEventListener("pointercancel",function(){ down=false; });
})();
function refreshDraft(){
  if(S.view!=="reports") return;
  if(!S.draft||(S.dirty&&!S.polished)) writeDraft();
  else if(S.dirty&&S.polished) $("draftNote").textContent="The record changed after this draft was written";
}
/* The footer gives the date of the newest entry in the record. */
function asofIso(){ var d=SNAP&&SNAP.asof?String(SNAP.asof).slice(0,10):""; if(!d) (S.runs||[]).forEach(function(r){ if(/^\d{4}-\d{2}-\d{2}/.test(r.added||"")&&r.added>d) d=r.added.slice(0,10); }); return d; }
function asofText(){ var d=asofIso(); return d?(+d.slice(8,10))+" "+MONTHS[+d.slice(5,7)-1]+" "+d.slice(0,4):""; }
function sigDate(){ var t=asofText();
  Array.prototype.forEach.call(document.querySelectorAll("[data-sasof]"),function(el){ el.textContent=t; var w=el.closest(".sasof"); if(w) w.hidden=!t; }); }
/* Cite: the footers' Cite and a run's quotation mark open one sheet with the citation as text or BibTeX. */
var CITE_URL="https://distributed-training.accelerate-europe.org/"; /* the address colleagues and readers open; citations link to it (and a run to #map/<id>) */
var CITE={run:"",fmt:"text",from:null,t:0};
function citeParts(){
  var d=asofIso(), date=asofText(), yr=d?d.slice(0,4):"n.d.", r=CITE.run?(S.runs||[]).filter(function(x){return x.id===CITE.run;})[0]:null;
  var url=CITE_URL?CITE_URL+(r?"#map/"+encodeURIComponent(r.id):""):"";
  return {r:r,date:date,yr:yr,url:url};
}
function citeText(){ var c=citeParts(), by="Curated by Rafael Andersson Lipcsey.";
  return "Accelerate Europe ("+c.yr+"). "+(c.r?"“"+c.r.name+"”, in Distributed Training Tracker":"Distributed Training Tracker")+(c.date?", data as of "+c.date:"")+". "+by+(c.url?" "+c.url:""); }
function bibEsc(s){ return String(s).replace(/[\\{}]/g,"").replace(/([&%$#_])/g,"\\$1"); }
function citeBib(){ var c=citeParts(), key="acceleurope_dtt_"+(c.r?String(c.r.id).replace(/[^A-Za-z0-9]+/g,"_"):c.yr.replace(/\W/g,""));
  var f=[["author","{Accelerate Europe}"],["title",c.r?"{"+bibEsc(c.r.name)+"}":"{Distributed Training Tracker}"]];
  if(c.url){ f.push(["howpublished","\\url{"+c.url+"}"]); f.push(["url",c.url]); }
  f.push(["note",(c.r?"In Distributed Training Tracker. ":"")+(c.date?"Data as of "+c.date+". ":"")+"Curated by Rafael Andersson Lipcsey"]);
  if(/^\d{4}$/.test(c.yr)) f.push(["year",c.yr]);
  return "@misc{"+key+",\n"+f.map(function(x){ return "  "+x[0]+" = {"+x[1]+"}"; }).join(",\n")+"\n}"; }
function citeRender(){ var o=$("citeOut"), bib=CITE.fmt==="bib"; o.textContent=bib?citeBib():citeText(); o.className="cite-out"+(bib?" bib":"");
  Array.prototype.forEach.call(document.querySelectorAll("[data-citef]"),function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-citef")===CITE.fmt)); });
  var b=$("citeCopy"); clearTimeout(CITE.t); b.textContent="Copy"; }
function openCite(run,from){ var m=$("citeSheet"); CITE.run=run||""; CITE.from=from||null; citeRender(); m.hidden=false; requestAnimationFrame(function(){ m.classList.add("on"); }); $("citeCopy").focus({preventScroll:true}); }
function closeCite(){ var m=$("citeSheet"); if(!m||m.hidden) return; m.classList.remove("on"); setTimeout(function(){ if(!m.classList.contains("on")) m.hidden=true; },220); var f=CITE.from; CITE.from=null; if(f&&document.contains(f)) f.focus({preventScroll:true}); }
function citeCopy(){ var text=$("citeOut").textContent, b=$("citeCopy");
  var done=function(){ b.textContent="Copied"; clearTimeout(CITE.t); CITE.t=setTimeout(function(){ b.textContent="Copy"; },1600); };
  var hand=function(){ var ta=document.createElement("textarea"); ta.value=text; ta.setAttribute("readonly",""); ta.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px"; document.body.appendChild(ta); ta.select(); var ok=false; try{ ok=document.execCommand("copy"); }catch(e){} ta.remove();
    if(ok) done(); else { var sel=window.getSelection(), rg=document.createRange(); rg.selectNodeContents($("citeOut")); sel.removeAllRanges(); sel.addRange(rg); toast("Copying was blocked. Select the text and copy it by hand."); } };
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done,hand); else hand(); }catch(e){ hand(); } }
document.addEventListener("click",function(e){ var t=e.target.closest("[data-cite]"); if(t){ openCite(t.getAttribute("data-cite"),t); return; }
  if(!$("citeSheet").contains(e.target)) return;
  var f=e.target.closest("[data-citef]"); if(f){ CITE.fmt=f.getAttribute("data-citef"); citeRender(); return; }
  if(e.target.closest("#citeCopy")){ citeCopy(); return; }
  if(e.target.id==="citeSheet"||e.target.closest("[data-citex]")) closeCite(); });
/* Escape closes the sheet before anything under it; a change of address (the browser's Back among them) closes it too. */
window.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!$("citeSheet").hidden){ e.preventDefault(); e.stopImmediatePropagation(); closeCite(); } },true);
window.addEventListener("hashchange",closeCite);
function renderAll(){
  if(wide()&&S.loaded&&(!S.sel||!BY[S.sel])) S.sel=firstWaiting()||(pool()[0]||S.items[0]||{}).id||null;
  if(S.sel&&S.loaded&&!BY[S.sel]){ S.sel=null; $("app").removeAttribute("data-open"); }
  /* Hidden tabs are drawn when opened, which keeps the first load light. */
  renderHead(); renderSteps(); if(S.view==="inbox"){ renderRows(); renderDetail(); } if(S.view==="database") renderDatabase(); renderArchive(); refreshDraft(); if(S.view==="trends") renderTrends(); renderMap(); sigDate();
}
var VIEWS=["map","trends","database","method","inbox","reports"], ALIAS={intake:"inbox",ledger:"database",updates:"reports",outputs:"reports",policy:"database",regulation:"database",knowledge:"database"};
/* A malformed address (a stray % in a pasted link) is read as written instead of stopping the page. */
function udec(x){ try{ return decodeURIComponent(x); }catch(e){ return x; } }
/* Back to Trends returns to where the reader was on the page (30 November 2026). */
var POPPED=false, VSCROLL={}; window.addEventListener("popstate",function(){ POPPED=true; });
function route(){
  var h=(location.hash||"").slice(1).split("/"), v=ALIAS[h[0]]||h[0]; if(h[0]==="policy"||h[0]==="regulation") S.dbTab="reg"; if(v==="database"&&h[1]){ var sk=Object.keys(KHASH).filter(function(k){ return KHASH[k]===h[1]; })[0]; if(sk) S.dbTab=sk; } if(VIEWS.indexOf(v)<0||(SNAP&&(v==="inbox"||v==="reports"))||(v==="method"&&!document.documentElement.classList.contains("public"))) v="map";
  if(v==="map"&&!h[1]&&S.view==="map"&&MP.run&&S.booted){ MP.cmp=null; deselect(); }
  if(v==="map"&&!h[1]&&S.view==="map"&&S.booted&&MP.layer!=="runs") setLayer("runs"); /* Back to plain #map leaves Companies or Regulation */
  if(v==="map"&&h[1]==="r"){ var rj=h[2]?udec(h[2]):""; if(MP.layer!=="reg"&&S.booted&&S.view==="map") setLayer("reg",true); else if(MP.layer!=="reg"){ MP.layer="reg"; MP.run=null; $("v-map").classList.add("reg"); $("v-map").classList.remove("co"); }
    if(S.booted&&S.view==="map") pickJur(rj,true); else MP.jur=rj; } /* #map/r is the Regulation layer, #map/r/<id> one jurisdiction */
  else if(v==="map"&&h[1]==="c"){ MP.layer="co"; MP.coSel=h[2]?udec(h[2]):""; MP.run=null; $("v-map").classList.add("co"); $("v-map").classList.remove("reg"); }
  else if(v==="map"&&h[1]){ if(MP.layer!=="runs"){ /* a run's address always shows the runs layer, whichever layer was left open */ MP.layer="runs"; MP.jur=""; MP.coSel=""; MP.coCl=null; MP.coAll=""; $("v-map").classList.remove("co","reg"); $("mPanel").setAttribute("aria-label","Training runs"); if(MP.built){ regPaint(); coPaint(); } } var hp=h[1].split("+"), id=udec(hp[hp.length-1]); if(hp.length>1) MP.cmp=udec(hp[0]); if(id!==MP.run){ MP.run=id; MP.focus="link"; MP.reg=""; MP.t0=0; MP.arrive=S.view!=="map"&&S.view!==undefined&&!!S.booted; } var rr=mrun(id); if(rr) revealRun(rr); /* on a phone a run reached by its address opens with the map in view, not under a full sheet */ setTimeout(function(){ if(S.view==="map"&&MP.run&&MP.detent==="full"&&!side()) setDetent("half"); },80); }
  if(v==="database"&&h[1]==="methods"&&h[2]){ var mid=udec(h[2]); setTimeout(function(){ openMethod(mid); },60); }
  if(v==="database"&&h[2]&&/^(concepts|regulation|runs)$/.test(h[1])){ var eid=udec(h[2]), opener=h[1]==="concepts"?openConcept:h[1]==="regulation"?openRule:openRun, pool=function(){ return h[1]==="concepts"?S.concepts:h[1]==="regulation"?S.rules:S.runs; };
    /* On a first visit the record may still be loading: the entry opens once it has arrived, or after five seconds whatever has. */
    var tries=0, wait=function(){ if((pool()||[]).some(function(x){ return x.id===eid; })||++tries>50) opener(eid); else setTimeout(wait,100); }; setTimeout(wait,60); }
  var changed=v!==S.view; if(changed&&S.view&&$("v-"+S.view)) VSCROLL[S.view]=$("v-"+S.view).scrollTop; S.view=v;
  $("app").removeAttribute("data-open");
  if(changed) hideToast();
  VIEWS.forEach(function(n){ $("v-"+n).hidden=n!==v; });
  Array.prototype.forEach.call(document.querySelectorAll(".tabs a"),function(a){ if(a.getAttribute("data-tab")===v) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
  $("writeBtn").hidden=v==="reports";
  refreshDraft();
  if(v==="inbox"){ renderRows(); renderDetail(true); }
  if(v==="database") renderDatabase();
  if(v==="trends"){ if(h[1]==="records") TR.view="records"; else if(h[1]==="charts") TR.view="charts"; else if(TR.view==="records"){ try{ history.replaceState(history.state,"","#trends/records"); }catch(e){} } renderTrends(); }
  if(v==="map") renderMap();
  if(v==="method") methodWhy();
  if(v==="method"){ Array.prototype.forEach.call(document.querySelectorAll("[data-asof]"),function(e){ e.textContent=SNAP&&SNAP.asof?fmtDate({date:SNAP.asof,prec:"day"}):""; });
    /* Method gives the same reference as the Cite sheet for the whole tracker. */
    var keep=CITE.run; CITE.run=""; var ct=citeText(); CITE.run=keep; Array.prototype.forEach.call(document.querySelectorAll("[data-citeall]"),function(e){ e.textContent=ct; }); }
  if(changed&&v!=="inbox"){ var vs=$("v-"+v), back=POPPED&&v==="trends"&&VSCROLL.trends>0;
    if(!back) vs.scrollTop=0;
    else { var y=VSCROLL.trends; [0,80,250].forEach(function(t){ setTimeout(function(){ if(S.view==="trends") vs.scrollTop=y; },t); }); } } /* Trends draws over three frames, so the place is set again as it fills */
  POPPED=false;
}

/*MAP*/
document.addEventListener("click",function(e){
  var t=e.target.closest("[data-dbs],[data-trev],[data-trx],[data-trr],[data-run],[data-rundb],[data-fgclear],[data-id],[data-act],[data-fmt],[data-arch],[data-back],[data-write],[data-tick],#backBtn,#retryBtn,#polishBtn,#copyBtn,#copyMdBtn,#saveBtn");
  if(!t) return;
  if(t.hasAttribute("data-dbs")){ S.dbTab=t.getAttribute("data-dbs"); renderDatabase(); try{ history.replaceState(null,"","#knowledge/"+KHASH[S.dbTab]); }catch(e2){} }
  else if(t.hasAttribute("data-trev")){ S.trReal=t.getAttribute("data-trev")==="real"; renderTrends(); }
  else if(t.hasAttribute("data-trx")){ S.trExt=t.getAttribute("data-trx"); renderTrends(); }
  else if(t.hasAttribute("data-trr")){ S.trRange=t.getAttribute("data-trr"); renderTrends(); }
  else if(t.hasAttribute("data-run")) openRun(t.getAttribute("data-run"));
  else if(t.hasAttribute("data-rundb")) openEntry(t.getAttribute("data-rundb"));
  else if(t.hasAttribute("data-fgclear")){ S.fgMetric=""; S.fgBasis=""; $("gMetric").value=""; $("gBasis").value=""; renderFigList(); }
  else if(t.hasAttribute("data-id")) select(t.getAttribute("data-id"),true);
  else if(t.hasAttribute("data-act")) decide(S.sel,t.getAttribute("data-act"));
  else if(t.hasAttribute("data-back")) decide(t.getAttribute("data-back"),"new");
  else if(t.hasAttribute("data-tick")) tick(t.getAttribute("data-tick"),true);
  else if(t.hasAttribute("data-fmt")){ S.fmt=t.getAttribute("data-fmt"); Array.prototype.forEach.call(document.querySelectorAll("[data-fmt]"),function(b){b.setAttribute("aria-pressed",String(b===t));}); writeDraft(); }
  else if(t.hasAttribute("data-arch")){ var a=S.reports.filter(function(r){return r.id===t.getAttribute("data-arch");})[0]; if(a){ showDraft({title:a.title,md:a.md,count:a.count},"Saved "+longDate(new Date(a.date)),true); if(!roomy()) intoView($("paper")); } }
  else if(t.hasAttribute("data-write")){ S.draft=null; if(S.view==="reports"){ writeDraft(); toast("Draft written from the record as it stands."); } else location.hash="reports"; }
  else if(t.id==="backBtn") $("app").removeAttribute("data-open");
  else if(t.id==="retryBtn"&&db) subscribe();
  else if(t.id==="polishBtn") polish();
  else if(t.id==="copyBtn"&&S.draft) copy(plain(S.draft.md),"Text copied");
  else if(t.id==="copyMdBtn"&&S.draft) copy(S.draft.md,"Markdown copied");
  else if(t.id==="saveBtn") saveReport();
});
$("aTopic").innerHTML=TOPICS.map(function(t){return '<option>'+t+'</option>';}).join("");
$("aRegion").innerHTML=REGIONS.map(function(t){return '<option>'+t+'</option>';}).join("");
$("gMetric").innerHTML='<option value="">All measures</option>'+METRICS.map(function(t,i){return '<option value="'+i+'">'+t[1]+'</option>';}).join("");
$("gBasis").innerHTML='<option value="">Any basis</option>'+BASIS.map(function(t){return '<option value="'+t+'">'+t.charAt(0).toUpperCase()+t.slice(1)+'</option>';}).join("");
$("fgFilters").addEventListener("change",function(){ S.fgMetric=$("gMetric").value; S.fgBasis=$("gBasis").value; renderFigList(); });
$("addForm").addEventListener("submit",function(e){
  e.preventDefault();
  var title=$("aTitle").value.trim(), url=$("aUrl").value.trim(), msg=$("aMsg");
  if(!canWrite()){ toast("Changes cannot be saved from this view"); return; }
  if(title.length<8){ msg.textContent="Give the entry a title that states the finding."; $("aTitle").focus(); return; }
  if(!/^https?:\/\/\S+\.\S+/.test(url)){ msg.textContent="Add the link to the source, starting with https://"; $("aUrl").focus(); return; }
  var res=["compute"];
  msg.textContent="";
  var host=url.replace(/^https?:\/\/(www\.)?/,"").split("/")[0], now=new Date(), btn=$("aSave"); btn.disabled=true;
  var max=S.items.reduce(function(m,it){return Math.max(m,it.order<999?it.order:0);},0);
  db.collection("developments").add({title:title,res:res,topic:$("aTopic").value,region:$("aRegion").value,subject:$("aSubject").value.trim(),when:$("aWhen").value.trim(),found:now.toISOString().slice(0,10),sum:$("aSum").value.trim(),why:"",sources:[{n:host,u:url,g:$("aGrade").value}],status:"approved",by:"you",decided:now.toISOString(),order:max+1,added:"Added by hand"}).then(function(){
    $("addForm").reset(); $("addBox").removeAttribute("open"); S.dirty=true; toast("Added to the database");
  },function(){ msg.textContent="The entry did not save. Try again."; }).then(function(){ btn.disabled=false; });
});
$("composer").addEventListener("submit",function(e){ e.preventDefault(); writeDraft(); });
$("composer").addEventListener("change",function(){ writeDraft(); });
document.addEventListener("keydown",function(e){
  if(S.view!=="inbox"||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||openSheet()) return;
  /* J and K follow the order on screen: waiting items, then the decided ones newest decision first. */
  var k=e.key.toLowerCase(), list=pool(), order=waiting(list).concat(list.filter(function(it){return st(it)!=="new";}).sort(function(a,b){return a.decided<b.decided?1:a.decided>b.decided?-1:0;})), i=order.map(function(it){return it.id;}).indexOf(S.sel);
  if(k==="j"&&i<order.length-1) select(order[i+1].id,false);
  else if(k==="k"&&i>0) select(order[i-1].id,false);
  else if(k==="escape") $("app").removeAttribute("data-open");
  else if(S.sel&&BY[S.sel]&&BY[S.sel].status==="new"){ if(k==="a") decide(S.sel,"approved"); else if(k==="d") decide(S.sel,"dismissed"); }
});
/* Tab changes crossfade where the browser supports view transitions. */
window.addEventListener("hashchange",function(){ var h=(location.hash||"").slice(1).split("/")[0], v=ALIAS[h]||h; if(document.startViewTransition&&S.booted&&v!==S.view){ var vt=document.startViewTransition(route); /* a quick second tab change cancels the first transition, which Safari reports as an error */ [vt.ready,vt.finished,vt.updateCallbackDone].forEach(function(p){ if(p&&p.catch) p.catch(function(){}); }); } else route(); });
setTimeout(function(){ S.booted=true; },0);
var mq=window.matchMedia("(min-width:720px)"), onMq=function(){ if(wide()) $("app").removeAttribute("data-open"); renderAll(); renderDetail(true); };
if(mq.addEventListener) mq.addEventListener("change",onMq); else if(mq.addListener) mq.addListener(onMq);

if(!roomy()) $("opts").removeAttribute("open");
renderAll(); route(); connect(4); wireSample(4);
})();

/* Expandable entries open and close with a height animation. */
document.addEventListener("click",function(e){
  var sm=e.target.closest("details.ent>summary"); if(!sm||e.defaultPrevented) return;
  var d=sm.parentNode, b=d.querySelector(":scope>.ent-body"); if(!b||!b.animate) return;
  e.preventDefault(); if(d._an) d._an.cancel();
  if(!d.open){ d.open=true; var h=b.offsetHeight; d._an=b.animate([{height:"0px",opacity:0},{height:h+"px",opacity:1}],{duration:320,easing:"cubic-bezier(.2,.8,.2,1)"}); d._an.onfinish=function(){ d._an=null; }; }
  else { var h2=b.offsetHeight; d._an=b.animate([{height:h2+"px",opacity:1},{height:"0px",opacity:0}],{duration:240,easing:"cubic-bezier(.4,0,.2,1)"}); d._an.onfinish=function(){ d.open=false; d._an=null; }; }
});
