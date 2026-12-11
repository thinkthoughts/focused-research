"use strict";
const $=id=>document.getElementById(id);
const exact=Math.exp(-1);
const split=h=>(1-h/4)**2*(1-h/2);
const midpoint=h=>1-h+h*h/2;
function error(f,n){return Math.abs(f(1/n)**n-exact)}
function update(){
 const n=2**Number($("resolution").value),h=1/n;
 $("steps").value=n;$("step-size").value=h.toPrecision(6);
 const methods=[["Exact",null,"#36a879"],["Euler ABA",split,"#d99138"],["Explicit midpoint",midpoint,"#7196e8"]];
 const X=t=>50+570*t,Y=x=>280-250*x;
 let svg="";
 for(let i=0;i<=5;i++){const y=i/5;svg+=`<line x1="50" x2="620" y1="${Y(y)}" y2="${Y(y)}" stroke="currentColor" opacity=".15"/><text x="40" y="${Y(y)+4}" text-anchor="end" fill="currentColor" font-size="12">${y.toFixed(1)}</text>`;}
 for(let i=0;i<=4;i++){const t=i/4;svg+=`<text x="${X(t)}" y="302" text-anchor="middle" fill="currentColor" font-size="12">${t}</text>`;}
 for(const [name,f,color] of methods){const count=f?n:256;const points=Array.from({length:count+1},(_,i)=>`${X(i/count)},${Y(f?f(h)**i:Math.exp(-i/count))}`).join(" ");svg+=`<polyline points="${points}" stroke="${color}" stroke-width="2.5" fill="none"/>`;}
 $("plot").innerHTML=svg;
 $("results").innerHTML=methods.map(([name,f])=>{const value=f?f(h)**n:exact,e=f?error(f,n):0,p=f?Math.log2(e/error(f,2*n)).toFixed(6):"—";return `<tr><th scope="row">${name}</th><td>${value.toFixed(10)}</td><td>${e.toExponential(6)}</td><td>${p}</td></tr>`}).join("");
}
$("resolution").addEventListener("input",update);update();
