/* ---------- Companies: a map layer of the firms that make the software and the networking for pooled training ---------- */
/* Runs when the cache loads, before this file's variables are set, so it refers to none of them. */
function normCompany(d){
  if(!d||!str(d.id)||!str(d.name)||!/^(software|network)$/.test(d.type)||typeof d.lat!=="number"||typeof d.lon!=="number") return null;
  var arr=function(a){ return (Array.isArray(a)?a:[]).filter(str); };
  return {id:d.id,name:d.name,type:d.type,also:/^(software|network)$/.test(d.also)?d.also:"",city:str(d.city),country:str(d.country),lat:d.lat,lon:d.lon,prec:/^(region|registered|office)$/.test(d.prec)?d.prec:"city",
    role:str(d.role),products:arr(d.products),runs:arr(d.runs),aka:arr(d.aka),devs:arr(d.devs),figs:arr(d.figs),hq:d.hq&&str(d.hq.u)?{n:str(d.hq.n)||"Headquarters",u:d.hq.u,q:str(d.hq.q),g:GRADE.test(d.hq.g)?d.hq.g:"Secondary"}:null,
    sources:cleanSources(d.sources),note:str(d.note)};
}
var COT={software:"Training software",network:"Networking equipment"};
function coBy(id){ return S.companies.filter(function(c){ return c.id===id; })[0]||null; }
function coIn(c){ if(MP.coT&&c.type!==MP.coT&&c.also!==MP.coT) return false; var b=MP.area&&MREG[MP.area]; if(b&&!(c.lon>=b[0]&&c.lon<=b[2]&&c.lat>=b[1]&&c.lat<=b[3])) return false;
  var w=MP.coQ.toLowerCase().split(/\s+/).filter(Boolean); if(!w.length) return true; var h=[c.name,c.city,c.country,c.role,c.products.join(" "),c.aka.join(" "),COT[c.type]].join(" ").toLowerCase(); return w.every(function(x){ return h.indexOf(x)>=0; }); }
function coList(){ return S.companies.filter(coIn).sort(function(a,b){ return a.name.toLowerCase()<b.name.toLowerCase()?-1:1; }); }
/* A company's runs: those it lists, and those whose organisation names it or one of its other names as a whole word. */
/* Runs per company are worked out once per version of the record and kept. */
var CORUNS={runs:null,cos:null,m:{}};
function coRuns(c){ if(CORUNS.runs!==S.runs||CORUNS.cos!==S.companies){ CORUNS={runs:S.runs,cos:S.companies,m:{}}; } var k=c.id; if(!CORUNS.m[k]) CORUNS.m[k]=coRuns0(c); return CORUNS.m[k]; }
function coRuns0(c){ var names=[c.name].concat(c.aka).map(function(n){ return new RegExp("(^|[^A-Za-z])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^A-Za-z])","i"); });
  return S.runs.filter(function(r){ return c.runs.indexOf(r.id)>=0||names.some(function(re){ return re.test(r.org); }); }).sort(function(a,b){ return a.date<b.date?1:-1; }); }

/* Markers: a rounded square per company at its headquarters; companies that would overlap share one marker with a count. */
function coPaint(){
  var lab=$("mCoLab"); if(!lab) return;
  if(MP.layer!=="co"||!MP.t||!PROJ){ if(lab._sig){ lab._sig=""; lab.innerHTML=""; } return; }
  var list=coList(), k=Math.round(Math.log(MP.t.k)*3), sig=list.map(function(c){return c.id;}).join(",")+"#"+k+"#"+(MP.coSel||"");
  if(lab._sig===sig){ coPlace(); return; } lab._sig=sig;
  var far=MP.t.k<MP.kWorld*2.5; lab.classList.toggle("far",far);
  var pts=list.map(function(c){ return {c:c,p:MP.t.apply(PROJ([c.lon,c.lat]))}; }), groups=[];
  pts.forEach(function(o){ if(o.c.id===MP.coSel) return; var g=groups.filter(function(g){ return Math.hypot(g.p[0]-o.p[0],g.p[1]-o.p[1])<(far?14:26); })[0]; if(g){ g.m.push(o.c); } else groups.push({p:o.p,m:[o.c]}); });
  pts.forEach(function(o){ if(o.c.id===MP.coSel) groups.push({p:o.p,m:[o.c]}); });
  lab.innerHTML=groups.map(function(g,i){
    var c=g.m[0], one=g.m.length===1, sel=g.m.some(function(x){ return x.id===MP.coSel; }), ty=g.m.every(function(x){ return x.type===c.type; })?c.type:"mixed";
    return '<button type="button" class="mco t-'+ty+(one?"":" cl")+(sel?" sel":"")+'" '+(one?'data-mco="'+esc(c.id)+'"':'data-mcocl="'+esc(g.m.map(function(x){return x.id;}).join(","))+'"')+' aria-label="'+esc(one?c.name+", "+(c.city||c.country):g.m.length+" companies: "+g.m.map(function(x){return x.name;}).join(", "))+'" data-lon="'+c.lon+'" data-lat="'+c.lat+'"><i></i>'+(one?'<b>'+esc(c.name)+'</b>':'<b class="n">'+g.m.length+'</b>')+'</button>';
  }).join("");
  coPlace();
}
function coPlace(){ var lab=$("mCoLab"); if(!lab||MP.layer!=="co"||!MP.t) return; var sz=mapSize(), low=side()?sz[1]:sz[1]-(MP.vis||0);
  Array.prototype.forEach.call(lab.children,function(el){ var p=MP.t.apply(PROJ([+el.getAttribute("data-lon"),+el.getAttribute("data-lat")])); el.hidden=p[0]<22||p[0]>sz[0]-22||p[1]<60||p[1]>low-22; el.style.transform="translate("+p[0].toFixed(1)+"px,"+p[1].toFixed(1)+"px)"; });
  coLabels(); }
/* Names show beside single markers when there is room, never over another marker. */
function coLabels(){ var lab=$("mCoLab"); if(!lab) return; var box=lab.getBoundingClientRect(), taken=[];
  /* In the world view the markers are plain dots: a name shows only for the open company. */
  /* A name that would run past the right edge of the map is set on the marker's left instead. */
  var mb=$("mapbox").getBoundingClientRect(), fit=function(el){ el.classList.remove("flip"); var b=el.querySelector("b"); if(!b||el.hidden) return; if(b.getBoundingClientRect().right>mb.right-4){ el.classList.add("flip"); if(b.getBoundingClientRect().left<mb.left+4) el.classList.remove("flip"); } };
  if(lab.classList.contains("far")){ Array.prototype.forEach.call(lab.querySelectorAll(".mco:not(.cl)"),function(el){ var on=el.classList.contains("sel"); el.classList.toggle("nol",!on); if(on) fit(el); else el.classList.remove("flip"); }); return; }
  Array.prototype.forEach.call(lab.children,function(el){ if(el.hidden) return; var i=el.querySelector("i"); if(i){ var r=i.getBoundingClientRect(); taken.push([r.left-3,r.top-3,r.right+3,r.bottom+3]); } });
  Array.prototype.forEach.call(lab.querySelectorAll(".mco:not(.cl) b"),function(b){ var el=b.parentNode; el.classList.remove("nol"); if(el.hidden) return; fit(el); var r=b.getBoundingClientRect();
    var bad=r.right>mb.right-4||r.left<mb.left+4||taken.some(function(t){ var mine=el.querySelector("i").getBoundingClientRect(); if(Math.abs(t[0]-mine.left+3)<1&&Math.abs(t[1]-mine.top+3)<1) return false; return r.left<t[2]&&t[0]<r.right&&r.top<t[3]&&t[1]<r.bottom; });
    if(bad) el.classList.add("nol"); else taken.push([r.left,r.top,r.right,r.bottom]); }); }
function pickCo(id,fromList){ var opening=!!id&&!MP.coSel, closing=!id&&!!MP.coSel&&pushedHere()&&!MP.coFromRun, back=!id&&!!MP.coSel; MP.coFromRun=false; /* opened from a run, its back button stays in Companies, as it says; the browser's Back returns to the run */ if(opening){ MP.coTop=$("mBody").scrollTop; MP.coClBack=MP.coCl&&MP.coCl.indexOf(id)>=0?MP.coCl:null; } /* "Companies here" leads back only to a list that holds this company */ MP.coSel=id; MP.coCl=back&&MP.coClBack?MP.coClBack:null; if(back) MP.coClBack=null; if(closing){ try{ history.back(); }catch(e){} } else setCoHash(opening); coPaint(); renderPanel(); /* back from a company, its list is where it was left */ if(back&&MP.coTop) $("mBody").scrollTop=MP.coTop; if(id&&!side()&&MP.detent!=="half") setDetent("half");
  /* Picked from the list, the map moves so the company sits in view above the sheet. */
  var c=coBy(id); if(c&&fromList&&MP.built) requestAnimationFrame(function(){ if(MP.coSel!==id) return; var p=PROJ([c.lon,c.lat]); flyTo(fitT([p[0],p[1],p[0],p[1]],60,true),false,function(){ coPaint(); }); }); }
/* The companies named in a run's organisation or listing the run, for the run's panel. */
function runCos(r){ return S.companies.filter(function(c){ return coRuns(c).some(function(x){ return x.id===r.id; }); }); }
function setCoHash(push){ var h="#map"+(MP.layer==="co"?"/c"+(MP.coSel?"/"+encodeURIComponent(MP.coSel):""):""); try{ if(push&&(MP.forcePush||!pushedHere())) history.pushState({dtt:1},"",h); else history.replaceState(history.state,"",h); }catch(e){} }
/* Markers carry finger-sized hit boxes that overlap when markers sit close together; a tap goes to the marker whose square is nearest. */
function coNearest(cx,cy){ var lab=$("mCoLab"), best=null, bd=1e9; if(!lab) return null;
  Array.prototype.forEach.call(lab.children,function(el){ if(el.hidden) return; var i=el.querySelector("i"); if(!i) return; var r=i.getBoundingClientRect(), d=Math.hypot(r.left+r.width/2-cx,r.top+r.height/2-cy); if(d<bd){ bd=d; best=el; } });
  return bd<=30?best:null; }
function coCluster(ids){ var m=ids.map(coBy).filter(Boolean); if(!m.length) return;
  var xs=m.map(function(c){ return PROJ([c.lon,c.lat]); }), b=[Math.min.apply(null,xs.map(function(p){return p[0];})),Math.min.apply(null,xs.map(function(p){return p[1];})),Math.max.apply(null,xs.map(function(p){return p[0];})),Math.max.apply(null,xs.map(function(p){return p[1];}))];
  /* Companies in one city cannot be told apart by zooming: they are listed instead. */
  /* Companies too close to part even at the closest zoom (one city, or neighbouring towns on a phone) are listed instead of zoomed into. */
  var cap=MP.kWorld*30, dmin=1e9; for(var i=0;i<xs.length;i++) for(var j=i+1;j<xs.length;j++) dmin=Math.min(dmin,Math.hypot(xs[i][0]-xs[j][0],xs[i][1]-xs[j][1]));
  if((b[2]-b[0]<.6&&b[3]-b[1]<.6)||dmin*cap<28||MP.t.k>=cap*.9){ MP.coCl=m.map(function(c){return c.id;}); MP.coSel=""; renderPanel(); if(!side()&&MP.detent==="peek") setDetent("half"); return; }
  if(MP.coCl){ MP.coCl=null; renderPanel(); }
  flyTo(fitT(b,4,false,cap),false,function(){ coPaint(); declutter(); }); }

/* A company as a row: name, place and what it makes, with its runs counted. */
function coRow(c){ var n=coRuns(c).length, what=(c.products[0]||"").split(/[.;]/)[0];
  return '<button type="button" class="mcorow" data-mco="'+esc(c.id)+'"><i class="cosq t-'+c.type+'"></i><span><b>'+esc(c.name)+'</b><small>'+esc([c.city,c.country].filter(Boolean).join(", ")+(what?" · "+what:""))+'</small></span>'+(n?'<em class="rb">'+plural(n,"run")+'</em>':'')+CHEV+'</button>'; }
function coSum(part){ var r=part.filter(function(x){ return coRuns(x).length; }).length; return plural(part.length,"company")+(r?" · "+r+" with runs in the record":""); }
function coHtml(){
  var c=MP.coSel?coBy(MP.coSel):null;
  if(c) return coCard(c);
  if(!S.companies.length) return '<p class="empty">The record holds no companies yet.</p>';
  var h='<div class="mbar"><label class="sr" for="mQ">Search companies</label><input type="search" id="mQ" placeholder="Search companies, products, places" autocomplete="off" enterkeyhint="search" value="'+esc(MP.coQ)+'">'+(MP.coQ?'<button type="button" class="mqx" data-mqclear aria-label="Clear the search">'+XICON+'</button>':'')+'</div>';
  var list=coList(), sub=MP.coCl?list.filter(function(x){ return MP.coCl.indexOf(x.id)>=0; }):null;
  if(sub){ var cities=[]; sub.forEach(function(c){ var x=(c.city||c.country||"").replace(/\s*\(.*\)\s*$/,""); if(x&&cities.indexOf(x)<0) cities.push(x); }); var city=cities.length===1?cities[0]:cities.length===2?cities[0]+" and "+cities[1]:cities.length?cities.slice(0,-1).join(", ")+" and "+cities[cities.length-1]:""; h='<button type="button" class="mback" data-mcoall>'+BACK+'All companies</button>'+h+'<p class="mlab">'+plural(sub.length,"company")+(city?" in "+esc(city):"")+'</p><div class="mcolist">'+sub.map(coRow).join("")+'</div>'; return h; }
  if(!list.length) return h+'<p class="empty">'+(MP.coQ?"The search finds no company.":fEmpty())+'</p>';
  var of=function(t){ return list.filter(function(x){ return x.type===t||x.also===t; }); };
  /* A type opened from its row lists its companies, those with most runs on the record first. */
  if(MP.coAll){ var part=of(MP.coAll).sort(coRank); return '<button type="button" class="mback" data-mcoshelf="">'+BACK+'All companies</button>'+h+'<div class="mjhead"><span class="mjk cot t-'+MP.coAll+'"><i class="cosq"></i></span><div><h2>'+COT[MP.coAll]+'</h2><p>'+esc(coSum(part))+'</p></div></div><div class="mcolist">'+part.map(coRow).join("")+'</div>'; }
  /* A search or a filter lists the matches under their type. */
  if(MP.coQ||MP.coT||MP.area){ ["software","network"].forEach(function(t){ var part=list.filter(function(x){ return x.type===t; }); if(!part.length) return; h+='<p class="mlab"><i class="cosq t-'+t+'"></i>'+COT[t]+' <span class="n">'+part.length+'</span></p><div class="mcolist">'+part.map(coRow).join("")+'</div>'; }); return h; }
  /* Otherwise one row per type, as the Regulation layer lists its jurisdictions. */
  return h+'<div class="mjlist">'+["software","network"].map(function(t){ var part=of(t); if(!part.length) return "";
    return '<button type="button" class="mjrow" data-mcoshelf="'+t+'"><span class="mjk cot t-'+t+'"><i class="cosq"></i></span><span class="mjt"><b>'+COT[t]+'</b><span>'+esc(coSum(part))+'</span></span>'+CHEV+'</button>'; }).join("")+'</div>';
}
function coRank(a,b){ return coRuns(b).length-coRuns(a).length||(a.name.toLowerCase()<b.name.toLowerCase()?-1:1); }
function coCard(c){
  var h='<button type="button" class="mback" data-mco="">'+BACK+(MP.coClBack?'Companies here':MP.coAll&&!MP.coCl?COT[MP.coAll]:'All companies')+'</button>';
  h+='<div class="mhead"><span class="mk"><i class="cosq t-'+c.type+'"></i>'+COT[c.type]+(c.also?' · '+COT[c.also]:"")+'</span><h2 class="mt">'+esc(c.name)+'</h2><p class="mo">'+esc([c.city,c.country].filter(Boolean).join(", "))+'</p>'+(c.prec==="region"?'<span class="meta"><span class="chip conflict">Placed by region</span></span>':c.prec==="registered"?'<span class="meta"><span class="chip">Registered office</span></span>':c.prec==="office"?'<span class="meta"><span class="chip">Office, not headquarters</span></span>':"")+'</div>';
  if(c.role) h+='<p class="mnote">'+esc(c.role)+'</p>';
  if(c.products.length) h+='<p class="mlab">Products</p><div class="kprods">'+c.products.map(function(p){ return '<span class="kchip static">'+esc(p)+'</span>'; }).join("")+'</div>';
  var runs=coRuns(c);
  if(runs.length) h+='<p class="mlab">Runs in the record</p><div class="mothers">'+runs.map(function(o){ return '<button type="button" data-mcorun="'+esc(o.id)+'"><i class="kd '+kc(o)+'"></i><span><b>'+esc(o.name)+'</b><small>'+esc(fmtDate(o))+'</small></span></button>'; }).join("")+'</div>';
  var devs=c.devs.map(function(id){ return BY[id]; }).filter(function(x){ return x&&st(x)==="approved"&&!wfItem(x); }).sort(function(a,b){ return newsKey(a)<newsKey(b)?1:-1; });
  if(devs.length) h+='<p class="mlab">News</p><ul class="pol-tl">'+devs.map(function(x){ return '<li><time>'+esc(x.when||x.found||"")+'</time><button type="button" class="link" data-rundb="'+esc(x.id)+'">'+esc(x.title)+'</button></li>'; }).join("")+'</ul>';
  var figs=c.figs.map(function(id){ return S.figs.filter(function(f){ return f.id===id; })[0]; }).filter(Boolean);
  if(figs.length) h+='<p class="mlab">Figures</p><dl class="facts">'+figs.map(function(f){ return '<dt>'+esc(METRICS[f.m][0]==="other"?f.subject:METRICS[f.m][1])+'</dt><dd data-cofig="'+esc(f.id)+'">'+figVal(f)+(f.self?' <small class="n">Self-reported</small>':"")+'<small class="quiet">'+esc(f.subject)+'</small></dd>'; }).join("")+'</dl>';
  var src={sources:(c.hq?[{n:c.hq.n,u:c.hq.u,g:c.hq.g}]:[]).concat(c.sources.filter(function(s){ return !c.hq||s.u!==c.hq.u; }))};
  return h+(c.note?'<p class="quiet">'+esc(c.note)+'</p>':"")+sourcesHtml(src);
}
