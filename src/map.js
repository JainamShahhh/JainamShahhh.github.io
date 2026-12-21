/* Where everything is. +x east, -z north. The street grid, the die and the story all read this file.
   South across the sea: India on the left, California on the right. */
export const C={charusat:[-480,905],shops:[-292,945],plug:[-390,1108],uni:[-130,-318],ceq:[470,815],amii:[0,38],hq:[270,-150],gate:[0,-566],parry:[-190,-690],hela:[0,-800],cash:[205,-700],loyal:[-160,-1140],agri:[40,-1250],never:[225,-1130],lab:[-120,-1410],swarm:[110,-1500],sky:[0,-1650],sea:[-150,560]};
export const TOWER_Z=-1830,COAST=330;
export const INDIA=[-380,1000,255],CALI=[470,820,112];
export const CORE_CLEAR=[];
/* x, z, radius, type: 1 lawn, 2 paved, 3 lake */
export const PLAZAS=[[...C.charusat,64,1],[...C.shops,38,2],[...C.plug,72,2],[...C.uni,46,1],[...C.ceq,60,2],[...C.hq,66,2],[...C.gate,24,2],[...C.parry,64,2],[...C.hela,72,2],[...C.hela,54,3],[...C.cash,48,2]];
/* type 1 park, 8 town with palms, 9 city, 7 palms only */
export const ISLES=[[...C.loyal,50,1],[...C.agri,56,1],[...C.never,72,1],[...C.lab,64,1],[...C.swarm,54,1],[0,TOWER_Z,178,9],[...INDIA,8],[...CALI,7]];
export const water=(x,z)=>{const rv=Math.abs(z+480-34*Math.sin(x*.007))-44;const m=Math.min(rv,z+1010,COAST-z,705-Math.abs(x));let i=-999;for(const [a,b,r] of ISLES)i=Math.max(i,r-Math.hypot(x-a,z-b));return Math.max(m,i)};
