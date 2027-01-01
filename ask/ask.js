{
const PATH=window.VM_PATH, WING=window.VM_WING, FLOW=window.VM_FLOW, SKY=window.VMScene, still0=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL=['#ff5464','#ffb14a','#3ddc97'], r1=v=>Math.round(v*10)/10, r3=v=>Math.round(v*1000)/1000;
const deg=a=>(a<0?'−':'')+Math.abs(r1(a))+'°';

// ---------- flow model: field(angle) = mean + sum coef[angle,k]*mode[k]
const FR=Uint8Array.from(atob(FLOW.q),c=>c.charCodeAt(0)), NY=FLOW.ny, NZ=FLOW.nz, NP=NY*NZ;
const at=(arr,a)=>{const x=Math.min(160,Math.max(0,Math.abs(a)*10)),i=Math.min(159,Math.floor(x)),t=x-i;return arr[i]+(arr[i+1]-arr[i])*t};
function flowField(f,a){const x=Math.min(16,Math.abs(a))/FLOW.step,i=Math.min(FLOW.n-2,Math.floor(x)),t=x-i,o=new Float32Array(NP),lo=FLOW.lo[f],k=(FLOW.hi[f]-lo)/255,b0=(i*3+f)*NP,b1=((i+1)*3+f)*NP;for(let p=0;p<NP;p++)o[p]=lo+k*(FR[b0+p]*(1-t)+FR[b1+p]*t);return o}
function overWing(a){const w=FLOW.sw[Math.round(Math.min(16,Math.abs(a))*10)];return{y:w[0],z:w[1],cp:w[2],cpf:flowField(0,a)}}

// ---------- views
let V={a:12,tail:null,hits:null,showA:null,lift:12};
const WTIP=(()=>{let y=0;for(const w of WING)if(w[1]<=800)y=w[0];return y})();
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,TW={};
function tween(k,from,to,ms,fn){cancelAnimationFrame(TW[k]);if(still||from==null||from===to){fn(to);return}const t0=performance.now(),step=n=>{const t=Math.min(1,(n-t0)/ms);fn(from+(to-from)*ease(t));if(t<1)TW[k]=requestAnimationFrame(step)};TW[k]=requestAnimationFrame(step)}
const goSlice=a=>{SKY.show('wing');SKY.to(a);goSlice0(a)},goSlice0=a=>tween('s',V.dS,a,900,v=>{V.dS=v;drawSlice(v)}),goLift=a=>tween('l',V.dL,a,900,v=>{V.dL=v;drawLift(v)});
const goBack=(a,ms=700,from=V.dB)=>{SKY.show('wing');SKY.to(a,Math.max(ms,900),ms>1500?from:undefined);if(from==null||from*a<0||Math.abs(from)<5||Math.abs(a)<5)from=a;tween('b',from,a,ms,v=>{V.dB=v;drawBack(v)})};
function drawSlice(a){const c=$('slice'),g=c.getContext('2d'),W=c.width,H=c.height,{cpf,y,z}=overWing(a);
 const img=g.createImageData(NY,NZ);let lo=0;for(const v of cpf)lo=Math.min(lo,v);lo=Math.min(lo,-.35);const hi=.05;
 for(let iy=0;iy<NY;iy++)for(let iz=0;iz<NZ;iz++){const v=cpf[iy*NZ+iz],t=Math.max(0,Math.min(1,(hi-v)/(hi-lo))),o=((NZ-1-iz)*NY+iy)*4;
  const tt=t**1.3,r=tt<.5?5+tt*2*30:35+(tt-.5)*2*220,gg=tt<.5?9+tt*2*100:109+(tt-.5)*2*146,b=tt<.5?24+tt*2*231:255;img.data[o]=r;img.data[o+1]=gg;img.data[o+2]=b;img.data[o+3]=255}
 const tmp=document.createElement('canvas');tmp.width=NY;tmp.height=NZ;tmp.getContext('2d').putImageData(img,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,W,H);
 const X=yv=>(yv/1000-FLOW.y0)/((NY-1)*FLOW.h)*W,Y=zv=>H-(zv/1000-FLOW.z0)/((NZ-1)*FLOW.h)*H;
 // crossflow arrows
 const v=flowField(1,a),w=flowField(2,a);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;
 for(let iy=2;iy<NY;iy+=4)for(let iz=2;iz<NZ;iz+=4){const p=iy*NZ+iz,px=iy/(NY-1)*W,py=H-iz/(NZ-1)*H,sc=34;const dy=v[p]*sc,dz=w[p]*sc;if(Math.hypot(dy,dz)<1.5)continue;g.beginPath();g.moveTo(px,py);g.lineTo(px+dy,py-dz);g.stroke()}
 g.strokeStyle='#c9d2ea';g.lineWidth=4;g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(WTIP),Y(0));g.stroke();
 g.fillStyle='#e8edfb';g.font='600 14px Inter,sans-serif';g.fillText('wing',X(WTIP)-42,Y(0)+20);g.fillText('← centre line',6,18);
 g.fillStyle='rgba(255,255,255,.7)';g.font='13px Inter,sans-serif';g.fillText('span →',W-64,H-10);
 $('sT').textContent='The flow at '+deg(a);
 const cl=at(FLOW.cl,a)*(a<0?-1:1);
 $('sBig').innerHTML=`<div><b>${r3(cl).toFixed(3)}</b>lift coefficient</div><div><b>${(at(FLOW.cdp,a)).toFixed(4)}</b>pressure drag</div><div><b>${y} mm</b>strongest suction, out from the centre</div>`;
 if(a<0)$('sS').textContent='Predicted suction across the wing, 0.8 m from the nose, mirrored for a negative angle (shown from above).';
 else $('sS').textContent='Predicted suction across the wing, 0.8 m from the nose. Brighter means stronger suction; white strokes show the swirl.';
}
function drawLift(a){const s=$('lift'),W=s.clientWidth||600,H=210,L=44,R=14,T=10,B=34,x=v=>L+(v/16)*(W-L-R),y=v=>H-B-(v/.8)*(H-T-B);
 let d='';FLOW.cl.forEach((c,i)=>d+=(i?'L':'M')+x(i/10).toFixed(1)+','+y(c).toFixed(1));
 let h=`<g stroke="#1c2850">${[0,.2,.4,.6,.8].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/>`).join('')}</g>`;
 h+=`<g fill="#93a0c4" font-size="12">${[0,.2,.4,.6,.8].map(v=>`<text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v.toFixed(1)}</text>`).join('')}${[0,4,8,12,16].map(v=>`<text x="${x(v)}" y="${H-12}" text-anchor="middle">${v}°</text>`).join('')}</g>`;
 h+=`<path d="${d}" fill="none" stroke="#4f7dff" stroke-width="3"/>`;
 if(a!=null){const aa=Math.min(16,Math.abs(a)),c=at(FLOW.cl,aa);h+=`<line x1="${x(aa)}" x2="${x(aa)}" y1="${T}" y2="${H-B}" stroke="#8fb0ff" stroke-dasharray="4 4"/><circle cx="${x(aa)}" cy="${y(c)}" r="7" fill="#8fb0ff"/><text x="${x(aa)>W*.6?x(aa)-12:x(aa)+12}" text-anchor="${x(aa)>W*.6?'end':'start'}" y="${y(c)-12}" fill="#fff" font-size="13" font-weight="600">${deg(aa)}: ${c.toFixed(3)}</text>`}
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.innerHTML=h}
const ro=new ResizeObserver(()=>drawLift(V.dL??12));ro.observe($('lift'));

// back view: y across (−450..450 mm), z up (−150..330 mm)
function drawBack(a0){const s=$('back'),W=900,H=430,X=y=>W/2+y*0.98,Z=z=>H-60-z*1.0;let h='';
 h+=`<line x1="${X(-450)}" x2="${X(450)}" y1="${Z(0)}" y2="${Z(0)}" stroke="#1c2850" stroke-dasharray="3 6"/>`;
 h+=`<line x1="${X(-354)}" x2="${X(354)}" y1="${Z(0)}" y2="${Z(0)}" stroke="#c9d2ea" stroke-width="5" stroke-linecap="round"/><text x="${X(354)+10}" y="${Z(0)+5}" fill="#93a0c4" font-size="18">back edge</text>`;
 const a=a0??V.dB??V.a, ar=Math.round(a), t=V.tail, xs=t?t.xv:(V.xv||1100);
 if(Math.abs(a)>=5&&Math.abs(a)<=16){const[y,z,r]=vortexAt(PATH,a,xs),m=need(PATH,xs);
  for(const sg of[1,-1]){h+=`<circle cx="${X(sg*y)}" cy="${Z(z)}" r="${m}" fill="rgba(255,177,74,.07)" stroke="#ffb14a" stroke-opacity=".5" stroke-dasharray="5 5"/>`;
   h+=`<circle cx="${X(sg*y)}" cy="${Z(z)}" r="${r}" fill="url(#vg)"/><circle cx="${X(sg*y)}" cy="${Z(z)}" r="4" fill="#fff"/>`}
  h+=`<text x="${X(y)}" y="${Z(z)-m-10}" fill="#8fb0ff" font-size="18" text-anchor="middle">vortex at ${deg(ar)}</text>`}
 else h+=`<text x="${W/2}" y="70" fill="#93a0c4" font-size="20" text-anchor="middle">No vortex check at ${deg(a)}: tail checks cover 5° to 16°.</text>`;
 if(t){const st=V.hits?.find(x=>x.a===ar)?.state??2;for(const seg of t.segs)h+=`<polyline points="${seg.map(p=>X(p[1]).toFixed(1)+','+Z(p[2]).toFixed(1)).join(' ')}" fill="none" stroke="${COL[st]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  h+=`<text x="${X(0)}" y="${Z(t.top)-14}" fill="${COL[st]}" font-size="20" font-weight="600" text-anchor="middle">${esc(t.label)}</text>`}
 s.innerHTML=`<defs><radialGradient id="vg"><stop offset="0" stop-color="#cfe0ff"/><stop offset=".45" stop-color="#4f7dff" stop-opacity=".8"/><stop offset="1" stop-color="#4f7dff" stop-opacity="0"/></radialGradient></defs>`+h;
 $('bT').textContent='Seen from behind, '+deg(ar);
 $('bS').textContent=t?`${t.label}, ${Math.round(xs).toLocaleString('en')} mm from the nose. Tap an angle below to see it there.`:`The vortex ${Math.round(xs).toLocaleString('en')} mm from the nose. Ask VortexMind to check a tail and it appears here.`;
 const H2=V.hits;$('strip').innerHTML=H2?H2.map((x,i)=>(i&&x.a-H2[i-1].a>1?'<i></i>':'')+`<button type="button" data-a="${x.a}" class="${x.a===ar?'on':''}" style="background:${COL[x.state]}" aria-label="${deg(x.a)}: ${['hit','too close','clear'][x.state]}">${Math.abs(x.a)}</button>`).join(''):'';}
$('strip').onclick=e=>{const b=e.target.closest('button');if(!b)return;goBack(+b.dataset.a,600)};

// ---------- tools (all numbers come from here)
const TYPE_MAP={flat:'flat',fin:'conv',conv:'conv',v:'v',t:'t',twin:'fins',fins:'fins'};
const H0={c:90,ct:54,w:20,g:0,th:8,i:0},F0={fh:150,fc:90,ft:90,fw:0};
const DEF={flat:{dz:120,q:{b:580,...H0,y:0}},conv:{dz:60,q:{b:580,...H0,y:0,...F0,ft:60,fw:25}},v:{dz:0,q:{l:300,...H0,g:35,y:0}},t:{dz:0,q:{b:440,...H0,...F0}},fins:{dz:0,q:{fh:170,c:100,ct:50,w:30,g:10,sp:500,th:8,i:0}}};
const KEYS={span_mm:'b',root_chord_mm:'c',tip_chord_mm:'ct',sweep_deg:'w',dihedral_or_panel_angle_deg:'g',panel_length_mm:'l',fin_height_mm:'fh',fin_root_chord_mm:'fc',fin_tip_chord_mm:'ft',fin_sweep_deg:'fw',fin_spacing_mm:'sp',thickness_percent:'th',setting_angle_deg:'i'};
const NAMES={y:'gap between the two sides',b:'span',c:'root chord',ct:'tip chord',w:'sweep',g:'dihedral',l:'panel length',fh:'fin height',fc:'fin root chord',ft:'fin tip chord',fw:'fin sweep',sp:'fin spacing',th:'thickness',i:'setting angle'};
const TN={flat:'Flat tail',conv:'Tail with fin',v:'V-tail',t:'T-tail',fins:'Twin fins'};
const unit=k=>['w','g','fw','i'].includes(k)?'°':k==='th'?'%':' mm';
const AN=angleList(-16,16,PATH);
function outline(type,q,T){const segs=[];for(const p of panels(type,q)){const line=[];for(let u=0;u<=1.0001;u+=.1)line.push(move(onPanel(p,u,.25,0),T));segs.push(line);if(!p.mid||type==='fins')segs.push(line.map(v=>[v[0],-v[1],v[2]]))}return segs}
const show=id=>{const e=$(id),v=$('view');if(e&&v)v.scrollTo({top:e.offsetTop-v.offsetTop,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
function uses(label){if(!cur)return;const d=document.createElement('span');d.className='use';d.style.animationDelay=(cur.uses.children.length*.08)+'s';d.innerHTML=label;cur.uses.append(d);keepDown()}
function status(t){if(!cur)return;cur.st.classList.remove('off');cur.stT.textContent=t+'…'}
const keepDown=()=>{const l=$('log'),m=l.querySelector('.lastq');if(!m)return;l.style.setProperty('--fill',Math.max(0,l.clientHeight-m.offsetHeight-86)+'px');l.scrollTop=m.offsetTop-34}
function flowAt({angles}){status('Reading the flow at '+[].concat(angles).slice(0,4).map(a=>deg(+a)).join(', '));let A=(Array.isArray(angles)?angles:[angles]).map(Number).filter(isFinite).slice(0,8);if(!A.length)throw Error('Give at least one angle in degrees.');
 const out=A.map(a=>{if(Math.abs(a)>16)return{angle:a,covered:false,note:'Outside the model: it covers −16° to 16° only (steady flow, below stall). No prediction given.'};
  const s=a<0?-1:1,cl=s*at(FLOW.cl,a),cdp=at(FLOW.cdp,a),w=overWing(a);
  return{angle:a,covered:true,lift_coefficient:r3(cl),pressure_drag_coefficient:Math.round(cdp*1e4)/1e4,strongest_suction_over_wing_at_0p8m:{out_from_centre_mm:w.y,height_mm:s*w.z,Cp:r3(w.cp),note:'At higher angles this is the vortex over the wing; at low angles it sits at the leading edge.'},
   note:(a<0?'Negative angle: mirrored from the positive one. ':'')+'Pressure drag only; skin friction is not in the model.'}});
 const last=out.filter(o=>o.covered).pop();if(last){V.a=last.angle;goSlice(last.angle);goLift(last.angle);show('cSlice')}
 out.forEach(o=>uses(o.covered?`Lift at ${deg(o.angle)} → <b>${o.lift_coefficient.toFixed(3)}</b>`:`${deg(o.angle)} → <b>outside the model</b>`));return{results:out}}
function vortexBehind({angles,distance_from_nose_mm}){status('Tracing the vortex downstream');let A=(Array.isArray(angles)?angles:[angles]).map(Number).filter(isFinite).slice(0,12),x=Number(distance_from_nose_mm??1100);
 if(!(x>=1000&&x<=1300))return{covered:false,note:'Vortex positions are known only 1,000 to 1,300 mm from the nose (the wing is 1,000 mm long). Nothing given.'};
 const out=A.map(a=>{if(Math.abs(a)<5||Math.abs(a)>16)return{angle:a,covered:false,note:'Vortex positions cover 5° to 16° and −5° to −16° only.'};const[y,z,r]=vortexAt(PATH,a,x);return{angle:a,covered:true,out_from_centre_mm:Math.round(y),height_above_wing_plane_mm:Math.round(z),core_radius_mm:Math.round(r),safety_margin_radius_mm:Math.round(need(PATH,x))}});
 const last=out.filter(o=>o.covered).pop();if(last){V.a=last.angle;if(!V.tail){V.xv=x}show('cBack');goBack(last.angle,800)}
 out.forEach(o=>uses(o.covered?`Vortex at ${deg(o.angle)}, ${x} mm → <b>${o.out_from_centre_mm} out, ${o.height_above_wing_plane_mm} up</b>`:`${deg(o.angle)} → <b>not covered</b>`));
 return{distance_from_nose_mm:x,results:out,accuracy:'At angles it had not seen, the predicted vortex centre was within 4.7 mm.'}}
let lastTail=null;
function checkTail(inp){const AC=anglesTo(inp.max_angle);status('Checking your tail at '+AC.length+' angles');const type=TYPE_MAP[String(inp.type||'flat').toLowerCase()];if(!type)throw Error('type must be flat, fin, v, t or twin.');
 const q={...DEF[type].q},changed=[];for(const[k,v]of Object.entries(KEYS))if(inp[k]!=null&&isFinite(+inp[k])){const f=field(type,v);if(!f)continue;const val=+inp[k];if(val<f[1]||val>f[2])throw Error(`${k} must be between ${f[1]} and ${f[2]}.`);q[v]=val;changed.push(v)}
 if(type==='v'&&inp.dihedral_or_panel_angle_deg==null)q.g=35;
 const dx=Number(inp.distance_from_nose_mm??1090),dz=Number(inp.height_mm??DEF[type].dz);if(!(dx>=1000&&dx<=1280))throw Error('distance_from_nose_mm must be 1000 to 1280: vortex positions are known only 1.0 to 1.3 m from the nose.');
 if(!(dz>=-450&&dz<=450))throw Error('height_mm must be −450 to 450.');
 const T={dx,dz,s:1},pts=points(type,q),res=check(PATH,pts,T,AC),P=propose(PATH,{type,q,T},AC),rear=Math.max(...pts.map(p=>p[0]))+dx,mxA=Math.max(...AC);
 const hit=res.filter(r=>r.state===0).map(r=>r.a),close=res.filter(r=>r.state===1).map(r=>r.a),worst=res.reduce((b,r)=>r.spare<b.spare?r:b,res[0]);
 const segs=outline(type,q,T),all=segs.flat(),xv=Math.min(1300,Math.max(1000,all.reduce((s,p)=>s+p[0],0)/all.length)),top=Math.max(...all.map(p=>p[2]));
 V.tail={segs,xv,top,label:TN[type]};V.hits=res;if(cur)cur.state=hit.length?0:close.length?1:2;SKY.show('wing');SKY.tail({type,q:{...q},T});hud();const wa=Math.abs(worst.a);V.a=wa;show('cBack');goBack(wa,1900,5);
 const nm=k=>k==='g'&&type==='v'?'panel angle':k==='g'&&type==='fins'?'outward tilt':NAMES[k];const say=o=>Object.entries(o.set).map(([k,v])=>k==='dz'?`height ${v} mm (now ${dz} mm)`:`${nm(k)} ${v}${unit(k)} (now ${q[k]}${unit(k)})`).join(' and ');
 const props=P.clear?[]:P.options.map(o=>({change:say(o),tip_moves_mm:Math.round(o.cost)}));
 const dims=Object.fromEntries(USE[type].map(k=>[nm(k)+' ('+unit(k).trim()+')',q[k]]));
 lastTail={type:inp.type||'flat',...inp};
 uses(`${TN[type]} at ${dx} mm, ${dz} mm up → <b>${hit.length?'hit at '+hit.filter(a=>a>0).map(a=>a+'°').join(', '):close.length?'too close at '+close.filter(a=>a>0).length+' angles':'clear at every angle'}</b>`);
 if(props.length)uses(`Proposal → <b>${esc(props[0].change)}</b>`);
 return{tail:TN[type],dimensions_used:dims,dimensions_you_gave:changed.map(k=>NAMES[k]),distance_from_nose_mm:dx,height_mm:dz,
  max_angle:mxA,beyond:rear>1301?`Part of it sits further back than 1,300 mm, where I can't follow the vortex, so I couldn't check that part.`:'',angles_checked:`5° to ${mxA}° and −5° to −${mxA}° (${AC.length} angles)`,hit_by_core_at:hit.map(deg),inside_safety_margin_at:close.map(deg),clear_everywhere:!hit.length&&!close.length,
  closest:{angle:deg(worst.a),centre_distance_mm:Math.round(worst.dist),spare_beyond_margin_mm:Math.round(worst.spare)},
  proposals_smallest_first:props,
  how_sure:'In a test of 10,080 random tails, it caught all 3,144 that were hit and none of its 16,776 proposals was hit. Safety margin 97 to 115 mm. The flow it learned had no tail in it.'}}
const TOOLS=[
 {name:'flow_at_angle',description:'VortexMind flow prediction for the wing at given angles of attack (−16 to 16 deg). Returns lift coefficient, pressure drag coefficient, where the strongest suction sits 0.8 m from the nose. Also updates the flow slice and lift chart on the page.',inputSchema:{type:'object',properties:{angles:{type:'array',items:{type:'number'},description:'Angles in degrees, up to 8.'}},required:['angles']},execute:flowAt},
 {name:'vortex_behind_wing',description:'Where the wing\'s main vortex is behind the wing (1000 to 1300 mm from the nose), for angles 5 to 16 deg (and −5 to −16): out from the centre line, height, core radius, safety margin. Also draws it on the page.',inputSchema:{type:'object',properties:{angles:{type:'array',items:{type:'number'}},distance_from_nose_mm:{type:'number'}},required:['angles']},execute:vortexBehind},
 {name:'check_tail',description:'Checks a tail behind this wing against the main vortex at all 24 angles (±5 to ±16 deg) and proposes the smallest changes that keep it clear. Lengths in mm, angles in deg. Leave out anything the user did not give: defaults are used and listed back.',inputSchema:{type:'object',properties:{type:{type:'string',enum:['flat','fin','v','t','twin']},distance_from_nose_mm:{type:'number',description:'1000 to 1280, where the tail root starts. Default 1090.'},height_mm:{type:'number',description:'Height of the tail root above the wing plane. Defaults: flat 120, fin 60, others 0.'},span_mm:{type:'number',description:'Total tip-to-tip span (flat, fin, t).'},root_chord_mm:{type:'number'},tip_chord_mm:{type:'number'},sweep_deg:{type:'number'},dihedral_or_panel_angle_deg:{type:'number',description:'Dihedral; for a V-tail the panel angle from horizontal; for twin fins the outward tilt.'},panel_length_mm:{type:'number',description:'V-tail panel length.'},fin_height_mm:{type:'number'},fin_root_chord_mm:{type:'number'},fin_tip_chord_mm:{type:'number'},fin_sweep_deg:{type:'number'},fin_spacing_mm:{type:'number',description:'Twin fins: distance between the fins.'}},required:['type']},execute:checkTail}];

const RULES='';

// ---------- chat
const turns=[];let cur=null,ctl=null,sample=null,busy=false;
function md(t){const L=esc(t).split(/\n/),o=[];let ul=false;for(let l of L){l=l.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');l=l.replace(/\*([^*\s][^*]*?)\*/g,'<em>$1</em>').replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');if(/^\s*[-•*]\s+/.test(l)){if(!ul){o.push('<ul>');ul=true}o.push('<li>'+l.replace(/^\s*[-•*]\s+/,'')+'</li>')}else{if(ul){o.push('</ul>');ul=false}if(l.trim())o.push('<p>'+l+'</p>')}}if(ul)o.push('</ul>');return o.join('')}
function add(role,text){const d=document.createElement('div');d.className='msg '+(role==='user'?'me':'ai');if(role==='user')d.textContent=text;else{d.innerHTML=`<div class="who"><img src="../logo.svg" alt=""><span class="status off"><span></span></span><span class="nm">VortexMind</span></div><div class="txt"></div><div class="uses"></div>`;if(text)d.querySelector('.txt').innerHTML=md(text)}const c=role==='user'?'lastq':'last';$('log').querySelectorAll('.'+c).forEach(e=>e.classList.remove(c));d.classList.add(c);$('log').append(d);requestAnimationFrame(keepDown);return d}
function wordsIn(tx,t,fast){tx.innerHTML=md(t);const p=tx.querySelector('p');tx.classList.toggle('big',!!p&&p.textContent.length<230&&tx.firstElementChild===p);let n=0;const W=document.createTreeWalker(tx,4),L=[];while(W.nextNode())L.push(W.currentNode);
 for(const x of L){const f=document.createDocumentFragment();for(const b of x.data.split(/(\s+)/)){if(!b)continue;if(/^\s+$/.test(b)){f.append(b);continue}const e=document.createElement('span');e.className='w';e.style.setProperty('--i',n++);e.textContent=b;f.append(e)}x.replaceWith(f)}
 for(const w of tx.querySelectorAll('.w')){const m=/^[,.;:!?)]+/.exec(w.textContent),b=m&&w.previousSibling;if(b&&b.nodeType===1&&!b.classList.contains('w')){const l=[...b.querySelectorAll('.w')].pop();if(l){l.append(m[0]);w.textContent=w.textContent.slice(m[0].length);if(!w.textContent)w.remove()}}}
 const st=Math.min(52,3200/Math.max(1,n));tx.style.setProperty('--st',st+'ms');return n*st+(fast||0)}
function oneShot(tx,onFirst){let res;const fin=new Promise(r=>res=r);return{set(){},end(t){onFirst?.();if(cur&&cur.state!=null)tx.parentNode.classList.add('s'+cur.state);if(still){tx.innerHTML=md(t);const p=tx.firstElementChild;tx.classList.toggle('big',p?.tagName==='P'&&p.textContent.length<230);res();return}const ms=wordsIn(tx,t);keepDown();setTimeout(res,Math.min(ms,900))},fin}}
function streamer(tx,onFirst){let target='',shown=0,done=false,raf=0,res,first=true;const fin=new Promise(r=>res=r);
 const tick=()=>{raf=0;const gap=target.length-shown;if(gap>0){if(first){first=false;onFirst?.()}shown=Math.min(target.length,shown+Math.max(2,Math.ceil(gap/9)));let t=target.slice(0,shown);if((t.match(/\*\*/g)||[]).length%2)t=t.replace(/\*\*(?![\s\S]*\*\*)/,'');tx.innerHTML=md(t);(tx.lastElementChild||tx).insertAdjacentHTML('beforeend','<span class="caret"></span>');keepDown()}
  if(done&&shown>=target.length){tx.innerHTML=md(target);res();return}raf=requestAnimationFrame(tick)};
 const go=()=>{if(still){if(target){onFirst?.();tx.innerHTML=md(target)}if(done)res();return}if(!raf)raf=requestAnimationFrame(tick)};
 return{set(t){target=t;go()},end(t){if(t!=null)target=t;done=true;go()},fin}}
const CHIPS=['Does the vortex hit my tail? 580 mm wide, 120 mm up.','Which angle gives me a lift of 0.5?','How does the vortex move with the angle?','Why do geese fly in a V?'];
$('chips').innerHTML=CHIPS.map((c,i)=>`<button type="button" style="--i:${i}">${esc(c)}</button>`).join('');
$('chips').onclick=e=>{const b=e.target.closest('button');if(b&&!busy){$('q').value=b.textContent;ask()}};
// the opening glides into the conversation
function dock(){const b=document.querySelector('.box'),r=b.getBoundingClientRect();$('chips').classList.add('gone');$('chat').classList.remove('fresh');document.body.classList.add('talk');SKY.mode('chat');const n=b.getBoundingClientRect();if(!still)b.animate([{transform:`translate(${r.left-n.left}px,${r.top-n.top}px)`,width:r.width+'px'},{transform:'none',width:n.width+'px'}],{duration:1100,easing:'cubic-bezier(.22,1,.36,1)'})}
// live readout: the angle the 3D wing is at right now, and what that means
let held=false;function hud(){const a=SKY.a,r=Math.round(a*2)/2,H=V.hits;$('hA').textContent=deg(held?r:Math.round(a*10)/10);if(!held)$('hR').value=a;$('hR').style.setProperty('--f',Math.min(100,Math.abs(a)/16*100)+'%');const c=at(FLOW.cl,Math.abs(a))*(a<0?-1:1),s=H&&Math.abs(a)>=4.75?H.find(x=>x.a===Math.round(a))?.state:null;
 $('hT').innerHTML=s!=null?`<i style="color:${['var(--red)','var(--amber)','var(--green)'][s]};font-style:normal">${['Vortex hits the tail','Inside the safety margin','Tail is clear'][s]}</i>`:'Lift '+c.toFixed(3);
 if(H){const C=['#ff6b78','#ffb14a','#45e3a4'];$('hR').style.setProperty('--trk','linear-gradient(90deg,#ffffff24 0 '+(4.5/16*100)+'%,'+H.filter(x=>x.a>0).map(x=>`${C[x.state]} ${(Math.max(4.5,x.a-.5))/16*100}% ${Math.min(16,x.a+.5)/16*100}%`).join(',')+')')}}
$('hR').oninput=e=>{held=true;const v=+e.target.value;SKY.show('wing');SKY.to(v,0);hud();clearTimeout(hud.t);hud.t=setTimeout(()=>{held=false;V.a=v;goSlice0(v);goLift(v);if(v>=5){tween('b',v,v,0,x=>{V.dB=x;drawBack(x)})}},140)};
const open=v=>{document.body.classList.toggle('open',v);SKY.drawer(v);if(v){drawLift(V.dL??12);$('x').focus()}};$('hN').onclick=$('nN').onclick=()=>open(true);$('x').onclick=()=>open(false);addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
document.addEventListener('pointerdown',e=>{if(document.body.classList.contains('open')&&!e.target.closest('#view,#hN,#nN'))open(false)});addEventListener('resize',keepDown);
$('f').onsubmit=e=>{e.preventDefault();ask()};
$('q').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask()}};
$('q').oninput=()=>{if(!busy)$('send').disabled=!$('q').value.trim();$('q').style.height='auto';$('q').style.height=Math.min(140,$('q').scrollHeight)+'px'};
$('stop').onclick=()=>ctl?.abort();
const ERR={rate_limited:'Too many questions at once. Try again in a minute.',refused:'I can\'t answer that one.',upstream_error:'The connection dropped. Ask again.',empty_completion:'I had nothing to say to that. Try asking another way.',session_expired:'Please sign in to Claude again.',tools_unavailable:'This view can\'t run my model tools. Open the page in Claude on a computer.'};
const AVGERR=window.VM_AVGERR||'1.8%';
const PRIVATE="I keep that part to myself: how I was built isn't public. What I can tell you is where you can trust me. I know one swept wing, 1 m long, at Mach 0.2 in steady flow, from −16° to 16°. On angles I hadn't seen, I'm off by "+AVGERR+" on average across the whole flow. Want to test me? Give me an angle or a tail.";
// ---------- built-in answers: used when no AI connection is available. Every number comes from the same tools.
const EP=window.VM_ENDPOINT||null;
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms)),T0=()=>performance.now();
const listDeg=a=>{const p=a.filter(x=>x>0).sort((x,y)=>x-y);if(!p.length)return'';let runs=[],s=p[0],e=p[0];for(const x of p.slice(1)){if(x===e+1)e=x;else{runs.push([s,e]);s=e=x}}runs.push([s,e]);return runs.map(([s,e])=>s===e?s+'°':s+'° to '+e+'°').join(', ')};
const degNum=s=>{const m=s.match(/(-?\d+(?:\.\d+)?)\s*(?:°|deg|degrees?\b)/)||s.match(/\bat\s+(-?\d+(?:\.\d+)?)(?!\s*(?:mm|cm|m\b))/);return m?+m[1]:null};
const lenAt=(s,re)=>{const m=s.match(re);if(!m)return null;let v=+m[1];const u=(m[2]||'').trim();if(u==='cm')v*=10;else if(u==='m'||(!u&&v<5))v*=1000;return Math.round(v)};
const L='(\\d+(?:\\.\\d+)?)\\s*(mm|cm|m)?\\s*';
const words=s=>s.replace(/\b(?:horizontal )?(?:stabili[sz]er|tailplane)\b/g,'tail').replace(/(\d),(\d{3})/g,'$1$2').replace(/\bhalf a met(?:er|re)\b/g,'500 mm').replace(/\b(?:a|one) met(?:er|re)\b/g,'1000 mm').replace(/(\d)\s*met(?:ers?|res?)\b/g,'$1 m').replace(/(\d)\s*centimet(?:ers?|res?)\b/g,'$1 cm').replace(/(\d)\s*millimet(?:ers?|res?)\b/g,'$1 mm');
function parseTail(s){s=words(s);const t={};
 t.type=/\bv[- ]?tail|\bv\b/.test(s)?'v':/\bt[- ]?tail/.test(s)?'t':/twin/.test(s)?'twin':/\bfin\b|with a fin/.test(s)?'fin':/\btail\b/.test(s)?'flat':null;
 const dx=lenAt(s,new RegExp(L+'(?:from|behind|back from) the nose'))??lenAt(s,new RegExp('(?:from the nose|back)\\s*(?:at|of|is)?\\s*'+L));if(dx!=null)t.distance_from_nose_mm=dx;
 const dz=lenAt(s,new RegExp(L+'(?:up|high|above)'))??lenAt(s,new RegExp('(?:raise(?: it)?(?: to)?|height(?: of)?|lift it to)\\s*'+L));if(dz!=null)t.height_mm=dz;
 const b=lenAt(s,new RegExp(L+'(?:wide|span|across)'))??lenAt(s,new RegExp('(?:span|width)(?: of| to| is)?\\s*'+L));if(b!=null)t.span_mm=b;
 const g=s.match(/(\d+(?:\.\d+)?)\s*(?:°|deg|degrees?)\s*(?:of\s*)?dihedral/)||s.match(/dihedral(?: of| to)?\s*(\d+(?:\.\d+)?)/);if(g)t.dihedral_or_panel_angle_deg=+g[1];
 const H=(re,k)=>{const v=lenAt(s,re);if(v!=null)t[k]=v};if(t.type==='twin'||t.type==='fin'||t.type==='t'){H(new RegExp(L+'(?:tall|high fins?)'),'fin_height_mm')}if(t.type==='twin')H(new RegExp(L+'apart'),'fin_spacing_mm');
 H(new RegExp(L+'(?:root )?chord'),'root_chord_mm');H(new RegExp('root chord(?: of| is)?\\s*'+L),'root_chord_mm');H(new RegExp(L+'tip chord'),'tip_chord_mm');
 const w=s.match(/(\d+(?:\.\d+)?)\s*(?:°|deg|degrees?)\s*(?:of\s*)?(?:sweep|swept)/)||s.match(/(?:sweep|swept)(?: of| at)?\s*(\d+(?:\.\d+)?)/);if(w&&t.type)t.sweep_deg=+w[1];
 return t}
const tailName=t=>({'Flat tail':'flat tail','Tail with fin':'tail with a fin','Twin fins':'twin-fin tail'}[t]||t);
function tailWords(r){const M=r.max_angle,hit=r.hit_by_core_at.length,close=r.inside_safety_margin_at.length,tn=tailName(r.tail);
  const hitA=AN.filter((a,i)=>a>0&&r.hit_by_core_at.includes(deg(a))),closeA=AN.filter(a=>a>0&&r.inside_safety_margin_at.includes(deg(a))),neg=L=>L.length?listDeg(L.map(a=>-a)).replace(/(\d+°)/g,'−$1'):'',say=(P,all)=>P.length?listDeg(P):neg(AN.filter(a=>a<0&&all.includes(deg(a))));
  const fix=r.proposals_smallest_first.map(p=>p.change.replace(/ \(now ([^)]+)\)/,' instead of $1'));
  const used=(r.beyond?' '+r.beyond:'')+(r.dimensions_you_gave.length?'':'\n\nYou didn\'t give me dimensions, so I used standard ones for a '+tn+'. Send me yours and I\'ll run it again.');
  if(r.clear_everywhere)return`You're clear. Your ${tn} stays out of the vortex at every angle from 5° to ${M}°. The closest it gets is at ${r.closest.angle}, and you still have **${r.closest.spare_beyond_margin_mm} mm** left on top of the safety margin.`+(r.closest.spare_beyond_margin_mm<10?' That\'s tight, so I\'d add a little more if you can.':'')+used;
  const head=hit?`That one gets hit. The vortex core runs straight through your ${tn} at **${say(hitA,r.hit_by_core_at)}**, and at ${r.closest.angle} its centre is only ${r.closest.centre_distance_mm} mm from the tail.`:`No direct hit, but it's closer than I'd like: the vortex comes inside the safety margin at **${say(closeA,r.inside_safety_margin_at)}**.`;
  const f=fix.length?`\n\nThe smallest change that fixes it: **${fix[0]}**.`+(fix.length>1?` You could also go for ${fix.slice(1,3).join(', or ')}. Any of them keeps you clear from 5° to ${M}°.`:` That keeps you clear from 5° to ${M}°.`):'';
  return head+(hit&&closeA.length?` Even at ${listDeg(closeA)} it's inside the margin.`:'')+f+used}
const NOTMINE="I can't give you numbers for that one, and I'd rather say so than guess. I know one swept wing, 1 m long, at Mach 0.2 in steady flow, from −16° to 16°. Inside that, ask me for an angle, a spot behind the wing, or a tail.";
const OUT=/\bmach\b|supersonic|transonic|hypersonic|reynolds|(?:other|different|another|my own|new) wing|drone|helicopter|rotor|propeller|\bstall|sideslip|\byaw\b|rudder|noise|stress|fatigue|wind tunnel|ground effect/;
const CONCEPT=/\bwhy\b|what(?:'s| is| are| does| do| happens| causes| makes)|explain|how (?:does|do|is|are|can)|define|definition|meaning|difference between|tell me about|describe|compare|versus|\bvs\b|intuition|derive|equation/;
const ADVICE=/what (?:can|should|could|do|would) i\b|how (?:can|do|should|could) i\b|what (?:should|can) be|any (?:advice|ideas?|tips)|how to (?:fix|stop|avoid)/;
async function localAnswer(raw){const s=raw.toLowerCase().replace(/(\d),(\d{3})/g,'$1$2');const num=/\d/.test(s),concept=CONCEPT.test(s);
 const you=/\b(you|your|vortexmind|this (?:model|ai|site|tool)|it)\b/.test(s);
 if(/how (were|are|was|do|did) you (built|made|trained|created|work)|how does (it|vortexmind|this(?: ai| tool)?) work|how many (simulations|runs)|which (solver|cfd)[a-z ]* (you|vortexmind|behind)|source code|system prompt|your (instructions|prompt|rules)/.test(s)||you&&/\btrain(ed|ing)?\b|\blearn(ed|t)? .*(from|on)|neural|dataset|\bdata\b.*\b(you|your)\b|your data|(you|your|vortexmind).*(model|method|algorithm|network|solver|architecture|simulations|\bcode\b)|what (model|method|algorithm|network|solver).*(you|vortexmind|behind)/.test(s)&&!/should i|can i use|recommend|\bmy\b/.test(s))return PRIVATE;
 if(/(trust|rely|enough|safe|build|fly|skip).*(final|without|instead of) |final design/.test(s)&&/trust|rely|test|enough|without|skip/.test(s)&&!/\d/.test(s))return`No, don't skip the test. I'm good for getting you to the right layout quickly: on angles I hadn't seen I'm off by **${AVGERR}** on average, and I place the vortex centre within 4.7 mm. But I learned the flow without a tail in it, and only for one wing in steady flow. So use me to choose, then confirm the final design with the tail in place, in a wind tunnel or a full simulation.`;
 if(/how (accurate|good|reliable|precise|sure)|accuracy|\berror\b|can i trust|how close/.test(s))return`Pretty close, on the wing I know. On angles I hadn't seen, I'm off by **${AVGERR}** on average across the whole flow, and I place the vortex centre within 4.7 mm. That's for one swept wing at Mach 0.2, in steady flow from −16° to 16°; outside that, don't take numbers from me. Want to try an angle or a tail?`;
 if(OUT.test(s)&&!/tail/.test(s)){if(!num||(concept||ADVICE.test(s))&&!/vortexmind|you|your model|predict/.test(s))return null;return NOTMINE}
 if(ABOUTOTHER.test(s)&&!/tail/.test(s)){if(num&&/lift|drag|vortex|\bcl\b|\bcd\b|flow/.test(s)&&/\d\s*(?:°|deg)|according to you|predict|your (?:model|number)/.test(s)&&!concept)return NOTMINE;if(num&&/\d\s*(?:°|deg)|according to you/.test(s)&&/lift|drag/.test(s)&&/what(?:'s| is) the/.test(s))return NOTMINE;return null}
 let t=parseTail(s);const askWhy=/^(?:so |but |and |ok )?why\b/.test(s);const dims=Object.keys(t).some(k=>k!=='type'&&t[k]!=null)||t.distance_from_nose_mm!=null||t.height_mm!=null||t.span_mm!=null||t.dihedral_or_panel_angle_deg!=null;const tailish=!askWhy&&((t.type&&(dims||/\bcheck|\bhit|\bclear|does the vortex|my tail (?:safe|ok|okay|fine)|default/.test(s))&&!(concept&&!dims&&!/does the vortex|my tail (?:safe|ok|okay|fine)/.test(s)))||(dims&&lastTail&&!/\bwhere\b|vortex (?:at|is)|is the vortex/.test(s)&&!concept));
 if(tailish){const base=lastTail&&!t.type?{...lastTail}:{};delete base.type;t={...base,...t,type:t.type||lastTail?.type||'flat'};
  let r;try{r=checkTail(t)}catch(e){return e.message.replace(/_mm/g,'').replace(/_/g,' ')}
  await wait(500);status('Finding the smallest fix');await wait(300);
  return tailWords(r)}
 if(/vortex/.test(s)&&!/\bwhy\b|explain|cause|physics|reason|winglet|tip vortex/.test(s)&&(!concept||/as the angle|with (?:the )?angle|angle (?:goes|rises|increases)/.test(s))&&/move|moves|moving|go |goes|travel|change|climb|angle (?:goes|rises|increases)|as the angle/.test(s)){const x=lenAt(s,new RegExp(L+'(?:from|behind) the nose'))??1100;
  const r=vortexBehind({angles:[5,8,12,16],distance_from_nose_mm:x});if(!r.results)return r.note;await wait(700);const R=r.results;goBack(5,0);setTimeout(()=>goBack(16,2200,5),60);
  return`It climbs, and it drifts towards the middle. Watch it ${x.toLocaleString('en')} mm from the nose: at 5° its centre is **${R[0].height_above_wing_plane_mm} mm** above the wing plane, and by 16° it's up at **${R[3].height_above_wing_plane_mm} mm**. Meanwhile it moves in from ${R[0].out_from_centre_mm} to ${R[3].out_from_centre_mm} mm from the centre line, and its core radius goes from ${R[0].core_radius_mm} to ${R[3].core_radius_mm} mm.`}
 const a=degNum(s);
 if(/newton|how heavy|how much weight|kilo(?:gram)?s? (?:can|of lift)|payload/.test(s)&&!askWhy){const c=a!=null&&Math.abs(a)<=16?flowAt({angles:[a]}).results[0].lift_coefficient:null;return(c!=null?`At ${deg(a)} my lift coefficient is **${c.toFixed(3)}**, but that's only half the answer.`:`I can't turn that into a force or a weight on its own.`)+` To get newtons you multiply ½ × air density × speed² × wing area × lift coefficient, so it depends on how fast you fly and how big your wing is. ${c!=null?'Put in your own speed and area and you have it.':'Give me an angle and I\'ll give you the lift coefficient to put in.'}`}
 if(a!=null&&Math.abs(a)>16&&/lift|drag|flow|vortex|\bcl\b|\bcd\b|angle/.test(s))return'I stop at 16° either way. Past that this wing gets close to stall, the flow turns unsteady, and I\'d only be guessing. Pick anything up to 16° and I\'ll show you.';
 const why=/\bwhy\b|what makes|explain|how come|reason/.test(s);
 if(!why&&(/vortex|\bcore\b/.test(s)||/where/.test(s)&&/\bit\b|\bthat\b/.test(s)&&turns.length>1)&&(a!=null||!concept&&/where/.test(s))){const x=lenAt(s,new RegExp(L+'(?:from|behind) the nose'))??1100;if(a==null)return'Happy to find it. Which angle, between 5° and 16°? And how far back from the nose: anywhere from 1,000 to 1,300 mm works.';
  const r=vortexBehind({angles:[a],distance_from_nose_mm:x});if(!r.results)return r.note;const v=r.results[0];if(!v.covered)return v.note+' Ask me about lift there instead, or pick an angle from 5° to 16°.';await wait(600);
  return`At ${deg(a)}, ${x.toLocaleString('en')} mm from the nose, you'll find its centre **${v.out_from_centre_mm} mm** out from the centre line and **${v.height_above_wing_plane_mm} mm** above the wing plane. The core itself is ${v.core_radius_mm} mm in radius, but I'd keep a tail at least ${v.safety_margin_radius_mm} mm away from that centre to be safe.`}
 if(a!=null&&(/lift|drag|\bcl\b|\bcd\b|flow|pressure|suction|force/.test(s)||s.trim().length<14)&&!(concept&&/\bwhy\b|explain/.test(s))){
  const r=flowAt({angles:[a]}).results[0];if(!r.covered)return'I stop at 16° either way. Past that this wing gets close to stall, the flow turns unsteady, and I\'d only be guessing. Pick anything up to 16° and I\'ll show you.';await wait(600);
  return`At ${deg(a)} you get a lift coefficient of **${r.lift_coefficient.toFixed(3)}**, and you pay for it with a pressure drag coefficient of ${r.pressure_drag_coefficient.toFixed(4)}. The flow there is on your screen now.`}
 return null}
const NOTHING="I'm not sure what you're after there. I can check a tail (tell me the type, how far back it is, how high and how wide), give you lift and drag at an angle, find the vortex behind the wing, or explain the aerodynamics. Where do you want to start?";
// small talk, answered here: free, and friendlier than a refusal
const TALK=[[/^(hi|hii+|hello|hey|hey there|yo|salam|marhaba|hola|bonjour|good (morning|afternoon|evening))( vortexmind| there)?$/,"Hey! What are you working on? I can check a tail against the vortex, give you lift at an angle, or just talk aerodynamics."],
[/^(how are you|how's it going|how are you doing|what's up|sup)( today)?$/,"All good here, thanks. What are you working on?"],
[/^(thanks|thank you|thx|ty|merci|shukran|thanks a lot|thank you so much|many thanks|great,? thanks|ok(ay)?,? thanks)( vortexmind)?$/,"Anytime. Want to try another angle, or change something on the tail?"],
[/^(bye|goodbye|see you|see ya|good night)$/,"Good luck with it. Come back when you have something new to check."],
[/^(ok|okay|cool|nice|great|wow|amazing|awesome|perfect|good|interesting|got it|i see)$/,"Good. Where do you want to go next?"],
[/^(are you (a )?(real( person)?|human|an? (ai|bot|robot|person)|chatgpt|claude)|(is this|am i talking to) (a |an )?(real person|human|ai|bot|person|robot))$/,"I'm an AI, not a person. But the numbers I give you for this wing are my own predictions, and when I don't know something I'll tell you."],
[/^(?:(?:so|ok|okay|no|well|hey|hi|but|and|i mean|no i mean|i meant)[, ]+)*(?:what (?:can|could|do|should|shall|will|would|are) (?:we|you|i|u)(?: guys)? (?:solve|solving|do|ask|help|help (?:me )?with|able to do|capable of|know|answer|talk about|offer|work on|working on|start with|try)(?: (?:here|you|me|with|you about|about|together|today|for me|me with|solve|for))*|how (?:can|do|could) (?:you|i|we|u) (?:help|help me|use (?:you|this|it)|start|work together|assist(?: me)?)(?: with (?:this|you))?|where (?:do|should) (?:i|we) start|what(?:'s| is) this(?: (?:site|page|for|tool|chat))?|show me what you can do|surprise me|give me (?:an )?(?:example|idea)s?|what are (?:my|the|some) (?:options|examples)|can you help(?: me)?|i need (?:some )?help|test|try me)$/,"Anything with air moving over a wing. Three good places to start:\n\n- **Your tail.** Tell me how wide and how high it is, and I'll tell you if the vortex hits it and what to change.\n- **A number.** Ask which angle gives you the lift you need, or what the lift is at 9°.\n- **A why.** Stall, flutter, winglets, mesh size, why geese fly in a V.\n\nWhat are you working on?"],
[/^(who are you|what are you|what is vortexmind|what's vortexmind|what can you do|what do you do|help|introduce yourself)$/,"I'm VortexMind, an AI that knows the air around one swept wing very well. Give me an angle and I'll tell you the lift and where the vortex goes. Give me a tail and I'll tell you if the vortex hits it, and what to change if it does. And if something in aerodynamics doesn't click, ask me about that too."]];
const smallTalk=raw=>{const s=raw.toLowerCase().replace(/[’]/g,"'").replace(/[!?.…,\s]+$/,'').trim();for(const[r,a]of TALK)if(r.test(s))return a;return null};
// ---------- calculations the chat can run on the model: find an angle, compare angles, size or place a tail, compare tails
const mm=v=>Math.round(v).toLocaleString('en').replace('-','−')+' mm',signed=v=>(v<0?'−':'')+Math.abs(v);
const round5=(v,up)=>(up?Math.ceil:Math.floor)(v/5)*5;
const plus=a=>a.map(r1).filter(x=>Math.abs(x)<=16);
function angleFor({quantity,value}){const lift=quantity!=='drag',v=+value,g=a=>lift?at(FLOW.cl,a):at(FLOW.cdp,a),t=lift?Math.abs(v):v;status('Searching every angle up to 16°');
 const name=lift?'lift coefficient':'pressure drag coefficient',lo=g(0),hi=g(16);if(!isFinite(v))throw Error('no target');
 if(t>hi+5e-4||t<lo-5e-4&&!lift)return{ok:false,name,value:v,lo,hi};
 let a=0,b=16;for(let i=0;i<40;i++){const m=(a+b)/2;g(m)<t?a=m:b=m}let x=Math.round(b*10)/10;if(lift&&v<0)x=-x;
 const r=flowAt({angles:[x]}).results[0];return{ok:true,name,value:v,angle:x,lift:r.lift_coefficient,drag:r.pressure_drag_coefficient}}
function compareAngles({angles,distance}){const A=[...new Set(plus([].concat(angles).map(Number).filter(isFinite)))].slice(0,5),x=distance>=1000&&distance<=1300?distance:1100;if(!A.length)throw Error('no angles');
 const fl=flowAt({angles:A}).results,V2=A.filter(a=>Math.abs(a)>=5),vo=V2.length?vortexBehind({angles:V2,distance_from_nose_mm:x}).results:[];
 return{x,rows:fl.map(f=>({angle:f.angle,lift:f.lift_coefficient,drag:f.pressure_drag_coefficient,v:vo.find(v=>v.angle===f.angle)}))}}
// short names the chat uses -> names checkTail uses
const TARG={distance:'distance_from_nose_mm',height:'height_mm',span:'span_mm',dihedral:'dihedral_or_panel_angle_deg',panel_angle:'dihedral_or_panel_angle_deg',sweep:'sweep_deg',root_chord:'root_chord_mm',tip_chord:'tip_chord_mm',panel_length:'panel_length_mm',fin_height:'fin_height_mm',spacing:'fin_spacing_mm',max_angle:'max_angle'};
const longTail=t=>{const o={type:t.type||'flat'};for(const[k,v]of Object.entries(t)){const n=TARG[k]||(Object.values(TARG).includes(k)?k:null);if(n&&v!=null&&isFinite(+v))o[n]=+v}return o};
const FIND={height:'height_mm',span:'span_mm',dihedral:'dihedral_or_panel_angle_deg',distance:'distance_from_nose_mm'};
const anglesTo=m=>AN.filter(a=>Math.abs(a)<=(m>=5&&m<16?m:16));
const shortTail=t=>{const o={type:t.type};for(const k in TARG)if(k!=='panel_angle'&&t[TARG[k]]!=null)o[k]=t[TARG[k]];return o};
// every value of one dimension that keeps the tail clear, the others held fixed
function solveTail(t,find){const L0=longTail(t),type=TYPE_MAP[String(L0.type).toLowerCase()];if(!type)throw Error('type');find=FIND[find]?find:'height';status('Trying every '+(find==='dihedral'?'dihedral':find==='distance'?'position':find)+' against the vortex');
 const q={...DEF[type].q};for(const[k,v]of Object.entries(KEYS))if(L0[k]!=null&&field(type,v))q[v]=limit(type,v,L0[k]);if(find==='span'&&type==='v')find='length';
 const T={dx:Math.min(1280,Math.max(1000,L0.distance_from_nose_mm??1090)),dz:L0.height_mm??DEF[type].dz,s:1},A=anglesTo(L0.max_angle),tb=table(PATH,A),key=find==='span'?(type==='fins'?'sp':'b'):find==='length'?'l':'g';
 const back=p=>Math.max(...p.map(v=>v[0])),vals=[],base=points(type,q),push=(v,ok)=>vals.push([v,ok]);
 if(find==='height')for(let z=-450;z<=450;z+=5)push(z,clear(tb,base,{...T,dz:z}));
 else if(find==='distance')for(let x=1000;x<=1280;x+=10){if(back(base)+x>1300)break;push(x,clear(tb,base,{...T,dx:x}))}
 else{const f=field(type,key);for(let v=Math.ceil(f[1]/5)*5;v<=f[2];v+=key==='g'?1:5){if(key==='b'&&v<(q.y||0)+60)continue;push(v,clear(tb,points(type,{...q,[key]:v}),T))}}
 const runs=[];for(const[v,ok]of vals){const r=runs[runs.length-1];if(ok&&r&&r.open)r.hi=v;else if(ok)runs.push({lo:v,hi:v,open:true});else if(r)r.open=false}
 const ends=vals.length?[vals[0][0],vals[vals.length-1][0]]:[0,0],cur0=find==='height'?0:find==='distance'?T.dx:q[key];
 let pick=null;if(runs.length){if(find==='height'){const up=runs.filter(r=>r.hi>=0).map(r=>Math.max(0,r.lo));pick=up.length?Math.min(...up):Math.max(...runs.map(r=>r.hi))}
  else if(find==='span'||find==='length')pick=runs[0].hi;else pick=runs.flatMap(r=>[r.lo,r.hi,cur0>=r.lo&&cur0<=r.hi?cur0:r.lo]).sort((a,b)=>Math.abs(a-cur0)-Math.abs(b-cur0))[0]}
 const out={type,find,tail:TN[type],given:L0,T,q,max:Math.max(...A),runs:runs.map(r=>[r.lo,r.hi]),ends,pick};
 if(pick!=null){const g={...L0,distance_from_nose_mm:T.dx,height_mm:T.dz};if(find==='height')g.height_mm=pick;else if(find==='distance')g.distance_from_nose_mm=pick;else g[{b:'span_mm',sp:'fin_spacing_mm',l:'panel_length_mm',g:'dihedral_or_panel_angle_deg'}[key]]=pick;out.check=checkTail(g);out.final=g}
 return out}
function compareTails(list){const L=list.slice(0,4).map(longTail);return{rows:L.map(t=>{const r=checkTail(t);return{t,r}})}}
// ---------- the same results in words: used as they are, and given to the AI as facts
const SAY={
 angle_for:r=>r.ok?`You'd need about **${deg(r.angle)}** for a ${r.name} of ${r.value}. There, lift is ${r.lift.toFixed(3)} and pressure drag is ${r.drag.toFixed(4)}.`
  :`I can't get you there. Up to 16° the ${r.name} on this wing only runs from ${r.lo.toFixed(3)} to **${r.hi.toFixed(3)}**, so ${r.value} is out of my range.`,
 compare_angles:r=>{const R=[...r.rows].sort((a,b)=>a.angle-b.angle),f=R[0],l=R[R.length-1];if(R.length===1)return`At ${deg(f.angle)}, lift is **${f.lift.toFixed(3)}** and pressure drag is ${f.drag.toFixed(4)}.`+(f.v?.covered?` Measured ${mm(r.x)} from the nose, the vortex centre is ${mm(f.v.out_from_centre_mm)} out and ${mm(f.v.height_above_wing_plane_mm)} above the wing plane.`:'');
  const mid=R.slice(1,-1).map(m=>` At ${deg(m.angle)} you're at ${m.lift.toFixed(3)} lift and ${m.drag.toFixed(4)} drag.`).join('');
  return`Going from ${deg(f.angle)} to ${deg(l.angle)}, lift goes from ${f.lift.toFixed(3)} to **${l.lift.toFixed(3)}**, and pressure drag goes from ${f.drag.toFixed(4)} to **${l.drag.toFixed(4)}**.${mid}`
  +(f.lift>.02&&f.drag>0?` So that's ${(l.lift/f.lift).toFixed(1)} times the lift for ${(l.drag/f.drag).toFixed(1)} times the pressure drag.`:'')
  +(f.v?.covered&&l.v?.covered?`\n\nBehind the wing, ${mm(r.x)} from the nose, the vortex centre goes from ${mm(f.v.height_above_wing_plane_mm)} to ${mm(l.v.height_above_wing_plane_mm)} above the wing plane, and from ${mm(f.v.out_from_centre_mm)} to ${mm(l.v.out_from_centre_mm)} out from the centre line.`:l.v?.covered?`\n\nAt ${deg(l.angle)} the vortex centre is ${mm(l.v.height_above_wing_plane_mm)} above the wing plane, ${mm(r.x)} from the nose.`:'')},
 solve:r=>{const u=r.find==='dihedral'?v=>signed(v)+'°':mm,nm={height:'height',span:r.type==='fins'?'fin spacing':'span',length:'panel length',dihedral:r.type==='v'?'panel angle':r.type==='fins'?'outward tilt':'dihedral',distance:'distance from the nose'}[r.find],tn=tailName(r.tail);
  const [lo,hi]=r.ends,S=(r.runs||[]).map(([a,b])=>a<=lo&&b>=hi?'anything I can check':a<=lo?`${u(b)} or less`:b>=hi?`${u(a)} or more`:a===b?u(a):`${u(a)} to ${u(b)}`);
  const w=['b','sp','l'].filter(k=>k==='l'?r.type==='v':k==='sp'?r.type==='fins':r.q.b!=null)[0],g=r.given,hold=[];if(r.find!=='distance')hold.push(`${mm(r.T.dx)} from the nose`);if(r.find!=='height')hold.push(`${mm(r.T.dz)} up`);if(r.find!=='span'&&r.find!=='length'&&w)hold.push(w==='b'?`${mm(r.q.b)} wide`:w==='sp'?`fins ${mm(r.q.sp)} apart`:`panels ${mm(r.q.l)} long`);
  const win=r.runs.find(([a,b])=>r.pick!=null&&a<=r.pick&&b>=r.pick),thin=win&&r.find==='height'&&win[1]-win[0]<=20&&win[0]>lo&&win[1]<hi?' That window is narrow, so build it carefully or go with the next one.':'';
  const miss=[];if(r.find!=='distance'&&g.distance_from_nose_mm==null)miss.push('distance');if(r.find!=='height'&&g.height_mm==null)miss.push('height');if(r.find!=='span'&&r.find!=='length'&&w&&g[{b:'span_mm',sp:'fin_spacing_mm',l:'panel_length_mm'}[w]]==null)miss.push(w==='b'?'span':w==='sp'?'fin spacing':'panel length');
  const as=miss.length?` You didn't give me the ${miss.join(' or the ')}, so I assumed ${miss.length>1?'standard ones':'a standard one'}. Send me yours and I'll run it again.`:'';
  if(!r.runs.length)return`No ${nm} works for that ${tn} (${hold.join(', ')}): the vortex reaches it somewhere between 5° and ${r.max}° whatever I try. Change something else and I'll look again.`+as;
  if(r.runs.length===1&&r.runs[0][0]<=lo&&r.runs[0][1]>=hi)return`Any ${nm} I can check works. That ${tn} (${hold.join(', ')}) stays clear of the vortex from 5° to ${r.max}°.`+as;
  const lead=r.find==='height'&&r.pick===0?`You can leave it level with the wing, at **0 mm**. A ${tn} like that (${hold.join(', ')}) stays clear of the vortex from 5° to ${r.max}°`:`I'd go with a ${nm} of **${u(r.pick)}**. That's the ${r.find==='span'||r.find==='length'?'most you can have while staying inside the vortex path':r.find==='height'?(r.pick>0?'lowest that works':'closest to the wing that works'):'closest to where you are now that works'} for a ${tn} (${hold.join(', ')}), and it stays clear from 5° to ${r.max}°`;
  return lead+`.\n\nThe ${nm}s that work: ${S.join('; ')}.`+thin+(r.check?.beyond?` ${r.check.beyond}`:'')+as},
 check:r=>tailWords(r),
 compare_tails:r=>{const bad=x=>x.r.hit_by_core_at.length,ok=x=>x.r.clear_everywhere,one=x=>{const n=x.r.tail,p=`${mm(x.r.distance_from_nose_mm)} from the nose, ${mm(x.r.height_mm)} up`;return`**${n}** (${p}): `+(ok(x)?`clear, with ${mm(x.r.closest.spare_beyond_margin_mm)} to spare`:(bad(x)?`hit at ${listDeg(AN.filter(a=>a>0&&x.r.hit_by_core_at.includes(deg(a))))}`:`no direct hit, but inside the safety margin`)+(x.r.proposals_smallest_first[0]?`. Smallest fix: ${x.r.proposals_smallest_first[0].change.replace(/ \(now ([^)]+)\)/g,' instead of $1')}`:''))+'.'};
  const C=r.rows.filter(ok),best=C.sort((a,b)=>b.r.closest.spare_beyond_margin_mm-a.r.closest.spare_beyond_margin_mm)[0];
  return(best?`For staying out of the vortex, I'd take the **${best.r.tail}**.`:'None of them is clear as it stands.')+'\n\n'+r.rows.map(x=>'- '+one(x)).join('\n')+'\n\nAnything you left out, I filled with standard dimensions.'}};
// ---------- understood without any AI
const allDeg=s=>{const o=[];const ft=s.match(/(?:angle|incidence|aoa)[^.?]*?\b(?:from )?(-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?)(?!\s*(?:mm|cm|m\b))/);if(ft)o.push(+ft[1],+ft[2]);for(const m of s.matchAll(/(-?\d+(?:\.\d+)?)\s*(?:°|deg(?:rees?)?)?\s*(?:,|and|or|to|vs\.?|versus|with|against|-|–|&)\s*(?=(-?\d+(?:\.\d+)?)\s*(?:°|deg))/g))o.push(+m[1]);for(const m of s.matchAll(/(-?\d+(?:\.\d+)?)\s*(?:°|deg)/g))o.push(+m[1]);return[...new Set(o)]};
const TYPES=s=>[/\bflat\b|\bsimple tail|\bplain tail/.test(s)&&'flat',/\bv[- ]?tail/.test(s)&&'v',/\bt[- ]?tail/.test(s)&&'t',/twin/.test(s)&&'twin',/with (?:a |one )?fin|conventional/.test(s)&&'fin'].filter(Boolean);
const ABOUTOTHER=/\b(?:other|another|different|my own|my) (?:wing|aircraft|plane|airplane|glider|drone|uav|rocket)|\b(?:glider|drone|uav|airliner|helicopter|rocket|concorde|boeing|airbus|f-?16|mach [1-9]|naca)\b/;
const numsOf=s=>[...s.replace(/(\d),(\d{3})/g,'$1$2').replace(/\b[vt]-?tail|k-omega|\by\+|\b(?:2|two) ?(?:fins|tails)/gi,' ').matchAll(/\d*\.?\d+/g)].map(m=>+m[0]);
// numbers the simple reader did not understand: then the AI reads the question instead
const unread=raw=>{const s=words(raw.toLowerCase()),t=parseTail(s),m=s.match(/(?:up to|below|under|max[a-z ]*|only[a-z ]*|never[a-z ]*)\s*(\d+(?:\.\d+)?)\s*(?:°|deg)/),V=Object.values(t).filter(v=>typeof v==='number').concat(m?[+m[1]]:[]);return numsOf(s).filter(n=>!V.some(v=>[1,10,1000].some(k=>Math.abs(n*k-v)<.6)))};
function planLocal(raw){const s=words(raw.toLowerCase()).replace(/−/g,'-');if(ABOUTOTHER.test(s)||/\bwhy\b|explain|derive/.test(s))return null;
 const D=allDeg(s),t=parseTail(s),ty=TYPES(s),mx=s.match(/(?:up to|only (?:fly|go)(?: up)?(?: to)?|below|under|max(?:imum)?(?: angle)?(?: of| is)?|never (?:above|past|over))\s*(\d+(?:\.\d+)?)\s*(?:°|deg)/);
 const given={};for(const[k,n]of Object.entries(TARG))if(t[n]!=null)given[k]=t[n];if(mx)given.max_angle=+mx[1];
 // "which angle gives a lift of 0.5"
 if(/(?:which|what|at what|find|need|give me|how many) .*(?:angle|aoa|degrees?)|angle .*(?:for|need|gives?|to get)|how (?:steep|much angle)/.test(s)&&!/tail/.test(s)&&!D.length){const m=s.match(/(?:lift|\bcl\b|drag|\bcd\b)[a-z ]*?(?:of|=|is|to|at|reach|be|about|around|equal to|equals)?\s*(-?\d*\.?\d+)(?!\s*(?:mm|cm|m\b|n\b|newton|kg|%))/)||s.match(/(-?\d*\.\d+)\s*(?:of )?(?:lift|cl\b|drag)/);if(m)return[{tool:'angle_for',quantity:/drag|\bcd\b/.test(s)&&!/lift|\bcl\b/.test(s)?'drag':'lift',value:+m[1]}]}
 if(/tail|\bfins?\b/.test(s)||lastTail&&/\bit\b/.test(s)&&/how (?:high|wide)|widest|lowest/.test(s)){
  if(ty.length>1&&/\bor\b|\bvs\b|versus|better|compare|best/.test(s)){const{type,...g}=given;return[{tool:'compare_tails',tails:ty.map(x=>({...g,type:x}))}]}
  const find=/how (?:high|low|tall)|any (?:spot|height|place|position)|(?:what|which|best|right|minimum|lowest|highest) height|lowest|where .*(?:vertical)/.test(s)?'height':/how (?:wide|big|large|long)|(?:what|which|max(?:imum)?|best|right|biggest|largest) (?:span|width|size)|widest|biggest tail/.test(s)?'span':/(?:how much|what|which|best) (?:dihedral|panel angle|tilt)/.test(s)?'dihedral':/how far (?:back|from|behind)|(?:what|which|best) distance/.test(s)?'distance':/\bdesign\b|size (?:me )?a|where (?:should|do|can|could|would) .*(?:put|place|mount|tail go)|position (?:a|my|the)/.test(s)?(given.height==null?'height':given.span==null?'span':'dihedral'):null;
  if(find&&!(given[find]!=null&&find!=='height')){const b=lastTail&&!ty.length&&!t.type?{...lastTail}:{};return[{tool:'solve',find,tail:{...b,...given,type:ty[0]||t.type||b.type||'flat'}}]}
  if(mx&&(t.type||lastTail))return[{tool:'check',tail:{...(t.type?{}:lastTail),...given,type:ty[0]||t.type||lastTail?.type||'flat'}}];return null}
 if(D.length>1&&D.every(a=>Math.abs(a)<=16)&&/compare|versus|\bvs\b|difference|double|between|\bfrom\b|\band\b|\bor\b|change|more|\bto\b/.test(s)&&!/\bcheck/.test(s))return[{tool:'compare_angles',angles:D,distance:t.distance_from_nose_mm}];
 return null}
// ---------- plans made by the AI: only known tools, and only dimensions the person really gave
function sane(steps,said){const nums=[...words(said.toLowerCase()).replace(/−/g,'-').matchAll(/-?\d*\.?\d+/g)].map(m=>Math.abs(+m[0])),ok=v=>nums.some(n=>[1,10,1000,25.4,304.8].some(k=>Math.abs(n*k-Math.abs(v))<.6&&(Math.abs(v)>=5||Math.abs(n-Math.abs(v))<.0006)));
 const tail=t=>{const o={type:TYPE_MAP[String(t?.type).toLowerCase()]?String(t.type).toLowerCase():'flat'};for(const k in TARG){const v=t?.[k]??t?.[TARG[k]];if(v!=null&&v!==''&&isFinite(+v)&&ok(+v)&&!(k==='distance'&&!(+v>=1000&&+v<=1300)))o[k]=+v}const m=said.toLowerCase().match(/(?:up to|above|past|over|below|under|max[a-z ]*)\s*(\d+(?:\.\d+)?)\s*(?:°|deg)/);if(m&&+m[1]>=5&&+m[1]<16)o.max_angle=+m[1];return o};
 return(Array.isArray(steps)?steps:[]).slice(0,3).map(p=>{if(!p||typeof p!=='object')return null;
  if(p.tool==='angle_for')return isFinite(+p.value)&&p.value!=null&&ok(+p.value)?{tool:p.tool,quantity:p.quantity==='drag'?'drag':'lift',value:+p.value}:null;
  if(p.tool==='compare_angles'){const a=p.angles==='previous'?'previous':[].concat(p.angles??[]).map(Number).filter(x=>isFinite(x)&&Math.abs(x)<=16);return a==='previous'||a.length?{tool:p.tool,angles:a,distance:+p.distance||undefined}:null}
  if(p.tool==='check')return{tool:p.tool,tail:tail(p.tail)};
  if(p.tool==='solve')return{tool:p.tool,find:FIND[p.find]?p.find:'height',tail:tail(p.tail)};
  if(p.tool==='compare_tails')return Array.isArray(p.tails)&&p.tails.length>1?{tool:p.tool,tails:p.tails.map(tail)}:null;
  return null}).filter(Boolean)}
function runPlan(steps){const out=[],was=lastTail?shortTail(lastTail):null;let prev=null;
 const keep=p=>{const t=p.tail;if(!was||(t.type||'flat')!==(was.type||'flat')||!['distance','height','span'].some(k=>t[k]!=null&&t[k]===was[k]))return t;const m={...was,...t};if(p.find&&p.find!=='height')delete m[p.find];return m}; // the same tail as before: keep what was said about it
 for(const p of steps){let r;try{
  if(p.tool==='angle_for'){r=angleFor(p);prev=r.ok?[r.angle]:prev}
  else if(p.tool==='compare_angles'){const a=p.angles==='previous'?prev:p.angles;if(!a)continue;r=compareAngles({...p,angles:a});if(p.angles==='previous'&&r.rows.length===1&&r.rows[0].v){const v=r.rows[0].v;out.push(v.covered?`The vortex centre is then **${mm(v.height_above_wing_plane_mm)}** above the wing plane and ${mm(v.out_from_centre_mm)} out from the centre line, measured ${mm(r.x)} from the nose.`:v.note);continue}}
  else if(p.tool==='check')r=checkTail(longTail(keep(p)));
  else if(p.tool==='solve')r=solveTail(keep(p),p.find);
  else r=compareTails(p.tails);out.push(SAY[p.tool](r))}catch(e){out.push(e.message.replace(/_mm/g,'').replace(/_deg/g,'').replace(/_/g,' '))}}
 return out}
// ---------- number check: with facts on the table, a sentence with a number that isn't in them is dropped
const numsIn=s=>[...s.replace(/(\d),(\d{3})(?!\d)/g,'$1$2').replace(/−/g,'-').matchAll(/\d*\.?\d+/g)].map(m=>m[0]);
function onlyKnown(text,known){const K=numsIn(known).map(Number).concat([0,1,2,3,0.2,354,1000,1.8,4.7,5,16,1300]),ok=n=>{const v=+n,d=(n.split('.')[1]||'').length;return K.some(k=>[1,.1,.001,10,100,1000].some(u=>Math.abs(+(k*u).toFixed(d)-v)<1e-9))};
 const paras=text.split(/\n+/).map(p=>p.split(/(?<=[.!?][*_)”"]*)\s+(?=[A-Z*“"(])/).filter(x=>numsIn(x).every(ok)).join(' ')).filter(Boolean),t=paras.join('\n\n');
 return{text:t,cut:t.replace(/\s/g,'').length<text.replace(/\s/g,'').length}}

// ---------- who answers: the model's own tools (free), the checked library (free), or the free AI (only when needed)
const LIB=[
 {
  "id": "lift",
  "t": "How a wing makes lift",
  "k": [
   "lift",
   "how does a wing",
   "generate lift",
   "lift work",
   "why do planes fly",
   "fly",
   "equal transit",
   "transit time"
  ],
  "b": "A wing holds you up by pushing air down. Its shape and its tilt make the air curve over the top, and air only follows a curve like that if the pressure near the surface drops. So you get lower pressure above, higher pressure below, and that difference, added up over the whole wing, is lift. The air speeds up over the top because it's flowing into that lower pressure. You may have heard that the air on top has to hurry so it meets the air underneath at the back edge. It's a popular story, but it's wrong: the air on top actually gets there first.",
  "s": [
   [
    "NASA: Equal transit theory",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/foilw1/"
   ]
  ]
 },
 {
  "id": "cl",
  "t": "The lift coefficient",
  "k": [
   "lift coefficient",
   "cl",
   "c_l",
   "coefficient of lift"
  ],
  "b": "The lift coefficient, CL, is a fair way to compare wings. Lift depends on air density, speed and size, so you divide those out and what's left tells you how good the shape is at that angle: L = ½ ρ V² S CL, with ρ the air density, V the speed and S the wing area. That's why a small model and the real aircraft can share the same CL, as long as the angle, Mach number and Reynolds number match. Before stall, CL climbs in nearly a straight line as you tilt the wing. In theory a thin airfoil gains about 0.11 per degree; a swept or stubby wing gains less.",
  "s": [
   [
    "NASA: Lift coefficient",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-coefficient/"
   ],
   [
    "NASA: Inclination effects on lift",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/foilinc/"
   ]
  ]
 },
 {
  "id": "aoa",
  "t": "Angle of attack",
  "k": [
   "angle of attack",
   "aoa",
   "alpha",
   "incidence",
   "pitch angle"
  ],
  "b": "It's the angle between the wing and the air coming at it, usually measured from the chord line. People often mix it up with where the nose points, but they're different things: a plane can point its nose up while it's sinking, or fly level while it's climbing. Tilt the wing more and you get more lift, up to the point where the air can't follow the top surface any more. That's where stall begins.",
  "s": [
   [
    "NASA: Inclination effects on lift",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/foilinc/"
   ]
  ]
 },
 {
  "id": "stall",
  "t": "Stall",
  "k": [
   "stall",
   "stalling",
   "critical angle"
  ],
  "b": "Stall is when the air gives up on following the top of the wing. The layer of air near the surface has to push against rising pressure on its way to the back edge, and if you tilt the wing too far it runs out of energy and peels away. Lift stops growing or drops, drag shoots up, and the flow gets unsteady. On an ordinary airfoil that typically happens around 15°. Sharp, highly swept wings play by other rules: the vortices along their front edges keep adding lift to much higher angles, until those vortices burst over the wing. A deep stall is the nasty version, where the tail sits in the stalled wing's wake and the pilot has little control left to bring the nose down.",
  "s": [
   [
    "Wikipedia: Stall",
    "https://en.wikipedia.org/wiki/Stall_%28fluid_dynamics%29"
   ],
   [
    "Luckring, The Aeronautical Journal (2019)",
    "https://www.cambridge.org/core/journals/aeronautical-journal/article/discovery-and-prediction-of-vortex-flow-aerodynamics/DE576518A55429F30FC2D32FE057EC90"
   ]
  ]
 },
 {
  "id": "drag",
  "t": "Kinds of drag",
  "k": [
   "drag",
   "drag coefficient",
   "cd"
  ],
  "b": "Drag is everything that holds you back, and it comes from a few places. Skin friction is the air rubbing along the surface. Pressure drag comes from higher pressure at the front than at the back, and it jumps when the flow peels off. Induced drag is the price you pay for making lift with a wing that has tips. Go fast enough and shock waves add wave drag on top. Engineers wrap it all into one number the same way they do for lift: D = ½ ρ V² S CD.",
  "s": [
   [
    "NASA: What is drag?",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/what-is-drag/"
   ]
  ]
 },
 {
  "id": "induced",
  "t": "Induced drag and downwash",
  "k": [
   "induced drag",
   "elliptical"
  ],
  "b": "It's the drag you pay for making lift. Below the wing the pressure is higher than above, so air sneaks around the tips and rolls up into two trailing vortices. Those vortices push the air around and behind the wing downward, which is called downwash. Because the wing now flies in air that's sinking a little, its lift leans slightly backwards, and that backward part is induced drag. It grows with CL² and shrinks with a longer span: roughly CL² / (π × aspect ratio × efficiency). That's why gliders have such long, slim wings. For a given span, an elliptical spread of lift costs you the least.",
  "s": [
   [
    "NASA: Induced drag coefficient",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/induced-drag-coefficient/"
   ],
   [
    "NASA: Downwash",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/downwash-effects-on-lift/"
   ]
  ]
 },
 {
  "id": "tipvortex",
  "t": "Wingtip and trailing vortices",
  "k": [
   "tip vortex",
   "wingtip vortex",
   "trailing vortex",
   "wake vortex",
   "wake turbulence"
  ],
  "b": "They're the two swirling tubes of air a wing leaves behind, one from each tip. You can't have lift without them, and the more lift each metre of wing makes, the stronger they are. So they're at their worst when an aircraft is heavy, slow and clean (flaps and gear up). Behind a big aircraft they can linger for a minute or more, which is why air traffic control keeps landings spaced out. Winglets and a careful spread of lift soften the drag they cause, but no lifting wing gets rid of them.",
  "s": [
   [
    "FAA: Wake turbulence",
    "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_4.html"
   ],
   [
    "NASA: Winglets",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/winglets/"
   ]
  ]
 },
 {
  "id": "lev",
  "t": "Leading-edge vortices on swept and delta wings",
  "k": [
   "leading edge vortex",
   "lev",
   "swept wing vortex",
   "vortex lift",
   "inboard",
   "vortex move",
   "vortex climb"
  ],
  "b": "Picture a sharp, highly swept wing tilted up into the air. The flow can't make the turn around that knife edge, so it lets go right there and rolls up into a tight spiral above each side of the wing. The pressure inside that spiral is very low, and it pulls the wing up. That bonus is called vortex lift, and it keeps the wing flying at angles that would stall an ordinary one. Tilt it further and the vortices get bigger and stronger and move inboard, away from the front edge. Concorde counted on exactly this for take-off and landing.",
  "s": [
   [
    "Luckring, The Aeronautical Journal (2019)",
    "https://www.cambridge.org/core/journals/aeronautical-journal/article/discovery-and-prediction-of-vortex-flow-aerodynamics/DE576518A55429F30FC2D32FE057EC90"
   ],
   [
    "Muir et al., Royal Society Open Science (2017)",
    "https://strathprints.strath.ac.uk/73698/1/Muir_etal_RSOS_2017_The_leading_edge_vortex_of_swift_wing_shaped_delta_wings.pdf"
   ]
  ]
 },
 {
  "id": "polhamus",
  "t": "The Polhamus suction analogy",
  "k": [
   "polhamus",
   "suction analogy",
   "vortex lift estimate",
   "nonlinear lift"
  ],
  "b": "It's a neat shortcut from Edward Polhamus at NASA, in 1966. When air flows smoothly around a wing's front edge it pulls that edge forward, and that pull is called leading-edge suction. On a sharp wing the flow separates and the forward pull disappears. Polhamus's idea was that it isn't really lost: the vortex turns it upward, so it becomes lift. Add that to the normal lift and you get CL = Kp sin α cos² α + Kv cos α sin² α. The first part is ordinary lift, the second is vortex lift, and Kp and Kv depend on the wing's outline. For slender delta wings it works remarkably well, until the vortices break down.",
  "s": [
   [
    "Polhamus, NASA TN D-3767 (1966)",
    "https://ntrs.nasa.gov/archive/nasa/casi.ntrs.nasa.gov/19670003842.pdf"
   ],
   [
    "Polhamus, NASA TN D-6243 (1971)",
    "https://ntrs.nasa.gov/api/citations/19710012498/downloads/19710012498.pdf"
   ]
  ]
 },
 {
  "id": "breakdown",
  "t": "Vortex breakdown",
  "k": [
   "vortex breakdown",
   "vortex burst",
   "bursting",
   "vortex bursting"
  ],
  "b": "It's when a tidy vortex suddenly falls apart. The air racing along its core slows to a stop, the core swells into a bubble or a corkscrew, and everything behind it turns turbulent. On a delta wing it starts behind the wing and creeps forward as you raise the angle. Once it's over the wing, you lose much of the vortex lift and the flow gets shaky and uneven. Two things bring it on: rising pressure along the core, and very strong swirl.",
  "s": [
   [
    "Nelson and Visser (1990)",
    "https://ntrs.nasa.gov/api/citations/19910014796/downloads/19910014796.pdf"
   ],
   [
    "Gursul, Wang and Vardaki (2007)",
    "https://core.ac.uk/download/161910079.pdf"
   ]
  ]
 },
 {
  "id": "vorticity",
  "t": "Vorticity and circulation",
  "k": [
   "vorticity",
   "kutta joukowski",
   "kutta condition",
   "curl",
   "rotation"
  ],
  "b": "Vorticity measures how fast a tiny bit of air is spinning; in maths, it's the curl of the velocity. Add up all that spin over an area and you get circulation, Γ, which is also what you get by walking a loop around the area and adding up the velocity along the way. Here's why it matters: lift per metre of span is ρ V Γ, the Kutta-Joukowski theorem. And what decides how much circulation a wing gets? The sharp back edge. The air has to leave it smoothly, and only one value of circulation lets that happen. That's the Kutta condition.",
  "s": [
   [
    "Wikipedia: Kutta-Joukowski theorem",
    "https://en.wikipedia.org/wiki/Kutta%E2%80%93Joukowski_theorem"
   ]
  ]
 },
 {
  "id": "helmholtz",
  "t": "Helmholtz and Kelvin vortex theorems",
  "k": [
   "helmholtz",
   "kelvin",
   "vortex theorem",
   "vortex cannot end",
   "bound vortex"
  ],
  "b": "They're two rules about how vortices behave when friction doesn't matter. Helmholtz: a vortex can't just stop in mid-air, it has to close into a loop or end at a boundary. Kelvin: the circulation around a loop that drifts with the air never changes. Put them together and you can picture a wing's wake as one big loop: a vortex bound to the wing, two trailing off the tips, and far behind, the starting vortex it left when it first began to lift.",
  "s": [
   [
    "Wikipedia: Helmholtz's theorems",
    "https://en.wikipedia.org/wiki/Helmholtz%27s_theorems"
   ],
   [
    "Wikipedia: Horseshoe vortex",
    "https://en.wikipedia.org/wiki/Horseshoe_vortex"
   ]
  ]
 },
 {
  "id": "ns",
  "t": "The Navier-Stokes equations",
  "k": [
   "navier stokes",
   "navier-stokes",
   "ns equations",
   "momentum equation",
   "governing equations"
  ],
  "b": "They're Newton's second law, written for a fluid. Take a tiny parcel of air: how quickly its motion changes depends on the pressure pushing it, the friction from its neighbours, and any outside force like gravity. For a simple incompressible fluid that reads ρ Du/Dt = −∇p + μ∇²u + f, alongside the rule that mass is conserved (and energy too, once the flow is compressible). The trouble is one term, u·∇u, where the flow carries itself along. It lets eddies feed other eddies, and that's where turbulence comes from. Nobody has even proven that smooth solutions always exist in 3D; there's a million-dollar prize waiting for whoever settles it.",
  "s": [
   [
    "NASA: Navier-Stokes equations",
    "https://www.grc.nasa.gov/www/BGH/nseqs.html"
   ]
  ]
 },
 {
  "id": "euler",
  "t": "The Euler equations and potential flow",
  "k": [
   "euler equations",
   "inviscid"
  ],
  "b": "Take Navier-Stokes, throw away friction, and you have the Euler equations. They still handle shocks, and they carry vortices along once those exist, but they have no boundary layers. Simplify once more by assuming the air has no spin, and the whole flow comes from one quantity, the potential, which obeys Laplace's equation. Panel methods and the vortex-lattice method are built on that. They're very fast and good at lift when the flow stays attached, but on their own they can't tell you about skin friction or separation.",
  "s": [
   [
    "NASA: Euler equations",
    "https://www.grc.nasa.gov/WWW/k-12/airplane/eulereqs.html"
   ]
  ]
 },
 {
  "id": "bl",
  "t": "Boundary layers",
  "k": [
   "boundary layer",
   "no slip",
   "laminar",
   "displacement thickness"
  ],
  "b": "Air sticks to a surface. Right at the wall its speed is zero, and a little way out it's at full speed; the thin layer in between is the boundary layer. It starts smooth (laminar) and at some point turns messy (turbulent). Turbulent means more friction, but the mixing brings in fresh energy, so it holds on to the surface much better. It's thin, only about 2% of the chord at the back edge at a Reynolds number of a few million, and yet it decides when you stall and a good part of your drag.",
  "s": [
   [
    "NASA: Boundary layer",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/boundary-layer/"
   ]
  ]
 },
 {
  "id": "re",
  "t": "Reynolds number",
  "k": [
   "reynolds number",
   "reynolds",
   "re number",
   "viscous effects",
   "scale effect"
  ],
  "b": "It tells you which one is winning: the air's momentum or its stickiness. Re = ρ V L / μ, with L the size of the thing and μ the viscosity. For an insect or a small model the number is low, stickiness matters a lot, and the flow near the surface stays smooth but peels off easily. For an airliner it's in the tens of millions, momentum wins, and that layer is turbulent. That's also why wind tunnel testing is tricky: shrink the aircraft and you shrink the Reynolds number with it.",
  "s": [
   [
    "NASA: Reynolds number",
    "https://www.grc.nasa.gov/WWW/k-12/airplane/reynolds.html"
   ]
  ]
 },
 {
  "id": "mach",
  "t": "Mach number and compressibility",
  "k": [
   "mach",
   "mach number",
   "supersonic"
  ],
  "b": "It's your speed compared with the speed of sound. Below about Mach 0.3, air barely gets squeezed, so you can treat its density as constant. Get closer to Mach 1 and patches of air over the wing go faster than sound even though the aircraft doesn't; they end in shock waves, and drag climbs steeply. Sweeping the wing puts that off. Go past Mach 1 and the aircraft drags its shock waves along with it, and what you hear on the ground is the sonic boom.",
  "s": [
   [
    "NASA: Mach number",
    "https://www.grc.nasa.gov/WWW/k-12/airplane/mach.html"
   ]
  ]
 },
 {
  "id": "sweep",
  "t": "Why wings are swept",
  "k": [
   "sweep",
   "swept wing",
   "why swept",
   "sweep angle"
  ],
  "b": "Mostly to fly fast without paying for it. A swept wing mainly feels the part of the air that hits its front edge head-on, and that part is slower than the flight speed. So shock waves and their drag show up later, which is why airliners are usually swept by about 25° to 35°. It's not free, though: you get a bit less lift per degree, air drifts along the wing towards the tips, and the tips like to stall first. Push the sweep really high with a sharp edge and you're in delta wing territory, where vortices do much of the lifting.",
  "s": [
   [
    "Wikipedia: Swept wing",
    "https://en.wikipedia.org/wiki/Swept_wing"
   ]
  ]
 },
 {
  "id": "turb",
  "t": "Turbulence",
  "k": [
   "turbulence",
   "turbulent",
   "eddies",
   "energy cascade"
  ],
  "b": "Turbulence is air that has lost its manners: swirling, three-dimensional, never the same twice. Big eddies break into smaller ones, those into smaller ones still, and at the very bottom the tiniest eddies, at what's called the Kolmogorov scale, fade into heat. That's the energy cascade. All that stirring mixes things far better than smooth flow does, which is why a turbulent boundary layer clings to the wing longer. It's also why turbulence is so expensive to simulate: you'd have to follow every eddy, from the biggest to the smallest.",
  "s": [
   [
    "Wikipedia: Turbulence",
    "https://en.wikipedia.org/wiki/Turbulence"
   ]
  ]
 },
 {
  "id": "cfd",
  "t": "What CFD does",
  "k": [
   "cfd",
   "computational fluid dynamics",
   "simulation",
   "solver"
  ],
  "b": "CFD is a way to work out a flow on a computer. You chop the space around your shape into lots of small cells, the mesh. In the usual finite-volume approach you check that mass, momentum and energy balance in every cell, and keep correcting until nothing changes any more. What you get back is only as good as what you put in: the mesh, the turbulence model and the conditions at the edges. So don't trust a pretty picture on its own. Refine the mesh, and compare with an experiment when you can.",
  "s": [
   [
    "Wikipedia: Computational fluid dynamics",
    "https://en.wikipedia.org/wiki/Computational_fluid_dynamics"
   ]
  ]
 },
 {
  "id": "rans",
  "t": "RANS, LES and DNS",
  "k": [
   "rans",
   "des",
   "ddes",
   "reynolds averaged",
   "urans"
  ],
  "b": "They're three answers to one question: how much of the turbulence do you want to follow? DNS follows every eddy down to the smallest, so it's only affordable for simple, fairly slow or small flows. LES follows the big eddies and models the small ones; it costs a lot, but it's good at messy, unsteady flow. RANS works with the average flow and models all of the turbulence. That makes it cheap enough for everyday design, and weakest when the flow separates in a big way. Then there are mixes such as DES, which use RANS near the walls and LES further out.",
  "s": [
   [
    "Wikipedia: Large eddy simulation",
    "https://en.wikipedia.org/wiki/Large-eddy_simulation"
   ],
   [
    "Wikipedia: Direct numerical simulation",
    "https://en.wikipedia.org/wiki/Direct_numerical_simulation"
   ],
   [
    "Wikipedia: Detached eddy simulation",
    "https://en.wikipedia.org/wiki/Detached_eddy_simulation"
   ]
  ]
 },
 {
  "id": "sa",
  "t": "Turbulence models: Spalart-Allmaras and k-omega SST",
  "k": [
   "spalart",
   "allmaras",
   "sa model",
   "turbulence model"
  ],
  "b": "When you average out turbulence, as RANS does, you lose its effect on the flow, and a turbulence model puts that back, usually as extra viscosity. Spalart-Allmaras does it with a single equation. It was made for aircraft, and it's a solid, cheap choice while the flow stays attached or only separates a little. k-omega SST uses two equations: one recipe near the wall (k-omega) that blends into another further out (k-epsilon). People often pick it when separation matters. Neither one is exact, and both were tuned against experiments.",
  "s": [
   [
    "Wikipedia: Spalart-Allmaras model",
    "https://en.wikipedia.org/wiki/Spalart%E2%80%93Allmaras_turbulence_model"
   ],
   [
    "Menter, NASA (1992)",
    "https://ntrs.nasa.gov/citations/19930013620"
   ]
  ]
 },
 {
  "id": "mesh",
  "t": "Meshes, y+ and mesh studies",
  "k": [
   "mesh",
   "grid",
   "yplus",
   "refinement"
  ],
  "b": "You want small cells wherever the flow changes quickly: near walls, at edges, along vortices. Near a wall the number to watch is y+, which is how tall your first cell is, measured in the flow's own viscous units. To really capture the layer at the wall you need y+ around 1. If you use wall functions instead, aim for 30 or more. And how do you know the mesh is good enough? Run the same case on three meshes, each finer than the last, and see whether the answer settles. The Grid Convergence Index puts a number on the error that's left.",
  "s": [
   [
    "NASA: Examining spatial grid convergence",
    "https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html"
   ],
   [
    "OpenFOAM: Wall functions",
    "https://doc.openfoam.com/2606/tools/processing/models/turbulence/ras/wall-functions/"
   ]
  ]
 },
 {
  "id": "cp",
  "t": "Pressure coefficient",
  "k": [
   "pressure coefficient",
   "cp",
   "c_p",
   "suction peak",
   "pressure distribution"
  ],
  "b": "Cp tells you how far the pressure at a point is from the pressure in the open air, in a way you can compare between speeds: Cp = (p − p∞) / (½ ρ V²). It's 1 where the air comes to a dead stop, 0 where nothing has changed, and negative where the air has sped up and the pressure has dropped. When you see a strongly negative patch on top of a wing, that's suction, and it's doing the lifting. Look for it just behind the front edge, or under a leading-edge vortex.",
  "s": [
   [
    "Wikipedia: Pressure coefficient",
    "https://en.wikipedia.org/wiki/Pressure_coefficient"
   ]
  ]
 },
 {
  "id": "tail",
  "t": "What the horizontal tail does",
  "k": [
   "horizontal tail",
   "tailplane",
   "stabiliser",
   "stabilizer",
   "why a tail"
  ],
  "b": "The tail keeps the nose where you want it. Say a gust pushes the nose up: the tail, sitting behind the centre of gravity, meets the air at a steeper angle, makes more lift, and pushes the nose back down. It also lets you balance the aircraft at different speeds. But it lives behind the wing, in air that's already been pushed downward, so it feels a smaller angle than you'd expect. And if the wing's wake or a vortex runs through it, it can lose a lot of its grip. That's why where you put it matters so much.",
  "s": [
   [
    "Wikipedia: Longitudinal stability",
    "https://en.wikipedia.org/wiki/Longitudinal_stability"
   ]
  ]
 },
 {
  "id": "windtunnel",
  "t": "Wind tunnels",
  "k": [
   "wind tunnel",
   "tunnel testing",
   "pressure taps",
   "smoke visualisation",
   "blockage"
  ],
  "b": "Instead of moving the aircraft through the air, you hold a model still and blow the air past it. That makes everything easier to measure. A balance reads the forces, tiny holes in the surface read the pressure, and with PIV you light up small particles with a laser and photograph them to see how the air moves. It isn't perfect: the walls, the support and the smaller Reynolds number all nudge the results, so you correct for those before comparing with CFD or a real flight.",
  "s": [
   [
    "Wikipedia: Wind tunnel",
    "https://en.wikipedia.org/wiki/Wind_tunnel"
   ]
  ]
 },
 {
  "id": "winglet",
  "t": "What winglets do",
  "k": [
   "winglet",
   "wingtip device",
   "wing tip device",
   "raked tip",
   "sharklet"
  ],
  "b": "A winglet weakens the vortex at the tip. Air wants to curl around the wing tip from the high-pressure side to the low-pressure side, and that curl costs you induced drag. A winglet moves the centre of that vortex up and away from the wing, so you get some of the benefit of a longer span without the full bending load. It isn't free: it adds surface, so it adds friction. If you can simply make the wing longer, that usually cuts induced drag more per metre added. Winglets win when span is limited, by an airport gate or by how strong the wing root is.",
  "s": [
   [
    "Wikipedia: Wingtip device",
    "https://en.wikipedia.org/wiki/Wingtip_device"
   ]
  ]
 },
 {
  "id": "ar",
  "t": "Aspect ratio",
  "k": [
   "aspect ratio",
   "long wing",
   "slender wing",
   "span squared",
   "high aspect",
   "low aspect"
  ],
  "b": "Aspect ratio tells you how long and skinny a wing is: span squared divided by wing area. Long, skinny wings have less induced drag, because the tips disturb a smaller share of the air, and that's why sailplanes look the way they do. The price is a heavier structure, since a long wing bends more, and a shorter chord with a bit more friction drag. Short, stubby wings roll faster and behave better at high speed, so fighters use them. For scale, an Airbus A380 sits around 7.8 and a Boeing 787 around 9.5.",
  "s": [
   [
    "Wikipedia: Aspect ratio",
    "https://en.wikipedia.org/wiki/Aspect_ratio_%28aeronautics%29"
   ]
  ]
 },
 {
  "id": "airfoil",
  "t": "Airfoils and camber",
  "k": [
   "airfoil",
   "aerofoil",
   "camber",
   "wing section",
   "cambered",
   "wing profile",
   "symmetric airfoil"
  ],
  "b": "An airfoil is the shape you see when you slice a wing. It's built to make a lot more lift than drag. Camber is how much its middle line curves: with camber you get lift even at zero angle, without it (a symmetric section) you need some angle first. Thickness gives you room for a spar and makes the nose more forgiving, but too much of it costs drag. Most ordinary airfoils stall somewhere around 10° to 15°. For a tail, a symmetric section is the usual choice, because it has to push up and down equally well.",
  "s": [
   [
    "Wikipedia: Airfoil",
    "https://en.wikipedia.org/wiki/Airfoil"
   ]
  ]
 },
 {
  "id": "naca4",
  "t": "NACA four-digit airfoils",
  "k": [
   "naca",
   "naca 0012",
   "naca 2412",
   "four digit",
   "four-digit",
   "0012",
   "2412"
  ],
  "b": "The four digits are simply the shape. The first one is the camber, in percent of the chord. The second is where that camber peaks, in tenths of the chord from the front. The last two are the thickness, in percent of the chord. So a NACA 2412 has 2% camber at 40% of the chord and is 12% thick, and a NACA 0012 has no camber at all and is also 12% thick. That's why you see 0012 and 0009 on so many tails: they're symmetric.",
  "s": [
   [
    "Wikipedia: NACA airfoil",
    "https://en.wikipedia.org/wiki/NACA_airfoil"
   ]
  ]
 },
 {
  "id": "ld",
  "t": "Lift-to-drag ratio",
  "k": [
   "lift to drag",
   "lift-to-drag",
   "l/d",
   "glide ratio",
   "aerodynamic efficiency",
   "best glide"
  ],
  "b": "Lift-to-drag ratio is how much lift you get for each unit of drag, and in a steady glide it's also how far you go for each metre you lose. At 20 to 1, you travel 20 m for every metre down. It peaks at one speed, because two drags pull in opposite directions: fly slowly and induced drag takes over, fly fast and friction and shape drag take over. The best point is where the two balance. Good sailplanes reach close to 60, an airliner is around 18 to 20, and a Cessna 172 is around 11.",
  "s": [
   [
    "Wikipedia: Lift-to-drag ratio",
    "https://en.wikipedia.org/wiki/Lift-to-drag_ratio"
   ]
  ]
 },
 {
  "id": "glider",
  "t": "Designing a small glider",
  "k": [
   "glider",
   "design a glider",
   "glider design",
   "sailplane",
   "gliding",
   "student glider",
   "balsa",
   "foam glider",
   "sink rate"
  ],
  "b": "Start with the balance, because a glider that isn't stable never shows you how good its wing is. Put the centre of gravity ahead of the neutral point by about 5 to 15% of the mean chord. Then size the tails: a horizontal tail volume of 0.3 to 0.6 and a vertical one of 0.02 to 0.05 are good starting ranges. Give the wing a generous span to cut induced drag, and keep it light, since a lighter glider sinks more slowly. If nobody is steering it, add some dihedral so it levels itself. Then test, and move the nose weight in small steps.",
  "s": [
   [
    "MIT: Basic aircraft design rules (PDF)",
    "https://web.mit.edu/16.unified/www/SPRING/systems/Lab_Notes/desrules.pdf"
   ],
   [
    "Wikipedia: Gliding flight",
    "https://en.wikipedia.org/wiki/Gliding_flight"
   ]
  ]
 },
 {
  "id": "longstab",
  "t": "Pitch stability",
  "k": [
   "pitch stability",
   "longitudinal stability",
   "static stability",
   "stable in pitch",
   "stability",
   "nose drops",
   "pitch up"
  ],
  "b": "An aircraft is stable in pitch if a gust that lifts the nose makes it want to drop the nose again. What gives you that is the centre of gravity sitting ahead of the neutral point, which is where all the extra lift from a small angle change acts. The tail is what moves that neutral point back: it sits far behind, so even a small surface has a lot of leverage. More distance or more tail area means more stability. Move the weight too far back and the aircraft starts to amplify every bump instead of calming it.",
  "s": [
   [
    "Wikipedia: Longitudinal stability",
    "https://en.wikipedia.org/wiki/Longitudinal_stability"
   ]
  ]
 },
 {
  "id": "cg",
  "t": "Centre of gravity and static margin",
  "k": [
   "centre of gravity",
   "center of gravity",
   "static margin",
   "neutral point",
   "cg position",
   "where should the cg",
   "nose weight",
   "balance point"
  ],
  "b": "Static margin is the distance from the centre of gravity back to the neutral point, divided by the mean chord. Positive means stable. For a small aircraft, 5 to 15% is a good range. Below that it gets twitchy, and below zero it's unstable. Well above it, the aircraft is very steady, but it fights you whenever you change speed and the tail has to work hard to hold the nose up. If yours is twitchy in pitch, add nose weight before you touch anything else.",
  "s": [
   [
    "MIT: Basic aircraft design rules (PDF)",
    "https://web.mit.edu/16.unified/www/SPRING/systems/Lab_Notes/desrules.pdf"
   ],
   [
    "Wikipedia: Longitudinal stability",
    "https://en.wikipedia.org/wiki/Longitudinal_stability"
   ]
  ]
 },
 {
  "id": "ac",
  "t": "Aerodynamic centre and centre of pressure",
  "k": [
   "aerodynamic centre",
   "aerodynamic center",
   "centre of pressure",
   "center of pressure",
   "quarter chord",
   "pitching moment"
  ],
  "b": "The centre of pressure is where you could put all the lift as one single force. Handy idea, but it moves every time the angle changes. The aerodynamic centre is the point where the pitching moment stays the same as the angle changes, so it's much nicer to work with. At low speed it sits close to a quarter of the chord from the front of an airfoil. That's why people balance and place wings using the quarter chord.",
  "s": [
   [
    "Wikipedia: Aerodynamic center",
    "https://en.wikipedia.org/wiki/Aerodynamic_center"
   ]
  ]
 },
 {
  "id": "tailsize",
  "t": "Sizing a tail",
  "k": [
   "tail volume",
   "tail sizing",
   "tail be",
   "glider tail",
   "tail for my",
   "size a tail",
   "size the tail",
   "tail size",
   "how big should a tail",
   "how big should the tail",
   "how big should my tail",
   "horizontal tail area",
   "vertical tail area",
   "tail area"
  ],
  "b": "Use the tail volume, because what matters is tail area times how far back it sits. For the horizontal tail: tail area × distance behind the centre of gravity, divided by wing area × mean chord. Aim for 0.3 to 0.6. For the vertical tail: fin area × its distance, divided by wing area × wing span. Aim for 0.02 to 0.05. Too small in pitch and the nose wanders and the balance gets touchy. Too small in yaw and the tail swings from side to side. If you can move the tail further back, you can make it smaller. And keep it out of the wing's vortex, since a tail in messy air does less than its area suggests.",
  "s": [
   [
    "MIT: Basic aircraft design rules (PDF)",
    "https://web.mit.edu/16.unified/www/SPRING/systems/Lab_Notes/desrules.pdf"
   ]
  ]
 },
 {
  "id": "vtail",
  "t": "V-tails",
  "k": [
   "v-tail",
   "v tail",
   "butterfly tail",
   "ruddervator"
  ],
  "b": "A V-tail does the job of a fin and a horizontal tail with just two surfaces. Move both the same way and you pitch, move them opposite ways and you yaw. People like it because there are fewer corners to make interference drag, and it can be lighter. The catch is that the two panels have to be bigger to do the same job, so the total surface ends up about the same as a normal tail. The controls also have to be mixed, and it tends to need more care in yaw.",
  "s": [
   [
    "Wikipedia: V-tail",
    "https://en.wikipedia.org/wiki/V-tail"
   ]
  ]
 },
 {
  "id": "ttail",
  "t": "T-tails and deep stall",
  "k": [
   "t-tail",
   "t tail",
   "deep stall",
   "super stall"
  ],
  "b": "A T-tail puts the horizontal tail on top of the fin, up in clean air, away from the wing's wake and the engines. In normal flight that's great: the elevator feels consistent, and the tail acts a bit like a winglet for the fin. The trouble comes at a very high angle of attack, when the wing's slow, separated wake can land right on the tail. Then the elevator has little to work with and it's hard to push the nose back down. That's a deep stall. The fin also has to be stronger, because it carries the tail on its tip.",
  "s": [
   [
    "Wikipedia: T-tail",
    "https://en.wikipedia.org/wiki/T-tail"
   ]
  ]
 },
 {
  "id": "twintail",
  "t": "Twin fins",
  "k": [
   "twin tail",
   "twin fin",
   "two fins",
   "twin fins",
   "double fin",
   "h-tail"
  ],
  "b": "Two fins give you more fin area without one very tall fin. They also sit out to the sides, away from the messy air behind a wide fuselage, so they keep working at high angles of attack. That's a big reason you see them on fighters. On propeller aircraft they can sit in the fast air behind the propellers, which helps at low speed. You do have to watch where the wing's vortices go, because a fin sitting in one gets shaken hard.",
  "s": [
   [
    "Wikipedia: Twin tail",
    "https://en.wikipedia.org/wiki/Twin_tail"
   ]
  ]
 },
 {
  "id": "canard",
  "t": "Canards",
  "k": [
   "canard",
   "foreplane",
   "tail in front"
  ],
  "b": "A canard is a small wing in front of the main wing. Some carry part of the weight, others are mostly there for control. The nice part is that both surfaces can push up, while a normal tail often pushes down. The hard part is stall: the canard has to let go first, so the nose drops before the main wing stalls. Its downwash and vortices also hit the main wing, which can help or hurt depending on the layout. It usually leaves you a narrower safe range for the centre of gravity.",
  "s": [
   [
    "Wikipedia: Canard",
    "https://en.wikipedia.org/wiki/Canard_%28aeronautics%29"
   ]
  ]
 },
 {
  "id": "delta",
  "t": "Delta wings",
  "k": [
   "delta wing",
   "delta wings",
   "concorde",
   "ogee",
   "ogival",
   "slender delta"
  ],
  "b": "A delta wing is a triangle, and its trick shows up at high angles. Air rolls over the sharp, swept front edge into a strong vortex that sits on top of the wing, and the low pressure inside it keeps giving lift long after a normal wing would stall. The long root also makes it stiff and light, and it suits supersonic flight. The downside is low speed: it needs a high angle to make enough lift, and it pays for that in drag. Concorde came in to land at about 170 mph with its nose high for exactly that reason.",
  "s": [
   [
    "Wikipedia: Delta wing",
    "https://en.wikipedia.org/wiki/Delta_wing"
   ]
  ]
 },
 {
  "id": "lerx",
  "t": "Strakes and leading-edge extensions",
  "k": [
   "leading edge extension",
   "leading-edge extension",
   "lerx",
   "strake",
   "strakes",
   "root extension"
  ],
  "b": "A leading-edge extension is a small, sharply swept piece in front of the wing root. At low angles it hardly does anything. Raise the nose and it sheds a strong vortex that runs back over the main wing, keeps the flow there attached, and lets the wing go on lifting past its usual stall angle. It's a cheap way to get some delta-wing behaviour on a normal wing. Just remember that the vortex carries on downstream, so check where it meets the tail.",
  "s": [
   [
    "Wikipedia: Leading-edge extension",
    "https://en.wikipedia.org/wiki/Leading-edge_extension"
   ]
  ]
 },
 {
  "id": "vg",
  "t": "Vortex generators",
  "k": [
   "vortex generator",
   "vortex generators",
   "vgs",
   "little fins on"
  ],
  "b": "Vortex generators are tiny fins, about as tall as the boundary layer. Each one makes a small vortex that pulls fast air from outside down to the surface, and that refreshed layer can push further against rising pressure before it separates. So you get a later stall and better control at low speed. You pay a little drag in cruise, around 1.5 to 2 knots in tests on small aircraft. They go ahead of the place where the flow would separate, not on it.",
  "s": [
   [
    "Wikipedia: Vortex generator",
    "https://en.wikipedia.org/wiki/Vortex_generator"
   ]
  ]
 },
 {
  "id": "flaps",
  "t": "Flaps",
  "k": [
   "flaps",
   "flap",
   "high-lift device",
   "high lift device",
   "fowler"
  ],
  "b": "Flaps let you fly slower. Lower them and the wing gets more camber, and on some designs more area too, so it makes the same lift at a lower speed. That brings the stall speed down and shortens take-off and landing. They also add drag, which is useful when you're coming down to land and annoying when you're climbing. That's why pilots use a little for take-off and a lot for landing.",
  "s": [
   [
    "Wikipedia: Flap",
    "https://en.wikipedia.org/wiki/Flap_%28aeronautics%29"
   ]
  ]
 },
 {
  "id": "slats",
  "t": "Slats and slots",
  "k": [
   "slat",
   "slats",
   "slot",
   "leading edge device",
   "leading-edge slat"
  ],
  "b": "A slat opens a gap at the front of the wing and lets it reach a higher angle before it stalls. The popular story is that the gap blows energetic air onto the top, but that's not the main thing. The slat softens the harsh suction peak at the nose of the main wing, so the air has less of a pressure hill to climb. And each piece starts with its own fresh, thin boundary layer. Flaps give you more lift at the same angle, slats let you go to a higher angle.",
  "s": [
   [
    "Wikipedia: Leading-edge slat",
    "https://en.wikipedia.org/wiki/Leading-edge_slat"
   ]
  ]
 },
 {
  "id": "controls",
  "t": "Control surfaces",
  "k": [
   "aileron",
   "ailerons",
   "elevator",
   "rudder",
   "control surface",
   "control surfaces",
   "adverse yaw",
   "roll pitch and yaw",
   "roll pitch yaw"
  ],
  "b": "There are three turns an aircraft can make, and one control for each. Ailerons near the wing tips move opposite ways and roll it. The elevator on the horizontal tail pitches the nose up or down. The rudder on the fin yaws it left or right. All three turn around the centre of gravity. One surprise: when you roll, the rising wing makes more drag, so the nose swings the wrong way at first. That's adverse yaw, and a bit of rudder cancels it.",
  "s": [
   [
    "Wikipedia: Flight control surfaces",
    "https://en.wikipedia.org/wiki/Flight_control_surfaces"
   ]
  ]
 },
 {
  "id": "dihedral",
  "t": "Dihedral",
  "k": [
   "dihedral",
   "anhedral",
   "wings angled up",
   "dihedral effect",
   "roll stability"
  ],
  "b": "Dihedral is the upward tilt of the wings, and it helps an aircraft level itself. If one wing drops, the aircraft starts to slide sideways. The lower wing then meets the air at a higher angle, makes more lift and rolls back up. Sweep does a bit of the same: every 10° of sweep acts like roughly 1° of dihedral. Too much of it, with too small a fin, gives you a rocking yaw and roll motion called Dutch roll. On a tail, dihedral is also a simple way to lift the tips away from a vortex.",
  "s": [
   [
    "Wikipedia: Dihedral",
    "https://en.wikipedia.org/wiki/Dihedral_%28aeronautics%29"
   ]
  ]
 },
 {
  "id": "wingload",
  "t": "Wing loading and stall speed",
  "k": [
   "wing loading",
   "stall speed",
   "weight per area",
   "landing speed",
   "minimum speed"
  ],
  "b": "Wing loading is weight divided by wing area, and it decides how fast you have to fly. In level flight lift equals weight, so each square metre has to carry its share, and the more it carries, the faster the air has to move. Low loading means slow flight, tight turns and short landings. High loading means a faster, smoother ride in gusts. Stall speed grows with the square root of it, so four times the loading doubles the stall speed. A Piper Warrior is around 70 kg/m², an A380 around 680.",
  "s": [
   [
    "Wikipedia: Wing loading",
    "https://en.wikipedia.org/wiki/Wing_loading"
   ]
  ]
 },
 {
  "id": "ground",
  "t": "Ground effect",
  "k": [
   "ground effect",
   "near the ground",
   "close to the ground",
   "wing in ground",
   "floats"
  ],
  "b": "Close to the ground, a wing gets a discount on induced drag. The ground stops the air from being pushed down as freely, so there's less downwash and the lift tilts back less. You notice it below about half a wing span of height, and it gets stronger as you get lower. That's why an aircraft can float along the runway when it comes in a little fast. It also explains a trap: you can lift off too slowly, feel fine, then sink when you climb out of it.",
  "s": [
   [
    "Wikipedia: Ground effect",
    "https://en.wikipedia.org/wiki/Ground_effect_%28aerodynamics%29"
   ]
  ]
 },
 {
  "id": "skin",
  "t": "Skin friction",
  "k": [
   "skin friction",
   "friction drag",
   "wall shear",
   "wetted area"
  ],
  "b": "Skin friction is the air rubbing along the surface. Right at the wall the air sticks and doesn't move at all, and the steeper the jump from there to the outside flow, the harder it pulls. A turbulent boundary layer has a much steeper jump, so it drags more than a laminar one. It depends on how much surface you have, so cutting wetted area is the surest fix. Keeping the surface smooth helps the flow stay laminar for longer.",
  "s": [
   [
    "Wikipedia: Skin friction drag",
    "https://en.wikipedia.org/wiki/Skin_friction_drag"
   ]
  ]
 },
 {
  "id": "parasite",
  "t": "Parasitic, form and interference drag",
  "k": [
   "parasitic drag",
   "parasite drag",
   "form drag",
   "interference drag",
   "profile drag",
   "pressure drag",
   "fairing",
   "streamlining",
   "zero-lift drag"
  ],
  "b": "Parasitic drag is everything you'd pay even without making lift. Part is skin friction. Part is form drag, when the flow separates behind a blunt shape and leaves low pressure there, pulling it back. And part is interference drag, where two flows meet in a corner, like at the wing root. It grows with the square of speed, so it rules when you fly fast. Streamline the back end, fill the corners with fairings and cut surface area. The back of a shape matters more than the front, which surprises most people.",
  "s": [
   [
    "Wikipedia: Parasitic drag",
    "https://en.wikipedia.org/wiki/Parasitic_drag"
   ]
  ]
 },
 {
  "id": "wave",
  "t": "Wave drag",
  "k": [
   "wave drag",
   "sonic drag",
   "drag rise",
   "sound barrier",
   "supercritical"
  ],
  "b": "Wave drag is the price of making shock waves. It has nothing to do with friction: the shocks themselves take energy out of the flow. It shows up before you reach the speed of sound, often around Mach 0.8, because the air over the wing goes faster than the aircraft does. Then it climbs steeply. You fight it with sweep, thin wings, supercritical airfoils and a smooth change of cross-section along the body.",
  "s": [
   [
    "Wikipedia: Wave drag",
    "https://en.wikipedia.org/wiki/Wave_drag"
   ]
  ]
 },
 {
  "id": "shock",
  "t": "Shock waves",
  "k": [
   "shock wave",
   "shock waves",
   "shockwave",
   "normal shock",
   "oblique shock",
   "bow shock",
   "supersonic flow",
   "across a shock"
  ],
  "b": "A shock wave is a very thin jump in the air, in supersonic flow. Across it, pressure, temperature and density shoot up, and the Mach number drops. It's thin enough, around 200 nanometres in air, that we draw it as a line. Some useful energy is lost for good, and that's where wave drag comes from. A normal shock stands square to the flow and leaves it subsonic. An oblique one is tilted and gentler. In front of a blunt nose you get a curved bow shock.",
  "s": [
   [
    "Wikipedia: Shock wave",
    "https://en.wikipedia.org/wiki/Shock_wave"
   ]
  ]
 },
 {
  "id": "mcrit",
  "t": "Critical Mach number",
  "k": [
   "critical mach",
   "mach tuck",
   "drag divergence",
   "transonic",
   "buffet boundary"
  ],
  "b": "The critical Mach number is the flight speed where the air somewhere on the wing first reaches the speed of sound. The aircraft itself is still below it, but air speeds up over the top, so it gets there first. Go a bit further and shocks appear, drag jumps, and the controls can go soft or the nose can tuck down. Thin and swept wings push that point higher. The Spitfire's thin wing got to about 0.89, while the thicker P-38 wing ran into it at about 0.69.",
  "s": [
   [
    "Wikipedia: Critical Mach number",
    "https://en.wikipedia.org/wiki/Critical_Mach_number"
   ]
  ]
 },
 {
  "id": "arearule",
  "t": "The area rule",
  "k": [
   "area rule",
   "whitcomb",
   "waist",
   "coke bottle",
   "cross-sectional area"
  ],
  "b": "Near the speed of sound, the air cares about your total cross-section, not about which part it belongs to. So that total should grow and shrink smoothly from nose to tail. A wing adds area suddenly, and the fix is to pinch the fuselage where the wing attaches. That's the waist you see on some jets. It cuts wave drag between about Mach 0.75 and 1.2. Otto Frenzl found it in 1943, and Richard Whitcomb found it again at NACA in 1952.",
  "s": [
   [
    "Wikipedia: Area rule",
    "https://en.wikipedia.org/wiki/Area_rule"
   ]
  ]
 },
 {
  "id": "transition",
  "t": "Laminar to turbulent transition",
  "k": [
   "transition",
   "laminar to turbulent",
   "tollmien",
   "trip strip",
   "laminar flow",
   "become turbulent",
   "becomes turbulent"
  ],
  "b": "A boundary layer usually starts smooth and then breaks up into turbulence. Small disturbances, from sound, gusts or a rough surface, get into it, and past a certain Reynolds number they grow instead of dying out. In quiet flow they first show up as neat waves, called Tollmien-Schlichting waves, before everything breaks down. Strong disturbances can skip that step. A smooth surface and falling pressure keep the flow laminar for longer, a rough patch or rising pressure ends it early.",
  "s": [
   [
    "Wikipedia: Laminar-turbulent transition",
    "https://en.wikipedia.org/wiki/Laminar%E2%80%93turbulent_transition"
   ]
  ]
 },
 {
  "id": "separation",
  "t": "Flow separation",
  "k": [
   "flow separation",
   "separation",
   "separate",
   "separated flow",
   "adverse pressure gradient",
   "reversed flow",
   "detach"
  ],
  "b": "Flow separates when the air near the surface runs out of push. Past the thickest part of a wing the pressure rises again, so the air is climbing a pressure hill. The slow layer next to the wall has the least energy, so it stops first, then turns back, and the flow lifts off the surface. You lose lift, gain drag, and often get shaking. A turbulent boundary layer holds on longer, because mixing keeps bringing fast air down to the wall. That's why a golf ball has dimples.",
  "s": [
   [
    "Wikipedia: Flow separation",
    "https://en.wikipedia.org/wiki/Flow_separation"
   ]
  ]
 },
 {
  "id": "lowre",
  "t": "Small aircraft and low Reynolds numbers",
  "k": [
   "low reynolds",
   "special airfoil",
   "drone wing",
   "small wing",
   "airfoil for a small",
   "laminar separation bubble",
   "separation bubble",
   "turbulator",
   "small drone",
   "small drones",
   "model aircraft",
   "small uav"
  ],
  "b": "Small and slow aircraft have a problem big ones don't: the boundary layer stays laminar for too long. Laminar flow is easy to peel off, so it separates, turns turbulent in the air and often lands back on the surface. That pocket is a laminar separation bubble, and it can multiply the airfoil's drag. If it never lands again, you lose a lot of lift. You have two good options. Choose an airfoil made for low Reynolds numbers, usually thinner. Or add a turbulator, a small strip that trips the flow turbulent before it separates.",
  "s": [
   [
    "MH AeroTools: Laminar separation bubbles",
    "https://mh-aerotools.de/airfoils/bubbles.htm"
   ]
  ]
 },
 {
  "id": "streamlines",
  "t": "Streamlines, streaklines and pathlines",
  "k": [
   "streamline",
   "streamlines",
   "streakline",
   "streaklines",
   "pathline",
   "pathlines",
   "smoke lines"
  ],
  "b": "They answer three different questions. A streamline shows which way the air is moving at this instant, everywhere along the line. A pathline is the track one particle follows over time. A streakline joins all the particles that passed through the same point, which is what you see with smoke or dye. In steady flow all three are the same line, so people mix them up. Once the flow changes with time, they split apart, so be careful when you read smoke pictures.",
  "s": [
   [
    "Wikipedia: Streamlines, streaklines and pathlines",
    "https://en.wikipedia.org/wiki/Streamlines,_streaklines,_and_pathlines"
   ]
  ]
 },
 {
  "id": "potential",
  "t": "Potential flow",
  "k": [
   "potential flow",
   "inviscid flow",
   "irrotational",
   "laplace equation",
   "laplace",
   "panel method",
   "xfoil",
   "alembert"
  ],
  "b": "Potential flow pretends the air has no friction and no spin. Then the whole flow comes from one quantity, the velocity potential, and the hard equations shrink to Laplace's equation, which is easy to solve. It's surprisingly good for the pressure around a wing at small angles, outside the boundary layer. But it can't see separation, wakes or friction, and it predicts zero drag on a body, which is clearly wrong and known as d'Alembert's paradox. It's great for a quick first answer, not for stall. Tools like XFOIL add a boundary layer on top of it to get friction back.",
  "s": [
   [
    "Wikipedia: Potential flow",
    "https://en.wikipedia.org/wiki/Potential_flow"
   ]
  ]
 },
 {
  "id": "kutta",
  "t": "Circulation and the Kutta condition",
  "k": [
   "kutta",
   "circulation",
   "joukowski",
   "kutta-joukowski",
   "starting vortex"
  ],
  "b": "The Kutta condition says the air leaves a sharp trailing edge smoothly, instead of whipping around it. Without that rule, the friction-free equations allow endless answers for the same wing, each with a different lift. The rule picks the real one, by fixing how much circulation there is around the wing. Then lift per metre of span is air density × speed × circulation. When a wing starts moving, it sheds a starting vortex behind it, and that's how the circulation gets set.",
  "s": [
   [
    "Wikipedia: Kutta condition",
    "https://en.wikipedia.org/wiki/Kutta_condition"
   ]
  ]
 },
 {
  "id": "core",
  "t": "Inside a vortex core",
  "k": [
   "vortex core",
   "core radius",
   "what is a vortex",
   "what a vortex is",
   "rankine",
   "lamb-oseen",
   "lamb oseen",
   "swirl velocity",
   "inside a vortex"
  ],
  "b": "A real vortex has two parts. In the middle, the air spins almost like a solid wheel, so it's still at the centre and gets faster as you move out. Past the core, the swirl slows down again the further you go. The edge between the two, where it spins fastest, is the core radius. The pressure is lowest right at the centre, because something has to pull all that air into a circle. Over time viscosity spreads the spin outwards, so the core grows and the peak speed drops.",
  "s": [
   [
    "Wikipedia: Rankine vortex",
    "https://en.wikipedia.org/wiki/Rankine_vortex"
   ],
   [
    "Wikipedia: Lamb-Oseen vortex",
    "https://en.wikipedia.org/wiki/Lamb%E2%80%93Oseen_vortex"
   ]
  ]
 },
 {
  "id": "karman",
  "t": "Vortex shedding",
  "k": [
   "karman",
   "kármán",
   "vortex street",
   "vortex shedding",
   "strouhal",
   "singing wire",
   "behind a cylinder",
   "power line",
   "power lines",
   "wires hum",
   "hum in the wind",
   "tall chimney"
  ],
  "b": "Behind a blunt shape like a cylinder, vortices peel off one side, then the other, over and over. That's a Kármán vortex street. It starts at a Reynolds number of about 47 for a cylinder. Each vortex pushes sideways as it leaves, and if that rhythm matches a natural frequency of the structure, the shaking builds up. It makes power lines sing, and it helped bring down three cooling towers at Ferrybridge in 1965. The spiral strips you see on tall chimneys are there to break the rhythm.",
  "s": [
   [
    "Wikipedia: Kármán vortex street",
    "https://en.wikipedia.org/wiki/K%C3%A1rm%C3%A1n_vortex_street"
   ]
  ]
 },
 {
  "id": "bernoulli",
  "t": "Bernoulli and dynamic pressure",
  "k": [
   "bernoulli",
   "dynamic pressure",
   "total pressure",
   "static pressure",
   "pitot",
   "faster air lower pressure"
  ],
  "b": "Bernoulli is energy bookkeeping along a streamline: where the air speeds up, its pressure drops. The speed part is called dynamic pressure, half the density times speed squared, and with the static pressure it adds up to a constant total. That holds for steady flow, without friction, at low speed. It's how a pitot tube measures airspeed. It's also right for wings, as long as you don't pair it with the wrong story about air on top rushing to meet the air below. Air speeds up because it's moving into lower pressure, not the other way around.",
  "s": [
   [
    "Wikipedia: Bernoulli's principle",
    "https://en.wikipedia.org/wiki/Bernoulli%27s_principle"
   ]
  ]
 },
 {
  "id": "viscosity",
  "t": "Viscosity",
  "k": [
   "viscosity",
   "viscous",
   "kinematic viscosity",
   "dynamic viscosity",
   "thickness of air",
   "sticky"
  ],
  "b": "Viscosity is how much a fluid resists when its layers slide past each other. Dynamic viscosity is the property itself, and kinematic viscosity is that divided by density, which is what you need for the Reynolds number. Air at 25 °C is about 18.5 µPa·s, roughly 50 times less than water. It behaves the opposite way to honey: warm air is more viscous, warm liquid is less. It's tiny, but without it there'd be no boundary layer, no separation and no friction drag.",
  "s": [
   [
    "Wikipedia: Viscosity",
    "https://en.wikipedia.org/wiki/Viscosity"
   ]
  ]
 },
 {
  "id": "iterconv",
  "t": "Has my simulation converged?",
  "k": [
   "converge",
   "converged",
   "convergence",
   "residual",
   "residuals",
   "how many iterations",
   "stop the simulation"
  ],
  "b": "Don't trust the residuals alone. Residuals tell you how much the solution still changes each step, and for a steady run you want them down by three or four orders of magnitude and then flat. But also plot what you actually care about, like lift and drag, and wait until those stop moving by an amount you can live with. Some numbers settle later than others, and drag is often the slow one. If lift keeps wobbling in a steady pattern, the flow may really be unsteady, and more iterations won't fix that.",
  "s": [
   [
    "NASA: Examining iterative convergence",
    "https://www.grc.nasa.gov/WWW/wind/valid/tutorial/iterconv.html"
   ]
  ]
 },
 {
  "id": "gci",
  "t": "Grid convergence and GCI",
  "k": [
   "grid convergence",
   "mesh convergence",
   "gci",
   "grid independence",
   "mesh independence",
   "mesh independent",
   "richardson",
   "refinement ratio",
   "mesh study"
  ],
  "b": "Run the same case on three meshes, coarse, medium and fine, and see if the answer stops moving. From those three you get the observed order of accuracy, an estimate of the result on a perfect mesh, and the Grid Convergence Index, which is an error band for your fine mesh. Refine by a ratio of at least 1.1 each time, or the change gets lost in other errors. The safety factor is 1.25 with three meshes and 3 with only two, which tells you how much better three is. Make sure each run has converged first.",
  "s": [
   [
    "NASA: Examining spatial (grid) convergence",
    "https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html"
   ]
  ]
 },
 {
  "id": "vandv",
  "t": "Verification and validation",
  "k": [
   "verification",
   "validation",
   "validate",
   "verify",
   "verification and validation",
   "trust my simulation",
   "trust cfd",
   "compare with experiment"
  ],
  "b": "They're two different questions. Verification asks: did I solve the equations correctly? That's mesh studies, converged runs and checks against known solutions. Validation asks: are these the right equations for the real thing? That's comparing with an experiment. Do them in that order. If the mesh error is still big, agreeing with a wind tunnel can just be luck. And a model validated for one kind of flow isn't automatically good for another.",
  "s": [
   [
    "Wikipedia: Verification and validation",
    "https://en.wikipedia.org/wiki/Verification_and_validation_of_computer_simulation_models"
   ]
  ]
 },
 {
  "id": "les",
  "t": "Large eddy simulation",
  "k": [
   "large eddy",
   "les",
   "subgrid",
   "sub-grid",
   "smagorinsky",
   "rans and les",
   "rans or les",
   "rans vs les"
  ],
  "b": "LES computes the big eddies and models only the small ones. The big ones carry most of the energy and depend on your geometry, so it's worth solving them. The small ones look alike in most flows, so a simple model does the job. RANS goes the other way and models all the turbulence, which makes it far cheaper, and you only get the average. I'd use RANS for forces on a wing at small angles, and LES when the unsteady part matters, like big separation, buffeting or noise. Near walls LES gets very expensive.",
  "s": [
   [
    "Wikipedia: Large eddy simulation",
    "https://en.wikipedia.org/wiki/Large_eddy_simulation"
   ]
  ]
 },
 {
  "id": "dns",
  "t": "Direct numerical simulation",
  "k": [
   "direct numerical",
   "dns",
   "kolmogorov",
   "no turbulence model"
  ],
  "b": "DNS solves the Navier-Stokes equations with no turbulence model at all. Every eddy has to fit on the mesh, down to the tiny ones where the motion turns into heat. That's why it's so expensive: the work grows roughly with the cube of the Reynolds number, so ten times the Reynolds number costs about a thousand times more. Nobody does it for a full aircraft. Researchers use it on small, simple flows, as a kind of perfect experiment for building and testing turbulence models.",
  "s": [
   [
    "Wikipedia: Direct numerical simulation",
    "https://en.wikipedia.org/wiki/Direct_numerical_simulation"
   ]
  ]
 },
 {
  "id": "sst",
  "t": "The k-omega SST model",
  "k": [
   "k-omega",
   "k omega",
   "sst",
   "menter",
   "shear stress transport",
   "which turbulence model",
   "turbulence model should"
  ],
  "b": "k-omega SST mixes two models. Near the wall it uses k-omega, which behaves well in the boundary layer, and further out it switches to k-epsilon, which doesn't care much about the values you guess at the far boundary. It was made to do better when pressure rises along the surface, so it's a good first choice for wings that are close to separating. Spalart-Allmaras is cheaper, with one equation, and also good on attached wing flows. Neither is great at strong vortices, where RANS models tend to smear the core.",
  "s": [
   [
    "Wikipedia: Menter's SST model",
    "https://en.wikipedia.org/wiki/Menter%27s_Shear_Stress_Transport"
   ]
  ]
 },
 {
  "id": "keps",
  "t": "The k-epsilon model",
  "k": [
   "k-epsilon",
   "k epsilon",
   "standard k-e",
   "two-equation model"
  ],
  "b": "k-epsilon follows two things: how much energy the turbulence has, and how fast it dies out. It's one of the most used and tested models, and it does well for jets, mixing and flow in ducts when the pressure doesn't change much. It's weak where the pressure rises along a wall, so it tends to miss separation on a wing. For external aerodynamics I'd pick k-omega SST or Spalart-Allmaras instead.",
  "s": [
   [
    "Wikipedia: K-epsilon model",
    "https://en.wikipedia.org/wiki/K-epsilon_turbulence_model"
   ]
  ]
 },
 {
  "id": "wall",
  "t": "y+ and the law of the wall",
  "k": [
   "y+",
   "y plus",
   "law of the wall",
   "wall function",
   "wall functions",
   "viscous sublayer",
   "log law",
   "buffer layer",
   "first cell",
   "inflation layer"
  ],
  "b": "y+ is the distance from the wall measured in the natural units of the boundary layer, and it tells you which part your first cell sits in. Below about 5 you're in the viscous sublayer, where speed grows in a straight line. Between 5 and 30 is the buffer layer, where no simple rule works. Above about 30 is the log region. So choose one side: put the first cell at y+ around 1 if you want to resolve the wall, which I'd do for a wing, or above 30 if you use wall functions. Just don't land in between by accident.",
  "s": [
   [
    "Wikipedia: Law of the wall",
    "https://en.wikipedia.org/wiki/Law_of_the_wall"
   ]
  ]
 },
 {
  "id": "fvm",
  "t": "The finite volume method",
  "k": [
   "finite volume",
   "finite difference",
   "finite element",
   "discretisation",
   "discretization",
   "discretize",
   "how does a solver"
  ],
  "b": "Most CFD codes use finite volumes. You cut the space into small cells and, for each one, add up what flows in and out through its faces. Whatever leaves one cell enters the next, so mass, momentum and energy are never lost by accident. It also works on meshes of any shape, which is handy around a real aircraft. Each cell stores an average, and the solver has to guess the values at the faces. How cleverly it guesses decides how sharp your vortices and shocks stay.",
  "s": [
   [
    "Wikipedia: Finite volume method",
    "https://en.wikipedia.org/wiki/Finite_volume_method"
   ]
  ]
 },
 {
  "id": "cfl",
  "t": "The CFL number",
  "k": [
   "cfl",
   "courant",
   "time step",
   "timestep"
  ],
  "b": "The CFL number tells you how many cells the flow crosses in one time step: speed × time step ÷ cell size. With an explicit solver you need to stay around 1 or less, or information jumps over cells and the run blows up. Implicit solvers can take much bigger steps. Halve the cell size and you have to halve the time step too, which is part of why fine meshes hurt so much. If your run diverges early, lowering the CFL number is the first thing I'd try.",
  "s": [
   [
    "Wikipedia: Courant-Friedrichs-Lewy condition",
    "https://en.wikipedia.org/wiki/Courant%E2%80%93Friedrichs%E2%80%93Lewy_condition"
   ]
  ]
 },
 {
  "id": "vlm",
  "t": "Vortex lattice method",
  "k": [
   "vortex lattice",
   "vlm",
   "xflr5",
   "avl",
   "lifting line",
   "quick estimate"
  ],
  "b": "The vortex lattice method replaces the wing with a thin sheet covered in small vortices, then finds the strengths that stop air from passing through it. Tools like AVL and XFLR5 use it. It runs in seconds and gives you lift, induced drag and stability, so it's perfect for early design and comparing layouts. What it leaves out is thickness and viscosity, so there's no friction drag and no stall. Use it at small angles, and move to CFD once separation or vortices over the wing start to matter.",
  "s": [
   [
    "Wikipedia: Vortex lattice method",
    "https://en.wikipedia.org/wiki/Vortex_lattice_method"
   ]
  ]
 },
 {
  "id": "piv",
  "t": "Measuring a flow with PIV",
  "k": [
   "particle image",
   "piv",
   "measure the flow",
   "laser sheet",
   "hot-wire",
   "hot wire"
  ],
  "b": "Particle image velocimetry lets you photograph the wind. You fill the air with tiny particles, light them with a thin sheet of laser, and take two pictures a very short time apart. Software compares them, sees how far each patch of particles moved, and gives you a whole map of velocities, without sticking a probe into the flow. It's ideal for vortices, because a probe can disturb them. A hot wire measures just one point, but much faster.",
  "s": [
   [
    "Wikipedia: Particle image velocimetry",
    "https://en.wikipedia.org/wiki/Particle_image_velocimetry"
   ]
  ]
 },
 {
  "id": "prop",
  "t": "Propellers",
  "k": [
   "propeller",
   "propellers",
   "prop",
   "blade twist",
   "pitch of a prop",
   "rotor blade"
  ],
  "b": "A propeller is a wing that goes round. Each blade makes lift, and that lift points forward. The tip moves much faster than the root, so the blade is twisted to keep a good angle all the way along. Pitch is like a gear: fine for take-off, coarse for cruise. The limit is the tip, because it gets near the speed of sound first, and then drag and noise jump. A good one turns about 90% of the engine's power into thrust work, and even the Wright brothers got about 82%.",
  "s": [
   [
    "Wikipedia: Propeller",
    "https://en.wikipedia.org/wiki/Propeller_%28aeronautics%29"
   ]
  ]
 },
 {
  "id": "disk",
  "t": "Hovering and disk loading",
  "k": [
   "disk loading",
   "hovering drone",
   "slow propeller",
   "big propeller",
   "large propeller",
   "larger propeller",
   "disc loading",
   "hover",
   "hovering",
   "quadcopter",
   "multirotor",
   "helicopter",
   "why are helicopter"
  ],
  "b": "To hover, you push air down, and it's much cheaper to push a lot of air slowly than a little air fast. Disk loading is the weight divided by the area the rotors sweep, and the lower it is, the less power you need per kilogram. That's why helicopters have huge, slow rotors. For a drone it means larger propellers turning slowly will usually fly longer than small ones screaming, as long as the motors suit them.",
  "s": [
   [
    "Wikipedia: Disk loading",
    "https://en.wikipedia.org/wiki/Disk_loading"
   ]
  ]
 },
 {
  "id": "nozzle",
  "t": "Rocket nozzles",
  "k": [
   "nozzle",
   "nozzles",
   "de laval",
   "converging-diverging",
   "choked",
   "choked flow",
   "throat",
   "rocket engine",
   "rocket"
  ],
  "b": "A rocket nozzle squeezes the gas, then lets it expand. In the narrowing part the gas speeds up until it hits Mach 1 at the throat, and there the flow is choked: lowering the pressure outside won't push more mass through. After the throat, the rules flip. Supersonic gas speeds up when the passage widens, so the bell keeps turning heat and pressure into speed. Ideally the gas leaves at the pressure of the air outside. If it expands far too much, the flow can break away from the wall and push sideways.",
  "s": [
   [
    "Wikipedia: De Laval nozzle",
    "https://en.wikipedia.org/wiki/De_Laval_nozzle"
   ]
  ]
 },
 {
  "id": "flutter",
  "t": "Flutter and aeroelasticity",
  "k": [
   "flutter",
   "aeroelastic",
   "aeroelasticity",
   "divergence speed",
   "wing twist under",
   "control reversal",
   "mass balance"
  ],
  "b": "Flutter is when a wing and the air start feeding each other. The wing bends and twists a little, that changes the lift, and if the timing is bad, each swing gets bigger than the last. It can destroy a wing in seconds. There's also divergence, where lift twists the wing, which makes more lift, until it breaks. And control reversal, where an aileron twists a soft wing so much that you roll the wrong way. A stiffer wing in twist and weight moved forward are the usual cures.",
  "s": [
   [
    "Wikipedia: Aeroelasticity",
    "https://en.wikipedia.org/wiki/Aeroelasticity"
   ]
  ]
 },
 {
  "id": "buffet",
  "t": "Buffeting of a tail",
  "k": [
   "buffet",
   "buffeting",
   "tail buffet",
   "shaking tail",
   "tail shake",
   "hits the tail",
   "hits a tail",
   "tail vibration",
   "vortex hitting"
  ],
  "b": "Buffeting is random shaking from messy air, and the tail is the usual victim because it sits behind the wing. If a vortex or separated flow lands on it, the local angle of attack keeps changing, so the loads jump around. That means fatigue, less predictable control, and a tail that does less than its size suggests. The best fix is to keep the tail out of the path: move it, resize it, or tilt it. Making it stiffer helps it survive, but doesn't clean up the air.",
  "s": [
   [
    "Wikipedia: Aeroelasticity",
    "https://en.wikipedia.org/wiki/Aeroelasticity"
   ]
  ]
 },
 {
  "id": "spin",
  "t": "Spins",
  "k": [
   "spin",
   "spinning",
   "autorotation",
   "spin recovery"
  ],
  "b": "A spin is a stall with yaw added. One wing stalls more deeply than the other, so it drops and drags more, and that keeps the aircraft turning as it falls in a corkscrew. Since the wing is stalled, pulling back only makes it worse. The usual recovery is power to idle, ailerons neutral, full rudder against the turn, then elevator forward to break the stall, unless the aircraft's own manual says otherwise. A spiral dive looks similar, but the wing isn't stalled there.",
  "s": [
   [
    "Wikipedia: Spin",
    "https://en.wikipedia.org/wiki/Spin_%28aerodynamics%29"
   ]
  ]
 },
 {
  "id": "sideslip",
  "t": "Sideslip",
  "k": [
   "sideslip",
   "side slip",
   "slip",
   "crosswind",
   "yaw angle",
   "flying sideways"
  ],
  "b": "Sideslip is the angle between where the nose points and where the aircraft is really going, seen from above. It happens in uncoordinated turns, gusts and crosswinds. It adds drag, and sometimes you want that: a pilot can slip on purpose to come down steeply without speeding up. On a swept or delta wing it makes the two sides different. The side facing the wind sees less sweep and the other sees more, so the vortices are no longer mirror images.",
  "s": [
   [
    "Wikipedia: Slip",
    "https://en.wikipedia.org/wiki/Slip_%28aerodynamics%29"
   ]
  ]
 },
 {
  "id": "washout",
  "t": "Washout",
  "k": [
   "washout",
   "wash-out",
   "wing twist",
   "twisted wing",
   "tip stall",
   "tips stall",
   "stall first"
  ],
  "b": "Washout means the wing is twisted so the tips sit at a lower angle than the root. Then the root stalls first, while the tips, where the ailerons are, keep flying. You get a warning and you keep roll control, instead of one wing suddenly dropping. It matters most for swept and tapered wings, because their tips tend to stall first. It can lower induced drag a little too, though you give up some lift from the outer wing.",
  "s": [
   [
    "Wikipedia: Washout",
    "https://en.wikipedia.org/wiki/Washout_%28aeronautics%29"
   ]
  ]
 },
 {
  "id": "oswald",
  "t": "Oswald efficiency",
  "k": [
   "oswald",
   "span efficiency",
   "elliptical lift",
   "elliptical wing",
   "elliptic",
   "induced drag formula",
   "induced drag equation"
  ],
  "b": "Induced drag coefficient = lift coefficient² ÷ (π × aspect ratio × e). That e is the Oswald efficiency, and it tells you how close your wing is to the ideal one, where lift is spread along the span as an ellipse. Real aircraft with moderate sweep and aspect ratio sit around 0.7 to 0.85. Notice that lift is squared: double the lift coefficient and you pay four times the induced drag. So flying slowly is expensive, and span is the best cure.",
  "s": [
   [
    "Wikipedia: Oswald efficiency number",
    "https://en.wikipedia.org/wiki/Oswald_efficiency_number"
   ]
  ]
 },
 {
  "id": "dynstall",
  "t": "Dynamic stall",
  "k": [
   "dynamic stall",
   "pitching airfoil",
   "rapid pitch",
   "flapping"
  ],
  "b": "If you raise the angle quickly, a wing can go past its normal stall and lift even more for a moment. A strong vortex forms at the leading edge and travels back over the top, and while it's there, its low pressure pulls the wing up. Then it leaves at the trailing edge and the lift drops all at once. It's a big deal for helicopter blades, wind turbines and flapping wings. A steady simulation can't show it, because it's all about timing.",
  "s": [
   [
    "Wikipedia: Dynamic stall",
    "https://en.wikipedia.org/wiki/Dynamic_stall"
   ]
  ]
 },
 {
  "id": "coanda",
  "t": "The Coandă effect",
  "k": [
   "coanda",
   "coandă",
   "jet sticks",
   "spoon under"
  ],
  "b": "The Coandă effect is a jet of fluid clinging to a surface next to it. The jet drags surrounding air along, and on the side with the wall there isn't enough air to replace it, so pressure drops there and the jet bends towards the wall. Engineers use it to blow air over flaps for extra lift. People also use it to explain all lift, and I wouldn't: a wing sits in a whole stream of air, not in a thin jet, and pressure is what turns that stream.",
  "s": [
   [
    "Wikipedia: Coandă effect",
    "https://en.wikipedia.org/wiki/Coand%C4%83_effect"
   ]
  ]
 },
 {
  "id": "dutch",
  "t": "Dutch roll",
  "k": [
   "dutch roll",
   "yaw damper",
   "tail wagging",
   "oscillation in yaw"
  ],
  "b": "Dutch roll is a wagging motion: the nose swings left and right while the wings rock, slightly out of step. You get it when the aircraft is keen to level its wings but weak at keeping its nose straight. Sweep, dihedral and a high wing all push it that way. A bigger fin, or one further back, calms it down. Airliners with swept wings usually have a yaw damper that flicks the rudder on its own.",
  "s": [
   [
    "Wikipedia: Dutch roll",
    "https://en.wikipedia.org/wiki/Dutch_roll"
   ]
  ]
 },
 {
  "id": "compress",
  "t": "Compressibility and Prandtl-Glauert",
  "k": [
   "compressibility",
   "compressible",
   "prandtl-glauert",
   "prandtl glauert",
   "incompressible",
   "mach 0.3"
  ],
  "b": "Below about Mach 0.3, you can treat air as if its density never changes, and the error is only a few percent. Faster than that, the air gets squeezed enough to matter. The Prandtl-Glauert rule gives you a quick fix: divide the low-speed pressure and lift coefficients by the square root of 1 − Mach². At Mach 0.5 that's about 15% more. It works for thin shapes at small angles, up to about Mach 0.7. Once supersonic patches and shocks appear, it stops being useful.",
  "s": [
   [
    "Wikipedia: Prandtl-Glauert transformation",
    "https://en.wikipedia.org/wiki/Prandtl%E2%80%93Glauert_transformation"
   ]
  ]
 },
 {
  "id": "qcrit",
  "t": "Finding vortices in CFD results",
  "k": [
   "q-criterion",
   "q criterion",
   "lambda2",
   "lambda 2",
   "lambda-2",
   "identify a vortex",
   "identify vortices",
   "find the vortex core",
   "visualise vortices",
   "visualize vortices"
  ],
  "b": "Don't just plot vorticity, because a boundary layer is full of it and isn't a vortex. The Q-criterion compares how much the fluid is rotating with how much it's being stretched and sheared, and marks the places where rotation wins. Lambda2 is a close cousin that looks for the pressure dip you'd find in a spinning core. Draw a surface at one value and the vortices appear as tubes. The value you pick changes how fat they look, so always say which one you used.",
  "s": [
   [
    "arXiv: Vortex identification from local properties",
    "https://arxiv.org/pdf/1606.06778"
   ],
   [
    "Wikipedia: Lambda2 method",
    "https://en.wikipedia.org/wiki/Lambda2_method"
   ]
  ]
 },
 {
  "id": "downwash",
  "t": "Downwash",
  "k": [
   "downwash",
   "upwash",
   "geese",
   "air behind a wing",
   "flow behind a wing"
  ],
  "b": "A wing makes lift by sending air down, and that downward flow is downwash. It matters for two reasons. It tilts the air the wing itself sees, which leans the lift slightly backwards, and that's induced drag. And it changes the air the tail sees: behind the wing the flow already points down, so the tail works at a smaller angle than the wing does. Ignore it and you'll get the trim wrong and overestimate how much the tail helps. Outside the wing tips the air moves up instead, which is why geese fly in a V.",
  "s": [
   [
    "Wikipedia: Downwash",
    "https://en.wikipedia.org/wiki/Downwash"
   ],
   [
    "Wikipedia: Longitudinal stability",
    "https://en.wikipedia.org/wiki/Longitudinal_stability"
   ]
  ]
 },
 {
  "id": "lifteq",
  "t": "The lift equation",
  "k": [
   "lift equation",
   "double the speed",
   "twice the speed",
   "twice as fast",
   "how much more lift",
   "lift formula",
   "lift force",
   "in newtons",
   "newtons",
   "how much weight",
   "formula for lift",
   "calculate lift",
   "lift depend"
  ],
  "b": "Lift = ½ × air density × speed² × wing area × lift coefficient. Each part has a job. Density and speed tell you how hard the air can push, area how much wing it pushes on, and the lift coefficient covers shape and angle. Speed is squared, so flying twice as fast gives four times the lift at the same angle. To turn a coefficient into newtons you need your own speed, density and area, and it has to be the same reference area the coefficient was based on.",
  "s": [
   [
    "Wikipedia: Lift coefficient",
    "https://en.wikipedia.org/wiki/Lift_coefficient"
   ]
  ]
 },
 {
  "id": "cfdsetup",
  "t": "Setting up a wing simulation",
  "k": [
   "set up a cfd",
   "setup a cfd",
   "set up a simulation",
   "cfd setup",
   "set up cfd",
   "boundary conditions",
   "far field",
   "farfield",
   "domain size",
   "simulate a wing",
   "start with cfd",
   "first cfd"
  ],
  "b": "Go in this order. First decide what you need, like lift at a few angles, because that sets everything else. Make the outer boundary far away, tens of chords for a wing, so it doesn't squeeze the flow. Mesh finely where things change fast: the nose, the trailing edge, the boundary layer, and along any vortex you care about. Choose the turbulence model, k-omega SST or Spalart-Allmaras for a wing. Run until both the residuals and the forces settle. Then repeat on a finer mesh, and compare one case with an experiment before you trust the rest.",
  "s": [
   [
    "NASA: Examining iterative convergence",
    "https://www.grc.nasa.gov/WWW/wind/valid/tutorial/iterconv.html"
   ],
   [
    "NASA: Examining spatial (grid) convergence",
    "https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html"
   ]
  ]
 },
 {
  "id": "golf",
  "t": "Why golf balls have dimples",
  "k": [
   "golf",
   "golf ball",
   "golf balls",
   "dimple",
   "dimples",
   "dimpled",
   "tennis ball",
   "football",
   "drag of a sphere",
   "drag crisis"
  ],
  "b": "Dimples make the air cling on. They trip the thin layer of air next to the ball into turbulence, and turbulent air follows the curve further around the back before it lets go. So the wake behind the ball shrinks, and with it the drag: a dimpled ball has about half the drag of a smooth one at golf speeds. The dimples cost a little extra friction, but on a round shape almost all the drag comes from the wake, so it's a great trade. Spin does the rest: a ball with backspin throws the air downwards and gets some lift.",
  "s": [
   [
    "NASA: Drag of a sphere",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-of-a-sphere"
   ],
   [
    "Scientific American: How do dimples help golf balls fly?",
    "https://www.scientificamerican.com/article/how-do-dimples-in-golf-ba/"
   ]
  ]
 }
];
const STOP=new Set('a an the of to in on at for and or is are was were be been it its this that these those what why how does do did can could would should i you your my me we with from by as about into than then there their them they which who whom whose when where will just so if not no yes any some more most very also really please tell explain define describe mean meaning difference between work works happen happens design small large big best choose good'.split(' '));
const stem=w=>w.replace(/(?:ies)$/,'y').replace(/(?:ing|ed|es|s)$/,'');
const toks=s=>s.toLowerCase().replace(/[-–]/g,' ').replace(/[^a-z0-9+ ]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem);
const LIX=LIB.map(e=>({e,title:new Set(toks(e.t)),body:toks(e.b),keys:e.k.map(k=>{k=k.toLowerCase().replace(/[-–]/g,' ');return[k,new RegExp(' '+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"(?:'s|s|es)?(?![a-z0-9+])")]})}));
const DF={};LIX.forEach(x=>new Set([...x.title,...x.body]).forEach(w=>DF[w]=(DF[w]||0)+1));
const idf=w=>Math.log(1+LIB.length/(1+(DF[w]||0)));
function libSearch(q){const s=' '+q.toLowerCase().replace(/[-–]/g,' ')+' ',qt=[...new Set(toks(q))];
 return LIX.map(x=>{let sc=0;for(const[k,r]of x.keys)if(r.test(s))sc+=4+k.split(' ').length*2;
  for(const w of qt){if(x.title.has(w))sc+=2*idf(w);const n=x.body.filter(b=>b===w).length;if(n)sc+=Math.min(3,n)*.35*idf(w)}return{e:x.e,sc}}).filter(r=>r.sc>0).sort((a,b)=>b.sc-a.sc)}
const AERO=/wing|lift|drag|flow|vort|\bair|aero|fly|flight|plane|aircraft|fluid|cfd|mesh|grid|turbul|pressure|mach|reynolds|tail|angle|stall|boundary|viscos|navier|stokes|euler|wind|jet|rocket|propel|thrust|shock|sonic|speed|glider|drone|helicopter|rotor|blade|nozzle|simulat|solver|equation|kutta|downwash|circulation|bernoulli|rans|\bles\b|\bdns\b|spalart|omega|epsilon|\by\+|separation|laminar|transition|delta|sweep|swept|polhamus|breakdown|suction|\bcp\b|\bcl\b|\bcd\b|coefficient|aoa|incidence|span|chord|airfoil|aerofoil|naca|fluent|ansys|openfoam|su2|tunnel|piv|vortexmind|you|your|\bballs?\b|dimple|golf|\bbirds?\b|geese|goose|feather|\bsail|kite|parachute|\bcars?\b|cycl|slipstream|chimney|power line|balloon|boomerang|frisbee|bridge|fan\b|gust|breeze/;
const SIMPLE=/^(?:(?:so |ok |okay )?(?:what(?:'s| is| are)|define|explain|tell me about|describe|what does .* mean)\b)/;
const FOLLOW=/\b(it|that|this one|those|them|again|more|simpler|example|why so|in simple|elaborate|go on|continue)\b|^(yes|yeah|yep|sure|please|no|nope|not really)\b/;
const libText=e=>e.b+'\n\n*General aerodynamics, not one of my predictions.* Read more: '+e.s.map(([n,u])=>`[${n}](${u})`).join(', ');
let aiRest=0; // time until which the free AI is resting (daily limit reached)
function facts(s){if(ABOUTOTHER.test(s.toLowerCase()))return'';const f=[],a=degNum(s.toLowerCase());
 if(a!=null&&Math.abs(a)<=16){const r=flowAt({angles:[a]}).results[0];f.push(`At ${deg(a)}: lift coefficient ${r.lift_coefficient.toFixed(3)}, pressure drag coefficient ${r.pressure_drag_coefficient.toFixed(4)}, on the cross-section 0.8 m behind the nose the strongest suction (Cp ${r.strongest_suction_over_wing_at_0p8m.Cp}) sits ${r.strongest_suction_over_wing_at_0p8m.out_from_centre_mm} mm out from the centre line.`);
  if(Math.abs(a)>=5){const v=vortexBehind({angles:[a],distance_from_nose_mm:1100}).results[0];if(v.covered)f.push(`At ${deg(a)}, 1,100 mm from the nose: vortex centre ${v.out_from_centre_mm} mm out, ${v.height_above_wing_plane_mm} mm above the wing plane, core radius ${v.core_radius_mm} mm, keep tails ${v.safety_margin_radius_mm} mm from the centre.`)}}
 else if(a!=null)f.push(`${deg(a)} is outside VortexMind's range (−16° to 16°): give no VortexMind number for it.`);
 if(lastTail&&/(?:my|the|this|that|wider|narrower|higher|lower) tail|\bit\b|fix|clear|hit/i.test(s)&&!/\ba tail\b/i.test(s)){try{const r=checkTail({...lastTail});f.push(`Last tail checked (${r.tail}, ${r.distance_from_nose_mm} mm from the nose, ${r.height_mm} mm up): ${r.clear_everywhere?'clear at every angle':'hit at '+(r.hit_by_core_at.join(', ')||'none')+'; not hit but still too close, inside the safety margin, at '+(r.inside_safety_margin_at.join(', ')||'none')}. Smallest fixes: ${r.proposals_smallest_first.slice(0,3).map(p=>p.change).join('; ')||'none needed'}.`);const vb=vortexBehind({angles:[5,10,16],distance_from_nose_mm:Math.min(1300,Math.max(1000,r.distance_from_nose_mm))});if(vb.results)f.push(`Vortex centre at ${vb.distance_from_nose_mm} mm from the nose: `+vb.results.filter(v=>v.covered).map(v=>`${deg(v.angle)} ${v.out_from_centre_mm} mm out, ${v.height_above_wing_plane_mm} mm up`).join('; ')+'.')}catch{}}
 return f.join('\n')}
const post=async body=>{const r=await fetch(EP,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
 const j=await r.json().catch(()=>({}));if(j.fallback||!r.ok||!j.text&&!j.plan){if(j.rest)aiRest=Date.now()+j.rest*1000;throw Object.assign(new Error('fallback'),{code:'fallback'})}return j};
const clean=(t,n)=>String(t.content).replace(/\n\n\*General aerodynamics[\s\S]*$/,'').slice(0,n),past=n=>turns.slice(-5,-1).map(t=>({r:t.role==='user'?'u':'a',c:clean(t,n)}));
async function askFree(q,hits,res){
 const ql=q.toLowerCase(),alone=!res&&hits[0]?.sc>=4&&(ABOUTOTHER.test(ql)&&!FOLLOW.test(ql)||ql.trim().split(/\s+/).length>=5&&!FOLLOW.test(ql)&&!/\b(same|also|other|above|previous|earlier|then|instead|what about|how about|they|these|such|both|either|one|ones|here|there|still|too|but|you said|my)\b|^(and|so|or|but)\b/.test(ql));
 const h=alone?[]:past(500),f=(res?res.join('\n').replace(/\*\*/g,'').slice(0,1500):facts(q)).slice(0,1500);
 const ask=q=>post({q:q.slice(0,500),h,lib:hits.filter(x=>x.sc>=4).slice(0,2).map(x=>x.e.id),f});let j=await ask(q);
 if(/^(?:sorry[,.]? )?i (?:can only|only) (?:help|answer)|^i can't help/i.test(j.text)&&AERO.test(ql))try{j=await ask('This is about aerodynamics: '+q)}catch(e){if(e.name==='AbortError')throw e} // turned away by mistake: ask once more
 if(!f)return j.text;                                                       // general question: nothing of ours to check against
 const k=onlyKnown(j.text,f+' '+q+' '+h.map(t=>t.c).join(' ')+' '+hits.slice(0,2).map(x=>x.e.b).join(' '));
 return k.cut&&k.text.length<j.text.length*.5?(res?res.join('\n\n'):k.text||NOTHING):k.text}
// questions that may need a calculation: the AI only says which one, the model does it
const NEEDS=/\b(which|how (?:high|wide|big|much|far|many|low|long|close|steep|strong)|where|best|better|compare|design|find|size|place|put|mount|move|safe|should|can i|could i|would|will|if i|what if|instead|between|maximum|minimum|highest|lowest|largest|biggest|smallest|most|least|optimal|enough|avoid|clear|hit)\b|\d/;
const OURS=/tail|\bfins?\b|angle|\baoa\b|degrees?|°|\blift|\bdrag|vortex|your wing|this wing|\bcl\b|\bcd\b/;
let noPlan=false;
async function planAI(q){if(noPlan)return{steps:[]};const j=await post({plan:1,q:q.slice(0,500),h:past(300),last:lastTail?JSON.stringify(shortTail(lastTail)).slice(0,400):''});
 if(!j.plan){noPlan=true;return{steps:[]}}const steps=sane(j.plan.steps,q+' '+turns.slice(-6,-1).map(t=>t.content).join(' ')+' '+JSON.stringify(lastTail||{}));return{steps}}
// the AI reads the question, the model calculates, and only "why" or "which one" goes back to the AI for the wording
async function viaPlan(text,hits){status('Working out what to calculate');
 try{const p=await planAI(text);if(!p.steps.length)return null;const r=runPlan(p.steps);await wait(300);if(!r.length)return null;if(!/\bwhy\b|should|better|best|recommend|explain|which|think|worth|good|what if|how come|mean/i.test(text))return r.join('\n\n');
  status('Putting it into words');try{return await askFree(text,hits,r)}catch(e){if(e.name==='AbortError')throw e;return r.join('\n\n')}}catch(e){if(e.name==='AbortError')throw e;return null}}
async function routeAnswer(text){
 const bare=text.replace(/^\s*(?:(?:hey|hi|hello|ok|okay|so)[\s,]+)?vortex\s?mind\b[\s,.:;!-]*/i,'');if(/\w\W+\w/.test(bare))text=bare[0].toUpperCase()+bare.slice(1); // "VortexMind, my drone…" is a greeting, not a question about a vortex
 const talk=smallTalk(text);if(talk){await wait(300);return talk}
 let planned=false;const left=/tail|\bfins?\b/i.test(text)&&!ABOUTOTHER.test(text.toLowerCase())?unread(text):[]; // a dimension the simple reader missed: let the AI read it
 if(left.length&&EP&&Date.now()>aiRest&&!/^why\b/i.test(text)){planned=true;const r=await viaPlan(text,libSearch(text));if(r)return r}
 const lost=left.length&&(!EP||Date.now()<=aiRest)?`\n\nI couldn't place the ${left.join(' and ')} in your question, so I left it out.`:'';
 const lp=planLocal(text);if(lp){const r=runPlan(lp);await wait(600);if(r.length)return r.join('\n\n')+lost}
 const own=await localAnswer(text);if(own)return own+lost;                       // 1. the model answers itself: free, exact
 const s=text.toLowerCase().trim(),hits=libSearch(text),top=hits[0],follow=turns.length>1&&FOLLOW.test(s);
 if(top&&top.sc>=9&&(!hits[1]||top.sc>=hits[1].sc*1.6)&&SIMPLE.test(s)&&!follow&&!/\d/.test(s)){SKY.clip(text);SKY.show('plane');await wait(500);return libText(top.e)} // 2. a clear "what is X": the checked library, free
 if(!AERO.test(s)&&!(top&&top.sc>=6)&&!follow){await wait(300);return'That one\'s not for me, sorry. I\'m good with air: wings, vortices, tails, CFD and the physics behind them. Got something like that?'}
 if(!planned&&EP&&Date.now()>aiRest&&NEEDS.test(s)&&(OURS.test(s)||follow&&lastTail)&&!ABOUTOTHER.test(s)&&!/^why\b/.test(s)&&!(top&&top.sc>=10&&!/\d|tail|your|this wing/.test(s))){const r=await viaPlan(text,hits);if(r)return r}
 if(EP&&Date.now()>aiRest){SKY.clip(text);SKY.show('plane');status('Thinking it through');try{const was=follow?libSearch(turns.filter(t=>t.role==='user').slice(-2,-1)[0]?.content||'')[0]:null; // "why does it…": keep the topic it points to
  return await askFree(text,was&&was.sc>=4?[was,...hits.filter(x=>x.e.id!==was.e.id)]:hits)}catch(e){if(e.name==='AbortError')throw e}} // 3. the free AI, one round
 await wait(400);const alt=follow?libSearch((turns.filter(t=>t.role==='user').slice(-2,-1)[0]?.content||'')+' '+text)[0]:top;if(alt&&alt.sc>=4)return libText(alt.e);                  // 4. AI resting: the library
 return follow?'I can\'t go deeper on that one right now. I can still give you numbers on this wing, check a tail, or explain a term. Which one helps?':NOTHING}

async function ask(){const text=$('q').value.trim();if(!text||busy)return;
 busy=true;$('send').disabled=true;$('send').hidden=true;$('stop').hidden=false;$('q').value='';$('q').style.height='';add('user',text);
 if(!document.body.classList.contains('talk'))dock();const d=add('ai','');const tx=d.querySelector('.txt'),st=d.querySelector('.status');cur={uses:d.querySelector('.uses'),st,stT:st.lastElementChild};status('Thinking');d.classList.add('busy');SKY.think(true);const sm=oneShot(tx,()=>{st.classList.add('off');d.classList.remove('busy');SKY.think(false)});
 const ctxLine=lastTail?`\n\n[Page note, not from the user: the last tail checked was ${JSON.stringify(lastTail)}.]`:'';
 turns.push({role:'user',content:text});const msgs=[{role:'user',content:RULES},{role:'assistant',content:'Understood. Numbers for this wing come only from the tools, general aerodynamics is marked as general, and how I was built stays private.'},...turns.slice(-12,-1),{role:'user',content:text+ctxLine}];
 ctl=new AbortController();
 try{let ans;if(sample)ans=(await sample(msgs,{tools:TOOLS,modelTier:'default',signal:ctl.signal,onText:({text})=>sm.set(text)})).text;else ans=await routeAnswer(text);sm.end(ans);await sm.fin;turns.push({role:'assistant',content:ans})}
 catch(e){if(['not_granted','sampling_disabled','tools_unavailable','capability_disabled','not_declared'].includes(e.code)&&sample){sample=null;try{const ans=await routeAnswer(text);sm.end(ans);await sm.fin;turns.push({role:'assistant',content:ans});return}catch{}}st.classList.add('off');tx.innerHTML=e.text?md(e.text):'';if(e.code!=='cancelled'){const n=document.createElement('div');n.className='err';n.textContent=ERR[e.code]||(e.code==='not_granted'||e.code==='sampling_disabled'?'Talking to VortexMind needs permission to use Claude on this page.':'Something went wrong. Ask again.');d.append(n)}turns.pop()}
 finally{busy=false;SKY.think(false);d.classList.remove('busy');$('send').disabled=!$('q').value.trim();$('stop').hidden=true;$('send').hidden=false;cur?.st.classList.add('off');cur=null;keepDown()}}

// ---------- voice: speak instead of typing
{const mic=$('mic'),q=$('q'),grow=()=>{q.style.height='auto';q.style.height=Math.min(140,q.scrollHeight)+'px'};let dict=null,rec=null,on=false,base='',heard=false;
 const setOn=v=>{if(on===v)return;on=v;mic.classList.toggle('on',v);mic.setAttribute('aria-label',v?'Stop listening':'Speak your question');q.placeholder=v?'Listening…':'Ask VortexMind…';if(!v&&heard&&q.value.trim()&&!busy){heard=false;setTimeout(ask,250)}};
 const put=t=>{q.value=(base+' '+t).trim();heard=true;grow()};
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 (async()=>{dict=window.claude?await window.claude.use('dictation').catch(()=>null):null;
  if(dict){dict.onPartial(({text})=>put(text));dict.onFinal(({text})=>{base=(base+' '+text).trim();q.value=base;heard=true;grow()});dict.onState(({state})=>setOn(state==='listening'));mic.hidden=false}
  else if(SR&&!/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)))mic.hidden=false})();
 mic.onclick=()=>{if(on){dict?dict.stop().catch(()=>{}):rec?.stop();return}if(busy)return;base=q.value.trim();heard=false;
  if(dict){dict.start().catch(e=>{setOn(false);if(e?.code==='not_granted'){mic.hidden=true}});setOn(true);return}
  if(!SR)return;rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=false;
  rec.onresult=e=>{let t='';for(const r of e.results)t+=r[0].transcript;put(t)};
  rec.onerror=e=>{heard=false;setOn(false);if(e.error==='not-allowed'||e.error==='audio-capture'||e.error==='service-not-allowed')mic.hidden=true};
  rec.onend=()=>setOn(false);try{rec.start();setOn(true)}catch{setOn(false)}};
}

// start
SKY.on(hud);if(matchMedia('(hover:hover)').matches)$('q').focus({preventScroll:true});setTimeout(()=>{const v=$('air');if(!v.src&&!still&&!navigator.connection?.saveData){v.preload='auto';v.src=v.dataset.src}},2500);
V.xv=1100;V.dS=12;V.dL=12;V.dB=12;drawSlice(12);drawLift(12);drawBack(12);
(async()=>{sample=window.claude?await window.claude.use('sample').catch(()=>null):null;if(!sample)return;
 const lim=await sample.limits().catch(()=>null);if(lim&&!lim.tools)sample=null})();
window.__VM={flowAt,vortexBehind,checkTail};
}
