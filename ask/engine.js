// VortexMind tail check. Lengths in mm: x back from the nose, y out from the centre, z up.
// PATH: vortex centre (y,z), core radius r at stations x for each wing angle a, and the clearance m needed at each x.
const seg=(A,v)=>{let i=0;while(i<A.length-2&&v>A[i+1])i++;return[i,(v-A[i])/(A[i+1]-A[i])]};
const lerp=(a,b,t)=>a+(b-a)*t;
function vortexAt(P,a,x){const s=a<0?-1:1,[i,t]=seg(P.a,Math.abs(a)),[j,u]=seg(P.x,x),f=k=>lerp(lerp(P[k][i][j],P[k][i][j+1],u),lerp(P[k][i+1][j],P[k][i+1][j+1],u),t);return[f('y'),s*f('z'),f('r')]}
const need=(P,x)=>{const[j,u]=seg(P.x,x);return lerp(P.m[j],P.m[j+1],u)};
const covered=(P,x)=>x>=P.x[0]-.01&&x<=P.x[P.x.length-1]+.01;
const angleList=(lo,hi,P)=>{const o=[];for(let a=lo;a<=hi;a++)if(Math.abs(a)>=P.a[0]&&Math.abs(a)<=P.a[P.a.length-1])o.push(a);return o};
// split triangles until no edge is longer than h, keep unique points. tris: [[p,q,r],...]
function sample(tris,h=12,max=9000){for(;;){const out=new Map(),st=tris.slice();let over=false;while(st.length){const[p,q,r]=st.pop(),d=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]),e=[d(p,q),d(q,r),d(r,p)],m=Math.max(...e);
 if(m>h){const k=e.indexOf(m),[a,b,c]=k===0?[p,q,r]:k===1?[q,r,p]:[r,p,q],n=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];st.push([a,n,c],[n,b,c])}
 else for(const v of[p,q,r])out.set(v.map(w=>Math.round(w*2)).join(),v);if(out.size>max){over=true;break}}
 if(!over)return[...out.values()];h*=1.4}}
// T moves the tail: dx back, dz up, s scales its width
const move=(p,T)=>[p[0]+T.dx,p[1]*T.s,p[2]+T.dz];
function check(P,pts,T,angles){const res=[];for(const a of angles){let best=1e9,core=1e9,w=null;for(const p0 of pts){const p=move(p0,T);if(!covered(P,p[0]))continue;const[y,z,r]=vortexAt(P,a,p[0]),d=Math.hypot(Math.abs(p[1])-y,p[2]-z),c=d-need(P,p[0]);if(c<best){best=c;w=d}core=Math.min(core,d-r)}
 res.push({a,spare:best,dist:w,core,state:core<=0?0:best<=0?1:2})}return res}
function table(P,angles){const xs=[];for(let x=P.x[0];x<=P.x[P.x.length-1]+.01;x+=5)xs.push(x);return{x0:P.x[0],n:xs.length,m:xs.map(x=>need(P,x)),v:angles.map(a=>xs.map(x=>vortexAt(P,a,x)))}}
function clear(tb,pts,T){for(const p of pts){const x=p[0]+T.dx,k=Math.round((x-tb.x0)/5);if(k<0||k>=tb.n)continue;const y=Math.abs(p[1]*T.s),z=p[2]+T.dz,m=tb.m[k]+1;for(const v of tb.v){const c=v[k],dy=y-c[0],dz=z-c[1];if(dy*dy+dz*dz<=m*m)return false}}return true}
// ---------- tails from exact dimensions. Lengths mm, angles deg, thickness % of chord. field: [name, min, max, slider step, unit]
const FIELDS={b:['Total span, tip to tip',80,1000,5,'mm'],l:['Panel length, root to tip',40,500,5,'mm'],c:['Root chord',10,300,5,'mm'],ct:['Tip chord',5,300,5,'mm'],w:['Front-edge sweep',-30,60,1,'°'],g:['Dihedral',-40,40,1,'°'],y:['Gap between the two sides',0,300,5,'mm'],th:['Thickness, % of chord',0,20,1,'%'],i:['Setting angle, nose up',-15,15,1,'°'],
fh:['Fin height',40,400,5,'mm'],fc:['Fin root chord',10,300,5,'mm'],ft:['Fin tip chord',5,300,5,'mm'],fw:['Fin sweep',-30,60,1,'°'],sp:['Distance between the fins',40,900,5,'mm']};
const GNAME={v:['Panel angle from horizontal',-80,80],fins:['Outward tilt',-45,60]};
const field=(type,k)=>{const f=FIELDS[k];return k==='g'&&GNAME[type]?[...GNAME[type],...f.slice(3)]:f};
const USE={flat:['b','c','ct','w','g','y','th','i'],conv:['b','c','ct','w','g','y','th','i','fh','fc','ft','fw'],v:['l','c','ct','w','g','y','th','i'],t:['b','c','ct','w','g','th','i','fh','fc','ft','fw'],fins:['fh','c','ct','w','g','sp','th','i'],stl:[]};
const D2=Math.PI/180;
// one side of the tail as flat panels: o root front corner, L length, g angle from horizontal
function panels(type,q){const h=(z,y)=>({o:[0,y/2,z],L:Math.max(30,(q.b-y)/2)/Math.cos(q.g*D2),c0:q.c,c1:q.ct,w:q.w,g:q.g,th:q.th,i:q.i}),fin=(x)=>({o:[x,0,0],L:q.fh,c0:q.fc,c1:q.ft,w:q.fw,g:90,th:q.th,i:0,mid:1});
 if(type==='flat')return[h(0,q.y)];if(type==='conv')return[h(0,q.y),fin(0)];
 if(type==='t')return[h(q.fh,0),fin(-Math.tan(q.fw*D2)*q.fh)];
 if(type==='v')return[{o:[0,q.y/2,0],L:q.l,c0:q.c,c1:q.ct,w:q.w,g:q.g,th:q.th,i:q.i}];
 return[{o:[0,q.sp/2,0],L:q.fh,c0:q.c,c1:q.ct,w:q.w,g:90-q.g,th:q.th,i:q.i}]}
// point on a panel: u along the length, f along the chord, s = +1 / -1 / 0 upper, lower, middle surface (symmetric NACA section)
function onPanel(p,u,f,s){const c=p.c0+(p.c1-p.c0)*u,t=p.th/100,n0=s*c*5*t*(.2969*Math.sqrt(f)-.126*f-.3516*f*f+.2843*f**3-.1036*f**4),X=(f-.25)*c,ci=Math.cos(p.i*D2),si=Math.sin(p.i*D2),x=X*ci+n0*si,n=n0*ci-X*si,cg=Math.cos(p.g*D2),sg=Math.sin(p.g*D2),l=u*p.L;
 return[p.o[0]+Math.tan(p.w*D2)*l+c/4+x,p.o[1]+l*cg-n*sg,p.o[2]+l*sg+n*cg]}
function points(type,q,h=10){const o=[];for(const p of panels(type,q)){const nu=Math.max(2,Math.ceil(p.L/Math.cos(p.w*D2)/h)),nv=Math.max(2,Math.ceil(Math.max(p.c0,p.c1)/h));for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){if(p.th>0){o.push(onPanel(p,i/nu,j/nv,1),onPanel(p,i/nu,j/nv,-1));if(i%nu)continue}o.push(onPanel(p,i/nu,j/nv,0))}}return o}
function preset(type,q,nu=10,nv=8){const T=[];for(const p of panels(type,q)){const quad=(a,b,c,d)=>T.push([a,b,c],[a,c,d]);for(const s of p.th>0?[1,-1]:[0]){for(let j=0;j<nv;j++){const f0=(j/nv)**1.5,f1=((j+1)/nv)**1.5;for(let i=0;i<nu;i++)quad(onPanel(p,i/nu,f0,s),onPanel(p,i/nu,f1,s),onPanel(p,(i+1)/nu,f1,s),onPanel(p,(i+1)/nu,f0,s));if(s===1)for(const u of[0,1])quad(onPanel(p,u,f0,1),onPanel(p,u,f1,1),onPanel(p,u,f1,-1),onPanel(p,u,f0,-1))}}}
 return T.concat(T.filter(t=>t.some(p=>Math.abs(p[1])>1e-6)).map(t=>t.map(p=>[p[0],-p[1],p[2]])))}
const areaOf=(type,q)=>panels(type,q).reduce((s,p)=>s+(p.mid?1:2)*p.L*(p.c0+p.c1)/2,0);
const limit=(type,k,v)=>{const f=field(type,k);return Math.max(f[1],Math.min(f[2],v))};
// ---------- proposals: the smallest change of each kind that clears every angle, given as new dimensions.
// S={type,q,T,pts}. cost = how far the tail's furthest tip moves, in mm
const KNOBS={flat:['b','g'],conv:['b','g'],v:['l','g'],t:['fh','b','g'],fins:['sp','fh','g']},SIZE={flat:'b',conv:'b',t:'b',v:'l',fins:'sp'},ZLIM=[-450,450];
function propose(P,S,angles){const tb=table(P,angles),{type,q,T}=S,stl=type==='stl',base=stl?S.pts:points(type,q);if(clear(tb,base,T))return{clear:true,options:[]};
 const o=[],r1=v=>Math.round(v*10)/10,okz=z=>z>=ZLIM[0]&&z<=ZLIM[1];
 for(const s of[1,-1])for(let d=5;d<=400;d+=5){const N={...T,dz:r1(T.dz+s*d)};if(!okz(N.dz))break;if(clear(tb,base,N)){o.push({set:{dz:N.dz},q,T:N,cost:d});break}}
 if(stl){const w=Math.max(...base.map(p=>Math.abs(p[1])))*T.s;for(const s of[1,-1])for(let d=5;d<=400;d+=5){if(w+s*d<30)break;const N={...T,s:T.s*(w+s*d)/w};if(clear(tb,base,N)){o.push({set:{size:2*(w+s*d)},q,T:N,cost:d});break}}}
 else{const len=Math.max(...panels(type,q).filter(p=>!p.mid).map(p=>p.L)),two=k=>k==='b'||k==='sp'?2:1;
  const mk=(k,d)=>{const v=r1(q[k]+d*(k==='g'?1:two(k)));if(v!==limit(type,k,v)||(k==='b'&&v<(q.y||0)+60))return null;return{...q,[k]:v}};
  for(const k of KNOBS[type])for(const s of[1,-1]){const st=k==='g'?1:5;for(let d=st;d<=(k==='g'?90:400);d+=st){const n=mk(k,s*d);if(!n)break;if(clear(tb,points(type,n),T)){o.push({set:{[k]:n[k]},q:n,T,cost:k==='g'?2*len*Math.sin(d*D2/2):d});break}}}
  let best=Math.min(1e9,...o.map(a=>a.cost*.9)),mx=null;const k=SIZE[type];for(let d=10;d<=200&&d<best;d+=10){const n=mk(k,-d);if(!n)break;const pt=points(type,n);for(let z=10;z<=200&&Math.hypot(z,d)<best;z+=10)for(const s of[1,-1]){const N={...T,dz:r1(T.dz+s*z)};if(okz(N.dz)&&clear(tb,pt,N)){best=Math.hypot(z,d);mx={set:{dz:N.dz,[k]:n[k]},q:n,T:N,cost:best};break}}}
  if(mx)o.push(mx)}
 o.sort((a,b)=>a.cost-b.cost);return{clear:false,options:o.slice(0,4)}}
function readSTL(buf){const d=new DataView(buf),n=buf.byteLength>84?d.getUint32(80,true):0,T=[];if(n&&84+n*50===buf.byteLength){for(let i=0;i<n;i++){const o=84+i*50+12;T.push([0,1,2].map(k=>[0,1,2].map(j=>d.getFloat32(o+k*12+j*4,true))))}}
 else{const v=[...new TextDecoder().decode(buf).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].map(m=>[+m[1],+m[2],+m[3]]);for(let i=0;i+2<v.length;i+=3)T.push([v[i],v[i+1],v[i+2]])}
 if(!T.length||T.some(t=>t.some(p=>p.some(c=>!isFinite(c)))))throw Error('This file has no readable STL triangles.');return T}

