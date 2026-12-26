import * as THREE from '../three/build/three.module.js';
import {OrbitControls} from '../three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from '../three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder as MW} from '../mo/js/meshopt_decoder.mjs';
import * as REF from '../mo/js/meshopt_decoder_reference.js';
const MR=REF.MeshoptDecoder;
// направление волокон (x — к боку, у левой стороны x>0) и сухожилия на концах
const F={pec_major:[1,.25,0],pec_minor:[.5,1,0],serratus:[.5,-.3,1],delt_front:[.35,-1,0],delt_mid:[.3,-1,0],delt_rear:[.6,-1,.2],trap_up:[1,-.7,0],trap_mid:[1,0,0],trap_low:[.6,1,0],rhomboids:[1,-.6,0],infra:[1,.5,0],teres_min:[1,.7,0],teres_maj:[1,.7,0],subscap:[1,.3,0],supra:[1,.2,0],obl_ext:[-.8,-1,0],obl_int:[.8,-1,0],transv:[1,0,0],lats:[.75,1,0],rectus:[0,1,0],intercost:[-.6,-1,0],glute_max:[1,-.8,0],glute_med:[.4,-1,0],glute_min:[.4,-1,0],hip_rot:[1,-.2,0],ql_deep:[1,.5,0],itb:[0,1,0]};
const TEN={biceps:.13,triceps:.16,brachiorad:.3,fore_flex:.36,fore_ext:.36,rec_fem:.15,vast_lat:.12,vast_med:.1,semiten:.3,semimem:.2,bic_fem:.18,gastroc:.42,soleus:.2,tib_ant:.32,peroneus:.35,toe_ext:.3,sartorius:.08,adductors:.06,tfl:.2,scm:.1};
export async function create(box,{url,buffer,onPick}={}){
 const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;box.appendChild(R.domElement);R.domElement.style.touchAction='none';
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.05,20),ct=new OrbitControls(cam,R.domElement);
 ct.enableDamping=true;ct.dampingFactor=.09;ct.minDistance=.5;ct.maxDistance=6;ct.rotateSpeed=.8;
 sc.add(new THREE.HemisphereLight(0xffe4e0,0x080202,.55));
 const rig=new THREE.Group();const li=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);rig.add(l,l.target)};li(0xfff3ee,2.6,1.7,2.2,1.9);li(0xff2a1a,1.2,-2.6,.8,-1.6);li(0xff2a1a,.9,2.6,.4,-1.8);li(0xffffff,.7,-2,.3,1.6);sc.add(rig);
 // отражения для стали: белые и красные полосы света
 const env=(()=>{const s=new THREE.Scene(),q=(c,k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new THREE.Color(0x060404);q(0xffffff,9,1,4,3,4,1.2);q(0xffffff,5,-3,1.5,3,.8,4);q(0xffffff,3,4,0,2,.5,4);q(0xff1408,4,-4,0,-2,2,4);q(0xff1408,4,4,-1,-3,2,4);q(0xff1408,3,0,-4,1,4,1.5);q(0xffffff,4,0,3,-4,4,.8);const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.03).texture;g.dispose();return t})();
 // отдельное отражение для золотого визора: тёмная середина, жёлтые полосы по бокам
 const envV=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x0a0402);for(const[a,w,c,k]of[[-62,.55,0xffd21a,7],[-44,.22,0xff7a10,3.2],[-82,.35,0xff8a10,1.3],[58,.32,0xff9a18,4.6],[76,.4,0xff6a10,1.5],[42,.12,0xffb030,2.2],[140,1,0xff5a10,1.6],[-140,1,0xff5a10,1.6],[180,1.2,0xffa020,2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w*2.2,9),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(Math.sin(a*Math.PI/180)*5,0,Math.cos(a*Math.PI/180)*5);m.lookAt(0,0,0);s.add(m)}const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.012).texture;g.dispose();return t})();
 const rim=(m,k,p)=>{m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`float rm=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),${p.toFixed(1)});outgoingLight+=vec3(1.,.05,.02)*rm*${k.toFixed(2)};\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'rim'+k+p;return m};
 let need=true,raf=0,dead=false;const tick=()=>{raf=0;if(dead)return;const mv=anim()|ct.update();rig.quaternion.copy(cam.quaternion);rig.quaternion.x*=.35;rig.quaternion.z*=.35;rig.quaternion.normalize();R.render(sc,cam);if(mv||need){need=false;ask()}};const ask=()=>{if(!raf&&!dead)raf=requestAnimationFrame(tick)};ct.addEventListener('change',ask);ct.addEventListener('start',()=>{fly=null;ask()});
 const mat=(id,side,o)=>{const m=new THREE.MeshStandardMaterial({color:0xa30f0b,roughness:.4,metalness:.15,transparent:false});
  const g=o.geometry;g.computeBoundingBox();const s=side==='R'?-1:1;let d=F[id]?new THREE.Vector3(F[id][0]*s,F[id][1],F[id][2]):axis(g);d.normalize();if(TEN[id]&&d.y<0)d.negate();const U={uDir:{value:d},uA:{value:0},uB:{value:1},uTen:{value:TEN[id]||0},uSel:{value:0},uK:{value:o.scale.x},uOff:{value:o.position.clone()},uWh:{value:id==='itb'?1:0},uRec:{value:id==='rectus'?1:0}};
  let a=1e9,b=-1e9;const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const t=v.dot(d);a=Math.min(a,t);b=Math.max(b,t)}U.uA.value=a;U.uB.value=b;m.userData.U=U;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO;uniform vec3 uDir,uOff;uniform float uA,uB,uTen,uSel,uK,uWh,uRec;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
vec3 wp=vO*uK;float al=dot(wp,uDir);vec3 pr=wp-uDir*al;vec3 q=pr*520.+uDir*al*26.+40.;float fb=n3(q)*.6+n3(q*2.1+7.)*.4;float big=n3(pr*95.+uDir*al*9.+11.);
vec3 q2=pr*900.+uDir*al*18.;float f2=n3(q2);float gr=.1+.95*smoothstep(.16,.62,f2*.55+fb*.3+big*.15);diffuseColor.rgb*=gr*mix(.8,1.25,big);
float t=(dot(vO,uDir)-uA)/(uB-uA),e=min(t,(1.-t)*3.);float te=uTen>0.?(1.-smoothstep(uTen*.35,uTen,e+(fb-.5)*.09)):0.;te=max(te,uWh);
if(uRec>.5){float w=min(min(abs(t-.52),abs(t-.70)),abs(t-.87));te=max(te,.72*(1.-smoothstep(.002,.011,w+(fb-.5)*.012)));}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.044,.044)*mix(.6,1.8,fb),te*.94);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.5,.0)*mix(.7,1.1,fb),uSel);`)
   .replace('#include <opaque_fragment>',`float nv=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);outgoingLight*=mix(mix(.02,1.12,smoothstep(.22,.93,nv)),1.,uSel*.65);outgoingLight+=vec3(1.,.04,.02)*pow(1.-nv,7.)*.4*(1.-uSel);
#include <opaque_fragment>`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.34,.17,0.)*uSel;')};m.customProgramCacheKey=()=>'mus';return m};
 let dec=MW;try{if(!MW.supported||window.PZ_NOWASM)throw 0;await MW.ready}catch(e){dec={supported:true,ready:Promise.resolve(),decodeGltfBuffer:MR.decodeGltfBuffer}}
 const L=new GLTFLoader();L.setMeshoptDecoder(dec);
 const buf=buffer||await(await fetch(url)).arrayBuffer();const gl=await L.parseAsync(buf,'');if(dead)return;
 const mus={},base=[];gl.scene.updateMatrixWorld(true);const all=[];gl.scene.traverse(o=>{if(o.isMesh)all.push(o)});
 for(const o of all){const[id,side='']=(o.userData.id||o.name).split('.');
  const st=o2=>new THREE.MeshStandardMaterial(o2);
  if(id==='_bones'){o.material=rim(st({color:0x4a4444,roughness:.5,metalness:.35}),.12,4);base.push(o)}
  else if(id==='_skin'){o.material=rim(st({color:0x151213,roughness:.45,metalness:.3,side:2}),.45,4);base.push(o)}
  else if(id==='_head'){o.material=rim(st({color:0x1b1718,roughness:.36,metalness:.55,envMap:env,envMapIntensity:.45,side:2}),.5,5);base.push(o)}
  else if(id==='_chrome'||id==='_edge'){o.material=id==='_chrome'?new THREE.MeshPhysicalMaterial({color:0x9c0408,roughness:.26,metalness:1,envMap:env,envMapIntensity:1.15,clearcoat:.85,clearcoatRoughness:.07}):st({color:0xa8a2a0,roughness:.42,metalness:.9,envMap:env,envMapIntensity:.7});base.push(o)}
  else if(id==='_mask'){o.material=st({color:0x232326,roughness:.42,metalness:.5,envMap:env,envMapIntensity:.6,side:2});base.push(o)}
  else if(id==='_gold'){o.material=st({color:0xffb400,roughness:.4,metalness:.1,emissive:0x8a5600,side:2});base.push(o)}
  else if(id==='_visor'){o.material=new THREE.MeshStandardMaterial({color:0xffa626,roughness:.1,metalness:1,envMap:envV,envMapIntensity:1,side:2});base.push(o)}
  else if(id==='_rim'){o.material=st({color:0xe07a2c,roughness:.3,metalness:1,envMap:env,envMapIntensity:.85});base.push(o)}
  else if(id==='_fascia'){o.material=mat('itb',side,o);o.userData.fas=1;(mus._f=mus._f||[]).push(o)}
  else{o.material=mat(id,side,o);o.userData.mid=id;(mus[id]=mus[id]||{m:[],layer:o.userData.layer}).m.push(o)}}
 const fas=mus._f||[];delete mus._f;sc.add(gl.scene);
 let layer=0,sel='',hid=new Set();
 const app=()=>{for(const k in mus){const M=mus[k],v=!hid.has(k)&&!(layer===1&&M.layer===0&&k!==sel);for(const o of M.m){o.visible=v;o.material.userData.U.uSel.value=k===sel?1:0}}fas.forEach(o=>o.visible=!!(mus.lats&&mus.lats.m[0].visible));need=true;ask()};
 let fly=null;const C=new THREE.Vector3(0,.885,0);const dist=()=>{const h=1.90/2/Math.tan(cam.fov*Math.PI/360);return Math.max(h,h*.47/cam.aspect)};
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
 const api={ids:Object.keys(mus),layerOf:k=>mus[k].layer,select(k){sel=k;app()},focus(k){const bx=new THREE.Box3();mus[k].m.forEach(o=>bx.expandByObject(o));const c=bx.getCenter(new THREE.Vector3()),s=bx.getSize(new THREE.Vector3());const back=c.z<-.035;go(new THREE.Vector3(0,c.y,c.z*.5),back?Math.PI-.35:.35,Math.PI/2-.05,Math.min(dist(),Math.max(1.1,s.y*3.2,s.x*2.6/cam.aspect)))},
  view(v){go(ct.target.clone().setX(0).setZ(0),VW[v],Math.PI/2-.02,cam.position.distanceTo(ct.target))},layer(n){layer=n;app()},hide(k){hid.add(k);if(sel===k)sel='';app()},showAll(){hid.clear();app()},hidden:()=>[...hid],reset(){hid.clear();sel='';layer=0;app();go(C,0,Math.PI/2-.02,dist())},
  destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();ct.dispose();all.forEach(o=>{o.geometry.dispose();o.material.dispose()});R.dispose();R.forceContextLoss();el.remove()},snap(th,d,y){fly=null;ct.target.set(0,y??.87,0);cam.position.setFromSpherical(new THREE.Spherical(d||dist(),Math.PI/2-.03,th)).add(ct.target);ct.enableDamping=false;ct.update();rig.rotation.set(0,th,0);R.render(sc,cam)}};
 app();return api}
function axis(g){const p=g.attributes.position,c=[0,0,0],n=p.count;for(let i=0;i<n;i++){c[0]+=p.getX(i)/n;c[1]+=p.getY(i)/n;c[2]+=p.getZ(i)/n}const m=[0,0,0,0,0,0];for(let i=0;i<n;i+=2){const x=p.getX(i)-c[0],y=p.getY(i)-c[1],z=p.getZ(i)-c[2];m[0]+=x*x;m[1]+=x*y;m[2]+=x*z;m[3]+=y*y;m[4]+=y*z;m[5]+=z*z}let v=new THREE.Vector3(.1,1,.1);for(let k=0;k<30;k++)v=new THREE.Vector3(m[0]*v.x+m[1]*v.y+m[2]*v.z,m[1]*v.x+m[3]*v.y+m[4]*v.z,m[2]*v.x+m[4]*v.y+m[5]*v.z).normalize();return v}
