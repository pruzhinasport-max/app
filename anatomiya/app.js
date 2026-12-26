/* © PRUZHINA SPORT — «Анатомия силовых упражнений». Общая 3D-модель и движения берутся из ../anatomy/, техника — из data.js */
import {EX,MUS} from './data.js?v=10';
const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st={get(k){try{return localStorage.getItem('pzan-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('pzan-'+k,v)}catch(e){}},del(k){try{localStorage.removeItem('pzan-'+k)}catch(e){}}};
const TG=window.Telegram&&Telegram.WebApp,inTg=!!(TG&&TG.initData),ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(inTg&&TG.platform==='ios');
const LG=['ru','uk','en'];let li=LG.indexOf(st.get('lang'));if(li<0)li=/^uk/.test((inTg&&TG.initDataUnsafe.user||{}).language_code||navigator.language||'')?1:0;
const T={full:['Анатомия силовых упражнений','Анатомія силових вправ','Strength exercise anatomy'],ttl:['Анатомия упражнений','Анатомія вправ','Exercise anatomy'],m:['3D-модель','3D-модель','3D model'],e:['Упражнения','Вправи','Exercises'],
 q:['Поиск упражнения','Пошук вправи','Search exercises'],all:['Все','Усі','All'],d3:['С 3D','З 3D','With 3D'],
 h1:['С 3D и видео','З 3D і відео','With 3D and video'],h2:['Остальные упражнения','Інші вправи','Other exercises'],n:['Упражнений','Вправ','Exercises'],no:['Ничего не нашлось. Попробуй другое слово или группу.','Нічого не знайшлося. Спробуй інше слово або групу.','Nothing found. Try another word or group.'],
 bk:['Все упражнения','Усі вправи','All exercises'],tech:['Техника','Техніка','Technique'],mw:['Мышцы на 3D-модели','М’язи на 3D-моделі','Muscles on the 3D model'],mh:['Нажми на мышцу, она подсветится на модели.','Натисни на м’яз, він підсвітиться на моделі.','Tap a muscle to highlight it on the model.'],
 pr:['Основные','Основні','Primary'],se:['Вспомогательные','Допоміжні','Secondary'],
 md:['Информация для тренировок, не заменяет консультацию врача.','Інформація для тренувань, не замінює консультацію лікаря.','For training information only, not a substitute for medical advice.'],
 er:['Не удалось загрузить. Проверь интернет и открой ещё раз.','Не вдалося завантажити. Перевір інтернет і відкрий ще раз.','Could not load. Check your connection and try again.'],
 th:['Сменить тему','Змінити тему','Switch theme'],ln:['Сменить язык','Змінити мову','Switch language'],ic:['Иконка на экран телефона','Іконка на екран телефону','Add to home screen'],
 ck:['Проверяю доступ…','Перевіряю доступ…','Checking access…'],
 g0:['Приложение открывается через бота Pruzhina Sport в Telegram, для подписчиков канала.','Застосунок відкривається через бота Pruzhina Sport у Telegram, для підписників каналу.','The app opens through the Pruzhina Sport bot in Telegram, for channel subscribers.'],
 g1:['Приложение доступно подписчикам канала Pruzhina Sport. Оформи доступ и открой снова.','Застосунок доступний підписникам каналу Pruzhina Sport. Оформи доступ і відкрий знову.','The app is for Pruzhina Sport channel subscribers. Get access and open it again.'],
 g2:['Не удалось проверить доступ. Проверь интернет и попробуй ещё раз.','Не вдалося перевірити доступ. Перевір інтернет і спробуй ще раз.','Could not check access. Check your connection and try again.'],
 op:['Открыть в Telegram','Відкрити в Telegram','Open in Telegram'],rt:['Проверить ещё раз','Перевірити ще раз','Try again'],sb:['Оформить доступ','Оформити доступ','Get access'],
 hi:['Чтобы добавить иконку: «Поделиться» внизу Safari, затем «На экран „Домой“».','Щоб додати іконку: «Поділитися» внизу Safari, потім «На екран „Додому“».','To add the icon: tap Share in Safari, then “Add to Home Screen”.'],
 ha:['Чтобы добавить иконку: меню браузера ⋮, затем «Добавить на главный экран».','Щоб додати іконку: меню браузера ⋮, потім «Додати на головний екран».','To add the icon: open the browser menu ⋮, then “Add to Home screen”.'],cl:['Закрыть','Закрити','Close']},t=k=>T[k][li];
const GR=[['Грудь','Груди','Chest'],['Спина','Спина','Back'],['Ноги','Ноги','Legs'],['Ягодицы','Сідниці','Glutes'],['Плечи','Плечі','Shoulders'],['Руки','Руки','Arms'],['Пресс','Прес','Abs']];
/* запасная связь «группа → мышца на модели», если для упражнения нет точной */
const FB={chest:'pec_major',delts:'delt_mid',triceps:'triceps',biceps:'biceps',forearms:'fore_flex',abs:'rectus',obliques:'obl_ext',lats:'lats',midback:'rhomboids',traps:'trap_up',lowerback:'erector',glutes:'glute_max',quads:'rec_fem',hamstrings:'bic_fem',calves:'gastroc'};
const by=Object.fromEntries(EX.map(x=>[x.id,x]));let M=null,tab='m',grp='all',ui=null,cur=null,tok=0,pend='';
/* ---------- доступ: личный пропуск выдаёт бот, подписку проверяет тот же сервис, что и для Pruzhina Sport ---------- */
const GATE='https://pruzhina-app.pruzhinasport.workers.dev',BOT='https://t.me/Pruzhinasportbot/app?startapp=anatomy',DAY=864e5;
const uk=new URLSearchParams(location.search).get('k');if(uk&&uk!==st.get('k')){st.set('k',uk);st.del('ok')}const K=uk||st.get('k')||'';
history.replaceState(null,'',uk&&!ios?location.pathname:location.href);
if(!ios){const l=document.createElement('link');l.rel='manifest';l.href='manifest.json';document.head.appendChild(l)}
function gate(k,btn){$('#gate').hidden=false;$('#gb').innerHTML=`<img src="icon-512.png" alt=""><h1>${t('full')}</h1><p>${t(k)}</p>${btn?`${k==='g0'?'':`<button class="go" data-a="retry">${t('rt')}</button>`}<a class="go${k==='g0'?'':' g'}" href="${BOT}">${t('op')}</a><a class="go g" href="https://t.me/tribute/app?startapp=s1dLK">${t('sb')} — Pruzhina Sport</a><a class="go g" href="https://t.me/tribute/app?startapp=s1efV">${t('sb')} — Premium</a>`:''}`}
let started=false;const enter=()=>{$('#gate').hidden=true;if(!started){started=true;start()}};
async function check(){
 if(!K)return gate('g0',1);const age=Date.now()-(+st.get('ok')||0);if(age<14*DAY)enter();else gate('ck');if(age<DAY)return;
 try{const r=await fetch(GATE,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k:K})}),j=await r.json();
  if(j&&j.ok){st.set('ok',Date.now());enter()}else if(j&&j.reason==='member'){st.del('ok');gate('g1',1)}else if(j&&j.reason==='auth'){st.del('ok');gate('g0',1)}else if(!started)gate('g2',1)}
 catch(e){if(!started)gate('g2',1)}}
/* ---------- экраны ---------- */
const name=x=>x.n[li],mu=k=>MUS[k][li];
function texts(){document.documentElement.lang=LG[li];$('#ttl').textContent=t('ttl');$('#n1 span').textContent=t('m');$('#n2 span').textContent=t('e');$('#q').placeholder=t('q');$('#q').setAttribute('aria-label',t('q'));$('#lng').textContent=['RU','UA','EN'][li];$('#lng').setAttribute('aria-label',t('ln'));$('#thm').setAttribute('aria-label',t('th'));$('#ico').setAttribute('aria-label',t('ic'))}
function list(){const q=$('#q').value.trim().toLowerCase();
 $('#ch').innerHTML=[['all',t('all')],['3d',t('d3')],...GR.map((g,i)=>[String(i),g[li]])].map(([k,n])=>`<button data-a="grp" data-id="${k}" class="${grp===k?'on':''}" aria-pressed="${grp===k}">${n}</button>`).join('');
 const r=EX.filter(x=>(grp==='all'||(grp==='3d'?x.x3:x.g===+grp))&&(!q||x.n.join(' ').toLowerCase().includes(q)));
 $('#ct').textContent=r.length?`${t('n')}: ${r.length}`:t('no');
 const card=x=>{const im=x.x3?`t/${x.x3}.webp`:x.ph?`../videos/${x.ph}.jpg`:'';return`<button class="it${im?'':' np'}" data-a="exInfo" data-id="${x.id}">${im?`<img src="${im}" alt="" loading="lazy" width="76" height="76">`:''}<span><b>${esc(name(x))}</b><small>${esc(x.p.map(mu).join(', '))}</small></span>${x.x3?'<em>3D</em>':''}</button>`};
 /* сначала упражнения с 3D и видео (есть x3), потом остальные: новое с x3 само встанет наверх */
 const A=r.filter(x=>x.x3),B=r.filter(x=>!x.x3),h=(k,a)=>a.length&&A.length&&B.length?`<h2 class="gh">${t(k)} <small>${a.length}</small></h2>`:'';
 $('#ls').innerHTML=h('h1',A)+A.map(card).join('')+h('h2',B)+B.map(card).join('')}
async function exercise(id){const x=by[id];if(!x)return;cur=id;const my=++tok;show();
 let a=x.a.slice(),b=x.b.filter(k=>!a.includes(k));if(!a.length)a=x.p.map(k=>FB[k]).filter(k=>!b.includes(k));if(!x.a.length&&!x.b.length)b=x.s.map(k=>FB[k]).filter(k=>!a.includes(k));
 const bt=(k,c)=>M&&M[k]?`<button class="${c}" data-a="mus" data-id="${k}">${esc(M[k].n[li])}</button>`:'';
 $('#eb').innerHTML=`<button class="bk" data-a="back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>${t('bk')}</button><h2>${esc(name(x))}</h2>
 ${x.v&&x.x3?`<div id="x3w"${x.bad?' class="dark"':''}><video class="vid" src="../videos/${x.v}.mp4" playsinline loop muted autoplay controls controlslist="nodownload" preload="metadata"${x.bad?' style="display:none"':''}></video></div>`:x.ph?`<img class="ph" src="../videos/${x.ph}.jpg" alt="${esc(name(x))}">`:''}
 <h3>${t('tech')}</h3><ol>${x.t[li].split('|').map(s=>`<li>${esc(s.trim())}</li>`).join('')}</ol>
 <h3>${t('mw')}</h3><p class="mt">${t('mh')}</p>${a.length?`<p class="mt">${t('pr')}</p><div class="ms">${a.map(k=>bt(k,'m')).join('')}</div>`:''}${b.length?`<p class="mt" style="margin-top:12px">${t('se')}</p><div class="ms">${b.map(k=>bt(k,'')).join('')}</div>`:''}
 <p class="cr">${t('md')}<br>© PRUZHINA SPORT</p>`;$('#ex').scrollTop=0;
 const w=$('#x3w');if(!w)return;let ok=false;try{ok=await(await import('../anatomy/ex.js?v=14')).mount(w,{id:x.x3,lang:LG[li],keep:!x.bad})}catch(e){}
 if(my!==tok||ok||!w.isConnected)return;const v=w.querySelector('video');if(x.bad)w.innerHTML=`<p class="mt" style="padding:16px">${t('er')}</p>`;else if(v)v.style.display=''}
async function model(){if(!ui){const m=await import('../anatomy/ui.js?v=6');if(ui)return;ui=m.open({lang:LG[li],exName:i=>by[i]?name(by[i]):''});ui.el.removeAttribute('role');ui.el.removeAttribute('aria-modal')}
 ui.el.style.display=tab==='m'&&!cur?'':'none';if(pend){const k=pend,u=ui;let n=0;const go=()=>{if(u!==ui||pend!==k)return;if(u.engine){pend='';u.pick(k)}else if(n++<600)setTimeout(go,100)};go()}}
function show(){const m=tab==='m'&&!cur;$('#li').hidden=m||!!cur;$('#ex').hidden=!cur;$('#n1').classList.toggle('on',tab==='m'&&!cur);$('#n2').classList.toggle('on',tab==='e'||!!cur);
 if(ui)ui.el.style.display=m?'':'none';if(m)model().catch(()=>{$('#li').hidden=false;$('#ct').textContent=t('er')});
 if(!cur){tok++;$('#eb').innerHTML=''}if(inTg)try{cur?TG.BackButton.show():TG.BackButton.hide()}catch(e){}}
/* «Назад» телефона закрывает упражнение, а не приложение */
const open=id=>{const r=!!cur;history[r?'replaceState':'pushState']({x:id},'');exercise(id)};
addEventListener('popstate',e=>{const id=e.state&&e.state.x;if(id)exercise(id);else{cur=null;show()}});
const leave=f=>{if(cur){addEventListener('popstate',()=>f(),{once:true});history.back()}else f()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 if(a==='exInfo')open(id);else if(a==='back')history.back();else if(a==='grp'){grp=id;list();$('#ch .on').scrollIntoView({inline:'center',block:'nearest'})}
 else if(a==='mus')leave(()=>{tab='m';pend=id;show()});else if(a==='retry')check();else if(a==='hx')b.parentNode.remove()});
$('#n1').onclick=()=>leave(()=>{tab='m';show()});$('#n2').onclick=()=>leave(()=>{tab='e';show()});$('#q').oninput=list;
const theme=v=>{document.documentElement.classList.toggle('lt',v==='lt');const c=v==='lt'?'#f3f3f5':'#070707';$('meta[name=theme-color]').content=c;if(inTg)try{TG.setHeaderColor(c);TG.setBackgroundColor(c)}catch(e){}};
theme(st.get('theme'));$('#thm').onclick=()=>{const v=document.documentElement.classList.contains('lt')?'dk':'lt';st.set('theme',v);theme(v)};
$('#lng').onclick=()=>{li=(li+1)%3;st.set('lang',LG[li]);texts();list();if(ui){ui.destroy();ui=null}cur?exercise(cur):show()};
$('#ico').onclick=()=>{const u=location.origin+location.pathname+'?k='+encodeURIComponent(K);try{TG.openLink(u,{try_instant_view:false})}catch(e){location.href=u}};
document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
async function start(){
 try{M=await(await fetch('../anatomy/muscles.json?v=1')).json()}catch(e){}
 list();show();$('#ico').hidden=!inTg;
 const app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 if(!inTg&&!app&&!st.get('hint')){st.set('hint',1);const d=document.createElement('div');d.id='hint';d.innerHTML=`${t(ios?'hi':'ha')}<button data-a="hx" aria-label="${t('cl')}">×</button>`;document.body.appendChild(d);setTimeout(()=>d.remove(),12000)}
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
if(inTg)try{TG.ready();TG.expand();TG.disableVerticalSwipes&&TG.disableVerticalSwipes();TG.BackButton.onClick(()=>history.back())}catch(e){}
texts();check();
