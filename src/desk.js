/* Everything on the desk does something. The coffee does it back. */
import * as THREE from "three";
const pick=a=>a[Math.random()*a.length|0];
let AC=null,quiet=false;export const mute=v=>quiet=v;
export function snd(list){if(quiet)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();for(const [f0,f1,at,len,type="sine",v=.09] of list){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+len+.02)}}catch{}}
const S={squeak:()=>snd([[620,1500,0,.09,"square",.05],[1400,700,.09,.12,"square",.05]]),tick:()=>snd([[2600,1800,0,.03,"triangle",.10]]),click:()=>snd([[900,200,0,.05,"square",.05]]),hot:()=>snd([[300,1300,0,.16,"sawtooth",.05],[1300,900,.16,.12,"sawtooth",.04]]),boing:()=>snd([[110,520,0,.5,"sine",.16],[520,240,.5,.7,"sine",.10]]),buzz:()=>snd([0,.16,.32].map(a=>[150,140,a,.11,"square",.06])),slurp:()=>snd([[260,900,0,.5,"sawtooth",.03]]),win:()=>snd([[523,523,0,.12],[659,659,.11,.12],[784,784,.22,.12],[1046,1046,.33,.35]])};
export function makeDesk({room,cam,cv,say,jump,chat}){
 const {HOT,scene}=room,U=scene.userData,ray=new THREE.Raycaster(),anim={},now=()=>performance.now()/1000;let on=null,far=0,lamp=1,float=0,party=0,drunk=false,burns=0,on3=true;
 const temp=()=>86-62*Math.min(1,far);
 const base={sp:U.sp.intensity,pl:U.pl.intensity,b:U.bulb.material.emissiveIntensity};
 const TIP={coffee:"Coffee",lamp:"Lamp",duck:"Senior debugger",button:"Do not press",cradle:"Physics",cube:"Rubik’s cube",pager:"The pager",books:"Books",print:"Modern art",plant:"Plant",laptop:"Open the laptop",notes:"Notebook",elf:"The intern",cup0:"1st place",cup1:"1st place",cup2:"1st place",cup3:"2nd place"};
 /* generous invisible targets for the small things */
 for(const [k,w,h,d,y] of [['cradle',.20,.18,.13,.08],['cube',.08,.08,.08,0],['duck',.10,.12,.11,.05],['pager',.09,.05,.07,.015],['elf',.09,.11,.08,.05],['button',.15,.10,.15,.04],['notes',.17,.03,.2,.01]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));m.position.y=y;HOT[k][0].add(m)}
 const roots=Object.values(HOT).flat();const name=o=>{while(o&&!o.userData.hot)o=o.parent;return o?o.userData.hot:null};
 function hit(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);const a=ray.intersectObjects(roots,true).filter(h=>h.object.visible);return a.length?name(a[0].object):null}
 const burn=()=>{burns++;document.body.classList.add("burn");S.hot();say(burns===1?`OIII, it’s hot! ${temp()|0}°C. Go look at the portfolio, maybe it cools down by then.`:pick([`Still hot. ${temp()|0}°C. What did we learn?`,`${temp()|0}°C. You train on failures too, I see.`,`That’s ${burns} burns. The model isn’t converging.`]));clearTimeout(burn.t);burn.t=setTimeout(()=>document.body.classList.remove("burn"),2600)};
 const dv=["Quack. (It says your bug is on line 42.)","It has heard every bug I’ve ever had. It has never once interrupted.","Senior debugger. Zero salary. Great listener."];let dn=0;
 const DO={
  coffee(){if(drunk)return say("Empty. It was excellent. The next one is brewing.");if(temp()>58)return burn();drunk=true;anim.coffee=now();S.slurp();say(`${temp()|0}°C. Perfect. You waited, you scrolled, you earned it.`);setTimeout(()=>drunk=false,30000)},
  lamp(){lamp=lamp?0:1;S.click();say(lamp?"Let there be light. Again.":"Dark mode.")},
  duck(){anim.duck=now();S.squeak();say(dv[dn++%dv.length])},
  button(){anim.button=now();S.boing();float=now();say("It said one thing. ONE thing. Gravity’s off for ten seconds.")},
  cradle(){anim.cradle=now();S.tick();say("Conservation of momentum. Also how my to-do list works.")},
  cube(){anim.cube=now();S.tick();say("Solving it with search. The colours never lie. The first attempt did.")},
  pager(){anim.pager=now();S.buzz();say("3:02 a.m. “Everything is down.” 3:04 a.m. “Never mind, it was DNS.”")},
  books(){anim.books=now();S.tick();say("I’ve read every one of these. The covers, at least twice.")},
  print(){anim.print=now();S.tick();say("It’s an attention map: how a model decides which words matter. Everyone here stares at the first word. Very human.")},
  plant(){anim.plant=now();S.tick();say("It has only ever seen one window. Classic overfitting.")},
  laptop(){S.click();jump(.215)},
  notes(){anim.notes=now();S.tick();say("Page 1: “keep the portfolio simple.” The rest of the pages are blank.")},
  elf(){anim.elf=now();S.squeak();chat(true)},
  cup0(){anim.cup0=now();S.win();say("PARRY, 1st place in its track. An AI fighter in your browser. Its stadium is in the city.")},
  cup1(){anim.cup1=now();S.win();say("PARRY again, 1st place for the Modal award. The shelf was hoping for some variety.")},
  cup2(){anim.cup2=now();S.win();say("HelaLM, 1st place. A small model that speaks Sinhala. It has a whole lantern festival.")},
  cup3(){anim.cup3=now();S.win();say("CashSage, 2nd place. It asked the judges a clarifying question.")}};
 const tip=document.getElementById("tip");let act=false;
 cv.addEventListener("pointermove",e=>{if(!act){tip.style.opacity=0;return}const h=hit(e.clientX,e.clientY);if(h!==on){on=h;if(h==="coffee"&&!drunk&&temp()>58&&e.pointerType!=="touch")burn()}cv.style.cursor=h?"pointer":"";tip.textContent=h?TIP[h]||"":"";tip.style.opacity=h?1:0;tip.style.transform=`translate(${Math.min(e.clientX+16,innerWidth-150)}px,${e.clientY+18}px)`});
 cv.addEventListener("click",e=>{if(!act)return;const h=hit(e.clientX,e.clientY);if(h&&DO[h])DO[h]()});
 const env=(k,d)=>{const a=anim[k];if(a===undefined)return 0;const u=(now()-a)/d;return u<1?u:0};const each=(k,f)=>(HOT[k]||[]).forEach((o,i)=>f(o,o.userData.p0,o.userData.r0,i));
 const col=new THREE.Color(),c0=U.sp.color.clone(),c1=U.pl.color.clone();
 /* the cube: a real slice turn, undone and redone */
 const cu=U.cube,seq=[["x",1],["y",-1],["z",1],["x",-1],["y",1]];const home=cu.cs.map(c=>({p:c.position.clone(),q:c.quaternion.clone()}));const ax={x:new THREE.Vector3(1,0,0),y:new THREE.Vector3(0,1,0),z:new THREE.Vector3(0,0,1)};
 function cube(){const a=anim.cube;let u=a===undefined?1:(now()-a)/3.4;if(u>1&&a!==undefined&&u<1.05)u=1;const k=Math.min(1,u)*10;cu.cs.forEach((c,i)=>{c.position.copy(home[i].p);c.quaternion.copy(home[i].q)});if(u>=1)return;const turn=(n,f)=>{const [x,s]=seq[n],q=new THREE.Quaternion().setFromAxisAngle(ax[x],f*Math.PI/2*s);cu.cs.forEach(c=>{if(Math.round(c.position[x]/cu.q)===s){c.position.applyQuaternion(q);c.quaternion.premultiply(q)}})};const lv=k<5?k:10-k;for(let n=0;n<5;n++){const f=Math.min(1,Math.max(0,lv-n));if(f>0)turn(n,f*f*(3-2*f))}}
 function tick(t,active){act=active;if(!active&&tip.style.opacity!=="0")tip.style.opacity=0;
  const g=float?(now()-float)/10:2;const fl=g<1?Math.sin(Math.min(1,g*5)*Math.PI/2)*(1-Math.pow(Math.max(0,g-.8)*5,2)):0;
  if(fl>0||tick.f){let n=0;for(const k in HOT)if(!["print","laptop"].includes(k)&&!k.startsWith("cup")&&k!=="books")each(k,(o,p,r)=>{n++;o.position.set(p.x+Math.sin(t*.7+n)*.02*fl,p.y+fl*(.10+.05*Math.sin(t*.9+n*1.7)+.03*(n%4)),p.z+Math.cos(t*.6+n)*.02*fl);o.rotation.set(r.x+Math.sin(t*.8+n)*.6*fl,r.y+Math.sin(t*.5+n*2)*.7*fl,r.z+Math.cos(t*.7+n)*.6*fl)});tick.f=fl>0}
  if(!(fl>0)){
   each("duck",(o,p,r)=>{const u=env("duck",.7);o.scale.set(1+.12*Math.sin(u*25)*(1-u)*(u>0),1-.28*Math.sin(u*Math.PI)*(u>0),1);o.rotation.y=r.y+(u>0?Math.sin(u*18)*.4*(1-u):0)});
   each("elf",(o,p)=>{const u=env("elf",1.2);o.position.y=p.y+Math.max(0,Math.sin(t*1.9))*.006+Math.abs(Math.sin(u*9.42))*.06;o.rotation.y=-.45+Math.sin(t*.7)*.25+u*12.56});
   each("pager",(o,p)=>{const u=env("pager",1.3);o.position.x=p.x+(u?Math.sin(u*160)*.004:0);o.position.y=p.y+(u?Math.abs(Math.sin(u*90))*.003:0)});
   each("plant",(o,p,r)=>{const u=env("plant",2.4);o.rotation.z=Math.sin(t*.6)*.012+Math.sin(u*25)*.12*(1-u)*(u>0)});
   each("notes",(o,p,r)=>{const u=env("notes",.7);o.position.y=p.y+Math.sin(u*Math.PI)*.05;o.rotation.y=r.y+Math.sin(u*Math.PI)*.3});
   each("print",(o,p,r)=>{const u=env("print",2.6);o.rotation.z=Math.sin(u*16)*.22*(1-u)*(u>0)});
   each("books",(o,p,r,i)=>{const u=env("books",1.4),q=Math.min(1,Math.max(0,u*2-i*.09));o.position.z=p.z+Math.sin(q*Math.PI)*.05*(u>0)});
  }
   for(const k of ["cup0","cup1","cup2","cup3"])each(k,(o,p,r)=>{const u=env(k,1.4);o.position.y=p.y+Math.sin(u*Math.PI)*.07;o.rotation.y=r.y+u*u*(3-2*u)*12.566})
  const bu=env("button",.5);U.btn.position.y=.050-Math.sin(bu*Math.PI)*.012;
  {const a=anim.cradle,u=a===undefined?99:now()-a,A=.75*Math.exp(-u*.13),s=Math.cos(u*6.2)*A;U.balls.forEach((b,i)=>b.rotation.z=u>24?0:i===0&&s>0?-s:i===4&&s<0?-s:0)}
  cube();U.cf.visible=!drunk;
  const pt=party&&now()-party<9;U.sp.intensity+=(base.sp*lamp-U.sp.intensity)*.2;U.pl.intensity+=(base.pl*lamp-U.pl.intensity)*.2;U.bulb.material.emissiveIntensity=base.b*lamp;if(pt){col.setHSL((t*.9)%1,1,.55);U.sp.color.copy(col);U.pl.color.setHSL((t*.9+.4)%1,1,.5)}else{U.sp.color.copy(c0);U.pl.color.copy(c1)}}
 return {tick,hit,temp,progress:v=>{far=Math.min(1,far+v)},lamp:DO.lamp,gravity:DO.button,party(){party=now();S.win()},DO}}
