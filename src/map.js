
/* ---------- map ---------- */
/* The map fills the tab. Runs whose sites are named are drawn as sites joined by links, coloured by how the run was coordinated.
   A panel holds a year timeline, the record and the selected run: a sheet with three heights on a phone, a sidebar from tablet width up.
   Land and borders are projected at build time into a 1000 by 520 frame; sites and links are placed here in screen pixels, so line widths and dash patterns stay the same at every zoom. */
var MP={coT:"",coQ:"",coSel:"",coCl:null,layer:"runs",jur:"",regS:"all",regT:"all",sort:"size",run:null,focus:"link",reg:"",t:null,t0:0,built:false,kWorld:1,y0:null,y1:null,kind:-1,area:"",ctry:"",onlyMap:false,list:"runs",q:"",more:false,detent:"half",vis:0,playing:0,sig:"",drawn:"",f2:"",t2:""};
var SBY; if(!SBY) SBY={}; /* the device copy may have filled it before this line runs */
var MREG={world:[-130,-44,158,68],europe:[-12,35,45,70],americas:[-128,-36,-34,58],asia:[66,-40,154,52]};
var COORD=["One organisation runs the training across several sites","Several organisations or contributors run it together","Each participant trains locally and shares updates","One organisation at one site"];
var KSHORT=["Single coordinator","Multiple coordinators","Federated","Single site"];
var SHARE='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 10V2.5M5 5.5l3-3 3 3M3.5 8.5v4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-4"/></svg>';
var CMPI='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="5" height="10" rx="1.2"/><rect x="9" y="3" width="5" height="10" rx="1.2"/></svg>';
var QUOTE='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4.9" cy="10" r="1.75" fill="currentColor" stroke="none"/><circle cx="11.1" cy="10" r="1.75" fill="currentColor" stroke="none"/><path d="M3.25 10.2c-.2-2.7 1-4.6 3.3-5.5M9.45 10.2c-.2-2.7 1-4.6 3.3-5.5"/></svg>';
var XICON='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>';
var PIN='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 14.5s4.5-4.2 4.5-7.6a4.5 4.5 0 0 0-9 0c0 3.4 4.5 7.6 4.5 7.6z"/><circle cx="8" cy="6.9" r="1.6"/></svg>';
var BACK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>';
var NEXT='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
var PLAY='<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z"/></svg>';
var PAUSE='<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4" y="3" width="3" height="10" rx=".8"/><rect x="9" y="3" width="3" height="10" rx=".8"/></svg>';
function normSite(d){
  if(!d||!str(d.id)||!str(d.name)||typeof d.lat!=="number"||typeof d.lon!=="number") return null;
  return {id:d.id,name:d.name,lat:d.lat,lon:d.lon,prec:/^(site|city|region)$/.test(d.precision)?d.precision:"region",where:str(d.where),coordNote:str(d.coordNote)};
}
function setSites(list){ S.sites=list; SBY={}; list.forEach(function(s){ SBY[s.id]=s; }); }
function mapReady(){ return !!(window.d3&&window.__GEO); }
/* The owner asked for the map to move even when the device asks for reduced motion, so this stays false; restore the media query to honour that setting again. */
function reduced(){ return false; }
/* Sidebar on wide screens and on anything held sideways; a sheet on phones and portrait tablets. */
function side(){ return window.matchMedia("(min-width:900px), (min-width:720px) and (orientation:landscape), (min-width:560px) and (max-height:500px)").matches; }
var PROJ=null;
function xy(s){ if(!s._xy) s._xy=PROJ([s.lon,s.lat]); return s._xy; }

/* ---------- which runs ---------- */
function yearOf(x){ return x&&x.date?+x.date.slice(0,4):null; }
function years(){ var ys=S.runs.filter(onMap).map(yearOf).filter(function(y){return y;}); if(!ys.length) ys=S.runs.map(yearOf).filter(function(y){return y;}); return ys.length?[Math.min.apply(null,ys),Math.max.apply(null,ys)]:[2017,2026]; }
function ranged(){ return MP.y0!==null; }
function inYears(x){ if(!ranged()) return true; var y=yearOf(x); return y!==null&&y>=MP.y0&&y<=MP.y1; }
function onMap(r){ return !!r&&Array.isArray(r.placed)&&r.placed.length>0&&r.placed.every(function(p){return !!SBY[p.site];}); }
function byDate(a,b){ return a.date<b.date?1:a.date>b.date?-1:a.name<b.name?-1:1; }
/* The list opens with the largest models first; runs without a stated size follow, newest first. */
function bySize(a,b){ var x=a.params||0, y=b.params||0; return y-x||byDate(a,b); }
function runSort(a,b){ return MP.sort==="size"?bySize(a,b):byDate(a,b); }
function placedAll(){ return S.runs.filter(onMap).sort(runSort); }
/* A region filter keeps the runs with at least one site inside the region. */
function inArea(r){ if(MP.ctry) return (r.placed||[]).some(function(p){ return ctryOf(p.site)===MP.ctry; }); return !MP.area||runArea(r,MP.area); }
/* A run is in a region when one of its placed sites is, or, for a run whose sites are not placed, when the region its sources give names it. */
var AREARX={europe:/europe|\bEU\b|united kingdom|\bUK\b|germany|france|netherlands|finland|switzerland|sweden|norway/i,americas:/america|united states|\bUS\b|\bUSA\b|canada|brazil|mexico/i,asia:/asia|pacific|china|japan|korea|india|singapore|taiwan|australia|oceania|middle east|uae/i};
function runArea(r,a){ var b=MREG[a]; if(!b) return true; var pl=r.placed||[];
  if(pl.length) return pl.some(function(p){ var s=SBY[p.site]; return s&&s.lon>=b[0]&&s.lon<=b[2]&&s.lat>=b[1]&&s.lat<=b[3]; });
  return !!(AREARX[a]&&AREARX[a].test(r.region||"")); }
function evOk(r){ return (!S.trReal||demo(r))&&extOk(r); }
function shown(r){ return inYears(r)&&inArea(r)&&evOk(r)&&(MP.kind<0||r.k===MP.kind)&&(!MP.q||mMatch(runHay(r),mWords())); }
function runHay(r){ return [String(r.name).replace(/\u00a0/g," "),r.org,r.plain,r.method,r.chips,r.note,r.region,r.software,(r.placed||[]).map(function(p){return SBY[p.site]?SBY[p.site].name:"";}).join(" ")].join(" ").toLowerCase(); }
function placedShown(){ return placedAll().filter(shown); }
function mrun(id){ return S.runs.filter(function(r){return r.id===id;})[0]||null; }
/* Compare: one run pinned (MP.cmp) beside the run that is open. */
function cmpRun(){ var c=MP.cmp?mrun(MP.cmp):null; return c&&c.id!==MP.run?c:null; }
function mapHash(){ return "#map"+(MP.run?"/"+(cmpRun()?encodeURIComponent(MP.cmp)+"+":"")+encodeURIComponent(MP.run):""); }
/* Opening a run from the browsing state adds one history entry, so the browser's Back closes it; moving between runs replaces that entry. */
function pushedHere(){ return !!(history.state&&history.state.dtt); }
function setHash(push){ try{ if(push&&(MP.forcePush||!pushedHere())) history.pushState({dtt:1},"",mapHash()); else history.replaceState(history.state,"",mapHash()); }catch(e){} }
function clearCmp(){ MP.cmp=null; setHash(); renderPanel(true); if(MP.built){ paint(); if(MP.run) flyView(false,declutter); } }
function siteIds(r){ var o=[]; (r.placed||[]).forEach(function(p){ if(o.indexOf(p.site)<0) o.push(p.site); }); return o; }
function pairs(r){
  var s=siteIds(r), out=[], i, j, m=r.mesh||(s.length===2?"pair":"mesh");
  if(m==="none"||s.length<2) return out;
  if(m==="star"){ for(i=1;i<s.length;i++) out.push([s[0],s[i]]); return out; }
  if(m==="pair") return [[s[0],s[1]]];
  if(m==="ring"){ for(i=0;i<s.length;i++) out.push([s[i],s[(i+1)%s.length]]); return out; } /* each site to the next and the last back to the first, as INTELLECT-1's ring all-reduce */
  for(i=0;i<s.length;i++) for(j=i+1;j<s.length;j++) out.push([s[i],s[j]]);
  return out;
}
function kc(r){ return "k"+(r.k<0?3:r.k); }

/* ---------- geometry ---------- */
function boxOf(ll){
  var pts=[], a=ll[0], b=ll[1], c=ll[2], d=ll[3], i, t;
  for(i=0;i<=12;i++){ t=i/12; pts.push(PROJ([a+(c-a)*t,b]),PROJ([a+(c-a)*t,d]),PROJ([a,b+(d-b)*t]),PROJ([c,b+(d-b)*t])); }
  return [Math.min.apply(null,pts.map(function(p){return p[0];})),Math.min.apply(null,pts.map(function(p){return p[1];})),Math.max.apply(null,pts.map(function(p){return p[0];})),Math.max.apply(null,pts.map(function(p){return p[1];}))];
}
/* World view: on a narrow screen, the span of the sites on file with a margin, so the map is as large as the width allows. */
function worldBox(){
  var w=boxOf(MREG.world); if(mapSize()[0]>=700) return w;
  var p=Object.keys(SBY).map(function(k){return xy(SBY[k]);}); if(!p.length) return w;
  var x0=Math.min.apply(null,p.map(function(v){return v[0];})), x1=Math.max.apply(null,p.map(function(v){return v[0];}));
  return [Math.max(w[0],x0-28),w[1],Math.min(w[2],x1+28),w[3]];
}
function runBox(r){ var p=siteIds(r).map(function(s){return xy(SBY[s]);}); return [Math.min.apply(null,p.map(function(v){return v[0];})),Math.min.apply(null,p.map(function(v){return v[1];})),Math.max.apply(null,p.map(function(v){return v[0];})),Math.max.apply(null,p.map(function(v){return v[1];}))]; }
function mapSize(){ var b=$("mapbox").getBoundingClientRect(); return [b.width||320,b.height||300]; }
function mapVisible(){ var b=$("mapbox").getBoundingClientRect(); return b.width>40&&b.height>40; }
/* The transform that fits a box into the part of the map the panel leaves free, with room for labels. */
function fitT(box,minSpan,bare,maxK){
  var sz=mapSize(), W=sz[0], H=sz[1]-(side()?0:MP.vis), small=W<500, pad=Math.max(small?60:110,Math.min(W,H)*.18), px=bare?(small?10:28):pad, top=small?80:68, bot=bare?10:(small?72:Math.min(pad,80)); /* on a phone a fitted run keeps clear of the layer bar above and of the World view pill and scale bar above the sheet */
  var aw=Math.max(80,W-2*px), ah=Math.max(60,H-top-bot);
  var bw=Math.max(box[2]-box[0],minSpan||0), bh=Math.max(box[3]-box[1],(minSpan||0)*.6);
  var k=Math.max(MP.kWorld*.9,Math.min(aw/bw,ah/bh,maxK||MP.kWorld*120));
  return d3.zoomIdentity.translate(W/2-k*(box[0]+box[2])/2,top+ah/2-k*(box[1]+box[3])/2).scale(k);
}
var ZOOM=null, FLY=0;
/* Flights follow the smooth zoom-and-pan path of van Wijk and Nuij, and take their length from the distance travelled. */
/* Glide: after a flick the map keeps moving and slows to a stop, as in a phone's own maps; a slow drag stops where it is let go. */
var GL={s:[],raf:0,pinch:false,k:0,stopAt:0};
function glideStop(){ if(GL.raf){ cancelAnimationFrame(GL.raf); GL.raf=0; GL.stopAt=Date.now(); declutter(); stillFx(false); } }
/* While a finger pans or the map glides, the moving lights rest: drawing them over a moving map costs more than they add. */
function stillFx(on){ var c=$("mFx"); if(c) c.classList.toggle("still",on); if(!on) kick(); }
function glideFrom(vx,vy){ /* velocity in pixels per millisecond */
  var last=performance.now(), sel=d3.select("#mapbox");
  var step=function(now){ var d=Math.min(64,now-last); last=now; var f=Math.pow(.9975,d); vx*=f; vy*=f;
    if(Math.hypot(vx,vy)<.05){ GL.raf=0; declutter(); stillFx(false); return; }
    var t=MP.t, nt=d3.zoomIdentity.translate(t.x+vx*d,t.y+vy*d).scale(t.k); sel.call(ZOOM.transform,nt);
    /* At the edge of the world the glide stops instead of pressing on. */
    if(Math.abs(MP.t.x-nt.x)>.5) vx=0; if(Math.abs(MP.t.y-nt.y)>.5) vy=0;
    GL.raf=requestAnimationFrame(step); };
  GL.raf=requestAnimationFrame(step); }
function flyTo(t,now,done){
  glideStop();
  if(!ZOOM) return; var sel=d3.select("#mapbox"), id=++FLY; WT=null;
  if(now||reduced()){ sel.interrupt().call(ZOOM.transform,t); $("mapbox").classList.remove("flying"); declutter(); if(done) done(); return; }
  var sz=mapSize(), a=MP.t, c0=a.invert([sz[0]/2,sz[1]/2]), c1=t.invert([sz[0]/2,sz[1]/2]);
  var ms=d3.interpolateZoom([c0[0],c0[1],sz[0]/a.k],[c1[0],c1[1],sz[0]/t.k]).duration;
  $("mapbox").classList.add("flying");
  sel.interrupt().transition().duration(Math.max(560,Math.min(1500,ms*.75))).ease(d3.easeCubicInOut).call(ZOOM.transform,t).on("end",function(){ if(id!==FLY) return; declutter(); $("mapbox").classList.remove("flying"); if(done) done(); }).on("interrupt",function(){ setTimeout(function(){ if(id===FLY||!d3.active($("mapbox"))) $("mapbox").classList.remove("flying"); },0); });
}
/* How close a run may zoom: near enough for regional context, closer only when its shortest link would otherwise be under 70 pixels. */
function coordConcept(k){ var id=["coordination-single","coordination-multiple","federated-learning"][k]; return id&&S.concepts.some(function(c){ return c.id===id; })?id:""; }
function runMaxK(r){ var min=1e9; pairs(r).forEach(function(p){ var a=xy(SBY[p[0]]), b=xy(SBY[p[1]]); min=Math.min(min,Math.hypot(a[0]-b[0],a[1]-b[1])); }); return Math.min(Math.max(MP.kWorld*12,min<1e9?70/Math.max(min,.05):0),kSpan(r,900)); }
/* The zoom at which the map shows about km kilometres across at the run's first site: closer than that the coastline loses its shape. */
function kSpan(r,km){ var s=SBY[siteIds(r)[0]]; if(!s) return MP.kWorld*140; var c=PROJ([s.lon,s.lat]), a=PROJ.invert([c[0]-.5,c[1]]), b=PROJ.invert([c[0]+.5,c[1]]), perUnit=d3.geoDistance(a,b)*6371; return mapSize()[0]/(km/Math.max(perUnit,.01)); }
/* The World view button shows once the map is zoomed in, above the zoom buttons where they show, otherwise above the sheet. */
/* The tracker's name leads back to the landing view, as a site's name does (Jason Hoelscher-Obermaier, 30 November 2026):
   the Map tab, the Runs layer, nothing open, no search and no filters, the whole world. */
function goHome(){
  MP.cmp=null; MP.run=null; MP.focus="link"; MP.drawn=""; MP.q=""; MP.coQ=""; MP.more=false; MP.onlyMap=false;
  MP.coT=""; MP.kind=-1; S.trReal=false; S.trExt=""; MP.regS="all"; MP.regT="all"; stopPlay(); MP.y0=null; MP.y1=null; MP.ctry=""; MP.area=""; MP.reg="world";
  if(MP.layer!=="runs") setLayer("runs"); MP.jur=""; MP.coSel=""; MP.coCl=null; MP.coAll=""; chooser(null);
  var q=$("mQ"); if(q) q.value="";
  if(S.view!=="map"){ location.hash="map"; setTimeout(function(){ if(MP.built) worldView(); },80); return; }
  try{ history.replaceState(null,"","#map"); }catch(e){}
  regChips(); syncTimeline(); renderPanel(); $("mBody").scrollTop=0;
  if(MP.built){ paint(); coPaint(); regPaint(); worldView(); }
  if(!side()) setDetent("half");
}
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest(".mbrief .bgrow")) TR.openFig="epoch-decentralised-growth"; if(e.target.closest&&e.target.closest(".mbrief .brec")) TR.openRec=true; });
document.addEventListener("click",function(e){ var a=e.target.closest&&(e.target.closest("[data-home]")||(S.view==="map"&&e.target.closest('.tabs a[data-tab="map"]'))); if(!a||e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault(); goHome(); }); /* the Map tab, pressed on the map, is the way home too, as on phones the name is not shown */
function worldView(){ if(MP.reg){ MP.reg=""; regChips(); } WT=null; chooser(null); flyTo(fitT(worldBox(),0,true),false,declutter); }
function syncWorld(){ var b=$("mWorld"); if(!b||!MP.t||!MP.kWorld) return; var on=MP.t.k>MP.kWorld*1.25; if(b.hidden===on) b.hidden=!on; if(!on) return;
  var bottom=side()?(window.matchMedia("(hover:hover)").matches?104:12):(MP.vis||0)+12; if(b._b!==bottom){ b._b=bottom; b.style.bottom=bottom+"px"; } }
function flyView(now,done){
  var r=mrun(MP.run);
  if(MP.reg) flyTo(fitT(MP.reg==="world"?worldBox():boxOf(MREG[MP.reg]),0,true),now,done);
  else if(r&&onMap(r)){ var c=cmpRun(); if(c&&onMap(c)){ var a=runBox(r), b=runBox(c); flyTo(fitT([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],6,false,Math.min(runMaxK(r),runMaxK(c))),now,done); } else flyTo(fitT(runBox(r),6,false,runMaxK(r)),now,done); }
  else if(r&&cmpRun()&&onMap(cmpRun())){ var cp=cmpRun(); flyTo(fitT(runBox(cp),6,false,runMaxK(cp)),now,done); } /* comparing with a run that has no sites: the pinned run stays in view */
  else flyTo(fitT(worldBox(),0,true),now,done);
}

/* ---------- map layers ---------- */
/* Land and borders are SVG, drawn once for each resting view and moved by the compositor while the map is in motion.
   Links, sites, pulses and the light travelling along the links are drawn on one canvas every frame, so every change can ease. */
var ARCS=[], SITES=[], SITEBY={}, KC=["#E89452","#86A4C8","#93B07F","#B3A89C"], INK="#FAF7F2", SEA="#262321", DOT="#C39674", SPR={}, FV=null, FX=null, DPR=1, LOOP=0, LAST=0, HOV="", FXR=[];
function readColours(){
  var cs=getComputedStyle($("v-map")), g=function(n,d){ var v=cs.getPropertyValue(n).trim(); return v||d; };
  for(var i=0;i<4;i++) KC[i]=g("--mk"+i,KC[i]); INK=g("--map-ink",INK); SEA=g("--sea",SEA); DOT=g("--dot",DOT); SPR={};
}
function hexA(c,a){ var m=/^#([0-9a-f]{6})$/i.exec(c); if(!m) return c; var n=parseInt(m[1],16); return "rgba("+(n>>16)+","+(n>>8&255)+","+(n&255)+","+a+")"; }
/* A soft glowing point in a run's colour, drawn once and stamped along the links. */
function sprite(col){
  if(SPR[col]) return SPR[col];
  var c=document.createElement("canvas"), s=64; c.width=c.height=s; var g=c.getContext("2d"), r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  r.addColorStop(0,"rgba(255,252,246,1)"); r.addColorStop(.16,hexA(col,1)); r.addColorStop(.42,hexA(col,.32)); r.addColorStop(1,hexA(col,0));
  g.fillStyle=r; g.fillRect(0,0,s,s); return SPR[col]=c;
}
function arcPts(a,b,t){
  var p=xy(SBY[a]), q=xy(SBY[b]), dx=q[0]-p[0], dy=q[1]-p[1], len=Math.sqrt(dx*dx+dy*dy)||1, k=Math.min(.22,.1+len/2600);
  var nx=-dy/len, ny=dx/len; if(ny>0){ nx=-nx; ny=-ny; }
  return [t.apply(p),t.apply([(p[0]+q[0])/2+nx*len*k,(p[1]+q[1])/2+ny*len*k]),t.apply(q)];
}
function bez(s,u){ var v=1-u; return [v*v*s[0][0]+2*v*u*s[1][0]+u*u*s[2][0],v*v*s[0][1]+2*v*u*s[1][1]+u*u*s[2][1]]; }
function easeIO(p){ return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2; }
function buildLayers(){
  var old={}, oldS=SITEBY, used={};
  ARCS.forEach(function(a){ old[a.run+"|"+a.a+"|"+a.b]=a; });
  ARCS=[];
  placedAll().forEach(function(r){
    pairs(r).forEach(function(p){ ARCS.push(old[r.id+"|"+p[0]+"|"+p[1]]||{run:r.id,a:p[0],b:p[1],k:r.k<0?3:r.k,dep:!demo(r),al:0,w:1.4,aT:0,wT:1.4,prog:1,t0:0,seed:Math.random()}); });
    siteIds(r).forEach(function(s){ (used[s]=used[s]||[]).push(r.id); });
  });
  SITES=[]; SITEBY={};
  Object.keys(used).forEach(function(id){
    var ks=used[id].map(function(x){ var r=mrun(x); return r.k<0?3:r.k; }), o=oldS[id]||{id:id,al:0,aT:0,r:4,rT:4,seed:Math.random()};
    o.runs=used[id]; o.k=ks.every(function(k){return k===ks[0];})?ks[0]:-1; o.reg=SBY[id].prec==="region"; SITES.push(o); SITEBY[id]=o;
  });
  var NS="http://www.w3.org/2000/svg", ga=$("oArcs"), gs=$("oSites"); ga.textContent=""; gs.textContent="";
  ARCS.forEach(function(a){ a.halo=document.createElementNS(NS,"path"); a.line=document.createElementNS(NS,"path"); a.halo.setAttribute("class","halo k"+a.k); a.line.setAttribute("class","arc k"+a.k+(a.dep?" dep":"")); ga.appendChild(a.halo); ga.appendChild(a.line); });
  SITES.forEach(function(o){ var g=document.createElementNS(NS,"g"), ring=document.createElementNS(NS,"circle"), core=document.createElementNS(NS,"circle"); g.setAttribute("class","site off"); ring.setAttribute("class","ring"); ring.setAttribute("r","11.5"); core.setAttribute("class","core"); core.setAttribute("r","4.2"); g.appendChild(ring); g.appendChild(core); o.el=g; gs.appendChild(g); });
  /* The sites as buttons too, for the keyboard and screen readers. */
  $("mDots").innerHTML=SITES.map(function(o){ return '<button type="button" tabindex="-1" data-msite="'+esc(o.id)+'">'+esc(SBY[o.id].name+(o.reg?", placed by region":""))+'</button>'; }).join("");
}
var LT=null, LTT=0;
/* The land layer reaches a quarter of a screen beyond each edge, so small moves never show its edges; larger ones redraw it. */
var LM=.25;
function landSet(t){ var sz=mapSize(); $("mW").setAttribute("transform","translate("+(t.x+LM*sz[0]).toFixed(2)+","+(t.y+LM*sz[1]).toFixed(2)+") scale("+t.k.toFixed(5)+")"); $("mSvg").style.transform=""; LT=t; LTS=Date.now(); landCull(t,sz); }
/* Zoomed in, the whole world's coastline would be redrawn for every view, which is slow; only the countries in or near view are drawn then, outlined in the coast colour. */
function landCull(t,sz){ var full=t.k<=MP.kWorld*3||!CTRY.length, L=$("mLand"), B=$("mBord"), C=$("mLandC"); if(!C) return;
  if(full){ if(C._on){ C._on=false; C.setAttribute("d",""); L.style.display=""; B.style.display=""; } return; }
  var x0=(-LM*sz[0]-t.x)/t.k, y0=(-LM*sz[1]-t.y)/t.k, x1=((1+LM)*sz[0]-t.x)/t.k, y1=((1+LM)*sz[1]-t.y)/t.k, d="";
  CTRY.forEach(function(c){ var b=ctryBox(c.n); if(b&&b[2]>=x0&&b[0]<=x1&&b[3]>=y0&&b[1]<=y1) d+=c.d; });
  if(C._d!==d){ C._d=d; C.setAttribute("d",d); } if(!C._on){ C._on=true; L.style.display="none"; B.style.display="none"; } }
var LTS=0;
function landMove(t){
  if(!LT){ landSet(t); return; }
  var sz=mapSize(), W=sz[0], H=sz[1], ox=LM*W, oy=LM*H, s=t.k/LT.k, tx=t.x+ox-s*(LT.x+ox), ty=t.y+oy-s*(LT.y+oy), L=-ox+tx, T=-oy+ty, f=1+2*LM;
  var covered=L<=0&&T<=0&&L+f*W*s>=W&&T+f*H*s>=H;
  if((!covered||s>2.4)&&Date.now()-LTS>50) landSet(t);
  else $("mSvg").style.transform="translate("+tx.toFixed(2)+"px,"+ty.toFixed(2)+"px) scale("+s.toFixed(5)+")";
  clearTimeout(LTT); LTT=setTimeout(function(){ if(MP.t) landSet(MP.t); },140);
}
/* Zoomed in, a link can run far beyond the screen; drawing all of it, dashes included, is slow. Only the visible stretch of the same curve is drawn. */
function visQuad(s){ var sz=mapSize(), m=60, W=sz[0]+m, H=sz[1]+m, N=400, u0=-1, u1=-1;
  for(var i=0;i<=N;i++){ var u=i/N, p=bez(s,u); if(p[0]>-m&&p[1]>-m&&p[0]<W&&p[1]<H){ if(u0<0) u0=u; u1=u; } }
  if(u0<0) return null; u0=Math.max(0,u0-1/N); u1=Math.min(1,u1+1/N);
  var b=function(x,y){ return [(1-x)*(1-y)*s[0][0]+((1-x)*y+x*(1-y))*s[1][0]+x*y*s[2][0],(1-x)*(1-y)*s[0][1]+((1-x)*y+x*(1-y))*s[1][1]+x*y*s[2][1]]; };
  return [b(u0,u0),b(u0,u1),b(u1,u1)]; }
function place(){
  var t=MP.t; if(!t) return;
  landMove(t);
  if(MP.tk!==t.k){ MP.tk=t.k; sizeTints(); }
  ARCS.forEach(function(a){ var s=a.sc=arcPts(a.a,a.b,t), l=0, prev=s[0]; for(var i=1;i<=8;i++){ var q=bez(s,i/8); l+=Math.hypot(q[0]-prev[0],q[1]-prev[1]); prev=q; } a.len=Math.max(1,l);
    var c=a.len>2500?visQuad(s):s, d=c?"M"+c[0][0].toFixed(1)+" "+c[0][1].toFixed(1)+"Q"+c[1][0].toFixed(1)+" "+c[1][1].toFixed(1)+" "+c[2][0].toFixed(1)+" "+c[2][1].toFixed(1):"M0 0"; if(a.line){ a.line.setAttribute("d",d); a.halo.setAttribute("d",d); } });
  SITES.forEach(function(o){ o.p=t.apply(xy(SBY[o.id])); if(o.el) o.el.setAttribute("transform","translate("+o.p[0].toFixed(1)+","+o.p[1].toFixed(1)+")"); });
  Array.prototype.forEach.call($("mLabels").children,function(el){ var o=SITEBY[el.getAttribute("data-s")]; if(o&&o.p) el.style.transform="translate("+o.p[0].toFixed(1)+"px,"+o.p[1].toFixed(1)+"px)"; });
  regPlace(); coPlace();
  if(!MP.sq) MP.sq=setTimeout(scaleBar,120);
  kick();
}
/* A scale bar from the true distance across the middle of the visible map, rounded to 1, 2 or 5 times a power of ten. */
function scaleBar(){
  MP.sq=0; var t=MP.t, sz=mapSize(), y=(sz[1]-(side()?0:MP.vis))/2, x0=sz[0]/2-50, x1=sz[0]/2+50;
  var A=t.invert([x0,y]), B=t.invert([x1,y]), a=PROJ.invert(A), b=PROJ.invert(B), ok=function(g,P){ if(!g||isNaN(g[0])) return false; var q=PROJ(g); return q&&Math.hypot(q[0]-P[0],q[1]-P[1])*t.k<1; };
  if(!ok(a,A)||!ok(b,B)){ $("mScale").hidden=true; return; }
  var kmPx=d3.geoDistance(a,b)*6371/100, want=kmPx*90, p=Math.pow(10,Math.floor(Math.log(want)/Math.LN10)), n=want/p>=5?5:want/p>=2?2:1, km=n*p, w=km/kmPx;
  var el=$("mScale"); el.hidden=false; el.querySelector("i").style.width=w.toFixed(0)+"px"; el.querySelector("span").textContent=fmtN(km)+" km";
}
/* Targets for the current selection, filters and hover; the frame loop eases towards them. */
function paint(){
  var r=mrun(MP.run), on=r&&onMap(r)&&shown(r)?MP.run:"", c=cmpRun(), con=(MP.run||on)&&c&&onMap(c)?c.id:"", any=on||con, vis={}, lit={}; /* a pinned run is lit even when the open run has no place on the map */
  if(on) lit[on]=1; if(con) lit[con]=1;
  placedShown().forEach(function(x){ vis[x.id]=1; }); if(con) vis[con]=1;
  var fresh=[];
  ARCS.forEach(function(a){ var v=!!vis[a.run], o=!!lit[a.run]; if(MP.painted&&v&&a.vis===false&&fresh.indexOf(a.run)<0&&!o) fresh.push(a.run); a.vis=v; a.on=o; a.al=!v?0:any&&!o?.12:o?1:.6;
    var st=(v?"":" off")+(any&&!o?" dim":"")+(o?" on":"")+(a.run===on&&MP.focus==="link"?" hot":"")+(a.hov?" hov":"");
    if(a.line){ a.line.setAttribute("class","arc k"+a.k+(a.dep?" dep":"")+st); a.halo.setAttribute("class","halo k"+a.k+st); } });
  var mine=on?siteIds(r):[], theirs=con?siteIds(c):[];
  SITES.forEach(function(o){ var v=o.runs.some(function(x){return vis[x];});
    if(MP.painted&&v&&o.vis===false&&o.el&&!reduced()){ var fi=-1; o.runs.forEach(function(x){ var i=fresh.indexOf(x); if(i>=0&&(fi<0||i<fi)) fi=i; }); var core=o.el.lastChild; core.style.transitionDelay=(fi<0?0:fi*80)+"ms"; setTimeout(function(){ core.style.transitionDelay=""; },1200); }
    var m1=mine.indexOf(o.id)>=0, m2=theirs.indexOf(o.id)>=0;
    o.vis=v; o.on=m1||m2; o.hot=m1&&MP.focus===o.id; o.al=!v?0:any&&!o.on?.4:1; o.kOn=m1?(r.k<0?3:r.k):m2?(c.k<0?3:c.k):o.k;
    if(o.el) o.el.setAttribute("class","site"+(o.kOn>=0?" k"+o.kOn:"")+(o.reg?" reg":"")+(v?"":" off")+(any&&!o.on?" dim":"")+(o.on?" on":"")+(o.hot?" hot":"")); });
  if(!reduced()) fresh.forEach(function(id,i){ drawIn(id,i*80); });
  if(MP.t0) MP.painted=true;
  if(on&&MP.drawn!==on){ MP.drawn=on; drawIn(on,0); }
  if(!on) MP.drawn="";
  if(con&&MP.drawnC!==con){ MP.drawnC=con; drawIn(con,0); }
  if(!con) MP.drawnC="";
  labels(on?r:null,con?c:null); regChips(); paintCountries(); kick();
}
/* A link draws itself in: its dash starts as long as the link and slides to nothing. */
function drawIn(id,delay){
  if(reduced()) return; var now=performance.now();
  ARCS.forEach(function(a){ if(a.run!==id||!a.line) return; a.prog=0; a.t0=now+(delay||0)+950;
    var el=a.line, L=Math.max(1,a.len*1.02), dash=a.dep?"":L+" "+L;
    el.style.transition="none"; el.style.strokeDasharray=a.dep?"5 5":dash; el.style.strokeDashoffset=a.dep?"0":L; el.style.opacity=a.dep?"0":""; el.getBoundingClientRect();
    el.style.transition=""; el.style.transitionDelay=(delay||0)+"ms";
    if(a.dep){ el.style.transition="opacity .9s ease "+(delay||0)+"ms"; el.style.opacity="1"; } else el.style.strokeDashoffset="0";
    setTimeout(function(){ el.style.transition=""; el.style.transitionDelay=""; el.style.strokeDasharray=""; el.style.strokeDashoffset=""; el.style.opacity=""; a.prog=1; },(delay||0)+1000);
  }); kick(); }
function setHover(run){ if(HOV===run) return; HOV=run; ARCS.forEach(function(a){ a.hov=!!run&&a.run===run; if(a.line){ a.line.classList.toggle("hov",a.hov); a.halo.classList.toggle("hov",a.hov); } }); kick(); }
function labels(r,c){
  var el=$("mLabels"), key=r?r.id+"|"+MP.focus+"|"+(c?c.id:""):""; if(el._key===key) return; el._key=key;
  if(!r){ el.innerHTML=""; return; }
  var ids=siteIds(r).slice(), cx=0; if(c) siteIds(c).forEach(function(x){ if(ids.indexOf(x)<0) ids.push(x); }); ids.forEach(function(s){ cx+=xy(SBY[s])[0]/ids.length; });
  el.innerHTML=ids.map(function(s){ return '<span class="mlab2'+(ids.length>1&&xy(SBY[s])[0]<cx-.01?" left":"")+(MP.focus===s?" hot":"")+'" data-s="'+esc(s)+'"><b>'+esc(SBY[s].name)+'</b></span>'; }).join("");
  place(); requestAnimationFrame(declutter);
}
/* Labels of the selected run: flip a label to the other side when it would cover another, and drop it when neither side is free. */
function declutter(){
  if(MP.layer==="co") coPaint();
  var els=Array.prototype.slice.call($("mLabels").children); if(!els.length) return;
  var box=$("mapbox").getBoundingClientRect(), bottom=box.bottom-(side()?0:MP.vis), placed=[];
  els.forEach(function(el){ el.classList.remove("nolab"); var o=SITEBY[el.getAttribute("data-s")]; if(o&&o.p) placed.push({el:el,left:box.left+o.p[0]-10,right:box.left+o.p[0]+10,top:box.top+o.p[1]-10,bottom:box.top+o.p[1]+10}); });
  var hit=function(a,b){ return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom; };
  els.forEach(function(el){
    var b=el.querySelector("b"), first=el.classList.contains("left"), ok=false;
    for(var k=0;k<2&&!ok;k++){ el.classList.toggle("left",k?!first:first); var r=b.getBoundingClientRect(); ok=r.left>=box.left+2&&r.right<=box.right-2&&r.top>=box.top+52&&r.bottom<=bottom&&!placed.some(function(p){return p.el!==el&&hit(r,p);}); }
    if(ok) placed.push(b.getBoundingClientRect()); else el.classList.add("nolab");
  });
}
/* ---------- the frame loop ---------- */
function live(){ return FX&&S.view==="map"&&!$("v-map").hidden&&document.visibilityState!=="hidden"; }
function kick(){ if(!LOOP&&FX) LOOP=requestAnimationFrame(frame); }
function frame(now){
  LOOP=0; if(!live()) return;
  if(!reduced()){ drawFx(now); LOOP=requestAnimationFrame(frame); }
}
function sizeCanvas(){ var sz=mapSize(); DPR=1; /* soft glows lose nothing at standard resolution, and it quarters the pixels handed to the compositor each frame */ FV.width=Math.round(sz[0]*DPR); FV.height=Math.round(sz[1]*DPR); FV.style.width=sz[0]+"px"; FV.style.height=sz[1]+"px"; FXR=[]; }
/* The moving layer: light travelling along the links, more and brighter on the open run, and the pulse of its sites. */
function drawFx(now){
  /* Only what falls on the canvas is drawn: zoomed in, a link's lights can sit hundreds of thousands of pixels away, and drawing them there is slow. */
  var sel=!!MP.drawn, nr=[], cw=FV.width/DPR, ch=FV.height/DPR, inView=function(x,y,r){ return x>-r&&y>-r&&x<cw+r&&y<ch+r; }, mark=function(x,y,r){ nr.push([x-r-1,y-r-1,2*r+2]); };
  FX.setTransform(DPR,0,0,DPR,0,0);
  FXR.forEach(function(q){ FX.clearRect(q[0],q[1],q[2],q[2]); });
  ARCS.forEach(function(a){
    if(!a.vis||(a.al<.3&&!a.hov)||a.prog<1||!a.sc) return;
    var on=a.on||a.hov, n=on?Math.max(1,Math.min(6,Math.round(a.len/70))):1, tail=on?6:2, sp=on?120:46, sz=on?13:10, step=on?3:5, base=now/1000*sp/a.len+a.seed, img=sprite(KC[a.k]);
    if(sel&&!on) return;
    for(var j=0;j<n;j++){
      var u=(base+j/n)%1, fade=Math.min(1,u*8,(1-u)*8);
      for(var q=0;q<tail;q++){ var uu=u-q*(step/a.len); if(uu<0) break; var pt=bez(a.sc,uu), z=sz*(1-q*(on?.13:.2)); if(!inView(pt[0],pt[1],z)) continue; FX.globalAlpha=Math.max(.6,a.al)*(on?1:.65)*(1-q*(on?.16:.32))*fade; FX.drawImage(img,pt[0]-z/2,pt[1]-z/2,z,z); mark(pt[0],pt[1],z/2); }
    }
  });
  SITES.forEach(function(o){
    if(!o.on||o.al<.05||!o.p||!inView(o.p[0],o.p[1],30)) return;
    var col=o.kOn>=0?KC[o.kOn]:DOT, ph=(now/2400+o.seed)%1; if(o.kOn===3) col=INK;
    FX.globalAlpha=(1-ph)*.7; FX.strokeStyle=col; FX.lineWidth=2; FX.beginPath(); FX.arc(o.p[0],o.p[1],8+ph*20,0,6.2832); FX.stroke(); mark(o.p[0],o.p[1],30);
  });
  FX.globalAlpha=1; FXR=nr;
}
/* ---------- what is under a point ---------- */
function segDist(px,py,a,b){ var dx=b[0]-a[0], dy=b[1]-a[1], l=dx*dx+dy*dy, u=l?Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l)):0, x=a[0]+u*dx-px, y=a[1]+u*dy-py; return Math.sqrt(x*x+y*y); }
function arcDist(px,py,s){ var best=1e9, prev=s[0]; for(var i=1;i<=24;i++){ var pt=bez(s,i/24); best=Math.min(best,segDist(px,py,prev,pt)); prev=pt; } return best; }
/* Taps and hovers are resolved by distance, so the open run wins near its own links and a dense cluster can be told apart. */
function hitAt(x,y){
  var dots=[], arc=null, ad=1e9, sel=MP.run;
  SITES.forEach(function(o){ if(!o.vis||!o.p) return; dots.push({id:o.id,d:Math.hypot(o.p[0]-x,o.p[1]-y)}); });
  dots.sort(function(a,b){return a.d-b.d;});
  ARCS.forEach(function(a){ if(!a.vis||!a.sc) return; var d=arcDist(x,y,a.sc)-(a.run===sel?10:0); if(d<ad){ ad=d; arc=a.run; } });
  return {dots:dots,dot:dots[0]||null,arc:arc,ad:ad};
}
function siteTap(sid){
  var cur=mrun(MP.run);
  if(cur&&onMap(cur)&&siteIds(cur).indexOf(sid)>=0){ MP.focus=sid; renderPanel(true); paint(); if(!side()&&MP.detent==="peek") setDetent("half"); return; }
  var r=placedShown().filter(function(x){return siteIds(x).indexOf(sid)>=0;})[0]||placedAll().filter(function(x){return siteIds(x).indexOf(sid)>=0;})[0]; if(r) pick(r.id,sid);
}
/* Links within reach of a point, nearest first, one entry per run; the open run counts as a little nearer. */
function linksNear(x,y,R){ var by={};
  ARCS.forEach(function(a){ if(!a.vis||!a.sc) return; var d=arcDist(x,y,a.sc)-(a.run===MP.run?6:0); if(d<=R&&(!(a.run in by)||d<by[a.run])) by[a.run]=d; });
  return Object.keys(by).map(function(r){ return {run:r,d:by[r]}; }).sort(function(a,b){ return a.d-b.d; }); }
/* A tap is resolved in a fixed order: a site, then a link, then the country. Reach is sized for a finger on touch screens. */
function mapTap(x,y){
  chooser(null);
  /* In the Regulation layer a tap picks the jurisdiction under it, or clears the choice. */
  /* In the Companies layer a tap on the map away from a marker closes the open company or list. */
  var at0=Date.now(), later=function(fn){ clearTimeout(MP.emptyT); MP.emptyT=setTimeout(function(){ if((MP.dblAt||0)>=at0-40) return; fn(); },320); }; /* the first tap of a double tap never acts: the double only zooms */
  if(MP.layer==="co"){ if(MP.coSel||MP.coCl) later(function(){ MP.coCl=null; pickCo(""); if(!side()&&MP.detent!=="full") setDetent("peek"); }); return; }
  /* A tap on a tinted shape opens the jurisdiction drawn there; elsewhere the country under the point decides. */
  if(MP.layer==="reg"){ var mb=$("mapbox").getBoundingClientRect(), hitP=document.elementsFromPoint(mb.left+x,mb.top+y).filter(function(el){ return el.classList&&el.classList.contains("pol"); })[0];
    var wr=MP.t.invert([x,y]), jr=hitP?hitP.getAttribute("data-j"):jurOfCtry(wr?ctryAt(wr[0],wr[1]):""); later(function(){ pickJur(jr&&regCounts()[jr]?jr:""); }); return; }
  var touch=MP.touch, h=hitAt(x,y), near=h.dots.filter(function(d){ return d.d<=(touch?20:11); }), links=linksNear(x,y,touch?18:9);
  var dotFirst=near.length&&(!links.length||near[0].d<=links[0].d+4);
  /* Close sites of one run open that run; close sites of different runs are zoomed into so they can be told apart. */
  var oneRun=near.length>1&&near.slice(1).every(function(d){ var a=(SITEBY[d.id]&&SITEBY[d.id].runs)||[], b=(SITEBY[near[0].id]&&SITEBY[near[0].id].runs)||[]; return a.length===1&&b.length===1&&a[0]===b[0]; });
  if(dotFirst&&!oneRun&&near.length>1&&near[1].d-near[0].d<10&&near[0].d>6&&MP.t.k<MP.kWorld*10){ var ps=near.map(function(d){ return xy(SBY[d.id]); }); $("mTip").classList.remove("on"); flyTo(fitT([Math.min.apply(null,ps.map(function(p){return p[0];})),Math.min.apply(null,ps.map(function(p){return p[1];})),Math.max.apply(null,ps.map(function(p){return p[0];})),Math.max.apply(null,ps.map(function(p){return p[1];}))],40,true,MP.kWorld*30),false,declutter); return; }
  if(dotFirst){ siteTap(near[0].id); return; }
  if(links.length){
    /* Asked only when two links are about equally near; the list then offers every link within a finger's reach, up to five. */
    var close=links.filter(function(l){ return l.d-links[0].d<=3; }), mine=close.some(function(l){ return l.run===MP.run; });
    if(close.length>1&&!mine){ chooser(links.slice(0,5).map(function(l){ return l.run; }),x,y); return; }
    var id=mine?MP.run:links[0].run;
    if(id===MP.run){ MP.focus="link"; renderPanel(true); paint(); } else pick(id,"link");
    return;
  }
  /* A tap on empty map (closing the run, or choosing the country under it) waits a moment, so the first tap of a double tap or double click never moves the map that the double tap is about to zoom. */
  var at=Date.now(); clearTimeout(MP.emptyT); MP.emptyT=setTimeout(function(){
    if((MP.dblAt||0)>=at-40) return; /* this tap turned out to be the first of a double: the double only zooms */
    if(MP.run){ if(!near.length&&!linksNear(x,y,32).length) deselect(); return; }
    var wc=MP.t.invert([x,y]), cc=wc?ctryAt(wc[0],wc[1]):"";
    if(cc&&cc!==MP.ctry) setCountry(cc); else if(MP.ctry) setCountry("");
  },320);
}
/* Two links equally near a tap: a short list asks which run was meant. */
function chooser(runs,x,y){ var c=$("mChoose"); if(!c) return;
  if(!runs){ if(!c.hidden){ c.hidden=true; c.innerHTML=""; } return; }
  c.innerHTML='<p>Which run?</p>'+runs.map(function(id){ var r=mrun(id); return r?'<button type="button" data-mpick="'+esc(id)+'"><i class="kd '+kc(r)+'"></i>'+esc(r.name)+'</button>':""; }).join("");
  c.hidden=false; var b=$("mapbox").getBoundingClientRect(), w=c.offsetWidth, hh=c.offsetHeight, room=b.height-(side()?0:MP.vis)-8;
  /* below the layer bar and any filter pills under it */
  var top=side()?60:64, pl=$("mPills"); if(pl&&pl.children.length){ var pr=pl.getBoundingClientRect(); if(pr.height) top=Math.max(top,Math.round(pr.bottom-b.top+8)); } $("mTip").classList.remove("on"); c.style.transform="translate("+Math.round(Math.max(8,Math.min(x-w/2,b.width-w-8)))+"px,"+Math.round(y+16+hh>room?Math.max(top,y-16-hh):Math.max(top,y+16))+"px)";
}
/* ---------- countries: tapped to filter, tinted where a shown run has a site ---------- */
var CTRY=[], CBY={}, CSITE={}, CCX=null;
function initCountries(){ var G=window.__GEO; if(!G.countries) return; CCX=document.createElement("canvas").getContext("2d"); CTRY=G.countries.map(function(c){ var o={n:c.n,d:c.d,p:new Path2D(c.d)}; CBY[c.n]=o; return o; }); }
function ctryAt(x,y){ if(!CCX) return ""; for(var i=0;i<CTRY.length;i++) if(CCX.isPointInPath(CTRY[i].p,x,y)) return CTRY[i].n; return ""; }
/* A coastal site can fall just outside a simplified outline; it then takes the nearest country within about 250 km. */
function ctryOf(sid){ if(sid in CSITE) return CSITE[sid]; var s=SBY[sid]; if(!s||!PROJ) return ""; var p=xy(s), c=ctryAt(p[0],p[1]);
  for(var r=1.5;!c&&r<=6;r+=1.5) for(var a=0;a<8&&!c;a++) c=ctryAt(p[0]+r*Math.cos(a*Math.PI/4),p[1]+r*Math.sin(a*Math.PI/4));
  return (CSITE[sid]=c); }
function ctryBox(n){ var o=CBY[n]; if(!o) return null; if(!o.box){ var v=o.d.match(/-?\d+(\.\d+)?/g).map(Number), x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(var i=0;i+1<v.length;i+=2){ x0=Math.min(x0,v[i]); x1=Math.max(x1,v[i]); y0=Math.min(y0,v[i+1]); y1=Math.max(y1,v[i+1]); } o.box=[x0,y0,x1,y1]; } return o.box; }
function setCountry(n){
  MP.ctry=n; MP.area=""; MP.reg=""; stopPlay(); renderPanel(true); paint();
  if(!n){ MP.reg="world"; regChips(); flyView(false,declutter); return; }
  var ps=[]; placedShown().forEach(function(r){ (r.placed||[]).forEach(function(p){ if(ctryOf(p.site)===n) ps.push(xy(SBY[p.site])); }); });
  var b=ps.length?[Math.min.apply(null,ps.map(function(p){return p[0];})),Math.min.apply(null,ps.map(function(p){return p[1];})),Math.max.apply(null,ps.map(function(p){return p[0];})),Math.max.apply(null,ps.map(function(p){return p[1];}))]:ctryBox(n);
  if(b) flyTo(fitT(b,ps.length?40:0,false,ps.length?undefined:MP.kWorld*8),false,declutter);
}
/* A tinted country many screens across costs a lot to paint and shows only as a wash, so it is left out at that zoom; smaller ones stay. */
function sizeTints(){ var g=$("mCtry"); if(!g||!MP.t) return; var sz=mapSize(), lim=6*sz[0]*sz[1];
  Array.prototype.forEach.call(g.children,function(el){ var b=ctryBox(el.getAttribute("data-c")); if(!b) return; var big=(b[2]-b[0])*(b[3]-b[1])*MP.t.k*MP.t.k>lim&&!el.classList.contains("sel"); if(el._big!==big){ el._big=big; el.style.display=big?"none":""; } }); }
function paintCountries(){
  var g=$("mCtry"); if(!g||!CTRY.length) return; var inv={};
  placedShown().forEach(function(r){ (r.placed||[]).forEach(function(p){ var c=ctryOf(p.site); if(c) inv[c]=1; }); });
  if(MP.ctry) inv[MP.ctry]=1;
  var sig=Object.keys(inv).sort().join("|")+"#"+MP.ctry; if(g._sig===sig) return; g._sig=sig;
  var have={}; Array.prototype.forEach.call(g.children,function(el){ have[el.getAttribute("data-c")]=el; });
  Object.keys(have).forEach(function(n){ if(!inv[n]){ var el=have[n]; el.classList.remove("on"); setTimeout(function(){ if(!el.classList.contains("on")&&el.parentNode) el.parentNode.removeChild(el); },500); } });
  Object.keys(inv).forEach(function(n){ var el=have[n]; if(!el){ el=document.createElementNS("http://www.w3.org/2000/svg","path"); el.setAttribute("d",CBY[n].d); el.setAttribute("data-c",n); g.appendChild(el); el.getBoundingClientRect(); }
    el.setAttribute("class","ctry on"+(n===MP.ctry?" sel":"")); });
  Array.prototype.forEach.call(g.children,function(c){ c._big=undefined; }); sizeTints();
}
/* ---------- zoom ---------- */
/* The wheel and trackpad zoom glide: each notch sets a target and the view eases towards it about the pointer. */
var WT=null, WQ=0, WA=null;
function zoomAt(x,y,f){
  var cur=WT||MP.t, ext=ZOOM.scaleExtent(), k=Math.max(ext[0],Math.min(ext[1],cur.k*f));
  WA={x:x,y:y,b:MP.t.invert([x,y])}; WT=d3.zoomIdentity.scale(k);
  if(MP.reg){ MP.reg=""; regChips(); }
  d3.select("#mapbox").interrupt(); FLY++;
  if(!WQ) WQ=requestAnimationFrame(wheelStep);
}
function wheel(e){
  e.preventDefault(); if(!ZOOM) return;
  var b=$("mapbox").getBoundingClientRect(), d=e.deltaY*(e.deltaMode===1?16:e.deltaMode?400:1);
  zoomAt(e.clientX-b.left,e.clientY-b.top,Math.exp(-d*(e.ctrlKey?.011:.0026)));
}
function wheelStep(){
  WQ=0; if(!WT||!WA) return;
  var c=MP.t, lk=Math.log(c.k), tk=Math.log(WT.k), k=Math.exp(lk+(tk-lk)*(reduced()?1:.24));
  var t=d3.zoomIdentity.translate(WA.x-WA.b[0]*k,WA.y-WA.b[1]*k).scale(k);
  d3.select("#mapbox").call(ZOOM.transform,t);
  if(Math.abs(Math.log(k/WT.k))>.002) WQ=requestAnimationFrame(wheelStep); else { WT=null; declutter(); }
}
function buildMap(){
  if(MP.built||!mapReady()||!mapVisible()) return;
  MP.built=true;
  PROJ=d3.geoNaturalEarth1().fitExtent([[0,0],[1000,520]],{type:"Sphere"});
  var G=window.__GEO; if(!G.land&&G.countries) G.land=G.countries.map(function(c){return c.d;}).join("");
  $("mLand").setAttribute("d",G.land); $("mBord").setAttribute("d",G.borders); initCountries();
  FV=$("mFx"); FX=FV.getContext("2d"); readColours(); sizeCanvas(); setWorld();
  /* A click survives a few pixels of hand movement; d3 would otherwise drop it after any movement at all. */
  ZOOM=d3.zoom().clickDistance(6).tapDistance(12).scaleExtent([MP.kWorld*.85,MP.kWorld*140]).translateExtent([[-300,-220],[1300,740]])
    /* Presses on the map's own controls never start a pan, which would also swallow the next click elsewhere. */
    .filter(function(e){ return e.type!=="wheel"&&!e.button&&!(e.target&&e.target.closest&&e.target.closest(".mjur,.mregs,.mzoom,.mworld,.mlg,.mchoose,.mtop,.mpills,.mco")); })
    .on("start",function(e){ if(!e.sourceEvent) return; glideStop(); GL.s=[]; GL.pinch=false; GL.k=e.transform.k; stillFx(true); })
    .on("zoom",function(e){ MP.t=e.transform; if(e.sourceEvent&&MP.reg){ MP.reg=""; regChips(); } if(e.sourceEvent){ WT=null; chooser(null);
      var se=e.sourceEvent; if((se.touches&&se.touches.length>1)||Math.abs(e.transform.k-GL.k)>1e-9) GL.pinch=true; GL.s.push([performance.now(),e.transform.x,e.transform.y]); if(GL.s.length>6) GL.s.shift(); } place(); syncWorld(); })
    .on("end",function(e){ if(e.sourceEvent) GL.ends=(GL.ends||0)+1; if(GL.raf) return; if(e.sourceEvent&&!GL.pinch&&!reduced()){ var now=performance.now(), s=GL.s.filter(function(p){ return now-p[0]<160; }); GL.gap=GL.s.length?now-GL.s[GL.s.length-1][0]:-1; if(s.length>1){ var a=s[0], b=s[s.length-1], dt=b[0]-a[0]; if(now-b[0]<120&&dt>0){ var vx=(b[1]-a[1])/dt, vy=(b[2]-a[2])/dt, sp=Math.hypot(vx,vy); if(sp>.3){ if(sp>6){ vx*=6/sp; vy*=6/sp; } glideFrom(vx,vy); return; } } } } declutter(); stillFx(false); });
  d3.select("#mapbox").call(ZOOM);
  $("mWorld").addEventListener("click",worldView);
  /* As in other maps: a double click or double tap zooms in and Shift with a double click zooms out (d3's own behaviour);
     a tap with two fingers zooms out one step, around the point between them. */
  /* Listened for on the map's parent, before d3, which stops a touch from reaching later listeners on the map itself. */
  (function(){ var tf=null, mb=$("mapbox"), host=mb.parentNode, on=function(e){ return e.target&&e.target.closest&&e.target.closest("#mapbox")&&!e.target.closest(".mzoom,.mworld,.mlg,.mtop,.mpills,.mchoose,.mregs"); };
    host.addEventListener("touchstart",function(e){ if(!on(e)){ tf=null; return; } if(e.touches.length===2){ var b=mb.getBoundingClientRect(), a=e.touches[0], c=e.touches[1]; tf={t:Date.now(),k:MP.t.k,x:(a.clientX+c.clientX)/2-b.left,y:(a.clientY+c.clientY)/2-b.top,p:[[a.clientX,a.clientY],[c.clientX,c.clientY]]}; } else if(e.touches.length>2) tf=null; },{passive:true,capture:true});
    host.addEventListener("touchmove",function(e){ if(!tf) return; for(var i=0;i<e.touches.length&&i<2;i++){ var t=e.touches[i]; if(Math.hypot(t.clientX-tf.p[i][0],t.clientY-tf.p[i][1])>10){ tf=null; return; } } },{passive:true,capture:true});
    host.addEventListener("touchend",function(e){ if(!tf||e.touches.length) return; var f=tf; tf=null;
      if(Date.now()-f.t<350&&Math.abs(MP.t.k-f.k)<f.k*.02&&ZOOM) d3.select(mb).transition().duration(reduced()?0:300).call(ZOOM.scaleBy,.5,[f.x,f.y]); },{passive:true,capture:true});
  })();
  $("mapbox").addEventListener("wheel",wheel,{passive:false});
  MP.t=fitT(boxOf(MREG.world)); d3.select("#mapbox").call(ZOOM.transform,MP.t);
  var mq=window.matchMedia("(prefers-color-scheme: dark)"), re=function(){ readColours(); kick(); };
  if(mq.addEventListener) mq.addEventListener("change",re); else if(mq.addListener) mq.addListener(re);
  window.addEventListener("dtt-theme",re);
  document.addEventListener("visibilitychange",function(){ LAST=0; kick(); });
}
function setWorld(){ var w=boxOf(MREG.world), sz=mapSize(); MP.kWorld=Math.min(sz[0]/(w[2]-w[0]),sz[1]/(w[3]-w[1])); if(ZOOM) ZOOM.scaleExtent([MP.kWorld*.85,MP.kWorld*140]); }
function regChips(){ var cur=MP.area||(MP.reg==="world"?"world":""); Array.prototype.forEach.call(document.querySelectorAll("[data-mreg]"),function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-mreg")===cur)); }); }

/* ---------- the panel ---------- */
/* On a phone the panel is a sheet with three heights. Peek shows the timeline and the top of the list. */
function detents(){
  var H=$("mWrap").clientHeight, head=$("mGrab").offsetHeight, q=$("mBody").querySelector(".mbar,.mhead,.mjhead,.mjrow");
  /* Peek ends under the coordination chips, or under the title of an open run. */
  var peek=Math.min(H*.45,q?q.offsetTop+q.offsetHeight+6:head+64);
  return {peek:Math.round(peek),half:Math.round(Math.max(H*.54,peek+120)),full:H-8,H:H};
}
function setDetent(d,refit){
  var p=$("mPanel");
  if(side()){ MP.vis=0; p.style.transform=""; p.style.height=""; p.removeAttribute("data-detent"); return; }
  var D=detents(); MP.detent=d; MP.vis=D[d];
  p.style.height=D.full+"px"; p.style.transform="translateY("+(D.full-D[d])+"px)";
  /* Below full height the list does not scroll: a swipe moves the sheet instead, as in Maps. */
  if(d!=="full") $("mBody").scrollTop=0;
  p.setAttribute("data-detent",d);
  regPlace(); syncWorld();
  $("v-map").style.setProperty("--mvis",D[d]+"px");
  if(refit&&MP.built&&d!=="full") flyView(false,declutter);
}
function tlCounts(){ var all={}, mp={}; S.runs.forEach(function(r){ var v=yearOf(r); if(!v) return; all[v]=(all[v]||0)+1; if(onMap(r)) mp[v]=(mp[v]||0)+1; }); return [all,mp]; }
function tlHead(){ var on=placedShown().length, txt=ranged()?(MP.y0===MP.y1?MP.y0:MP.y0+" to "+MP.y1):"All years";
  return '<div class="mt-h" aria-label="'+txt+', '+plural(on,"run")+' on the map"><button type="button" class="mplay'+(MP.playing?" on":"")+'" data-mplay aria-label="'+(MP.playing?"Pause":"Play the years")+'">'+(MP.playing?PAUSE:PLAY)+'</button>'+(ranged()&&!MP.playing?'<button type="button" class="mclear" data-myears aria-label="All years">'+XICON+'</button>':"")+'</div>'; }
function timelineHtml(){
  var yr=years(), c=tlCounts()[1], max=1, y, h='<div class="mt-bars" id="mBars" role="group" aria-label="Years">';
  for(y=yr[0];y<=yr[1];y++) max=Math.max(max,c[y]||0);
  for(y=yr[0];y<=yr[1];y++) h+='<button type="button" class="yb" data-y="'+y+'" aria-label="'+y+', '+plural(c[y]||0,"run")+' on the map"><small><b class="n">'+(yr[1]-yr[0]>5?"’"+String(y).slice(2):y)+'</b></small><span class="bar"><i class="p" style="width:'+Math.round((c[y]||0)/max*100)+'%"></i></span></button>';
  return tlHead()+h+'</div>';
}
/* The timeline is rebuilt only when the years change; otherwise its header and the state of each bar are updated in place. */
function syncTimeline(){
  var el=$("mTime"); el.style.visibility=S.runs.length?"":"hidden"; var yr=years(), sig=yr.join("-")+"|"+S.runs.length+"|"+S.sites.length;
  if(el._sig!==sig){ el._sig=sig; el.innerHTML=timelineHtml(); }
  else { var hd=el.querySelector(".mt-h"), tmp=document.createElement("div"); tmp.innerHTML=tlHead(); el.replaceChild(tmp.firstChild,hd); }
  Array.prototype.forEach.call(el.querySelectorAll(".yb"),function(b){ var y=+b.getAttribute("data-y"), inr=!ranged()||(y>=MP.y0&&y<=MP.y1); b.classList.toggle("in",inr); b.setAttribute("aria-pressed",String(ranged()&&inr)); });
}
function fig(label,v,note){ return '<div class="mcell"><span>'+termLabel(label)+'</span>'+(v?'<b class="n">'+(/^over /.test(v)?'<small class="pre">over</small>'+esc(v.slice(5)):esc(v))+'</b>':'<b class="na">Not given</b>')+(note?'<small>'+esc(note)+'</small>':"")+'</div>'; }
/* The figures a reader looks for first: model size, accelerators and tokens, as the record states them. */
function keyFigs(r){
  var f=[]; if(r.params) f.push([fmtParams(r.params),termLabel("parameters","parameter")]);
  if(r.gpus) f.push([fmtN(r.gpus),termLabel(r.gpus===1?"accelerator":"accelerators","accelerator")+(r.chips?esc(", "+r.chips):"")]);
  if(r.tokens) f.push([fmtTokens(r.tokens),termLabel("training tokens","token")]);
  if(powerW(r)) f.push([fmtPower(powerW(r)),termLabel("accelerator power","power")+" "+estLink("power")]);
  return f.length?'<div class="mkey">'+f.map(function(x){ return '<div><b class="n">'+esc(x[0])+'</b><span>'+x[1]+'</span></div>'; }).join("")+'</div>':"";
}
/* A site's description such as "Eight H100" or "1,536 GPUs" gives a chip count and a type; anything else stays as text. */
var NUMW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,sixteen:16,twenty:20,"thirty-two":32,"sixty-four":64};
function chipCount(at){
  var m=/^\s*(\d[\d,]*|[a-z-]+)\s+(.+)$/i.exec(at||""); if(!m) return null;
  var n=/^\d/.test(m[1])?+m[1].replace(/,/g,""):NUMW[m[1].toLowerCase()]; if(!n) return null;
  var rest=m[2].trim(); if(!/^(H100|H200|H800|A100|A800|GH200|GB200|GB300|B200|B300|T4|V100|L40S?|MI\d+X?|TPU|NPU|GPU|accelerator|chip|Ascend)/i.test(rest)) return null;
  return {n:n,type:rest.replace(/\s+on\s+.*$/i,"")};
}
function chipViz(c){
  var g='<span class="mchips" aria-hidden="true">';
  if(c.n<=32){ for(var i=0;i<c.n;i++) g+='<i></i>'; }
  else g+='<em class="stack"><i></i><i></i><i></i></em>';
  return g+'</span><span class="mcount"><b class="n">'+fmtN(c.n)+'</b> '+esc(c.type)+'</span>';
}
function cmpBar(){ var c=MP.cmp?mrun(MP.cmp):null; if(!c||MP.layer!=="runs") return ""; var self=c.id===MP.run||!mrun(MP.run); /* with no second run open, the pinned run is still waiting for one */ return '<div class="mcmpbar"><i class="kd '+kc(c)+'"></i><span class="l">'+(self?"Pinned,":"Comparing with")+'</span><b>'+esc(self?"choose a second run":c.name)+'</b><button type="button" class="mcmpx" data-mcmpx aria-label="Stop comparing">'+XICON+'</button></div>'; }
/* The record's own figures for two runs, side by side: nothing is derived, and a figure a source does not give reads Not given. */
function cmpHtml(a,b){
  var cell=function(r,v,self){ return v?'<b class="n">'+esc(v)+(self&&r.self?'<small>Self-reported</small>':"")+'</b>':'<b class="na">Not given</b>'; };
  var rows=[["Parameters",function(r){return r.params?fmtParams(r.params):"";}],["Tokens",function(r){return r.tokens?fmtTokens(r.tokens):"";}],["Accelerators",function(r){return r.gpus?fmtN(r.gpus):"";}],["Chips",function(r){return r.chips;}],["Sites",function(r){return r.sites?fmtN(r.sites):"";}],["Nodes",function(r){return r.nodes?fmtN(r.nodes):"";}],["Owners",function(r){return r.owners?fmtN(r.owners):"";}],
    ["Distance",function(r){return r.dist?fmtN(Math.round(r.dist))+" km":"";},1],["Bandwidth",function(r){return r.link?fmtLink(r.link):"";},1],["Latency",function(r){return r.lat?fmtN(r.lat)+" ms":"";},1],["Efficiency",function(r){return r.eff?effVal(r):"";},1],["Power, est.",function(r){return powerW(r)?fmtPower(powerW(r)):"";}],
    ["Coordination",function(r){return r.k>=0?KLAB[r.k]:"";}],["Evidence",function(r){return demo(r)?"Demonstrated":"Indicative";}],["Training",function(r){return r.x?XLAB[r.x]:"";}],["Date",function(r){return r.date?fmtDate(r):"";}]];
  var h='<div class="mcmp" role="table" aria-label="Comparison"><div class="mcmpr mcmph" role="row"><span></span><button type="button" class="mcmpn" data-mswap aria-label="Open '+esc(a.name)+'"><i class="kd '+kc(a)+'"></i>'+esc(a.name)+'</button><span class="mcmpn cur"><i class="kd '+kc(b)+'"></i>'+esc(b.name)+'</span></div>';
  rows.forEach(function(x){ var va=x[1](a), vb=x[1](b); if(!va&&!vb) return; h+='<div class="mcmpr" role="row"><span role="rowheader">'+termLabel(x[0])+'</span>'+cell(a,va,x[2])+cell(b,vb,x[2])+'</div>'; });
  return h+'</div>';
}
function detailHtml(r){
  var placed=onMap(r), ids=placed?siteIds(r):[], focus=placed&&MP.focus!=="link"&&ids.indexOf(MP.focus)>=0?MP.focus:"link";
  if(focus==="link"&&placed&&!pairs(r).length) focus=ids[0];
  var list=recRuns(), i=list.map(function(x){return x.id;}).indexOf(r.id); /* Previous and Next follow the list the reader sees, runs off the map included */
  var h='<div class="mnav"><button type="button" class="mback" data-mdesel>'+BACK+'Runs</button>'+(i>=0&&list.length>1?'<span class="n">'+(i+1)+' of '+list.length+'</span><button type="button" class="mstep" data-mstep="-1" aria-label="Previous run">'+BACK+'</button><button type="button" class="mstep" data-mstep="1" aria-label="Next run">'+NEXT+'</button>':"")+(S.runs.length>1?'<button type="button" class="mstep mcmpb" data-mcmp aria-pressed="'+(MP.cmp===r.id)+'" aria-label="'+(MP.cmp===r.id?"Stop comparing":"Compare with another run")+'">'+CMPI+'<span>'+(MP.cmp===r.id?"Comparing":"Compare")+'</span></button>':"")+'<button type="button" class="mstep mcite" data-cite="'+esc(r.id)+'" aria-haspopup="dialog" aria-label="Cite this run">'+QUOTE+'</button>'+(document.documentElement.classList.contains("public")?'<button type="button" class="mstep mshare" data-mshare aria-label="Share this run">'+SHARE+'</button>':"")+'</div>'+cmpBar();
  h+='<div class="mhead"><span class="mk"><i class="kd '+kc(r)+'"></i>'+(r.k>=0?KLAB[r.k]:"")+'</span><h2 class="mt">'+esc(r.name)+'</h2><p class="mo">'+esc(r.org)+(r.org?" · ":"")+fmtDate(r)+'</p>';
  h+='<span class="meta"><span class="chip '+(r.ev==="real"?"primary":"ind")+'">'+evLabel(r)+'</span>'+xChip(r)+(r.self?'<span class="chip">Self-reported</span>':"")+(r.mixed?'<span class="chip">Mixed chips</span>':"")+'</span>'+(r.plain&&!cmpRun()?'<p class="mplain">'+gloss(r.plain)+'</p>':"")+(cmpRun()?"":keyFigs(r))+'</div>'+(cmpRun()?cmpHtml(cmpRun(),r):"");
  if(placed){
    var sb=function(id){ var s=SBY[id], p=r.placed.filter(function(x){return x.site===id;})[0]; var cc=p&&chipCount(p.at); return '<button type="button" class="msb'+(cc?' hasc':'')+'" data-mfocus="'+esc(id)+'" aria-pressed="'+(focus===id)+'"><b>'+esc(s.name)+'</b>'+(cc?chipViz(cc):'<span>'+(p&&p.at?esc(p.at):s.prec==="region"?"Placed by region":esc(s.where))+'</span>')+'</button>'; };
    var np=pairs(r).length, lk=np?'<button type="button" class="mlk '+kc(r)+'" data-mfocus="link" aria-pressed="'+(focus==="link")+'"><b class="n">'+(r.dist?fmtN(Math.round(r.dist))+" km":r.link?fmtLink(r.link):plural(np,"link"))+'</b><i></i><span>'+(np>1?plural(np,"link"):"Link")+'</span></button>':"";
    if(ids.length>1||lk) h+=ids.length===2&&lk?'<div class="msch pair">'+sb(ids[0])+lk+sb(ids[1])+'</div>':'<div class="msch many">'+ids.map(sb).join("")+lk+'</div>';
  } else h+='<p class="mnot">'+PIN+'The record names no site for this run, so it is not on the map.</p>';
  if(focus==="link"){
    var self=r.self?"Self-reported":"";
    h+=(placed&&pairs(r).length>1?'<p class="mlab">Across the run\'s links</p>':"")+'<div class="mfigs">'+fig("Distance",r.dist?fmtN(Math.round(r.dist))+" km":"",r.dist?self:"")+fig("Bandwidth",r.link?fmtLink(r.link):"",r.link?self:"")+fig("Latency",r.lat?fmtN(r.lat)+" ms":"",r.lat?self:"")+fig("Efficiency",r.eff?effVal(r):"",r.eff?self:"")+'</div>';
    var notes=[]; if(r.distNote) notes.push(["Distance",r.distNote]); if(r.linkNote) notes.push(["Bandwidth",r.linkNote]); if(r.latNote) notes.push(["Latency",r.latNote]); if(r.effNote) notes.push(["Efficiency",r.effNote]);
    if(notes.length) h+='<dl class="facts mnotes">'+notes.map(function(n){return '<dt>'+termLabel(n[0])+'</dt><dd>'+gloss(n[1])+'</dd>';}).join("")+'</dl>';
  } else {
    var s=SBY[focus], p=r.placed.filter(function(x){return x.site===focus;})[0], others=placedAll().filter(function(o){return o.id!==r.id&&siteIds(o).indexOf(focus)>=0;});
    h+='<div class="mplace"><b>'+esc(s.name)+'</b>'+(s.where?'<span>'+esc(s.where)+'</span>':"")+(s.prec==="region"?'<span class="chip conflict">Placed by region</span>':"")+'</div>';
    h+='<dl class="facts"><dt>At this site</dt><dd'+(p&&p.at?"":' class="quiet"')+'>'+(p&&p.at?esc(p.at):"Not given")+'</dd>'+(s.coordNote?'<dt>On the map</dt><dd>'+esc(s.coordNote)+'</dd>':"")+'</dl>';
    if(others.length) h+='<p class="mlab">Other runs here</p><div class="mothers">'+others.map(function(o){ return '<button type="button" data-mpick="'+esc(o.id)+'" data-mf="'+esc(focus)+'"><i class="kd '+kc(o)+'"></i><span><b>'+esc(o.name)+'</b><small>'+esc(o.org)+'</small></span></button>'; }).join("")+'</div>';
  }
  h+='<p class="mlab">How it ran</p><dl class="facts mhow"><dt>Coordination</dt><dd>'+(r.k>=0?(coordConcept(r.k)?termLabel(COORD[r.k],coordConcept(r.k)).replace('class="gl"','class="gl mcon"'):COORD[r.k]):'<span class="quiet">Not given</span>')+(r.owners||r.nodes||r.sites?'<small class="n">'+[r.sites?factTerm(r.sites,"site","sites","site"):"",r.nodes?factTerm(r.nodes,"node","nodes","node"):"",r.owners?factTerm(r.owners,"owner","owners","owner"):""].filter(Boolean).join(" · ")+'</small>':"")+'</dd>'+(r.x?'<dt>Training</dt><dd>'+XLAB[r.x]+(r.xn?'<small>'+esc(r.xn)+'</small>':"")+'</dd>':"")+(runCos(r).length?'<dt>Companies</dt><dd class="mcos">'+runCos(r).map(function(c){ return '<button type="button" class="kchip" data-mcogo="'+esc(c.id)+'"><i class="cosq t-'+c.type+'"></i>'+esc(c.name)+'</button>'; }).join("")+'</dd>':"")+'<dt>Technical method</dt><dd>'+(r.method?gloss(r.method.charAt(0).toUpperCase()+r.method.slice(1)):'<span class="quiet">Not given</span>')+'</dd><dt>Software</dt><dd>'+(r.software?esc(r.software):'<span class="quiet">Not given</span>')+'</dd></dl>';
  h+=(r.note?'<p class="mnote">'+gloss(r.note)+'</p>':"")+quotesHtml(r)+sourcesHtml(r);
  var d=BY[r.dev];
  h+='<details class="ent mfull"><summary><span class="ent-s"><span class="t">Full record</span>'+CHEV+'</span></summary><div class="ent-body">'+runFacts(r)+(d&&d.status==="approved"&&!wfItem(d)?'<button type="button" class="btn quiet" data-rundb="'+esc(d.id)+'">Open the news entry</button>':"")+'</div></details>';
  return h;
}
/* ---------- the record ---------- */
function hay(a){ return a.join(" ").toLowerCase(); }
function mWords(){ return MP.q.toLowerCase().split(/\s+/).filter(Boolean); }
function mMatch(h,w){ return w.every(function(x){ var i=h.indexOf(x); while(i>0&&/[a-z0-9]/i.test(h.charAt(i-1))) i=h.indexOf(x,i+1); return i>=0; }); } /* "nous" finds Nous, not asynchronous */
/* A search looks through the whole record, so a run that is not on the map is still found by its name. */
function recRuns(){ return S.runs.filter(function(r){ return (!MP.onlyMap||MP.q||onMap(r))&&shown(r); }).sort(runSort); }
function recFigs(){ var w=mWords(); return S.figs.filter(function(x){ if(MP.f2!==""&&x.m!==+MP.f2) return false; return inYears(x)&&mMatch(hay([x.subject,x.unit,x.say,x.note,x.basis,METRICS[x.m][1]]),w); }).sort(function(a,b){return a.m-b.m||(a.date<b.date?1:a.date>b.date?-1:0);}); }
function recDevs(){ var w=mWords(); return S.items.filter(function(it){ if(st(it)!=="approved"||wfItem(it)) return false; if(MP.t2&&it.topic!==MP.t2) return false; return mMatch(hay([it.title,it.subject,it.sum,it.why,it.when,it.topic,it.region]),w); }).sort(function(a,b){return (a.decided<b.decided?1:a.decided>b.decided?-1:0)||(a.order-b.order);}); }
function figBody(f){ return (f.note?'<p>'+esc(f.note)+'</p>':"")+'<span class="meta">'+(f.self?'<span class="chip">Self-reported</span>':"")+'<span>'+fmtDate(f)+'</span></span>'+sourcesHtml(f); }
function runRow(r){
  var f=[]; if(r.params) f.push(fmtParams(r.params)); if(r.dist) f.push(fmtN(Math.round(r.dist))+" km"); if(r.eff) f.push(effVal(r));
  return '<button type="button" class="mrow" data-mpick="'+esc(r.id)+'" aria-current="'+(r.id===MP.run)+'"><i class="kd '+kc(r)+'"></i><span class="mrow-t"><b>'+esc(r.name)+'</b><small>'+esc(r.org)+' · '+fmtDate(r)+'</small></span><span class="mrow-f n">'+(f.join(" · ")||"")+(r.ev==="deployment"?'<em>Deployment</em>':'')+(onMap(r)?'':'<em>Not on the map</em>')+'</span></button>';
}

/* ---------- the Regulation layer: jurisdictions with instruments that matter for pooled compute ---------- */
var EU27=["Austria","Belgium","Bulgaria","Croatia","Cyprus","Czechia","Denmark","Estonia","Finland","France","Germany","Greece","Hungary","Ireland","Italy","Latvia","Lithuania","Luxembourg","Malta","Netherlands","Poland","Portugal","Romania","Slovakia","Slovenia","Spain","Sweden"];
var JURS={EU:{n:"European Union",c:EU27,at:[10,50.5],box:[-11,34,35,71]},US:{n:"United States",c:["United States of America"],at:[-98,39],box:[-125,24,-66,50]},CN:{n:"China",c:["China"],at:[104,34],box:[73,18,135,54]},
  UK:{n:"United Kingdom",c:["United Kingdom"],at:[-2,53.5],box:[-9,49.5,2.5,59.5]},KR:{n:"South Korea",c:["South Korea"],at:[127.8,36.3],box:[124.5,33,131,38.8]},JP:{n:"Japan",c:["Japan"],at:[138,36.5],box:[129,30,146,46]},IN:{n:"India",c:["India"],at:[79,22],box:[68,6,98,36]}};
var JORDER=["EU","US","UK","CN","JP","KR","IN"], REGS=[["all","All"],["force","In force or under way"],["proposed","Proposed or planned"]], REGT=[["all","All"],["explicit","Addresses pooling"],["limits","Limits compute"]];
function jurKey(code){ return /^US/.test(code)?"US":JURS[code]?code:""; }
function jurOfCtry(n){ for(var k in JURS) if(JURS[k].c.indexOf(n)>=0) return k; return ""; }
/* The Region filter keeps the jurisdictions whose label point lies in the region. */
function jurInArea(k){ var J=JURS[k], b=MP.area&&MP.area!=="world"&&MREG[MP.area]; return !b||!J||(J.at[0]>=b[0]&&J.at[0]<=b[2]&&J.at[1]>=b[1]&&J.at[1]<=b[3]); }
function regList(j){ return S.rules.filter(function(r){ return (MP.regS==="all"||polStatus(r)===MP.regS)&&(MP.regT==="all"||r.treat===MP.regT)&&(!j||jurKey(r.jur)===j)&&(!!j||jurInArea(jurKey(r.jur))); }); }
function regCounts(){ var c={}; regList("").forEach(function(r){ var k=jurKey(r.jur); if(k) c[k]=(c[k]||0)+1; }); return c; }
function regPaint(){
  var g=$("mPol"), lab=$("mPolLab"); if(!g||!lab||!CTRY.length) return;
  var c=MP.layer==="reg"?regCounts():{}, sig=JSON.stringify(c)+"#"+MP.jur;
  if(g._sig!==sig){ g._sig=sig; g.textContent=""; lab.innerHTML="";
    JORDER.forEach(function(k){ if(!c[k]) return;
      var d=JURS[k].c.map(function(n){ return CBY[n]?CBY[n].d:""; }).join("");
      var el=document.createElementNS("http://www.w3.org/2000/svg","path"); el.setAttribute("d",d); el.setAttribute("data-j",k); el.setAttribute("class","pol"+(MP.jur===k?" sel":"")+(MP.jur&&MP.jur!==k?" dim":"")); g.appendChild(el);
      lab.insertAdjacentHTML("beforeend",'<button type="button" class="mjur'+(MP.jur===k?" sel":"")+'" data-mjur="'+k+'"><b>'+k+'</b><span>'+c[k]+'</span></button>'); }); }
  regPlace();
}
function regPlace(){ if(MP.layer!=="reg"||!MP.t||!PROJ) return; var sz=mapSize(), low=side()?sz[1]:sz[1]-(MP.vis||0);
  /* A label that would overlap another (China and Korea in the world view on a phone) moves the least distance that clears it, up, down or sideways, so it stays beside its own country; one that cannot be cleared within a label's height steps aside entirely, and its jurisdiction stays in the list. */
  var done=[];
  Array.prototype.forEach.call($("mPolLab").children,function(el){ var J=JURS[el.getAttribute("data-mjur")], p=MP.t.apply(PROJ(J.at)), out=p[0]<24||p[0]>sz[0]-24||p[1]<56||p[1]>low-20;
    el.hidden=out; if(out) return; el.hidden=false; var w=el.offsetWidth||60, h=el.offsetHeight||32, dy=h*.62+3, dx=w*.55+3, pos=null;
    [[0,0],[0,-dy],[0,dy],[dx,0],[-dx,0],[dx,-dy],[-dx,-dy],[dx,dy],[-dx,dy],[0,-2*dy],[0,2*dy]].some(function(o){ var x=p[0]+o[0], y=p[1]+o[1];
      if(x-w/2<4||x+w/2>sz[0]-4||y-h/2<52||y+h/2>low-4) return false;
      if(done.some(function(d){ return Math.abs(d[0]-x)<(d[2]+w)/2+4&&Math.abs(d[1]-y)<(d[3]+h)/2+4; })) return false;
      pos=[x,y]; return true; });
    if(!pos){ el.hidden=true; return; }
    done.push([pos[0],pos[1],w,h]); el.style.transform="translate("+pos[0].toFixed(1)+"px,"+pos[1].toFixed(1)+"px) translate(-50%,-50%)"; }); }
function setLayer(l,keepHash){
  if(MP.layer===l) return; MP.layer=l; MP.jur=""; MP.coSel=""; MP.coCl=null; MP.coAll=""; chooser(null);
  if(l!=="runs"){ if(MP.run){ MP.run=null; } MP.cmp=null; MP.ctry=""; /* leaving the runs layer ends Compare */ setHover(""); $("mTip").classList.remove("on"); }
  if(!keepHash) try{ history.replaceState(null,"",l==="co"?"#map/c":l==="reg"?"#map/r":"#map"); }catch(e){} /* each layer has its own address, so Back from one leaves it */
  $("v-map").classList.toggle("reg",l==="reg"); $("v-map").classList.toggle("co",l==="co"); $("mPanel").setAttribute("aria-label",l==="reg"?"Regulation":l==="co"?"Companies":"Training runs");
  /* The map stays where it is: switching layers changes what is drawn, not the view. */
  regPaint(); renderPanel(); paint(); coPaint(); declutter();
}
function pickJur(j,fromRoute){
  if(MP.jur===j) return; var opening=!!j&&!MP.jur, closing=!j&&!!MP.jur; MP.jur=j;
  /* A jurisdiction has its own address, #map/r/<id>: opening one adds a step to the history, closing it steps back. */
  if(!fromRoute){ try{ if(closing&&pushedHere()) history.back(); else if(opening&&!pushedHere()) history.pushState({dtt:1},"","#map/r/"+encodeURIComponent(j)); else history.replaceState(history.state,"","#map/r"+(j?"/"+encodeURIComponent(j):"")); }catch(e){} } if(j){ MP.reg=""; MP.area=""; regChips(); } regPaint(); renderPanel();
  /* The sheet settles first, so the zoom fits the map that stays visible above it. */
  if(j&&!side()&&MP.detent!=="full") setDetent("half");
  var J=JURS[j]; requestAnimationFrame(function(){ if(MP.jur!==j) return; if(J) flyTo(fitT(boxOf(J.box),40,true),false,declutter); else flyTo(fitT(worldBox(),0,true),false,declutter); }); /* closing returns to the same world view the map opened with */
}
function layerSwitch(){ return '<div class="segc mlayer" role="group" aria-label="Layer"><button type="button" data-mlayer="runs" aria-pressed="'+(MP.layer!=="reg")+'">Training runs</button><button type="button" data-mlayer="reg" aria-pressed="'+(MP.layer==="reg")+'">Regulation</button></div>'; }
function statusWord(r){ var s=(r.status||"").split("(")[0].trim(); return s?s.charAt(0).toUpperCase()+s.slice(1):""; }
function regSummary(list){ var n={force:0,proposed:0,gone:0,run:0}; list.forEach(function(r){ if(/^under way/i.test(r.status)) n.run++; else n[polStatus(r)]++; }); var p=[plural(list.length,"instrument")]; if(n.force) p.push(n.force+" in force"); if(n.run) p.push(n.run+" under way"); if(n.proposed) p.push(n.proposed+" proposed or planned"); if(n.gone) p.push(n.gone+" revoked or rescinded"); return p.join(" · "); }
function regCard(r){ var s=polStatus(r);
  return '<details class="rcard" data-rule="'+esc(r.id)+'"><summary><span class="rtop"><span class="rpill r-'+s+'">'+esc(statusWord(r))+'</span>'+(r.treat?'<span class="rpill rt-'+r.treat+'">'+(r.treat==="explicit"?"Addresses pooling":"Limits compute")+'</span>':"")+(ruleYear(r)?'<span class="ryr">'+ruleYear(r)+'</span>':"")+CHEV+'</span><span class="rt">'+esc(r.short||r.title)+'</span>'+(r.pooled?'<span class="rp">'+escPow(r.pooled.charAt(0).toUpperCase()+r.pooled.slice(1))+'</span>':"")+'</summary><div class="rbody">'+ruleBody(r)+'</div></details>'; }
function regHtml(){
  var h='', j=MP.jur, J=JURS[j];
  if(!S.rules.length) return h+'<p class="empty">The record holds no regulation entries yet.</p>';
  if(!J){
    var c=regCounts(), keys=JORDER.filter(function(k){ return c[k]; }), other=regList("").filter(function(r){ return !jurKey(r.jur); });
    if(!keys.length&&!other.length) return h+'<p class="empty">'+fEmpty()+'</p>';
    h+='<div class="mjlist">'+keys.map(function(k){ return '<button type="button" class="mjrow" data-mjur="'+k+'"><span class="mjk">'+k+'</span><span class="mjt"><b>'+esc(JURS[k].n)+'</b><span>'+esc(regSummary(regList(k)))+'</span></span>'+CHEV+'</button>'; }).join("")+'</div>';
    if(other.length) h+='<p class="pol-h">Global and other</p>'+other.map(regCard).join("");
    return h;
  }
  var list=regList(j).sort(function(a,b){ var o={force:0,proposed:1,gone:2}; return o[polStatus(a)]-o[polStatus(b)]||(ruleYear(a)<ruleYear(b)?1:-1); });
  var b=[PROJ([J.box[0],J.box[3]]),PROJ([J.box[2],J.box[1]])], vb=[b[0][0],b[0][1],Math.max(1,b[1][0]-b[0][0]),Math.max(1,b[1][1]-b[0][1])].map(function(v){ return v.toFixed(1); }).join(" ");
  var d=J.c.map(function(n){ return CBY[n]?CBY[n].d:""; }).join("");
  h+='<button type="button" class="mback" data-mjur="">'+BACK+'All jurisdictions</button>';
  h+='<div class="mjhead"><svg class="mshape" viewBox="'+vb+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="'+d+'"/></svg><div><h2>'+esc(J.n)+'</h2><p>'+esc(regSummary(list))+'</p></div></div>';
  if(!list.length) return h+'<p class="empty">'+fEmpty()+'</p>';
  var fed=list.filter(function(r){ return r.jur===j||j!=="US"; }), states=list.filter(function(r){ return j==="US"&&r.jur!=="US"; });
  h+='<div class="rcards">'+fed.map(regCard).join("")+'</div>';
  if(states.length) h+='<p class="pol-h">States</p><div class="rcards">'+states.map(function(r){ return regCard(r).replace('<span class="rt">','<span class="rt">'+esc(JUR[r.jur]||r.jur)+': '); }).join("")+'</div>';
  return h;
}

/* ---------- the map's controls: one bar, one Filters sheet, pills for what is active ---------- */
var AREAS={europe:"Europe",americas:"Americas",asia:"Asia-Pacific"};
function activeFilters(){ var f=[];
  if(MP.layer==="reg"){ if(MP.regS!=="all") f.push(["regs",MP.regS==="force"?"In force or under way":"Proposed or planned"]); if(MP.regT!=="all") f.push(["regt",MP.regT==="explicit"?"Addresses pooling":"Limits compute"]); }
  else if(MP.layer==="co"){ if(MP.coT) f.push(["cot",COT[MP.coT]]); }
  else{ if(MP.kind>=0) f.push(["kind",KLAB[MP.kind]]); if(ranged()) f.push(["years",MP.y0===MP.y1?String(MP.y0):MP.y0+" to "+MP.y1]); if(S.trReal) f.push(["ev","Demonstrated only"]); if(S.trExt) f.push(["ext",S.trExt==="full"?"Full training runs only":"Test runs only"]); }
  if(MP.ctry) f.push(["ctry",MP.ctry]); else if(MP.area) f.push(["area",AREAS[MP.area]||MP.area]);
  return f; }
function filtersHtml(){
  var reg=MP.layer==="reg", h='';
  if(MP.layer==="co") h+='<div class="mfg"><p class="mfl">Type</p><div class="mkinds">'+["software","network"].map(function(t){ var n=S.companies.filter(function(c){ return c.type===t||c.also===t; }).length; return '<button type="button" class="mkind" data-mcot="'+t+'" aria-pressed="'+(MP.coT===t)+'"><i class="cosq t-'+t+'"></i>'+COT[t]+' <span class="n">'+n+'</span></button>'; }).join("")+'</div></div>';
  else if(reg) h+='<div class="mfg"><p class="mfl">Status</p><div class="mkinds">'+REGS.map(function(x){ return '<button type="button" class="mkind" data-mregs="'+x[0]+'" aria-pressed="'+(MP.regS===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div></div>';
  var treats={}; S.rules.forEach(function(r){ if(r.treat) treats[r.treat]=1; });
  if(reg&&(Object.keys(treats).length>1||MP.regT!=="all")) h+='<div class="mfg"><p class="mfl">Treatment of pooled compute</p><div class="mkinds">'+REGT.map(function(x){ return '<button type="button" class="mkind" data-mregt="'+x[0]+'" aria-pressed="'+(MP.regT===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div></div>';
  else if(MP.layer==="runs"){
    h+='<div class="mfg"><p class="mfl">Coordination</p><div class="mkinds">'+KLAB.slice(0,3).map(function(n,k){ var c=placedAll().filter(function(r){return r.k===k&&inYears(r)&&inArea(r)&&evOk(r);}).length; return '<button type="button" class="mkind" data-mkind="'+k+'" aria-pressed="'+(MP.kind===k)+'"><i class="kd k'+k+'"></i>'+n+' <span class="n">'+c+'</span></button>'; }).join("")+'</div></div>';
    h+='<div class="mfg"><p class="mfl">Evidence</p><div class="segc mev" role="group" aria-label="Evidence"><button type="button" data-mev="all" aria-pressed="'+!S.trReal+'">All runs</button><button type="button" data-mev="demo" aria-pressed="'+S.trReal+'">Demonstrated only</button></div><p class="mfleg"><span><i class="ln"></i>Demonstrated</span><span><i class="ln d"></i>Indicative</span></p></div>';
    h+='<div class="mfg"><p class="mfl">Training</p><div class="segc mev mext" role="group" aria-label="Training"><button type="button" data-mext="" aria-pressed="'+!S.trExt+'">All runs</button><button type="button" data-mext="full" aria-pressed="'+(S.trExt==="full")+'">Full training</button><button type="button" data-mext="test" aria-pressed="'+(S.trExt==="test")+'">Test runs</button></div></div>';
  }
  var cur=MP.area||(MP.reg==="world"?"world":"");
  h+='<div class="mfg"><p class="mfl">Region</p><div class="mkinds">'+[["world","World"],["europe","Europe"],["americas","Americas"],["asia","Asia-Pacific"]].map(function(x){ return '<button type="button" class="mkind" data-mreg="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div></div>';
  return h; }
function mapChrome(){
  var f=activeFilters(), n=$("mFn"); if(!n) return;
  n.textContent=f.length?f.length:""; $("mTop").classList.toggle("on",f.length>0); var mc=document.querySelector("#mFilt [data-mfclear]"); if(mc) mc.disabled=!f.length; /* Clear all only when there is something to clear */
  Array.prototype.forEach.call(document.querySelectorAll("#mTop [data-mlayer]"),function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-mlayer")===MP.layer)); });
  var ph=f.map(function(x){ return '<button type="button" class="mpill" data-mpx="'+x[0]+'" aria-label="Remove '+esc(x[1])+'">'+esc(x[1])+XICON+'</button>'; }).join("");
  var pl=$("mPills"); if(pl._h!==ph){ pl._h=ph; pl.innerHTML=ph; }
  if(!$("mFilt").hidden){ var fb=$("mFBody"), fh=filtersHtml(); if(fb._h!==fh){ var fa=document.activeElement, fk=fa&&fb.contains(fa)?Array.prototype.filter.call(fa.attributes,function(a){ return /^data-m/.test(a.name); })[0]:null; fb._h=fh; fb.innerHTML=fh; if(fk){ var nf=fb.querySelector('['+fk.name+'="'+String(fk.value).replace(/"/g,'\\"')+'"]'); if(nf) nf.focus({preventScroll:true}); } } $("mFYears").hidden=MP.layer!=="runs"; }
  mapKey();
}
/* The key: what the colours, lines and rings on the map mean in the layer in view, listing only what the map shows.
   A button at the bottom left opens it above itself; it starts open where the panel sits beside the map and folded on phones, and the choice is kept. */
var KEYCHEV='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 9.75 8 6.25l3.5 3.5"/></svg>';
function keyOpen(){ var v=null; try{ v=localStorage.getItem("dtt-mkey"); }catch(e){} return v?v==="open":side()&&innerHeight>=520; } /* folded at first on short screens, such as a phone turned sideways, where it would cover the map */
function mapKey(){
  var el=$("mLeg"); if(!el) return;
  var g="", q="", dots="";
  if(MP.layer==="runs"){
    var vis=placedAll().filter(shown), ks=[0,1,2,3].filter(function(k){ return vis.some(function(r){ return (r.k<0?3:r.k)===k; }); });
    var dem=vis.some(demo), ind=vis.some(function(r){ return !demo(r); }), reg=vis.some(function(r){ return siteIds(r).some(function(id){ return SBY[id]&&SBY[id].prec==="region"; }); });
    g=ks.map(function(k){ return '<span class="mlgi"><i class="mlgl k'+k+'"></i>'+KLAB[k]+'</span>'; }).join("");
    dots=ks.map(function(k){ return '<i class="k'+k+'"></i>'; }).join("");
    q=(dem?'<span class="mlgi"><i class="mlgl n"></i>Demonstrated</span>':'')+(ind?'<span class="mlgi"><i class="mlgl n d"></i>Indicative</span>':'')+(reg?'<span class="mlgi"><i class="mlgs"></i>Placed by region</span>':'');
  } else if(MP.layer==="co"){
    var ts=["software","network"].filter(function(t){ return (!MP.coT||MP.coT===t)&&(S.companies||[]).some(function(c){ return c.type===t||c.also===t; }); });
    g=ts.map(function(t){ return '<span class="mlgi"><i class="cosq t-'+t+'"></i>'+COT[t]+'</span>'; }).join("");
    dots=ts.map(function(t){ return '<i class="sq t-'+t+'"></i>'; }).join("");
    if(ts.length>1) g+='<span class="mlgi"><i class="cosq t-mixed"></i>Group of both types</span>';
  } else if(S.rules&&S.rules.length){ g='<span class="mlgi"><i class="mlgp"></i>Jurisdiction with instruments</span>'; dots='<i class="sq mlgp"></i>'; }
  var open=keyOpen(), h=g?'<div class="mlgc" id="mLegB"'+(open?'':' hidden')+'><div class="mlgg">'+g+'</div>'+(q?'<div class="mlgg q">'+q+'</div>':'')+'</div><button type="button" class="mlgb" data-mleg aria-expanded="'+open+'" aria-controls="mLegB"><span class="mlgd" aria-hidden="true">'+dots+'</span>Key'+KEYCHEV+'</button>':'';
  if(el._h!==h){ el._h=h; el.innerHTML=h; }
  el.hidden=!g; el.classList.toggle("open",open); $("mapbox").classList.toggle("keyon",!!g&&open&&!side());
}
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("[data-mleg]"); if(!b) return; var o=!keyOpen(); try{ localStorage.setItem("dtt-mkey",o?"open":"closed"); }catch(x){} mapKey(); var kb2=document.querySelector("[data-mleg]"); if(kb2) kb2.focus({preventScroll:true}); });

function openFilters(){ var m=$("mFilt"); MP.fFrom=document.activeElement; MP.fOpen=true; m.hidden=false; $("mFBody")._h=""; mapChrome(); requestAnimationFrame(function(){ if(MP.fOpen) m.classList.add("on"); }); var d=m.querySelector(".mfg button:not([disabled]),.mfg input,.mfg select")||m.querySelector(".mfdone"); if(d) d.focus({preventScroll:true}); /* focus starts on the first choice */ }
function closeFilters(){ var m=$("mFilt"), was=MP.fOpen; MP.fOpen=false; m.classList.remove("on"); setTimeout(function(){ if(!MP.fOpen) m.hidden=true; },220); var f=MP.fFrom; MP.fFrom=null; if(was&&f&&f.focus&&document.contains(f)) f.focus({preventScroll:true}); }
function dropFilter(k){
  if(k==="kind") MP.kind=-1; else if(k==="years"){ stopPlay(); setYears(null,null); } else if(k==="ev") S.trReal=false; else if(k==="ext") S.trExt=""; else if(k==="regs") MP.regS="all"; else if(k==="regt") MP.regT="all"; else if(k==="cot") MP.coT="";
  else if(k==="ctry"){ setCountry(""); return; } else if(k==="area"){ MP.area=""; MP.reg="world"; regChips(); flyView(false,declutter); }
  var r=mrun(MP.run); if(r&&!shown(r)) deselect(); regPaint(); renderPanel(true); paint(); }
function clearFilters(){ MP.coT=""; MP.kind=-1; S.trReal=false; S.trExt=""; MP.regS="all"; MP.regT="all"; stopPlay(); MP.y0=null; MP.y1=null; MP.ctry=""; MP.area=""; MP.reg="world"; regChips(); syncTimeline(); var r=mrun(MP.run); if(r&&!shown(r)) deselect(); regPaint(); renderPanel(true); paint(); flyView(false,declutter); }
/* The brief over the list: why distributed training matters, then five figures from the record.
   On a phone the text sits behind one clear button that opens it in a sheet; on wider screens it is shown in place.
   The figures read the whole record, whatever the filters, and the brief hides while a search is typed. */
function briefFig(id){ return (S.figs||[]).filter(function(f){ return f.id===id; })[0]; }
var UPARR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 5-5 5 5"/></svg>';
var INFO='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="7.2"/><path d="M9 8.2v4.6M9 5.6v.1"/></svg>';
var WHY_SRC=[{n:"Epoch AI, AI Chip Imports explorer (October 2026)",u:"https://epoch.ai/latest/introducing-the-ai-chip-imports-explorer",g:"Secondary"},{n:"Epoch AI, AI Chip Imports data (India and Japan shares calculated from it)",u:"https://epoch.ai/data/ai-chip-imports",g:"Secondary"}];
/* What the tracker is, in one sentence that shows without a click (Matthias Samwald, 30 November 2026); More opens the rest. */
var WHY_LINE="This tracker, launched by Accelerate Europe, captures distributed training runs worldwide, the companies building their software and networks, the regulation that bears on them and the trends they show.";
/* The headline: a question and its answer from the record (Jason Hoelscher-Obermaier's "top takeaway", chosen by him
   on 30 November 2026 from a mockup). The answer's figures are the record's demonstrated runs, so it stays true as runs
   are added. On large screens it stands above the map; on phones and short wide screens it opens the sheet. */
var HQ_Q="Can AI be trained across distant data centres?";
function hqAnswer(){
  var real=S.runs.filter(function(r){ return r.ev==="real"; }); if(!real.length) return "";
  var top=function(f){ return real.filter(function(r){ return r[f]; }).sort(function(a,b){ return b[f]-a[f]; })[0]; }, big=top("params"), far=top("dist");
  var bn=big?(big.params>=1000?sig4(big.params/1000)+" trillion":big.params>=1?Math.round(big.params)+" billion":sig4(big.params*1000)+" million"):"";
  return "Increasingly, yes: <b>"+fmtN(real.length)+"</b> "+(real.length===1?"run has":"runs have")+" demonstrated it"+(big?", up to <b>"+bn+"</b> parameters":"")+(far?(big?" and":",")+" across <b>"+fmtN(Math.round(far.dist))+" km</b>":"")+".";
}
/* The invitation to read on names what it opens, Why it matters, in a filled pill (his word, 30 November 2026). */
function hqBtn(){ var a=hqAnswer(); return '<button type="button" class="hqp" data-mwhy aria-haspopup="dialog"><span class="hq-q">'+HQ_Q+'</span>'+(a?'<span class="hq-a">'+a+'</span>':'')+'<span class="hqcta">Why it matters'+UPARR+'</span></button>'; }
function whyHtml(){
  var rl=function(id,t){ return '<a href="#knowledge/regulation/'+id+'">'+t+'</a>'; };
  return '<div class="wgrid"><div class="wtext">'+
    '<p class="wlead">The United States has received 72% of the world’s new AI compute since 2022. China received about 10%, the whole European Union 5%, and India and Japan about 1.6% each, leaving middle powers far behind.</p>'+
    '<p>Distributed training, training one model across several physically distant pools of compute under one coordinator, is becoming viable even over long distances and slow connections. Regulation such as the EU’s proposed '+rl("eu-cloud-ai-development-act","Cloud and AI Development Act")+' and China’s plan for a '+rl("cn-national-computing-network-2023","national computing network")+' is starting to incorporate the pooling of compute.</p>'+
    '<p>'+WHY_LINE+'</p>'+
    '</div>'+
    '<p class="bsrc">Sources: '+WHY_SRC.map(function(x){ return '<a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.n)+'</a>'; }).join(" · ")+'</p></div>';
}
function briefHtml(){
  var real=S.runs.filter(function(r){ return r.ev==="real"; }); if(!real.length) return "";
  var top=function(f){ return real.filter(function(r){ return r[f]; }).sort(function(a,b){ return b[f]-a[f]; })[0]; }, big=top("params"), far=top("dist");
  var slow=real.filter(function(r){ return r.link; }).sort(function(a,b){ return a.link-b.link; })[0];
  var eg=briefFig("epoch-decentralised-growth"), efr=briefFig("epoch-frontier-growth");
  var st=function(v,l,href,cls){ return '<a class="bst'+(cls?" "+cls:"")+'" href="'+(href||"#trends")+'"><b class="n">'+v+'</b><span>'+l+'</span></a>'; };
  /* Epoch's growth estimate leads: it is the trend the record sits in. Like the other figures it opens Trends, where the same
     figure's card (source and method) opens with it (Jason Hoelscher-Obermaier, 30 November 2026). */
  var tiles=(eg?st(fmtN(eg.value)+"×","yearly growth of decentralised training compute"+(efr?", against "+fmtN(efr.value)+"× at the frontier (Epoch AI)":" (Epoch AI)"),"#trends","bgrow"):"")+
    st(fmtN(real.length),"demonstrated runs","#trends","brec")+(big?st(fmtParams(big.params),"largest demonstrated model"):"")+(far?st(fmtN(Math.round(far.dist))+" km","longest demonstrated link"):"")+(slow?st(fmtLink(slow.link),"slowest demonstrated link","#map/"+encodeURIComponent(slow.id)):""); /* the count opens Trends with the record's split by evidence; the slowest link, a single run's figure, opens that run (30 November 2026) */
  var md=briefMode(), lead=md==="over"?"":hqBtn();
  return '<section class="mbrief'+(md==="phone"?"":" wide")+'" data-bmode="'+md+'" aria-label="In brief">'+lead+'<div class="bstats">'+tiles+'</div></section>';
}
/* Where the why text goes: on a large screen it is a field above the map, open at first and folded by its arrow
   (remembered in the browser); on a short wide screen it sits in the panel; on a phone it waits behind the button. */
function briefMode(){ return window.matchMedia("(min-width:900px) and (min-height:600px)").matches?"over":side()?"wide":"phone"; }
/* Folded until a reader opens it; the choice is remembered in the browser. */
var WHYON="dtt-why-open";
function whyOpen(){ try{ return localStorage.getItem(WHYON)==="1"; }catch(e){ return false; } }
var DOWNARR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>';
function syncOver(){
  var o=$("mOver"), b=document.querySelector("#mBody .mbrief"); if(!o) return;
  if(b&&b.getAttribute("data-bmode")!==briefMode()){ var t=document.createElement("div"); t.innerHTML=briefHtml(); if(t.firstChild) b.replaceWith(t.firstChild); b=document.querySelector("#mBody .mbrief"); }
  /* One field for every layer and every panel, so switching layers or opening a run never changes the map's size. */
  var on=briefMode()==="over"&&S.view==="map", f=!whyOpen();
  var want=on?(f?"f":"o")+S.runs.length+"."+(S.companies||[]).length+"."+(S.rules||[]).length:"off";
  if(o.getAttribute("data-st")===want) return;
  o.setAttribute("data-st",want); o.hidden=!on; o.setAttribute("data-f",f?"1":"0");
  var a=hqAnswer();
  if(on) o.innerHTML='<div class="hqw'+(f?' fold':'')+'"><div class="hq" data-mfield><h1 class="hq-q">'+HQ_Q+'</h1>'+(a?'<p class="hq-a">'+a+'</p>':'')+'</div><button type="button" class="mfhd hqbtn" data-mfield aria-expanded="'+(!f)+'" aria-controls="mFieldBody"'+(f?'':' aria-label="Hide" title="Hide"')+'><span class="mfgo'+(f?' hqgo':'')+'">'+(f?'Why it matters'+DOWNARR:UPARR)+'</span></button></div>'+
    (f?'':'<div class="mfbody" id="mFieldBody">'+whyHtml()+'</div>');
  /* The field takes height from the map, so the map is measured and fitted again. */
  if(MP.built) window.dispatchEvent(new Event("resize"));
}
function whyOtherLayer(){ return (MP.layer==="co"&&!MP.coSel&&!MP.coCl&&!MP.coAll)||(MP.layer==="reg"&&!MP.jur); } /* a type or city list opens with its way back, not the brief */
function whyBtn(){ return hqBtn(); }
function openWhy(){ var m=$("mWhy"); if(!m) return; MP.wFrom=document.activeElement; $("mWhyBody").innerHTML=whyHtml(); m.hidden=false; requestAnimationFrame(function(){ m.classList.add("on"); }); var d=m.querySelector(".mfg button:not([disabled]),.mfg input,.mfg select")||m.querySelector(".mfdone"); if(d) d.focus({preventScroll:true}); /* focus starts on the first choice */ }
function closeWhy(){ var m=$("mWhy"); if(!m||m.hidden) return; m.classList.remove("on"); setTimeout(function(){ if(!m.classList.contains("on")) m.hidden=true; },300); var f=MP.wFrom; MP.wFrom=null; if(f&&f.focus&&document.contains(f)) f.focus({preventScroll:true}); }
function browseHtml(){ return cmpBar()+browseHtml0(); }
function browseHtml0(){
  MP.list="runs"; var L={runs:recRuns()}, h='';
  h+='<div class="mbar"><label class="sr" for="mQ">Search the record</label><input type="search" id="mQ" placeholder="Search runs, organisations, places" autocomplete="off" enterkeyhint="search" value="'+esc(MP.q)+'">'+(MP.q?'<button type="button" class="mqx" data-mqclear aria-label="Clear the search">'+XICON+'</button>':'')+'</div>';
  if(MP.list==="runs"&&!MP.q) h+=briefHtml();
  var chips=[];
  if(MP.list==="runs"){ chips.push(["s:size","Largest first",MP.sort==="size"]); chips.push(["s:date","Newest first",MP.sort==="date"]); chips.push(["map","On the map only",MP.onlyMap]); }
  else if(MP.list==="figs") METRICS.forEach(function(m,i){ if(S.figs.some(function(f){return f.m===i;})) chips.push(["m"+i,m[1],MP.f2===String(i)]); });
  else TOPICS.forEach(function(t){ if(S.items.some(function(it){return st(it)==="approved"&&!wfItem(it)&&it.topic===t;})) chips.push(["t"+t,t,MP.t2===t]); });
  h+='<div class="mfil">'+chips.map(function(c){ return '<button type="button" class="mchip" data-mf2="'+esc(c[0])+'" aria-pressed="'+c[2]+'">'+esc(c[1])+'</button>'; }).join("")+'</div>';
  var list=L[MP.list];
  if(!list.length) return h+'<p class="empty">'+(MP.q?"The search finds no run.":fEmpty())+'</p>'+sig();
  var cut=MP.more?list.length:40;
  if(MP.list==="runs") h+='<div class="mrows">'+list.slice(0,cut).map(runRow).join("")+'</div>';
  else {
    h+='<div class="ents">';
    list.slice(0,cut).forEach(function(x){
      var id=MP.list+":"+x.id;
      if(MP.list==="figs"){ var firm=x.basis==="deployment"||x.basis==="measured"; h+='<details class="ent" data-mre="'+esc(id)+'"><summary><span class="ent-s"><span><span class="fv n">'+figVal(x,1)+'</span><span class="t">'+esc(x.subject)+'</span><span class="meta"><span class="chip '+(firm?"primary":"")+'">'+x.basis.charAt(0).toUpperCase()+x.basis.slice(1)+'</span><span class="tp">'+METRICS[x.m][1]+'</span>'+(x.self?'<span class="chip">Self-reported</span>':"")+'</span></span>'+CHEV+'</span></summary><div class="ent-body">'+figBody(x)+'</div></details>'; }
      else h+='<details class="ent" data-mre="'+esc(id)+'"><summary><span class="ent-s"><span><span class="t">'+esc(x.title)+'</span><span class="meta">'+(x.subject?'<b>'+esc(x.subject)+'</b>':"")+(x.when?'<span>'+esc(x.when)+'</span>':"")+(x.topic?'<span class="tp">'+x.topic+'</span>':"")+'</span></span>'+CHEV+'</span></summary><div class="ent-body">'+(x.sum?'<p>'+esc(x.sum)+'</p>':"")+(x.why?'<p>'+esc(x.why)+'</p>':"")+sourcesHtml(x)+'</div></details>';
    });
    h+='</div>';
  }
  if(!MP.more&&list.length>cut) h+='<button type="button" class="btn quiet mmore" data-mmore>Show all '+list.length+'</button>';
  return h+sig();
}
function sig(){ var f=document.querySelector(".mpagefoot .sig"); return f?f.outerHTML:""; }
function renderPanel(keepScroll){
  syncTimeline(); mapChrome();
  var b=$("mBody"), r=mrun(MP.run), mode=MP.layer==="reg"?"reg:"+MP.jur:MP.layer==="co"?"co:"+MP.coSel+":"+(MP.coCl||""):r?"run:"+r.id:"browse", top=b.scrollTop, open=keepOpen(b,"data-mre"), openR=keepOpen(b,"data-rule"), full=b.querySelector(".mfull[open]");
  /* Unchanged content is left in place: a redraw would swallow a tap in progress and close what the reader opened. */
  var html=MP.layer==="reg"?regHtml():MP.layer==="co"?coHtml():r?detailHtml(r):browseHtml();
  if(whyOtherLayer()&&briefMode()!=="over") html='<div class="mwhyrow">'+whyBtn()+'</div>'+html;
  if(MP.built) coPaint();
  if(b._html===html&&b._mode===mode) return;
  var q=document.activeElement&&document.activeElement.id==="mQ", caret=q?document.activeElement.selectionStart:0;
  /* A keyboard user keeps their place: the control that had focus is found again by its data attribute after the redraw. */
  var fk=null, ae=document.activeElement; if(!q&&ae&&ae!==document.body&&b.contains(ae)){ var at=Array.prototype.filter.call(ae.attributes,function(a){ return /^data-m/.test(a.name); })[0]; if(at) fk='['+at.name+'="'+String(at.value).replace(/"/g,'\\"')+'"]'; }
  /* New content animates in as it is inserted when the view changes; no forced layout is needed. */
  if(b._mode!==mode&&!reduced()){ b.classList.add("enter"); clearTimeout(b._et); b._et=setTimeout(function(){ b.classList.remove("enter"); },700); }
  b.innerHTML=html; b._html=html;
  $("mPanel").setAttribute("data-mode",MP.layer==="reg"?"reg":MP.layer==="co"?(MP.coSel?"run":"browse"):r?"run":"browse");
  Array.prototype.forEach.call(b.querySelectorAll("[data-mre]"),function(d){ if(open[d.getAttribute("data-mre")]) d.setAttribute("open",""); });
  if(full&&b._mode===mode){ var f=b.querySelector(".mfull"); if(f) f.setAttribute("open",""); }
  if(b._mode===mode) Array.prototype.forEach.call(b.querySelectorAll("[data-rule]"),function(d){ if(openR[d.getAttribute("data-rule")]) d.setAttribute("open",""); });
  b.scrollTop=keepScroll&&b._mode===mode?top:0; b._mode=mode;
  if(q){ var i=$("mQ"); if(i){ i.focus(); try{ i.setSelectionRange(caret,caret); }catch(e){} } }
  else if(fk){ var nf=null; try{ nf=b.querySelector(fk); }catch(e){} if(nf) nf.focus({preventScroll:true}); else { var bk=b.querySelector(".mback"); if(bk) bk.focus({preventScroll:true}); } }
}

/* ---------- wiring ---------- */
function renderMap(){ if(typeof sigDate==="function") sigDate();
  if(S.view!=="map"||$("v-map").hidden) return;
  try{ drawMap(); }catch(e){ if(window.console) console.error("map",e); var f=$("mFail"); f.hidden=false; f.textContent="The map could not be drawn: "+(e&&e.message||e); }
}
function drawMap(){
  var ok=mapReady(); $("mFail").hidden=ok||!S.trLoaded;
  if(ok&&!MP.built&&S.runs.length) buildMap();
  if(MP.run&&S.runs.length&&!mrun(MP.run)) MP.run=null;
  var sig=placedAll().map(function(r){return r.id+":"+siteIds(r).join(",")+":"+r.k+r.ev;}).join("|");
  if(MP.built&&sig!==MP.sig){ MP.sig=sig; buildLayers(); place(); }
  if(MP.built) regPaint();
  renderPanel(true);
  if(!side()&&(!MP.vis||!MP.sized)){ MP.sized=!!$("mBody").offsetHeight; setDetent(MP.run?"half":MP.detent); }
  if(MP.built){ paint(); if(!MP.t0&&placedAll().length){ MP.t0=1; if(!MP.run) MP.reg="world"; else if(!side()&&MP.detent==="peek") setDetent("half"); /* a run reached by its address opens as when picked */ if(MP.arrive&&MP.run){ MP.arrive=false; flyTo(fitT(worldBox(),0,true),true); setTimeout(function(){ flyView(false,declutter); },420); } else flyView(true); ARCS.forEach(function(a){ a.vis=false; }); SITES.forEach(function(o){ o.vis=false; }); MP.painted=true; paint(); $("mapbox").classList.add("ready"); } kick(); }
}
function pick(id,focus){
  chooser(null); var r=mrun(id); if(!r) return;
  setHover(""); $("mTip").classList.remove("on"); /* a hover label never outlives the click that opened its run */
  var changed=MP.run!==id, opening=!MP.run; if(!MP.run){ MP.browseTop=$("mBody").scrollTop; MP.prevT=MP.t; MP.prevReg=MP.reg; } MP.run=id; MP.focus=focus||"link"; MP.reg="";
  revealRun(r);
  setHash(opening);
  renderPanel(!changed);
  if(!side()&&MP.detent!=="half"&&onMap(r)) setDetent("half"); else if(!side()&&MP.detent==="peek") setDetent("half");
  /* Opened from the list, focus goes to Back; Next and Previous keep their own focus (restored by renderPanel). */
  if(opening&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#mBody")){ var bk=document.querySelector(".mback"); if(bk) bk.focus({preventScroll:true}); }
  if(MP.built) requestAnimationFrame(function(){ if(MP.run!==id) return; paint(); if(onMap(r)&&changed) flyView(false,declutter); });
}
/* A run that is opened is always drawn: the filters that would hide it are lifted. */
function revealRun(r){ if(MP.kind>=0&&r.k!==MP.kind) MP.kind=-1; if(!inArea(r)){ MP.area=""; MP.ctry=""; } if(!inYears(r)){ MP.y0=null; MP.y1=null; stopPlay(); } if(!evOk(r)){ S.trReal=false; S.trExt=""; } if(MP.q&&!shown(r)) MP.q=""; }
function deselect(){
  var was=MP.run, kb=document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#mBody");
  MP.run=null; MP.focus="link"; MP.drawn="";
  /* Closing a run that was opened here steps back over its history entry, so Back afterwards leaves the map as expected. */
  try{ if(pushedHere()) history.back(); else history.replaceState(null,"","#map"); }catch(e){}
  renderPanel(); if(MP.built) paint();
  if(!side()&&MP.detent!=="full") setDetent("peek");
  $("mBody").scrollTop=MP.browseTop||0;
  if(kb){ var row=document.querySelector('.mrow[data-mpick="'+String(was).replace(/"/g,"")+'"]')||$("mBody").querySelector(".mrow,#mQ"); if(row) row.focus({preventScroll:true}); } /* a run opened by its address has no row in view: focus goes to the list */
  if(MP.built&&MP.prevT){ MP.reg=MP.prevReg||""; regChips(); flyTo(MP.prevT,false,declutter); }
}
/* After Escape closes a card, focus goes to its row in the list, or to the panel's first control. */
function mFocus(sel){ setTimeout(function(){ var b=$("mBody"), t=(sel&&b.querySelector(sel))||b.querySelector("button,a[href],input"); if(t) t.focus({preventScroll:true}); },0); }
/* The empty list names the filters as many as are on: "This filter" or "These filters". */
function fEmpty(){ var n=+(($("mFn")||{}).textContent)||0; return n===1?"This filter leaves the list empty.":"These filters leave the list empty."; }
function step(n){ var list=recRuns(), i=list.map(function(x){return x.id;}).indexOf(MP.run); if(i<0||!list.length) return; pick(list[(i+n+list.length)%list.length].id,"link"); }
function setYears(a,b){ MP.y0=a===null?null:Math.min(a,b); MP.y1=a===null?null:Math.max(a,b); var r=mrun(MP.run); if(r&&!inYears(r)) MP.run=null; renderPanel(true); if(MP.built) paint(); }
function stopPlay(){ if(MP.playing){ clearTimeout(MP.playing); MP.playing=0; } }
/* Play: the map fills up year by year, each run drawn in as its year arrives. */
function play(){
  if(MP.playing){ stopPlay(); renderPanel(true); return; }
  var yr=years(), ys=placedAll().map(yearOf).filter(function(v){return v;}), y=ys.length?Math.min.apply(null,ys):yr[0]; yr=[y,yr[1]]; MP.run=null; MP.reg="world"; if(MP.built) flyView();
  var first=true, tick=function(){
    /* The first year's runs draw in like every later year's, and get the same time on screen. */
    var before={}; if(!first) placedShown().forEach(function(r){ before[r.id]=1; }); first=false;
    setYears(yr[0],y);
    var fresh=placedShown().filter(function(r){ return !before[r.id]; });
    fresh.forEach(function(r){ drawIn(r.id); });
    y++;
    MP.playing=setTimeout(function(){ if(y>yr[1]){ MP.playing=0; setYears(null,null); return; } tick(); },reduced()?300:fresh.length?1300:320);
  };
  MP.playing=-1; tick();
}
(function(){
  var v=$("v-map"), p=$("mPanel"), body=$("mBody"), tip=$("mTip");
  /* Focusing a field or a link inside the sheet must not scroll the map and sheet away. */
  [v,$("mWrap")].forEach(function(el){ el.addEventListener("scroll",function(){ if(el.scrollLeft) el.scrollLeft=0; /* On wide screens the Map tab scrolls down to its footer; elsewhere it stays put. */ if(el.scrollTop&&!(el===v&&side())) el.scrollTop=0; }); });
  $("mapbox").addEventListener("pointerdown",function(e){ MP.touch=e.pointerType!=="mouse"; },{passive:true});
  /* Taps on the map are read from the press and release, not from click, which the browser cancels when a finger moves slightly while zooming is armed.
     The link or site under the finger lights up while it is pressed. */
  var tp=null, pressT=0, mbox=$("mapbox"), skip=function(e){ return e.target.closest(".mregs,.mzoom,.mworld,.mlg,.mchoose,.mtop,.mpills,.mjur,.mco"); };
  mbox.addEventListener("pointerdown",function(e){
    if(GL.raf){ glideStop(); }
    if(!e.isPrimary){ tp=null; return; } if(skip(e)||e.button>0){ tp=null; return; }
    var b=mbox.getBoundingClientRect(); tp={x:e.clientX,y:e.clientY,t:Date.now(),moved:false};
    if(e.pointerType!=="mouse"&&MP.built&&MP.layer==="runs"){ var x=e.clientX-b.left, y=e.clientY-b.top, l=linksNear(x,y,18), d=hitAt(x,y).dot; clearTimeout(pressT); if(l.length&&!(d&&d.d<=l[0].d+4&&d.d<=20)) setHover(l[0].run); }
  },{passive:true});
  mbox.addEventListener("pointermove",function(e){ if(tp&&e.isPrimary&&Math.hypot(e.clientX-tp.x,e.clientY-tp.y)>12){ tp.moved=true; setHover(""); } },{passive:true});
  mbox.addEventListener("pointerup",function(e){ var t=tp; tp=null; pressT=setTimeout(function(){ if(MP.touch) setHover(""); },220);
    if(!t||!e.isPrimary||t.moved) return;
    var b=mbox.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top, now=Date.now(), lt=MP.lastTap;
    /* The second tap of a double tap or double click only zooms, as in other maps: it opens nothing, and it cancels what the first tap was about to do to an empty map. */
    if(lt&&now-lt.t<350&&Math.hypot(lt.x-x,lt.y-y)<14){ MP.lastTap=null; MP.tapAt=now; MP.dblAt=now; clearTimeout(MP.emptyT); return; }
    MP.lastTap={t:now,x:x,y:y};
    if(now-t.t>650||!MP.built||skip(e)||now-GL.stopAt<450) return;
    /* The tap is acted on just after the release: it can redraw the shape under the pointer, and Safari then sends the mouse release
       to the removed shape, so the map never hears the button go up and drags with the mouse until the next click. */
    MP.tapAt=now; setTimeout(function(){ mapTap(x,y); },0); });
  mbox.addEventListener("pointercancel",function(){ tp=null; setHover(""); });
  v.addEventListener("click",function(e){
    var t=e.target.closest("[data-mfopen],[data-mfclose],[data-mfclear],[data-mpx],[data-mlayer],[data-mjur],[data-mregs],[data-mregt],[data-mev],[data-mext],[data-msite],[data-mfocus],[data-mpick],[data-mreg],[data-mdesel],[data-mstep],[data-mlist],[data-mf2],[data-mkind],[data-mmore],[data-mzoom],[data-mplay],[data-myears],[data-y],[data-mqclear],[data-mctryx],[data-mshare],[data-mcmp],[data-mcmpx],[data-mswap],[data-mco],[data-mcogo],[data-mcocl],[data-mcorun],[data-mcoall],[data-mcot],[data-mcoshelf],#mGrab");
    if(!t||(t.hasAttribute("data-msite")&&e.detail)){
      /* A pointer tap on the map: resolved by distance. A keyboard press on a site button falls through to the site. */
      if(e.detail>1&&e.target.closest("#mapbox")){ MP.dblAt=Date.now(); clearTimeout(MP.emptyT); return; } /* the second click of a double click only zooms */
      if(e.target.closest("#mapbox")&&!e.target.closest(".mregs,.mzoom,.mworld,.mlg,.mchoose,.mtop,.mpills,.mjur,.mco")&&MP.built&&Date.now()-(MP.tapAt||0)>700&&Date.now()-GL.stopAt>450){ var b=$("mapbox").getBoundingClientRect(); mapTap(e.clientX-b.left,e.clientY-b.top); }
      return;
    }
    if(t.hasAttribute("data-mfopen")){ openFilters(); return; }
    if(t.hasAttribute("data-mfclose")){ closeFilters(); return; }
    if(t.hasAttribute("data-mfclear")){ clearFilters(); return; }
    if(t.hasAttribute("data-mpx")){ dropFilter(t.getAttribute("data-mpx")); return; }
    if(t.hasAttribute("data-mlayer")){ if(t.tagName==="A") e.preventDefault(); setLayer(t.getAttribute("data-mlayer")); return; }
    if((t.hasAttribute("data-mco")||t.hasAttribute("data-mcocl"))&&t.closest("#mCoLab")&&!e.target.closest("b")){ var nb=coNearest(e.clientX,e.clientY); if(nb) t=nb; }
    if(t.hasAttribute("data-mco")){ pickCo(t.getAttribute("data-mco"),!!t.closest("#mBody")); return; }
    if(t.hasAttribute("data-mcogo")){ var cg=t.getAttribute("data-mcogo"); setLayer("co",true); MP.forcePush=true; pickCo(cg,true); MP.forcePush=false; MP.coFromRun=true; return; }
    if(t.hasAttribute("data-mcocl")){ coCluster(t.getAttribute("data-mcocl").split(",")); return; }
    if(t.hasAttribute("data-mcoshelf")){ MP.coAll=t.getAttribute("data-mcoshelf"); renderPanel(true); if(MP.coAll&&!side()&&MP.detent==="peek") setDetent("half"); return; }
    if(t.hasAttribute("data-mcoall")){ MP.coCl=null; renderPanel(); return; }
    if(t.hasAttribute("data-mcot")){ var ct=t.getAttribute("data-mcot"); MP.coT=MP.coT===ct?"":ct; if(MP.coSel){ var sc=coBy(MP.coSel); if(sc&&!coIn(sc)) MP.coSel=""; } renderPanel(true); return; }
    /* From a company to one of its runs, or from a run to one of its companies, Back returns to the card left (30 November 2026). */
    if(t.hasAttribute("data-mcorun")){ var rid=t.getAttribute("data-mcorun"); setLayer("runs",true); MP.forcePush=true; pick(rid,"link"); MP.forcePush=false; return; }
    if(t.hasAttribute("data-mjur")){ pickJur(t.getAttribute("data-mjur")); return; }
    if(t.hasAttribute("data-mregs")){ MP.regS=t.getAttribute("data-mregs"); regPaint(); renderPanel(true); return; }
    if(t.hasAttribute("data-mregt")){ MP.regT=t.getAttribute("data-mregt"); regPaint(); renderPanel(true); return; }
    if(t.hasAttribute("data-mext")){ S.trExt=t.getAttribute("data-mext"); var r6=mrun(MP.run); if(r6&&!shown(r6)) deselect(); renderPanel(true); paint(); return; }
    if(t.hasAttribute("data-mev")){ S.trReal=t.getAttribute("data-mev")==="demo"; var r4=mrun(MP.run); if(r4&&!shown(r4)) deselect(); renderPanel(true); paint(); return; }
    if(t.hasAttribute("data-msite")) siteTap(t.getAttribute("data-msite"));
    else if(t.hasAttribute("data-mfocus")){ MP.focus=t.getAttribute("data-mfocus"); renderPanel(true); paint(); }
    else if(t.hasAttribute("data-mpick")) pick(t.getAttribute("data-mpick"),t.getAttribute("data-mf")||"link");
    else if(t.hasAttribute("data-mdesel")) deselect();
    else if(t.hasAttribute("data-mstep")) step(+t.getAttribute("data-mstep"));
    else if(t.hasAttribute("data-mcmp")){ if(MP.cmp===MP.run) clearCmp(); else { MP.cmp=MP.run; setHash(); renderPanel(true); if(MP.built) paint(); } }
    else if(t.hasAttribute("data-mcmpx")) clearCmp();
    else if(t.hasAttribute("data-mswap")){ var cur=MP.run, other=MP.cmp; if(other&&cur){ MP.cmp=cur; pick(other,"link"); } }
    else if(t.hasAttribute("data-mshare")){ var sr=mrun(MP.run); if(!sr) return; var url=location.href.split("#")[0]+mapHash(); if(navigator.share&&MP.touch) navigator.share({title:sr.name,url:url}).catch(function(){}); else copy(url,"Link copied"); }
    else if(t.hasAttribute("data-mctryx")) setCountry("");
    else if(t.hasAttribute("data-mreg")){ var g=t.getAttribute("data-mreg"); MP.reg=g; MP.area=g==="world"?"":g; MP.ctry=""; MP.prevT=null; var r3=mrun(MP.run); if(r3&&!shown(r3)){ MP.run=null; try{ history.replaceState(null,"","#map"); }catch(e){} } renderPanel(true); regPaint(); paint(); flyView(false,declutter); }
    else if(t.hasAttribute("data-mlist")){ MP.list=t.getAttribute("data-mlist"); MP.more=false; renderPanel(); }
    else if(t.hasAttribute("data-mf2")){ var f=t.getAttribute("data-mf2"); if(f==="map") MP.onlyMap=!MP.onlyMap; else if(f.slice(0,2)==="s:") MP.sort=f.slice(2); else if(f.charAt(0)==="m") MP.f2=MP.f2===f.slice(1)?"":f.slice(1); else MP.t2=MP.t2===f.slice(1)?"":f.slice(1); MP.more=false; renderPanel(true); }
    else if(t.hasAttribute("data-mkind")){ var k=+t.getAttribute("data-mkind"); MP.kind=MP.kind===k?-1:k; var r2=mrun(MP.run); if(r2&&!shown(r2)) MP.run=null; renderPanel(true); paint(); }
    else if(t.hasAttribute("data-mmore")){ MP.more=true; renderPanel(true); }
    else if(t.hasAttribute("data-mplay")) play();
    else if(t.hasAttribute("data-myears")){ stopPlay(); setYears(null,null); }
    else if(t.hasAttribute("data-y")){ if(MP.yDragged) return; stopPlay(); var y=+t.getAttribute("data-y"); if(ranged()&&MP.y0===y&&MP.y1===y) setYears(null,null); else setYears(y,y); }
    else if(t.hasAttribute("data-mqclear")){ if(MP.layer==="co") MP.coQ=""; else MP.q=""; MP.more=false; renderPanel(true); if(MP.built) paint(); var q=$("mQ"); if(q) q.focus(); }
    else if(t.hasAttribute("data-mzoom")&&ZOOM) d3.select("#mapbox").transition().duration(reduced()?0:300).call(ZOOM.scaleBy,t.getAttribute("data-mzoom")==="in"?1.8:1/1.8);
    else if(t.id==="mGrab"&&!side()&&!MP.dragged) setDetent(MP.detent==="peek"?"half":MP.detent==="half"?"full":"half",!!MP.run||!!MP.reg); /* a tap goes up a step, and from full back to the middle */
  });
  /* The brief's button opens its sheet; Done, the backdrop, Escape or a link inside closes it. */
  $("mBody").addEventListener("click",function(e){ if(e.target.closest("[data-mwhy]")) openWhy(); });
  new MutationObserver(syncOver).observe($("mBody"),{childList:true});
  $("mOver").addEventListener("click",function(e){ if(!e.target.closest("[data-mfield]")) return; try{ localStorage.setItem(WHYON,whyOpen()?"0":"1"); }catch(x){} syncOver(); var nb=$("mOver").querySelector("button[data-mfield]"); if(nb) nb.focus({preventScroll:true}); }); /* the button, not the headline's area, keeps focus */
  $("mWhy").addEventListener("click",function(e){ if(e.target.id==="mWhy"||e.target.closest("[data-mwhyclose],[data-kbrule],a[href]")) closeWhy(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeWhy(); });
  v.addEventListener("input",function(e){ if(e.target.id!=="mQ") return; clearTimeout(MP.qT); MP.qT=setTimeout(function(){ if(MP.layer==="co"){ MP.coQ=$("mQ").value.trim(); renderPanel(true); return; } MP.q=$("mQ").value.trim(); MP.more=false; renderPanel(true); if(MP.built) paint(); },150); });
  /* Searching wants room: the sheet opens fully while the field has focus. */
  v.addEventListener("focusin",function(e){ if(e.target.id==="mQ"&&!side()&&MP.detent!=="full") setDetent("full"); });
  /* With a mouse, a press on the search field may start a drag of the sheet; it takes focus on release instead. */
  /* Elsewhere on the sheet, a mouse press starts no text selection, which in Safari would carry focus into the search field mid-drag. */
  v.addEventListener("mousedown",function(e){ if(side()||!e.target.closest("#mPanel")) return; if(e.target.id==="mQ"?document.activeElement!==e.target:!e.target.closest("input,textarea,select,#mBars")) e.preventDefault(); });
  var qDown=null;
  v.addEventListener("pointerdown",function(e){ qDown=e.target.id==="mQ"?{x:e.clientX,y:e.clientY}:null; },true);
  v.addEventListener("click",function(e){ var d=qDown; qDown=null; if(e.target.id==="mQ"&&d&&Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y)<8&&document.activeElement!==e.target) e.target.focus(); });
  var yAt=function(x){ var bs=$("mBars").children, best=null, bd=1e9; Array.prototype.forEach.call(bs,function(b){ var r=b.getBoundingClientRect(), d=Math.abs(r.left+r.width/2-x); if(d<bd){ bd=d; best=+b.getAttribute("data-y"); } }); return best; };
  /* Sheet: follows a drag and settles on the nearest height, a quick flick moving one step. */
  var base=0, last=0, lt=0, vel=0;
  var dragStart=function(y){ base=MP.vis; last=y; lt=Date.now(); vel=0; MP.dragged=false; MP.dragVis=0; p.classList.add("drag"); };
  var dragMove=function(y,y0){ var D=detents(), want=base-(y-y0), vis=Math.max(D.peek*.8,Math.min(D.full,want));
    /* Once the sheet is at full height, the rest of an upward swipe on the list scrolls the list. */
 if(Math.abs(y-y0)>4) MP.dragged=true; var now=Date.now(); vel=(y-last)/Math.max(1,now-lt); last=y; lt=now; p.style.transform="translateY("+(D.full-vis)+"px)"; MP.dragVis=vis; $("v-map").style.setProperty("--mvis",vis+"px"); };
  var glide=function(v){ var step=function(){ if(Math.abs(v)<.4||MP.detent!=="full") return; body.scrollTop+=v; v*=.95; requestAnimationFrame(step); }; requestAnimationFrame(step); };
  var dragEnd=function(){ p.classList.remove("drag"); if(!MP.dragged) return; var D=detents(), vis=MP.dragVis||MP.vis, opts=["peek","half","full"], handed=false;
    if(handed){ setDetent("full",!!MP.run); glide(-vel*16); setTimeout(function(){ MP.dragged=false; },80); return; }
    var near=opts.reduce(function(a,b){ return Math.abs(D[b]-vis)<Math.abs(D[a]-vis)?b:a; });
    if(Math.abs(vel)>.45&&near===MP.detent){ var i=opts.indexOf(near)+(vel<0?1:-1); near=opts[Math.max(0,Math.min(2,i))]; }
    setDetent(near,!!MP.run||!!MP.reg); setTimeout(function(){ MP.dragged=false; },80); };
  /* Touch on the panel. A sideways move on the year bars chooses years. An upright move anywhere on the sheet drags it,
     except at full height, where the list scrolls natively; there a pull down on a list already at its top drags the sheet down. */
  var T=null;
  var tstart=function(e){ if(e.touches.length!==1||(!e.target.closest("#mPanel")&&!e.target.closest("#mBars"))){ T=null; return; } var t=e.touches[0]; T={x:t.clientX,y:t.clientY,mode:null,years:!!e.target.closest("#mBars"),inList:!!e.target.closest("#mBody")}; };
  p.addEventListener("touchstart",tstart,{passive:true}); $("mFilt").addEventListener("touchstart",tstart,{passive:true});
  var tmove=function(e){
    if(!T) return; var t=e.touches[0], dx=t.clientX-T.x, dy=t.clientY-T.y;
    if(T.years&&e.cancelable) e.preventDefault();
    if(!T.mode){
      if(Math.abs(dx)<6&&Math.abs(dy)<6) return;
      if(T.years){ T.mode="years"; T.y0=yAt(T.x); stopPlay(); MP.yDragged=true; }
      else if(side()||Math.abs(dx)>Math.abs(dy)) T.mode="none";
      else if(MP.detent!=="full"||!T.inList||(body.scrollTop<=0&&dy>0)){ T.mode="sheet"; dragStart(T.y); }
      else T.mode="none";
    }
    if(T.mode==="none") return;
    if(e.cancelable) e.preventDefault();
    if(T.mode==="years"){ var y=yAt(t.clientX); if(!ranged()||MP.y0!==Math.min(T.y0,y)||MP.y1!==Math.max(T.y0,y)) setYears(T.y0,y); return; }
    dragMove(t.clientY,T.y);
  };
  p.addEventListener("touchmove",tmove,{passive:false}); $("mFilt").addEventListener("touchmove",tmove,{passive:false});
  var tend=function(){ if(!T) return; var m=T.mode; T=null; if(m==="years") setTimeout(function(){ MP.yDragged=false; },80); if(m==="sheet") dragEnd(); };
  p.addEventListener("touchend",tend); p.addEventListener("touchcancel",tend); $("mFilt").addEventListener("touchend",tend); $("mFilt").addEventListener("touchcancel",tend);
  /* The year bars live in the Filters sheet; a tap on its backdrop closes it. */
  $("mTimeHost").appendChild($("mTime"));
  $("mFilt").addEventListener("click",function(e){ if(e.target.id==="mFilt") closeFilters(); });
  /* Mouse: the same, dragging anywhere on the sheet. */
  var M=null;
  p.addEventListener("pointerdown",function(e){ if(e.pointerType!=="mouse"||e.button||side()||(e.target.closest("#mBars,input,textarea,select")&&!(e.target.id==="mQ"&&document.activeElement!==e.target))) return; if(e.target.id==="mQ") e.preventDefault(); M={y:e.clientY,inList:!!e.target.closest("#mBody"),on:false}; });
  window.addEventListener("pointermove",function(e){ if(!M) return; var dy=e.clientY-M.y;
    if(!M.on){ if(Math.abs(dy)<6) return; if(MP.detent==="full"&&M.inList&&!(body.scrollTop<=0&&dy>0)){ M=null; return; }
      M.on=true; dragStart(M.y); document.documentElement.classList.add("mdragging"); try{ window.getSelection().removeAllRanges(); }catch(x){} }
    dragMove(e.clientY,M.y); });
  window.addEventListener("pointerup",function(){ if(!M) return; var on=M.on; M=null; document.documentElement.classList.remove("mdragging"); if(on) dragEnd(); });
  /* A drag that ends on a button is not also a press of it. */
  p.addEventListener("click",function(e){ if(MP.dragged&&!e.target.closest("#mBars")){ e.stopPropagation(); e.preventDefault(); } },true);
  /* A trackpad's two-finger swipe (wheel events) moves the sheet continuously, anywhere on it, and it settles on the nearest
     height once the movement, coasting included, stops. At full height the list scrolls while it can; a swipe down on a list
     at its top lowers the sheet. */
  var W=null;
  p.addEventListener("wheel",function(e){
    if(side()||e.ctrlKey) return;
    var dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?200:1); if(!dy) return;
    var inList=!!e.target.closest("#mBody");
    if(!W){
      if(MP.detent==="full"&&inList&&(dy>0?body.scrollTop+body.clientHeight<body.scrollHeight-1:body.scrollTop>0)) return;
      if(MP.detent==="full"&&dy>0) return;
      W={acc:0}; dragStart(0);
    }
    e.preventDefault(); W.acc+=dy; dragMove(-W.acc,0);
    clearTimeout(W.t); W.t=setTimeout(function(){ W=null; dragEnd(); },140);
  },{passive:false});
  var g=$("mGrab"), myY=null;
  v.addEventListener("pointerdown",function(e){ if(e.pointerType==="touch"||!e.target.closest("#mBars")) return; e.preventDefault(); myY={y0:yAt(e.clientX),moved:false}; });
  v.addEventListener("pointermove",function(e){ if(!myY) return; var y=yAt(e.clientX); if(y!==myY.y0){ myY.moved=true; MP.yDragged=true; } if(myY.moved&&(!ranged()||MP.y0!==Math.min(myY.y0,y)||MP.y1!==Math.max(myY.y0,y))){ stopPlay(); setYears(myY.y0,y); } });
  document.addEventListener("pointerup",function(){ if(!myY) return; myY=null; setTimeout(function(){ MP.yDragged=false; },80); });
  /* Hover: names the run or site under the pointer and lifts the run's links; a row in the list lifts its run too. */
  var hq=0, hx=0, hy=0;
  var hover=function(){ hq=0; if(!MP.built) return; if(MP.layer!=="runs"){ tip.classList.remove("on"); return; } var h=hitAt(hx,hy), txt="", run="", site=h.dot&&h.dot.d<=14?h.dot.id:"";
    if(site){ var s=SBY[site], n=(SITEBY[site]&&SITEBY[site].runs.length)||1; txt=s.name+(n>1?", "+plural(n,"run"):""); run=n===1?SITEBY[site].runs[0]:""; }
    else if(h.arc&&h.ad<=10){ run=h.arc; txt=mrun(run).name; }
    $("mapbox").style.cursor=txt?"pointer":""; setHover(run);
    if(!txt){ tip.classList.remove("on"); return; }
    tip.textContent=txt; tip.hidden=false; tip.classList.add("on"); var b=$("mapbox").getBoundingClientRect(); var ty=hy+16+tip.offsetHeight>b.height-(side()?0:MP.vis)-8?hy-14-tip.offsetHeight:hy+16; tip.style.transform="translate("+Math.max(8,Math.min(hx+14,b.width-tip.offsetWidth-8))+"px,"+ty+"px)"; };
  $("mapbox").addEventListener("pointermove",function(e){ if(e.pointerType!=="mouse"||e.buttons){ tip.classList.remove("on"); return; } var b=$("mapbox").getBoundingClientRect(); hx=e.clientX-b.left; hy=e.clientY-b.top; if(!hq) hq=requestAnimationFrame(hover); });
  $("mapbox").addEventListener("pointerleave",function(){ tip.classList.remove("on"); setHover(""); });
  body.addEventListener("pointerover",function(e){ if(e.pointerType!=="mouse") return; var r=e.target.closest(".mrow"); setHover(r?r.getAttribute("data-mpick"):""); });
  body.addEventListener("pointerleave",function(){ setHover(""); });
  document.addEventListener("keydown",function(e){ if(S.view!=="map"||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if(e.key!=="Escape"&&openSheet()) return; if(e.key==="Escape"&&!$("mFilt").hidden) closeFilters(); else if(e.key==="Escape"&&$("mChoose")&&!$("mChoose").hidden) chooser(null); else if(e.key==="Escape"&&MP.layer==="reg"&&MP.jur){ var wj=MP.jur; pickJur(""); mFocus('[data-mjur="'+wj+'"]'); } else if(e.key==="Escape"&&MP.layer==="co"&&(MP.coSel||MP.coCl)){ var wc=MP.coSel; MP.coCl=null; pickCo(""); mFocus(wc?'[data-mco="'+wc+'"]':""); } else if(e.key==="Escape"&&MP.run){ MP.cmp=null; deselect(); } else if(e.key==="Escape"&&MP.cmp) clearCmp(); else if(e.key==="ArrowRight"&&MP.run) step(1); else if(e.key==="ArrowLeft"&&MP.run) step(-1); });
  var rT; window.addEventListener("resize",function(){ clearTimeout(rT); rT=setTimeout(function(){ if(S.view!=="map") return; if(!MP.built){ renderMap(); return; } setWorld(); sizeCanvas(); LT=null; setDetent(MP.detent); place(); flyView(true); declutter(); syncOver(); },150); });
})();
/* Read-only state for the browser tests. */
window.__pmapT=function(){ return MP.t; };
window.__pmapL=function(x,y,R){ return linksNear(x,y,R); }; window.__pmapC=function(n){ setCountry(n); }; window.__pmapS=function(){ return SITES.map(function(o){ return [o.id,ctryOf(o.id)]; }); }; window.__pmapH=function(x,y){ var h=hitAt(x,y); return {arc:h.arc,ad:h.ad,dot:h.dot,dots:h.dots.slice(0,6)}; };
window.__pmap={gl:function(){ return {ends:GL.ends||0,gap:GL.gap,raf:GL.raf,s:GL.s.length,pinch:GL.pinch,stopAt:GL.stopAt}; },state:function(){ return {gliding:!!GL.raf,tx:MP.t&&MP.t.x,ty:MP.t&&MP.t.y,layer:MP.layer,coSel:MP.coSel,coMarks:$("mCoLab")?$("mCoLab").children.length:0,run:MP.run,cmp:MP.cmp||null,detent:MP.detent,k:MP.t&&MP.t.k,kWorld:MP.kWorld,arcsOn:ARCS.filter(function(a){return a.on;}).length,sitesVis:SITES.filter(function(o){return o.vis;}).length,sites:SITES.map(function(o){return {id:o.id,p:o.p,vis:o.vis,on:o.on};}),arcs:ARCS.map(function(a){return {run:a.run,sc:a.sc,vis:a.vis,on:a.on,prog:a.prog};})}; }};
