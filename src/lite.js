/* Phones and tablets give a page far less memory than a laptop, and close it when it asks for more.
   There, every painted surface is made smaller as soon as it's drawn, and its canvas is freed once the GPU has it. */
const q=new URLSearchParams(location.search);
export const LITE=q.has("lite")||(!q.has("full")&&(matchMedia("(pointer:coarse)").matches||/iPhone|iPad|Android/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)));
export const SHADOW=LITE?1024:2048,SAMPLES=LITE&&Math.min(innerWidth,innerHeight)>=600?2:4;
export function shrink(c,cap=1024){if(!LITE)return c;const k=Math.min(1,cap/Math.max(c.width,c.height),Math.sqrt(cap*cap*.5/(c.width*c.height)));if(k===1)return c;
 const s=document.createElement("canvas");s.width=Math.max(1,Math.round(c.width*k));s.height=Math.max(1,Math.round(c.height*k));const x=s.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(c,0,0,s.width,s.height);c.width=c.height=0;return s}
export function free(t){if(LITE){t.anisotropy=Math.min(t.anisotropy,4);t.onUpdate=()=>{t.image.width=t.image.height=0;t.onUpdate=null}}return t}
