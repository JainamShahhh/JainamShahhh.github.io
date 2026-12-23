import * as THREE from "three";
import {LITE,SHADOW,SAMPLES,shrink,free} from "./lite.js";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
export async function makeChip(R,step,dieOverride){
const MAXANI=R.capabilities.getMaxAnisotropy();
const scene=new THREE.Scene();scene.background=new THREE.Color().setRGB(1.0,.99,.97);
/* ---------------- helpers ---------------- */
let _s=20261221;function rnd(){_s=(_s+0x6D2B79F5)|0;let t=Math.imul(_s^(_s>>>15),1|_s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
const rr=(a,b)=>a+(b-a)*rnd();const gray=v=>`rgb(${v|0},${v|0},${v|0})`;
function cnv(w,h=w){const c=document.createElement("canvas");c.width=w;c.height=h;return [c,c.getContext("2d")]}
function tex(c,srgb=true,rep){const t=free(new THREE.CanvasTexture(shrink(c)));if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?4:MAXANI;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const MONO='"SF Mono",Menlo,monospace',SANS='"Helvetica Neue",Helvetica,Arial,sans-serif';
function brushed(x,w,h,base,amp,grain=.5){for(let i=0;i<h;i++){const v=(rnd()-.5)*amp;x.fillStyle=`rgb(${base[0]+v|0},${base[1]+v|0},${base[2]+v|0})`;x.fillRect(0,i,w,1)}
 if(grain){const id=x.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*amp*grain;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(id,0,0)}}
function smudges(x,w,h,n,alpha,col){for(let i=0;i<n;i++){const cx=rnd()*w,cy=rnd()*h,r=rr(.03,.1)*w;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${col},${alpha})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,r,r*rr(.55,1),rnd()*3,0,7);x.fill()}}
function fingerprint(x,cx,cy,s,alpha){x.save();x.translate(cx,cy);x.rotate(rnd()*3);x.strokeStyle=`rgba(255,255,255,${alpha})`;x.lineWidth=1.3;for(let r=4;r<s;r+=4.2){x.beginPath();x.ellipse(rr(-1,1),rr(-1,1),r,r*.72,0,rr(0,.6),Math.PI*2-rr(0,.8));x.stroke()}x.restore()}
function noiseTex(S,base,amp,rep){const [c,x]=cnv(S);brushed(x,S,S,[base,base,base],amp*.4,2.2);return tex(c,false,rep)}
function brushTex(S,base,amp,rep){const [c,x]=cnv(S);brushed(x,S,S,[base,base,base],amp,.35);return tex(c,false,rep)}
function phys(o){return new THREE.MeshPhysicalMaterial(o)}
const rb=(w,h,d,r,seg=4)=>new RoundedBoxGeometry(w,h,d,seg,r);
function rrect(w,d,r){const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function ring(ow,od,iw,id,h,r=.08,ir=.04,bev=.01){const s=rrect(ow-2*bev,od-2*bev,r);s.holes.push(rrect(iw+2*bev,id+2*bev,ir));const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(h-2*bev,.001),bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:10});g.rotateX(-Math.PI/2);g.translate(0,bev,0);return g}
function mesh(geo,mat,g,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;if(g)g.add(m);return m}
function decal(g,w,d,y,mat){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;g.add(m);return m}
function dmat(o){const m=phys(o);m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;return m}
function inst(geo,mat,mats,g){const im=new THREE.InstancedMesh(geo,mat,mats.length);mats.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;g.add(im);return im}
const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));

/* ---------------- studio environment (softboxes + black flags) ---------------- */
function studio(){const s=new THREE.Scene();
 s.add(new THREE.Mesh(new THREE.BoxGeometry(44,26,44),new THREE.MeshBasicMaterial({color:new THREE.Color(.045,.045,.05),side:THREE.BackSide})));
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(44,44),new THREE.MeshBasicMaterial({color:new THREE.Color(.62,.61,.59)}));fl.rotation.x=-Math.PI/2;fl.position.y=-7;s.add(fl);
 const P=(w,h,k,pos,col=[1,1,1])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col[0]*k,col[1]*k,col[2]*k),side:THREE.DoubleSide}));m.position.set(...pos);m.lookAt(0,0,0);s.add(m)};
 P(16,10,4.5,[0,12.5,1],[1,.985,.96]);          // overhead softbox
 P(3,18,3.6,[-15,3,3],[1,.97,.93]);             // left strip, warm
 P(3,18,4.0,[15,3,-5],[.9,.95,1]);              // right strip, cool
 {const [gc,gx]=cnv(512,64);const g=gx.createLinearGradient(0,0,512,0);g.addColorStop(0,"#000");g.addColorStop(.2,"#555");g.addColorStop(.5,"#fff");g.addColorStop(.8,"#555");g.addColorStop(1,"#000");gx.fillStyle=g;gx.fillRect(0,0,512,64);const v=gx.createLinearGradient(0,0,0,64);v.addColorStop(0,"rgba(0,0,0,.7)");v.addColorStop(.5,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.7)");gx.fillStyle=v;gx.fillRect(0,0,512,64);
  const t=new THREE.CanvasTexture(gc);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(34,9),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(7,7,7),side:THREE.DoubleSide}));m.position.set(0,10.6,-17);m.lookAt(0,0,0);s.add(m)}  // graded back strip (glints on flat parts)
 P(24,3,1.4,[0,9,-21]);                         // high rim
 P(18,5,1.0,[0,1,20]);                          // front fill
 P(2.5,2.5,14,[7,9,11]);                        // kicker
 P(1.4,10,6,[-9,6,-12],[1,.95,.9]);             // back-left edge light
 return s}
const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(studio(),.015).texture;scene.environmentIntensity=.85;
const key=new THREE.DirectionalLight(new THREE.Color(1,.965,.92),1.7);key.castShadow=true;key.shadow.mapSize.set(4096,4096);key.shadow.bias=-.00025;key.shadow.normalBias=.015;key.shadow.radius=5;key.shadow.camera.near=1;key.shadow.camera.far=120;scene.add(key,key.target);
const rim=new THREE.DirectionalLight(new THREE.Color(.86,.92,1),.55);rim.position.set(14,10,-18);scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff,0xd9d5cc,.25));
const FLOOR=-.4;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=FLOOR;floor.receiveShadow=true;scene.add(floor);
const blob=(()=>{const [c,x]=cnv(512);x.filter="blur(46px)";x.fillStyle="#000";x.fillRect(110,130,292,252);const m=new THREE.Mesh(new THREE.PlaneGeometry(22,19),new THREE.MeshBasicMaterial({color:0x000000,alphaMap:tex(c,false),transparent:true,opacity:.42,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=FLOOR+.002;scene.add(m);return m})();

/* ---------------- materials ---------------- */
async function build(){
await step("Mixing materials",.05);
const nBrush=brushTex(1024,120,26,[2,2]),nGrain=noiseTex(512,128,40,[4,4]),nFine=noiseTex(512,110,30,[10,10]);
const MAT={
 alu:phys({color:0xa9adb3,envMapIntensity:.62,metalness:1,roughness:.5,roughnessMap:nBrush,anisotropy:.7}),
 pipe:phys({color:0xf6b493,metalness:1,roughness:.2,roughnessMap:nGrain}),
 copper:phys({color:0xf2ac8a,metalness:1,roughness:.3,roughnessMap:nGrain}),
 black:phys({color:0x1d1e21,metalness:.62,roughness:.42,roughnessMap:nBrush,clearcoat:.25,clearcoatRoughness:.35}),
 nickel:phys({color:0xd6d3ce,metalness:1,roughness:.34,roughnessMap:nBrush,anisotropy:.5}),
 steel:phys({color:0xc3c7cc,metalness:1,roughness:.4,roughnessMap:nGrain}),
 oxide:phys({color:0x2a2b2e,metalness:.85,roughness:.36}),
 plastic:phys({color:0x161718,metalness:0,roughness:.5,roughnessMap:nFine}),
 gold:phys({color:0xffd58a,metalness:1,roughness:.18}),
 solder:phys({color:0xd2d4d6,metalness:1,roughness:.2}),
 silSide:phys({color:0x3c4048,metalness:.45,roughness:.22}),
 ceramic:phys({color:0x8e7c63,metalness:0,roughness:.62}),
 tin:phys({color:0xdadbdc,metalness:1,roughness:.28}),
 ferrite:phys({color:0x4b4e53,metalness:.2,roughness:.58,roughnessMap:nFine,clearcoat:.15}),
 qfn:phys({color:0x18191a,metalness:0,roughness:.62,roughnessMap:nFine}),
 paste:phys({color:0x8d9094,metalness:.2,roughness:.4,roughnessMap:nGrain,clearcoat:.4,clearcoatRoughness:.35}),
 indium:phys({color:0xb9bbbe,metalness:1,roughness:.62,roughnessMap:nGrain,bumpMap:noiseTex(512,128,90,[3,3]),bumpScale:2.5}),
 sealant:phys({color:0x0f0f10,roughness:.3,clearcoat:.5}),
 ecoat:phys({color:0x1a1b1d,metalness:.35,roughness:.45,clearcoat:.35,roughnessMap:nFine}),
 sleeve:phys({color:0x262230,metalness:0,roughness:.3,clearcoat:.7}),
 fr4:phys({color:0x23211b,roughness:.7}),
 orange:phys({color:0xff5a1f,metalness:.5,roughness:.3,clearcoat:.5}),
};

/* ---------------- procedural textures ---------------- */
await step("Etching the die",.12);
function dieMaps(){const S=2048;const [cc,c]=cnv(S),[tc,t]=cnv(S),[rc,r]=cnv(S);
 c.fillStyle="#1b1e25";c.fillRect(0,0,S,S);t.fillStyle=gray(96);t.fillRect(0,0,S,S);r.fillStyle=gray(40);r.fillRect(0,0,S,S);
 const M=34;c.fillStyle="#3a3d45";[[0,0,S,M],[0,S-M,S,M],[0,0,M,S],[S-M,0,M,S]].forEach(a=>c.fillRect(...a));
 c.strokeStyle="#71757e";c.lineWidth=3;c.strokeRect(M-9,M-9,S-2*M+18,S-2*M+18);c.strokeRect(M-16,M-16,S-2*M+32,S-2*M+32);
 t.fillStyle=gray(40);[[0,0,S,M],[0,S-M,S,M],[0,0,M,S],[S-M,0,M,S]].forEach(a=>t.fillRect(...a));
 const PW=150;
 for(const sd of [0,1])for(let k=0;k<3;k++){const x0=sd?S-M-PW-12:M+12,hh=(S-2*M-40)/3,y0=M+20+k*hh+14,h=hh-28;
  c.fillStyle="#262a35";c.fillRect(x0,y0,PW,h);for(let yy=0;yy<h;yy+=5){c.fillStyle=(yy/5)%2?"#3a4359":"#2b3143";c.fillRect(x0+6,y0+yy,PW-12,3)}
  for(let q=0;q<h;q+=40){c.fillStyle="#555b68";c.fillRect(x0+(sd?PW-14:4),y0+q,10,24)}
  t.fillStyle=gray(205);t.fillRect(x0,y0,PW,h);r.fillStyle=gray(26);r.fillRect(x0,y0,PW,h)}
 const X0=M+PW+44,X1=S-M-PW-44,Y0=M+44,Y1=S-M-44,N=12,TW=(X1-X0)/N,TH=(Y1-Y0)/N;
 c.fillStyle="#2b2f39";c.fillRect(X0-10,Y0-10,X1-X0+20,Y1-Y0+20);t.fillStyle=gray(58);t.fillRect(X0-10,Y0-10,X1-X0+20,Y1-Y0+20);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=X0+i*TW+5,y=Y0+j*TH+5,w=TW-10,h=TH-10;
  c.fillStyle=["#1f222b","#21242e","#1d2029"][(i*3+j)%3];c.fillRect(x,y,w,h);
  const sw=w*.6,sh=h*.4;
  for(const [bx,by] of [[x+4,y+4],[x+4,y+h-sh-4]]){c.fillStyle="#29344f";c.fillRect(bx,by,sw,sh);for(let yy=0;yy<sh;yy+=3){c.fillStyle="#32425f";c.fillRect(bx,by+yy,sw,1)}
   c.fillStyle="#3e4b66";c.fillRect(bx+sw/2-2,by,4,sh);t.fillStyle=gray(190+((i+j)%3)*20);t.fillRect(bx,by,sw,sh);r.fillStyle=gray(22);r.fillRect(bx,by,sw,sh)}
  const gx=x+sw+12,gw=w-sw-16,gy=y+4,gh=h-8;c.fillStyle="#262b38";c.fillRect(gx,gy,gw,gh);
  for(let a=0;a<4;a++)for(let b=0;b<10;b++){c.fillStyle=(a+b)%2?"#3b3551":"#2e3347";c.fillRect(gx+2+a*(gw-4)/4,gy+2+b*(gh-4)/10,(gw-4)/4-2,(gh-4)/10-2)}
  t.fillStyle=gray(140+((i*5+j)%4)*18);t.fillRect(gx,gy,gw,gh);
  for(let q=0;q<70;q++){const lx=x+4+rnd()*sw,ly=y+sh+8+rnd()*(h-2*sh-16);c.fillStyle=rnd()<.5?"#2c303b":"#171a21";c.fillRect(lx,ly,rr(2,12),rr(1,4))}
  t.fillStyle=gray(70+rnd()*50);t.fillRect(x+4,y+sh+6,sw,h-2*sh-12)}
 c.strokeStyle="rgba(150,160,180,.22)";c.lineWidth=2;for(let i=0;i<=N;i++){c.beginPath();c.moveTo(X0+i*TW,Y0);c.lineTo(X0+i*TW,Y1);c.stroke();c.beginPath();c.moveTo(X0,Y0+i*TH);c.lineTo(X1,Y0+i*TH);c.stroke()}
 c.fillStyle="#4c515c";c.font=`600 22px ${MONO}`;c.fillText("JS-1  ©2026  EDMONTON",M+20,S-M-10);
 return {map:tex(cc),thick:tex(tc,false),rough:tex(rc,false)}}
const DIE=dieOverride;
function hbmMaps(){const w=512,h=660;const [cc,c]=cnv(w,h),[tc,t]=cnv(w,h);c.fillStyle="#1d2028";c.fillRect(0,0,w,h);t.fillStyle=gray(120);t.fillRect(0,0,w,h);
 for(let a=0;a<2;a++)for(let b=0;b<4;b++){const x=24+a*(w/2-12),y=24+b*(h-48)/4,ww=w/2-48,hh=(h-48)/4-16;c.fillStyle="#283249";c.fillRect(x,y,ww,hh);for(let k=0;k<hh;k+=3){c.fillStyle="#2f3c57";c.fillRect(x,y+k,ww,1)}t.fillStyle=gray(180+b*15);t.fillRect(x,y,ww,hh)}
 c.fillStyle="#3a3f4b";c.fillRect(w/2-10,20,20,h-40);for(let k=24;k<h-24;k+=10){c.fillStyle="#6a707c";c.fillRect(w/2-4,k,8,5)}
 c.fillStyle="#4c515c";c.font=`600 18px ${MONO}`;c.fillText("HBM",30,h-14);return {map:tex(cc),thick:tex(tc,false)}}
const HBM=hbmMaps();
function interposerMaps(){const w=2048,h=1593;const [cc,c]=cnv(w,h),[mc,m]=cnv(w,h),[tc,t]=cnv(w,h);
 c.fillStyle="#22252c";c.fillRect(0,0,w,h);m.fillStyle="#000";m.fillRect(0,0,w,h);t.fillStyle=gray(110);t.fillRect(0,0,w,h);
 c.strokeStyle="rgba(120,130,150,.16)";c.lineWidth=1;for(let x=0;x<w;x+=9){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=9){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 const s=w/3.6;const pads=(cx,cz,fw,fd,p)=>{const nx=Math.round(fw/p),nz=Math.round(fd/p);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(cx-fw/2+p*(i+.5)+1.8)*s,y=(cz-fd/2+p*(j+.5)+1.4)*s;c.fillStyle="#c58a68";c.beginPath();c.arc(x,y,5,0,7);c.fill();m.fillStyle="#fff";m.beginPath();m.arc(x,y,5,0,7);m.fill()}};
 pads(0,0,2.0,2.0,.05);for(const sx of [-1.42,1.42])for(const sz of [-.95,0,.95])pads(sx,sz,.6,.8,.05);
 for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h;t.fillStyle=gray(rr(60,220));t.fillRect(x,y,rr(20,90),rr(4,30))}
 return {map:tex(cc),metal:tex(mc,false),thick:tex(tc,false)}}
const ITP=interposerMaps();

await step("Laser-etching the lid",.22);
await document.fonts.load('400 100px "Instrument Serif"');
function engrave(x,col,S){x.fillStyle=col;x.strokeStyle=col;
 x.font=`500 360px ${SANS}`;x.letterSpacing="-6px";x.fillText("JS-1",170,560);x.letterSpacing="0px";
 x.font=`600 62px ${MONO}`;x.letterSpacing="16px";x.fillText("INFERENCE ENGINE",184,690);
 x.fillRect(184,742,1060,5);
 x.font=`500 50px ${MONO}`;x.letterSpacing="8px";x.fillText("JAINAM SHAH · EDMONTON · 2026",184,830);
 x.font=`500 46px ${MONO}`;x.letterSpacing="6px";["01  1ST PLACE    PARRY","02  MODAL AWARD  PARRY","03  1ST PLACE    HELALM","04  2ND PLACE    CASHSAGE"].forEach((s,i)=>x.fillText(s,184,1490+i*84));
 x.letterSpacing="0px";const n=22,u=17,dx=S-184-n*u,dy=1450;let ss=99;const rd=()=>{ss=(ss*16807)%2147483647;return ss/2147483647};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const on=(i===0||j===n-1)?1:(j===0?i%2===0:(i===n-1?j%2===1:rd()<.48));if(on)x.fillRect(dx+i*u,dy+j*u,u-1,u-1)}
 x.font=`500 34px ${MONO}`;x.letterSpacing="5px";x.fillText("S/N JS1-2026-0001",dx-6,dy+n*u+70);x.letterSpacing="0px";
 x.beginPath();x.moveTo(70,70);x.lineTo(160,70);x.lineTo(70,160);x.closePath();x.fill()}
function lidMaps(){const S=2048;const [cc,c]=cnv(S),[rc,r]=cnv(S);
 brushed(c,S,S,[210,206,200],7,.3);engrave(c,"#76716a",S);
 brushed(r,S,S,[82,82,82],26,.35);smudges(r,S,S,7,.05,"255,255,255");fingerprint(r,S*.7,S*.3,70,.05);fingerprint(r,S*.28,S*.62,64,.04);engrave(r,gray(190),S);
 return {map:tex(cc),rough:tex(rc,false)}}
const LID=lidMaps();
function coverMaps(){const w=2048,h=1782;const [cc,c]=cnv(w,h),[rc,r]=cnv(w,h);
 brushed(c,w,h,[29,30,33],5,.3);brushed(r,w,h,[110,110,110],24,.3);
 const draw=(x,col,orange)=>{x.fillStyle=col;x.font=`500 430px ${SANS}`;x.letterSpacing="-8px";x.fillText("JS-1",150,640);x.letterSpacing="18px";
  x.font=`600 70px ${MONO}`;x.fillText("JAINAM SHAH",166,790);x.font=`500 42px ${MONO}`;x.letterSpacing="10px";x.fillText("MACHINE LEARNING ENGINEER",166,872);
  x.fillRect(166,930,980,4);x.letterSpacing="6px";x.font=`500 36px ${MONO}`;[["MODEL","JS-1"],["BUILD","2026.12"],["ORIGIN","EDMONTON, AB"],["CORES","144"]].forEach(([a,b],i)=>{x.fillText(a,1190,1360+i*64);x.fillText(b,1500,1360+i*64)});x.letterSpacing="0px";
  x.fillStyle=orange;x.fillRect(1880,130,30,h-260);x.fillRect(166,1590,120,30)};
 draw(c,"#a7abb1","#ff5a1f");draw(r,gray(185),gray(70));return {map:tex(cc),rough:tex(rc,false)}}
const COV=coverMaps();

await step("Fly-cutting copper",.32);
function flycut(){const S=2048;const [cc,c]=cnv(S),[rc,r]=cnv(S),[bc,b]=cnv(S);
 brushed(c,S,S,[236,170,138],6,.25);smudges(c,S,S,5,.03,"120,60,40");
 r.fillStyle=gray(70);r.fillRect(0,0,S,S);b.fillStyle=gray(128);b.fillRect(0,0,S,S);
 const cx=-S*1.25,cy=S*.5;for(let rad=S*1.2;rad<S*2.4;rad+=2.6){const v=62+rnd()*16;r.strokeStyle=gray(v);r.lineWidth=2.4;r.beginPath();r.arc(cx,cy,rad,-.6,.6);r.stroke();b.strokeStyle=gray(125+rnd()*6);b.lineWidth=2.4;b.beginPath();b.arc(cx,cy,rad,-.6,.6);b.stroke()}
 return {map:tex(cc),rough:tex(rc,false),bump:tex(bc,false)}}
const FLY=flycut();

await step("Printing the substrate",.4);
const CAPS=[];{const add=(x,z,rot)=>CAPS.push([x,z,rot]);for(let k=-13;k<=13;k++){add(k*.2,2.66,0);add(k*.2,-2.66,0);add(2.66,k*.2,1);add(-2.66,k*.2,1)}
 for(let k=-9;k<=9;k++){add(k*.2,1.98,0);add(k*.2,-1.98,0)}for(let k=-6;k<=6;k++){add(2.12,k*.2,1);add(-2.12,k*.2,1)}}
function substrateMaps(){const S=2048,s=S/5.56;const [cc,c]=cnv(S),[mc,m]=cnv(S),[rc,r]=cnv(S);
 c.fillStyle="#1c3a33";c.fillRect(0,0,S,S);m.fillStyle="#000";m.fillRect(0,0,S,S);r.fillStyle=gray(70);r.fillRect(0,0,S,S);
 c.strokeStyle="rgba(70,120,104,.35)";c.lineWidth=2;for(let i=0;i<520;i++){const a=rnd()*Math.PI*2,r0=rr(.4,.7)*S/2,r1=rr(.86,.99)*S/2;const x0=S/2+Math.cos(a)*r0,y0=S/2+Math.sin(a)*r0;const xm=S/2+Math.cos(a)*(r0+r1)/2,ym=S/2+Math.sin(a)*(r0+r1)/2+rr(-20,20);c.beginPath();c.moveTo(x0,y0);c.lineTo(xm,ym);c.lineTo(S/2+Math.cos(a)*r1,S/2+Math.sin(a)*r1);c.stroke()}
 const px=(v)=>S/2+v*s;
 for(const [x,z,rot] of CAPS){const w=(rot?.07:.13)*s,d=(rot?.13:.07)*s;c.fillStyle="#d8b060";c.fillRect(px(x)-w/2,px(z)-d/2,w,d);m.fillStyle="#fff";m.fillRect(px(x)-w/2,px(z)-d/2,w,d);r.fillStyle=gray(40);r.fillRect(px(x)-w/2,px(z)-d/2,w,d)}
 for(let i=0;i<36;i++)for(let j=0;j<28;j++){const x=px(-1.75+i*.1),y=px(-1.35+j*.1);c.fillStyle="#d2a35a";c.beginPath();c.arc(x,y,8,0,7);c.fill();m.fillStyle="#fff";m.beginPath();m.arc(x,y,8,0,7);m.fill()}
 for(const [fx,fz] of [[-2.6,-2.6],[2.6,2.6],[2.6,-2.6]]){c.fillStyle="#e0bb6a";c.beginPath();c.arc(px(fx),px(fz),16,0,7);c.fill();c.strokeStyle="#e0bb6a";c.lineWidth=3;c.beginPath();c.arc(px(fx),px(fz),30,0,7);c.stroke();m.fillStyle="#fff";m.beginPath();m.arc(px(fx),px(fz),32,0,7);m.fill()}
 c.fillStyle="#e8e6df";c.font=`600 30px ${MONO}`;c.letterSpacing="6px";c.fillText("JS-1 PKG · REV A · 2026",px(-2.3),px(2.81));c.letterSpacing="0px";
 c.beginPath();c.moveTo(px(-2.75),px(-2.75));c.lineTo(px(-2.55),px(-2.75));c.lineTo(px(-2.75),px(-2.55));c.fill();
 return {map:tex(cc),metal:tex(mc,false),rough:tex(rc,false)}}
const SUB=substrateMaps();

await step("Routing the board",.5);
const VRM=[];for(let k=0;k<8;k++){VRM.push([4.75,-3.15+k*.9]);}for(let k=0;k<8;k++){VRM.push([-4.75,-3.15+k*.9])}
function pcbMaps(){const w=2048,h=1707,s=w/11.92;const [cc,c]=cnv(w,h),[mc,m]=cnv(w,h),[rc,r]=cnv(w,h);
 c.fillStyle="#0d0f0e";c.fillRect(0,0,w,h);m.fillStyle="#000";m.fillRect(0,0,w,h);brushed(r,w,h,[118,118,118],12,1.2);
 const X=v=>w/2+v*s,Y=v=>h/2+v*s;
 c.strokeStyle="#181c1a";c.lineCap="round";
 for(let b=0;b<26;b++){const side=b%4,off=rr(-3.4,3.4),n=(rnd()*6|0)+4;c.lineWidth=rr(3,7);for(let k=0;k<n;k++){const o=off+k*.06;c.beginPath();
  if(side===0){c.moveTo(X(3.9),Y(o));c.lineTo(X(4.6),Y(o));c.lineTo(X(5.2),Y(o+.6));c.lineTo(X(5.9),Y(o+.6))}
  if(side===1){c.moveTo(X(-3.9),Y(o));c.lineTo(X(-4.6),Y(o));c.lineTo(X(-5.2),Y(o-.6));c.lineTo(X(-5.9),Y(o-.6))}
  if(side===2){c.moveTo(X(o),Y(3.9));c.lineTo(X(o),Y(4.3));c.lineTo(X(o+.5),Y(4.8))}
  if(side===3){c.moveTo(X(o),Y(-3.9));c.lineTo(X(o),Y(-4.2));c.lineTo(X(o-.5),Y(-4.9))}c.stroke()}}
 for(let i=0;i<900;i++){const x=rr(-5.8,5.8),z=rr(-4.8,4.8);if(Math.abs(x)<4&&Math.abs(z)<4)continue;c.fillStyle="#7d6a3c";c.beginPath();c.arc(X(x),Y(z),2.6,0,7);c.fill()}
 const pad=(x,z,pw,pd)=>{c.fillStyle="#cfa75a";c.fillRect(X(x)-pw*s/2,Y(z)-pd*s/2,pw*s,pd*s);m.fillStyle="#fff";m.fillRect(X(x)-pw*s/2,Y(z)-pd*s/2,pw*s,pd*s)};
 c.font=`600 22px ${MONO}`;
 VRM.forEach(([x,z],i)=>{pad(x,z-.22,.5,.12);pad(x,z+.22,.5,.12);c.strokeStyle="#d8d6cf";c.lineWidth=2;c.strokeRect(X(x)-.38*s,Y(z)-.38*s,.76*s,.76*s);c.fillStyle="#d8d6cf";c.fillText("L"+(i+1),X(x+(x>0?.42:-.75)),Y(z+.08))});
 for(const [x,z] of [[-5.5,-4.4],[5.5,-4.4],[-5.5,4.4],[5.5,4.4]]){c.fillStyle="#cfa75a";c.beginPath();c.arc(X(x),Y(z),.32*s,0,7);c.fill();m.fillStyle="#fff";m.beginPath();m.arc(X(x),Y(z),.32*s,0,7);m.fill();c.fillStyle="#050505";c.beginPath();c.arc(X(x),Y(z),.17*s,0,7);c.fill()}
 c.fillStyle="#d8d6cf";c.font=`600 30px ${MONO}`;c.letterSpacing="7px";c.fillText("JS-1 CARRIER · REV 2",X(-5.6),Y(4.75));c.fillText("DESIGNED IN EDMONTON",X(1.3),Y(4.75));c.letterSpacing="0px";
 c.strokeStyle="#d8d6cf";c.lineWidth=2;c.strokeRect(X(-4.05),Y(-4.05),8.1*s,8.1*s);c.font=`600 24px ${MONO}`;c.fillText("U1",X(-4.0),Y(-4.15));
 return {map:tex(cc),metal:tex(mc,false),rough:tex(rc,false)}}
const PCB=pcbMaps();

/* ---------------- model ---------------- */
await step("Machining parts",.62);
const root=new THREE.Group();scene.add(root);const G={};const grp=k=>{const g=new THREE.Group();root.add(g);G[k]=g;return g};

// backplate
{const g=grp("back");mesh(rb(7.8,.2,7.8,.05),MAT.ecoat,g,0,-.3,0);mesh(new THREE.BoxGeometry(7.5,.012,7.5),MAT.sealant,g,0,-.195,0);
 for(const sx of [-1,1])for(const sz of [-1,1]){mesh(new THREE.CylinderGeometry(.09,.09,.5,20),MAT.steel,g,3.5*sx,.05,3.5*sz);mesh(new THREE.CylinderGeometry(.2,.2,.04,6),MAT.steel,g,3.5*sx,-.2-.02+.0,3.5*sz)}}
// PCB
{const g=grp("pcb");mesh(rb(12,.16,10,.04),MAT.fr4,g,0,-.08,0);
 decal(g,11.92,9.92,.0006,dmat({map:PCB.map,metalnessMap:PCB.metal,metalness:1,roughnessMap:PCB.rough,roughness:.6,envMapIntensity:.45,clearcoat:.4,clearcoatRoughness:.22}));
 const ind=[],qfn=[],capCan=[],capSl=[],capTop=[];
 VRM.forEach(([x,z])=>{ind.push(M4(x,.24,z));qfn.push(M4(x+(x>0?-.62:.62),.045,z))});
 for(let k=0;k<7;k++)for(const sx of [-1,1]){const x=5.55*sx,z=-2.8+k*.93;capCan.push(M4(x,.28,z));capSl.push(M4(x,.22,z));capTop.push(M4(x,.561,z))}
 inst(rb(.66,.46,.66,.05,3),MAT.ferrite,ind,g);inst(rb(.42,.09,.52,.02,2),MAT.qfn,qfn,g);
 inst(new THREE.CylinderGeometry(.205,.205,.56,32),MAT.steel,capCan,g);inst(new THREE.CylinderGeometry(.212,.212,.44,32),MAT.sleeve,capSl,g);
 const [kc,kx]=cnv(128);kx.fillStyle="#c7cacf";kx.fillRect(0,0,128,128);kx.strokeStyle="#7b7e84";kx.lineWidth=5;kx.beginPath();kx.moveTo(30,64);kx.lineTo(98,64);kx.moveTo(64,30);kx.lineTo(64,98);kx.stroke();
 const topm=phys({map:tex(kc),metalness:1,roughness:.3});inst(new THREE.CircleGeometry(.2,32).rotateX(-Math.PI/2),topm,capTop,g);
 const conn=new THREE.Group();mesh(rb(5.2,.36,.5,.03),MAT.plastic,conn,0,.18,0);const pins=[];for(let i=0;i<48;i++)pins.push(M4(-2.44+i*.104,.37,0));inst(new THREE.BoxGeometry(.04,.02,.3),MAT.gold,pins,conn);conn.position.set(-.3,0,-4.45);g.add(conn);
 const mlcc=[],mt=[];for(let i=0;i<22;i++){const x=-3.6+i*.34,z=4.35;mlcc.push(M4(x,.03,z));mt.push(M4(x-.05,.031,z),M4(x+.05,.031,z))}inst(rb(.14,.06,.07,.01,2),MAT.ceramic,mlcc,g);inst(new THREE.BoxGeometry(.03,.064,.074),MAT.tin,mt,g);
 const soic=new THREE.Group();mesh(rb(.8,.12,.5,.02,2),MAT.qfn,soic,0,.1,0);const legs=[];for(let i=0;i<4;i++)for(const s of [-1,1])legs.push(M4(-.3+i*.2,.06,s*.3,0,0,0));inst(new THREE.BoxGeometry(.06,.04,.14),MAT.tin,legs,soic);soic.position.set(3.2,0,4.4);g.add(soic)}
// retention frame
{const g=grp("retention");mesh(ring(7.8,7.8,6.2,6.2,.28,.12,.06),MAT.steel,g);for(const sx of [-1,1])for(const sz of [-1,1]){mesh(new THREE.CylinderGeometry(.17,.17,.66,6),MAT.steel,g,3.5*sx,.61,3.5*sz)}}
// socket
let PINS=0;{const g=grp("socket");mesh(rb(5.9,.1,5.9,.02),MAT.plastic,g,0,.05,0);mesh(ring(6.0,6.0,5.66,5.66,.25,.05,.03,.006),MAT.plastic,g);
 const P=[];const n=56,p=5.4/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)P.push(M4(-2.7+p*(i+.5),.13,-2.7+p*(j+.5),-.55,0,0));PINS=P.length;inst(new THREE.BoxGeometry(.032,.012,.07),MAT.gold,P,g);
 const tri=new THREE.Shape();tri.moveTo(0,0);tri.lineTo(.22,0);tri.lineTo(0,.22);tri.closePath();const tm=mesh(new THREE.ShapeGeometry(tri),MAT.gold,g,-2.98,.2505,-2.98);tm.rotation.x=Math.PI/2}
// substrate
{const g=grp("substrate");mesh(rb(5.6,.14,5.6,.02),phys({color:0x1c3a33,roughness:.5}),g,0,.32,0);
 decal(g,5.56,5.56,.3906,dmat({map:SUB.map,metalnessMap:SUB.metal,metalness:1,roughnessMap:SUB.rough,roughness:1,clearcoat:.6,clearcoatRoughness:.18}));
 mesh(ring(5.0,5.0,4.55,4.55,.02,.07,.05,.004),MAT.sealant,g,0,.39,0);
 const body=[],caps=[];for(const [x,z,rot] of CAPS){body.push(M4(x,.39+.028,z,0,rot?Math.PI/2:0,0));const dx=rot?0:.052,dz=rot?.052:0;caps.push(M4(x-dx,.39+.029,z-dz,0,rot?Math.PI/2:0,0),M4(x+dx,.39+.029,z+dz,0,rot?Math.PI/2:0,0))}
 inst(rb(.1,.055,.05,.008,2),MAT.ceramic,body,g);inst(rb(.024,.058,.054,.006,2),MAT.tin,caps,g)}
// C4 bumps
let C4N=0;{const g=grp("c4");const B=[];for(let i=0;i<36;i++)for(let j=0;j<28;j++)B.push(M4(-1.75+i*.1,.42,-1.35+j*.1,0,0,0,1,.85,1));C4N=B.length;inst(new THREE.SphereGeometry(.032,12,8),MAT.solder,B,g)}
// interposer
{const g=grp("interposer");const im=phys({color:0x23262d,metalness:.5,roughness:.2,iridescence:.8,iridescenceIOR:1.6,iridescenceThicknessMinimum:100,iridescenceThicknessMaximum:500,iridescenceThicknessMap:ITP.thick,clearcoat:1,clearcoatRoughness:.05});
 mesh(new THREE.BoxGeometry(3.6,.05,2.8),[MAT.silSide,MAT.silSide,im,MAT.silSide,MAT.silSide,MAT.silSide],g,0,.472,0);
 const pm2=dmat({map:ITP.map,metalnessMap:ITP.metal,metalness:1,roughness:.12,iridescence:.6,iridescenceIOR:1.6,iridescenceThicknessMinimum:100,iridescenceThicknessMaximum:500,iridescenceThicknessMap:ITP.thick,clearcoat:1,clearcoatRoughness:.05});decal(g,3.6,2.8,.4976,pm2)}
// micro-bumps
let MICRO=0;{const g=grp("micro");const B=[];const field=(cx,cz,fw,fd,p)=>{const nx=Math.round(fw/p),nz=Math.round(fd/p);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)B.push(M4(cx-fw/2+p*(i+.5),.508,cz-fd/2+p*(j+.5)))};
 field(0,0,2.0,2.0,.05);for(const sx of [-1.42,1.42])for(const sz of [-.95,0,.95])field(sx,sz,.6,.8,.05);MICRO=B.length;inst(new THREE.CylinderGeometry(.013,.013,.022,8),MAT.copper,B,g)}
// compute die
{const g=grp("die");const top=phys({color:0xffffff,map:DIE.map,metalness:.18,roughness:1,roughnessMap:DIE.rough,iridescence:1,iridescenceIOR:1.75,iridescenceThicknessMinimum:140,iridescenceThicknessMaximum:640,iridescenceThicknessMap:DIE.thick,clearcoat:1,clearcoatRoughness:.04});
 mesh(new THREE.BoxGeometry(2.0,.08,2.0),[MAT.silSide,MAT.silSide,top,MAT.silSide,MAT.silSide,MAT.silSide],g,0,.559,0)}
// HBM stacks
const SLABS=[];{const g=grp("hbm");const top=phys({color:0xffffff,map:HBM.map,metalness:.18,roughness:.1,iridescence:1,iridescenceIOR:1.7,iridescenceThicknessMinimum:160,iridescenceThicknessMaximum:600,iridescenceThicknessMap:HBM.thick,clearcoat:1,clearcoatRoughness:.05});
 const dram=phys({color:0x41454d,metalness:.5,roughness:.2,clearcoat:.8});
 for(const sx of [-1.42,1.42])for(const sz of [-.95,0,.95])for(let j=0;j<9;j++){const t=j===0?.012:.0078;const y=.519+j*.009+.0045;const m=mesh(new THREE.BoxGeometry(.62,t,.8),j===8?[dram,dram,top,dram,dram,dram]:dram,g,sx,y,sz);m.userData={y0:y,j};SLABS.push(m)}}
// indium
{const g=grp("indium");mesh(rb(1.94,.012,1.94,.004,2),MAT.indium,g,0,.606,0);for(const sx of [-1.42,1.42])for(const sz of [-.95,0,.95])mesh(rb(.58,.012,.76,.004,2),MAT.indium,g,sx,.606,sz)}
// lid
{const g=grp("lid");mesh(rb(5.0,.2,5.0,.06),MAT.nickel,g,0,.712,0);mesh(ring(5.0,5.0,4.5,4.5,.202,.06,.04,.008),MAT.nickel,g,0,.41,0);
 decal(g,4.88,4.88,.8126,dmat({color:0xffffff,map:LID.map,metalness:1,roughness:1,roughnessMap:LID.rough,anisotropy:.5}))}
// thermal paste
{const g=grp("paste");const s=new THREE.Shape();const N=96;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;const c=Math.cos(a),sn=Math.sin(a);const sq=1/Math.pow(Math.pow(Math.abs(c),4)+Math.pow(Math.abs(sn),4),.25);const rad=2.02*sq*(1+.035*Math.sin(a*7+1)+.02*Math.sin(a*13));const x=c*rad,y=sn*rad;i?s.lineTo(x,y):s.moveTo(x,y)}
 const geo=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.009,bevelSize:.04,bevelSegments:5,curveSegments:96});geo.rotateX(-Math.PI/2);geo.translate(0,.821,0);mesh(geo,MAT.paste,g)}
// cold plate
{const g=grp("plate");mesh(rb(4.4,.1,4.4,.02),MAT.copper,g,0,.892,0);mesh(rb(7.6,.55,7.6,.06),MAT.copper,g,0,1.217,0);
 decal(g,7.48,7.48,1.4926,dmat({color:0xffffff,map:FLY.map,metalness:1,roughness:1,roughnessMap:FLY.rough,bumpMap:FLY.bump,bumpScale:.12,anisotropy:.4}))}
// captive screws
{const g=grp("screws");const prof=[[0,0],[.23,0],[.235,.03],[.235,.13],[.21,.18],[.14,.205],[0,.205]].map(([x,y])=>new THREE.Vector2(x,y));const head=new THREE.LatheGeometry(prof,40);
 const sp=[];for(let i=0;i<=420;i++){const t=i/420;sp.push(new THREE.Vector3(Math.cos(t*Math.PI*2*7)*.16,t*.34,Math.sin(t*Math.PI*2*7)*.16))}const spring=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp),600,.022,8,false);
 const star=new THREE.Shape();for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,r=i%2?.055:.1;i?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const starG=new THREE.ShapeGeometry(star);starG.rotateX(-Math.PI/2);
 for(const sx of [-1,1])for(const sz of [-1,1]){const x=3.5*sx,z=3.5*sz;mesh(new THREE.TorusGeometry(.17,.025,10,32).rotateX(Math.PI/2),MAT.steel,g,x,1.51,z);mesh(spring,MAT.steel,g,x,1.51,z);mesh(head,MAT.oxide,g,x,1.86,z);mesh(starG,MAT.plastic,g,x,2.066,z);mesh(new THREE.CylinderGeometry(.065,.065,1.21,16),MAT.steel,g,x,1.255,z)}}
// heat pipes
{const g=grp("pipes");const top=4.74;for(const z of [-1.95,-.65,.65,1.95]){const cp=new THREE.CurvePath();const y=1.492;
 cp.add(new THREE.LineCurve3(new THREE.Vector3(-2.5,top,z),new THREE.Vector3(-2.5,y+.5,z)));cp.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-2.5,y+.5,z),new THREE.Vector3(-2.5,y,z),new THREE.Vector3(-2.0,y,z)));
 cp.add(new THREE.LineCurve3(new THREE.Vector3(-2.0,y,z),new THREE.Vector3(2.0,y,z)));cp.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(2.0,y,z),new THREE.Vector3(2.5,y,z),new THREE.Vector3(2.5,y+.5,z)));
 cp.add(new THREE.LineCurve3(new THREE.Vector3(2.5,y+.5,z),new THREE.Vector3(2.5,top,z)));mesh(new THREE.TubeGeometry(cp,260,.16,28,false),MAT.pipe,g);
 for(const sx of [-1,1]){const cap=mesh(new THREE.SphereGeometry(.16,28,12,0,Math.PI*2,0,Math.PI/2),MAT.pipe,g,2.5*sx,top,z);cap.scale.y=.55;mesh(new THREE.CylinderGeometry(.05,.07,.08,16),MAT.pipe,g,2.5*sx,top+.11,z)}}}
// fin stack
const NF=34;{const g=grp("fins");const P=[],L=[],C=[];for(let j=0;j<NF;j++){const y=2.0+j*.0848;P.push(M4(rr(-.006,.006),y+rr(-.002,.002),rr(-.006,.006),rr(-.002,.002),rr(-.003,.003),rr(-.002,.002)));L.push(M4(0,y-.035,2.6),M4(0,y-.035,-2.6));for(const z of [-1.95,-.65,.65,1.95])for(const sx of [-1,1])C.push(M4(2.5*sx,y-.026,z))}
 inst(new THREE.BoxGeometry(6.0,.022,5.2),MAT.alu,P,g);inst(new THREE.BoxGeometry(6.0,.07,.022),MAT.alu,L,g);inst(new THREE.CylinderGeometry(.176,.176,.05,24,1,true),MAT.alu,C,g)}
// top cover
{const g=grp("cover");mesh(rb(6.3,.16,5.5,.06),MAT.black,g,0,4.94,0);decal(g,6.18,5.38,5.0206,dmat({color:0xffffff,map:COV.map,metalness:.65,roughness:1,roughnessMap:COV.rough,clearcoat:.25,clearcoatRoughness:.3,anisotropy:.4}));
 mesh(rb(.05,.03,4.6,.012,2),MAT.orange,g,3.18,4.94,0)}

await step("Calibrating the studio",.78);
/* ---------------- layers, stops, copy ---------------- */
const STOPS=[
 {k:"cover",name:"Top cover",spec:"Anodised aluminium · laser-etched"},
 {k:"fins",name:"Fin stack",spec:`${NF} aluminium fins · 0.22 mm`},
 {k:"pipes",name:"Heat pipes",spec:"4 × copper · U-bend"},
 {k:"plate",name:"Cold plate",spec:"Fly-cut copper · 4 captive screws"},
 {k:"paste",name:"Thermal compound",spec:"Hand-spread · silver-grey"},
 {k:"lid",name:"Heat spreader",spec:"Nickel-plated copper · laser-etched"},
 {k:"indium",name:"Indium interface",spec:"Solder TIM · die to lid"},
 {k:"hbm",name:"Memory stacks",spec:"6 stacks · 8-high + base die"},
 {k:"die",name:"Compute die",spec:"144 tiles · seal ring · 6 PHYs"},
 {k:"micro",name:"Micro-bumps",spec:`${MICRO.toLocaleString("en")} copper pillars`},
 {k:"interposer",name:"Silicon interposer",spec:"Routes every die to every other"},
 {k:"c4",name:"C4 bumps",spec:`${C4N.toLocaleString("en")} solder bumps`},
 {k:"substrate",name:"Package substrate",spec:`Organic build-up · ${CAPS.length} capacitors`},
 {k:"socket",name:"Socket and frame",spec:`LGA · ${PINS.toLocaleString("en")} gold contacts`},
 {k:"pcb",name:"Carrier board",spec:"Black solder mask · 16-phase power"},
 {k:"back",name:"Backplate",spec:"E-coated steel"},
];
const DY={cover:18.9,fins:18.0,pipes:14.9,screws:14.05,plate:12.8,paste:11.67,lid:10.49,indium:9.39,hbm:8.34,die:7.24,micro:6.29,interposer:5.43,c4:4.48,substrate:3.48,socket:2.38,retention:1.1,pcb:0,back:-2.05};
const STOPOF={screws:3,retention:13};STOPS.forEach((s,i)=>STOPOF[s.k]=i);
const LIFT=2.85;
// local bounds per group
const box=new THREE.Box3();const BB={};for(const k in G){box.setFromObject(G[k]);BB[k]={c:box.getCenter(new THREE.Vector3()),s:box.getSize(new THREE.Vector3()),max:box.max.clone()}}
STOPS.forEach(s=>{const b=BB[s.k];s.size=Math.max(b.s.x,b.s.z);s.anchor=new THREE.Vector3(b.max.x*.97,b.max.y,b.max.z*.6)});
STOPS[7].size=3.4;STOPS[9].size=2.4;

return {G,STOPS,DY,STOPOF,LIFT,BB,SLABS,root}}
const B=await build();return {...B,scene,key,floor,blob}}
