// The live 3D wing behind the chat. Same look as the Tail Consultant. Needs three.js and engine.js functions (loaded before).
window.VMScene=(function(){
const q=matchMedia('(prefers-reduced-motion:reduce)').matches,PATH=window.VM_PATH,WING=window.VM_WING,cv=document.getElementById('sky'),air=document.getElementById('air'),root=document.documentElement;
const small=()=>innerWidth<900,COL=['#ff5464','#ffb14a','#3ddc97'],ez=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const S={a:12,mode:'hero',think:0,thinkT:0,tail:null,plane:false,drawer:false};let clip=null;const CLIPS=[[/golf|dimple|\bballs?\b|sphere/i,'golf.mp4','sq','Illustration: a smooth ball first, then one with dimples.'],[/geese|goose|\bbirds?\b|flock|feather|migrat/i,'geese.mp4','sq','Illustration: the air curling off each wing tip.'],[/power line|\bwires?\b|\bhum\b|\bsing(s|ing)?\b|karman|kármán|vortex street|shedding|strouhal|cylinder|chimney|bridge|cable/i,'wire.mp4','wd','Computed airflow behind a round wire.'],[/glider|sailplane|balsa|cent(re|er) of gravity|\bcg\b|static margin|paper plane/i,'glider.mp4','sq','Illustration: what moving the balance point forward does.'],[/./,'air.mp4','','Airflow predicted for the wing alone, at 11°. The plane is an illustration.']];let R=null,api={},dirty=true,cb=()=>{};
const noop={to(a,ms,f){S.a=a;cb(a)},tail(){},mode(){},think(){},show(){},drawer(){},on(f){cb=f;f(S.a)},get a(){return S.a},ok:false};
if(!window.THREE)return noop;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return noop}
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.setClearColor(0,0);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,9000),body=new THREE.Group();scene.add(body);
const lin=c=>new THREE.Color(c).convertSRGBToLinear(),v3=p=>[p[0]-700,p[2],p[1]];
{const es=new THREE.Scene(),bx=new THREE.BoxGeometry(1,1,1),room=new THREE.Mesh(bx,new THREE.MeshBasicMaterial({color:new THREE.Color(.004,.005,.009),side:THREE.BackSide}));room.scale.setScalar(24);es.add(room);
 for(const[x,y,z,sx,sy,sz,c,e]of[[-1,8,0,10,.2,1.2,[.93,.96,1],14],[-3,4,-9,12,1,.2,[.62,.75,1],8],[-10,1,-3,.2,5,1.2,[.9,.95,1],3],[9,3,4,.2,1.2,6,[.8,.88,1],4],[-1,-8,2,8,.2,1.5,[.5,.65,1],1.5],[-4,5,-9.5,12,5,.2,[.5,.6,.85],1]]){const m=new THREE.Mesh(bx,new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(e)}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);es.add(m)}
 const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}
scene.add(new THREE.HemisphereLight(0x9fb4e8,0x05070d,.25));
const key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(-400,2200,-300);scene.add(key);
const rim=new THREE.DirectionalLight(0x9db8ff,.9);rim.position.set(-500,900,2200);scene.add(rim);
{// wing
 const NJ=5,P=[],UV=[],I=[],pt=(i,f,s)=>{const[y,l,t]=WING[i],c=t-l;return[l+f*c,y,s*.03*Math.min(f,1-f)*c]};
 for(const s of[1,-1])for(const m of[1,-1])for(const[h0,h1]of[[0,.5],[.5,1]]){const base=P.length/3;for(let i=0;i<WING.length;i++)for(let j=0;j<=NJ;j++){const f=h0+(h1-h0)*j/NJ,p=pt(i,f,s);P.push(...v3([p[0],p[1]*m,p[2]]));UV.push(f*1.6,WING[i][0]/90)}
  for(let i=0;i<WING.length-1;i++)for(let j=0;j<NJ;j++){const a=base+i*(NJ+1)+j,b=a+NJ+1;I.push(a,b,a+1,a+1,b,b+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),d=x.createImageData(512,512);let v=0;for(let y=0;y<512;y++){v=.82*v+.18*(Math.random()-.5)*2;const a=Math.random();for(let i=0;i<512;i++){const n=Math.max(0,Math.min(255,205+46*v+14*(a-.5))),k=(y*512+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=n;d.data[k+3]=255}}x.putImageData(d,0,0);
 const brush=new THREE.CanvasTexture(c);brush.wrapS=brush.wrapT=THREE.RepeatWrapping;brush.anisotropy=R.capabilities.getMaxAnisotropy();
 body.add(new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:lin('#b4bac8'),metalness:1,roughness:.3,map:brush,roughnessMap:brush,envMapIntensity:.8,side:THREE.DoubleSide})))}
// ---- vortex strands
const x0=PATH.x[0],x1=PATH.x[PATH.x.length-1],XE=x1+420,NX=small()?120:180,NV=28,NR=5,XS=i=>60+(XE-60)*i/(NX-1);
const axis=(a,x)=>{if(x>x1){const e=vortexAt(PATH,a,x1),f=vortexAt(PATH,a,x1-50),u=(x-x1)/50;return[e[0]+(e[0]-f[0])*u,e[1]+(e[1]-f[1])*u,e[2]*(1+.0012*(x-x1))]}if(x>=x0)return vortexAt(PATH,a,x);const e=vortexAt(PATH,a,x0),t=Math.max(0,x/x0);return[e[0]*t,e[1]*(.35+.65*t),4+(e[2]-4)*t]};
const SC=[[.10,.30,1,2.2],[.22,.50,1,1.8],[.40,.68,1,1.3],[.62,.80,1,.55]];
const sm=new THREE.ShaderMaterial({transparent:true,uniforms:{uT:{value:0},uK:{value:1},uG:{value:0}},vertexShader:'attribute vec4 aC;attribute vec2 aU;varying vec4 vC;varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){vC=aC;vU=aU;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform float uT,uK,uG;varying vec4 vC;varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){float f=fract(vU.x*6.-vC.w-uT);float face=abs(dot(normalize(vN),normalize(vV)));vec3 c=vC.rgb*(.35+(1.6+1.6*uG)*f*f*f)*(.5+.5*face);gl_FragColor=vec4(c,vU.y*uK);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
const sg=new THREE.BufferGeometry(),strands=new THREE.Mesh(sg,sm);strands.frustumCulled=false;body.add(strands);
{const nv=2*NV*NX*NR,I=[];for(let s=0;s<2*NV;s++)for(let i=0;i<NX-1;i++)for(let j=0;j<NR;j++){const a=(s*NX+i)*NR+j,b=(s*NX+i)*NR+(j+1)%NR;I.push(a,b,a+NR,b,b+NR,a+NR)}
 for(const[n,k]of[['position',3],['normal',3],['aC',4],['aU',2]])sg.setAttribute(n,new THREE.BufferAttribute(new Float32Array(nv*k),k));sg.setIndex(I)}
let built=null;
function strand(a0){const sgn=a0<0?-1:1,a=sgn*Math.max(5,Math.abs(a0));sm.uniforms.uK.value=Math.min(1,Math.max(0,(Math.abs(a0)-.5)/4.5));if(built===a)return;built=a;
 const P=sg.attributes.position.array,N=sg.attributes.normal.array,C=sg.attributes.aC.array,U=sg.attributes.aU.array,AX=[];for(let i=0;i<NX;i++)AX.push(axis(a,XS(i)));const n5=[...Array(NR)].map((_,j)=>[Math.cos(j/NR*6.2832),Math.sin(j/NR*6.2832)]);let s_=0;const c=new Float32Array(NX*5);
 for(const s of[1,-1])for(let v=0;v<NV;v++){const k=v%4,n=v>>2,f=(k*7+n+.5)/28,[cr,cg,cb,st]=SC[k];let th=n*6.2832/7+k*.8;
  for(let i=0;i<NX;i++){const x=XS(i),[y,z,r]=AX[i];if(i)th+=sgn*(x-XS(i-1))*.016*Math.pow(50/Math.max(r,8),.6);const R0=r*(.12+.95*f)*(1+.05*Math.sin(x*.009+n)),si=Math.sin(th),co=Math.cos(th);c[i*5]=x-700;c[i*5+1]=z+R0*si;c[i*5+2]=s*(y+R0*co);c[i*5+3]=si;c[i*5+4]=s*co}
  for(let i=0;i<NX;i++){const o=Math.max(0,i-1)*5,p=i*5,w5=Math.min(NX-1,i+1)*5,u=(XS(i)-60)/(XE-60),w=2*Math.min(1,u*10)*(.6+.8*(1-f)),fd=Math.min(1,(XE-XS(i))/420);
   let tx=c[w5]-c[o],ty=c[w5+1]-c[o+1],tz=c[w5+2]-c[o+2],l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const ry=c[p+3],rz=c[p+4];let bx=ty*rz-tz*ry,by=-tx*rz,bz=tx*ry;l=Math.hypot(bx,by,bz)||1;bx/=l;by/=l;bz/=l;const Nx=by*tz-bz*ty,Ny=bz*tx-bx*tz,Nz=bx*ty-by*tx;
   for(let j=0;j<NR;j++){const[ca,sa]=n5[j],nx=ca*Nx+sa*bx,ny=ca*Ny+sa*by,nz=ca*Nz+sa*bz,id=(s_*NX+i)*NR+j,d=id*3,e=id*4;P[d]=c[p]+w*nx;P[d+1]=c[p+1]+w*ny;P[d+2]=c[p+2]+w*nz;N[d]=nx;N[d+1]=ny;N[d+2]=nz;C[e]=cr*st;C[e+1]=cg*st;C[e+2]=cb*st;C[e+3]=k*.37+n*.11;U[id*2]=u;U[id*2+1]=fd}}s_++}
 for(const a of['position','normal','aC','aU'])sg.attributes[a].needsUpdate=true}
// ---- tail: built once per shape, then moved and recoloured
const tm=new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:1,roughness:.3,clearcoat:.25,clearcoatRoughness:.1,envMapIntensity:.42,transparent:true,side:THREE.DoubleSide});
tm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance+=vColor*.11;')};
const tailM=new THREE.Mesh(new THREE.BufferGeometry(),tm);tailM.frustumCulled=false;tailM.visible=false;body.add(tailM);
const C3=COL.map(lin),GREY=lin('#b8bec9');let T0=null,tDraw=null;
function shape(type,q){const M=new Map(),P=[],I=[];for(const t of preset(type,q,24,8))for(const p of t){const k=p.map(v=>Math.round(v*20)).join();let j=M.get(k);if(j===undefined){j=P.length;M.set(k,j);P.push(p)}I.push(j)}return{P,I}}
function setShape(o){const s=shape(o.type,o.q),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(s.P.flatMap(p=>v3([p[0]+o.T.dx,p[1],p[2]])),3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(s.P.length*3),3));g.setIndex(s.I);g.computeVertexNormals();tailM.geometry.dispose();tailM.geometry=g;T0={...o,P:s.P}}
function paint(){if(!T0)return;const C=tailM.geometry.attributes.color.array,a=(S.a<0?-1:1)*Math.max(5,Math.abs(S.a)),dz=T0.z,on=Math.abs(S.a)>=4.5,sm=x=>Math.max(0,Math.min(1,x)),[R_,A_,G_]=C3,mix=(u,w,c)=>['r','g','b'].map(k=>(R_[k]*(1-u)+A_[k]*u)*(1-w)+G_[k]*w),L=[];let mu=1,mw=1;
 for(const p of T0.P){const x=p[0]+T0.T.dx;if(!on||!covered(PATH,x)){L.push(null);continue}const[y,z,r]=vortexAt(PATH,a,x),d=Math.hypot(Math.abs(p[1])-y,p[2]+dz-z),m=need(PATH,x),u=sm((d-r+6)/12),w=sm((d-m+6)/12);mu=Math.min(mu,u);mw=Math.min(mw,w);L.push([u,w])}
 // the whole tail takes the colour of its worst point, strongest where the vortex passes
 const W=mix(mu,mw);L.forEach((q,i)=>{let c=on?W:[GREY.r,GREY.g,GREY.b];if(q){const l=mix(q[0],q[1]);c=W.map((v,k)=>v*.72+l[k]*.28)}C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]});tailM.geometry.attributes.color.needsUpdate=true;tailM.position.y=dz}
// ---- streaks of air, so the wing feels like it is flying
const NS=small()?34:64,sp=[],stG=new THREE.BufferGeometry(),stP=new Float32Array(NS*6),stC=new Float32Array(NS*6);for(let i=0;i<NS;i++)sp.push({x:Math.random()*3600-1800,y:(Math.random()-.45)*1300,z:(Math.random()-.5)*2600,l:60+Math.random()*190,v:520+Math.random()*700,b:.03+Math.random()*.1});
stG.setAttribute('position',new THREE.BufferAttribute(stP,3));stG.setAttribute('color',new THREE.BufferAttribute(stC,3));const st=new THREE.LineSegments(stG,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));st.frustumCulled=false;scene.add(st);
function streak(d){const k=1+2.2*S.thinkT;sp.forEach((p,i)=>{p.x+=p.v*d*k;if(p.x>1800){p.x=-1800;p.y=(Math.random()-.45)*1300;p.z=(Math.random()-.5)*2600}const e=p.b*Math.min(1,(1800-Math.abs(p.x))/500),L=p.l*(1+.8*S.thinkT);stP.set([p.x-L,p.y,p.z,p.x,p.y,p.z],i*6);stC.set([0,0,0,.45*e,.65*e,e],i*6)});stG.attributes.position.needsUpdate=stG.attributes.color.needsUpdate=true}
// ---- camera: every state is a pose, the camera eases between them
const pose=()=>{const n=small();if(n)return S.mode==='hero'?{yaw:.95,pit:.34,d:3900,x:.02,y:.0}:{yaw:.95,pit:.34,d:4900,x:-.06,y:-.235};
 const w=innerWidth/innerHeight;return S.mode==='hero'?{yaw:.98,pit:.3,d:2700,x:.02,y:.035}:S.drawer?{yaw:1.02,pit:.3,d:3300,x:.02,y:.02}:{yaw:.9,pit:.33,d:w<1.5?3300:2850,x:.235,y:-.03}};
let P={...pose(),d:pose().d*1.5,pit:.55,y:pose().y+.05},mx=0,my=0,px=0,py=0;if(!q)addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
let time=0,last=0,slow=0,pr=Math.min(devicePixelRatio||1,small()?1.6:1.75),W=0,H=0;
function size(){W=innerWidth;H=innerHeight;R.setPixelRatio(pr);R.setSize(W,H,false);cam.aspect=W/H;dirty=true}addEventListener('resize',size);size();
function draw(now){requestAnimationFrame(draw);const raw=now-last;last=now;if(S.plane&&S.pv>=.999)return;const d=Math.min(.05,raw/1000);
 if(q&&!dirty)return;if(!q)time+=d;const k=q?1:1-Math.exp(-d*2.6),t=pose();for(const n in t)P[n]+=(t[n]-P[n])*k;S.thinkT+=((S.think?1:0)-S.thinkT)*(1-Math.exp(-d*3));px+=(mx-px)*(1-Math.exp(-d*3));py+=(my-py)*(1-Math.exp(-d*3));
 const yaw=P.yaw+.1*Math.sin(time*.17)+px*.22,pit=P.pit+.035*Math.sin(time*.23+1)+py*.12;cam.position.set(150+P.d*Math.cos(pit)*Math.cos(yaw),P.d*Math.sin(pit),P.d*Math.cos(pit)*Math.sin(yaw));cam.lookAt(150,20,0);cam.setViewOffset(W,H,-P.x*W,-P.y*H,W,H);cam.updateProjectionMatrix();
 body.rotation.z=-S.a*Math.PI/180;body.rotation.x=.02*Math.sin(time*.6);body.position.y=10*Math.sin(time*.8);
 strand(S.a);sm.uniforms.uT.value+=d*(.7+1.6*S.thinkT);sm.uniforms.uG.value=S.thinkT;if(!q)streak(d);else st.visible=false;R.render(scene,cam);dirty=false;
 if(raw>45)slow++;else slow=Math.max(0,slow-.5);if(slow>50&&pr>.8){pr=Math.max(.75,pr*.7);slow=0;size()}}
requestAnimationFrame(t=>{last=t;draw(t);root.classList.add('sky-on')});
let tw=0,tz=0;const run=(fn,ms)=>{let id={on:true};if(q||!ms){fn(1);dirty=true;return id}const t0=performance.now(),f=n=>{if(!id.on)return;const u=Math.min(1,Math.max(0,(n-t0)/ms));fn(ez(u));if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f);return id};
api={ok:true,get a(){return S.a},state:S,
 to(a,ms=1200,from){if(tw)tw.on=false;const A=from==null?S.a:S.a,seq=from!=null&&Math.abs(from-S.a)>.5;const go=()=>{const A=S.a;tw=run(u=>{S.a=A+(a-A)*u;paint();cb(S.a)},ms)};if(seq){const A=S.a;tw=run(u=>{S.a=A+(from-A)*u;paint();cb(S.a);if(u===1)go()},600)}else go()},
 tail(o){if(!o){tailM.visible=false;T0=null;return}const z1=o.T.dz,same=T0&&T0.type===o.type&&T0.T.dx===o.T.dx&&JSON.stringify(T0.q)===JSON.stringify(o.q),z0=same?T0.z:tailM.visible&&T0?T0.z:z1+260;if(tz)tz.on=false;const fresh=!tailM.visible;if(!same){setShape(o)}T0.T=o.T;T0.z=z0;tailM.visible=true;tz=run(u=>{T0.z=z0+(z1-z0)*u;if(fresh)tm.opacity=Math.min(1,u*2);paint()},1300)},
 mode(m){S.mode=m;dirty=true},drawer(v){S.drawer=v;dirty=true},think(v){S.think=v},
 // the picture follows the question
 clip(s){const k=CLIPS.find(c=>c[0].test(s||''))||CLIPS[CLIPS.length-1];if(!air||q||clip===k)return;const was=clip;clip=k;const go=()=>{air.src=k[1];air.className=k[2];const c=document.getElementById('cap');if(c)c.textContent=k[3];if(S.plane)air.play().catch(()=>{})};if(S.plane&&was){air.style.opacity=0;setTimeout(()=>{go();air.style.opacity=''},650)}else go()},
 show(w){const v=w==='plane'&&air&&!q;if(v===S.plane)return;if(v&&!air.src)air.src=air.dataset.src;S.plane=v;S.pv=0;air.playbackRate=1;root.classList.toggle('plane',v);if(v){air.play().catch(()=>api.show('wing'));setTimeout(()=>{if(S.plane)S.pv=1},1400)}else setTimeout(()=>{if(!S.plane)air.pause()},1400)},
 on(f){cb=f;f(S.a)}};return api})();
