/* Decides between the 3D world and the plain CV, then gets out of the way. */
const $=q=>document.querySelector(q),Q=new URLSearchParams(location.search);
const setPlain=v=>{document.body.classList.toggle("live",!v);scrollTo(0,0);if(v)try{sessionStorage.removeItem("open3d")}catch{}};$("#toPlain").onclick=()=>setPlain(true);$("#toLive").onclick=()=>{if(window.__go)setPlain(false);else location.href=location.pathname+"?live"};
/* If the browser closed the 3D page last time (it was still marked as open), don't try again by itself. */
const KEY="open3d",mark=v=>{try{v?sessionStorage.setItem(KEY,"1"):sessionStorage.removeItem(KEY)}catch{}};let died=false;try{died=sessionStorage.getItem(KEY)==="1"&&!Q.has("live")}catch{}
const is3d=()=>document.body.classList.contains("live");addEventListener("pagehide",()=>mark(false));addEventListener("pageshow",()=>mark(is3d()));document.addEventListener("visibilitychange",()=>mark(!document.hidden&&is3d()));
if(died){mark(false);setPlain(true);const n=document.createElement("p");n.textContent="The 3D version stopped on this device, so here’s the plain one.";$("#plain main").prepend(n)}
else if(Q.has("plain")||(matchMedia("(prefers-reduced-motion:reduce)").matches&&!Q.has("live")&&!Q.has("p")))setPlain(true);
else import("./director.js").then(m=>m.start()).catch(e=>{console.error(e);setPlain(true)});
$("#print").onclick=()=>print();
