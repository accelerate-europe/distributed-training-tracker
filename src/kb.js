/* ---------- Knowledge base: runs, concepts, news and regulation, with one search and one filter sheet ---------- */
var KB={q:"",k:-1,ev:"all",x:"",y:"",area:"",site:"",sort:"new",theme:"",topic:"",region:"",j:"",s:"all"};
var KSEC=[["runs","Runs"],["con","Concepts"],["devs","News"],["reg","Regulation"],["met","Methods"]], KHASH={runs:"runs",con:"concepts",devs:"news",reg:"regulation",met:"methods"};
/* How the tracker's own calculations are made. Every figure marked est. links to its entry here. */
var METHODS=[
 {id:"why",t:"Why it matters",p:[ /* named as on the map and the Method tab */
  "The United States received 72% of the 27.4 million H100-equivalents of AI compute that arrived worldwide from 2022 to June 2026, by Epoch AI\u2019s estimate from customs records; China received about 10% and the European Union 5%; India and Japan each received about 1.6%, shares calculated from Epoch\u2019s published country data. Measured as installed capacity, estimates for Europe range from about 0.7 gigawatts, the power drawn by the AI chips the EU received from 2022 to March 2026 (calculated from Epoch\u2019s country data), to about 2 gigawatts, the AI data centre capacity that the Europe 2031 compute forecast projects for Europe by the end of 2026; on either measure about 5% of the world\u2019s.",
  "Distributed training lets data centres in different places work on the same training run. It adds no chips, but a 2026 RAND Europe report, Pooling Europe\u2019s compute, finds that it decides whether the chips Europe has can be pooled into one resource for frontier training instead of staying spread over clusters each too small for it. Smaller sites can also reach the grid sooner, through national connection queues in parallel, and training can pause at one site during grid peaks without stopping the run.",
  "Research since 2023 has cut the bandwidth these methods need between sites. Most frontier developers already train across several data centres to some extent, and experts consulted for the report say standard methods work across regions where dedicated fibre links the sites. In April 2026 Google DeepMind reported training a 12 billion parameter model across four US regions over ordinary wide-area links of 2 to 5 Gbit/s.",
  "Regulation is starting to incorporate the pooling of compute. The EU\u2019s proposed Cloud and AI Development Act would recognise frontier AI projects in which at least three member states pool computing time, with the Union at least matching their contribution where capacity allows, and its Annex I names federated and distributed training. China\u2019s 2023 plan for a national computing network calls for cross-regional scheduling of compute, high-speed links between computing hubs and compute pooling.",
  "The approach has limits. The same report finds that frontier developers prefer a single site where power allows, that public evidence of distributed training at frontier scale remains thin, and that a failed link between sites can halt a run even when every data centre is running."],
  src:[{n:"Epoch AI, Introducing the AI Chip Imports explorer, 27 October 2026",u:"https://epoch.ai/latest/introducing-the-ai-chip-imports-explorer",g:"Secondary"},{n:"Epoch AI, AI Chip Imports data, cumulative compute by country to 2026 Q2 (India and Japan shares calculated from it)",u:"https://epoch.ai/data/ai-chip-imports",g:"Secondary"},{n:"Juijn et al. (2026), Europe 2031, Compute Forecast, and its database of European AI data centres",u:"https://europe2031.ai/compute-forecast",g:"Secondary"},{n:"Andersson Lipcsey and Negele (2026), Pooling Europe\u2019s compute, RAND Europe RR-A5013-1, summary and sections 3.3 and 4.2",u:"https://www.rand.org/t/RRA5013-1",g:"Secondary"},{n:"Proposal for a Cloud and AI Development Act, COM(2026) 502, Council doc. 10104/26, Articles 8 and 9",u:"https://data.consilium.europa.eu/doc/document/ST-10104-2026-INIT/en/pdf",g:"Primary"},{n:"Annexes to COM(2026) 502, Council doc. 10104/26 ADD 1, Annex I",u:"https://data.consilium.europa.eu/doc/document/ST-10104-2026-ADD-1/en/pdf",g:"Primary"},{n:"State Council policy library, \u53d1\u6539\u6570\u636e\u30142023\u30151779\u53f7, 25 December 2023",u:"https://www.gov.cn/zhengce/zhengceku/202401/content_6924596.htm",g:"Primary"}]},
 {id:"find",t:"How runs are found and checked",p:["A training run is recorded only when an original source that was opened and read gives at least one of its size, its hardware or the links between its sites. Each figure is kept with the page it came from and, where the page\u2019s text could be saved, the sentence it was read from, shown under Read in the sources.","Runs are found in five ways: web searches in English, Chinese, Japanese and Korean for training across sites or owners; papers that build on the field\u2019s core methods, such as DiLoCo, SWARM and Hivemind, followed through the work that cites them; the pages, code repositories and dashboards of the decentralised training networks; announcements by telecom operators, cloud providers, supercomputing centres and consortia; and lists compiled by others, among them [Epoch AI\u2019s annotated database of decentralised training papers](https://docs.google.com/spreadsheets/d/1CCiS6vKQjv2MQQVl-DmYRVWv9AklGyoEPF_fDYRT5-s/edit?gid=2104304951#gid=2104304951). A list compiled by others only points to a run: its figures are taken from the run\u2019s own paper or post.","A scan runs every week, and the runs it finds wait for the curator\u2019s approval before they appear. Once a month the record is compared with Epoch AI\u2019s database for runs not yet checked, and once a quarter a sample of runs is reopened against their sources. A figure an organisation gives about its own run is marked self-reported; where sources disagree, the record follows the original and the note says so."]},
 {id:"training",t:"Full training and test runs",p:["Each run is also marked by how far training went across the sites, as its sources state. A full training run is a model trained to the end its source states: a released or evaluated model, a stated token budget or number of epochs, or a research experiment run to its planned end, however small the model. A test run is a short run across the sites to measure speed, throughput or stability, without finishing a model across them.","A run whose sources do not settle it carries neither label. The quote that decides each label is under Read in the sources, marked Training."]},
 {id:"estimates",t:"Estimated figures",p:["A few figures in the tracker are calculated rather than taken from a source. Each is marked est. and links here.","They are calculated only for runs whose source gives both the number of accelerators and one named chip type with a datasheet on file. Runs on mixed, unnamed or other chips are left out, and where a source states the figure itself, the source\u2019s figure is used."]},
 {id:"h100",t:"H100-equivalents",p:["The number of chips times the chip\u2019s peak dense BF16 or FP16 tensor throughput, divided by the H100\u2019s 989.5 TFLOPS.","Peak figures come from NVIDIA\u2019s product pages. Where a page gives only the figure with sparsity, the dense figure is half of it, as NVIDIA\u2019s footnotes state; where a chip comes in several forms, the SXM form is used. Peak throughput compares the hardware, not what a run achieved."],chips:"tf"},
 {id:"power",t:"Accelerator power",p:["The number of chips times the chip\u2019s maximum board power, its thermal design power on NVIDIA\u2019s product pages, in the SXM form where a part comes in several.","It counts the accelerators only, at full rated power. Servers, networking and cooling are left out, so a site draws more; a run that does not hold its chips at full power draws less."],chips:"w"},
 {id:"trends",t:"Trend lines",p:["A trend line is an ordinary least-squares fit drawn from the record each time the page opens, never stored. For model size and for size per Gbps it is fitted to the logarithm of the value against the date, using demonstrated runs. Efficiency across distance has no line: its figures are self-reported, mostly stated as minimums and measure different things.","The equation and R\u00b2 appear on the line, by hover or tap. A doubling time follows from the slope."]},
 {id:"per-gbps",t:"Model size per Gbps",p:["Parameters divided by the link bandwidth the source gives, for runs that state both.","Sources report bandwidth per node, per link or in total, so the chart shows a direction rather than a precise rate."]},
 {id:"epoch",t:"Growth of decentralised compute",p:["The growth rates in the Trends tile are Epoch AI\u2019s estimates, not the tracker\u2019s: about 20 times a year for compute used in decentralised training runs, against about 5 times a year at the frontier, from Epoch\u2019s analysis of 29 December 2025."],fig:["epoch-decentralised-growth","epoch-frontier-growth"]}];
/* A method paragraph may carry [text](https://...) links. */
function mpara(x){ return '<p>'+esc(x).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,function(_,t,u){ return '<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>'; })+'</p>'; }
function renderMethods(){
  var el=$("metList"), open=keepOpen(el,"data-method"), ml=kMets();
  if(!ml.length){ el.innerHTML=kHead(0,"Matching methods")+kEmpty("met"); return; }
  el.innerHTML='<div class="ents">'+ml.map(function(m){
    var tb=m.chips?'<table class="mtab"><thead><tr><th>Chip</th><th>'+(m.chips==="tf"?"Peak dense TFLOPS":"Board power")+'</th><th>Source</th></tr></thead><tbody>'+CHIPS.map(function(c){ return '<tr><td>'+c[1]+'</td><td class="n">'+(m.chips==="tf"?fmtN(c[2]):c[3]+" W")+'</td><td><a href="'+c[4]+'" target="_blank" rel="noopener">NVIDIA</a></td></tr>'; }).join("")+'</tbody></table>':"";
    var src=m.src?{sources:m.src}:m.fig?(m.fig.map(function(id){ return (S.figs||[]).filter(function(f){return f.id===id;})[0]; }).filter(Boolean)[0]||null):null;
    return '<details class="ent" data-method="'+m.id+'"'+(open[m.id]?" open":"")+'><summary><span class="ent-s"><span><span class="t">'+esc(m.t)+'</span></span>'+CHEV+'</span></summary><div class="ent-body">'+m.p.map(mpara).join("")+tb+(src?sourcesHtml(src):"")+'</div></details>'; }).join("")+'</div>';
}
/* The Method tab of the public build opens with the same section, as its own heading so that feedback can point at it. */
function methodWhy(){
  var m=document.querySelector("#v-method .method"), w=METHODS[0]; if(!m||m.querySelector("[data-why]")||!w||w.id!=="why") return;
  var fd=METHODS.filter(function(x){ return x.id==="find"; })[0];
  m.querySelector("h1").insertAdjacentHTML("afterend",'<h2 class="h2" data-why>Why it matters</h2>'+w.p.map(function(x){ return '<p>'+esc(x)+'</p>'; }).join("")+sourcesHtml({sources:w.src})+(fd?'<h2 class="h2" data-find>'+esc(fd.t)+'</h2>'+fd.p.map(mpara).join("")+(fd.src?sourcesHtml({sources:fd.src}):""):""));
}
function openMethod(id){ kReveal("met",'[data-method="'+String(id).replace(/"/g,"")+'"]'); }
var THEMES=[["basics","Basics"],["pool","Ways of pooling"],["method","Training methods"],["infra","Infrastructure"],["gov","Governance"]];
var JGROUPS=[["EU","EU"],["US","US"],["CN","China"],["UK","UK"],["other","Other"]];
var KSTAT=[["all","All"],["force","In force or under way"],["proposed","Proposed or planned"]];
/* Ordering lives up front, apart from the filters: one choice per section, remembered while the page is open. */
var KSORTS={met:[["page","As written"]],runs:[["new","Newest"],["old","Oldest"],["size","Largest model"],["dist","Longest link"],["az","A to Z"]],con:[["az","A to Z"],["theme","Theme"]],devs:[["new","Newest"],["old","Oldest"]],reg:[["new","Newest"],["status","Status"],["az","A to Z"]]};
var KSORT_BY={runs:"new",con:"az",devs:"new",reg:"new",met:"page"};
(function(){ var q=$("kbQ"); if(!q) return; var fit=function(){ q.placeholder=window.innerWidth<430?"Search":"Search the knowledge base"; }; fit(); window.addEventListener("resize",fit); })();
function kSortSync(){ var el=$("kbSort"); if(!el) return; var sec=S.dbTab, o=KSORTS[sec]||[]; el.innerHTML=o.map(function(x){ return '<option value="'+x[0]+'"'+(KSORT_BY[sec]===x[0]?" selected":"")+'>'+x[1]+'</option>'; }).join(""); var l=$("kbSortL"); if(l) l.textContent=(o.filter(function(x){return x[0]===KSORT_BY[sec];})[0]||["",""])[1]; }

/* Runs when the cache loads, before this file's variables are set, so it refers to none of them. */
function normConcept(d){
  if(!d||!str(d.id)||!str(d.term)||!str(d.def)) return null;
  var arr=function(a){ return (Array.isArray(a)?a:[]).filter(str); };
  return {id:d.id,term:d.term,short:str(d.short),def:d.def,aka:arr(d.aka),theme:/^(basics|pool|method|infra|gov)$/.test(d.theme)?d.theme:"",k:typeof d.k==="number"&&d.k>=0&&d.k<3?d.k:-1,
    runs:arr(d.runs),rules:arr(d.rules),related:arr(d.related),sources:cleanSources(d.sources),note:str(d.note),order:typeof d.order==="number"?d.order:999};
}
function conBy(id){ return S.concepts.filter(function(c){return c.id===id;})[0]; }
/* The concepts a run illustrates: listed by the concept, or sharing its coordination. */
function runConcepts(r){ return S.concepts.filter(function(c){ return c.runs.indexOf(r.id)>=0||(c.k>=0&&c.k===r.k); }); }
function conRuns(c){ return S.runs.filter(function(r){ return c.runs.indexOf(r.id)>=0||(c.k>=0&&c.k===r.k); }).sort(function(a,b){ return a.date<b.date?1:a.date>b.date?-1:0; }); }

function kWords(){ return KB.q.toLowerCase().split(/\s+/).filter(Boolean); }
function kHit(parts,w){ if(!w.length) return true; var hay=parts.join(" ").replace(/\u00a0/g," ").toLowerCase(); return w.every(function(x){ return hay.indexOf(x)>=0; }); }
function kRuns(noQ){
  var w=noQ?[]:kWords();
  var list=S.runs.filter(function(r){
    if(KB.k>=0&&r.k!==KB.k) return false; if(KB.ev==="real"&&!demo(r)) return false; if(KB.x&&r.x!==KB.x) return false; if(KB.y&&String(yearOf(r))!==KB.y) return false; if(KB.area&&!runArea(r,KB.area)) return false; if(KB.site&&siteIds(r).indexOf(KB.site)<0) return false;
    return kHit([r.name,r.org,r.plain,r.method,r.chips,r.note,r.software,r.region,KLAB[r.k]||"",(r.placed||[]).map(function(p){ var s=SBY[p.site]; return s?s.name+" "+(s.place||""):""; }).join(" ")],w);
  });
  var byDate=function(a,b){ return a.date<b.date?1:a.date>b.date?-1:a.name<b.name?-1:1; };
  var so=KSORT_BY.runs;
  return list.sort(so==="az"?function(a,b){ return a.name.toLowerCase()<b.name.toLowerCase()?-1:1; }:so==="size"?function(a,b){ return (b.params||0)-(a.params||0)||byDate(a,b); }:so==="dist"?function(a,b){ return (b.dist||0)-(a.dist||0)||byDate(a,b); }:so==="old"?function(a,b){ return -byDate(a,b); }:byDate);
}
function kCons(noQ){ var w=noQ?[]:kWords(); return S.concepts.filter(function(c){ return (!KB.theme||c.theme===KB.theme)&&kHit([c.term,c.short,c.def,c.aka.join(" ")],w); }).sort(KSORT_BY.con==="theme"?function(a,b){ return (a.theme<b.theme?-1:a.theme>b.theme?1:0)||(a.term.toLowerCase()<b.term.toLowerCase()?-1:1); }:function(a,b){ return a.term.toLowerCase()<b.term.toLowerCase()?-1:1; }); }
function kDevsAll(){ return S.items.filter(function(it){ return st(it)==="approved"&&!wfItem(it); }); }
function kDevs(noQ){ var w=noQ?[]:kWords(); return kDevsAll().filter(function(it){ return (!KB.topic||it.topic===KB.topic)&&(!KB.region||it.region===KB.region)&&kHit([it.title,it.subject,it.sum,it.why,it.when,it.topic,it.region],w); }).sort(function(a,b){ var ka=newsKey(a), kb=newsKey(b), d=(ka<kb?1:ka>kb?-1:0)||(a.order-b.order); return KSORT_BY.devs==="old"?-d:d; }); }
/* News is ordered by the date of the event, read from its date line ("13 November 2026", "Page updated 17 April 2026"), or by the day it was found where the line gives none. */
function newsKey(it){ var w=it.when||"", m=w.match(/(\d{4})-(\d{2})-(\d{2})/); if(m) return m[0]; m=w.match(/(?:(\d{1,2})\s+)?(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/); if(m){ var mo=MONTHS.indexOf(m[2])+1; return m[3]+"-"+(mo<10?"0":"")+mo+"-"+(m[1]?(+m[1]<10?"0":"")+(+m[1]):"00"); } m=w.match(/\b(20\d\d|19\d\d)\b/); if(m) return m[1]+"-00-00"; return it.found||""; }
function kRules(noQ){ var w=noQ?[]:kWords(), ORD={force:0,proposed:1,gone:2};
  return S.rules.filter(function(r){ return (!KB.j||jurGroup(r.jur)===KB.j)&&(KB.s==="all"||polStatus(r)===KB.s)&&kHit([r.title,r.short,r.relevance,r.pooled,JUR[r.jur]||r.jur,r.status,r.provisions.map(function(p){return p.quote;}).join(" ")],w); })
    .sort(function(a,b){ var yr=ruleYear(a)<ruleYear(b)?1:ruleYear(a)>ruleYear(b)?-1:0, az=(a.short||a.title).toLowerCase()<(b.short||b.title).toLowerCase()?-1:1;
      return KSORT_BY.reg==="az"?az:KSORT_BY.reg==="status"?(ORD[polStatus(a)]-ORD[polStatus(b)]||yr||az):(yr||ORD[polStatus(a)]-ORD[polStatus(b)]||az); }); }
function kList(sec,noQ){ return sec==="runs"?kRuns(noQ):sec==="con"?kCons(noQ):sec==="devs"?kDevs(noQ):sec==="met"?kMets(noQ):kRules(noQ); }
function kMets(noQ){ var w=noQ?[]:kWords(); return METHODS.filter(function(m){ return kHit([m.t,m.p.join(" ")],w); }); }

/* The filters in force in a section, as [key, label] pairs; each shows as a removable pill. */
function kActive(sec){
  var f=[];
  if(sec==="runs"){ if(KB.k>=0) f.push(["k",KLAB[KB.k]]); if(KB.ev==="real") f.push(["ev","Demonstrated only"]); if(KB.x) f.push(["x",KB.x==="full"?"Full training runs only":"Test runs only"]); if(KB.y) f.push(["y",KB.y]); if(KB.area) f.push(["area",AREAS[KB.area]]); if(KB.site&&SBY[KB.site]) f.push(["site","At "+SBY[KB.site].name]); }
  if(sec==="con"&&KB.theme) f.push(["theme",THEMES.filter(function(x){return x[0]===KB.theme;})[0][1]]);
  if(sec==="devs"){ if(KB.topic) f.push(["topic",KB.topic]); if(KB.region) f.push(["region",KB.region]); }
  if(sec==="reg"){ if(KB.j) f.push(["j",JGROUPS.filter(function(x){return x[0]===KB.j;})[0][1]]); if(KB.s!=="all") f.push(["s",KSTAT.filter(function(x){return x[0]===KB.s;})[0][1]]); }
  return f;
}
function kDrop(k){ var D={k:-1,ev:"all",x:"",y:"",area:"",site:"",sort:"new",theme:"",topic:"",region:"",j:"",s:"all"}; if(k in D) KB[k]=D[k]; }
function kClear(sec){ kActive(sec).forEach(function(x){ kDrop(x[0]); }); }

function chip(attr,val,label,on,n,dot){ return '<button type="button" class="mkind" '+attr+'="'+esc(val)+'" aria-pressed="'+on+'">'+(dot||"")+esc(label)+(n!==undefined?' <span class="n">'+n+'</span>':"")+'</button>'; }
function segOf(attr,opts,cur){ return '<div class="segc kseg" style="grid-template-columns:repeat('+opts.length+',minmax(0,1fr))" role="group">'+opts.map(function(o){ return '<button type="button" '+attr+'="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+esc(o[1])+'</button>'; }).join("")+'</div>'; }
function grpF(label,body){ return '<div class="mfg"><p class="mfl">'+label+'</p>'+body+'</div>'; }
function kFiltersHtml(sec){
  var h="";
  if(sec==="runs"){
    h+=grpF("Coordination",'<div class="mkinds">'+KLAB.slice(0,3).map(function(n,k){ return chip("data-kbk",k,n,KB.k===k,S.runs.filter(function(r){return r.k===k;}).length,'<i class="kd k'+k+'"></i>'); }).join("")+'</div>');
    h+=grpF("Evidence",segOf("data-kbev",[["all","All runs"],["real","Demonstrated only"]],KB.ev));
    h+=grpF("Training",segOf("data-kbx",[["","All runs"],["full","Full training"],["test","Test runs"]],KB.x));
    var ys={}; S.runs.forEach(function(r){ var y=yearOf(r); if(y) ys[y]=(ys[y]||0)+1; });
    h+=grpF("Year",'<div class="mkinds">'+Object.keys(ys).sort().reverse().map(function(y){ return chip("data-kby",y,y,KB.y===y,ys[y]); }).join("")+'</div>');
    h+=grpF("Region",'<div class="mkinds">'+Object.keys(AREAS).map(function(a){ return chip("data-kba",a,AREAS[a],KB.area===a,S.runs.filter(function(r){return runArea(r,a);}).length); }).join("")+'</div>');
  }
  if(sec==="con") h+=grpF("Theme",'<div class="mkinds">'+THEMES.map(function(t){ return chip("data-kbth",t[0],t[1],KB.theme===t[0],S.concepts.filter(function(c){return c.theme===t[0];}).length); }).join("")+'</div>');
  if(sec==="devs"){
    var acc=kDevsAll();
    h+=grpF("Topic",'<div class="mkinds">'+TOPICS.map(function(t){ var n=acc.filter(function(it){return it.topic===t;}).length; return n||KB.topic===t?chip("data-kbt",t,t,KB.topic===t,n,tdot(t)):""; }).join("")+'</div>');
    h+=grpF("Region",'<div class="mkinds">'+REGIONS.map(function(t){ var n=acc.filter(function(it){return it.region===t;}).length; return n||KB.region===t?chip("data-kbr",t,t,KB.region===t,n):""; }).join("")+'</div>');
  }
  if(sec==="reg"){
    h+=grpF("Jurisdiction",'<div class="mkinds">'+JGROUPS.map(function(g){ var n=S.rules.filter(function(r){return jurGroup(r.jur)===g[0];}).length; return n?chip("data-kbj",g[0],g[1],KB.j===g[0],n):""; }).join("")+'</div>');
    h+=grpF("Status",segOf("data-kbs",KSTAT,KB.s));
  }
  return h;
}
function kOpenFilters(){ var m=$("kbFilt"); KB.fFrom=document.activeElement; KB.fOpen=true; m.hidden=false; kChrome(); requestAnimationFrame(function(){ if(KB.fOpen) m.classList.add("on"); }); var d=m.querySelector(".mfg button:not([disabled]),.mfg input,.mfg select")||m.querySelector(".mfdone"); if(d) d.focus({preventScroll:true}); /* focus starts on the first choice */ }
function kCloseFilters(){ var m=$("kbFilt"), was=KB.fOpen; KB.fOpen=false; m.classList.remove("on"); setTimeout(function(){ if(!KB.fOpen) m.hidden=true; },220); var f=KB.fFrom; KB.fFrom=null; if(was&&f&&f.focus&&document.contains(f)) f.focus({preventScroll:true}); }

/* Search field, section switch with counts, filter button and pills. */
function kChrome(){
  var sec=S.dbTab, q=!!KB.q;
  KSEC.forEach(function(x){ var n=$("kbN-"+x[0]); if(!n) return; var c=x[0]==="devs"&&!S.loaded?"":kList(x[0]).length; n.textContent=c===""?"":c; n.parentNode.classList.toggle("none",q&&c===0); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-dbs]"),function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-dbs")===sec)); });
  var f=kActive(sec); $("kbFn").textContent=f.length||""; var kc2=document.querySelector("#kbFilt [data-kbclear]"); if(kc2) kc2.disabled=!f.length; $("kbF").classList.toggle("on",f.length>0); $("kbF").hidden=sec==="met"; var so=document.querySelector(".ksort"); if(so) so.hidden=sec==="met";
  $("kbPills").innerHTML=f.map(function(x){ return '<button type="button" class="kpill" data-kbpx="'+x[0]+'" aria-label="Remove '+esc(x[1])+'">'+esc(x[1])+XICON+'</button>'; }).join("")+(f.length>1?'<button type="button" class="link" data-kbclear>Clear all</button>':"");
  $("kbPills").hidden=!f.length;
  $("kbX").hidden=!KB.q;
  if(!$("kbFilt").hidden){ var fb=$("kbFBody"), fh=kFiltersHtml(sec); if(fb._h!==fh){ var fa=document.activeElement, fk=fa&&fb.contains(fa)?Array.prototype.filter.call(fa.attributes,function(a){ return /^data-kb/.test(a.name); })[0]:null; fb._h=fh; fb.innerHTML=fh; if(fk){ var nf=fb.querySelector('['+fk.name+'="'+String(fk.value).replace(/"/g,'\\"')+'"]'); if(nf) nf.focus({preventScroll:true}); } } $("kbFTitle").textContent="Filter "+KSEC.filter(function(x){return x[0]===sec;})[0][1].toLowerCase(); }
}
function kHead(n,label){ return '<div class="grp">'+label+' <span class="n">'+n+'</span></div>'; }
/* When the search finds nothing here, point to the sections where it does. */
function kEmpty(sec){
  var others=KB.q?KSEC.filter(function(x){ return x[0]!==sec&&kList(x[0]).length; }):[];
  var why=KB.q&&!kActive(sec).length?(others.length?"This section has no matches. Other sections do:":"The search finds nothing in the Knowledge base."):KB.q?"The search and filters leave this empty.":"These filters leave the list empty.";
  var elsewhere=others.map(function(x){ return '<button type="button" class="btn quiet" data-dbs="'+x[0]+'">'+x[1]+' <span class="n">'+kList(x[0]).length+'</span></button>'; }).join("");
  return '<div class="empty kempty"><p>'+why+'</p>'+(elsewhere?'<div class="kgo">'+elsewhere+'</div>':"")+(kActive(sec).length?'<button type="button" class="link" data-kbclear>Clear the filters</button>':"")+'</div>';
}
/* A run's sites, each with the number of runs held there; tapping one lists those runs. */
function siteChips(r){ var ids=siteIds(r).filter(function(x){ return SBY[x]; }); if(!ids.length) return "";
  return '<p class="kx"><span>Sites</span>'+ids.map(function(x){ var n=S.runs.filter(function(o){ return siteIds(o).indexOf(x)>=0; }).length; return '<button type="button" class="kchip" data-kbsite="'+esc(x)+'"'+(KB.site===x?' aria-pressed="true"':"")+'>'+esc(SBY[x].name)+(n>1?' <span class="n">'+plural(n,"run")+'</span>':"")+'</button>'; }).join("")+'</p>'; }
function coChips(r){ var cs=runCos(r); return cs.length?'<p class="kx"><span>Companies</span>'+cs.map(function(c){ return '<button type="button" class="kchip" data-kbco="'+esc(c.id)+'"><i class="cosq t-'+c.type+'" style="margin-right:7px"></i>'+esc(c.name)+'</button>'; }).join("")+'</p>':""; }
function conChips(list){ return list.length?'<p class="kx"><span>Concepts</span>'+list.map(function(c){ return '<button type="button" class="kchip" data-kbcon="'+esc(c.id)+'">'+esc(c.term)+'</button>'; }).join("")+'</p>':""; }

function renderRunList(){
  var el=$("runList"), list=kRuns(), open=keepOpen(el,"data-runent"), any=KB.q||kActive("runs").length;
  var h=kHead(list.length,any?"Matching runs":"All runs, "+({new:"newest first",old:"oldest first",size:"largest model first",dist:"longest link first",az:"A to Z"}[KSORT_BY.runs]||"newest first"));
  if(!S.runs.length){ el.innerHTML='<p class="empty">'+(S.trLoaded?"The record holds no runs yet.":"")+'</p>'; return; }
  if(!list.length){ el.innerHTML=h+kEmpty("runs"); return; }
  h+='<div class="ents">';
  list.forEach(function(r){
    h+='<details class="ent" data-runent="'+esc(r.id)+'"'+(open[r.id]?" open":"")+'><summary><span class="ent-s"><span><span class="t">'+esc(r.name)+'</span><span class="meta"><b>'+esc(r.org)+'</b><span>'+fmtDate(r)+'</span>'+(r.params?'<span class="n">'+fmtParams(r.params)+'</span>':"")+'</span></span>'+CHEV+'</span></summary><div class="ent-body">'+runBody(r)+siteChips(r)+coChips(r)+conChips(runConcepts(r))+'<span class="kact">'+(r.placed.length?'<a class="btn primary" href="#map/'+esc(r.id)+'">Show on the map</a>':"")+(onMap(r)&&S.runs.length>1?'<button type="button" class="btn quiet" data-kbcmp="'+esc(r.id)+'">Compare</button>':"")+(BY[r.dev]&&BY[r.dev].status==="approved"&&!wfItem(BY[r.dev])?'<button type="button" class="btn quiet" data-rundb="'+esc(r.dev)+'">Open the news entry</button>':"")+'<button type="button" class="btn quiet" data-cite="'+esc(r.id)+'" aria-haspopup="dialog">Cite</button></span></div></details>';
  });
  el.innerHTML=h+'</div>';
}
function renderConcepts(){
  var el=$("conList"), list=kCons(), open=keepOpen(el,"data-concept");
  if(!S.concepts.length){ el.innerHTML='<p class="empty">'+(S.loaded?"The record holds no concepts yet.":"")+'</p>'; return; }
  var h=kHead(list.length,KB.q||KB.theme?"Matching concepts":"All concepts, "+(KSORT_BY.con==="theme"?"by theme":"A to Z"));
  if(!list.length){ el.innerHTML=h+kEmpty("con"); return; }
  var groups=KB.theme||KB.q||KSORT_BY.con!=="theme"?[["",""]]:THEMES.concat([["",""]]);
  groups.forEach(function(g){
    var part=list.filter(function(c){ return KB.theme||KB.q||KSORT_BY.con!=="theme"?true:g[0]?c.theme===g[0]:!c.theme; }); if(!part.length) return;
    if(g[1]) h+='<p class="kth">'+g[1]+'</p>';
    h+='<div class="ents">'+part.map(function(c){ return '<details class="ent" data-concept="'+esc(c.id)+'"'+(open[c.id]?" open":"")+'><summary><span class="ent-s"><span><span class="t">'+esc(c.term)+'</span>'+(c.short?'<span class="ksh">'+esc(c.short)+'</span>':"")+'</span>'+CHEV+'</span></summary><div class="ent-body">'+conBody(c)+'</div></details>'; }).join("")+'</div>';
  });
  el.innerHTML=h;
}
function conBody(c){
  /* The short line stands under the term, so a definition that opens with it goes on from there. */
  var df=c.def.trim(), sh=(c.short||"").trim(); if(sh&&/[.!?]$/.test(sh)&&df.indexOf(sh)>=0) df=df.replace(sh,"").replace(/ {2,}/g," ").replace(/ +\n/g,"\n").trim();
  var h=df.split(/\n+/).filter(function(p){return p.trim();}).map(function(p){ return '<p>'+inline(p.trim())+'</p>'; }).join("");
  if(c.aka.length) h+='<p class="kx"><span>Also called</span>'+c.aka.map(esc).join(", ")+'</p>';
  var runs=conRuns(c);
  if(runs.length) h+='<p class="kx"><span>Runs</span>'+(c.k>=0?runs.slice(0,8):runs).map(function(r){ return '<button type="button" class="kchip" data-run="'+esc(r.id)+'">'+esc(r.name)+'</button>'; }).join("")+(c.k>=0&&runs.length>8?'<button type="button" class="link" data-kbconruns="'+esc(c.id)+'">All '+runs.length+'</button>':"")+'</p>';
  var rel=c.related.map(conBy).filter(Boolean);
  if(rel.length) h+='<p class="kx"><span>Related</span>'+rel.map(function(x){ return '<button type="button" class="kchip" data-kbcon="'+esc(x.id)+'">'+esc(x.term)+'</button>'; }).join("")+'</p>';
  var rules=c.rules.map(function(id){ return S.rules.filter(function(r){return r.id===id;})[0]; }).filter(Boolean);
  if(rules.length) h+='<p class="kx"><span>Regulation</span>'+rules.map(function(r){ return '<button type="button" class="kchip" data-kbrule="'+esc(r.id)+'">'+esc(r.short||r.title)+'</button>'; }).join("")+'</p>';
  return h+(c.note?'<p class="quiet">'+esc(c.note)+'</p>':"")+sourcesHtml(c);
}
function renderNews(){
  var el=$("dbList"), acc=kDevsAll();
  renderWatch();
  if(!S.loaded){ el.innerHTML=S.dead?'<p class="empty">The tracker\'s data cannot be reached from this view.</p>':'<div class="sk" style="margin-top:22px"></div><div class="sk"></div><div class="sk"></div>'; return; }
  $("addWrap").hidden=!canWrite();
  if(!acc.length){ el.innerHTML='<p class="empty">The record holds no news yet. The weekly scan files developments here.</p>'; return; }
  var list=kDevs(), open=keepOpen(el,"data-ent"), any=KB.q||kActive("devs").length;
  var h=kHead(list.length,any?"Matching news":"All news, "+(KSORT_BY.devs==="old"?"oldest first":"newest first"));
  if(!list.length){ el.innerHTML=h+kEmpty("devs"); return; }
  h+='<div class="ents">';
  list.forEach(function(it){
    var c=it.conflict?["primary","Primary figure"]:grade(it);
    h+='<details class="ent" data-ent="'+esc(it.id)+'"'+(open[it.id]?" open":"")+'><summary><span class="ent-s"><span><span class="t">'+esc(it.title)+'</span><span class="meta">'+(it.subject?'<b>'+esc(it.subject)+'</b>':"")+(it.when?'<span>'+esc(it.when)+'</span>':"")+'</span><span class="meta">'+(it.topic?'<span class="tp">'+tdot(it.topic)+it.topic+'</span>':"")+(it.region?'<span>'+it.region+'</span>':"")+'<span class="chip '+c[0]+'">'+c[1]+'</span>'+(it.by==="you"?'<span class="chip">Added by hand</span>':"")+'</span></span>'+CHEV+'</span></summary>';
    var lr=S.runs.filter(function(r){return r.dev===it.id;})[0];
    var rl=S.rules.filter(function(r){ return r.devs.indexOf(it.id)>=0; });
    h+='<div class="ent-body">'+(it.sum?'<p>'+esc(it.sum)+'</p>':"")+(it.why?'<p>'+esc(it.why)+'</p>':"")+(lr?'<div class="ent-run"><b>'+esc(lr.name)+'</b>'+runFacts(lr)+'<span class="tcard-a">'+(lr.placed.length?'<a class="btn primary" href="#map/'+esc(lr.id)+'">Show on the map</a>':'')+'<button type="button" class="btn quiet" data-run="'+esc(lr.id)+'">Open the run entry</button></span></div>':'')+(rl.length?'<p class="kx"><span>Regulation</span>'+rl.map(function(r){ return '<button type="button" class="kchip" data-kbrule="'+esc(r.id)+'">'+esc(r.short||r.title)+'</button>'; }).join("")+'</p>':"")+sourcesHtml(it)+(canWrite()?'<button type="button" class="btn quiet" data-back="'+esc(it.id)+'">Move back to the inbox</button>':"")+'</div></details>';
  });
  el.innerHTML=h+'</div>';
}
function renderPolicy(){
  var el=$("polList"); if(!el) return;
  if(!S.rules.length){ el.innerHTML='<p class="empty">'+(S.loaded?"The record holds no regulation entries yet.":"")+'</p>'; return; }
  var list=kRules(), open=keepOpen(el,"data-rule"), any=KB.q||kActive("reg").length;
  var h=kHead(list.length,any?"Matching instruments":"All instruments, "+({new:"newest first",status:"by status",az:"A to Z"}[KSORT_BY.reg]||"newest first"));
  if(!list.length){ el.innerHTML=h+kEmpty("reg"); return; }
  h+='<div class="ents">';
  list.forEach(function(r){
    var meta='<b>'+esc(JUR[r.jur]||r.jur)+'</b><span>'+esc(statusWord(r))+'</span>'+(ruleYear(r)?'<span>'+ruleYear(r)+'</span>':"");
    var cs=S.concepts.filter(function(c){ return c.rules.indexOf(r.id)>=0; });
    h+='<details class="ent" data-rule="'+esc(r.id)+'"'+(open[r.id]?" open":"")+'><summary><span class="ent-s"><span><span class="t">'+esc(r.short||r.title)+'</span><span class="meta">'+meta+'</span>'+(r.pooled?'<span class="pol-p">'+escPow(r.pooled.charAt(0).toUpperCase()+r.pooled.slice(1))+'</span>':"")+'</span>'+CHEV+'</span></summary><div class="ent-body">'+ruleBody(r)+conChips(cs)+'</div></details>';
  });
  el.innerHTML=h+'</div>';
}
function renderDatabase(){
  var sec=S.dbTab; kSortSync();
  $("dbRuns").hidden=sec!=="runs"; $("dbCons").hidden=sec!=="con"; $("dbDevs").hidden=sec!=="devs"; $("dbReg").hidden=sec!=="reg"; $("dbMet").hidden=sec!=="met";
  kChrome();
  if(sec==="runs") renderRunList(); else if(sec==="con") renderConcepts(); else if(sec==="reg") renderPolicy(); else if(sec==="met") renderMethods(); else renderNews();
}
/* Opening an entry from elsewhere clears the search and filters that could hide it. */
function kReveal(sec,sel){
  S.dbTab=sec; KB.q=""; $("kbQ").value=""; kClear(sec);
  /* Moving from one entry to another adds a step to the history, so Back returns to the entry before, as the map's links do;
     arriving from another tab, or by Back itself, only names the entry in the address. */
  var within=S.view==="database";
  var go=function(){ renderDatabase(); reveal(document.querySelector(sel)); var m=String(sel).match(/="([^"]*)"/), h="#knowledge/"+KHASH[sec]+(m&&sec!=="devs"?"/"+encodeURIComponent(m[1]):"");
    try{ if(within&&location.hash!==h) history.pushState(null,"",h); else history.replaceState(history.state,"",h); }catch(e){} };
  if(!within){ location.hash="knowledge"; setTimeout(go,300); } else go();
}
function openRun(id){ kReveal("runs",'[data-runent="'+String(id).replace(/"/g,"")+'"]'); }
function openEntry(id){ kReveal("devs",'[data-ent="'+String(id).replace(/"/g,"")+'"]'); }
function openConcept(id){ kReveal("con",'[data-concept="'+String(id).replace(/"/g,"")+'"]'); }
function openRule(id){ kReveal("reg",'[data-rule="'+String(id).replace(/"/g,"")+'"]'); }

document.addEventListener("click",function(e){
  var t=e.target.closest("[data-kbfopen],[data-kbdone],[data-kbclear],[data-kbpx],[data-kbk],[data-kbev],[data-kbx],[data-kby],[data-kba],[data-kbsort],[data-kbth],[data-kbt],[data-kbr],[data-kbj],[data-kbs],[data-kbcon],[data-kbrule],[data-kbconruns],[data-kbsite],[data-kbcmp],[data-kbco],#kbX,#kbFilt");
  if(!t) return;
  if(t.id==="kbFilt"){ if(e.target===t) kCloseFilters(); return; }
  var sec=S.dbTab, tog=function(k,v){ KB[k]=KB[k]===v?(k==="k"?-1:""):v; };
  if(t.hasAttribute("data-kbfopen")){ kOpenFilters(); return; }
  if(t.hasAttribute("data-kbdone")){ kCloseFilters(); return; }
  if(t.hasAttribute("data-kbco")){ location.hash="map/c/"+encodeURIComponent(t.getAttribute("data-kbco")); return; }
  if(t.hasAttribute("data-kbcmp")){ var ci=t.getAttribute("data-kbcmp"); MP.cmp=ci; location.hash="map/"+encodeURIComponent(ci); return; }
  if(t.hasAttribute("data-kbsite")){ var si=t.getAttribute("data-kbsite"); S.dbTab="runs"; KB.site=KB.site===si?"":si; renderDatabase(); try{ history.replaceState(history.state,"","#knowledge/runs"); }catch(e2){} intoView($("kbBar"),true); return; }
  if(t.hasAttribute("data-kbcon")){ openConcept(t.getAttribute("data-kbcon")); return; }
  if(t.hasAttribute("data-kbrule")){ openRule(t.getAttribute("data-kbrule")); return; }
  if(t.hasAttribute("data-kbconruns")){ var c=conBy(t.getAttribute("data-kbconruns")); S.dbTab="runs"; KB.q=""; $("kbQ").value=""; kClear("runs"); if(c) KB.k=c.k; renderDatabase(); try{ history.replaceState(history.state,"","#knowledge/runs"); }catch(e2){} intoView($("kbBar"),true); return; }
  if(t.id==="kbX"){ KB.q=""; $("kbQ").value=""; $("kbQ").focus(); }
  else if(t.hasAttribute("data-kbclear")) kClear(sec);
  else if(t.hasAttribute("data-kbpx")) kDrop(t.getAttribute("data-kbpx"));
  else if(t.hasAttribute("data-kbk")) tog("k",+t.getAttribute("data-kbk"));
  else if(t.hasAttribute("data-kbev")) KB.ev=t.getAttribute("data-kbev");
  else if(t.hasAttribute("data-kbx")) KB.x=t.getAttribute("data-kbx");
  else if(t.hasAttribute("data-kby")) tog("y",t.getAttribute("data-kby"));
  else if(t.hasAttribute("data-kba")) tog("area",t.getAttribute("data-kba"));
  else if(t.hasAttribute("data-kbsort")) KB.sort=t.getAttribute("data-kbsort");
  else if(t.hasAttribute("data-kbth")) tog("theme",t.getAttribute("data-kbth"));
  else if(t.hasAttribute("data-kbt")) tog("topic",t.getAttribute("data-kbt"));
  else if(t.hasAttribute("data-kbr")) tog("region",t.getAttribute("data-kbr"));
  else if(t.hasAttribute("data-kbj")) tog("j",t.getAttribute("data-kbj"));
  else if(t.hasAttribute("data-kbs")) KB.s=t.getAttribute("data-kbs");
  renderDatabase();
});
var kbT; $("kbQ").addEventListener("input",function(){ clearTimeout(kbT); kbT=setTimeout(function(){ KB.q=$("kbQ").value.trim(); renderDatabase(); },140); });
$("kbQ").addEventListener("keydown",function(e){ if(e.key==="Escape"&&KB.q){ KB.q=""; $("kbQ").value=""; renderDatabase(); } });
document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!$("kbFilt").hidden) kCloseFilters(); });
/* On a keyboard, / goes to the search of the Map or the Knowledge base. */
document.addEventListener("keydown",function(e){ if(e.key!=="/"||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||openSheet()) return; var q=S.view==="database"?$("kbQ"):S.view==="map"?$("mQ"):null; if(q&&q.offsetParent){ e.preventDefault(); q.focus(); } });

(function(){ var el=$("kbSort"); if(!el) return; el.addEventListener("change",function(){ KSORT_BY[S.dbTab]=el.value; renderDatabase(); }); })();
