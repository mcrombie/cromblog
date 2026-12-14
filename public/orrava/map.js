// Relief plate for Orrava. The atlas interpolates the editable hex elevations,
// then adds a shaded fold texture and graduated depth contours at print scale.
function makeRelief(g,tiles,scale){
 const W=g.width,H=g.height,size=W*H, w=scale*360,h=scale*180;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{alpha:false}),img=ctx.createImageData(w,h),bytes=img.data;
 const color=hex=>[16,8,0].map(shift=>(parseInt(hex,16)>>shift)&255);
 const cut=(n)=>n<0?0:n>1?1:n;
 const blend=(a,b,r)=>a.map((x,i)=>x+(b[i]-x)*r);
 const stops=[
  ['ocean','112f47'],['lake','398c96'],['wetland','709c7d'],['grassland','abb776'],
  ['hills','aea66c'],['forest','61845c'],['jungle','497a55'],['deep_jungle','205b49'],
  ['deep_forest','426954'],['plains','cfbc7d'],['riverland','87aa68']
 ];
 const palette=Object.fromEntries(stops.map(([k,h])=>[k,color(h)]));
 const heights=new Float32Array(size),shore=new Float32Array(size),red=new Float32Array(size),green=new Float32Array(size),blue=new Float32Array(size);
 function field(x,y){
  const q=Math.floor(x),r=Math.floor(y);
  const a=(x-q)**2*(3-2*(x-q)),b=(y-r)**2*(3-2*(y-r));
  function pigment(x,y){
   let v=Math.imul(x,57947)+Math.imul(y,73471);
   v=Math.imul(v^(v>>>13),2246822519);
   return ((v^(v>>>16))&65535)/65535-.5;
  }
  return (1-b)*((1-a)*pigment(q,r)+a*pigment(q+1,r))+b*((1-a)*pigment(q,r+1)+a*pigment(q+1,r+1));
 }
 for(let i=0;i<size;i++){
  const j=i*5,t=g.types[tiles[j+1]],zone=g.zones[tiles[j+2]],e=tiles[j+3]/200;
  const v=tiles[j+4],ice=zone==='EF'||zone==='ET';
  shore[i]=tiles[j]?0:80;
  const cold=zone.startsWith('D')||zone==='Cfc';
  let base=palette[t]||blend(color('d7b06c'),color('759766'),cut((v-65)/100));
  const latitude=Math.abs(Math.floor(i/W)*180/H-90);
  if(cold)base=blend(base,color('749484'),.18);
  if(zone.startsWith('B')){
   const lee=blend(color('efb365'),color('c9b685'),cut((latitude+e*7-25)/19));
   base=blend(base,lee,.54+.39*cut((124-v)/46))
  }
  if(ice)base=blend(base,blend(color('abbbae'),color('e2eeeb'),cut((latitude+e*9-68)/15)),.85);
  if(e>.31){
    base=blend(base,color(ice?'a2a8a2':zone[0]==='B'?'bd834b':'997452'),cut((e-.31)*2.48));
    base=blend(base,color('6e5b52'),cut((e-.58)*3)*.84);
    base=blend(base,color('fffbea'),cut((e-(ice?.53:cold?.66:.73))*3.8));
  }
  if(!tiles[j])base=color('e1cc99');
  [red[i],green[i],blue[i]]=base;
  heights[i]=e;
 }
 // A two-pass distance field lets reefs and shallow embayments read at every zoom.
 for(const dir of [1,-1]){
  for(let k=0;k<size;k++){
   const i=dir===1?k:size-k-1, row=(i/W)|0,col=i%W;
   const p=i-dir*W;
   if(p>=0&&p<size)shore[i]=Math.min(shore[i],shore[p]+1,shore[p+((row&1)?1:-1)]+1);
   if(col>0&&col<W-1)shore[i]=Math.min(shore[i],shore[i-dir]+1);
  }
 }
 // Long drowned ridges and narrow trenches mark the floor of the two new
 // oceans. These relief values are visual only. A route still needs a port.
 const bottom=new Float32Array(size);
 function seabed(path,width,rise){
  for(let k=1;k<path.length;k++){
   const [x,y]=path[k-1],[u,v]=path[k],dx=u-x,dy=v-y;
   const c0=Math.max(0,Math.floor((Math.min(x,u)-width*2)*W/360));
   const c1=Math.min(W,Math.ceil((Math.max(x,u)+width*2)*W/360));
   const r0=Math.max(0,Math.floor((Math.min(y,v)-width*2)*H/180));
   const r1=Math.min(H,Math.ceil((Math.max(y,v)+width*2)*H/180));
   for(let r=r0;r<r1;r++)for(let col=c0;col<c1;col++){
    const i=r*W+col;
    if(shore[i]<4)continue;
    const px=(col+.25+.5*(r%2))*360/W,py=(r+.5)*180/H;
    const xx=px+field(px*.14,py*.15)*3.5+field(px*.49,py*.47)*1.3;
    const yy=py+field(py*.23,px*.21)*2;
    const t=cut(((xx-x)*dx+(yy-y)*dy)/(dx*dx+dy*dy));
    const dist=((xx-x-t*dx)**2+(yy-y-t*dy)**2)/(width*width);
    const z=rise*(.83+.65*field(px*.32,py*.43)+.33*field(px*.42,py*.93))*Math.exp(-dist);
    if(Math.abs(z)>Math.abs(bottom[i]))bottom[i]=z;
   }
  }
 }
 seabed([[150,8],[140,20],[141,25],[135,28],[122,48],[121,56],[117,62],[122,72],[122,77],[129,83],[127,89],[136,98],[137,116],[147,124]],2.55,13);
 seabed([[154,29],[144,44],[148,58],[153,64],[146,77],[147,82]],5,-7);
 seabed([[13,92],[26,107],[24,116],[30,126],[28,131],[36,139],[36,149]],2.5,11);
 seabed([[356,100],[349,114],[336,133],[328,137]],4,-8);
 seabed([[110,161],[121,154],[136,158],[150,152],[159,151],[168,148],[184,156],[194,154]],1.85,10);
 const grid=new Float32Array(w*h),depth=new Float32Array(w*h),info=new Float32Array(w*h);
 let a,b,d,f,la,lb,ld,lf;
 function weights(x,y){
   const row=Math.min(H-2,Math.max(0,Math.floor(y))), u=cut(y-row);
   const s=Math.max(.01,Math.min(W-1.01,x-.5*(row&1))),t=Math.max(.01,Math.min(W-1.01,x-.5*(1-(row&1))));
   a=row*W+Math.floor(s);b=a+1;d=(row+1)*W+Math.floor(t);f=d+1;
   lb=(s%1)*(1-u);la=1-u-lb;lf=(t%1)*u;ld=u-lf;
 }
 function mix(v){return la*v[a]+lb*v[b]+ld*v[d]+lf*v[f]}
 const sx=W/w,sy=H/h;
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
   const px=x*sx,py=y*sy;
   const noise=field(px*1.53,py*1.53),grain=field(px*3.7+358,py*3.7-17);
   const ex=.65*noise+.27*grain+.09*field(px*7.4,py*7.4);
   const ey=.64*field(px*1.8+17,py*1.7-48)+.27*field(px*4.4,py*4.4)+.1*field(py*7.6,px*7.6);
   weights(px+ex-.25,py+ey-.5);
   const v=mix(heights);
   depth[p]=mix(shore);
   info[p]=noise+.62*grain;
   grid[p]=v*(.96+.25*noise+.17*grain+.10*field(px*7.2,py*7.2))+.008*grain;
 }
 const sea=color('102f45'),shelf=color('28747f'),sand=color('eedc9f'),ice=color('bfdbdb');
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
   const px=x*sx,py=y*sy,u=depth[p],noise=info[p],e=grid[p];
   const spec=field(px*10,py*10)*8;
   let R,G,B;
   weights(px-.25,py-.5);
   if(u<.48){
     const dx=(grid[p+1]-grid[p-1])*.68+(grid[p+3]-grid[p-3])*.32;
     const dy=(grid[p+w]-grid[p-w])*.68+(grid[p+3*w]-grid[p-3*w])*.32;
     const light=(dx*.68+dy*.76)*scale*(.21+.77*cut((e-.11)*1.8));
     const relief=light/Math.sqrt(1+light*light);
     const mist=cut((e-.68)*3.2)*.31;
     const factor=1+relief*.63+noise*.07;
     const rim=cut((u-.10)*3.2)*.92;
     R=(mix(red)*(1-mist)+mist*242)*factor;
     G=(mix(green)*(1-mist)+mist*239)*factor;
     B=(mix(blue)*(1-mist)+mist*222)*factor;
     if(u>.38){R*=.54;G*=.54;B*=.54}
     else if(u>.08){R+=rim*(sand[0]-R);G+=rim*(sand[1]-G);B+=rim*(sand[2]-B)}
   }else{
     const basin=field(px*.037,py*.042),bands=u+.06*noise;
     const edge=cut(1-(u-.48)/1.8),mid=Math.min(1,Math.exp(-u*.125)*1.11);
     const shimmer=basin*8+field(px*.12,py*.12)*3+spec*.23+noise*2;
     const line=(Math.abs(bands-1.12)<.065||Math.abs(bands-2.12)<.049||Math.abs(bands-3.48)<.045)?17:0;
     const relief=mix(bottom)*cut((u-4)/8);
     const frost=cut((Math.abs(py-H/2)-H*.445+basin*6+noise*1.9)/10);
     R=sea[0]+mid*(shelf[0]-sea[0])+edge*39+line+shimmer;
     G=sea[1]+mid*(shelf[1]-sea[1])+edge*44+line+shimmer;
     B=sea[2]+mid*(shelf[2]-sea[2])+edge*39+line+shimmer;
     R+=relief*.49;G+=relief;B+=relief*.89;
     R+=frost*(ice[0]-R)*.66;G+=frost*(ice[1]-G)*.66;B+=frost*(ice[2]-B)*.66;
   }
   bytes[p*4]=R+spec;bytes[p*4+1]=G+spec;bytes[p*4+2]=B+spec;bytes[p*4+3]=255;
 }
 ctx.putImageData(img,0,0);
 return c;
}

// Province geometry and cartography for the live atlas.
const {width:W,height:H,provinces:areas,types,zones,rivers}=G;
const tiles=Uint8Array.from(atob(G.tiles),x=>x.charCodeAt(0));
const xy=i=>[((i%W)+.25+.5*(Math.floor(i/W)%2))*360/W,(Math.floor(i/W)+.5)*180/H];
const seat=i=>xy(areas[i][2]);
const founded=new Set(G.founders);
const boundaries=[];
const neighbors=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const offsets=Array.from({length:6},(_,i)=>[Math.cos((i-.5)*Math.PI/3)*360/W/Math.sqrt(3),Math.sin((i-.5)*Math.PI/3)*120/H]);
const shapes=areas.map(()=>new Path2D()),fills=areas.map(()=>new Path2D()),biomes=new Map();
const countryHue=i=>'hsl('+((13+137.51*i)%360)+' 66% 55%)';
const seas=[
 [135,66,'ORISON  OCEAN',-73,1.55],
 [109,105,'Glass Passage',-8,.65],[22,85,'SEA OF\nWRECKS',-10,.83],
 [214,79,'The Inner Sea',6,.69],[230,122,'Lacquer Gulf',-42,.78],
 [287,55,'NACRE  SEA',-8,1.04],[144,135,'Westward Drift',7,.7],
 [165,160,'SOUTHERN  OCEAN',6,1.23],[299,148,'The Cold Drift',-7,.78],
 [227,30,'The Narrows',16,.71],[66,171,'WINTER TIDE',-4,.80],
 [18,124,'CINDER OCEAN',-63,1.22],[247,97,'Oar Strait',-72,.64]
];
const continents=[
 [60,34,'KESTRIN',0],[80,134,'URUVAI',3],[209,54,'NAMAR',22],
 [291,28,'SYREL',-2],[296,102,'ONDESSA',-36],[267,161,'KETH',3]
];
const localLabels=[
 [53.15,38.14,'Serein Sea',4],[59.76,48.37,'Salt Marches',4],[66.58,125.05,'Lake Eme',-20],
 [283.58,97.46,'Three Sisters',-88],[333.78,72.58,'Cinder Arc',54],
 [199.17,70.52,'Cresset Sound',-9],[90.97,79.69,'Ember Chain',40],[178.14,70.02,'Backbone of Orra',-76],
 [285.62,86.39,'Lake Vey',78],[315.46,87.44,'Brass Escarpment',58],[101.47,143.37,'Two Mirrors',-31],
 [66.44,26.95,'The Staves',-6],[220.59,51.91,'The Great Hinge',27],[225.02,108.3,'Bell Passage',-42],
 [66.04,131.71,'Tamber Alps',6],[72.14,155.14,'Winter Fold',0],[270.56,22.44,'Pale Stair',7],
 [274.06,162.98,'Old Seam',18],[263.58,127.66,'Thousand Mouths',-24],[302.03,86.05,'The Pale Bed',-11]
];
const bioStyles={Af:'#1e6d54',Am:'#428863',Aw:'#83a955',BWh:'#edb660',BWk:'#c79b78',BSh:'#d6be6e',BSk:'#b5ae81',Csa:'#bed88c',Csb:'#9ba971',Cwa:'#71b391',Cwb:'#68a07e',Cfa:'#84b2a0',Cfb:'#77a99b',Cfc:'#578598',Dfb:'#81a7c0',Dfc:'#9fb3c6',ET:'#c0d5d5',EF:'#edf4ed'};
for(let i=0;i<W*H;i++){
 const claim=tiles[i*5]-1;if(claim<0)continue;
 const [u,v]=xy(i),row=Math.floor(i/W),col=i%W,zone=zones[tiles[i*5+2]];
 if(!biomes.has(zone))biomes.set(zone,new Path2D());
 for(const p of [fills[claim],biomes.get(zone)]){
   offsets.forEach(([x,y],k)=>p[k?'lineTo':'moveTo'](u+x*1.023,v+y*1.023));p.closePath();
 }
 for(let k=0;k<6;k++){
   const [dq,dr]=neighbors[k],j=(row+dr)*W+col+dq+Math.floor((row+dr)/2)-Math.floor(row/2),other=tiles[j*5]-1;
   if(other===claim)continue;
   const s=offsets[k],t=offsets[(k+1)%6],points=[u+s[0],v+s[1],u+t[0],v+t[1]];
   shapes[claim].moveTo(...points.slice(0,2));shapes[claim].lineTo(...points.slice(2));
   if(other>=0&&other>claim)boundaries.push(points);
 }
}
const borders=new Path2D();
for(const [x,y,a,b] of boundaries){borders.moveTo(x,y);borders.lineTo(a,b)}
const streams=rivers.map(([name,path,regions])=>{
 // Two averaging passes soften the hex stair steps, keeping both endpoints fixed.
 for(let pass=0;pass<2;pass++)path=path.map((p,i)=>
   !i||i===path.length-1?p:p.map((v,d)=>(path[i-1][d]+v*2+path[i+1][d])/4));
 const p=new Path2D();p.moveTo(...path[0]);
 for(let i=1;i<path.length-1;i++){
   const [x,y]=path[i],[a,b]=path[i+1];p.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
 }
 p.lineTo(...path.at(-1));return [p,Math.max(.72,Math.min(1.65,path.length/42)),name,regions];
});
const placeRivers=areas.map(([name])=>streams.filter(r=>r[3].includes(name)).map(r=>r[2]));
const routeLines=G.passages.map(([name,a,b])=>{
 const [x,y]=seat(a),[u,v]=seat(b),p=new Path2D();
 const target=u+(u-x>180?-360:x-u>180?360:0);
 for(const offset of [-360,0,360]){
  p.moveTo(x+offset,y);p.quadraticCurveTo((x+target)/2+offset+(v-y)*.15,(y+v)/2+(x-target)*.15,target+offset,v)
 }
 return [p,name,a,b]
});
const plateStyle='Georgia, Constantia, "Times New Roman", serif';
function legendLabel(ctx,text,x,y,size,angle,ink,stroke,spacing=0,italic=false,weight='normal'){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);ctx.font=(italic?'italic ':'')+weight+' '+size+'px '+plateStyle;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing=spacing+'px';
 ctx.lineJoin='round';ctx.lineWidth=Math.max(.12,size*.23);
 for(const [k,line] of text.split('\n').entries()){
   if(stroke){ctx.strokeStyle=stroke;ctx.strokeText(line,0,(k-(text.includes('\n')?.5:0))*size*1.25)}
   ctx.fillStyle=ink;ctx.fillText(line,0,(k-(text.includes('\n')?.5:0))*size*1.25);
 }
 ctx.restore()
}
let relief;
function paint(ctx,{scale,zoom=1,focus=-1,mode='physical',routes=false,labels=true,hover=-1}){
 const frame=currentFrame,political=mode==='factions'&&frame;
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 ctx.drawImage(relief,0,0,360,180);
 if(political){
   ctx.globalAlpha=.85;
   for(let k=0;k<areas.length;k++){
    const who=frame.r[k][0];
    ctx.fillStyle=who?countryHue(who):'#e7dfbb18';
    ctx.fill(fills[k])
   }
   ctx.globalAlpha=1;
 }
 if(mode==='climate'){
   ctx.globalAlpha=.88;
   for(const [z,p] of biomes){ctx.fillStyle=bioStyles[z];ctx.fill(p)}
   ctx.globalAlpha=1;
 }
 ctx.lineWidth=.64/scale;ctx.strokeStyle='#ead9b529';
 for(let x=0;x<=360;x+=15){
  ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,180);ctx.stroke();
  if(x<=180){ctx.beginPath();ctx.moveTo(0,x);ctx.lineTo(360,x);ctx.stroke()}
 }
 ctx.setLineDash([1.8,1]);ctx.strokeStyle='#fff0bb83';ctx.lineWidth=1.1/scale;
 ctx.beginPath();ctx.moveTo(0,90);ctx.lineTo(360,90);ctx.stroke();ctx.setLineDash([]);
 if(mode!=='physical'||zoom>1.55){
  ctx.strokeStyle='#482e257c';ctx.lineWidth=Math.max(.042,.7/scale);ctx.stroke(borders);
 }
 for(const [p,width] of streams){
  ctx.lineWidth=width*(Math.max(.12,.91/scale));
  ctx.strokeStyle=political?'#b8e9dcba':'#1b7393ea';ctx.stroke(p);
 }
 if(routes){
  ctx.lineWidth=Math.max(.09,1.35/scale);ctx.setLineDash([.54,.56]);ctx.strokeStyle='#ffda82';
  for(const [p] of routeLines)ctx.stroke(p);
  ctx.setLineDash([]);
 }
 if(political){
  for(const [i,[who]] of frame.r.entries()){
   if(!who)continue;
   ctx.lineWidth=1.45/scale;ctx.strokeStyle='#ffefd1';ctx.stroke(shapes[i]);
   if(zoom<2.4){
    ctx.beginPath();ctx.arc(...seat(i),4.25/scale,0,Math.PI*2);
    ctx.fillStyle=countryHue(who);ctx.fill();
    ctx.lineWidth=3/scale;ctx.strokeStyle='#16383a';ctx.stroke();
    ctx.lineWidth=1.45/scale;ctx.strokeStyle='#fff6cc';ctx.stroke()
   }
  }
 }
 for(const i of [hover,focus]){
  if(i<0)continue;
  ctx.fillStyle=i===focus?'#ffc05044':'#faeda239';ctx.fill(fills[i]);
  ctx.strokeStyle='#2c302e';ctx.lineWidth=3.6/scale;ctx.stroke(shapes[i]);
  ctx.strokeStyle='#ffe18a';ctx.lineWidth=2.2/scale;ctx.stroke(shapes[i])
 }
 if(labels){
  const spaced=(name,x,y,h,angle,ink,line,space=0,italic=false,bold=false)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(1/scale,1/scale);
   legendLabel(ctx,name,0,0,h*scale,angle,ink,line,space*scale,italic,bold?'bold':'normal');ctx.restore()
  };
  if(zoom<2.5){
   if(scale>1.9)for(const [x,y,n,rot,size] of seas)spaced(n,x,y,(Math.max(1.6,9.7/scale))*size,rot,'#d3ede8','#123948',.18,true);
   if(!political)for(const [x,y,n,rot] of continents)spaced(n,x,y,Math.max(3,Math.min(5.15,16/scale)),rot,'#172e32','#ede0b6ee',.68,false,true);
  }
  if(!political&&zoom>2.3&&zoom<5){
   for(const [x,y,n,angle] of localLabels)spaced(n,x,y,1.0,angle,'#243d43','#f8edd6ed',.09,true)
  }
  const occupied=[],printed=new Set();
  const namesForLabel=id=>frame.f[frame.keys[id-1]]||frame.keys[id-1];
  const priority=new Map();
  if(political&&zoom<2.4){
    const centers=new Map();
    for(const [i,[owner]] of frame.r.entries()){
      if(!owner)continue;
      const [x,y]=seat(i),[x0,y0,count]=centers.get(owner)||[0,0,0];
      centers.set(owner,[x+x0,y+y0,count+1])
    }
    for(const [i,[owner]] of frame.r.entries()){
      if(!owner)continue;
      const [a,b,n]=centers.get(owner),[x,y]=seat(i);
      priority.set(i,n*500-Math.hypot(a/n-x,b/n-y))
    }
  }
  const order=areas.map((_,k)=>k).sort((a,b)=>(b===focus)-(a===focus)||(priority.get(b)||0)-(priority.get(a)||0)||founded.has(areas[b][0])-founded.has(areas[a][0])||areas[b][3]-areas[a][3]);
  for(const i of order){
   const name=areas[i][0],who=frame?.r[i][0];
   const [x,y]=seat(i);
   if(zoom<2.4&&i!==focus&&(!political||!who))continue;
   if(political&&zoom<2.4&&i!==focus){
    if(!who||printed.has(who))continue;
    if(scale<1.8&&i!==focus)continue;
   }
   const str=political&&who&&zoom<2.4?namesForLabel(who):name;
   const h=Math.min(14,Math.max(scale<1.8?10:12,scale*1.02))/scale;
   const v=y-(1.12*h),w=(str.length*.27+.5)*h;
   if(i!==focus&&(x-w<1||x+w>359||v<1+h))continue;
   if(i!==focus&&occupied.some(([a,b,c,d])=>a<x+w&&b<v+h&&c>x-w&&d>v-h))continue;
   printed.add(who);
   occupied.push([x-w,v-.8*h,x+w,v+.85*h]);
   if(!political||zoom>=2.4){ctx.beginPath();ctx.arc(x,y,2.7/scale,0,Math.PI*2);ctx.fillStyle='#2a2921';ctx.fill();ctx.strokeStyle='#ffeac0';ctx.lineWidth=.83/scale;ctx.stroke()}
   spaced(str,x,v,h,0,'#fffbe1','#132e36',.025,false,true)
  }
 }

 ctx.restore()
}

// Navigation, touch and keyboard support.
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const controls={mode:'factions',focus:-1,zoom:1,hover:-1,cx:180,cy:90};
const climates={Af:'Equatorial rainforest',Am:'Tropical monsoon',Aw:'Tropical savanna',BWh:'Hot desert',BWk:'Cold desert',BSh:'Hot steppe',BSk:'Cold steppe',Csa:'Hot dry summer',Csb:'Warm dry summer',Cwa:'Subtropical dry winter',Cwb:'Highland dry winter',Cfa:'Humid subtropical',Cfb:'Temperate oceanic',Cfc:'Subpolar oceanic',Dfb:'Warm continental',Dfc:'Subarctic',ET:'Tundra',EF:'Ice cap'};
const label=s=>s.replaceAll('_',' ').replace(/^./,a=>a.toUpperCase());
const esc=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const entry=n=>areas.findIndex(a=>a[0]===n);
let dragged=false,needDraw=false;
let viewport={ox:0,oy:0,scale:1},dpr=1;
const pointers=new Map();
for(const c of continents){
 const key=areas.find(a=>a[1].toUpperCase()===c[2])[1],group=document.createElement('optgroup');group.label=key;
 areas.map((r,i)=>[r,i]).filter(([a])=>a[1]===key).sort(([a],[b])=>a[0].localeCompare(b[0])).forEach(([a,i])=>group.append(new Option(a[0],i)));
 $('picker').append(group)
}
const scaleBase=()=>Math.min(canvas.clientWidth/360,canvas.clientHeight/180);
function position(){
 const u=scaleBase()*controls.zoom,w=canvas.clientWidth,h=canvas.clientHeight;
 const clamp=(a,half,limit)=>half>=limit/2?limit/2:Math.max(half,Math.min(limit-half,a));
 controls.cx=clamp(controls.cx,w/(2*u),360);controls.cy=clamp(controls.cy,h/(2*u),180);
 viewport={ox:w/2-controls.cx*u,oy:h/2-controls.cy*u,scale:u}
}
function redraw(){
 if(needDraw||!relief)return;
 needDraw=true;
 requestAnimationFrame(()=>{
  needDraw=false;position();const {ox,oy,scale}=viewport;
  dpr=Math.min(devicePixelRatio||1,2);
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#123346';ctx.fillRect(0,0,w,h);
  ctx.setTransform(scale*dpr,0,0,scale*dpr,ox*dpr,oy*dpr);
  ctx.save();ctx.beginPath();ctx.rect(0,0,360,180);ctx.clip();
  paint(ctx,{...controls,scale,routes:$('routes').checked,labels:$('labels').checked});
  ctx.restore()
 })
}
function locationAt(x,y){
 return [(x-viewport.ox)/viewport.scale,(y-viewport.oy)/viewport.scale]
}
function tileAt(x,y){
 const [u,v]=locationAt(x,y);
 let best=3,target=-1;
 const base=Math.floor(v*H/180);
 for(let row=base-1;row<=base+1;row++){
  const col=Math.round(u*W/360-.25-.5*(row&1));
  if(col<0||col>=W||row<0||row>=H)continue;
  const i=row*W+col,[a,b]=xy(i),dist=(a-u)**2+(b-v)**2;
  if(dist<best){best=dist;target=i}
 }
 return target
}
function zoomTo(z,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
 position();const [u,v]=locationAt(x,y);
 controls.zoom=Math.max(1,Math.min(13,z));
 const sc=controls.zoom*scaleBase();
 controls.cx=u-(x-canvas.clientWidth/2)/sc;
 controls.cy=v-(y-canvas.clientHeight/2)/sc;
 position();redraw()
}
function choose(i,move=true){
 controls.focus=i;
 if(i<0)Object.assign(controls,{zoom:1,cx:180,cy:90});
 else if(move){
   const [cx,cy]=seat(i);Object.assign(controls,{cx,cy,zoom:Math.min(10,Math.max(4.1,430/Math.sqrt(areas[i][3])/5))})
 }
 controls.hover=-1;$('tip').hidden=true;
 $('picker').value=i;position();update()
}
$('fit').onclick=()=>choose(-1);
$('plus').onclick=()=>zoomTo(controls.zoom*1.55);
$('minus').onclick=()=>zoomTo(controls.zoom/1.55);
$('labels').onchange=redraw;$('routes').onchange=redraw;
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomTo(controls.zoom*Math.exp(-.0016*e.deltaY),e.offsetX,e.offsetY)},{passive:false});
canvas.onpointerdown=e=>{
 if(!pointers.size)dragged=false;
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.offsetX,e.offsetY]);
};
canvas.onpointermove=e=>{
 const x=e.offsetX,y=e.offsetY,prev=pointers.get(e.pointerId);
 if(prev){
   if(pointers.size>1){
    const other=[...pointers].find(([k])=>k!==e.pointerId)[1];
    const ratio=Math.hypot(other[0]-x,other[1]-y)/Math.max(1,Math.hypot(other[0]-prev[0],other[1]-prev[1]));
    zoomTo(controls.zoom*ratio,(x+other[0])/2,(y+other[1])/2);dragged=true;
   }else{
    if(!dragged&&Math.hypot(x-prev[0],y-prev[1])<4)return;
    dragged=true;controls.cx-=(x-prev[0])/viewport.scale;controls.cy-=(y-prev[1])/viewport.scale;
    position()
   }
   controls.hover=-1;$('tip').hidden=true;pointers.set(e.pointerId,[x,y]);redraw();return
 }
 const p=tileAt(x,y),i=p<0?-1:tiles[5*p]-1;
 if(i!==controls.hover){controls.hover=i;redraw()}
 const tip=$('tip');tip.hidden=i<0;
 if(i>=0){
  tip.textContent=areas[i][0]+' · '+(controls.mode==='factions'&&currentFrame?ownerAt(i):controls.mode==='climate'?climates[zones[tiles[5*p+2]]]:label(types[tiles[5*p+1]]));
  tip.style.left=Math.max(4,Math.min(canvas.clientWidth-tip.offsetWidth-6,x+14))+'px';
  tip.style.top=(y>62?y-tip.offsetHeight-9:y+12)+'px';
 }
};
canvas.onpointerleave=()=>{controls.hover=-1;$('tip').hidden=true;redraw()};
canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);if(dragged)return;
 const p=tileAt(e.offsetX,e.offsetY);if(p>=0&&tiles[5*p])choose(tiles[5*p]-1,controls.zoom<2.3)
};
canvas.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')$('plus').click();
 else if(e.key==='-')$('minus').click();
 else if(e.key==='Home'||e.key==='Escape')choose(-1);
 else if(e.key.startsWith('Arrow')){
   e.preventDefault();controls.cx+=({'ArrowLeft':-1,'ArrowRight':1}[e.key]||0)*30/controls.zoom;
   controls.cy+=({'ArrowUp':-1,'ArrowDown':1}[e.key]||0)*18/controls.zoom;redraw()
 }
};

$('picker').onchange=e=>choose(Number(e.target.value));
for(const button of document.querySelectorAll('[data-mode]')){
 button.onclick=()=>{
   controls.mode=button.dataset.mode;
   for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b===button);
   $('legend').textContent={factions:'Select a province to explore',physical:'Elevation and river systems',climate:'Select a province for climate'}[controls.mode];
   redraw()
 }
}
function drawAtlas(){
 relief=makeRelief(G,tiles,canvas.clientWidth<650?4:6);
 new ResizeObserver(redraw).observe(canvas);
 $('loading').hidden=true;
 redraw()
}
