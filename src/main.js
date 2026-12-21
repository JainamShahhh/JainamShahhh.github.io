/* Decides between the 3D world and the plain CV, then gets out of the way. */
const $=q=>document.querySelector(q),Q=new URLSearchParams(location.search);
const setPlain=v=>{document.body.classList.toggle("live",!v);scrollTo(0,0)};$("#toPlain").onclick=()=>setPlain(true);$("#toLive").onclick=()=>{if(window.__go)setPlain(false);else location.href=location.pathname+"?live"};
if(Q.has("plain")||(matchMedia("(prefers-reduced-motion:reduce)").matches&&!Q.has("live")&&!Q.has("p")))setPlain(true);
else import("./director.js").then(m=>m.start()).catch(e=>{console.error(e);setPlain(true)});
$("#print").onclick=()=>print();
