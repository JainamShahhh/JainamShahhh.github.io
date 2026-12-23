import * as THREE from "three";
import {LITE,SHADOW,SAMPLES,shrink,free} from "./lite.js";
import {makeLand} from "./land.js";
import {C,PLAZAS,ISLES,CORE_CLEAR,INDIA,COAST,water,TOWER_Z} from "./map.js";export {TOWER_Z};
/* The die floorplan IS the street grid: one block list draws both. 1 chip unit = 120 m. */
let _s=4242;const rnd=()=>{_s=(_s+0x6D2B79F5)|0;let t=Math.imul(_s^(_s>>>15),1|_s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd();
const T=20,N=12,HALF=120,AVE=11;
const PAL=[[.16,.33,.40],[.30,.22,.44],[.44,.24,.42],[.16,.28,.46],[.20,.40,.36],[.42,.32,.26]];
function split(x,z,w,d,n,out){if(n<=0||(w<7&&d<7)){out.push([x,z,w,d]);return}
 if(w>d){const k=rr(.38,.62)*w;split(x,z,k-.45,d,n-1,out);split(x+k+.45,z,w-k-.45,d,n-1,out)}else{const k=rr(.38,.62)*d;split(x,z,w,k-.45,n-1,out);split(x,z+k+.45,w,d-k-.45,n-1,out)}}
export const BLOCKS=[];
function heightAt(x,z){const c=Math.exp(-((x*x)/(75*75)+((z+45)*(z+45))/(95*95)));return 7+rr(0,12)+c*rr(12,78)*(rnd()<.3?1.45:1)}
for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x0=-HALF+i*T+1.9,z0=-HALF+j*T+1.9;const o=[];split(x0,z0,T-3.8,T-3.8,rnd()<.25?1:2,o);
 for(let [x,z,w,d] of o){if(x<AVE&&x+w>-AVE){if(x<0){w=-AVE-x}else{w=x+w-AVE;x=AVE}}if(w<2.5||d<2.5)continue;
  BLOCKS.push({x:x+w/2,z:z+d/2,w,d,h:heightAt(x,z),c:PAL[rnd()*PAL.length|0],s:rnd(),core:1})}}
for(let k=BLOCKS.length-1;k>=0;k--){const b=BLOCKS[k];if(CORE_CLEAR.some(([x,z,q])=>Math.hypot(Math.max(0,Math.abs(b.x-x)-b.w/2),Math.max(0,Math.abs(b.z-z)-b.d/2))<q))BLOCKS.splice(k,1)}
for(const b of BLOCKS)for(const [x,z,q] of CORE_CLEAR){const d=Math.hypot(b.x-x,b.z-z)-q;if(d<34)b.h=Math.min(b.h,9+Math.max(0,d)*.8+b.s*6)}
/* two towers (retrieval) replace whatever stood there */
const TWO=[[-20.5,38],[20.5,38]];
for(let k=BLOCKS.length-1;k>=0;k--){const b=BLOCKS[k];if(TWO.some(([x,z])=>Math.abs(b.x-x)<b.w/2+8.6&&Math.abs(b.z-z)<b.d/2+8.6))BLOCKS.splice(k,1)}
TWO.forEach(([x,z],i)=>BLOCKS.push({x,z,w:16,d:16,h:104,c:PAL[i?0:2],s:i?.93:.97,core:1,two:1}));
export function dieMaps(R){const S=2048,cv=()=>{const c=document.createElement("canvas");c.width=c.height=S;return [c,c.getContext("2d")]};
 const [cc,c]=cv(),[tc,t]=cv(),[rc,r]=cv();const g=v=>`rgb(${v|0},${v|0},${v|0})`;
 c.fillStyle="#141821";c.fillRect(0,0,S,S);t.fillStyle=g(70);t.fillRect(0,0,S,S);r.fillStyle=g(44);r.fillRect(0,0,S,S);
 const X=v=>(v+HALF)/240*S;
 for(let i=0;i<=N;i++){const q=X(-HALF+i*T);c.fillStyle="rgba(190,150,90,.35)";for(let k=-2;k<=2;k++){c.fillRect(q+k*5,0,1.4,S);c.fillRect(0,q+k*5,S,1.4)}}
 for(let k=-9;k<=9;k++){c.fillStyle="rgba(210,165,95,.4)";c.fillRect(X(k),0,2,S)}
 for(const b of BLOCKS){const x=X(b.x-b.w/2),y=X(b.z-b.d/2),w=b.w/240*S,h=b.d/240*S;const q=b.c.map(v=>v*190|0);
  c.fillStyle=`rgb(${q})`;c.fillRect(x,y,w,h);t.fillStyle=g(90+b.s*160);t.fillRect(x,y,w,h);r.fillStyle=g(24+b.s*18);r.fillRect(x,y,w,h);
  c.fillStyle="rgba(255,255,255,.10)";const st=2+(b.s*4|0);if(b.s<.5)for(let k=0;k<h;k+=st)c.fillRect(x,y+k,w,1);else for(let k=0;k<w;k+=st)c.fillRect(x+k,y,1,h);
  c.strokeStyle="rgba(0,0,0,.55)";c.lineWidth=2;c.strokeRect(x,y,w,h)}
 const tx=(k,srgb)=>{const q=free(new THREE.CanvasTexture(shrink(k)));if(srgb)q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=LITE?4:R.capabilities.getMaxAnisotropy();return q};
 return {map:tx(cc,1),thick:tx(tc),rough:tx(rc)}}

const PN=PLAZAS.length,IN=ISLES.length;
const COMMON=`
uniform float uT,uM,uDay,uDusk,uSnow,uPass,uShOn;uniform vec3 uCam,uSun,uSunC,uAmb;uniform sampler2D uSh;uniform mat4 uShM;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 n=mix(vec3(.034,.044,.088),vec3(.004,.008,.024),smoothstep(0.,.5,y))+vec3(.085,.060,.058)*exp(-y*12.);
 vec3 c=mix(vec3(.60,.74,.92),vec3(.085,.23,.60),pow(min(y*1.25,1.),.6))*.92;float s=.5+.5*dot(normalize(d.xz+1e-4),normalize(uSun.xz+1e-4));
 vec3 k=mix(mix(vec3(.60,.26,.30),vec3(1.35,.52,.16),s*s),mix(vec3(.10,.12,.30),vec3(.34,.24,.42),s),smoothstep(0.,.42,y));
 return mix(mix(n,c,uDay),k,uDusk);}
vec3 fog(vec3 c,vec3 w){vec3 r=w-uCam;float l=length(r);float hh=exp(-max(min(w.y,uCam.y),0.)*.012);float f=1.-exp(-pow(l*mix(.0025,.00050,uDay)*mix(.45,1.,hh),1.35));vec3 fc=sky(normalize(vec3(r.x,abs(r.y)*.35+.02*l,r.z)))*1.02;return mix(c,fc,f*uM);}
float shd(vec3 w,vec3 n){if(uShOn<.5)return 1.;vec4 q=uShM*vec4(w+n*.55+uSun*.25,1.);vec3 p=q.xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;vec2 tx=vec2(1./2048.);float a=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=step(p.z-.0011,texture2D(uSh,p.xy+vec2(float(i),float(j))*tx*1.1).r);a/=9.;vec2 e=smoothstep(vec2(.5),vec2(.42),abs(p.xy-.5));return mix(1.,a,e.x*e.y);}
vec3 sunlit(vec3 al,vec3 N,vec3 w,float ao){float nl=max(dot(N,uSun),0.);float s=nl>0.?shd(w,N):0.;return al*(uSunC*nl*s+uAmb*(.62+.38*N.y)*ao+uSunC*.10*max(-N.y+.35,0.)*ao);}
`;
const LANDF=`uniform vec4 uPl[${PN}];uniform vec4 uIs[${IN}];
float land(vec2 p){float n=ns(p*.045)*2.-1.;float rv=abs(p.y+480.-34.*sin(p.x*.007))-44.+n*3.;float m=min(min(rv,min(p.y+1010.+n*12.,705.-abs(p.x)+n*12.)),330.-p.y+n*12.);float i=-999.;for(int k=0;k<${IN};k++)i=max(i,uIs[k].z-length(p-uIs[k].xy)+n*4.);return max(m,i);}`;
export function makeCity(R,die,text){
 const scene=new THREE.Scene();const U={uT:{value:0},uM:{value:0},uB:{value:0},uDay:{value:1},uDusk:{value:0},uSnow:{value:0},uPass:{value:0},uShOn:{value:0},uSun:{value:new THREE.Vector3(.3,.8,.5)},uSunC:{value:new THREE.Vector3(1,1,1)},uAmb:{value:new THREE.Vector3(.3,.35,.45)},uSh:{value:null},uShM:{value:new THREE.Matrix4()},uCam:{value:new THREE.Vector3()}};
 /* ---- outskirts ---- */
 const all=[...BLOCKS];
 const clearAt=(x,z,m)=>PLAZAS.some(p=>Math.hypot(x-p[0],z-p[1])<p[2]+m);
 const put=(x,z,h0,near)=>{const n=rnd()<.45?1:2;for(let k=0;k<n;k++){const w=n>1?rr(6,7.6):rr(9,15.5),d=rr(9,15.5),X=x+(n>1?(k?4.3:-4.3):0);all.push({x:X,z,w,d,h:h0(X,z),c:[.1,.1,.1],s:.02+rnd()*.98})}};
 for(let i=-34;i<34;i++)for(let j=-50;j<22;j++){const x=i*T+10,z=j*T+10;if(Math.abs(x)<HALF&&Math.abs(z)<HALF)continue;if(water(x,z)<13||z<-1000||z>COAST-10)continue;if(Math.abs(x)<13&&z<HALF)continue;if(clearAt(x,z,9))continue;if(rnd()<.08)continue;
  let pd=1e9;for(const p of PLAZAS)pd=Math.min(pd,Math.hypot(x-p[0],z-p[1])-p[2]);const north=z<-520;const hub=north?Math.exp(-(x*x)/(190*190)-((z+930)*(z+930))/(110*110)):Math.exp(-Math.hypot(x,z)/190);
  put(x,z,()=>Math.min(6+pd*.42,rr(7,17)+hub*rr(18,72)+(rnd()<.06?rr(18,44):0)))}
 for(let i=-9;i<9;i++)for(let j=-9;j<9;j++){const x=i*T+10,z=TOWER_Z+j*T+10;const d=Math.hypot(x,z-TOWER_Z);if(d>152)continue;if(Math.abs(x)<60&&z<TOWER_Z+20&&z>TOWER_Z-50)continue;put(x,z,()=>z>TOWER_Z-10?rr(6,15):rr(10,40))}
 for(let i=-13;i<13;i++)for(let j=-13;j<13;j++){const x=INDIA[0]+i*T+10,z=INDIA[1]+j*T+10,d=Math.hypot(x-INDIA[0],z-INDIA[1]);if(d>INDIA[2]-24||clearAt(x,z,9)||rnd()<.10)continue;const mum=Math.exp(-Math.hypot(x-C.plug[0]+20,z-C.plug[1]-20)/110);put(x,z,()=>rr(5,11)+mum*rr(4,34))}
 /* setbacks: tall ones get a slimmer crown */
 const inst=[];for(const b of all){inst.push({...b,y:0});if(b.h>34&&!b.two&&b.s>.3)inst.push({...b,y:b.h,w:b.w*.66,d:b.d*.66,h:b.h*rr(.14,.34),s:b.s});if(b.h>16){inst.push({...b,y:b.h*(1),w:b.w*.28,d:b.d*.3,h:rr(1.6,3.2),x:b.x+b.w*.24,s:-1})}}
 const n=inst.length,A=(k,f)=>{const a=new Float32Array(n*k);inst.forEach((b,i)=>a.set(f(b),i*k));return new THREE.InstancedBufferAttribute(a,k)};
 const mk=()=>{const g=new THREE.InstancedBufferGeometry();const b=new THREE.BoxGeometry(1,1,1);b.translate(0,.5,0);g.index=b.index;g.setAttribute("position",b.attributes.position);g.setAttribute("normal",b.attributes.normal);
  g.setAttribute("iP",A(4,b=>[b.x,b.y,b.z,b.s]));g.setAttribute("iS",A(3,b=>[b.w,b.h,b.d]));g.setAttribute("iC",A(4,b=>[...b.c,b.core?1:0]));g.instanceCount=n;return g};
 const geo=mk();
 const bMat=mir=>new THREE.ShaderMaterial({uniforms:U,side:mir?THREE.BackSide:THREE.FrontSide,vertexShader:`
  attribute vec4 iP,iC;attribute vec3 iS;uniform float uM;varying vec3 vW,vN,vL;varying vec4 vC;varying float vS;varying vec3 vSz;varying float vR;
  void main(){float d=min(length(iP.xz)/170.,1.05);float r=smoothstep(d*.42,d*.42+.55,uM);r=1.-pow(1.-r,3.);vR=r;
   vec3 p=vec3(iP.x+position.x*iS.x,(iP.y+position.y*iS.y)*max(r,.002),iP.z+position.z*iS.z);vL=vec3(position.x*iS.x,p.y,position.z*iS.z);vW=p;vN=normal;vC=iC;vS=iP.w;vSz=iS;
   ${mir?"p.y=-p.y;":""}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:COMMON+`varying vec3 vW,vN,vL;varying vec4 vC;varying float vS;varying vec3 vSz;varying float vR;
  void main(){if(uPass>.5){gl_FragColor=vec4(1.);return;}vec3 V=normalize(vW-${mir?"vec3(uCam.x,-uCam.y,uCam.z)":"uCam"});float sd=abs(vS);vec3 col;
   vec3 body=mix(vec3(.030,.032,.040),vec3(.062,.050,.044),step(.55,fract(sd*7.3)));
   if(vN.y>.5){float sn=smoothstep(.35,.62,fbm(vW.xz*.35+sd*20.));vec3 roof=mix(vec3(.018,.019,.024),vec3(.085,.10,.14),sn*.85);
     float e=min(vSz.x*.5-abs(vL.x),vSz.z*.5-abs(vL.z));roof*=mix(1.5,.85,smoothstep(.25,.5,e));
     vec3 dc=vC.rgb*.62*(.85+.15*sin((fract(sd*2.)<.5?vL.x:vL.z)*9.));roof=mix(vec3(.02,.021,.026),roof,.25+.75*uSnow);vec3 rA=mix(vec3(.40,.39,.37),vec3(.55,.53,.49),fract(sd*31.))*(.78+.3*ns(vW.xz*2.));rA=mix(rA,vec3(.80,.83,.88),sn*uSnow);rA*=mix(1.18,.9,smoothstep(.25,.5,e));
     roof=mix(roof,sunlit(rA,vN,vW,1.),clamp(uDay+uDusk,0.,1.));col=mix(dc*(1.+uDay*1.1),roof,smoothstep(.12,.55,uM));
     if(vS<0.)col=mix(vec3(.02),sunlit(vec3(.34),vN,vW,1.),clamp(uDay+uDusk,0.,1.));
   }else{
     bool ax=abs(vN.x)>.5;float u=ax?vL.z*sign(-vN.x):vL.x*sign(vN.z);float W=ax?vSz.z:vSz.x;float v=vW.y;
     float glass=step(.5,fract(sd*3.7));vec2 cs=vec2(mix(1.05,1.7,fract(sd*11.)),2.35);cs.x=W/max(1.,floor(W/cs.x));
     vec2 uv=vec2(u+W*.5,v)/cs;vec2 id=floor(uv),f=fract(uv);vec2 fw=fwidth(uv)+1e-4;
     vec2 mrg=mix(vec2(.24,.22),vec2(.045,.13),glass);
     vec2 a=smoothstep(mrg-fw,mrg+fw,f)*smoothstep(mrg-fw,mrg+fw,1.-f);float win=a.x*a.y;
     float lod=clamp(max(fw.x,fw.y)*1.3-.25,0.,1.);win=mix(win,(1.-2.*mrg.x)*(1.-2.*mrg.y),lod);
     float r1=h2(id+sd*91.+vN.xz*3.),fl=h2(vec2(id.y,sd*57.));float on=step(mix(.67,.50,step(.80,fl)),r1);if(fl<.12)on*=.15;
     /* interior mapping: a real room behind each window */
     vec3 rd=ax?vec3(V.z*sign(-vN.x),V.y,-dot(V,vN)):vec3(V.x*sign(vN.z),V.y,-dot(V,vN));rd.z=max(rd.z,.05);
     vec2 pc=f*cs;float dep=2.8;vec3 tt=vec3((rd.x>0.?cs.x-pc.x:-pc.x)/(abs(rd.x)<1e-3?1e-3:rd.x),(rd.y>0.?cs.y-pc.y:-pc.y)/(abs(rd.y)<1e-3?1e-3:rd.y),dep/rd.z);
     float t=min(tt.x,min(tt.y,tt.z));vec3 q=vec3(pc,0.)+rd*t;
     float r2=h2(id*1.7+sd*13.);vec3 tint=mix(vec3(1.,.60,.27),vec3(1.,.80,.55),r2);if(r2>.80)tint=vec3(.62,.80,1.);if(r2<.03)tint=vec3(1.,.28,.42);
     vec3 rm;if(t==tt.z){rm=vec3(.55);float s=step(.18,q.x/cs.x)*step(q.x/cs.x,.62)*step(.32,q.y/cs.y)*step(q.y/cs.y,.62)*step(.45,r2);rm=mix(rm,vec3(.12+.5*fract(r2*9.)),s);rm*=mix(.35,1.,step(.9,q.y));}
     else if(t==tt.y)rm=rd.y>0.?vec3(.95):vec3(.22);else rm=vec3(.42);
     float lt=1.9/(1.+dot(q-vec3(cs.x*.5,cs.y*.92,1.3),q-vec3(cs.x*.5,cs.y*.92,1.3))*.55);
     vec3 room=rm*lt;float cur=step(.72,fract(r2*17.));room=mix(room,vec3(.36)*(.8+.2*sin(f.x*60.)),cur*.8);room=mix(room,vec3(.42),lod);
     vec3 lit=room*tint*(.55+1.1*fract(r1*23.));
     vec3 rf=reflect(V,vN);vec3 env=sky(vec3(rf.x,abs(rf.y),rf.z));env+=vec3(.9,.55,.28)*.10*step(.80,h2(floor(rf.xy*26.)+id*.13))*(1.-lod);
     float fr=.05+.7*pow(1.-max(dot(-V,vN),0.),4.);
     vec3 wn=lit*on*1.45+env*(fr*3.+.22)+vec3(.004,.006,.010);
     vec3 wall=body*(.32+.18*fbm(vec2(u,v)*.7+sd*9.));wall+=body*vec3(1.,.58,.28)*3.2*exp(-v*.16);wall+=body*sky(vec3(vN.x,.4,vN.z))*5.;
     float pier=step(.62,fract(sd*5.3))*(1.-lod);float pw=fract(id.x/3.+f.x/3.);wall*=mix(1.,mix(1.9,.8,smoothstep(.05,.09,min(pw,1.-pw))),pier);float sill=smoothstep(mrg.y-.07,mrg.y-.03,f.y)*(1.-smoothstep(mrg.y-.03,mrg.y,f.y))*(1.-glass)*(1.-lod);wall*=1.+sill*2.6;wall+=sill*vec3(.05,.06,.085);wn*=mix(1.,smoothstep(0.,.10,1.-mrg.y-f.y)*.55+.45,1.-lod);float shop=step(id.y,0.);vec3 sc=mix(vec3(1.,.74,.44),vec3(.55,.85,1.),step(.7,h2(vec2(id.x*.31+sd*3.,7.))));wn=mix(wn,sc*(.6+.9*h2(vec2(floor(id.x/3.),sd*77.)))*1.0,shop*.75);
     vec3 nc=mix(wall,wn,win);
     float pk=fract(sd*17.3);vec3 al=pk<.22?vec3(.58,.55,.50):pk<.40?vec3(.60,.45,.30):pk<.55?vec3(.42,.19,.13):pk<.74?vec3(.70,.69,.66):pk<.88?vec3(.24,.28,.33):vec3(.52,.36,.27);
     al*=.86+.22*fbm(vec2(u,v)*.6+sd*9.);al*=mix(1.,.80,pier*.0+smoothstep(.0,.06,.06-min(pw,1.-pw))*pier);float ao=mix(.42,1.,smoothstep(0.,9.,v))*(.8+.2*smoothstep(0.,.3,vL.y/vSz.y));
     vec3 dw=sunlit(al,vN,vW,ao);dw*=1.+sill*.5;float ins=(1.-smoothstep(mrg.y,mrg.y+.10,1.-f.y))*(1.-lod);
     vec3 gl=mix(vec3(.018,.024,.030)+rm*.05*uAmb,env*mix(.95,.62,uDay)*mix(vec3(1.),vec3(1.,.95,.86),uDay),clamp(.20+fr*1.25+glass*.16,0.,1.));gl+=uSunC*pow(max(dot(rf,uSun),0.),220.)*3.*shd(vW,vN);gl+=lit*on*(.10+.9*uDusk)*(1.-uDay*.8);gl*=1.-.45*ins;gl=mix(gl,(sc*.35+rm*.3)*uAmb*1.6,shop*.5);
     vec3 dc2=mix(dw,gl,win);col=mix(nc,dc2,clamp(uDay+uDusk*.85,0.,1.));if(vS<0.)col=mix(body*.35,sunlit(vec3(.34),vN,vW,1.),clamp(uDay+uDusk,0.,1.));
     float top=vSz.y;col*=mix(.2,1.,smoothstep(0.,.6,vR));}
   col=fog(col,vW);gl_FragColor=vec4(col,1.);}`});
 const mir=new THREE.Mesh(geo,bMat(true));mir.frustumCulled=false;mir.renderOrder=0;scene.add(mir);
 const bld=new THREE.Mesh(geo,bMat(false));bld.frustumCulled=false;bld.renderOrder=2;scene.add(bld);
 /* ---- wet ground: glossy sheet over the mirrored city ---- */
 const gm=new THREE.ShaderMaterial({uniforms:{...U,die:{value:die.map},uPl:{value:PLAZAS.map(p=>new THREE.Vector4(...p))},uIs:{value:ISLES.map(p=>new THREE.Vector4(...p))}},transparent:true,vertexShader:`varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  fragmentShader:COMMON+LANDF+`varying vec3 vW;uniform sampler2D die;
  void main(){if(uPass>.5){gl_FragColor=vec4(1.);return;}vec2 p=vW.xz;vec3 V=normalize(vW-uCam);float dist=length(vW-uCam);
   vec2 g=abs(fract(p/20.+.5)-.5)*20.;float ave=(p.y<-556.||p.y>318.)?99.:abs(p.x);float ld=land(p);float isl=max(step(p.y,-1016.),step(330.,p.y));float ind=step(length(p-vec2(${INDIA[0].toFixed(1)},${INDIA[1].toFixed(1)})),${(INDIA[2]-14).toFixed(1)});float twr=max(isl*step(length(p-vec2(0.,${TOWER_Z.toFixed(1)})),175.),ind);float pt=0.,pr=0.;for(int k=0;k<${PN};k++){float e=uPl[k].z-length(p-uPl[k].xy);if(e>0.){pt=uPl[k].w;pr=e;}}float cc=0.;${CORE_CLEAR.map(([x,z,q])=>`cc=max(cc,step(length(p-vec2(${x.toFixed(1)},${z.toFixed(1)})),${q.toFixed(1)}));`).join("")}float road=max(max(1.-smoothstep(1.35,1.5,g.x),1.-smoothstep(1.35,1.5,g.y)),1.-smoothstep(8.2,8.4,ave));
   float n=fbm(p*.9),gr=ns(p*14.);vec3 asp=vec3(.017,.018,.021)*(.7+.6*gr*exp(-dist*.02));
   float slush=smoothstep(.50,.72,fbm(p*.55+3.));vec3 walk=mix(vec3(.040,.042,.05),vec3(.15,.17,.215),slush);
   if(pt>.5||cc>.5||(isl>.5&&twr<.5))road=ave<8.4&&pt<.5&&cc<.5&&isl<.5?road:0.;slush*=uSnow;walk=mix(vec3(.040,.042,.05),vec3(.15,.17,.215),slush);vec3 c=mix(walk,asp,road);
   float aw=fwidth(p.x)*1.;float dash=step(.45,fract(p.y/6.));float ln=(1.-smoothstep(.07,.07+aw,abs(ave-4.2)))*dash+(1.-smoothstep(.06,.06+aw,abs(ave-.22)));
   float cross=step(1.9,g.y)*step(g.y,3.4)*step(.5,fract(p.x*.8))*step(ave,8.);float inter=1.-smoothstep(1.5,3.6,g.y);
   vec3 paint=vec3(.17,.16,.14);if(ave<8.3)c=mix(c,paint,max(ln*(1.-inter),cross)*.75*(1.-smoothstep(120.,260.,dist)));
   /* street lamps every 20 m, both kerbs */
   vec2 lp=vec2(ave-9.3,(fract(p.y/20.)-.5)*20.);float pool=exp(-dot(lp,lp)*.030);vec2 l2=(fract(p/20.)-.5)*20.;float p2=exp(-(pow(10.-abs(l2.x),2.)+pow(10.-abs(l2.y),2.))*.05);
   vec3 lamp=vec3(1.,.63,.33);c+=(c+vec3(.006))*lamp*(pool*6.5*step(-556.,p.y)+p2*4.*step(pt,.5)*(1.-isl*(1.-twr)));
   /* daylight, lawns, plazas, beaches */
   float gn=fbm(p*.22),g3=mix(ns(p*3.),ns(vec2(p.x*14.,p.y*5.)),exp(-dist*.02));vec3 gA=mix(vec3(.10,.19,.045),vec3(.22,.30,.085),gn)*(.8+.4*g3);gA*=.9+.1*sin(p.x*.8);vec2 pq=p/2.4;pq.x+=.5*mod(floor(pq.y),2.);vec2 pid=floor(pq);vec2 tl=abs(fract(pq)-.5);float jt=smoothstep(.465,.492,max(tl.x,tl.y))*exp(-dist*.014);vec3 pA=vec3(.33,.305,.27)*(.80+.30*h2(pid*.37+2.))*(.80+.36*fbm(p*.35))*(.93+.14*ns(p*9.));pA*=mix(1.,.55,jt);
   vec3 al=mix(vec3(.46,.45,.43)*(.9+.15*gr),vec3(.12,.122,.13)*(.8+.4*gr),road);al=mix(al,vec3(.78,.76,.70),ave<8.3&&p.y>-556.?max(ln*(1.-inter),cross)*.85*(1.-smoothstep(160.,320.,dist)):0.);
   float gr2=(pt>.5&&pt<1.5?1.:0.);gr2=max(gr2,isl*(1.-twr));float pv=max(step(1.5,pt)*step(pt,2.5),cc);float bank=(1.-smoothstep(10.,16.,ld))*(1.-road)*(1.-isl);gr2=max(gr2,bank);
   al=mix(al,al*vec3(1.12,.98,.80),ind*(1.-road));al=mix(al,gA,gr2*(1.-pv));al=mix(al,pA,pv);al=mix(al,vec3(.66,.55,.38)*(.9+.15*gr),(1.-smoothstep(3.5,6.5,ld))*max(isl,bank));al=mix(al,vec3(.66,.70,.77)*(.9+.2*fbm(p*.9)),smoothstep(.20,.42,fbm(p*.3+3.))*uSnow*(1.-road*.7));
   c=mix(c,mix(vec3(.012,.018,.012),vec3(.02,.021,.024),pv)*(1.+gn)+al*lamp*.05*(pv+.35*gr2)+al*uSnow*vec3(.05,.06,.09),max(gr2,pv));
   c=mix(c,sunlit(al,vec3(0,1,0),vec3(p.x,0.,p.y),1.),clamp(uDay+uDusk,0.,1.));
   float wet=road*(1.-smoothstep(.40,.66,n)*.75);float fr=.10+.90*pow(1.-max(-V.y,0.),3.2);
   float al2=1.-wet*fr*.80*(1.-uDay)*(1.-max(gr2,pv));al2=mix(1.,al2,uM);
   /* river, sea and the festival lake */
   float wat=max(1.-smoothstep(-.6,.4,ld),step(2.5,pt)*smoothstep(.0,1.,pr));if(wat>0.&&uM>.4){float fd=exp(-dist*.006);vec2 w1=p*.16+uT*vec2(.20,.11),w2=p*.43-uT*vec2(.17,.27);vec2 gd=vec2(ns(w1+vec2(.15,0.))-ns(w1-vec2(.15,0.)),ns(w1+vec2(0.,.15))-ns(w1-vec2(0.,.15)))*1.1+vec2(ns(w2+vec2(.2,0.))-ns(w2-vec2(.2,0.)),ns(w2+vec2(0.,.2))-ns(w2-vec2(0.,.2)))*.7;vec3 N=normalize(vec3(-gd.x*(.10+.32*fd),1.,-gd.y*(.10+.32*fd)));
     vec3 rf=reflect(V,N);rf.y=abs(rf.y);float F=.03+.97*pow(1.-max(dot(-V,N),0.),5.);vec3 deep=mix(vec3(.004,.010,.018),vec3(.018,.10,.13),clamp(uDay+uDusk*.4,0.,1.));float sh=smoothstep(-16.,-.5,ld)*step(pt,2.5);deep=mix(deep,vec3(.10,.30,.29)*uDay+vec3(.01,.02,.025),sh*.6);
     vec3 wc=mix(deep*(.55+.6*uAmb.b),sky(rf),F);wc+=uSunC*(pow(max(dot(rf,uSun),0.),260.)*9.+pow(max(dot(rf,uSun),0.),22.)*.18*(uDay+uDusk));float fm=smoothstep(-2.6,-.4,ld+sin(uT*.8+gn*20.)*.7)*step(ld,.4);wc=mix(wc,vec3(.8)*(uAmb+uSunC*.4),fm*.5*ns(p*1.4+uT*.3)*step(pt,2.5));
     c=mix(c,wc,wat);al2=mix(al2,1.-.55*F-.12*fd,wat);}
   vec3 dc=texture2D(die,vec2(p.x/240.+.5,.5-p.y/240.)).rgb*.62;float in1=step(max(abs(p.x),abs(p.y)),120.);
   c=mix(dc*in1*(1.+uDay*1.1),c,smoothstep(.1,.5,uM));vec3 f=fog(c,vW);float fa=clamp(length(f-c)*4.,0.,1.);gl_FragColor=vec4(f,mix(al2,1.,fa*smoothstep(150.,420.,dist)));}`});
 const gnd=new THREE.Mesh(new THREE.PlaneGeometry(6400,6400),gm);gnd.rotation.x=-Math.PI/2;gnd.renderOrder=1;scene.add(gnd);
 /* ---- sky, stars, aurora ---- */
 const sk=new THREE.Mesh(new THREE.SphereGeometry(1400,48,32),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
  fragmentShader:COMMON+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(d);if(d.y>0.){vec2 q=d.xz/(d.y+.25);vec2 sg=floor(q*150.);float s=h2(sg);vec2 sf=fract(q*150.)-.5;c+=(1.-uDay)*(1.-uDusk*.8)*step(.9972,s)*exp(-dot(sf,sf)*26.)*(.5+.5*sin(uT*2.+s*900.))*smoothstep(.08,.4,d.y)*.9;
   vec3 au=vec3(0.);for(int i=0;i<18;i++){float fi=float(i)/18.;float h=.62+fi*.75;vec2 p=d.xz/(d.y+.12)*h;float w=fbm(p*vec2(1.1,.55)+vec2(uT*.018,uT*.008));float band=exp(-pow((w-.50)*30.,2.));float ray=.55+.45*ns(vec2(p.x*9.+w*7.,uT*.25));au+=mix(vec3(.10,1.,.50),vec3(.52,.22,.95),fi)*band*ray*(1.-fi*.75);}
   c+=(1.-uDay)*(1.-uDusk)*au*.085*smoothstep(.0,.13,d.y)*(1.-smoothstep(.65,1.,d.y));
   float md=max(dot(d,uSun),0.);c+=uSunC*(smoothstep(.99965,.99985,md)*16.+pow(md,900.)*1.6+pow(md,40.)*.14+pow(md,6.)*.05);
   if(d.y>.015){vec2 k=d.xz/(d.y+.10)*1.35+uT*vec2(.006,.002);float n=fbm(k*.9),n2=fbm(k*.9+uSun.xz*.16);float cv=smoothstep(.47,.72,n+.10*fbm(k*4.));float lt=clamp(.62+(n-n2)*3.6,0.,1.3);vec3 cc=mix(uAmb*.95,uSunC*.62+uAmb*.75,lt);cc=mix(cc,cc*vec3(1.2,.72,.62)+vec3(.12,.02,.03),uDusk);float a=cv*smoothstep(.015,.14,d.y)*clamp(uDay+uDusk*.9,0.,1.)*.92;c=mix(c,cc,a);}}gl_FragColor=vec4(c,1.);}`}));sk.frustumCulled=false;sk.renderOrder=-5;scene.add(sk);
 /* ---- cars ---- */
 {const M=640,g=new THREE.InstancedBufferGeometry(),b=new THREE.BoxGeometry(1,1,1);b.translate(0,.5,0);g.index=b.index;g.setAttribute("position",b.attributes.position);g.setAttribute("normal",b.attributes.normal);const a=new Float32Array(M*4);
  for(let i=0;i<M;i++){const av=i<380;const dir=rnd()<.5?-1:1;const lane=av?dir*(rnd()<.5?2.2:6.2):(Math.floor(rr(-6,7))*T+dir*.72);a.set([lane,rnd()*1600,av?dir:dir*2,rr(7,14)],i*4)}g.setAttribute("a",new THREE.InstancedBufferAttribute(a,4));g.instanceCount=M;
  const vs=`attribute vec4 a;uniform float uT,uM;varying vec3 vP,vN,vW;varying float vM;float s1(float x){return x<0.?-1.:1.;}
   vec3 car(vec3 p){float dir=s1(a.z);float L=fract((a.y+uT*a.w)/600.)*600.-330.;vec3 q=p;if(abs(a.z)<1.5){float s=fract((a.y+uT*a.w)/790.)*790.;q.z*=-dir;q.x*=-dir;return vec3(a.x+q.x,q.y,(dir>0.?232.-s:-558.+s)+q.z);}return vec3(L*dir+q.z*-dir*-1.,q.y,a.x+q.x);}`;
  const cm=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs+`varying float vK;void main(){vK=a.w*7.3+a.y;vP=position;vN=normal;vec3 p=position*vec3(1.75,1.35,4.3);if(position.y>.5){p.z*=.62;p.x*=.9;}vW=car(p);vW.y+=.2;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);if(uM<.6)gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:COMMON+`varying vec3 vP,vN,vW;varying float vK;void main(){if(uPass>.5){gl_FragColor=vec4(1.);return;}vec3 c=vec3(.03)+sky(vec3(0,1,0))*2.*max(vN.y,0.);float ci=h1(vK);vec3 ca=ci<.3?vec3(.75):ci<.5?vec3(.05,.055,.06):ci<.65?vec3(.5,.04,.03):ci<.8?vec3(.05,.13,.35):ci<.9?vec3(.75,.45,.05):vec3(.32,.33,.35);if(vP.y>.58&&abs(vN.y)<.5)ca=vec3(.03,.04,.05);c=mix(c,sunlit(ca,vN,vW,1.)+sky(reflect(normalize(vW-uCam),vN))*.12,clamp(uDay+uDusk,0.,1.));if(vP.y>.35&&vP.y<.55&&abs(vP.x)>.24){if(vN.z>.5)c+=vec3(9.,8.,6.4)*(1.-uDay*.93);if(vN.z<-.5)c+=vec3(6.,.25,.12)*(1.-uDay*.9);}gl_FragColor=vec4(fog(c,vW),1.);}`});
  const cars=new THREE.Mesh(g,cm);cars.frustumCulled=false;cars.renderOrder=2;scene.add(cars);
  /* light streaks on wet road */
  const g2=new THREE.InstancedBufferGeometry(),pl=new THREE.PlaneGeometry(1,1);g2.index=pl.index;g2.setAttribute("position",pl.attributes.position);g2.setAttribute("a",g.attributes.a);g2.instanceCount=M;
  const gl=new THREE.Mesh(g2,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:vs+`void main(){vP=position;float k=position.y;vW=car(vec3(position.x*3.4,.05,2.+(k+.5)*11.));gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);if(uM<.6)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:`uniform float uDay,uPass;varying vec3 vP;void main(){if(uPass>.5||uDay>.6)discard;float y=vP.y+.5;float a=exp(-pow(vP.x*4.,2.))*pow(1.-y,2.);gl_FragColor=vec4(vec3(1.,.88,.68)*a*.30,1.);}`}));gl.frustumCulled=false;gl.renderOrder=3;scene.add(gl)}
 /* ---- lamp posts ---- */
 {const pts=[];for(let z=-550;z<=250;z+=20)for(const s of [-1,1])pts.push(s*8.1,6.4,z+10);const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
  scene.add(Object.assign(new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`uniform float uM,uDay;void main(){vec4 m=viewMatrix*vec4(position,1.);gl_PointSize=clamp(1500./-m.z,2.,190.)*step(.7,uM)*step(uDay,.5);gl_Position=projectionMatrix*m;}`,fragmentShader:`void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float a=.10*pow(max(1.-d,0.),2.5)+2.6*exp(-d*d*420.);gl_FragColor=vec4(vec3(1.,.70,.40)*a,1.);}`})),{frustumCulled:false,renderOrder:4}));
  const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.09,6.4,8),new THREE.MeshBasicMaterial({color:0x07080a}),pts.length/3),arm=new THREE.InstancedMesh(new THREE.BoxGeometry(1.3,.09,.12),pole.material,pts.length/3);const m=new THREE.Matrix4();
  for(let i=0;i<pts.length/3;i++){const s=Math.sign(pts[i*3]);pole.setMatrixAt(i,m.makeTranslation(pts[i*3]+s*1.1,3.2,pts[i*3+2]));arm.setMatrixAt(i,m.makeTranslation(pts[i*3]+s*.5,6.45,pts[i*3+2]))}pole.frustumCulled=arm.frustumCulled=false;pole.renderOrder=arm.renderOrder=2;const gg=new THREE.Group();gg.add(pole,arm);scene.add(gg);U._poles=gg}
 /* ---- trees ---- */
 {const tr=[];const tryT=(x,z,s)=>{if(water(x,z)<4)return;tr.push([x,z,s,rnd()])};
  for(const [x,z,q,ty] of PLAZAS){if(ty===3)continue;const n=ty===1?70:26;for(let i=0;i<n;i++){const a=rnd()*6.283,d=q*(ty===1?rr(.72,1.04):rr(.92,1.06));if(ty===1&&Math.sin(a)>.55)continue;tryT(x+Math.cos(a)*d,z+Math.sin(a)*d,rr(.8,1.5))}}
  for(let i=0;i<900;i++){const x=rr(-560,560),z=-480+34*Math.sin(x*.007)+(rnd()<.5?-1:1)*rr(49,58);if(Math.abs(x)>13)tryT(x,z,rr(.8,1.7))}
  const pm=[];const palm=(x,z)=>pm.push([x,z,rr(.8,1.25),rnd()]);
  for(const [x,z,q,ty] of ISLES)for(let i=0;i<(ty>7?130:80);i++){const a=rnd()*6.283,d=q*rr(ty===9?.88:ty===8?.90:ty===7?.55:.80,.95),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(Math.sin(a)>.35&&ty!==9&&ty!==8)continue;if(ty===7||(ty===8&&rnd()<.8)){if(!clearAt(X,Z,2)&&water(X,Z)>5)palm(X,Z)}else tryT(X,Z,rr(.9,1.7))}
  for(const [k,n,q] of [["plug",16,72],["shops",9,38],["charusat",14,62],["ceq",22,60]])for(let i=0;i<n;i++){const a=rr(-3.3,.15);palm(C[k][0]+Math.cos(a)*q,C[k][1]+Math.sin(a)*q)}
  for(let z=-420;z<240;z+=10)for(const s of [-1,1])if(z%20&&Math.abs(z)>12)tryT(s*9.9,z,rr(.45,.6));
  const lt=(()=>{const c=document.createElement("canvas");c.width=512;c.height=256;const x=c.getContext("2d");let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
   for(let i=0;i<46;i++){const a=rn()*6.283,q=Math.sqrt(rn())*92;x.save();x.translate(128+Math.cos(a)*q,128+Math.sin(a)*q);x.rotate(rn()*6.283);const v=130+rn()*125|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.moveTo(0,-24);x.quadraticCurveTo(13,-4,0,22);x.quadraticCurveTo(-13,-4,0,-24);x.fill();x.strokeStyle=`rgb(${v*.7|0},${v*.7|0},${v*.7|0})`;x.lineWidth=1.5;x.beginPath();x.moveTo(0,-20);x.lineTo(0,20);x.stroke();x.restore()}
   x.fillStyle="#999";x.fillRect(260,125,248,6);for(let i=0;i<34;i++)for(const s of [-1,1]){const u=i/33,X=264+u*240,L=112*Math.sin(.35+u*2.6)*.95+10;const v=130+rn()*110|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.moveTo(X,126);x.lineTo(X+30,128+s*L);x.lineTo(X+9,128);x.fill()}
   const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
  const build=(P,Nn,Uv,K,list)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(Uv,2));g.setAttribute("k",new THREE.Float32BufferAttribute(K,1));g.setAttribute("a",new THREE.InstancedBufferAttribute(new Float32Array(list.flat()),4));g.instanceCount=list.length;return g};
  const tube=(P,Nn,Uv,K,pts,n=7)=>{for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){const q=(k,l)=>{const a=(l%n)/n*6.283,[x,y,z,w]=pts[k];return [x+Math.cos(a)*w,y,z+Math.sin(a)*w,Math.cos(a),0,Math.sin(a)]};for(const [k,l] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){const v=q(k,l);P.push(v[0],v[1],v[2]);Nn.push(v[3],v[4],v[5]);Uv.push(l/n,k);K.push(-1)}}};
  const card=(P,Nn,Uv,K,c,ax,ay,n,u0,u1,kk)=>{const v=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const [i,j] of v){P.push(c.x+ax.x*i+ay.x*j,c.y+ax.y*i+ay.y*j,c.z+ax.z*i+ay.z*j);Nn.push(n.x,n.y,n.z);Uv.push(i<0?u0:u1,j*.5+.5);K.push(kk)}};
  const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const leafM=(palm)=>new THREE.ShaderMaterial({uniforms:{...U,lt:{value:lt}},side:THREE.DoubleSide,vertexShader:`attribute float k;attribute vec4 a;uniform float uT,uM;uniform vec3 uCam;varying vec2 vU;varying vec3 vW,vN,vO;varying float vK,vR;void main(){vU=uv;vK=k;vR=a.w;vO=position;float s=a.z*smoothstep(.6,1.,uM);float c=cos(a.w*6.28),n=sin(a.w*6.28);mat2 M=mat2(c,n,-n,c);vec3 p=position*s;p.xz=M*p.xz;vN=normal;vN.xz=M*vN.xz;float w=max(position.y-2.,0.);p.x+=sin(uT*1.1+a.x*.3+position.y*.5)*.035*w*s;p.y+=sin(uT*2.7+position.x*3.+a.y)*.03*step(0.,k);vW=p+vec3(a.x,0.,a.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
    float d=distance(vec3(a.x,5.,a.y),uCam);if(k>1.-smoothstep(150.,700.,d)*.72&&k>0.)gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:COMMON+`uniform sampler2D lt;varying vec2 vU;varying vec3 vW,vN,vO;varying float vK,vR;void main(){vec4 tx=texture2D(lt,vU);if(vK>=0.&&tx.a<.42)discard;if(uPass>.5){gl_FragColor=vec4(1.);return;}vec3 N=normalize(vN);float far=smoothstep(90.,320.,distance(vW,uCam));float lv=mix(tx.r,.72,far*.7);vec3 V=normalize(vW-uCam);
    vec3 al,lc=mix(vec3(.040,.095,.018),vec3(.155,.215,.040),fract(vR*7.)*.7+.3*fract(vK*13.));${palm?"lc=mix(vec3(.055,.105,.020),vec3(.15,.19,.045),fract(vR*7.));":""}
    if(vK<0.){float br=ns(vec2(vU.x*18.,vO.y*5.));al=mix(vec3(.11,.08,.055),vec3(.27,.21,.155),br)*${palm?"(.8+.25*sin(vO.y*9.))":"1."};}else al=lc*(.45+.95*lv);
    al=mix(al,vec3(.80,.84,.9),uSnow*smoothstep(.15,.75,N.y+lv*.35-.1)*.85);float ao=vK<0.?.75:mix(.38,1.,smoothstep(2.4,7.4,vO.y));if(vK>=0.)ao*=.62+.38*smoothstep(-.4,.7,N.y);
    float tr=vK<0.?0.:pow(max(dot(V,uSun),0.),2.)*.9+.22;vec3 nt=al*(vec3(.05,.06,.09)+vec3(1.,.62,.32)*.38*exp(-vW.y*.18));vec3 d=sunlit(al,N,vW,ao)+al*vec3(1.25,1.15,.45)*uSunC*tr*.42*shd(vW,N)*ao;gl_FragColor=vec4(fog(mix(nt,d,clamp(uDay+uDusk,0.,1.)),vW),1.);}`});
  {const P=[],N=[],Q=[],K=[];tube(P,N,Q,K,[[0,0,0,.42],[.03,.5,0,.30],[.06,2,.03,.24],[0,3.6,0,.19],[.05,5.6,0,.08]]);for(const [x,y,z] of [[1.3,4.6,.5],[-1.2,4.8,-.6],[.3,5,1.2],[-.2,5.4,-1.1]])tube(P,N,Q,K,[[0,2.6,0,.13],[x,y,z,.04]],5);
   const bl=[[0,5.3,0,2.35],[1.35,4.3,.6,1.65],[-1.25,4.5,-.65,1.7],[.15,6.8,-.2,1.6],[-.4,4.2,1.35,1.45],[.6,4.6,-1.4,1.45]];const n=170;for(let i=0;i<n;i++){const b=bl[i%6],a=rnd()*6.283,cy=rnd()*2-1,sy=Math.sqrt(1-cy*cy),d=v3(Math.cos(a)*sy,cy,Math.sin(a)*sy),q=b[3]*(.62+.42*rnd());const c=v3(b[0],b[1],b[2]).addScaledVector(d,q);const ax=v3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),nn=d.clone().addScaledVector(v3(rnd()-.5,rnd()-.5,rnd()-.5),.9).normalize();ax.addScaledVector(nn,-ax.dot(nn)).normalize();const ay=nn.clone().cross(ax),sz=rr(.62,.98);card(P,N,Q,K,c,ax.multiplyScalar(sz),ay.multiplyScalar(sz),d.lerp(v3(0,1,0),.18).normalize(),0,.5,(i+.5)/n)}
   const m=new THREE.Mesh(build(P,N,Q,K,tr),leafM(false));m.frustumCulled=false;m.renderOrder=2;scene.add(m)}
  {const P=[],N=[],Q=[],K=[];const tp=[];for(let i=0;i<=7;i++)tp.push([Math.pow(i/7,2)*1.1,i*1.28,0,.34-.022*i]);tube(P,N,Q,K,tp,8);const top=v3(1.1,8.96,0);for(let i=0;i<13;i++){const a=i/13*6.283+rnd()*.3,dr=v3(Math.cos(a),0,Math.sin(a)),sd=v3(-dr.z,0,dr.x),up0=rr(.35,.95);let c=top.clone();const seg=5,L=.92;for(let j=0;j<seg;j++){const an=up0-j*.42,dd=dr.clone().multiplyScalar(Math.cos(an)).add(v3(0,Math.sin(an),0)),c2=c.clone().addScaledVector(dd,L);const w=1.05*[.75,1,1,.85,.55][j],n=sd.clone().cross(dd).multiplyScalar(-1);if(n.y<0)n.negate();const u0=.51+j/seg*.485,u1=.51+(j+1)/seg*.485;const a1=c.clone().addScaledVector(sd,-w),a2=c.clone().addScaledVector(sd,w),b1=c2.clone().addScaledVector(sd,-w),b2=c2.clone().addScaledVector(sd,w);for(const [v,u,t] of [[a1,u0,0],[b1,u1,0],[b2,u1,1],[a1,u0,0],[b2,u1,1],[a2,u0,1]]){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);Q.push(u,t);K.push(.05+i*.02)}c=c2}}
   const m=new THREE.Mesh(build(P,N,Q,K,pm),leafM(true));m.frustumCulled=false;m.renderOrder=2;scene.add(m)}}
 /* ---- cloud banks over the ocean ---- */
 {const L=[];for(let k=0;k<26;k++){const cx=rr(-520,520),cy=rr(66,150),cz=rr(360,700),S=rr(14,34);for(let i=0;i<13;i++){const a=rnd()*6.283,q=Math.pow(rnd(),.7);L.push([cx+Math.cos(a)*q*S*1.7,cy+rnd()*S*.55*(1-q*.7),cz+Math.sin(a)*q*S*.9,S*rr(.45,.85)*(1-q*.35)])}}L.sort((a,b)=>a[2]-b[2]);
  const g=new THREE.InstancedBufferGeometry(),pl=new THREE.PlaneGeometry(2,2);g.index=pl.index;g.setAttribute("position",pl.attributes.position);g.setAttribute("a",new THREE.InstancedBufferAttribute(new Float32Array(L.flat()),4));g.instanceCount=L.length;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute vec4 a;uniform float uT;varying vec2 q;varying vec3 vW;varying float s,ds;void main(){q=position.xy;s=a.x;vec3 c=a.xyz+vec3(mod(uT*1.2,40.)*0.,0.,0.);vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*a.w;ds=-v.z;vW=c+vec3(0.,position.y*a.w,0.);gl_Position=projectionMatrix*v;}`,fragmentShader:COMMON+`varying vec2 q;varying vec3 vW;varying float s,ds;void main(){if(uPass>.5)discard;float r=length(q);float n=fbm(q*2.1+s+uT*.02);float a=smoothstep(1.,.25,r+(n-.45)*.95)*.62;a*=smoothstep(6.,42.,ds)*uM*clamp(uDay+uDusk,0.,1.);if(a<.01)discard;float l=clamp(.55+q.y*.45+(n-.5)*.9+uSun.y*.1,0.,1.2);vec3 c=mix(uAmb*1.05,uSunC*.50+uAmb*.75,l);gl_FragColor=vec4(fog(c,vW),a);}`}));m.frustumCulled=false;m.renderOrder=8;scene.add(m)}
 /* ---- birds, daytime only ---- */
 {const n=70,g=new THREE.InstancedBufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute([0,0,.35, -.9,0,-.1, 0,0,-.25, 0,0,.35, 0,0,-.25, .9,0,-.1],3));const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=rnd();g.setAttribute("a",new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 a;uniform float uT,uDay;uniform vec3 uCam;void main(){float f=floor(a.x*5.);float w=uT*(.10+.02*f)+f*1.7+a.y*.35;vec3 c=vec3(sin(w)*(70.+f*20.),18.+f*7.+a.z*9.+sin(uT*.6+f)*4.,-95.+cos(w)*46.);c+=vec3(uCam.x,max(uCam.y,20.),uCam.z);vec3 d=normalize(vec3(cos(w),0.,-sin(w)*.65));vec3 r=vec3(-d.z,0.,d.x);float fl=sin(uT*9.+a.w*30.)*.55*step(.1,abs(position.x));vec3 p=c+(d*position.z+r*position.x+vec3(0.,fl*abs(position.x),0.))*1.15;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(uDay<.25)gl_Position=vec4(2.);}`,fragmentShader:`uniform float uPass;void main(){if(uPass>.5)discard;gl_FragColor=vec4(.05,.055,.065,1.);}`}));m.frustumCulled=false;m.renderOrder=3;scene.add(m)}
 /* ---- snow ---- */
 {const M=9000,a=new Float32Array(M*3);for(let i=0;i<M*3;i++)a[i]=rnd();const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(a,3));
  const s=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`uniform float uT,uM,uSnow;uniform vec3 uCam;varying float vA;void main(){vec3 B=vec3(70.,46.,70.);vec3 p=position*B+vec3(sin(uT*.5+position.x*40.)*1.2+uT*1.1,-uT*(2.2+position.x*1.6),cos(uT*.4+position.z*30.)*1.2);p=mod(p-uCam+B*.5,B)-B*.5+uCam;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;gl_PointSize=clamp(74./d,1.,15.);vA=uSnow*smoothstep(.8,4.,d)*(1.-smoothstep(20.,35.,d))*smoothstep(.6,1.,uM)*.62;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.72,.78,.92),vA*(1.-smoothstep(.1,1.,d)));}`}));s.frustumCulled=false;s.renderOrder=9;scene.add(s)}
 /* ---- two-tower retrieval: matches arc across the avenue ---- */
 {const g=new THREE.Group();for(let i=0;i<30;i++){const y0=rr(26,98),y1=rr(26,98),z0=38+rr(-7,7),z1=38+rr(-7,7);const c=new THREE.CatmullRomCurve3([new THREE.Vector3(-12.4,y0,z0),new THREE.Vector3(-5,(y0*2+y1)/3+3.5,z0),new THREE.Vector3(5,(y0+y1*2)/3+3.5,z1),new THREE.Vector3(12.4,y1,z1)]);
   const m=new THREE.Mesh(new THREE.TubeGeometry(c,50,.055,6),new THREE.ShaderMaterial({uniforms:{...U,s:{value:rnd()},hue:{value:i%6===0?1:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT,s,hue,uM;varying vec2 vU;void main(){float x=fract(uT*(.16+s*.16)+s*7.);float d=vU.x-x*1.4+.2;float p=exp(-d*d*90.)+.0;float tail=smoothstep(-.35,0.,d)*step(d,0.);vec3 c=mix(vec3(.35,.72,1.),vec3(1.,.42,.12),hue);gl_FragColor=vec4(c*(p*7.+tail*1.1+.22)*smoothstep(.75,1.,uM),1.);}`}));m.renderOrder=5;g.add(m)}scene.add(g)}
 /* ---- neon ---- */
 const signs=[];
 function neon(w,h,px,draw,pos,ry,frames=1){const c=document.createElement("canvas");c.width=w*px;c.height=h*px*frames;const x=c.getContext("2d");x.lineCap=x.lineJoin="round";for(let f=0;f<frames;f++){x.save();x.translate(0,f*h*px);draw(x,w*px,h*px,f);x.restore()}
  const t=free(new THREE.CanvasTexture(shrink(c,frames>1?1536:768)));t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=8;const G=new THREE.Group();G.position.set(...pos);G.rotation.y=ry;
  const back=new THREE.Mesh(new THREE.BoxGeometry(w+.5,h+.5,.35),new THREE.MeshBasicMaterial({color:0x050608}));back.position.z=-.25;back.renderOrder=2;G.add(back);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.ShaderMaterial({uniforms:{...U,t:{value:t},fr:{value:frames},pw:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D t;uniform float uT,fr,pw,uDay,uPass;varying vec2 vU;void main(){float f=floor(mod(uT*2.6,fr));vec2 u=vec2(vU.x,(vU.y+fr-1.-f)/fr);vec3 c=texture2D(t,u).rgb;vec3 g=vec3(0.);for(int i=1;i<5;i++)g+=textureLod(t,u,float(i)+1.5).rgb;float fl=.93+.07*step(.06,fract(sin(floor(uT*17.))*43758.5));if(uPass>.5)discard;gl_FragColor=vec4((c*c*5.+c*.9+g*.17)*fl*pw*mix(1.,.62,uDay),1.);}`}));m.renderOrder=5;G.add(m);if(ry===0||Math.abs(ry)<2)scene.add(G);G.userData.neon=1;signs.push(G);return G}
 const tube=(x,col,lw,f)=>{x.strokeStyle=col;x.lineWidth=lw;x.beginPath();f(x);x.stroke()};
 const fighter=(x,cx,by,s,dir,pose,col)=>{const P=(a,b)=>[cx+a*s*dir,by-b*s];const L=pts=>tube(x,col,s*.12,x=>pts.forEach((p,i)=>i?x.lineTo(...P(...p)):x.moveTo(...P(...p))));
  const [hx,hy]=P(pose==="hit"?-.35:.12,3.15);tube(x,col,s*.12,x=>x.arc(hx,hy,s*.34,0,7));const sh=pose==="hit"?[-.25,2.6]:[.08,2.6],hip=[-.05,1.45];L([sh,hip]);L([hip,[.75,.75],[.62,0]]);L([hip,[-.62,.72],[-.95,0]]);
  if(pose==="strike"){L([sh,[.75,2.5],[1.75,2.55]]);L([sh,[-.3,2.0],[.3,1.8]])}else if(pose==="parry"){L([sh,[.65,2.2],[.75,3.1]]);L([sh,[.35,1.9],[.95,2.25]])}else if(pose==="hit"){L([sh,[-.9,2.2],[-1.2,2.8]]);L([sh,[.4,2.1],[.8,1.7]])}else{L([sh,[.45,2.0],[.95,2.55]]);L([sh,[.2,1.85],[.7,2.1]])}};
 const S=makeLand({scene,U,COMMON,neon,tube,fighter,rnd,rr,R});
 /* ---- the name tower ---- */
 const FW=86,FH=120,COLS=86,ROWS=80;const tb=new THREE.Mesh(new THREE.BoxGeometry(FW+1.6,FH+7,40),new THREE.MeshBasicMaterial({color:0x08090d}));tb.position.set(0,(FH+7)/2,TOWER_Z-20.3);tb.renderOrder=2;scene.add(tb);
 const tcv=document.createElement("canvas");tcv.width=COLS;tcv.height=ROWS;const tt=new THREE.CanvasTexture(tcv);tt.magFilter=tt.minFilter=THREE.NearestFilter;tt.generateMipmaps=false;
 const FONT={A:"7e1111117e",B:"7f49494936",C:"3e41414122",D:"7f4141413e",E:"7f49494941",F:"7f09090901",G:"3e41495132",H:"7f0808087f",I:"00417f4100",J:"2040413f01",K:"7f08142241",L:"7f40404040",M:"7f020c027f",N:"7f0408107f",O:"3e4141413e",P:"7f09090906",Q:"3e4151215e",R:"7f09192946",S:"4649494931",T:"01017f0101",U:"3f4040403f",V:"1f2040201f",W:"3f4038403f",X:"6314081463",Y:"0708700807",Z:"6151494543","0":"3e5149453e","1":"00427f4000","2":"4261514946","3":"2141454b31","4":"1814127f10","5":"2745454539","6":"3c4a494930","7":"0171090503","8":"3649494936","9":"064949291e","-":"0808080808",".":"0060600000","&":"3649552250","!":"00005f0000"," ":"0000000000"};
 /* ---- the sun, and the shadows it drags across the map ---- */
 const shRT=new THREE.WebGLRenderTarget(SHADOW,SHADOW,{depthTexture:new THREE.DepthTexture(SHADOW,SHADOW,THREE.UnsignedIntType)});const shCam=new THREE.OrthographicCamera(-1,1,1,-1,1,1400);U.uSh.value=shRT.depthTexture;const sq=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 function setSun(h){const a=(h-6)/12*Math.PI,s=U.uSun.value.set(Math.cos(a)*.95,Math.sin(a)*.82,.40).normalize();const y=s.y;U.uDay.value=sq(.02,.30,y);U.uDusk.value=Math.exp(-Math.pow((y-.03)/.15,2))*(1-.0);U.uSunC.value.set(2.15,1.86,1.48).lerp(new THREE.Vector3(1.9,.80,.30),1-sq(.05,.5,y)).multiplyScalar(sq(-.03,.10,y));U.uAmb.value.set(.030,.036,.06).lerp(new THREE.Vector3(.30,.345,.42),sq(-.05,.35,y)).add(new THREE.Vector3(.16,.09,.10).multiplyScalar(U.uDusk.value));U.uSnow.value=sq(20.3,22.5,h)*(1-sq(28.6,30.4,h))+sq(43.6,45.4,h);U.uShOn.value=y>.03?1:0}
 const fw=new THREE.Vector3();function shadow(R,cam,m){if(U.uShOn.value<.5||m<.5)return;cam.getWorldDirection(fw);const gy=Math.max(-.9,Math.min(-.12,fw.y));const dist=Math.min(230,cam.position.y/-gy);const S=Math.max(110,Math.min(260,dist*1.15));const f=new THREE.Vector3(cam.position.x+fw.x*dist,0,cam.position.z+fw.z*dist);const q=S/1024*8;f.x=Math.round(f.x/q)*q;f.z=Math.round(f.z/q)*q;Object.assign(shCam,{left:-S,right:S,top:S,bottom:-S});shCam.position.copy(f).addScaledVector(U.uSun.value,650);shCam.lookAt(f);shCam.updateProjectionMatrix();shCam.updateMatrixWorld();U.uShM.value.multiplyMatrices(shCam.projectionMatrix,shCam.matrixWorldInverse);U.uPass.value=1;mir.visible=gnd.visible=sk.visible=false;const h=U.uSh.value;U.uSh.value=null;R.setRenderTarget(shRT);R.clear();R.render(scene,shCam);R.setRenderTarget(null);U.uSh.value=h;mir.visible=gnd.visible=sk.visible=true;U.uPass.value=0}
 function setText(s){const x=tcv.getContext("2d");x.clearRect(0,0,COLS,ROWS);x.fillStyle="#fff";const clean=s.toUpperCase().normalize("NFD").replace(/[^A-Z0-9 .&!\n-]/g,"");const LIM=innerWidth/innerHeight<.9?8:14;let ls=[];for(const p of clean.split("\n")){let l="";const ws=p.trim().split(/\s+/).flatMap(w=>{if(w.length<=LIM)return [w];const n=Math.ceil(w.length/(LIM-1)),k=Math.ceil(w.length/n);return Array.from({length:n},(_,i)=>w.slice(i*k,i*k+k)+(i<n-1?"-":""))});for(const w of ws){if((l+" "+w).trim().length>LIM){if(l)ls.push(l);l=w}else l=(l+" "+w).trim()}if(l)ls.push(l)}ls=ls.slice(0,4);
  const sc=ls.every(l=>l.length<=5)?2:1;const lh=sc*10;let y=Math.round(26-(ls.length*lh)/2)+2;for(const l of ls){let cx=Math.round((COLS-(l.length*6-1)*sc)/2);for(const ch of l){const g=FONT[ch]||FONT[" "];for(let i=0;i<5;i++){const b=parseInt(g.substr(i*2,2),16);for(let j=0;j<7;j++)if(b>>j&1)x.fillRect(cx+i*sc,y+j*sc,sc,sc)}cx+=6*sc}y+=lh}tt.needsUpdate=true}
 setText(text);
 const fac=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.ShaderMaterial({uniforms:{...U,tx:{value:tt},g:{value:new THREE.Vector2(COLS,ROWS)}},vertexShader:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  fragmentShader:COMMON+`uniform sampler2D tx;uniform vec2 g;varying vec2 vU;varying vec3 vW;void main(){vec2 q=vU*g,id=floor(q),f=fract(q),fw=fwidth(q)+1e-4;vec2 m=vec2(.13,.16);vec2 a=smoothstep(m-fw,m+fw,f)*smoothstep(m-fw,m+fw,1.-f);float w=mix(a.x*a.y,.52,clamp(max(fw.x,fw.y)*1.4-.3,0.,1.));
   float on=texture2D(tx,(id+.5)/g).r;float r=h2(id*.77+3.),bl=step(.93,r)*step(id.y,46.);on*=smoothstep(r*.16+.80,r*.16+.84,uM);vec3 V=normalize(vW-uCam);vec3 rf=reflect(V,vec3(0,0,1));
   vec3 warm=mix(vec3(1.,.62,.28),vec3(1.,.78,.48),r);float shade=.72+.28*f.y;vec3 c=vec3(.020,.022,.030)*(1.-w)+w*(sky(vec3(rf.x,abs(rf.y),rf.z))*mix(vec3(.42),vec3(.10,.17,.24),uDay)+warm*shade*(on*3.1+bl*.55));c+=vec3(1.,.55,.25)*.05*exp(-vW.y*.10);gl_FragColor=vec4(fog(c,vW),1.);}`}));fac.position.set(0,FH/2,TOWER_Z);fac.renderOrder=2;scene.add(fac);
 /* the lit window: its glass shows the live room */
 const WIN={x:0,y:27,w:9.6,h:6,z:TOWER_Z+.35};
 const wm=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:0},res:{value:new THREE.Vector2()},asp:{value:1.6}},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D t;uniform float k,asp;uniform vec2 res;varying vec2 vU;void main(){vec2 u=vU-.5;float q=1.6/asp;if(q>1.)u.y/=q;else u.x*=q;vec2 s=gl_FragCoord.xy/res;gl_FragColor=vec4(texture2D(t,mix(u+.5,s,k)).rgb*mix(1.5,1.,k),1.);}`});
 const win=new THREE.Mesh(new THREE.PlaneGeometry(WIN.w,WIN.h),wm);win.position.set(WIN.x,WIN.y,WIN.z);win.renderOrder=3;scene.add(win);
 const fr=new THREE.Group();const fm=new THREE.MeshBasicMaterial({color:0x0b0c10});for(const [w,h,x,y] of [[WIN.w+1.2,.6,0,WIN.h/2+.3],[WIN.w+1.8,.7,0,-WIN.h/2-.35],[.6,WIN.h,WIN.w/2+.3,0],[.6,WIN.h,-WIN.w/2-.3,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.7),fm);m.position.set(x,y,0);m.renderOrder=2;fr.add(m)}fr.position.set(WIN.x,WIN.y,WIN.z);scene.add(fr);
 function update(t,m,cam,p=0,hour=9,snow=0){setSun(hour);U.uSnow.value=Math.max(U.uSnow.value,snow);U.uT.value=t;U.uM.value=m;U.uCam.value.copy(cam.position);const v=m>.7;signs.forEach(s=>{s.visible=v&&cam.position.distanceToSquared(s.position)<240000});S.update(t,m,cam,hour,p);U._poles.visible=v;const r=Math.max(.001,m*m*(3-2*m));tb.scale.y=fac.scale.y=r;tb.position.y=(FH+7)/2*r;fac.position.y=FH/2*r;win.visible=fr.visible=m>.98;}
 return {scene,update,setText,WIN,win:wm,eggs:S.eggs,shadow,land:S,U}}
