
/* ---------- trends ---------- */
/* Headline tiles, two scatters with fitted trends, runs per year and leaderboards, all linked: a selection or a highlighted year carries across them.
   Fitted lines are analysis drawn from the record, labelled as such, and never stored. */
var TR={view:"charts",kind:-1,sel:null,yr:null,seen:false,scale:{size:"log",eff:"log",bw:"log"},zx:null,front:false,bn:{},h100:false};
function trList(){ return S.runs.filter(function(r){ return (!S.trReal||r.ev==="real")&&extOk(r)&&(TR.kind<0||r.k===TR.kind)&&(S.trRange!=="recent"||(r.date&&+r.date.slice(0,4)>=2024)); }); }
function decYear(r){ if(!r.date) return null; var p=r.date.split("-"); return +p[0]+((+p[1]-1)+(+p[2]-1)/31)/12; }
function trRun(id){ return S.runs.filter(function(r){return r.id===id;})[0]||null; }
function kcol(k){ return "var(--k"+(k<0?3:k)+")"; }
function ols(pts){ var n=pts.length; if(n<4) return null; var mx=0,my=0; pts.forEach(function(p){ mx+=p[0]/n; my+=p[1]/n; }); var sxy=0,sxx=0; pts.forEach(function(p){ sxy+=(p[0]-mx)*(p[1]-my); sxx+=(p[0]-mx)*(p[0]-mx); }); if(!sxx) return null; var b=sxy/sxx, a=my-b*mx, ss=0, st=0; pts.forEach(function(p){ ss+=Math.pow(p[1]-(a+b*p[0]),2); st+=Math.pow(p[1]-my,2); }); return {a:a,b:b,n:n,r2:st?1-ss/st:0}; }
/* Coefficients for the equation under a chart: three significant figures, a true minus sign. */
function cf(v){ var s=Math.abs(v)>=100?String(Math.round(v)):String(+v.toPrecision(3)); return s.replace("-","\u2212"); }
function r2(f){ return 'R<sup>2</sup> '+f.r2.toFixed(2); }
function ease(t){ return 1-Math.pow(1-t,3); }

/* Headline tiles count up as they appear. */
function trFiltered(){ return S.trReal||!!S.trExt||TR.kind>=0||S.trRange==="recent"; }
/* The answer first: how many runs were made public in each of the last few years, and the largest model, for the selection on screen. */
function trLede(){
  var el=$("trLede"); if(!el) return;
  var list=trList(), Y=SNAP&&SNAP.asof?+SNAP.asof.slice(0,4):new Date().getFullYear();
  var yrs=list.filter(function(r){ return r.date; }).map(function(r){ return +r.date.slice(0,4); }); if(!yrs.length){ el.textContent=""; return; }
  var y0=Math.max(Y-3,Math.min.apply(null,yrs)), cnt=function(y){ return yrs.filter(function(x){ return x===y; }).length; }, parts=[];
  for(var y=y0;y<Y;y++) parts.push('<b class="n">'+cnt(y)+'</b> in '+y);
  parts.push('<b class="n">'+cnt(Y)+'</b> so far in '+Y);
  var who=(S.trReal?"Demonstrated runs":"Runs")+(TR.kind>=0||S.trRange==="recent"?" in this selection":"");
  var big=list.filter(function(r){ return r.params&&r.k!==3; }).sort(function(a,b){ return b.params-a.params; })[0];
  var last=parts.pop(), txt=who+" made public each year: "+(parts.length?parts.join(", ")+" and "+last:last)+".";
  if(big) txt+=" The largest model so far has "+fmtTokens(big.params)+" parameters"+(big.date?" and dates from "+big.date.slice(0,4):"")+(big.ev==="real"?"":", from an indicative run")+".";
  el.innerHTML=txt;
}
function trTiles(){
  var list=trList(), pool=list.filter(function(r){return r.k!==3;});
  var top=function(f){ return pool.filter(function(r){return r[f];}).sort(function(a,b){return b[f]-a[f];})[0]; };
  var big=top("params"), far=top("dist"), own=top("owners");
  var T=[{v:list.length,f:function(v){return fmtN(Math.round(v));},l:trFiltered()?"Runs in this selection":"Runs on record",go:"knowledge/runs"}];
  if(big) T.push({v:big.params,f:fmtParams,l:"Largest model pooled across sites",run:big});
  if(far) T.push({v:far.dist,f:function(v){return fmtN(Math.round(v))+" km";},l:"Longest link between sites",run:far});
  if(own&&own.owners>1) T.push({v:own.owners,f:function(v){return fmtN(Math.round(v));},l:"Most owners in one run",run:own});
  var eg=(S.figs||[]).filter(function(f){return f.id==="epoch-decentralised-growth";})[0], efr=(S.figs||[]).filter(function(f){return f.id==="epoch-frontier-growth";})[0];
  if(eg) T.push({v:eg.value,f:function(v){return Math.round(v)+"×";},l:"Yearly growth of decentralised training compute"+(efr?", frontier "+efr.value+"×":""),fig:eg});
  var el=$("trTiles"), pk=$("trTilePick"), pid=pk&&pk.getAttribute("data-id");
  if(pid&&pid!=="record"&&!T.some(function(t){return (t.run&&t.run.id===pid)||(t.fig&&t.fig.id===pid);})) tilePeek(null); /* a run's card closes when the filters drop its run */
  var nf=T.filter(function(t){ return !t.fig; }).length; el.style.setProperty("--tn",nf); el.classList.toggle("odd",nf%2===1); /* no empty cell when a filter drops a tile */
  el.innerHTML=T.map(function(t,i){ return '<button type="button" class="tile"'+(t.run?' data-trun="'+esc(t.run.id)+'" aria-expanded="'+(t.run.id===pid)+'"':t.fig?' data-trfig="'+esc(t.fig.id)+'" aria-expanded="'+(t.fig.id===pid)+'"':t.go?' data-trgo="'+t.go+'"':' disabled')+(t.fig?' style="grid-column:1/-1"':'')+'><b class="n" data-i="'+i+'">'+t.f(t.v)+'</b><span>'+t.l+'</span>'+(t.run&&!demo(t.run)?'<small>Indicative</small>':'')+'</button>'; }).join("");
  if(nf%2){ var nfs=el.querySelectorAll(".tile:not([data-trfig])"); if(nfs.length) nfs[nfs.length-1].classList.add("span2"); }
  /* Arriving from the map's growth figure opens the same figure's card here. */
  if(TR.openRec){ TR.openRec=false; pid="record"; } /* arriving from the map's count of demonstrated runs */
  if(pid==="record"){ var gt=el.querySelector("[data-trgo]"); pk.removeAttribute("data-id"); if(gt) goPeek(gt); } /* the record's card stays open, with its counts brought up to date */
  if(TR.openFig){ var of=TR.openFig; TR.openFig=null; if(T.some(function(t){ return t.fig&&t.fig.id===of; })&&pk.getAttribute("data-id")!==of) figPeek(of); }
  if(TR.seen) return; TR.seen=true;
  var t0=performance.now(), bs=el.querySelectorAll("b[data-i]");
  var step=function(now){ var p=Math.min(1,(now-t0)/1100), e=ease(p); Array.prototype.forEach.call(bs,function(b){ var t=T[+b.getAttribute("data-i")], v=t.v<10?t.v*e:Math.exp(Math.log(Math.max(1,t.v))*e); b.textContent=t.f(p<1?v:t.v); }); if(p<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* One scatter: points join with transitions, a fitted line draws itself, the nearest point answers the pointer. */
function scatterChart(el,o){
  var sw0=el.parentNode&&el.parentNode.querySelector(".tctl"); if(sw0) sw0.hidden=false; /* hidden while the chart has too few runs */
  var W=Math.max(260,el.clientWidth), H=W<520?260:W<900?330:370, m={l:o.left||46,r:o.right||16,t:o.ytitle?30:16,b:o.xtitle?48:30};
  var c=el._c, D=o.instant?0:750;
  if(!c||c.W!==W){
    el.innerHTML=""; c=el._c={W:W,H:H};
    c.svg=d3.select(el).append("svg").attr("viewBox","0 0 "+W+" "+H).attr("width",W).attr("height",H).attr("role","img").attr("aria-label",o.label);
    c.grid=c.svg.append("g").attr("class","tgrid"); c.ax=c.svg.append("g").attr("class","tax").attr("transform","translate(0,"+(H-m.b)+")"); c.ay=c.svg.append("g").attr("class","tax").attr("transform","translate("+m.l+",0)");
    c.band=c.svg.append("rect").attr("class","tband").attr("y",m.t).attr("height",H-m.t-m.b).attr("width",0);
    c.fitHalo=c.svg.append("path").attr("class","tfit-halo"); c.fit=c.svg.append("path").attr("class","tfit"); c.note=el.parentNode.querySelector(".tfit-note");
    c.yt=c.svg.append("text").attr("class","ttitle").attr("x",4).attr("y",12); c.xt=c.svg.append("text").attr("class","ttitle").attr("text-anchor","end").attr("x",W-m.r).attr("y",H-6);
    c.cross=c.svg.append("line").attr("class","tcross").attr("y1",m.t).attr("y2",H-m.b).style("opacity",0);
    c.cid="tc"+Math.random().toString(36).slice(2,8);
    c.clip=c.svg.append("defs").append("clipPath").attr("id",c.cid).append("rect");
    c.ffit=c.svg.append("path").attr("class","tfit tfit-front").attr("clip-path","url(#"+c.cid+")");
    c.fpts=c.svg.append("g").attr("clip-path","url(#"+c.cid+")");
    c.pts=c.svg.append("g").attr("clip-path","url(#"+c.cid+")");
    c.fit.attr("clip-path","url(#"+c.cid+")"); c.fitHalo.attr("clip-path","url(#"+c.cid+")");
    if(o.zoom){
      /* Pinch on a touch screen, pinch on a trackpad or Ctrl and the wheel elsewhere zooms the time axis; a plain wheel always scrolls the page, zoomed or not. Once zoomed, a drag pans and a double tap resets. */
      /* A wheel notch (Ctrl held) zooms about 1.4 times; a trackpad pinch, which sends small steps, keeps d3's own pace. */
      c.zm=d3.zoom().scaleExtent([1,24]).extent([[m.l,0],[W-m.r,H]]).translateExtent([[m.l,0],[W-m.r,H]])
        .wheelDelta(function(e){ var d=-e.deltaY*(e.deltaMode===1?0.05:e.deltaMode?1:0.002); return e.ctrlKey&&Math.abs(e.deltaY)<50?d*10:d*2.5; })
        .filter(function(e){ if(e.type==="wheel") return e.ctrlKey; if(e.type==="dblclick") return false; if(e.touches) return e.touches.length>=2; if(e.type==="mousedown") return !!TR.zx&&e.button===0; return false; })
        .on("zoom",function(e){ if(!c.bx) return; var d=e.transform.k<=1.001?null:e.transform.rescaleX(c.bx).domain(); TR.zx=d; el.classList.toggle("zoomed",!!d); fitTip(c,null); hover(c,null,c.o); if(c.o&&c.o.onZoom) c.o.onZoom(); });
      c.svg.call(c.zm).on("dblclick.zoom",null).on("dblclick",function(){ if(TR.zx) trZoomReset(); });
      /* At the zoom's limits d3 lets the wheel through, which would zoom the whole page: Ctrl and the wheel over a chart stay with the chart. */
      c.svg.node().addEventListener("wheel",function(e){ if(e.ctrlKey) e.preventDefault(); },{passive:false});
      /* Zoomed in on a touch screen, one finger moving sideways pans the time axis and one moving up or down scrolls the page,
         as the browser keeps vertical panning (touch-action: pan-y); two fingers pinch. */
      var TP=null, sv=c.svg.node();
      sv.addEventListener("touchstart",function(e){ TP=e.touches.length===1&&TR.zx?{x:e.touches[0].clientX,y:e.touches[0].clientY,h:null}:null; },{passive:true});
      sv.addEventListener("touchmove",function(e){ if(!TP||e.touches.length!==1){ TP=null; return; } var t=e.touches[0], dx=t.clientX-TP.x, dy=t.clientY-TP.y;
        if(TP.h===null){ if(Math.abs(dx)<6&&Math.abs(dy)<6) return; TP.h=Math.abs(dx)>Math.abs(dy); }
        if(!TP.h) return; c.zm.translateBy(c.svg,dx/d3.zoomTransform(sv).k,0); TP.x=t.clientX; TP.y=t.clientY; },{passive:true});
      sv.addEventListener("touchend",function(){ TP=null; },{passive:true});
      c.zx=document.createElement("button"); c.zx.type="button"; c.zx.className="tzoomx"; c.zx.setAttribute("data-trzoomx",""); el.appendChild(c.zx);
    }
    c.tip=document.createElement("div"); c.tip.className="ttip"; c.tip.setAttribute("aria-hidden","true"); el.appendChild(c.tip);
    c.ftip=document.createElement("div"); c.ftip.className="ttip tfit-tip"; el.appendChild(c.ftip);
    /* A run under the pointer wins; otherwise, close to the fitted line, the line explains itself. */
    c.svg.on("pointermove",function(e){ if(e.pointerType!=="mouse") return; c.q=d3.pointer(e); if(!c.raf) c.raf=requestAnimationFrame(function(){ c.raf=0; if(!c.q) return; var p=nearest(c,c.q); hover(c,p,c.o); if(!p&&!c.fpin) fitTip(c,fitNear(c,c.q,10)?c.q:null); else if(p&&!c.fpin) fitTip(c,null); }); })
         .on("pointerleave",function(){ c.q=null; hover(c,null,c.o); if(!c.fpin) fitTip(c,null); })
         .on("click",function(e){ var q=d3.pointer(e), h=nearest(c,q), dl=fitDist(c,q), tol=e.pointerType==="mouse"?10:18, dp=h?Math.hypot(c.px(h)-q[0],c.y(h.y)-q[1]):1/0;
           /* A tap right on a run picks the run; a tap on the line, or nearer the line than any run, explains the line. */
           if(h&&h.fr&&(dp<=12||dl>tol||dp<dl)){ fitTip(c,null); c.hovId=null; hover(c,h,c.o); return; }
           if(h&&(dp<=12||dl>tol||dp<dl)){ fitTip(c,null); TR.sel=TR.sel===h.id?null:h.id; trSelect(); return; }
           if(dl<=tol){ var on=c.fpin&&Math.hypot(q[0]-c.fpin[0],q[1]-c.fpin[1])<24; fitTip(c,on?null:q,!on); return; }
           fitTip(c,null); if(TR.sel){ TR.sel=null; trSelect(); } });
  }
  c.yt.text(o.ytitle||""); c.xt.text(o.xtitle||"");
  var pts=o.points, xs=pts.map(function(p){return p.x;}), ys=pts.map(function(p){return p.y;});
  c.x=(o.xlog?d3.scaleLog():d3.scaleLinear()).domain(o.xdom||d3.extent(xs)).range([m.l,W-m.r]); if(!o.xlog&&!o.xdom) c.x.nice();
  c.y=(o.ylog?d3.scaleLog():d3.scaleLinear()).domain(o.ydom||d3.extent(ys)).range([H-m.b,m.t]); if(!o.ydom) c.y.nice();
  c.clip.attr("x",m.l-8).attr("y",m.t-8).attr("width",W-m.l-m.r+16).attr("height",H-m.t-m.b+16);
  if(o.zoom){ c.bx=d3.scaleLinear().domain(o.xfull).range([m.l,W-m.r]); if(!TR.zx&&c.zm&&d3.zoomTransform(c.svg.node()).k!==1) c.svg.call(c.zm.transform,d3.zoomIdentity);
    var zd=TR.zx; c.zx.hidden=!zd; if(zd) c.zx.textContent=zoomSpan(zd)+" · Reset"; el.classList.toggle("zoomed",!!zd); }
  var axx=d3.axisBottom(c.x).ticks(W<520&&(o.xticks||6)>6?Math.ceil((o.xticks||6)/2):(o.xticks||6),o.xfmt?undefined:"~s").tickFormat(o.xfmt||null).tickSize(0).tickPadding(10); if(o.xlog) axx.tickValues(d3.range(Math.round(Math.log10(c.x.domain()[0])),Math.round(Math.log10(c.x.domain()[1]))+1).map(function(e){return Math.pow(10,e);}));
  /* Zoomed in to three years or less, ticks fall on the first of a month (dates are decimal years, a month being a twelfth), as many as fit at about 64 px apart. */
  if(o.xmonths){ var d0=c.x.domain()[0], d1=c.x.domain()[1], fit=Math.max(3,Math.floor((W-m.l-m.r)/64)), st=[1,2,3,6,12].filter(function(s){ return (d1-d0)*12/s<=fit; })[0]||12, tv=[];
    for(var mk=Math.ceil(d0*12-1e-6);mk<=d1*12+1e-6;mk++) if((((mk%12)+12)%12)%st===0) tv.push(mk/12);
    axx.tickValues(tv); }
  c.ax.transition().duration(D).ease(d3.easeCubicOut).call(axx);
  var yv=o.ylog?d3.range(Math.round(Math.log10(c.y.domain()[0])),Math.round(Math.log10(c.y.domain()[1]))+1).map(function(e){return Math.pow(10,e);}):null;
  var ayx=d3.axisLeft(c.y).ticks(o.yticks||5).tickFormat(o.yfmt||null).tickSize(0).tickPadding(8), gx=d3.axisLeft(c.y).ticks(o.yticks||5).tickSize(-(W-m.l-m.r)).tickFormat("");
  if(yv){ ayx.tickValues(yv); gx.tickValues(yv); }
  hover(c,null,o);
  c.ay.transition().duration(D).ease(d3.easeCubicOut).call(ayx);
  c.grid.transition().duration(D).ease(d3.easeCubicOut).call(gx).attr("transform","translate("+m.l+",0)");
  c.ax.select(".domain").remove(); c.ay.select(".domain").remove(); c.grid.select(".domain").remove();
  /* points; runs that fall on the same spot are set a few pixels apart, so each can be hovered and opened */
  c.px=function(p){ return c.x(p.x)+(p.dx||0); };
  var dg={}; pts.forEach(function(p){ p.dx=0; var k=Math.round(c.x(p.x))+","+Math.round(c.y(p.y)); (dg[k]=dg[k]||[]).push(p); });
  Object.keys(dg).forEach(function(k){ var g=dg[k]; if(g.length>1) g.forEach(function(p,i){ p.dx=(i-(g.length-1)/2)*8; }); });
  var first=!c.drawn; c.drawn=true;
  var j=c.pts.selectAll("circle").data(pts,function(p){return p.id;});
  j.exit().transition().duration(D).ease(d3.easeCubicOut).attr("r",0).style("opacity",0).remove();
  var en=j.enter().append("circle").attr("cx",function(p){return c.px(p);}).attr("cy",H-m.b).attr("r",0).style("opacity",0);
  en.merge(j).attr("class",function(p){ return "tpt"+(p.solid?"":" hollow")+(p.id===TR.sel?" sel":"")+(TR.yr!==null&&Math.floor(p.x)!==TR.yr&&o.byYear?" dim":"")+(TR.yr!==null&&Math.floor(p.x)===TR.yr&&o.byYear?" hl":""); })
    .style("--c",function(p){return kcol(p.k);})
    .transition().duration(D).ease(d3.easeCubicOut).delay(function(p,i){ return first?120+(c.px(p)-m.l)/(W-m.l)*700:0; })
    .attr("cx",function(p){return c.px(p);}).attr("cy",function(p){return c.y(p.y);}).attr("r",function(p){return p.id===TR.sel?7.5:5;}).style("opacity",1);
  var fx=(o.extra&&o.extra.points)||[];
  var fj=c.fpts.selectAll("path").data(fx,function(p){return p.id;});
  fj.exit().remove();
  fj.enter().append("path").attr("class","tfr").attr("d",d3.symbol(d3.symbolDiamond,64)()).style("opacity",0)
    .merge(fj).attr("transform",function(p){ return "translate("+c.px(p)+","+c.y(p.y)+")"; }).transition().duration(D).style("opacity",1);
  var ff=o.extra&&o.extra.fit;
  if(ff){ var X0=c.x.domain()[0], X1=c.x.domain()[1], sg=d3.range(0,1.0001,.05).map(function(t){ var x=X0+(X1-X0)*t; return [x,ff.at(x)]; }).filter(function(d){ return d[1]>=c.y.domain()[0]&&d[1]<=c.y.domain()[1]; });
    c.ffit.attr("d",d3.line().x(function(d){return c.x(d[0]);}).y(function(d){return c.y(d[1]);})(sg)).style("opacity",1); } else c.ffit.style("opacity",0);
  c.data=pts.concat(fx);
  c.byId={}; c.hovId=null; c.hovEl=null; c.pts.selectAll("circle").filter(function(p){ return pts.indexOf(p)>=0; }).each(function(p){ c.byId[p.id]=this; }); c.fpts.selectAll("path").each(function(p){ c.byId[p.id]=this; });
  c.del=d3.Delaunay.from(pts,function(p){return c.px(p);},function(p){return c.y(p.y);});
  /* fitted line */
  var f=o.fit?o.fit(pts):null;
  if(f){
    var x0=c.x.domain()[0], x1=c.x.domain()[1], line=d3.line().x(function(d){return c.x(d[0]);}).y(function(d){return c.y(d[1]);}), seg=d3.range(0,1.0001,.05).map(function(t){ var x=o.xlog?Math.pow(10,Math.log10(x0)+(Math.log10(x1)-Math.log10(x0))*t):x0+(x1-x0)*t; return [x,f.at(x)]; }).filter(function(d){ return d[1]>=c.y.domain()[0]&&d[1]<=c.y.domain()[1]; });
    var d=line(seg);
    if(!c.fitD){ c.fit.attr("d",d); c.fitHalo.attr("d",d); var L=c.fit.node().getTotalLength(); c.fit.attr("stroke-dasharray",L+" "+L).attr("stroke-dashoffset",L).transition().delay(first?900:0).duration(1100).ease(d3.easeCubicInOut).attr("stroke-dashoffset",0).on("end",function(){ c.fit.attr("stroke-dasharray",null); }); c.fitHalo.style("opacity",0).transition().delay(first?1300:0).duration(700).style("opacity",1); }
    else { c.fit.attr("stroke-dasharray",null).transition().duration(D).ease(d3.easeCubicOut).attr("d",d); c.fitHalo.transition().duration(D).ease(d3.easeCubicOut).attr("d",d); }
    c.fitD=d; c.fit.style("opacity",1); c.fitPx=seg.map(function(s){ return [c.x(s[0]),c.y(s[1])]; }); c.fitInfo=f.tip||""; if(c.fpin) fitTip(c,null);
    if(c.note){ c.note.hidden=false; c.note.innerHTML='<i></i><span>'+esc(f.label)+'</span>'; c.note.classList.add("on"); c.note.setAttribute("role","button"); c.note.setAttribute("tabindex","0"); c.note.setAttribute("aria-label",f.label+". Show the equation"); c.note._c=c; }
  } else { c.fit.style("opacity",0); c.fitHalo.style("opacity",0); c.fitPx=null; fitTip(c,null); if(c.note){ c.note.classList.remove("on"); c.note.removeAttribute("role"); c.note.removeAttribute("tabindex"); c.note.innerHTML=""; c.note.hidden=true; } }
  c.o=o;
}
/* Distance from a point to the fitted line as drawn, in pixels. */
function fitDist(c,q){ var P=c.fitPx, best=1/0; if(!P||P.length<2) return best; for(var i=1;i<P.length;i++){ var a=P[i-1], b=P[i], dx=b[0]-a[0], dy=b[1]-a[1], L=dx*dx+dy*dy, t=L?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L)):0; best=Math.min(best,Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy)); } return best; }
function fitNear(c,q,tol){ return fitDist(c,q)<=tol; }
/* The fitted line's equation and R squared, beside the pointer or the tap; pinned by a tap until the next one. */
function fitTip(c,q,pin){
  var t=c.ftip; if(!t) return;
  if(!q||!c.fitInfo){ t.classList.remove("on"); c.fpin=null; c.fit.classed("hot",false); return; }
  t.innerHTML=c.fitInfo; c.fpin=pin?q:null; c.fit.classed("hot",true);
  var w=t.offsetWidth, h=t.offsetHeight, x=q[0]+14, y=q[1]-h-14;
  if(x+w>c.W-2) x=q[0]-w-14; if(x<2) x=2; if(y<2) y=q[1]+14; if(y+h>c.H-2) y=c.H-h-2;
  t.style.transform="translate("+Math.round(x)+"px,"+Math.round(y)+"px)"; t.classList.add("on");
}
function nearest(c,q){ if(!c.del||!c.data.length) return null; var i=c.del.find(q[0],q[1]), p=c.data[i]; if(!p) return null; var px=c.px(p), py=c.y(p.y), xr=c.x.range(), yr=c.y.range(); /* a point zoomed out of the plot cannot be picked */ if(px<Math.min(xr[0],xr[1])-2||px>Math.max(xr[0],xr[1])+2||py<Math.min(yr[0],yr[1])-2||py>Math.max(yr[0],yr[1])+2) return null; return Math.hypot(px-q[0],py-q[1])<30?p:null; }
function hover(c,p,o){
  var id=p?p.id:null; if(c.hovId===id) return; c.hovId=id;
  if(c.hovEl) c.hovEl.classList.remove("hov"); c.hovEl=null;
  if(!p){ c.tip.classList.remove("on"); c.cross.style("opacity",0); return; }
  var el=c.byId&&c.byId[id]; if(el){ el.classList.add("hov"); el.parentNode.appendChild(el); c.hovEl=el; }
  var px=c.px(p), py=c.y(p.y), tip=c.tip, was=tip.classList.contains("on");
  c.cross.attr("x1",px).attr("x2",px).style("opacity",1);
  tip.innerHTML='<b>'+esc(p.name)+'</b><span>'+esc(o.tipVal(p))+'</span>';
  /* The label takes the nearby corner that stays inside the chart and covers the fewest other runs. */
  var w=tip.offsetWidth, h=tip.offsetHeight, g=12, best=null, bs=1e9;
  [[px+g,py-h-g],[px-w-g,py-h-g],[px+g,py+g],[px-w-g,py+g],[px-w/2,py-h-g-6],[px-w/2,py+g+6]].forEach(function(q,i){
    var x0=q[0], y0=q[1], s=i*.4;
    s+=Math.max(0,-x0)*40+Math.max(0,x0+w-c.W)*40+Math.max(0,-y0)*40+Math.max(0,y0+h-c.H)*40;
    c.data.forEach(function(d){ if(d.id===id) return; var dx=c.px(d), dy=c.y(d.y); if(dx>x0-7&&dx<x0+w+7&&dy>y0-7&&dy<y0+h+7) s+=10; });
    if(s<bs){ bs=s; best=q; } });
  var bx=Math.max(2,Math.min(best[0],c.W-w-2)), by=Math.max(2,Math.min(best[1],c.H-h-2));
  if(!was){ tip.style.transition="opacity .12s ease"; tip.style.transform="translate("+bx+"px,"+by+"px)"; tip.getBoundingClientRect(); tip.style.transition=""; }
  else tip.style.transform="translate("+bx+"px,"+by+"px)";
  tip.classList.add("on");
}
/* Year ticks, or months once zoomed in close. */
var MSHORT=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
/* What the zoomed axis shows, as the axis does: years for a long span, months within three years. */
function zoomSpan(d){ var a=d[0], b=d[1]-1e-4;
  if(b-a>=3){ var ya=Math.round(a), yb=Math.round(b); return ya===yb?String(ya):ya+" to "+yb; }
  var mo=function(v){ var y=Math.floor(v); return {m:MSHORT[Math.min(11,Math.floor((v-y)*12+1e-6))],y:y}; }, x=mo(a), z=mo(b);
  return x.y===z.y?(x.m===z.m?x.m+" "+x.y:x.m+" to "+z.m+" "+z.y):x.m+" "+x.y+" to "+z.m+" "+z.y; }
function yearFmt(span){ return function(v){ var y=Math.floor(v+1e-6), f=v-y; if(Math.abs(f)<1e-3||Math.abs(f-1)<1e-3) return String(Math.round(v)); return span<=3?MSHORT[Math.min(11,Math.round(f*12))]+(span<=1.5?" "+y:""):""; }; }
function fitLog(ps){ var f=ols(ps.map(function(p){return [p.x,Math.log10(p.y)];})); if(!f) return null; f.at=function(x){ return Math.pow(10,f.a+f.b*x); }; f.months=f.b>0?12*Math.log10(2)/f.b:0; return f; }
function dbl(f){ return f.months<18?Math.round(f.months)+" months":(f.months/12).toFixed(1)+" years"; }
/* The key under a chart's title: the coordination colours the chart shows, then how evidence is drawn in it. */
function trKey(id,ks,o){ var el=$(id); if(!el) return; o=o||{};
  var h=[0,1,2,3].filter(function(k){ return ks.indexOf(k)>=0; }).map(function(k){ return '<span><i class="kd'+(o.bar?' bar':'')+'" style="--c:'+kcol(k)+'"></i>'+KLAB[k]+'</span>'; }).join("");
  h+=(o.dem?'<span class="q"><i class="kd" style="--c:var(--ink3)"></i>Demonstrated</span>':'')+(o.ind?'<span class="q"><i class="kd hol"></i>Indicative</span>':'')+(o.fr?'<span class="q"><i class="kd dia" style="--c:var(--ink3)"></i>Frontier model</span>':'')+(o.floor?'<span class="q"><svg class="kfl" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 6.5 5 3.5 8 6.5"/></svg>Stated as a minimum</span>':'');
  if(el._h!==h){ el._h=h; el.innerHTML=h; } el.hidden=!h; }
function trKs(ps){ var o=[]; ps.forEach(function(p){ var k=p.k<0?3:p.k; if(o.indexOf(k)<0) o.push(k); }); return o; }
function trKeyPts(id,pts,fr){ trKey(id,trKs(pts),{dem:pts.some(function(p){return p.solid;}),ind:pts.some(function(p){return !p.solid;}),fr:fr,floor:pts.some(function(p){return p.floor;})}); }
function trSizeChart(list,instant){
  var pts=list.filter(function(r){return r.params&&r.date;}).map(function(r){ return {id:r.id,x:decYear(r),y:r.params,k:r.k,solid:r.ev==="real",name:r.name}; });
  var fr=TR.front?(S.frontier||[]).map(function(m){ return {id:"fr:"+m.id,fr:true,x:decYear(m),y:m.params,name:m.name,org:m.org,k:3}; }).filter(function(p){return p.x&&p.y;}):[];
  $("tSizeN").textContent=pts.length?plural(pts.length,"run"):"";
  trKeyPts("tSizeKey",pts.length>=2?pts:[],fr.length>0&&pts.length>=2);
  var fb=$("trFront"); if(fb){ fb.hidden=!(S.frontier&&S.frontier.length); fb.setAttribute("aria-pressed",String(TR.front)); }
  if(pts.length<2){ $("tSize").innerHTML='<p class="empty">Too few runs state a model size.</p>'; $("tSize")._c=null; trNoFit("tSize"); return; }
  var all=pts.concat(fr), x0=Math.floor(d3.min(all,function(p){return p.x;})), x1=Math.ceil(d3.max(all,function(p){return p.x;})+.001);
  var xd=TR.zx||[x0,x1], span=xd[1]-xd[0], log=TR.scale.size==="log", ymax=d3.max(all,function(p){return p.y;});
  var vis=TR.zx?all.filter(function(p){ return p.x>=xd[0]&&p.x<=xd[1]; }):all; if(!vis.length) vis=all;
  var ydom=log?[Math.pow(10,Math.floor(Math.log10(d3.min(all,function(p){return p.y;})))),Math.pow(10,Math.ceil(Math.log10(ymax)))]:[0,d3.max(vis,function(p){return p.y;})*1.08];
  var ff=fr.length>=4?fitLog(fr):null;
  scatterChart($("tSize"),{label:"Model size of each run by date",ytitle:"Parameters"+(log?", log scale":""),points:pts,byYear:true,instant:instant,zoom:true,xfull:[x0,x1],onZoom:function(){ trSizeChart(trList(),true); },
    xdom:xd,xticks:span<=3?Math.max(4,Math.round(span*4)):Math.min(10,Math.ceil(span)),xmonths:span<=3,xfmt:yearFmt(span),ylog:log,ydom:ydom,
    yfmt:log?function(v){ var l=Math.log10(v); return Math.abs(l-Math.round(l))<1e-6?fmtParams(v):""; }:function(v){ return v?fmtParams(v):"0"; },left:48,
    extra:{points:fr,fit:ff},
    tipVal:function(p){ return p.fr?fmtParams(p.y)+" parameters · "+p.org+" · frontier":fmtParams(p.y)+" parameters · "+fmtDate(trRun(p.id)); },
    fit:function(ps){ var f=fitLog(ps.filter(function(p){return p.solid&&!p.fr;})); if(!f) return null;
      var t0=Math.floor(d3.max(ps,function(p){return p.solid?p.x:-1/0;})), A=Math.pow(10,f.a+f.b*t0), g=Math.pow(10,f.b), label=f.b>0?"Size doubles every "+dbl(f):"No growth in size", tip='';
      if(ff){ var tn=d3.max(fr,function(p){return p.x;}), gap=ff.at(tn)/f.at(tn), rel=ff.b>0?(f.b-ff.b)/ff.b:1, m1=function(g){ return g.months<18?g.months.toFixed(1)+" months":(g.months/12).toFixed(1)+" years"; };
        label=(f.b>0?"Pooled runs double every "+m1(f):"Pooled runs show no growth")+"; frontier "+(ff.b>0?"every "+m1(ff):"shows no growth")+(gap>1?"; frontier about "+(+gap.toPrecision(2)).toLocaleString("en-GB")+" times larger, gap "+(rel>.1?"narrowing":rel<-.1?"widening":"roughly steady"):"");
        tip='<small>Frontier: '+ff.n+' models with stated sizes, '+r2(ff)+'</small>'; }
      return {at:f.at,label:label,
        tip:'<b>Trend of demonstrated runs</b><span class="n">y = '+cf(A)+' × '+cf(g)+'<sup>t − '+t0+'</sup></span><span class="n">'+r2(f)+' on the log scale</span><small>y in billions of parameters, t in years</small>'+tip}; }});
}
/* Efficiency against distance: the points as the sources state them, a caret over each one given as a minimum ("over 96%"), and a plain reading of what they show.
   It draws no trend line: the figures are self-reported, mostly stated as minimums, and measure different things. */
function trEffChart(list){
  var pts=list.filter(function(r){return r.dist&&r.eff;}).map(function(r){ return {id:r.id,x:r.dist,y:r.eff,k:r.k,solid:r.ev==="real",name:r.name,floor:!!r.effFloor,self:!!r.self}; });
  $("tEffN").textContent=pts.length?plural(pts.length,"run"):"";
  trKeyPts("tEffKey",pts.length>=2?pts:[]);
  var say=$("tEffSay");
  if(pts.length<2){ $("tEff").innerHTML='<p class="empty">Too few runs state both a distance and an efficiency.</p>'; $("tEff")._c=null; trNoFit("tEff"); if(say){ say.hidden=true; say.textContent=""; } return; }
  var log=TR.scale.eff==="log", lo=Math.pow(10,Math.floor(Math.log10(d3.min(pts,function(p){return p.x;})))), hi=Math.pow(10,Math.ceil(Math.log10(d3.max(pts,function(p){return p.x;}))));
  var ymin=Math.max(0,Math.floor((d3.min(pts,function(p){return p.y;})-2)/5)*5);
  scatterChart($("tEff"),{label:"Efficiency each source states, by link distance",ytitle:"Efficiency against the same run at one site",xtitle:($("tEff").clientWidth<440?"Link distance, km":"Link distance as each source gives it, km")+(log?", log scale":""),points:pts,xlog:log,right:34,xdom:log?[lo,hi]:[0,d3.max(pts,function(p){return p.x;})*1.08],xticks:5,
    xfmt:log?function(v){ var l=Math.log10(v); return Math.abs(l-Math.round(l))<1e-6?fmtN(v)+(v===hi?" km":""):""; }:function(v){ return fmtN(v); },ydom:[ymin,100],yfmt:function(v){return v+"%";},left:44,
    tipVal:function(p){ return fmtN(Math.round(p.x))+" km · "+(p.floor?"over ":"")+sig4(p.y)+"%"; }});
  var c=$("tEff")._c;
  if(c){ if(!c.flr) c.flr=c.svg.append("g").attr("class","tflr");
    var fj=c.flr.selectAll("path").data(pts.filter(function(p){return p.floor;}),function(p){return p.id;});
    fj.exit().remove();
    fj.enter().append("path").attr("d","M-4,-8.5L0,-12.5L4,-8.5").style("opacity",0).attr("transform",function(p){ return "translate("+c.px(p)+","+c.y(p.y)+")"; }).transition("in").delay(900).duration(300).style("opacity",1);
    c.flr.selectAll("path").style("--c",function(p){return kcol(p.k);}).transition("mv").duration(750).ease(d3.easeCubicOut).attr("transform",function(p){ return "translate("+c.px(p)+","+c.y(p.y)+")"; }); }
  if(say){ var yl=d3.min(pts,function(p){return p.y;}), yh=d3.max(pts,function(p){return p.y;}), top=pts.filter(function(p){return p.y===yh;}).some(function(p){return p.floor;}), ns=pts.filter(function(p){return p.self;}).length;
    say.textContent=pts.length+" runs between "+fmtN(Math.round(d3.min(pts,function(p){return p.x;})))+" and "+fmtN(Math.round(d3.max(pts,function(p){return p.x;})))+" km state "+(yh-yl<=3?"an efficiency of at least "+sig4(yl)+"%":"efficiencies from "+sig4(yl)+"% to "+(top?"over ":"")+sig4(yh)+"%")+" against one site"+(ns===pts.length?", all self-reported.":ns?", "+ns+" of them self-reported.":".");
    say.hidden=false; }
}
/* How much model each Gbps of link carries: analysis drawn from the record, marked as derived. */
function trBwChart(list){
  var pts=list.filter(function(r){return r.params&&r.link&&r.date;}).map(function(r){ return {id:r.id,x:decYear(r),y:r.params/r.link,k:r.k,solid:r.ev==="real",name:r.name,p:r.params,l:r.link}; });
  $("tBwN").textContent=pts.length?plural(pts.length,"run"):"";
  trKeyPts("tBwKey",pts.length>=2?pts:[]);
  if(pts.length<2){ $("tBw").innerHTML='<p class="empty">Too few runs state both a model size and a link bandwidth.</p>'; $("tBw")._c=null; trNoFit("tBw"); return; }
  var log=TR.scale.bw==="log", x0=Math.floor(d3.min(pts,function(p){return p.x;})), x1=Math.ceil(d3.max(pts,function(p){return p.x;})+.001);
  var ydom=log?[Math.pow(10,Math.floor(Math.log10(d3.min(pts,function(p){return p.y;})))),Math.pow(10,Math.ceil(Math.log10(d3.max(pts,function(p){return p.y;}))))]:[0,d3.max(pts,function(p){return p.y;})*1.08];
  scatterChart($("tBw"),{label:"Model size per Gbps of link, by date",ytitle:"Parameters per Gbps of link"+(log?", log scale":""),points:pts,xdom:[x0,x1],xticks:Math.min(10,x1-x0),xfmt:yearFmt(x1-x0),ylog:log,ydom:ydom,
    yfmt:log?function(v){ var l=Math.log10(v); return Math.abs(l-Math.round(l))<1e-6?fmtParams(v):""; }:function(v){ return v?fmtParams(v):"0"; },left:48,
    tipVal:function(p){ return fmtParams(p.p)+" over "+fmtLink(p.l)+" · "+fmtParams3(p.y)+" per Gbps"; },
    fit:function(ps){ var f=fitLog(ps.filter(function(p){return p.solid;})); if(!f) return null;
      var t0=Math.floor(d3.max(ps,function(p){return p.solid?p.x:-1/0;})), A=Math.pow(10,f.a+f.b*t0), g=Math.pow(10,f.b);
      return {at:f.at,label:(f.b>0?"Model size per Gbps doubles every "+dbl(f):"No rise in model size per Gbps")+(f.r2<.3?", a weak fit":""),
        tip:'<b>Trend of demonstrated runs</b><span class="n">y = '+cf(A)+' × '+cf(g)+'<sup>t − '+t0+'</sup></span><span class="n">'+r2(f)+' on the log scale</span><small>y in billions of parameters per Gbps, t in years; parameters divided by the link the source gives</small>'}; }});
  var note=$("tBwFit"); if(note&&note.classList.contains("on")&&!note.querySelector(".est")) note.insertAdjacentHTML("beforeend",' '+estLink("per-gbps").replace("est.","derived").replace("Estimated. How this is estimated","Derived. How this is derived"));
}
/* Runs per year, stacked by coordination; a year under the pointer lights up its runs in the charts above. */
function trYears(list){
  var el=$("tYears"), ys=list.map(function(r){return r.date?+r.date.slice(0,4):null;}).filter(function(y){return y;});
  trKey("tYearsKey",ys.length?trKs(list.filter(function(r){return r.date;})):[],{bar:true});
  if(!ys.length){ el.innerHTML=""; return; }
  var yr=d3.range(d3.min(ys),d3.max(ys)+1), rows=yr.map(function(y){ var o={y:y}; [0,1,2,3].forEach(function(k){ o[k]=list.filter(function(r){return r.date&&+r.date.slice(0,4)===y&&(r.k<0?3:r.k)===k;}).length; }); return o; });
  var W=Math.max(260,el.clientWidth), H=180, m={l:28,r:8,t:10,b:26};
  if(!el._c||el._c.W!==W){ el.innerHTML=""; var c=el._c={W:W}; c.svg=d3.select(el).append("svg").attr("viewBox","0 0 "+W+" "+H).attr("width",W).attr("height",H); c.g=c.svg.append("g"); c.ax=c.svg.append("g").attr("class","tax").attr("transform","translate(0,"+(H-m.b)+")"); c.ay=c.svg.append("g").attr("class","tax").attr("transform","translate("+m.l+",0)"); c.tip=d3.select(el).append("div").attr("class","ttip"); }
  var c=el._c, x=d3.scaleBand().domain(yr).range([m.l,W-m.r]).padding(.22), st=d3.stack().keys([0,1,2,3])(rows), y=d3.scaleLinear().domain([0,d3.max(rows,function(r){return r[0]+r[1]+r[2]+r[3];})||1]).nice().range([H-m.b,m.t]);
  c.ax.transition().duration(750).ease(d3.easeCubicOut).call(d3.axisBottom(x).tickSize(0).tickPadding(8).tickFormat(function(v){ return x.bandwidth()<30?"’"+String(v).slice(2):String(v); })); c.ax.select(".domain").remove();
  var Z=c.g.selectAll("rect.tzero").data(rows.filter(function(r){ return !(r[0]+r[1]+r[2]+r[3]); }),function(d){return d.y;});
  Z.exit().remove(); Z.enter().append("rect").attr("class","tzero").attr("rx",1).merge(Z).attr("x",function(d){return x(d.y);}).attr("width",x.bandwidth()).attr("y",H-m.b-2).attr("height",2);
  c.ay.transition().duration(750).ease(d3.easeCubicOut).call(d3.axisLeft(y).ticks(4).tickSize(0).tickPadding(6)); c.ay.select(".domain").remove();
  var L=c.g.selectAll("g.layer").data(st,function(d){return d.key;}); L=L.enter().append("g").attr("class","layer").merge(L).style("--c",function(d){return kcol(d.key);});
  var R=L.selectAll("rect").data(function(d){return d.map(function(v){ return {y:v.data.y,v0:v[0],v1:v[1]}; });},function(d){return d.y;});
  R.exit().transition().duration(750).ease(d3.easeCubicOut).attr("height",0).attr("y",H-m.b).remove();
  R.enter().append("rect").attr("x",function(d){return x(d.y);}).attr("width",x.bandwidth()).attr("y",H-m.b).attr("height",0).attr("rx",2)
   .merge(R).attr("class",function(d){ return "tbar"+(TR.yr!==null&&d.y!==TR.yr?" dim":""); })
   .transition().duration(750).ease(d3.easeCubicOut).delay(function(d,i){ return c.done?0:200+i*40; }).attr("x",function(d){return x(d.y);}).attr("width",x.bandwidth()).attr("y",function(d){return y(d.v1);}).attr("height",function(d){return Math.max(0,y(d.v0)-y(d.v1));});
  c.done=true;
  c.svg.on("pointermove",function(e){ var q=d3.pointer(e), hit=yr.filter(function(v){ return q[0]>=x(v)-x.step()*x.paddingInner()/2&&q[0]<=x(v)+x.bandwidth()+x.step()*x.paddingInner()/2; })[0]; if(e.pointerType!=="mouse") return; trYear(hit===undefined?null:hit,c,rows,x); })
       .on("pointerleave",function(){ trYear(null,c,rows,x); })
       .on("click",function(e){ var q=d3.pointer(e), hit=yr.filter(function(v){ return q[0]>=x(v)-4&&q[0]<=x(v)+x.bandwidth()+4; })[0]; trYear(hit===undefined||(TR.yrStick&&hit===TR.yr)?null:hit,c,rows,x,true); });
}
function trYear(v,c,rows,x,stick){
  if(!stick&&TR.yrStick) return; if(stick) TR.yrStick=v!==null;
  if(TR.yr===v) return; TR.yr=v;
  c.g.selectAll("rect").classed("dim",function(d){ return v!==null&&d.y!==v; });
  ["tSize"].forEach(function(id){ var ch=$(id)._c; if(ch) ch.pts.selectAll("circle").classed("dim",function(p){ return v!==null&&Math.floor(p.x)!==v; }).classed("hl",function(p){ return v!==null&&Math.floor(p.x)===v; }); });
  if(v===null){ c.tip.classed("on",false); return; }
  var r=rows.filter(function(o){return o.y===v;})[0], n=r[0]+r[1]+r[2]+r[3];
  c.tip.html('<b>'+v+'</b><span>'+plural(n,"run")+'</span>').classed("on",true); var tw=c.tip.node().offsetWidth; c.tip.style("transform","translate("+Math.max(4,Math.min(x(v)+x.bandwidth()/2-tw/2,c.W-tw-4))+"px,-6px)");
}
/* Leaderboards: bars grow to their share of the leader. */
function trBoards(){
  var real=trList().filter(function(r){return r.k!==3;});
  real.forEach(function(r){ r.h100=h100eq(r); });
  var defs=[{t:"Largest Models",u:"Parameters",f:"params",v:fmtParams,s:""},{t:"Longest Links",u:"Link distance in km",f:"dist",v:function(v){return fmtN(Math.round(v));},s:"km"},{t:"Most Owners",u:"Organisations or people contributing",f:"owners",v:fmtN,s:""},{t:"Most Nodes",u:"Machines or devices taking part",f:"nodes",v:fmtN,s:""},TR.h100?{t:"Most Accelerators",u:"H100-equivalents",est:"h100",f:"h100",v:function(v){ return fmtN(Math.round(v)); },s:"H100-eq.",acc:1,sub:function(r){ return fmtN(r.gpus)+" "+r.chips; }}:{t:"Most Accelerators",u:"Number of chips",f:"gpus",v:fmtN,s:"chips",acc:1,sub:function(r){ return r.chips?r.chips.charAt(0).toUpperCase()+r.chips.slice(1):"Chip type not stated"; }}];
  trKey("recKey",trKs(real.filter(function(r){ return r.params||r.dist||r.owners||r.nodes||r.gpus; })),{bar:true});
  var el=$("recs"), h="";
  defs.forEach(function(d){
    var key=d.acc?"acc":d.f; TR.bd=TR.bd||{}; var n=TR.bn[key]||5, all=real.filter(function(r){return r[d.f];}).sort(function(a,b){return b[d.f]-a[d.f];}), top=all.slice(0,n); TR.bd[key]={d:d,all:all,max:all.length?all[0][d.f]:1}; if(!top.length&&!d.acc) return;
    var max=top.length?top[0][d.f]:1;
    h+='<section class="board"><header><h3>'+d.t+'</h3><p>'+gloss(d.u)+(d.est?' '+estLink(d.est):'')+'</p>'+(d.acc?'<span class="segc bsw" role="group" aria-label="Count"><button type="button" data-trh100="0" aria-pressed="'+!TR.h100+'">Chips</button><button type="button" data-trh100="1" aria-pressed="'+TR.h100+'">H100-eq.</button></span>':'')+'</header><ol>'+top.map(function(r,i){ return bRow(d,r,i,max); }).join("")+'</ol>'+bFoot(key,n,all.length)+""+'</section>';
  });
  var keep=TR.bkeep, sl=el.scrollLeft; TR.bkeep=false;
  el.innerHTML=h||'<p class="empty">These filters leave no records.</p>'; if(keep) el.scrollLeft=sl;
  if(!keep){ el.classList.remove("grown"); requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add("grown"); }); }); }
  bWatch();
  if(TR.bopen){ var bo=TR.bopen, sec=[].filter.call(el.querySelectorAll(".board"),function(b){ return b.querySelector("h3").textContent===bo.t; })[0], rb=sec&&sec.querySelector('.brow[data-trun="'+bo.id+'"]'); if(rb) boardPeek(rb); else TR.bopen=null; }
}
/* Under each board: Show more adds five rows, Top 5 folds it back. */
function bFoot(key,n,len){ return (len>n||n>5)?'<div class="bfoot">'+(len>n?'<button type="button" class="btop" data-bmore="'+key+'" aria-label="Show more" title="Show more"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg></button>':'')+(n>5?'<button type="button" class="btop" data-btop="'+key+'" aria-label="Show the top 5 only" title="Show the top 5 only"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 5-5 5 5"/></svg></button>':'')+'</div>':''; }
/* A chart left without points also drops its trend statement, so the card never states a trend it no longer draws. */
function trNoFit(id){ var n=$(id+"Fit"); if(n){ n.classList.remove("on"); n.innerHTML=""; n._c=null; n.hidden=true; } var sw=n&&n.parentNode.querySelector(".tctl"); if(sw) sw.hidden=true; var t=$(id+"Tip")||null; if(t) t.classList.remove("on"); }
function bRow(d,r,i,max){ return '<li><button type="button" class="brow" data-trun="'+esc(r.id)+'" style="--c:'+kcol(r.k)+';--w:'+Math.max(.015,r[d.f]/max).toFixed(3)+'"><span class="brk n">'+(i+1)+'</span><span class="bname"><b>'+esc(r.name)+'</b><small><span>'+esc(d.sub?d.sub(r):r.org)+'</span>'+(demo(r)?"":'<em>Indicative</em>')+'</small></span><span class="bval n">'+d.v(r[d.f])+(d.s?'<small>'+d.s+'</small>':'')+'</span><i></i></button></li>'; }
/* Five more rows go on the end of the board, leaving the rows already there in place. */
function bGrow(key,btn){
  var B=TR.bd&&TR.bd[key]; if(!B) return; var sec=btn.closest(".board"), n=TR.bn[key]||5, m=Math.min(B.all.length,n+5), ol=sec.querySelector("ol"), h="";
  for(var i=n;i<m;i++) h+=bRow(B.d,B.all[i],i,B.max);
  ol.insertAdjacentHTML("beforeend",h); TR.bn[key]=m;
  var f=sec.querySelector(".bfoot"); f.outerHTML=bFoot(key,m,B.all.length);
}
function bWatch(){}
/* After a control redraws itself, keyboard focus goes to its successor rather than to the page. */
function trRefocus(a,b){ var el=document.querySelector("#v-trends "+a)||(b&&document.querySelector(b.charAt(0)==="#"?b:"#v-trends "+b)); if(el) el.focus({preventScroll:true}); }
/* A board folded back to its top five stays in view: its header comes back under the pinned bar if it went above it. */
function trKeepInView(sec){ var sc=$("v-trends"), w=$("trSwW"); if(!sec||!sc) return; var pin=w?w.getBoundingClientRect().bottom:sc.getBoundingClientRect().top, top=sec.getBoundingClientRect().top; if(top<pin+8) sc.scrollTop-=pin+8-top; }
function trZoomReset(){ TR.zx=null; var c=$("tSize")._c; if(c&&c.zm) c.svg.call(c.zm.transform,d3.zoomIdentity); trSizeChart(trList()); }
/* The pinned run: a card under each chart that holds it, with the way to the map and to the full record. */
/* One card for a run wherever Trends opens it (a tile, a chart point): kind, title, who and when with its evidence,
   the facts, and the ways on (30 November 2026, so the three cards no longer differ). */
function runCard(r,close){
  return '<div class="tcard" style="--c:'+kcol(r.k)+'"><div class="tcard-h"><i class="kd" style="--c:'+kcol(r.k)+'"></i><span>'+(r.k>=0?KLAB[r.k]:"")+'</span><button type="button" class="tx" '+close+' aria-label="Close">'+'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>'+'</button></div><b class="tcard-t">'+esc(r.name)+'</b><span class="tcard-m">'+esc(r.org)+' · '+fmtDate(r)+' · '+esc(evLabel(r))+(r.x?' · '+XLAB[r.x]:"")+'</span>'+(peekFacts(r).length?'<span class="tcard-f n">'+peekFacts(r).join(" · ")+'</span>':'')+peekActs(r)+'</div>';
}
function trCard(r){ return runCard(r,"data-trclose"); }
function trSelect(){
  ["tSize","tEff","tBw"].forEach(function(id){ var c=$(id)._c, pk=$(id+"Pick"); if(c){ c.pts.selectAll("circle").classed("sel",function(p){return p.id===TR.sel;}).transition("sel").duration(250).attr("r",function(p){return p.id===TR.sel?7.5:5;}); }
    var inChart=c&&c.data.some(function(p){return p.id===TR.sel;}), r=TR.sel&&inChart?trRun(TR.sel):null;
    pk.innerHTML=r?trCard(r):""; pk.classList.toggle("on",!!r); });
}
/* What a run is, in one glance, with the way to the map and to the full record. */
/* The facts as HTML: each unit that has a definition opens it. */
function peekFacts(r){ var f=[]; if(r.params) f.push(factTerm(fmtParams(r.params),"parameters","parameters","parameter")); if(r.gpus) f.push(factTerm(fmtN(r.gpus),"accelerator","accelerators","accelerator")); if(r.dist) f.push('<span class="nw">'+esc(fmtN(Math.round(r.dist))+" km")+'</span>'); if(r.eff) f.push(factTerm(effVal(r),"efficiency","efficiency","efficiency")); if(r.owners) f.push(factTerm(fmtN(r.owners),"owner","owners","owner")); if(r.nodes) f.push(factTerm(fmtN(r.nodes),"node","nodes","node")); if(powerW(r)) f.push('<span class="nw">'+esc(fmtPower(powerW(r)))+' '+estLink("power")+'</span>'); return f; }
function peekActs(r){ return '<div class="tcard-a">'+(r.placed&&r.placed.length?'<button type="button" class="btn primary" data-trmap="'+esc(r.id)+'">Show on the map</button>':'')+'<button type="button" class="btn quiet" data-run="'+esc(r.id)+'">Show in Knowledge</button></div>'; } /* named for where it goes, as Show on the map is; Full record is the map's fold in place */
/* A leaderboard row opens in place; a second tap, or another row, closes it. */
function boardPeek(btn){
  var li=btn.closest("li"), open=li.querySelector(".bpeek"), r=trRun(btn.getAttribute("data-trun"));
  Array.prototype.forEach.call(btn.closest(".board").querySelectorAll(".bpeek"),function(p){ p.previousElementSibling&&p.previousElementSibling.setAttribute("aria-expanded","false"); p.remove(); });
  if(open||!r){ TR.bopen=null; return; }
  TR.bopen={id:r.id,t:btn.closest(".board").querySelector("h3").textContent}; /* reopened after the boards redraw, as after Back */
  btn.setAttribute("aria-expanded","true");
  btn.insertAdjacentHTML("afterend",'<div class="bpeek"><span class="tcard-m">'+esc(r.org)+' · '+esc(fmtDate(r))+' · '+esc(evLabel(r))+(r.x?' · '+XLAB[r.x]:"")+'</span>'+(peekFacts(r).length?'<span class="tcard-f n">'+peekFacts(r).join(" · ")+'</span>':'')+peekActs(r)+'</div>');
}
/* A headline tile opens its run just under the tiles. */
function tilePeek(id){
  var el=$("trTilePick"), r=id?trRun(id):null, same=el.getAttribute("data-id")===id;
  Array.prototype.forEach.call(document.querySelectorAll("#trTiles .tile"),function(t){ t.setAttribute("aria-expanded",String(!!r&&!same&&t.getAttribute("data-trun")===id)); });
  if(!r||same){ el.innerHTML=""; el.classList.remove("on"); el.removeAttribute("data-id"); return; }
  el.setAttribute("data-id",id);
  el.innerHTML=runCard(r,"data-trtclose");
  el.classList.add("on");
}
/* The Epoch tile opens the figure, its note and its source, under the tiles. */
/* Every tile opens a card in place (30 November 2026): the record's count gives its split by evidence and leads on to the runs. */
function goPeek(btn){
  var el=$("trTilePick"), same=el.getAttribute("data-id")==="record", l=trList(), d=l.filter(function(r){ return r.ev==="real"; }).length;
  Array.prototype.forEach.call(document.querySelectorAll("#trTiles .tile"),function(t){ t.setAttribute("aria-expanded",String(!same&&t.hasAttribute("data-trgo"))); });
  if(same){ el.innerHTML=""; el.classList.remove("on"); el.removeAttribute("data-id"); return; }
  el.setAttribute("data-id","record");
  el.innerHTML='<div class="tcard" style="--c:var(--ink3)"><div class="tcard-h"><span>The record</span><button type="button" class="tx" data-trtclose aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg></button></div><b class="tcard-t">'+plural(l.length,"run")+(trFiltered()?" in this selection":" on record")+'</b><span class="tcard-m">'+fmtN(d)+' demonstrated · '+fmtN(l.length-d)+' indicative</span><div class="tcard-a"><button type="button" class="btn quiet" data-trkb="'+btn.getAttribute("data-trgo")+'">Show in Knowledge</button></div></div>';
  el.classList.add("on");
}
function figPeek(id){
  var el=$("trTilePick"), f=(S.figs||[]).filter(function(x){return x.id===id;})[0], same=el.getAttribute("data-id")===id;
  Array.prototype.forEach.call(document.querySelectorAll("#trTiles .tile"),function(t){ t.setAttribute("aria-expanded",String(!!f&&!same&&(t.getAttribute("data-trfig")===id))); });
  if(!f||same){ el.innerHTML=""; el.classList.remove("on"); el.removeAttribute("data-id"); return; }
  el.setAttribute("data-id",id);
  el.innerHTML='<div class="tcard" style="--c:var(--ink3)"><div class="tcard-h"><span>Epoch AI estimate</span><button type="button" class="tx" data-trtclose aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg></button></div><b class="tcard-t">'+esc(f.subject)+'</b>'+(f.note?'<span class="tcard-m">'+esc(f.note)+'</span>':'')+sourcesHtml(f)+'<div class="tcard-a"><a class="btn quiet" href="#knowledge/methods/epoch">How this is estimated</a></div></div>';
  el.classList.add("on");
}
function renderCharts(){ if(S.view!=="trends"||!S.runs.length||!window.d3) return; var l=trList(); trSizeChart(l); trEffChart(l); trBwChart(l); trYears(l); trSelect(); }
function renderTrends(){
  var has=S.runs.length>0, body=$("trBody"), wait=$("trWait");
  body.hidden=!has; wait.hidden=has;
  if(!has){ wait.innerHTML=S.dead?'<p class="empty">The tracker\'s data cannot be reached from this view.</p>':S.trLoaded?'<p class="empty">The baseline of training runs is not on file yet.</p>':'<div class="sk" style="margin-top:22px;height:250px"></div><div class="sk"></div>'; return; }
  Array.prototype.forEach.call(document.querySelectorAll("[data-trev]"),function(b){ b.setAttribute("aria-pressed",String((b.getAttribute("data-trev")==="real")===S.trReal)); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-trx]"),function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-trx")===(S.trExt||""))); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-trr]"),function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-trr")===S.trRange)); });
  var tk=document.activeElement&&document.activeElement.getAttribute&&document.activeElement.getAttribute("data-trk");
  $("trKinds").innerHTML=KLAB.slice(0,3).map(function(n,k){ return '<button type="button" class="mkind" data-trk="'+k+'" aria-pressed="'+(TR.kind===k)+'"><i class="kd k'+k+'"></i>'+n+'</button>'; }).join("");
  if(tk!==null&&tk!==undefined){ var tkb=document.querySelector('[data-trk="'+tk+'"]'); if(tkb) tkb.focus({preventScroll:true}); } /* a chip pressed from the keyboard keeps focus */
  /* The page is drawn over three frames, the top first, so opening the tab never holds a frame for long; every animation still plays. */
  /* A year picked in Runs per Year is let go when the filters change, as the year may no longer be in the chart. */
  var fsig=S.trReal+"|"+TR.kind; if(TR.fsig!==undefined&&TR.fsig!==fsig){ TR.yr=null; TR.yrStick=false; var yc=$("tYears")&&$("tYears")._c; if(yc&&yc.tip) yc.tip.classed("on",false); } TR.fsig=fsig; /* the year's tooltip goes with its highlight */
  var tok=TR.tok=(TR.tok||0)+1;
  trTiles();
  requestAnimationFrame(function(){ if(TR.tok!==tok) return; renderCharts();
    requestAnimationFrame(function(){ if(TR.tok!==tok) return; trBoards(); requestAnimationFrame(function(){ carSync($("trCar")); }); }); });
  trApplyView(0); trFChrome();
  $("fgWrap").hidden=true;
}
(function(){
  $("v-trends").addEventListener("click",function(e){
    var nt=e.target.closest(".tfit-note.on"); if(nt&&nt._c){ var c=nt._c, P=c.fitPx; if(P&&P.length){ var q=P[Math.max(0,P.length-3)]; var on=!!c.fpin; fitTip(c,on?null:q,!on); } return; }
    var cx=e.target.closest("[data-trscale],[data-trfront],[data-trzoomx],[data-trh100],[data-btop],[data-bmore]");
    if(cx){ if(cx.hasAttribute("data-trscale")){ var sp=cx.getAttribute("data-trscale").split(":"); TR.scale[sp[0]]=sp[1]; Array.prototype.forEach.call(document.querySelectorAll('[data-trscale^="'+sp[0]+':"]'),function(b){ b.setAttribute("aria-pressed",String(b===cx)); }); if(sp[0]==="size") trSizeChart(trList()); else if(sp[0]==="eff") trEffChart(trList()); else trBwChart(trList()); }
      else if(cx.hasAttribute("data-trfront")){ TR.front=!TR.front; TR.zx=null; trSizeChart(trList()); }
      else if(cx.hasAttribute("data-trzoomx")) trZoomReset();
      else if(cx.hasAttribute("data-trh100")){ var hv=cx.getAttribute("data-trh100"); TR.h100=hv==="1"; TR.bkeep=true; trBoards(); trRefocus('[data-trh100="'+hv+'"]'); }
      else if(cx.hasAttribute("data-bmore")){ var bk=cx.getAttribute("data-bmore"); bGrow(bk,cx); trRefocus('[data-bmore="'+bk+'"]','[data-btop="'+bk+'"]'); }
      else if(cx.hasAttribute("data-btop")){ var tk=cx.getAttribute("data-btop"); TR.bn[tk]=5; TR.bkeep=true; trBoards(); var nb=document.querySelector('#recs [data-bmore="'+tk+'"]'); if(nb) trKeepInView(nb.closest(".board")); trRefocus('[data-bmore="'+tk+'"]'); }
      return; }
    var f=e.target.closest("[data-trfopen],[data-trfdone],[data-trfclear],[data-trpx],#trFilt");
    if(f&&f.id==="trFilt"){ if(e.target===f){ trFClose(); return; } f=null; }
    if(f){ if(f.hasAttribute("data-trfopen")) trFOpen(); else if(f.hasAttribute("data-trfdone")) trFClose(); else if(f.hasAttribute("data-trfclear")){ S.trReal=false; S.trExt=""; TR.kind=-1; renderTrends(); } else { if(f.getAttribute("data-trpx")==="ev") S.trReal=false; else if(f.getAttribute("data-trpx")==="x") S.trExt=""; else TR.kind=-1; renderTrends(); trRefocus("#trPills [data-trpx]","#trF"); } return; }
    var t=e.target.closest("[data-trun],[data-trfig],[data-trgo],[data-trkb],[data-trk],[data-trmap],[data-trclose],[data-trtclose]"); if(!t) return;
    if(t.hasAttribute("data-trun")&&t.closest(".board")) boardPeek(t);
    else if(t.hasAttribute("data-trun")) tilePeek(t.getAttribute("data-trun"));
    else if(t.hasAttribute("data-trfig")) figPeek(t.getAttribute("data-trfig"));
    else if(t.hasAttribute("data-trgo")) goPeek(t);
    else if(t.hasAttribute("data-trkb")){ /* Show in Knowledge opens the runs in the Knowledge base, with the same coordination and evidence chosen */ S.dbTab="runs"; KB.q=""; var kq=$("kbQ"); if(kq) kq.value=""; kClear("runs"); if(TR.kind>=0) KB.k=TR.kind; if(S.trReal) KB.ev="real"; if(S.trExt) KB.x=S.trExt; location.hash=t.getAttribute("data-trkb"); }
    else if(t.hasAttribute("data-trtclose")){ var ot=document.querySelector('#trTiles .tile[aria-expanded="true"]'); tilePeek(null); if(ot) ot.focus({preventScroll:true}); }
    else if(t.hasAttribute("data-trk")){ var k=+t.getAttribute("data-trk"); TR.kind=TR.kind===k?-1:k; renderTrends(); }
    else if(t.hasAttribute("data-trmap")){ location.hash="map/"+encodeURIComponent(t.getAttribute("data-trmap")); }
    else if(t.hasAttribute("data-trclose")){ TR.sel=null; trSelect(); }
  });
  $("v-trends").addEventListener("keydown",function(e){ var nt=e.target.closest&&e.target.closest(".tfit-note.on"); if(nt&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); nt.click(); } else if(e.key==="Escape"){ ["tSize","tEff","tBw"].forEach(function(id){ var c=$(id)._c; if(c) fitTip(c,null); }); } });
  var rz; window.addEventListener("resize",function(){ clearTimeout(rz); rz=setTimeout(renderCharts,150); });
  document.addEventListener("keydown",function(e){ if(e.key!=="Escape"||S.view!=="trends") return;
    if($("trFilt")&&!$("trFilt").hidden){ trFClose(); return; }
    /* Escape closes an open card as × does, the tile's card first, and gives focus back to what opened it */
    if($("trTilePick").classList.contains("on")){ var ot=document.querySelector('#trTiles .tile[aria-expanded="true"]'); tilePeek(null); if(ot) ot.focus({preventScroll:true}); return; }
    if(TR.sel){ TR.sel=null; trSelect(); } });
})();

/* Carousels: a swipe or the arrows move one card; the dots show where you are. */
/* Charts or Records. dir: 0 no animation, 1 the new view comes in from the right, -1 from the left. */
/* The filters that Charts and Records share, behind one Filter button with a count; what is active shows as removable pills beside it. */
function trFChrome(){ var n=(S.trReal?1:0)+(S.trExt?1:0)+(TR.kind>=0?1:0), b=$("trF"), p=$("trPills"); if(!b||!p) return;
  $("trFn").textContent=n||""; b.classList.toggle("on",n>0); var tc=document.querySelector("#trFilt [data-trfclear]"); if(tc) tc.disabled=!n;
  var h=(S.trReal?'<button type="button" class="kpill" data-trpx="ev" aria-label="Remove Demonstrated only">Demonstrated only'+XICON+'</button>':'')+(S.trExt?'<button type="button" class="kpill" data-trpx="x" aria-label="Remove '+(S.trExt==="full"?"Full training runs only":"Test runs only")+'">'+(S.trExt==="full"?"Full training runs only":"Test runs only")+XICON+'</button>':'')+(TR.kind>=0?'<button type="button" class="kpill" data-trpx="k" aria-label="Remove '+KLAB[TR.kind]+'">'+KLAB[TR.kind]+XICON+'</button>':'')+(n>1?'<button type="button" class="link" data-trfclear>Clear all</button>':'');
  p.innerHTML=h; p.hidden=!n; }
function trFOpen(){ var m=$("trFilt"); m.hidden=false; requestAnimationFrame(function(){ m.classList.add("on"); }); var d=m.querySelector(".mfg button:not([disabled]),.mfg input,.mfg select")||m.querySelector(".mfdone"); if(d) d.focus({preventScroll:true}); /* focus starts on the first choice */ }
function trFClose(){ var m=$("trFilt"); if(m.hidden) return; m.classList.remove("on"); setTimeout(function(){ if(!m.classList.contains("on")) m.hidden=true; },220); var b=$("trF"); if(b) b.focus({preventScroll:true}); }
function trApplyView(dir){
  var b=$("trBody"), sw=$("trSw"); if(!b||!sw) return; var rec=TR.view==="records";
  b.classList.toggle("recview",rec); sw.style.setProperty("--p",rec?1:0);
  Array.prototype.forEach.call(sw.querySelectorAll("[data-trv]"),function(x){ var on=x.getAttribute("data-trv")===TR.view; x.setAttribute("aria-selected",String(on)); x.tabIndex=on?0:-1; });
  if(dir){ (rec?[$("recCar")]:[$("trCar")]).forEach(function(e){ if(!e) return; e.classList.remove("vin-r","vin-l"); void e.offsetWidth; e.classList.add(dir>0?"vin-r":"vin-l"); });
    if(rec){ var bd=$("recs"); if(bd){ bd.classList.remove("grown"); requestAnimationFrame(function(){ requestAnimationFrame(function(){ bd.classList.add("grown"); }); }); } } }
  /* Charts drawn while Records showed were measured on a hidden card; they are drawn again at their real width. */
  if(!rec) requestAnimationFrame(function(){ var el=$("tSize"), c=el&&el._c; if(c&&el.clientWidth&&Math.abs((c.W||0)-Math.max(260,el.clientWidth))>4) renderCharts(); carSync($("trCar")); });
}
/* Where the bar would sit unpinned, in the scrolling view's coordinates: just after the tiles above it. */
function trSwHome(){ var w=$("trSwW"), sc=$("v-trends"), p=w&&w.previousElementSibling; if(!w||!sc||!p) return 0; return p.getBoundingClientRect().bottom-sc.getBoundingClientRect().top+sc.scrollTop+parseFloat(getComputedStyle(w).marginTop||0); }
function trView(v,focus){ if(v!==TR.view){ var dir=v==="records"?1:-1; TR.view=v;
    try{ history.replaceState(history.state,"","#trends"+(v==="records"?"/records":"")); }catch(e){}
    var w=$("trSwW"), sc=$("v-trends"); if(w&&sc&&w.classList.contains("stuck")) sc.scrollTop=trSwHome();
    trApplyView(dir); }
  if(focus){ var t=document.querySelector('#trSw [data-trv="'+v+'"]'); if(t) t.focus({preventScroll:true}); } }
(function(){
  var sw=$("trSw"), sc=$("v-trends"), w=$("trSwW"); if(!sw) return;
  /* Pinned means the bar sits at the top of the scrolling view while the page has scrolled past its place. */
  if(sc&&w) sc.addEventListener("scroll",function(){ w.classList.toggle("stuck",sc.scrollTop>0&&w.getBoundingClientRect().top-sc.getBoundingClientRect().top<1&&sc.scrollTop>=trSwHome()-1); },{passive:true});
  /* A press on either half switches; a drag moves the thumb with the finger and it settles on the nearer half, or on the half the flick points to. */
  var D=null;
  sw.addEventListener("pointerdown",function(e){ if(e.button) return; D={x:e.clientX,y:e.clientY,p:TR.view==="records"?1:0,t:Date.now(),id:e.pointerId,m:false}; });
  sw.addEventListener("pointermove",function(e){ if(!D||e.pointerId!==D.id) return; var dx=e.clientX-D.x, dy=e.clientY-D.y;
    if(!D.m){ if(Math.abs(dx)<7) return; if(Math.abs(dy)>Math.abs(dx)){ D=null; return; } D.m=true; sw.classList.add("drag"); try{ sw.setPointerCapture(e.pointerId); }catch(x){} }
    D.dx=dx; sw.style.setProperty("--p",Math.max(0,Math.min(1,D.p+dx/(sw.clientWidth/2-3)))); });
  var up=function(e){ if(!D||e.pointerId!==D.id) return; var d=D; D=null; if(!d.m) return; sw.classList.remove("drag"); sw._drag=Date.now();
    var p=d.p+(d.dx||0)/(sw.clientWidth/2-3), v=(d.dx||0)/Math.max(1,Date.now()-d.t), to=v>.3?"records":v<-.3?"charts":p>.5?"records":"charts";
    if(to===TR.view) trApplyView(0); else trView(to); };
  sw.addEventListener("pointerup",up); sw.addEventListener("pointercancel",up);
  /* On Records a swipe to the right turns back to the charts, landing on the last one. */
  var rc=$("recCar"), R=null; if(rc){
    rc.addEventListener("touchstart",function(e){ R=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null; },{passive:true});
    rc.addEventListener("touchmove",function(e){ if(R&&e.touches.length===1){ R.dx=e.touches[0].clientX-R.x; R.dy=e.touches[0].clientY-R.y; } },{passive:true});
    rc.addEventListener("touchend",function(){ var r=R; R=null; if(!r||!(r.dx>80)||Math.abs(r.dx)<2.2*Math.abs(r.dy||0)||Date.now()-r.t>700) return; trView("charts"); var car=$("trCar"); requestAnimationFrame(function(){ requestAnimationFrame(function(){ carSync(car); if(car._pages) car.querySelector(".tcar-track").scrollLeft=(car._pages-1)*car._step; carSync(car); }); }); }); }
  sw.addEventListener("click",function(e){ if(Date.now()-(sw._drag||0)<350) return; var t=e.target.closest("[data-trv]"); if(t) trView(t.getAttribute("data-trv")); else trView(TR.view==="records"?"charts":"records"); });
  sw.addEventListener("keydown",function(e){ if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ e.preventDefault(); trView(e.key==="ArrowRight"?"records":"charts",true); } else if(e.key==="Home"||e.key==="End"){ e.preventDefault(); trView(e.key==="End"?"records":"charts",true); } });
})();
function carSync(car){
  var tr=car.querySelector(".tcar-track"), n=tr.children.length; if(!n||!tr.clientWidth) return; var per=Math.max(1,Math.round(tr.clientWidth/((tr.children[0]||tr).getBoundingClientRect().width+12))), pages=Math.max(1,n-per+1), dots=car.querySelector(".tcar-dots");
  if(dots.childElementCount!==pages){ var h=""; for(var i=0;i<pages;i++){ var lab=(tr.children[i].querySelector("h2,h3")||{}).textContent||String(i+1); h+='<button type="button" data-cari="'+i+'" aria-label="'+esc(lab)+'"><i></i></button>'; } dots.innerHTML=h; }
  var step=(tr.children[0]?tr.children[0].getBoundingClientRect().width:tr.clientWidth)+12, i2=Math.max(0,Math.min(pages-1,Math.round(tr.scrollLeft/step)));
  Array.prototype.forEach.call(dots.children,function(b,j){ b.setAttribute("aria-current",String(j===i2)); });
  var arr=car.querySelectorAll(".tcar-arr"); arr[0].disabled=i2<=0; arr[1].disabled=i2>=pages-1; car.querySelector(".tcar-nav").hidden=pages<2;
  car._step=step; car._pages=pages; car._i=i2;
  /* The track takes the height of the cards in view, easing between them, so a short card leaves no blank below it (30 November 2026). */
  var hmax=0; for(var j=i2;j<Math.min(n,i2+per);j++) hmax=Math.max(hmax,tr.children[j].offsetHeight); if(hmax) tr.style.height=(hmax+4)+"px";
}
function carGo(car,i){ var tr=car.querySelector(".tcar-track"); i=Math.max(0,Math.min(car._pages-1,i)); tr.scrollTo({left:i*car._step,behavior:"smooth"}); }
(function(){
  ["trCar"].forEach(function(id){ var car=$(id); if(!car) return; var tr=car.querySelector(".tcar-track"), raf=0;
    if(window.ResizeObserver){ var ro=new ResizeObserver(function(){ if(!raf) raf=requestAnimationFrame(function(){ raf=0; carSync(car); }); }); new MutationObserver(function(){ Array.prototype.forEach.call(tr.children,function(c){ ro.observe(c); }); }).observe(tr,{childList:true}); Array.prototype.forEach.call(tr.children,function(c){ ro.observe(c); }); }
    tr.addEventListener("scroll",function(){ if(!raf) raf=requestAnimationFrame(function(){ raf=0; carSync(car); }); },{passive:true});
    /* On a touch screen a swipe moves at most one card, however fast the flick: the track follows the finger, then settles on the next card. */
    var T=null, settle=0;
    tr.addEventListener("touchstart",function(e){ if(e.touches.length!==1||e.target.closest(".tplot.zoomed")){ T=null; return; } carSync(car); clearTimeout(settle); T={x:e.touches[0].clientX,y:e.touches[0].clientY,s:tr.scrollLeft,i:car._i,t:Date.now(),m:null}; },{passive:true});
    tr.addEventListener("touchmove",function(e){ if(T&&e.touches.length!==1){ T=null; return; } if(!T) return; var dx=e.touches[0].clientX-T.x, dy=e.touches[0].clientY-T.y;
      if(!T.m&&(Math.abs(dx)>8||Math.abs(dy)>8)) T.m=Math.abs(dx)>Math.abs(dy)?"x":"y";
      if(T.m!=="x") return; e.preventDefault(); tr.style.scrollSnapType="none";
      var lo=Math.max(0,(T.i-1)*car._step), hi=Math.min((car._pages-1)*car._step,(T.i+1)*car._step), want=T.s-dx;
      tr.scrollLeft=want<lo?lo-(lo-want)*.3:want>hi?hi+(want-hi)*.3:want; T.dx=dx; },{passive:false});
    var end=function(){ if(!T) return; var t=T; T=null; if(t.m!=="x") return;
      var dx=t.dx||0, v=dx/Math.max(1,Date.now()-t.t), d=dx<-car._step*.2||v<-.35?1:dx>car._step*.2||v>.35?-1:0;
      /* Swiping on past the last chart turns the page to Records, as the next page of the same row. */
      if(d===1&&t.i>=car._pages-1&&dx<-car._step*.28){ carGo(car,t.i); settle=setTimeout(function(){ tr.style.scrollSnapType=""; carSync(car); },480); trView("records"); return; }
      carGo(car,t.i+d); settle=setTimeout(function(){ tr.style.scrollSnapType=""; carSync(car); },480); };
    tr.addEventListener("touchend",end); tr.addEventListener("touchcancel",end);
    car.addEventListener("click",function(e){ var a=e.target.closest("[data-car]"), d=e.target.closest("[data-cari]"); if(a){ carSync(car); carGo(car,car._i+(+a.getAttribute("data-car"))); } else if(d){ carSync(car); carGo(car,+d.getAttribute("data-cari")); } });
  });
  window.addEventListener("resize",function(){ if($("trCar")) carSync($("trCar")); });
})();

document.addEventListener("touchstart",function(){ TR.touching=true; },{passive:true,capture:true});
document.addEventListener("touchend",function(e){ if(!e.touches.length){ TR.touching=false; TR.touchEnd=Date.now(); } },{passive:true,capture:true});
document.addEventListener("touchcancel",function(){ TR.touching=false; TR.touchEnd=Date.now(); },{passive:true,capture:true});
