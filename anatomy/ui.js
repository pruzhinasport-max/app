/* © PRUZHINA SPORT — раздел «3D Анатомия». Экран поверх приложения; движок и модель грузятся только здесь.
   Модель тела: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, доработано PRUZHINA SPORT.
   Женская модель: положить female.glb рядом и передать model:'female'. */
import {create} from './anat3d.js?v=5';
const B=new URL('./',import.meta.url).href,SIZE={male:1779588};
const T={
 t:['3D Анатомия','3D Анатомія','3D Anatomy'],s:['Поверхностные','Поверхневі','Surface'],d:['Глубокие','Глибокі','Deep'],
 fr:['Спереди','Спереду','Front'],sd:['Сбоку','Збоку','Side'],bk:['Сзади','Ззаду','Back'],rs:['Сброс','Скинути','Reset'],
 h:['Нажми на мышцу. Крути пальцем, двумя приближай','Натисни на м’яз. Крути пальцем, двома наближай','Tap a muscle. Drag to rotate, pinch to zoom'],
 ld:['Загружаю модель','Завантажую модель','Loading the model'],
 er:['Не удалось загрузить 3D. Проверь интернет и попробуй ещё раз. Карта мышц в «Упражнениях» работает и без 3D.','Не вдалося завантажити 3D. Перевір інтернет і спробуй ще раз. Карта м’язів у «Вправах» працює і без 3D.','Could not load 3D. Check your connection and try again. The muscle map in Exercises works without 3D.'],
 gl:['Этот телефон или браузер не поддерживает 3D. Пользуйся картой мышц в «Упражнениях».','Цей телефон або браузер не підтримує 3D. Користуйся картою м’язів у «Вправах».','This device or browser does not support 3D. Use the muscle map in Exercises.'],
 rt:['Повторить','Повторити','Try again'],cl:['Закрыть','Закрити','Close'],
 hd:['Скрыть мышцу','Сховати м’яз','Hide muscle'],nr:['Показать ближе','Показати ближче','Zoom in'],un:['Вернуть скрытые','Повернути сховані','Show hidden'],
 a:['Основные упражнения','Основні вправи','Main exercises'],b:['Дополнительные упражнения','Додаткові вправи','More exercises'],m:['Движения','Рухи','Movements'],
 md:['Информация для тренировок, не заменяет консультацию врача.','Інформація для тренувань, не замінює консультацію лікаря.','For training information only, not a substitute for medical advice.'],
 ad:['доработано PRUZHINA SPORT','доопрацьовано PRUZHINA SPORT','modified by PRUZHINA SPORT']};
const CSS=`body:has(#a3d){overflow:hidden}#a3d{--b:#070707;--g:#2a0707;--c:#151112;--p:#100c0d;--i:#f4f1ea;--m:#b9b2a3;--l:#3a1a18;--r:#e1251b;--n:#ffc21a;position:fixed;inset:0;z-index:15;display:flex;flex-direction:column;background:radial-gradient(90% 55% at 50% 38%,var(--g) 0,var(--b) 75%),var(--b);color:var(--i);font:15px/1.4 system-ui,-apple-system,Roboto,sans-serif;overscroll-behavior:contain}
.lt #a3d{--b:#f3f3f5;--g:#fff;--c:#fff;--p:#fff;--i:#151517;--m:#5c5c64;--l:#e3cfd0;--n:#a8120b}
#a3d *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}#a3d button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;margin:0;padding:0;box-shadow:none;min-height:0;text-shadow:none;letter-spacing:0;text-transform:none}#a3d button:focus-visible{outline:2px solid var(--i);outline-offset:2px}
#a3d header{padding:calc(8px + env(safe-area-inset-top)) 6px 4px 14px;display:flex;align-items:center;background:none;border:0;position:static;margin:0}#a3d h2.t{margin:0;flex:1;font-size:18px;font-weight:800;line-height:1.15;color:var(--i);text-align:left}#a3d h2.t small{display:block;color:var(--r);font-size:11px;letter-spacing:.1em;font-weight:700}
#a3d .x{width:48px;height:48px;font-size:28px;line-height:1;color:var(--i);position:static;flex:none}
#a3d .sg{display:flex;margin:4px 14px 0;background:var(--c);border:1px solid var(--l);border-radius:12px;padding:3px}#a3d .sg button{flex:1;min-height:42px;border-radius:9px;font-weight:650;color:var(--m);font-size:14px}#a3d .sg .on{background:var(--r);color:#fff}
#a3d .v{flex:1;min-height:0;position:relative;overflow:hidden}#a3d canvas{position:absolute;inset:0;display:block}#a3d .ld{position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:24px;color:var(--m)}#a3d .ld i{display:block;width:180px;height:4px;border-radius:4px;background:var(--l);overflow:hidden}#a3d .ld i b{display:block;height:100%;width:0;background:var(--r)}#a3d .ld button{background:var(--r);color:#fff;border-radius:11px;min-height:46px;padding:0 22px;font-weight:700}
#a3d .rs{position:absolute;right:12px;top:12px;z-index:2;min-width:56px;min-height:48px;padding:4px 8px;border-radius:12px;background:var(--c);border:1px solid var(--l);font-size:11px;font-weight:650}#a3d .rs svg{display:block;margin:0 auto 2px;width:18px;height:18px;fill:none;stroke:var(--r);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#a3d .un{position:absolute;left:12px;top:12px;z-index:2;background:var(--r);color:#fff;border-radius:11px;padding:0 12px;min-height:44px;font-weight:700;font-size:13px}#a3d [hidden]{display:none!important}
#a3d .h{text-align:center;color:var(--m);font-size:13px;padding:2px 14px 4px;margin:0}#a3d .vw{margin-bottom:calc(10px + env(safe-area-inset-bottom))}
#a3d .s{position:relative;flex:none;background:var(--p);border-top:1px solid var(--l);border-radius:18px 18px 0 0;max-height:46%;overflow:auto;padding:14px 16px calc(16px + env(safe-area-inset-bottom))}#a3d .s h3{margin:0 44px 2px 0;font-size:20px;line-height:1.2;color:var(--n);font-weight:800;text-align:left}#a3d .s h4{font-size:13px;margin:12px 0 5px;color:var(--m);font-weight:650}#a3d .s p{margin:0}#a3d .s .al{color:var(--m);font-size:14px;margin:0 0 10px}#a3d .s .x{position:absolute;right:6px;top:4px;color:var(--m)}
#a3d .e{display:flex;flex-wrap:wrap;gap:8px}#a3d .e button{border:1px solid var(--r);border-radius:10px;padding:8px 11px;min-height:42px;font-size:14px;text-align:left}#a3d .e.o button{background:var(--r);color:#fff;font-weight:600}
#a3d .ac{display:flex;gap:8px;margin-top:10px}#a3d .ac button{flex:1;min-height:46px;border-radius:11px;border:1px solid var(--l);background:var(--c);font-weight:650}
#a3d .cr{color:var(--m);font-size:12px;margin-top:14px!important}#a3d .cr a{color:inherit;text-decoration:underline}
@media(min-width:820px){#a3d{display:grid;grid-template:auto auto 1fr auto auto/minmax(0,1fr) 380px}#a3d>*{grid-column:1}#a3d>.s{grid-column:2;grid-row:1/6;max-height:none;border:0;border-left:1px solid var(--l);border-radius:0}}
.fut #a3d{--b:#030914;--g:#0b3348;--c:#0c2231;--p:#071622;--i:#eefaff;--m:#8fb3c4;--l:#2b6f88;--r:#48d3ff;--n:#62dcff;font-family:Roboto,"Google Sans",system-ui,sans-serif;background:radial-gradient(70% 42% at 50% 52%,#0d4a66aa 0,transparent 72%),linear-gradient(#04101c,#02060d)}
.fut #a3d h2.t{font-size:23px;text-shadow:0 0 14px #4fd8ff88}.fut #a3d header .x{background:url(${B}../img/ui/fx/x.webp) center/46px 45px no-repeat;font-size:0;width:54px}
.fut #a3d .sg{background:none;border:1px solid transparent;border-image:url(${B}../img/ui/fx/seg.webp) 28 fill/15px/4px stretch;border-radius:0;padding:6px}.fut #a3d .sg button{border:1px solid transparent;border-radius:0;color:#8fb8c9}.fut #a3d .sg .on{background:none;color:#fff;border-image:url(${B}../img/ui/fx/segr.webp) 26 fill/14px/4px stretch}
.fut #a3d .rs{background:none;border:1px solid transparent;border-image:url(${B}../img/ui/fx/tab.webp) 30 fill/16px/4px stretch;border-radius:0}.fut #a3d .rs svg{stroke:#62dcff}
.fut #a3d .v::before{content:"";position:absolute;left:50%;bottom:-1%;width:min(94%,430px);aspect-ratio:285/157;transform:translateX(-50%);background:url(${B}../img/ui/fx/plat.webp) center/100% 100%;opacity:.9;pointer-events:none}.fut #a3d .v::after{content:"";position:absolute;z-index:1;left:12%;right:12%;top:0;height:30%;background:linear-gradient(transparent,#4fd8ff14 85%,#9cecff88 98%,transparent);animation:a3sc 5s linear infinite;pointer-events:none}
@keyframes a3sc{0%{transform:translateY(-100%)}72%,100%{transform:translateY(340%)}}
.fut #a3d .s{background:linear-gradient(#0d2536f5,#061019fa);border-top:1.5px solid #4fd8ff;border-radius:0;box-shadow:0 -6px 24px #19d3ff33}.fut #a3d .s h3{text-shadow:0 0 12px #4fd8ff77}
.fut #a3d .e button,.fut #a3d .ac button{background:none;border:1px solid transparent;border-image:url(${B}../img/ui/fx/btn.webp) 24 fill/13px/3px stretch;border-radius:0;color:#eefaff}.fut #a3d .e.o button{background:none;border-image:url(${B}../img/ui/fx/chipr.webp) 26 fill/14px/4px stretch}.fut #a3d .un{background:none;border:1px solid transparent;border-image:url(${B}../img/ui/fx/chipr.webp) 26 fill/14px/4px stretch;border-radius:0}
.pk #a3d{--b:#1c161b;--g:#2c222a;--c:#281f26;--p:#221a21;--i:#faf9f9;--m:#c5aeb8;--l:#7a4258;--r:#f5487f;--n:#f5487f}.pk #a3d .sg .on,.pk #a3d .e.o button,.pk #a3d .un,.pk #a3d .ld button{color:#ffffff}.ua #a3d{--b:#040f26;--g:#0f3a7a;--c:#12305f;--p:#0a1f44;--i:#f4f8ff;--m:#9db4d6;--l:#2f66a8;--r:#ffd500;--n:#ffd500}.ua #a3d .sg .on,.ua #a3d .e.o button,.ua #a3d .un,.ua #a3d .ld button{color:#0d2146}
.fut #a3d .sg{border:0;border-image:none;padding:0;gap:8px}.fut #a3d .sg button{border-image:url(${B}../img/ui/fx/tab.webp) 30 fill/16px/4px stretch}.fut #a3d .sg .on{border-image:url(${B}../img/ui/fx/tabr.webp) 30 fill/16px/4px stretch}@media (prefers-reduced-motion:reduce){.fut #a3d .v::after{display:none}}`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let data=null;const glb={};
async function load(model,prog){
 if(!data)data=await(await fetch(B+'muscles.json?v=1')).json();
 if(glb[model])return glb[model];
 const r=await fetch(B+model+'.glb?v=5');if(!r.ok)throw Error('net');
 if(!r.body||!r.body.getReader)return glb[model]=await r.arrayBuffer();
 const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;prog(Math.min(1,n/(SIZE[model]||n)))}
 const u=new Uint8Array(n);let o=0;for(const c of ch){u.set(c,o);o+=c.length}return glb[model]=u.buffer}
const gl=()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return true}catch(e){return false}};
/* lang: ru|uk|en · exName(id) → название упражнения из приложения или '' · onClose — нажали × */
export function open({lang='ru',model='male',exName=()=>'',onClose=()=>{}}={}){
 const li=lang==='uk'?1:lang==='en'?2:0,t=k=>T[k][li];
 if(!document.getElementById('a3d-css')){const s=document.createElement('style');s.id='a3d-css';s.textContent=CSS;document.head.appendChild(s)}
 const el=document.createElement('div');el.id='a3d';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',t('t'));
 el.innerHTML=`<header><h2 class="t"><small>PRUZHINA SPORT</small>${t('t')}</h2><button class="x" data-z="close" aria-label="${t('cl')}">×</button></header>
<div class="sg ly"><button class="on" data-z="ly" data-n="0">${t('s')}</button><button data-z="ly" data-n="1">${t('d')}</button></div>
<div class="v"><div class="ld"></div><button class="un" data-z="un" hidden></button><button class="rs" data-z="rs"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg>${t('rs')}</button></div>
<div class="s" hidden></div><p class="h">${t('h')}</p>
<div class="sg vw"><button class="on" data-z="vw" data-n="front">${t('fr')}</button><button data-z="vw" data-n="left">${t('sd')}</button><button data-z="vw" data-n="back">${t('bk')}</button></div>`;
 document.body.appendChild(el);const $=q=>el.querySelector(q),box=$('.v'),sh=$('.s'),ld=$('.ld');let E=null,sel='',gone=false;
 for(const n of['touchstart','touchmove','touchend'])el.addEventListener(n,e=>e.stopPropagation(),{passive:true});
 const pick=(g,b)=>el.querySelectorAll(g+' button').forEach(x=>x.classList.toggle('on',x===b));
 const wide=()=>matchMedia('(min-width:820px)').matches;
 const hid=()=>{const n=E?E.hidden().length:0;$('.un').hidden=!n;$('.un').textContent=t('un')+': '+n};
 const show=id=>{const d=data&&data[id],was=!sh.hidden;sel=d?id:'';sh.hidden=!d;$('.h').hidden=$('.vw').hidden=!!d&&!wide();if(!d){sh.innerHTML='';return}
  const nm=[d.n[li],...d.n.filter((_,i)=>i!==li)],ex=(k,a,c)=>{const l=a.map(i=>[i,exName(i)]).filter(x=>x[1]);return l.length?`<h4>${t(k)}</h4><div class="e ${c}">${l.map(x=>`<button data-a="exInfo" data-id="${esc(x[0])}">${esc(x[1])}</button>`).join('')}</div>`:''};
  sh.innerHTML=`<button class="x" data-z="un1" aria-label="${t('cl')}">×</button><h3>${esc(nm[0])}</h3><p class="al">${esc(nm[1])} · ${esc(nm[2])}</p><p>${esc(d.f[li])}</p><div class="ac"><button data-z="hd">${t('hd')}</button><button data-z="nr">${t('nr')}</button></div>${ex('a',d.a,'o')}${ex('b',d.b,'')}<h4>${t('m')}</h4><p>${esc(d.m[li])}</p><p class="cr">${t('md')}<br>3D: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, ${t('ad')}</p>`;sh.scrollTop=0;
  if(!was)setTimeout(()=>{if(!gone&&sel===id)E.focus(id)},60)};
 const start=async()=>{ld.hidden=false;ld.innerHTML=`<span>${t('ld')}…</span><i><b></b></i>`;
  if(!gl()){ld.innerHTML=`<span>${t('gl')}</span><button data-z="close">${t('cl')}</button>`;return}
  try{const buffer=await load(model,p=>{const b=ld.querySelector('i b');if(b)b.style.width=Math.round(p*100)+'%'});if(gone)return;
   E=await create(box,{buffer:buffer.slice(0),onPick:show});if(gone){E&&E.destroy();return}ld.hidden=true;api.engine=E}
  catch(e){if(gone)return;console.warn('3D',e);ld.innerHTML=`<span>${t('er')}</span><button data-z="rt">${t('rt')}</button>`}};
 el.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z,n=b.dataset.n;
  if(z==='close')return onClose();if(z==='rt')return start();if(!E)return;
  if(z==='ly'){pick('.ly',b);E.select('');show('');E.layer(+n)}else if(z==='vw'){pick('.vw',b);E.view(n)}
  else if(z==='un1'){E.select('');show('')}else if(z==='hd'){const k=sel;E.hide(k);show('');hid()}else if(z==='nr')E.focus(sel);
  else if(z==='un'){E.showAll();hid()}else if(z==='rs'){E.reset();show('');hid();pick('.ly',$('.ly button'));pick('.vw',$('.vw button'))}});
 const api={el,engine:null,pick(k){if(!E||!data||!data[k])return;E.select(k);show(k)},destroy(){if(gone)return;gone=true;if(E)E.destroy();el.remove()}};start();return api}
