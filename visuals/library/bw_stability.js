"use strict";
(()=>{
const $=id=>document.getElementById(id),R=window.BWReference;
function nextUp(x){const b=new ArrayBuffer(8),v=new DataView(b);v.setFloat64(0,x,false);const l=v.getUint32(4,false);v.setUint32(4,(l+1)>>>0,false);if(l===0xffffffff)v.setUint32(0,v.getUint32(0,false)+1,false);return v.getFloat64(0,false);}
function plot(id,series,lo,hi,n){
const X=k=>55+565*k/n,Y=y=>185-155*(y-lo)/(hi-lo);let s="";
for(let i=0;i<=4;i++){const y=lo+(hi-lo)*i/4;s+='<line x1="55" x2="620" y1="'+Y(y)+'" y2="'+Y(y)+'" stroke="currentColor" opacity=".15"/><text x="48" y="'+(Y(y)+4)+'" text-anchor="end" fill="currentColor" font-size="11">'+y.toPrecision(3)+'</text>';}
for(let i=0;i<=4;i++){const k=Math.round(n*i/4);s+='<text x="'+X(k)+'" y="208" text-anchor="middle" fill="currentColor" font-size="11">'+k+'</text>';}
for(const [a,color,dash] of series){s+='<polyline points="'+a.map((y,k)=>X(k)+','+Y(y)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.7" '+(dash?'stroke-dasharray="5 4"':'')+'/>';}
$(id).innerHTML=s;
}
function update(){
const x=Number($("bw-step").value),u=Number($("bw-var").value),n=Number($("bw-count").value);
$("bw-x").value=x.toFixed(2);$("bw-v").value=u.toFixed(2);$("bw-n").value=n;
const p={m:[0],P:[[1]],dt:x},a=R.bwRun({mu:[0.7],Sigma:[[u]]},p,n,true),b=R.bwRun({mu:[nextUp(0.7)],Sigma:[[u]]},p,n,true);
const va=a.map(s=>s.Sigma[0][0]),ma=a.map(s=>s.mu[0]),mb=b.map(s=>s.mu[0]),sep=ma.map((v,i)=>Math.abs(v-mb[i]));
let bound=Math.max(Math.abs(ma[0]),Math.abs(mb[0]));const env=va.map((v,i)=>{if(i)bound=Math.max(bound,2*Math.sqrt(Math.max(va[i-1],1e-6)));return bound;});
const g="#36a879",o="#d99138",bl="#7196e8",cap=Math.max(1,...env,...ma.map(Math.abs),...mb.map(Math.abs))*1.08;
plot("bw-cov",[[va,g,false],[va.map(()=>1),bl,true]],0,Math.max(1,...va)*1.12,n);
plot("bw-mean",[[env,bl,true],[env.map(v=>-v),bl,true],[ma,g,false],[mb,o,false]],-cap,cap,n);
const logs=sep.map(v=>Math.log10(Math.max(v,1e-18)));plot("bw-sep",[[logs,o,false]],-18,Math.max(1,...logs),n);
const lm=R.localMultipliers([1],x),f=v=>v.toPrecision(7),last=va[n],prev=va[n-1],same=a.every((s,i)=>s.Sigma[0][0]===b[i].Sigma[0][0]),inside=ma.every((v,i)=>Math.abs(v)<=env[i]+1e-12&&Math.abs(mb[i])<=env[i]+1e-12);
$("bw-regime").textContent=x<1?"Strict linear stability":x===1?"Covariance multiplier −1: boundary":x<=2?"Covariance linearly unstable; mean multiplier magnitude ≤ 1":"Both fixed-point multipliers have magnitude > 1";
const rows=[["Mean multiplier",f(lm.mean[0])],["Covariance multiplier",f(lm.cov[0])],["Initial mean difference",f(sep[0])],["Terminal mean difference",f(sep[n])],["Maximum mean difference",f(Math.max(...sep))],["Last variance",f(last)],["Last adjacent variance ratio",f(Math.max(last/prev,prev/last))],["Covariance twins identical",same?"Yes":"No"],["Both means within cumulative envelope",inside?"Yes":"No"]];
$("bw-results").innerHTML=rows.map(([k,v])=>"<tr><th scope='row'>"+k+"</th><td>"+v+"</td></tr>").join("");
}
for(const id of ["bw-step","bw-var","bw-count"])$(id).addEventListener("input",update);
document.querySelectorAll("[data-x]").forEach(b=>b.addEventListener("click",()=>{$("bw-step").value=b.dataset.x;update();}));update();
})();