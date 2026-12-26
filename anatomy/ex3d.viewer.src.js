import * as THREE from '../three/build/three.module.js';
import {OrbitControls} from '../three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from '../three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder as MW} from '../mo/js/meshopt_decoder.mjs';
import * as REF from '../mo/js/meshopt_decoder_reference.js';
const MR=REF.MeshoptDecoder;
// направление волокон (x — к боку, у левой стороны x>0) и сухожилия на концах
const F={pec_major:[1,.25,0],pec_minor:[.5,1,0],serratus:[.5,-.3,1],delt_front:[.35,-1,0],delt_mid:[.3,-1,0],delt_rear:[.6,-1,.2],trap_up:[1,-.7,0],trap_mid:[1,0,0],trap_low:[.6,1,0],rhomboids:[1,-.6,0],infra:[1,.5,0],teres_min:[1,.7,0],teres_maj:[1,.7,0],subscap:[1,.3,0],supra:[1,.2,0],obl_ext:[-.8,-1,0],obl_int:[.8,-1,0],transv:[1,0,0],lats:[.75,1,0],rectus:[0,1,0],intercost:[-.6,-1,0],glute_max:[1,-.8,0],glute_med:[.4,-1,0],glute_min:[.4,-1,0],hip_rot:[1,-.2,0],ql_deep:[1,.5,0],itb:[0,1,0]};
const TEN={biceps:.13,triceps:.16,brachiorad:.3,fore_flex:.36,fore_ext:.36,rec_fem:.15,vast_lat:.12,vast_med:.1,semiten:.3,semimem:.2,bic_fem:.18,gastroc:.42,soleus:.2,tib_ant:.32,peroneus:.35,toe_ext:.3,sartorius:.08,adductors:.06,tfl:.2,scm:.1};
export async function create(box,{url,buffer,frame}={}){
 const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;box.appendChild(R.domElement);R.domElement.style.touchAction='none';
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.05,20),ct=new OrbitControls(cam,R.domElement);
 ct.enableDamping=true;ct.dampingFactor=.09;ct.minDistance=.5;ct.maxDistance=6;ct.rotateSpeed=.8;
 sc.add(new THREE.HemisphereLight(0xffe4e0,0x080202,.55));
 const lights=new THREE.Group();const li=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);lights.add(l,l.target)};li(0xfff3ee,2.6,1.7,2.2,1.9);li(0xff2a1a,1.2,-2.6,.8,-1.6);li(0xff2a1a,.9,2.6,.4,-1.8);li(0xffffff,.7,-2,.3,1.6);sc.add(lights);
 // отражения для стали: белые и красные полосы света
 const env=(()=>{const s=new THREE.Scene(),q=(c,k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new THREE.Color(0x060404);q(0xffffff,9,1,4,3,4,1.2);q(0xffffff,5,-3,1.5,3,.8,4);q(0xffffff,3,4,0,2,.5,4);q(0xff1408,4,-4,0,-2,2,4);q(0xff1408,4,4,-1,-3,2,4);q(0xff1408,3,0,-4,1,4,1.5);q(0xffffff,4,0,3,-4,4,.8);const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.03).texture;g.dispose();return t})();
 // отдельное отражение для золотого визора: тёмная середина, жёлтые полосы по бокам
 const envV=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x0a0402);for(const[a,w,c,k]of[[-62,.55,0xffd21a,7],[-44,.22,0xff7a10,3.2],[-82,.35,0xff8a10,1.3],[58,.32,0xff9a18,4.6],[76,.4,0xff6a10,1.5],[42,.12,0xffb030,2.2],[140,1,0xff5a10,1.6],[-140,1,0xff5a10,1.6],[180,1.2,0xffa020,2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w*2.2,9),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(Math.sin(a*Math.PI/180)*5,0,Math.cos(a*Math.PI/180)*5);m.lookAt(0,0,0);s.add(m)}const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.012).texture;g.dispose();return t})();
 const rim=(m,k,p)=>{m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`float rm=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),${p.toFixed(1)});outgoingLight+=vec3(1.,.05,.02)*rm*${k.toFixed(2)};\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'rim'+k+p;return m};
 let need=true,raf=0,dead=false;const tick=()=>{raf=0;if(dead)return;const mv=anim()|ct.update();if(frame&&api.ready)frame(api);lights.quaternion.copy(cam.quaternion);lights.quaternion.x*=.35;lights.quaternion.z*=.35;lights.quaternion.normalize();R.render(sc,cam);ask()};const ask=()=>{if(!raf&&!dead)raf=requestAnimationFrame(tick)};ct.addEventListener('change',ask);ct.addEventListener('start',()=>{fly=null;ask()});
 const mat=(id,side,o)=>{const m=new THREE.MeshStandardMaterial({color:0x4b1a18,roughness:.46,metalness:.15,transparent:false});
  const g=o.geometry;g.computeBoundingBox();const s=side==='R'?-1:1;let d=F[id]?new THREE.Vector3(F[id][0]*s,F[id][1],F[id][2]):axis(g);d.normalize();if(TEN[id]&&d.y<0)d.negate();const U={uDir:{value:d},uA:{value:0},uB:{value:1},uTen:{value:TEN[id]||0},uSel:{value:0},uCol:{value:new THREE.Color(1,.5,0)},uAct:{value:0},uK:{value:o.scale.x},uOff:{value:o.position.clone()},uWh:{value:id==='itb'?1:0},uRec:{value:id==='rectus'?1:0}};
  let a=1e9,b=-1e9;const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const t=v.dot(d);a=Math.min(a,t);b=Math.max(b,t)}U.uA.value=a;U.uB.value=b;m.userData.U=U;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float uAct,uK,uA,uB;uniform vec3 uDir;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;{float bt=clamp((dot(position,uDir)-uA)/(uB-uA),0.,1.);transformed+=objectNormal*uAct*.009/uK*sin(bt*3.1416);}');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO;uniform vec3 uDir,uOff,uCol;uniform float uA,uB,uTen,uSel,uK,uWh,uRec;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
vec3 wp=vO*uK;float al=dot(wp,uDir);vec3 pr=wp-uDir*al;vec3 q=pr*520.+uDir*al*26.+40.;float fb=n3(q)*.6+n3(q*2.1+7.)*.4;float big=n3(pr*95.+uDir*al*9.+11.);
vec3 q2=pr*900.+uDir*al*18.;float f2=n3(q2);float gr=.1+.95*smoothstep(.16,.62,f2*.55+fb*.3+big*.15);diffuseColor.rgb*=gr*mix(.8,1.25,big);
float t=(dot(vO,uDir)-uA)/(uB-uA),e=min(t,(1.-t)*3.);float te=uTen>0.?(1.-smoothstep(uTen*.35,uTen,e+(fb-.5)*.09)):0.;te=max(te,uWh);
if(uRec>.5){float w=min(min(abs(t-.52),abs(t-.70)),abs(t-.87));te=max(te,.72*(1.-smoothstep(.002,.011,w+(fb-.5)*.012)));}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.044,.044)*mix(.6,1.8,fb),te*.94);
diffuseColor.rgb=mix(diffuseColor.rgb,uCol*mix(.68,1.12,fb),uSel);`)
   .replace('#include <opaque_fragment>',`float nv=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);outgoingLight*=mix(mix(.02,1.12,smoothstep(.22,.93,nv)),1.,uSel*.65);outgoingLight+=vec3(1.,.04,.02)*pow(1.-nv,7.)*.4*(1.-uSel);
#include <opaque_fragment>`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uCol*.36*uSel;')};m.customProgramCacheKey=()=>'mus2';return m};
 let dec=MW;try{if(!MW.supported||window.PZ_NOWASM)throw 0;await MW.ready}catch(e){dec={supported:true,ready:Promise.resolve(),decodeGltfBuffer:MR.decodeGltfBuffer}}
 const L=new GLTFLoader();L.setMeshoptDecoder(dec);
 const buf=buffer||await(await fetch(url)).arrayBuffer();const gl=await L.parseAsync(buf,'');if(dead)return;
 const mus={},base=[];gl.scene.updateMatrixWorld(true);const src=[],all=[];gl.scene.traverse(o=>{if(o.isMesh)src.push(o)});
 const rig=skeleton();sc.add(rig.B.pelvis);rig.B.pelvis.updateMatrixWorld(true);
 for(const o of src){const m=new THREE.SkinnedMesh(o.geometry,o.material);m.position.copy(o.position);m.scale.copy(o.scale);m.userData=o.userData;weights(m,rig);sc.add(m);m.updateMatrixWorld(true);m.bind(rig.sk,m.matrixWorld);m.frustumCulled=false;all.push(m)}
 for(const o of all){const[id,side='']=(o.userData.id||o.name).split('.');
  const st=o2=>new THREE.MeshStandardMaterial(o2);
  if(id.startsWith('_bones')){o.material=rim(st({color:0x4a4444,roughness:.5,metalness:.35}),.12,4);base.push(o)}
  else if(id==='_skin'){o.material=rim(st({color:0x151213,roughness:.45,metalness:.3,side:2}),.1,5);base.push(o)}
  else if(id==='_head'){o.material=rim(st({color:0x2a1211,roughness:.46,metalness:.2,envMap:env,envMapIntensity:.25,side:2}),.5,5);base.push(o)}
  else if(id==='_chrome'||id==='_edge'){o.material=id==='_chrome'?rim(st({color:0x481816,roughness:.44,metalness:.3,envMap:env,envMapIntensity:.3}),.35,5):st({color:0xa8a2a0,roughness:.42,metalness:.9,envMap:env,envMapIntensity:.7});base.push(o)}
  else if(id==='_mask'){o.material=st({color:0x232326,roughness:.42,metalness:.5,envMap:env,envMapIntensity:.6,side:2});base.push(o)}
  else if(id==='_gold'){o.material=st({color:0xffb400,roughness:.4,metalness:.1,emissive:0x8a5600,side:2});base.push(o)}
  else if(id==='_visor'){o.material=new THREE.MeshStandardMaterial({color:0xffa626,roughness:.1,metalness:1,envMap:envV,envMapIntensity:1,side:2});base.push(o)}
  else if(id==='_rim'){o.material=st({color:0xe07a2c,roughness:.3,metalness:1,envMap:env,envMapIntensity:.85});base.push(o)}
  else if(id==='_fascia'){o.material=mat('itb',side,o);o.userData.fas=1;(mus._f=mus._f||[]).push(o)}
  else{o.material=mat(id,side,o);o.userData.mid=id;o.userData.sd=side;(mus[id]=mus[id]||{m:[],layer:o.userData.layer}).m.push(o)}}
 const fas=mus._f||[];delete mus._f;
 let layer=0,sel='',hid=new Set();
 const app=()=>{for(const k in mus){const M=mus[k],v=!hid.has(k)&&!(layer===1&&M.layer===0&&k!==sel);for(const o of M.m){o.visible=v;o.material.userData.U.uSel.value=k===sel?1:0}}fas.forEach(o=>o.visible=!!(mus.lats&&mus.lats.m[0].visible));need=true;ask()};
 let fly=null;const C=new THREE.Vector3(0,.885,0);const dist=()=>{const h=1.88/2/Math.tan(cam.fov*Math.PI/360);return Math.max(h,h*.47/cam.aspect)};
 const go=(tgt,th,ph,d,ms=520)=>{const s=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ct.target));let dt=th-s.theta;dt=Math.atan2(Math.sin(dt),Math.cos(dt));fly={t0:performance.now(),ms,a:[ct.target.clone(),s.theta,s.phi,s.radius],b:[tgt.clone(),s.theta+dt,ph,d]};ask()};
 const anim=()=>{if(!fly)return 0;let k=Math.min(1,(performance.now()-fly.t0)/fly.ms);k=1-Math.pow(1-k,3);const{a,b}=fly,l=(x,y)=>x+(y-x)*k;ct.target.lerpVectors(a[0],b[0],k);cam.position.setFromSpherical(new THREE.Spherical(l(a[3],b[3]),l(a[2],b[2]),l(a[1],b[1]))).add(ct.target);if(k>=1)fly=null;return 1};
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();need=true;ask()};const ro=new ResizeObserver(size);ro.observe(box);size();
 cam.position.set(0,.9,dist());ct.target.copy(C);
 const VW={front:0,back:Math.PI,left:Math.PI/2,right:-Math.PI/2};
 let dn=null;const el=R.domElement,rc=new THREE.Raycaster();let fing=0;
 el.addEventListener('pointerdown',e=>{fing++;dn=fing>1?null:[e.clientX,e.clientY,performance.now()]});addEventListener('pointercancel',()=>fing=0);
 el.addEventListener('pointerup',e=>{fing=Math.max(0,fing-1);if(!dn)return;const mv=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);const tm=performance.now()-dn[2];dn=null;if(mv>8||tm>600)return;const b=el.getBoundingClientRect();
  rc.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=rc.intersectObjects([...all].filter(o=>o.visible),false)[0];const id=h&&h.object.userData.mid||'';api.select(id);onPick&&onPick(id)});
 el.addEventListener('webglcontextlost',e=>e.preventDefault());el.addEventListener('webglcontextrestored',()=>{need=true;ask()});
 // нагрузка: 0 — больше всех (красный), 1 — средне (жёлтый), 2 — меньше (зелёный)
 const LC=[[1,.0,.012],[1,.5,0],[.03,.62,.07]],lvl=w=>w>=.85?0:w>=.5?1:2;
 const api={T:THREE,sc,rig,ready:false,act(k,a,w){const[kk,sd]=k.split('.'),q=w===undefined?1:w,lc=LC[lvl(w===undefined?.6:w)];if(mus[kk])for(const o of mus[kk].m){if(sd&&o.userData.sd!==sd)continue;const U=o.material.userData.U;U.uCol.value.setRGB(...lc);U.uSel.value=a?.35+.65*a:0;U.uAct.value=a*q}},cam(t,th,ph,d){ct.target.set(...t);cam.position.setFromSpherical(new THREE.Spherical(d,ph,th)).add(ct.target);ct.update();ask()},shot(){frame&&frame(api);lights.quaternion.copy(cam.quaternion);lights.quaternion.x*=.35;lights.quaternion.z*=.35;lights.quaternion.normalize();R.render(sc,cam)},stop(){dead=true;cancelAnimationFrame(raf)},pause(on){if(on){dead=true;cancelAnimationFrame(raf);raf=0}else if(dead){dead=false;ask()}},ids:Object.keys(mus),layerOf:k=>mus[k].layer,select(k){sel=k;app()},focus(k){const bx=new THREE.Box3();mus[k].m.forEach(o=>bx.expandByObject(o));const c=bx.getCenter(new THREE.Vector3()),s=bx.getSize(new THREE.Vector3());const back=c.z<-.035;go(new THREE.Vector3(0,c.y,c.z*.5),back?Math.PI-.35:.35,Math.PI/2-.05,Math.min(dist(),Math.max(1.1,s.y*3.2,s.x*2.6/cam.aspect)))},
  view(v){go(ct.target.clone().setX(0).setZ(0),VW[v],Math.PI/2-.02,cam.position.distanceTo(ct.target))},layer(n){layer=n;app()},hide(k){hid.add(k);if(sel===k)sel='';app()},showAll(){hid.clear();app()},hidden:()=>[...hid],reset(){hid.clear();sel='';layer=0;app();go(C,0,Math.PI/2-.02,dist())},
  destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();ct.dispose();all.forEach(o=>{o.geometry.dispose();o.material.dispose()});R.dispose();R.forceContextLoss();el.remove()},snap(th,d,y){fly=null;ct.target.set(0,y??.87,0);cam.position.setFromSpherical(new THREE.Spherical(d||dist(),Math.PI/2-.03,th)).add(ct.target);ct.enableDamping=false;ct.update();lights.rotation.set(0,th,0);R.render(sc,cam)}};
 app();api.ready=true;return api}
function axis(g){const p=g.attributes.position,c=[0,0,0],n=p.count;for(let i=0;i<n;i++){c[0]+=p.getX(i)/n;c[1]+=p.getY(i)/n;c[2]+=p.getZ(i)/n}const m=[0,0,0,0,0,0];for(let i=0;i<n;i+=2){const x=p.getX(i)-c[0],y=p.getY(i)-c[1],z=p.getZ(i)-c[2];m[0]+=x*x;m[1]+=x*y;m[2]+=x*z;m[3]+=y*y;m[4]+=y*z;m[5]+=z*z}let v=new THREE.Vector3(.1,1,.1);for(let k=0;k<30;k++)v=new THREE.Vector3(m[0]*v.x+m[1]*v.y+m[2]*v.z,m[1]*v.x+m[3]*v.y+m[4]*v.z,m[2]*v.x+m[4]*v.y+m[5]*v.z).normalize();return v}

const J={pelvis:[0,.885,-.02],spine:[0,1.05,-.03],chest:[0,1.2,-.03],head:[0,1.5,-.02],hip:[.082,.885,-.02],knee:[.074,.462,-.018],ankle:[.077,.078,-.03],sho:[.176,1.385,-.018],elb:[.238,1.117,-.032],wri:[.281,.885,.018]};
export {J};
function skeleton(){const B={},L=[],W={},mk=(n,p,par)=>{const b=new THREE.Bone();b.name=n;W[n]=p;const q=par?W[par]:[0,0,0];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(par)B[par].add(b);B[n]=b;L.push(b)};
 mk('pelvis',J.pelvis);mk('spine',J.spine,'pelvis');mk('chest',J.chest,'spine');mk('head',J.head,'chest');
 for(const[s,m]of[['L',1],['R',-1]]){const f=p=>[p[0]*m,p[1],p[2]];mk('gl'+s,f(J.hip),'pelvis');mk('thigh'+s,f(J.hip),'pelvis');mk('shin'+s,f(J.knee),'thigh'+s);mk('foot'+s,f(J.ankle),'shin'+s);mk('cl'+s,f([.025,1.41,.028]),'chest');mk('arm'+s,f(J.sho),'cl'+s);mk('fore'+s,f(J.elb),'arm'+s);mk('hand'+s,f(J.wri),'fore'+s);mk('fa'+s,f([.318,.788,.045]),'hand'+s);mk('fb'+s,f([.328,.745,.05]),'fa'+s);mk('tb'+s,f([.322,.850,.036]),'hand'+s)}
 B.pelvis.updateMatrixWorld(true);const sk=new THREE.Skeleton(L);const ix={};L.forEach((b,i)=>ix[b.name]=i);return{B,sk,ix,W}}
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const LEG=/^(glute|hip_rot|tfl|itb|rec_fem|vast|sartorius|adductors|bic_fem|semi|gastroc|soleus|tib_|peroneus|toe_)/,ARM=/^(biceps|brachialis|coraco|triceps|brachiorad|fore_|delt_)/,TA=/^(pec_|lats|teres|infra|supra|subscap)/;
function weights(m,rig){const id=m.userData.id,g=m.geometry,p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),v=new THREE.Vector3(),k0=id.replace('_bones.','');
 for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).multiply(m.scale).add(m.position);const s=v.x<0?'R':'L',x=Math.abs(v.x),y=v.y,z=v.z,w={};const add=(b,a)=>{if(a>.001)w[b]=(w[b]||0)+a};
  const torso=a=>{const c=ss(1.10,1.27,y),sp=ss(.97,1.1,y),h=/^(_head|_chrome|_visor|_rim|_mask|_gold|_edge)/.test(id)?1:ss(1.455,1.52,y);add('head',a*h);add('chest',a*(1-h)*c);add('spine',a*(1-h)*(1-c)*sp);add('pelvis',a*(1-h)*(1-c)*(1-sp))};
  const leg=a=>{const f=ss(.1,.055,y),k=ss(.51,.415,y);add('foot'+s,a*f);add('shin'+s,a*(1-f)*k);add('thigh'+s,a*(1-f)*(1-k))};
  const arm=a=>{const h=ss(.905,.87,y),f=ss(1.165,1.07,y);{const t=ss(.317,.333,x)*ss(.787,.793,y)*ss(.868,.838,y),g=ss(.812,.775,y)*(1-t),q=ss(.768,.728,y);add('tb'+s,a*h*t);add('fb'+s,a*h*g*q);add('fa'+s,a*h*g*(1-q));add('hand'+s,a*h*(1-g-t))}add('fore'+s,a*(1-h)*f);add('arm'+s,a*(1-h)*(1-f))};
  if(id.startsWith('_bones')){if(/^(femur|shin|foot)/.test(k0)){k0.startsWith('femur')?add('thigh'+s,1):k0.startsWith('shin')?(z>-.004&&y>.42&&y<.485?(add('shin'+s,.5),add('thigh'+s,.5)):add('shin'+s,1)):add('foot'+s,1)}else if(k0.startsWith('arm'))add('arm'+s,1);else if(k0.startsWith('fore'))add('fore'+s,1);else if(k0.startsWith('hand')||(k0==='axial'&&x>.185&&y<1.05))add('hand'+s,1);else if(k0.startsWith('scap'))add('cl'+s,1);else if(k0==='pelvis')add('pelvis',1);else torso(1)}
  else if(id.startsWith('_skin'))y<.2?add('foot'+s,1):arm(1);
  else if(LEG.test(id)){const gl=/^glute/.test(id),t=gl?ss(1.0,.80,y+.25*(.06-x)):ss(.965,.815,y+.3*Math.max(0,.06-x));leg(Math.max(0,2*t-1));add('gl'+s,1-Math.abs(2*t-1));add('pelvis',Math.max(0,1-2*t))}
  else if(/^iliopsoas/.test(id)){const t=ss(.93,.83,y);add('thigh'+s,t);torso(1-t)}
  else if(ARM.test(id)){const t=y<1.27?1:ss(.125,.185,x)*(1-.35*ss(1.36,1.43,y));arm(t);add('cl'+s,1-t)}
  else if(TA.test(id)){const t=/^pec_/.test(id)?ss(.135,.2,x)*ss(1.2,1.3,y):ss(.14,.195,x)*ss(1.25,1.33,y);add('arm'+s,t);const q=/^(infra|supra|subscap|teres)/.test(id)?1:/^pec_/.test(id)?ss(.04,.14,x)*ss(1.17,1.3,y):ss(.05,.13,x)*ss(1.1,1.26,y)*.8;add('cl'+s,(1-t)*q);torso((1-t)*(1-q))}
  else if(/^(trap_|rhomb|lev_scap|serratus)/.test(id)){const q=/^serr/.test(id)?ss(-.03,-.07,z)*.8:ss(.008,.07,x)*ss(1.12,1.25,y)*(1-ss(1.45,1.5,y));add('cl'+s,q);torso(1-q)}
  else torso(1);
  const e=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),q=e.reduce((a,b)=>a+b[1],0)||1;e.forEach((a,k)=>{si[i*4+k]=rig.ix[a[0]];sw[i*4+k]=a[1]/q})}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4))}

// ---- Разгибание ног: тренажёр + поза по кривой из видео
const D=Math.PI/180;
export function legExt(a){const T=a.T,B=a.rig.B,G=new T.Group();a.sc.add(G);
 const steel=new T.MeshStandardMaterial({color:0x8b9099,roughness:.42,metalness:.35}),dark=new T.MeshStandardMaterial({color:0x232327,roughness:.55,metalness:.15}),red=new T.MeshStandardMaterial({color:0xc4140e,roughness:.4,metalness:.3}),yel=new T.MeshStandardMaterial({color:0xffc400,roughness:.4}),plate=new T.MeshStandardMaterial({color:0x3a3a40,roughness:.5,metalness:.3});
 const pad=(w,h,d,m,r=.028)=>{const s=new T.Shape(),x=-w/2+r,y=-d/2+r,W=w-2*r,H=d-2*r;s.moveTo(x,y);s.lineTo(x+W,y);s.lineTo(x+W,y+H);s.lineTo(x,y+H);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:4});g.translate(0,0,-Math.max(.001,h-2*r)/2);g.rotateX(Math.PI/2);return new T.Mesh(g,m)};
 const tube=(p,q,r,m,par=G)=>{const A=new T.Vector3(...p),C=new T.Vector3(...q),o=new T.Mesh(new T.CylinderGeometry(r,r,A.distanceTo(C),18),m);o.position.copy(A).lerp(C,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),C.clone().sub(A).normalize());par.add(o);return o};
 const beam=(p,q,w,h,m,par=G)=>{const A=new T.Vector3(...p),C=new T.Vector3(...q),o=new T.Mesh(new T.BoxGeometry(w,A.distanceTo(C),h),m);o.position.copy(A).lerp(C,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),C.clone().sub(A).normalize());par.add(o);return o};
 const HY=.66,TILT=7,LEAN=-14;B.pelvis.position.set(0,HY,-.02);B.pelvis.rotation.x=LEAN*D;for(const s of'LR'){B['thigh'+s].rotation.x=-(90+TILT+LEAN)*D;const m=s==='L'?1:-1;B['thigh'+s].rotation.y=0;B['gl'+s].quaternion.identity().slerp(B['thigh'+s].quaternion,.5);B['arm'+s].rotation.set(24*D,0,-m*4*D);B['fore'+s].rotation.set(-34*D,-m*55*D,0);B['foot'+s].rotation.x=-6*D}B.head.rotation.x=10*D;
 const L=J.hip[1]-J.knee[1],K=[0,HY+L*Math.sin(TILT*D),-.02+L*Math.cos(TILT*D)];
 const seat=pad(.46,.075,.46,dark);seat.position.set(0,HY-.086,.115);seat.rotation.x=-TILT*D;G.add(seat);const bk=pad(.40,.075,.62,dark);bk.rotation.x=(90+LEAN)*D;bk.position.set(0,HY+.30,-.232);G.add(bk);
 beam([0,.05,-.42],[0,.05,.5],.07,.06,steel);beam([-.3,.03,-.42],[.3,.03,-.42],.06,.06,steel);beam([-.62,.03,.42],[.3,.03,.42],.06,.06,steel);beam([0,.05,-.3],[0,HY+.12,-.36],.07,.07,steel);beam([0,.06,.12],[0,HY-.17,.12],.09,.07,steel);beam([0,HY-.17,-.3],[0,HY-.15,.30],.07,.05,steel);
 for(const x of[-1,1])for(const z of[-.42,.42])if(x>0||z<0){const f=new T.Mesh(new T.CylinderGeometry(.045,.05,.03,24),dark);f.position.set(x*.3,.015,z);G.add(f)}
 // ось и рычаг с валиком
 for(const x of[.205,-.205]){const h=new T.Mesh(new T.CylinderGeometry(.05,.05,.035,28),steel);h.rotation.z=Math.PI/2;h.position.set(x,K[1],K[2]);G.add(h);const c=new T.Mesh(new T.CylinderGeometry(.022,.022,.04,20),red);c.rotation.z=Math.PI/2;c.position.copy(h.position);G.add(c);beam([x,HY-.16,.2],[x,K[1],K[2]],.035,.05,steel);beam([x,HY-.16,.2],[0,HY-.16,.2],.05,.04,steel)}
 const lev=new T.Group();lev.position.set(...K);G.add(lev);const ZF=.085,RL=.315;for(const x of[.205,-.205]){beam([x,0,0],[x,-RL,ZF],.03,.045,steel,lev)}
 const rol=new T.Mesh(new T.CylinderGeometry(.052,.052,.36,32),dark);rol.rotation.z=Math.PI/2;rol.position.set(0,-RL,ZF);lev.add(rol);tube([-.23,-RL,ZF],[.25,-RL,ZF],.014,steel,lev);tube([.21,-RL,ZF],[.255,-RL,ZF],.026,yel,lev);
 // стек
 const SX=-.62,SZ=.42;for(const z of[SZ-.13,SZ+.13])beam([SX,.03,z],[SX,1.35,z],.05,.04,steel);beam([SX,1.35,SZ-.15],[SX,1.35,SZ+.15],.09,.05,steel);beam([SX,.05,SZ-.15],[SX,.05,SZ+.15],.12,.05,steel);
 const up=new T.Group();G.add(up);for(let i=0;i<12;i++){const b=new T.Mesh(new T.BoxGeometry(.13,.036,.2),plate);b.position.set(SX,.11+i*.041,SZ);if(i>6)up.add(b);else G.add(b)}const pin=new T.Mesh(new T.CylinderGeometry(.007,.007,.07,10),yel);pin.rotation.z=Math.PI/2;pin.position.set(SX+.085,.11+7*.041,SZ);up.add(pin);tube([SX,.12,SZ-.06],[SX,1.33,SZ-.06],.008,steel);tube([SX,.12,SZ+.06],[SX,1.33,SZ+.06],.008,steel);
 const cab=new T.Mesh(new T.CylinderGeometry(.004,.004,1,8),dark);G.add(cab);
 const fl=new T.Mesh(new T.CircleGeometry(1.25,64),new T.MeshStandardMaterial({color:0x120d0d,roughness:.9}));fl.rotation.x=-Math.PI/2;G.add(fl);const rg=new T.Mesh(new T.RingGeometry(1.235,1.25,96),new T.MeshBasicMaterial({color:0xc4140e}));rg.rotation.x=-Math.PI/2;rg.position.y=.002;G.add(rg);
 // ручки — там, где кисти
 B.pelvis.updateMatrixWorld(true);for(const s of'LR'){const q=new T.Vector3();const m=s==='L'?1:-1;B['hand'+s].localToWorld(q.set(m*.015,-.085,.02));tube([q.x,q.y,q.z-.05],[q.x,q.y,q.z+.09],.017,dark);tube([q.x,q.y,q.z-.05],[m*.0,HY-.16,q.z-.05],.013,steel)}
 return A=>{const f=(180-A);for(const s of'LR')B['shin'+s].rotation.x=f*D;lev.rotation.x=(f-90-TILT)*D+0;const e=Math.max(0,Math.min(1,(A-65)/95));up.position.y=.42*e;cab.position.set(SX,(1.33+.60+.42*e)/2,SZ);cab.scale.y=1.33-.60-.42*e}}
