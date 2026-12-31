/* Baxt Karvon: mehmon menyusi, ofitsiant, oshxona va egasi paneli */
"use strict";
(function(){
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Math.round(n||0).toLocaleString("ru-RU").replace(/\u00a0/g," ");
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const TZ=5*3600;
const hm=t=>{const d=new Date((t+TZ)*1000);return String(d.getUTCHours()).padStart(2,"0")+":"+String(d.getUTCMinutes()).padStart(2,"0")};
const dstr=t=>{const d=new Date((t+TZ)*1000);return d.toISOString().slice(0,10)};
const UMO=["yanvar","fevral","mart","aprel","may","iyun","iyul","avgust","sentabr","oktabr","noyabr","dekabr"],UWD=["yakshanba","dushanba","seshanba","chorshanba","payshanba","juma","shanba"];
const udate=iso=>{const d=new Date(iso+"T00:00:00Z");return isNaN(d)?iso:d.getUTCDate()+"-"+UMO[d.getUTCMonth()]+", "+UWD[d.getUTCDay()];},sdate=iso=>String(iso).slice(8,10)+"."+String(iso).slice(5,7);
const today=()=>dstr(Math.floor(Date.now()/1000));
const mins=t=>Math.max(0,Math.floor((Date.now()/1000-t)/60));

/* ---------- server bilan aloqa ---------- */
let token=ls.get("bk_token",""), me=ls.get("bk_me",null);
async function api(action,data){
  let r;
  if(window.DEMO_API){r=await window.DEMO_API(action,data||{},token);}
  else{
    const res=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,data:data||{},token})});
    r=await res.json();
  }
  if(!r.ok){
    if(r.error==="AUTH"){token="";me=null;ls.set("bk_token","");ls.set("bk_me",null);route();throw new Error("auth");}
    throw new Error(r.error||"Xato");
  }
  return r.result;
}
let tt;function toast(m,err){let el=$(".toast");if(!el){el=document.createElement("div");el.className="toast";document.body.append(el);}
  try{const L=ls.get("bk_lang","uz");if(view==="mehmon"&&(L==="ru"||L==="en"))m=Tr.text(String(m),L);}catch(e){}
  el.textContent=m;el.classList.toggle("err",!!err);el.classList.remove("hide");clearTimeout(tt);tt=setTimeout(()=>el.classList.add("hide"),2800);}
async function act(action,data,okMsg){try{const r=await api(action,data);if(okMsg)toast(okMsg);return r;}catch(e){if(e.message!=="auth")toast(e.message,true);throw e;}}
/* ovoz va tebranish */
let actx;function beep(times){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();
  for(let i=0;i<(times||1);i++){const o=actx.createOscillator(),g=actx.createGain();o.type="sine";o.frequency.value=i%2?660:880;
   const t0=actx.currentTime+i*.22;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.35,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.2);
   o.connect(g).connect(actx.destination);o.start(t0);o.stop(t0+.21);}
  if(navigator.vibrate)navigator.vibrate(200);}catch(e){}}
document.addEventListener("pointerdown",()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume();}catch(e){}},{once:true});

/* ---------- belgilar ---------- */
const ICON={
 six:'<svg viewBox="0 0 40 40" fill="none" stroke="#c2502e" stroke-width="2.2" stroke-linecap="round"><path d="M4 36L36 4"/><rect x="12" y="17" width="7" height="7" rx="2" transform="rotate(-45 15.5 20.5)" fill="#f4d3c2"/><rect x="18" y="11" width="7" height="7" rx="2" transform="rotate(-45 21.5 14.5)" fill="#f4d3c2"/><rect x="6" y="23" width="7" height="7" rx="2" transform="rotate(-45 9.5 26.5)" fill="#f4d3c2"/></svg>',
 qozon:'<svg viewBox="0 0 40 40" fill="none" stroke="#c2502e" stroke-width="2.2" stroke-linecap="round"><path d="M6 18h28l-3 13a3 3 0 01-3 2H12a3 3 0 01-3-2z"/><path d="M4 18h32M14 12c0-3 3-3 3-6M21 12c0-3 3-3 3-6"/></svg>',
 salat:'<svg viewBox="0 0 40 40" fill="none" stroke="#2e8b57" stroke-width="2.2" stroke-linecap="round"><path d="M5 20h30a15 12 0 01-30 0z"/><path d="M12 20c0-5 4-8 8-8M20 20c0-6 6-9 10-7M16 15c-2-3-1-6 1-8"/></svg>',
 non:'<svg viewBox="0 0 40 40" fill="none" stroke="#b9782c" stroke-width="2.2"><circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="7"/><path d="M20 15v0M16 20h0M24 20h0M20 25h0" stroke-linecap="round" stroke-width="3"/></svg>',
 choynak:'<svg viewBox="0 0 40 40" fill="none" stroke="#2b1410" stroke-width="2.2" stroke-linecap="round"><path d="M9 16h20v8a10 10 0 01-20 0z"/><path d="M29 18c4 0 6 2 6 5s-3 5-6 5M15 16v-3h8v3M19 13v-3"/></svg>',
 tort:'<svg viewBox="0 0 40 40" fill="none" stroke="#c47a2c" stroke-width="2.2" stroke-linejoin="round"><path d="M7 33V20h26v13z"/><path d="M7 26c4 2 8-2 13 0s9 2 13 0M20 20v-6"/><path d="M20 8c2 2 2 4 0 6-2-2-2-4 0-6z"/></svg>'};
const LOGO='<svg class="logo" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="#e9a23b"/><circle cx="30" cy="30" r="23" fill="none" stroke="#2b1410" stroke-width="1.5"/><path d="M12 38c6-3 10-3 15 0s10 3 21 0" fill="none" stroke="#2b1410" stroke-width="1.6"/><text x="30" y="33" text-anchor="middle" font-family="Lora,Georgia,serif" font-weight="700" font-size="17" fill="#2b1410">BK</text><path d="M30 10l1.6 3.4 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="#2b1410"/></svg>';
const ST={pending:"Tasdiq kutmoqda",new:"Oshxonaga yuborildi",cooking:"Tayyorlanmoqda",ready:"Tayyor",served:"Keltirildi",canceled:"Bekor qilindi"};
const PAYN={naqd:"Naqd",karta:"Karta",click:"Click",payme:"Payme"};
const STN={mangal:"Mangal",oshxona:"Oshxona",bar:"Bar"};
const ROLEN={admin:"Egasi",waiter:"Ofitsiant",kitchen:"Oshpaz"};
/* rasm va ko'rinish */
const IMG=(u,w)=>!u?"":/^https:\/\/images\.unsplash\.com\//.test(u)?u.split("?")[0]+"?auto=format&fit=crop&w="+(w||600)+"&q=70":u;
const pic=(u,w,icon)=>(icon||"")+(u?'<img src="'+esc(IMG(u,w))+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">':"");
const Theme={cur(){const u=ls.get("bk_theme",""),d=(MENU&&MENU.settings&&MENU.settings.theme)||"auto",m=u||d;
  return m==="auto"?(matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m;},
 apply(){const t=this.cur();document.documentElement.dataset.theme=t;const mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.content=t==="dark"?"#120d0b":"#2b1410";
  const ac=MENU&&MENU.settings&&MENU.settings.accent;if(ac&&/^#[0-9a-f]{6}$/i.test(ac))document.documentElement.style.setProperty("--ac",ac);},
 toggle(){ls.set("bk_theme",this.cur()==="dark"?"light":"dark");this.apply();},icon(){return this.cur()==="dark"?"☀️":"🌙";}};
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>Theme.apply());}catch(e){}
function logoHTML(cls){const l=MENU&&MENU.settings&&MENU.settings.logo;return l?'<img class="'+(cls||"logo")+'" src="'+esc(IMG(l,160))+'" alt="" style="border-radius:12px;object-fit:cover;background:#fff">':LOGO;}

/* ---------- yo'naltirish ---------- */
let timer=null, view="";
function curView(){const h=location.hash.replace("#","").split("?")[0],p=location.pathname.replace(/\/+$/,"").split("/").pop();
  for(const v of ["ofitsiant","oshxona","admin"])if(h===v||p===v)return v;return "mehmon";}
function route(){clearInterval(timer);timer=null;view=curView();Theme.apply();if(view!=="mehmon")Cyr.sync();document.querySelectorAll(".sheet,.sheet-bg").forEach(e=>e.remove());
  if(window.DEMO_BAR)window.DEMO_BAR(view);
  if(view==="mehmon")return Guest.start();
  if(window.DEMO_AUTH){const a=window.DEMO_AUTH(view);if(a){token=a.token;me=a.staff;}}
  if(!token||!me)return pinScreen();
  const need={ofitsiant:["waiter","admin"],oshxona:["kitchen","admin"],admin:["admin"]}[view];
  if(!need.includes(me.role)){app.innerHTML=staffTop()+'<div class="wrap"><div class="empty">Bu bo\'lim '+esc(ROLEN[me.role])+' uchun emas. <br><br><button class="btn" id="lo2">Boshqa login bilan kirish</button></div></div>';
    $("#lo2").onclick=logout;bindTop();return;}
  if(view==="ofitsiant")return Waiter.start();if(view==="oshxona")return Kitchen.start();return Admin.start();}
window.addEventListener("hashchange",route);
async function logout(){if(window.DEMO_LOGOUT)window.DEMO_LOGOUT();try{await api("logout");}catch(e){}token="";me=null;ls.set("bk_token","");ls.set("bk_me",null);route();}
function staffTop(title){const T={ofitsiant:"Ofitsiant",oshxona:"Oshxona",admin:"Egasi paneli"}[view]||"";
  return '<div class="s-top">'+logoHTML()+'<div><b>'+esc(MENU&&MENU.settings?MENU.settings.name:"Baxt Karvon")+'</b><div style="font-size:12px;opacity:.75">'+esc(title||T)+'</div></div><div class="who">'+(me?esc(me.name)+'<br><small>'+esc(ROLEN[me.role])+'</small>':'')+'</div><select id="lng" class="tlang notr" aria-label="Til / Язык / Language">'+LANGS.map(([k,n])=>'<option value="'+k+'"'+(k===ls.get("bk_lang","uz")?' selected':'')+'>'+n+'</option>').join("")+'</select><button id="thm" class="tbtn" title="Kun / tun rejimi" aria-label="Kun yoki tun rejimi">'+Theme.icon()+'</button>'+(me?'<button id="lo">Chiqish</button>':'')+'</div>';}
function bindTop(){const b=$("#lo");if(b)b.onclick=logout;const lg=$("#lng");if(lg)lg.onchange=()=>{ls.set("bk_lang",lg.value);Cyr.off();route();};const t=$("#thm");if(t)t.onclick=()=>{Theme.toggle();t.textContent=Theme.icon();};}
function pinScreen(){const last=ls.get("bk_login","");
  app.innerHTML=staffTop("Kirish")+'<div class="wrap"><form class="pin login" id="lf" autocomplete="on"><h2>Ishchi kirishi</h2><p class="mut" style="margin:6px 0 14px">'+esc({ofitsiant:"Ofitsiant",oshxona:"Oshxona",admin:"Egasi"}[view])+' paneli. Login va parolni egasidan oling.</p>'+
   '<label class="f" for="lu">Login</label><input id="lu" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="'+esc(last)+'" placeholder="masalan: jasur" required>'+
   '<label class="f" for="lp">Parol</label><div class="pw"><input id="lp" name="password" type="password" autocomplete="current-password" required placeholder="••••"><button type="button" id="eye" aria-label="Parolni ko‘rsatish">👁</button></div>'+
   '<button class="btn w" id="lgo" style="margin-top:16px">Kirish</button>'+(window.DEMO_HINT?'<p class="mut" style="font-size:12.5px;margin-top:12px;text-align:center">'+esc(window.DEMO_HINT)+'</p>':'')+'</form></div>';
  (last?$("#lp"):$("#lu")).focus();
  $("#eye").onclick=()=>{const i=$("#lp");i.type=i.type==="password"?"text":"password";};
  $("#lf").onsubmit=async e=>{e.preventDefault();const b=$("#lgo");b.disabled=true;const login=$("#lu").value.trim().toLowerCase();
   try{const r=await api("login",{login,password:$("#lp").value});token=r.token;me=r.staff;ls.set("bk_token",token);ls.set("bk_me",me);ls.set("bk_login",login);route();}
   catch(err){toast(err.message,true);b.disabled=false;$("#lp").value="";$("#lp").focus();}};}

/* ---------- menyu ma'lumotlari ---------- */
let MENU=null;
async function loadMenu(){MENU=await api("menu");Theme.apply();return MENU;}
function isOpen(s){const n=new Date(Date.now()+TZ*1000),m=n.getUTCHours()*60+n.getUTCMinutes();
  const [a,b]=(s.open_from||"00:00").split(":").map(Number),[c,d]=(s.open_to||"23:59").split(":").map(Number),o=a*60+b,cl=c*60+d;return cl>o?(m>=o&&m<cl):(m>=o||m<cl);}
function sheet(html,onclose){const bg=document.createElement("div");bg.className="sheet-bg";const sh=document.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");
  sh.innerHTML='<div class="in">'+html+'</div>';document.body.append(bg,sh);const close=()=>{bg.remove();sh.remove();onclose&&onclose();};bg.onclick=close;
  sh.querySelectorAll("[data-close]").forEach(b=>b.onclick=close);return {el:sh,close,set(h){const st=sh.scrollTop;sh.innerHTML='<div class="in">'+h+'</div>';sh.scrollTop=st;sh.querySelectorAll("[data-close]").forEach(b=>b.onclick=close);}};}
function pname(p,L){return (L==="ru"&&p.ru)?p.ru:(L==="en"&&p.en)?p.en:p.uz;}
function pdesc(p,L){return (L==="ru"&&p.dru)?p.dru:(L==="en"&&p.den)?p.den:p.duz;}
/* ---------- lotin → kirill (o'zbekcha) ---------- */
const Cyr=(function(){const M={a:"а",b:"б",d:"д",f:"ф",g:"г",h:"ҳ",i:"и",j:"ж",k:"к",l:"л",m:"м",n:"н",o:"о",p:"п",q:"қ",r:"р",s:"с",t:"т",u:"у",v:"в",x:"х",y:"й",z:"з",c:"к",w:"в"};
 const AP="‘’ʻʼ'`";const isAp=c=>AP.includes(c),isL=c=>/[A-Za-z]/.test(c),V="aeiouAEIOU";
 const EX={ofitsiant:"официант",ofitsiantni:"официантни",ofitsiantga:"официантга",ofitsiantlar:"официантлар",ofitsiantlarga:"официантларга",ofitsiantlari:"официантлари",ofitsiantning:"официантнинг"};
 function word(w){const lw=w.toLowerCase();if(EX[lw]){const r=EX[lw];return w[0]!==w[0].toLowerCase()?r[0].toUpperCase()+r.slice(1):r;}let o="";for(let i=0;i<w.length;i++){const c=w[i],lc=c.toLowerCase(),n=w[i+1]||"",up=c!==lc,U=x=>up?x.toUpperCase():x;
   if((lc==="o"||lc==="g")&&n&&isAp(n)){o+=U(lc==="o"?"ў":"ғ");i++;continue;}
   if(lc==="s"&&n.toLowerCase()==="h"){o+=U("ш");i++;continue;}
   if(lc==="c"&&n.toLowerCase()==="h"){o+=U("ч");i++;continue;}
   if(lc==="y"&&n&&"oaue".includes(n.toLowerCase())&&!(n.toLowerCase()==="o"&&isAp(w[i+2]||""))){o+=U({o:"ё",a:"я",u:"ю",e:"е"}[n.toLowerCase()]);i++;continue;}
   if(lc==="e"){const p=w[i-1];o+=U(!p||!isL(p)?"э":"е");continue;}
   if(isAp(c)){const p=w[i-1];o+=(p&&isL(p)&&n&&isL(n))?"ъ":c;continue;}
   o+=M[lc]?U(M[lc]):c;}return o;}
 const skip=t=>/^[^A-Za-z]*[A-Z]{2,4}[^A-Za-z]*$/.test(t)||/[@\/]|^www|\.(uz|com|ru)|wi.?fi|^[A-Z]{2,}\d|\d[a-z]/i.test(t);
 function text(s){return s.replace(/\S+/g,t=>skip(t)?t:t.replace(/[A-Za-z][A-Za-z‘’ʻʼ'`]*/g,word));}
 let obs=null,fn=text;const BAD=/^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE)$/,done=new WeakMap();
 function walk(root){if(!root)return;if(root.nodeType===3){const p=root.parentNode;if(p&&!BAD.test(p.nodeName)&&!(p.closest&&p.closest(".notr"))&&/[A-Za-z]/.test(root.data)&&done.get(root)!==root.data){const t=fn(root.data);if(t!==root.data)root.data=t;done.set(root,root.data);}return;}
  if(root.nodeType!==1||(root.classList&&root.classList.contains("notr")))return;
  if(root.placeholder&&/[A-Za-z]/.test(root.placeholder)&&done.get(root)!==root.placeholder){root.placeholder=fn(root.placeholder);done.set(root,root.placeholder);}
  if(BAD.test(root.nodeName))return;
  for(const ch of root.childNodes)walk(ch);
  root.querySelectorAll&&root.querySelectorAll("[placeholder]").forEach(e=>{if(!e.closest(".notr")&&/[A-Za-z]/.test(e.placeholder)&&done.get(e)!==e.placeholder){e.placeholder=fn(e.placeholder);done.set(e,e.placeholder);}});}
 return{text,tx(s){return obs?fn(s):s;},on(f){f=f||text;if(obs&&f===fn)return;this.off();fn=f;walk(document.body);obs=new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")walk(m.target);else m.addedNodes.forEach(walk);}});
   obs.observe(document.body,{subtree:true,childList:true,characterData:true});},
  off(){if(obs){obs.disconnect();obs=null;}},
  sync(){const L=ls.get("bk_lang","uz"),staff=view&&view!=="mehmon";if(L==="uzc")this.on(text);else if(staff&&(L==="ru"||L==="en"))this.on(TRF[L]);else this.off();}};})();
/* ---------- ishchilar paneli uchun ruscha / inglizcha tarjima (lug'at tr.js faylida) ---------- */
const Tr=(function(){const N=s=>s.replace(/[‘’ʻʼ`]/g,"'"),rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");let RE=null,pmM=null,pmK=null,pmFor=null;
 function prod(){if(pmFor===MENU&&pmM)return pmM;pmFor=MENU;pmM={};if(MENU){MENU.products.forEach(p=>{pmM[N(p.uz)]=[p.ru||p.uz,p.en||p.uz];});MENU.cats.forEach(c=>{pmM[N(c.uz)]=[c.ru||c.uz,c.en||c.uz];});}
  pmK=Object.keys(pmM).filter(k=>k.length>2).sort((a,b)=>b.length-a.length);return pmM;}
 function text(s,L){const i=L==="en"?1:0,D=window.TR||{},m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),t=N(m[2]);if(!t||!/[A-Za-z]/.test(t))return s;
  if(D[t])return m[1]+D[t][i]+m[3];const pm=prod();if(pm[t])return m[1]+pm[t][i]+m[3];
  const c=t.match(/^([^\p{L}]*)([\s\S]*?)([^\p{L}]*)$/u);if(c&&c[2]&&D[c[2]])return m[1]+c[1]+D[c[2]][i]+c[3]+m[3];
  if(!RE){const ks=Object.keys(D).filter(k=>k.length>=2).sort((a,b)=>b.length-a.length);RE=new RegExp("(?<![\\p{L}'])("+ks.map(rx).join("|")+")(?![\\p{L}'])","gu");}
  let x=t;const ph=[];pmK.forEach(k=>{if(x.includes(k)){x=x.replace(new RegExp("(?<![\\p{L}'])"+rx(k)+"(?![\\p{L}'])","gu"),()=>{ph.push(pm[k][i]);return "\u0001"+(ph.length-1)+"\u0002";});}});
  x=x.replace(RE,k=>D[k]?D[k][i]:k).replace(/\u0001(\d+)\u0002/g,(_,n)=>ph[+n]).replace(/ {2,}/g," ").replace(/ ([.,:)])/g,"$1");
  return m[1]+x+m[3];}
 return{text};})();
const TRF={ru:s=>Tr.text(s,"ru"),en:s=>Tr.text(s,"en")};
(function(){const oc=window.confirm.bind(window),oa=window.alert.bind(window);window.confirm=m=>oc(Cyr.tx(String(m)));window.alert=m=>oa(Cyr.tx(String(m)));})();

/* ================= MEHMON ================= */
const GT={
 uz:{menu:"Menyu",hours:"Ish vaqti",addr:"Manzil",open:"ochiq",closed:"yopiq",search:"Taom qidirish...",none:"Hech narsa topilmadi",na:"Tugagan",
  tags:{hot:"Achchiq",new:"Yangi",veg:"Vegetarian",top:"Ko‘p so‘raladi"},sum:"so‘m",table:"Stol",cart:"Savat",items:"ta",send:"Buyurtma berish",
  comment:"Izoh (masalan: piyozsiz, achchiq qilmang)",sent:"Buyurtmangiz ofitsiantga yuborildi. Tez orada tasdiqlanadi.",clear:"Tozalash",back:"Menyuga qaytish",
  bill:"Mening chekim",billTitle:"Sizning chekingiz",sub:"Taomlar",serv:"Xizmat haqi",disc:"Chegirma",total:"Jami",waiter:"Ofitsiantni chaqirish",askBill:"Hisobni so‘rash",
  called:"Ofitsiant chaqirildi, hozir keladi.",billAsked:"Hisob so‘raldi. Ofitsiant chekni olib keladi.",howPay:"Qanday to‘laysiz?",
  noTable:"Buyurtma berish uchun stoldagi QR kodni skanerlang.",pendNote:"Kutilayotgan taomlar ofitsiant tasdiqlagach hisobga qo‘shiladi.",
  st:{pending:"Tasdiq kutmoqda",new:"Qabul qilindi",cooking:"Tayyorlanmoqda",ready:"Tayyor",served:"Keltirildi",canceled:"Bekor qilindi"},
  unit:{six:"six",porsiya:"porsiya",dona:"dona",choynak:"choynak",kg:"kg"},made:"Menyuni yasagan:",phone:"Telefon",empty:"Hali hech narsa buyurtma qilinmagan."},
 ru:{menu:"Меню",hours:"Часы работы",addr:"Адрес",open:"открыто",closed:"закрыто",search:"Поиск блюда...",none:"Ничего не найдено",na:"Нет в наличии",
  tags:{hot:"Острое",new:"Новинка",veg:"Вегетарианское",top:"Хит"},sum:"сум",table:"Стол",cart:"Корзина",items:"шт",send:"Заказать",
  comment:"Комментарий (например: без лука, не остро)",sent:"Заказ отправлен официанту. Скоро подтвердят.",clear:"Очистить",back:"Назад к меню",
  bill:"Мой счёт",billTitle:"Ваш счёт",sub:"Блюда",serv:"Обслуживание",disc:"Скидка",total:"Итого",waiter:"Позвать официанта",askBill:"Попросить счёт",
  called:"Официант вызван, сейчас подойдёт.",billAsked:"Счёт запрошен. Официант принесёт чек.",howPay:"Как будете платить?",
  noTable:"Чтобы заказать, отсканируйте QR-код на столе.",pendNote:"Ожидающие блюда войдут в счёт после подтверждения официантом.",
  st:{pending:"Ждёт подтверждения",new:"Принято",cooking:"Готовится",ready:"Готово",served:"Подано",canceled:"Отменено"},
  unit:{six:"шампур",porsiya:"порция",dona:"шт",choynak:"чайник",kg:"кг"},made:"Меню сделал:",phone:"Телефон",empty:"Пока ничего не заказано."},
 en:{menu:"Menu",hours:"Opening hours",addr:"Address",open:"open",closed:"closed",search:"Search dishes...",none:"Nothing found",na:"Sold out",
  tags:{hot:"Spicy",new:"New",veg:"Vegetarian",top:"Popular"},sum:"UZS",table:"Table",cart:"Cart",items:"items",send:"Place order",
  comment:"Note (e.g. no onions, not spicy)",sent:"Your order was sent to the waiter. It will be confirmed shortly.",clear:"Clear",back:"Back to menu",
  bill:"My bill",billTitle:"Your bill",sub:"Dishes",serv:"Service",disc:"Discount",total:"Total",waiter:"Call waiter",askBill:"Ask for the bill",
  called:"The waiter is on the way.",billAsked:"Bill requested. The waiter will bring it.",howPay:"How will you pay?",
  noTable:"Scan the QR code on your table to order.",pendNote:"Pending dishes are added to the bill after the waiter confirms them.",
  st:{pending:"Waiting for confirmation",new:"Accepted",cooking:"Cooking",ready:"Ready",served:"Served",canceled:"Canceled"},
  unit:{six:"skewer",porsiya:"portion",dona:"pc",choynak:"teapot",kg:"kg"},made:"Menu by:",phone:"Phone",empty:"Nothing ordered yet."}};
GT.uzc=GT.uz; /* kirill: o'zbekcha matn sahifada avtomatik kirillga o'giriladi */
Object.assign(GT.uz,{book:"Stol band qilish",bonus:"Bonuslarim",rate:"Baholash",bkName:"Ismingiz",bkPhone:"Telefon raqamingiz",bkDay:"Sana",bkTime:"Vaqt",bkGuests:"Necha kishi",bkNote:"Izoh (masalan: tug‘ilgan kun, alohida xona)",bkSend:"Band qilish",bkOk:"Rahmat! Broningiz qabul qilindi. Tez orada siz bilan bog‘lanamiz.",
 ptTitle:"Bonus ballarim",ptText:"Har to‘lovdan {p}% ball yig‘iladi, 1 ball = 1 so‘m. To‘lov paytida ofitsiantga telefon raqamingizni ayting, ball bilan to‘lash ham mumkin.",ptCheck:"Ballarni ko‘rish",ptRes:"Sizda {n} ball bor",ptVis:"{v} marta kelgansiz",ptNone:"Bu raqamda hali ball yo‘q. Keyingi to‘lovda ofitsiantga raqamingizni ayting.",
 rvTitle:"Bizni baholang",rvFood:"Ovqat",rvServ:"Xizmat",rvText:"Fikringiz (ixtiyoriy)",rvSend:"Yuborish",rvOk:"Rahmat! Fikringiz restoran egasiga yetkazildi."});
Object.assign(GT.ru,{book:"Забронировать стол",bonus:"Мои бонусы",rate:"Оценить",bkName:"Ваше имя",bkPhone:"Ваш телефон",bkDay:"Дата",bkTime:"Время",bkGuests:"Сколько гостей",bkNote:"Комментарий (например: день рождения, отдельный зал)",bkSend:"Забронировать",bkOk:"Спасибо! Бронь принята. Мы скоро с вами свяжемся.",
 ptTitle:"Мои бонусы",ptText:"С каждой оплаты начисляется {p}% баллами, 1 балл = 1 сум. При оплате назовите официанту свой номер, баллами тоже можно платить.",ptCheck:"Посмотреть баллы",ptRes:"У вас {n} баллов",ptVis:"Вы были у нас {v} раз",ptNone:"На этом номере пока нет баллов. При следующей оплате назовите номер официанту.",
 rvTitle:"Оцените нас",rvFood:"Еда",rvServ:"Обслуживание",rvText:"Ваш отзыв (необязательно)",rvSend:"Отправить",rvOk:"Спасибо! Ваш отзыв передан владельцу."});
Object.assign(GT.en,{book:"Book a table",bonus:"My bonus",rate:"Rate us",bkName:"Your name",bkPhone:"Your phone",bkDay:"Date",bkTime:"Time",bkGuests:"Guests",bkNote:"Note (e.g. birthday, private room)",bkSend:"Book",bkOk:"Thank you! Your booking is received. We will contact you soon.",
 ptTitle:"My bonus points",ptText:"Every payment gives {p}% back as points, 1 point = 1 UZS. Tell the waiter your phone number when paying; you can also pay with points.",ptCheck:"Show points",ptRes:"You have {n} points",ptVis:"Visits: {v}",ptNone:"No points on this number yet. Tell the waiter your number at your next payment.",
 rvTitle:"Rate us",rvFood:"Food",rvServ:"Service",rvText:"Your feedback (optional)",rvSend:"Send",rvOk:"Thank you! Your feedback was sent to the owner."});
Object.assign(GT.uz,{scan:"Stol QR kodini skanerlash",scanHint:"Kamerani stoldagi QR kodga qarating",fromPhoto:"QR kod rasmini tanlash",camWait:"Kamera ochilmoqda...",camDenied:"Kameraga ruxsat berilmadi. Brauzer sozlamalarida kamerani yoqing yoki QR kodni rasmga olib, shu rasmni tanlang.",camNo:"Kamera ochilmadi. QR kodni telefon kamerasida rasmga olib, shu rasmni tanlang.",badQR:"Bu stol QR kodi emas. Stolingizdagi QR kodni skanerlang.",noQR:"Rasmda QR kod topilmadi. Yaqinroqdan, aniq qilib rasmga oling.",scanOk:"{n}-stol ochildi. Endi buyurtma berishingiz mumkin.",scanErr:"Internet bilan aloqa yo‘q. Qaytadan urinib ko‘ring."});
Object.assign(GT.uz,{viewOnly:"Menyu va narxlar bilan tanishishingiz mumkin. Buyurtma berish va ofitsiantni chaqirish uchun stoldagi QR kodni skanerlang.",lockP:"Buyurtma berish, ofitsiantni chaqirish va hisob so‘rash uchun stolingizdagi QR kodni telefon kamerasi bilan skanerlang.",okGot:"Tushunarli"});
Object.assign(GT.ru,{scan:"Сканировать QR-код стола",scanHint:"Наведите камеру на QR-код на столе",fromPhoto:"Выбрать фото QR-кода",camWait:"Камера открывается...",camDenied:"Нет доступа к камере. Разрешите камеру в настройках браузера или сфотографируйте QR-код и выберите это фото.",camNo:"Камера не открылась. Сфотографируйте QR-код камерой телефона и выберите это фото.",badQR:"Это не QR-код стола. Отсканируйте QR-код на вашем столе.",noQR:"На фото не найден QR-код. Сфотографируйте ближе и чётче.",scanOk:"Стол {n} открыт. Теперь можно заказывать.",scanErr:"Нет связи с интернетом. Попробуйте ещё раз."});
Object.assign(GT.ru,{viewOnly:"Вы можете посмотреть меню и цены. Чтобы заказать или позвать официанта, отсканируйте QR-код на столе.",lockP:"Чтобы сделать заказ, позвать официанта или попросить счёт, отсканируйте камерой телефона QR-код на вашем столе.",okGot:"Понятно"});
Object.assign(GT.en,{scan:"Scan the table QR code",scanHint:"Point the camera at the QR code on the table",fromPhoto:"Pick a photo of the QR code",camWait:"Opening the camera...",camDenied:"Camera access was not allowed. Turn on the camera in your browser settings, or take a photo of the QR code and pick that photo.",camNo:"The camera did not open. Take a photo of the QR code with your phone camera and pick that photo.",badQR:"This is not a table QR code. Scan the QR code on your table.",noQR:"No QR code found in the photo. Take it closer and sharper.",scanOk:"Table {n} is open. You can order now.",scanErr:"No internet connection. Please try again."});
Object.assign(GT.en,{viewOnly:"You can browse the menu and prices. To order or call the waiter, scan the QR code on your table.",lockP:"To order, call the waiter or ask for the bill, scan the QR code on your table with your phone camera.",okGot:"Got it"});
Object.assign(GT.uz,{steps:["Taomni tanlang","Savatni oching","Buyurtma bering"],qrT:"Stoldagi QR kodni skanerlang",qrP:"Menyu va buyurtma faqat stolingizdagi QR kod orqali ochiladi. Telefon kamerasini QR kodga qarating.",
 add:"Savatga qo‘shish",added:"Savatga qo‘shildi",total2:"Jami",order:"Buyurtma",yourTable:"Sizning stolingiz"});
Object.assign(GT.ru,{steps:["Выберите блюдо","Откройте корзину","Оформите заказ"],qrT:"Отсканируйте QR-код на столе",qrP:"Меню и заказ открываются только через QR-код на вашем столе. Наведите камеру телефона на QR-код.",
 add:"В корзину",added:"Добавлено в корзину",total2:"Итого",order:"Заказ",yourTable:"Ваш стол"});
Object.assign(GT.en,{steps:["Pick a dish","Open the cart","Place the order"],qrT:"Scan the QR code on your table",qrP:"The menu and ordering open only through the QR code on your table. Point your phone camera at the QR code.",
 add:"Add to cart",added:"Added to cart",total2:"Total",order:"Order",yourTable:"Your table"});
const LANGS=[["uz","O‘zb"],["uzc","Ўзб"],["ru","Рус"],["en","Eng"]];
const Guest={L:(GT[ls.get("bk_lang","uz")]?ls.get("bk_lang","uz"):"uz"),cart:{},comment:"",state:null,stol:"",code:"",
 async start(){
  const qp=new URLSearchParams(location.search),hp=new URLSearchParams(location.hash.split("?")[1]||"");
  this.code=String(qp.get("t")||hp.get("t")||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,20);
  try{this.cart=JSON.parse(sessionStorage.getItem("bk_cart_"+this.code)||"{}")||{};}catch(e){this.cart={};}
  app.innerHTML='<div class="empty" style="padding-top:80px">…</div>';Cyr.sync();
  try{await loadMenu();}catch(e){app.innerHTML='<div class="empty">Menyu yuklanmadi. Internetni tekshirib, sahifani yangilang.</div>';return;}
  this.stol="";if(this.code){try{this.stol=(await api("guest_table",{code:this.code})).table;}catch(e){this.stol="";}}
  this.render();if(this.stol){this.poll();timer=setInterval(()=>this.poll(),8000);}
 },
 bookSheet(){const T=GT[this.L],t0=today(),last=ls.get("bk_guest",{});const s=sheet('<div class="row"><h2 class="sp">📅 '+T.book+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">'+T.bkName+'</label><input id="bn" value="'+esc(last.n||"")+'" autocomplete="name">'+
   '<label class="f">'+T.bkPhone+'</label><div class="telw"><span>+998</span><input id="bp" type="tel" inputmode="tel" placeholder="90 123 45 67" value="'+esc(last.p||"")+'" autocomplete="tel"></div>'+
   '<div class="row"><div class="sp"><label class="f">'+T.bkDay+'</label><input id="bd" type="date" min="'+t0+'" value="'+t0+'"></div><div class="sp"><label class="f">'+T.bkTime+'</label><input id="bt" type="time" value="19:00" step="900"></div></div>'+
   '<label class="f">'+T.bkGuests+'</label><div class="qty gx-q bkq"><button data-g="-1">−</button><span id="bg">2</span><button class="p" data-g="1">+</button></div>'+
   '<label class="f">'+T.bkNote+'</label><input id="bo" maxlength="200">'+
   '<button class="btn ac w" id="bsend" style="margin-top:16px">'+T.bkSend+'</button>');
  let g=2;s.el.addEventListener("click",async e=>{const b=e.target.closest("[data-g]");if(b){g=Math.max(1,Math.min(60,g+ +b.dataset.g));s.el.querySelector("#bg").textContent=g;return;}
   if(e.target.id==="bsend"){const v=k=>s.el.querySelector(k).value.trim(),d={name:v("#bn"),phone:v("#bp"),day:v("#bd"),time:v("#bt"),guests:g,note:v("#bo")};
    e.target.disabled=true;try{await act("guest_book",d);ls.set("bk_guest",{n:d.name,p:d.phone});s.set('<div class="qinfo"><div style="font-size:54px">✅</div><h2>'+T.book+'</h2><p>'+T.bkOk+'</p><p style="margin-top:8px"><b>'+esc(d.day)+' · '+esc(d.time)+' · '+g+' 👤</b></p><button class="btn ac w" data-close style="margin-top:16px">'+T.okGot+'</button></div>');}catch(err){e.target.disabled=false;}}});},
 pointsSheet(){const T=GT[this.L],pct=+(MENU.settings.bonus_pct||0),last=ls.get("bk_guest",{});const s=sheet('<div class="row"><h2 class="sp">🎁 '+T.ptTitle+'</h2><button class="x" data-close>×</button></div><p class="mut" style="margin:6px 0 4px">'+T.ptText.replace("{p}",pct)+'</p>'+
   '<label class="f">'+T.bkPhone+'</label><div class="telw"><span>+998</span><input id="pp" type="tel" inputmode="tel" placeholder="90 123 45 67" value="'+esc(last.p||"")+'"></div><button class="btn ac w" id="pchk" style="margin-top:12px">'+T.ptCheck+'</button><div id="pres"></div>');
  s.el.addEventListener("click",async e=>{if(e.target.id!=="pchk")return;const ph=s.el.querySelector("#pp").value.trim();e.target.disabled=true;
   try{const r=await api("guest_points",{phone:ph});ls.set("bk_guest",Object.assign(ls.get("bk_guest",{}),{p:ph}));s.el.querySelector("#pres").innerHTML=r.found?'<div class="ptbig"><b>'+fmt(r.points)+'</b><span>'+T.ptRes.replace("{n}",fmt(r.points))+'</span><small>'+T.ptVis.replace("{v}",r.visits)+'</small></div>':'<p class="gx-note" style="margin-top:12px">'+T.ptNone+'</p>';}catch(err){toast(err.message,true);}e.target.disabled=false;});},
 reviewSheet(){const T=GT[this.L];const v={food:0,service:0};const stars=k=>'<div class="stars" data-k="'+k+'">'+[1,2,3,4,5].map(i=>'<button data-v="'+i+'" aria-label="'+i+'">★</button>').join("")+'</div>';
  const s=sheet('<div class="row"><h2 class="sp">⭐ '+T.rvTitle+'</h2><button class="x" data-close>×</button></div><label class="f">'+T.rvFood+'</label>'+stars("food")+'<label class="f">'+T.rvServ+'</label>'+stars("service")+
   '<label class="f">'+T.rvText+'</label><textarea id="rt" rows="3" maxlength="500"></textarea><button class="btn ac w" id="rsend" style="margin-top:14px">'+T.rvSend+'</button>');
  s.el.addEventListener("click",async e=>{const b=e.target.closest(".stars button");if(b){const k=b.parentNode.dataset.k;v[k]=+b.dataset.v;b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",+x.dataset.v<=v[k]));return;}
   if(e.target.id==="rsend"){e.target.disabled=true;try{await act("guest_review",{code:this.code,food:v.food,service:v.service,text:s.el.querySelector("#rt").value});s.set('<div class="qinfo"><div style="font-size:54px">🙏</div><h2>'+T.rvTitle+'</h2><p>'+T.rvOk+'</p><button class="btn ac w" data-close style="margin-top:16px">'+T.okGot+'</button></div>');}catch(err){e.target.disabled=false;}}});},
 qrInfo(){const T=GT[this.L];sheet('<div class="row"><span class="sp"></span><button class="x" data-close>×</button></div><div class="qinfo"><svg viewBox="0 0 64 64" width="78" height="78" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><rect x="6" y="6" width="18" height="18" rx="3"/><rect x="40" y="6" width="18" height="18" rx="3"/><rect x="6" y="40" width="18" height="18" rx="3"/><path d="M40 40h6v6M58 40v18H46M40 52v6M12 12h6v6h-6zM46 12h6v6h-6zM12 46h6v6h-6z"/></svg><h2>'+T.qrT+'</h2><p>'+T.lockP+'</p><button class="btn ac w" id="qscan" style="margin-top:16px">📷 '+T.scan+'</button><button class="btn light w" data-close style="margin-top:8px">'+T.okGot+'</button></div>');
  const b=document.getElementById("qscan");if(b)b.onclick=()=>{b.closest(".sheet").previousSibling.click();this.scanQR();};},
 /* stol QR kodini saytning o'zida skanerlash: kamera yoki rasm */
 scanQR(){const T=GT[this.L];let stream=null,stop=false,busy=false,lastBad=0,det=null;
  const s=sheet('<div class="row"><h2 class="sp">📷 '+T.scan+'</h2><button class="x" data-close>×</button></div><div class="scanbox"><video id="sv" playsinline muted></video><i class="scanfr"></i><p id="sst">'+T.camWait+'</p></div>'+
   '<label class="btn light w scanph" style="margin-top:12px">🖼 '+T.fromPhoto+'<input type="file" id="sfile" accept="image/*" capture="environment" hidden></label>',()=>{stop=true;if(stream)stream.getTracks().forEach(t=>t.stop());});
  const st=(m,bad)=>{const e=s.el.querySelector("#sst");if(e){e.textContent=m;e.classList.toggle("bad",!!bad);}},cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});
  const lib=()=>window.jsQR?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="jsqr.js";sc.onload=ok;sc.onerror=no;document.head.appendChild(sc);});
  const decode=async src=>{const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;if(!w||!h)return null;
   if(det){try{const r=await det.detect(src);if(r&&r[0])return r[0].rawValue;}catch(e){det=null;}}
   const k=Math.min(1,800/Math.max(w,h));cv.width=Math.round(w*k);cv.height=Math.round(h*k);cx.drawImage(src,0,0,cv.width,cv.height);
   await lib();const d=cx.getImageData(0,0,cv.width,cv.height),r=window.jsQR(d.data,cv.width,cv.height,{inversionAttempts:"attemptBoth"});return r?r.data:null;};
  const codeOf=txt=>{txt=String(txt||"").trim();let c="";try{const u=new URL(txt,location.href);c=u.searchParams.get("t")||new URLSearchParams(u.hash.split("?")[1]||"").get("t")||"";}catch(e){}
   if(!c&&/^[A-Za-z0-9_-]{6,20}$/.test(txt))c=txt;return c.replace(/[^A-Za-z0-9_-]/g,"").slice(0,20);};
  const found=async txt=>{const c=codeOf(txt);if(!c){if(Date.now()-lastBad>2500){lastBad=Date.now();st(T.badQR,true);}return false;}
   busy=true;try{const tb=(await api("guest_table",{code:c})).table;stop=true;s.close();this.useTable(c,tb);return true;}
   catch(e){st(/network|fetch|Failed/i.test(e.message||"")?T.scanErr:T.badQR,true);busy=false;return false;}};
  if("BarcodeDetector" in window){try{det=new BarcodeDetector({formats:["qr_code"]});}catch(e){det=null;}}
  s.el.querySelector("#sfile").onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;st("…");
   const url=URL.createObjectURL(f),img=new Image();img.onload=async()=>{let t=null;try{t=await decode(img);}catch(er){}URL.revokeObjectURL(url);if(!t)return st(T.noQR,true);await found(t);};img.onerror=()=>{URL.revokeObjectURL(url);st(T.noQR,true);};img.src=url;};
  const loop=async()=>{if(stop)return;const v=s.el.querySelector("#sv");if(!busy&&v&&v.readyState>=2){try{const t=await decode(v);if(t&&await found(t))return;}catch(e){}}setTimeout(loop,220);};
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)||!window.isSecureContext){st(T.camNo,true);s.el.classList.add("nocam");return;}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false}).then(m=>{if(stop){m.getTracks().forEach(t=>t.stop());return;}stream=m;const v=s.el.querySelector("#sv");v.srcObject=m;v.play().catch(()=>{});st(T.scanHint);if(!det)lib().catch(()=>{});loop();})
   .catch(e=>{st(e&&(e.name==="NotAllowedError"||e.name==="SecurityError")?T.camDenied:T.camNo,true);s.el.classList.add("nocam");});},
 useTable(code,tb){const T=GT[this.L];this.code=code;this.stol=tb;try{this.cart=JSON.parse(sessionStorage.getItem("bk_cart_"+code)||"{}")||{};}catch(e){this.cart={};}
  try{const u=new URL(location.href);u.searchParams.set("t",code);history.replaceState(null,"",u.pathname+u.search+u.hash);}catch(e){}
  this.render();clearInterval(timer);this.poll();timer=setInterval(()=>this.poll(),8000);toast(T.scanOk.replace("{n}",tb));window.scrollTo({top:0,behavior:"smooth"});},
 save(){try{sessionStorage.setItem("bk_cart_"+this.code,JSON.stringify(this.cart));}catch(e){}},
 async poll(){try{this.state=await api("guest_state",{code:this.code});this.renderBill();if(this.bs)this.bs.set(this.billHTML());}catch(e){}},
 render(){const T=GT[this.L],s=MENU.settings,op=isOpen(s);document.documentElement.lang=this.L==="uzc"?"uz-Cyrl":this.L;Theme.apply();Cyr.sync();
  const cover=IMG(s.cover,1400),tel=String(s.phone||"").replace(/[^\d+]/g,"");
  app.innerHTML='<header class="gx-hero'+(this.stol?' ht':'')+'"'+(cover?' style="background-image:url(\''+esc(cover)+'\')"':'')+'><div class="gx-bar"><span class="sp"></span>'+
   '<div class="gx-pill gx-lang" id="lang">'+LANGS.map(([k,n])=>'<button data-l="'+k+'" class="notr'+(k===this.L?" on":"")+'">'+n+'</button>').join("")+'</div><button class="gx-pill" id="thm" aria-label="Kun yoki tun rejimi" style="width:38px;justify-content:center">'+Theme.icon()+'</button></div>'+
   '<div class="gx-main"><div class="gx-logo">'+(s.logo?'<img src="'+esc(IMG(s.logo,200))+'" alt="">':LOGO)+'</div><h1>'+esc(s.name)+'</h1><p>'+esc(this.L==="ru"&&s.about_ru?s.about_ru:this.L==="en"&&s.about_en?s.about_en:s.about_uz)+'</p>'+
   '<div class="gx-meta"><span class="'+(op?"ok":"no")+'">● '+(op?T.open:T.closed)+' · '+esc(s.open_from+"–"+s.open_to)+'</span>'+(s.wifi?'<span id="wifi" role="button" class="notr">📶 '+esc(s.wifi)+'</span>':'')+(tel?'<a href="tel:'+esc(tel)+'">📞 '+esc(s.phone)+'</a>':'')+'</div></div>'+
   (this.stol?'<div class="gx-table"><small>'+T.table+'</small><b>'+esc(this.stol)+'</b></div>':'')+'</header>'+
   '<div class="gx-wrap">'+(this.stol?'':'<button class="gx-note" id="fN">👀 '+T.viewOnly+'</button><button class="btn ac w gx-scan" id="fS">📷 '+T.scan+'</button>')+'<div class="gx-act'+(this.stol?'':' locked')+'"><button id="fW">🔔 '+T.waiter+(this.stol?'':' 🔒')+'</button><button id="fB">🧾 '+T.askBill+(this.stol?'':' 🔒')+'</button></div>'+
   '<div class="gx-more">'+(s.booking_on!==false?'<button id="fBk">📅 '+T.book+'</button>':'')+(s.bonus_on!==false?'<button id="fPt">🎁 '+T.bonus+'</button>':'')+(s.review_on!==false?'<button id="fRv">⭐ '+T.rate+(this.stol?'':' 🔒')+'</button>':'')+'</div>'+
   '<div class="gx-bill" id="gbill"></div><div class="gx-steps'+(this.stol?'':' done1')+'" id="gsteps">'+T.steps.map((x,i)=>'<span><b>'+(i+1)+'</b>'+x+'</span>').join('<i>›</i>')+'</div><div class="gx-search"><svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg><input id="q" type="search" placeholder="'+T.search+'" autocomplete="off"></div></div>'+
   '<nav class="gx-nav"><div class="sc" id="tabs">'+MENU.cats.map((c,i)=>{const p=MENU.products.find(x=>x.cat_id===c.id&&x.img);return '<button data-c="'+c.id+'" class="'+(i?"":"on")+'"><i'+(p?' style="background-image:url(\''+esc(IMG(p.img,80))+'\')"':'')+'></i>'+esc(pname(c,this.L))+'</button>';}).join("")+'</div></nav>'+
   '<main class="gx-wrap" id="list"></main>'+
   '<footer class="gx-foot">'+esc(s.address)+'<br>'+T.made+' <a class="notr" href="https://t.me/Dilmurodbekoke" target="_blank" rel="noopener">@Dilmurodbekoke</a></footer>'+
   '<button class="cartbar hide" id="cbar"><span><span class="cnt" id="cbn"></span><span id="cbl"></span></span><span id="cbt"></span></button>';
  document.querySelectorAll("#lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===this.L));
  $("#lang").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.L=b.dataset.l;ls.set("bk_lang",this.L);if(this.L!=="uzc"){Cyr.off();}this.render();};
  $("#thm").onclick=()=>{Theme.toggle();$("#thm").textContent=Theme.icon();};
  if($("#wifi"))$("#wifi").onclick=()=>{try{navigator.clipboard.writeText(s.wifi).then(()=>toast("Wi‑Fi paroli nusxalandi")).catch(()=>{});}catch(e){}};
  $("#q").oninput=()=>this.list();
  $("#tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("#q").value="";this.list();const el=$("#c"+b.dataset.c);if(el)el.scrollIntoView({behavior:"smooth"});};
  $("#list").onclick=e=>{if(e.target.closest("[data-lock]"))return this.qrInfo();if(e.target.closest("[data-a]"))return;const c=e.target.closest(".gx-card");if(c)this.detail(+c.dataset.id);};
  $("#cbar").onclick=()=>this.cartSheet();
  if($("#fBk"))$("#fBk").onclick=()=>this.bookSheet();if($("#fPt"))$("#fPt").onclick=()=>this.pointsSheet();if($("#fRv"))$("#fRv").onclick=()=>this.stol?this.reviewSheet():this.qrInfo();
  if(this.stol){$("#fW").onclick=()=>this.call("waiter");$("#fB").onclick=()=>this.askBill();}else{$("#fW").onclick=$("#fB").onclick=$("#fN").onclick=()=>this.qrInfo();$("#fS").onclick=()=>this.scanQR();}
  this.list();this.renderBill();},
 list(){const T=GT[this.L],q=$("#q").value.trim().toLowerCase();let n=0;
  const tops=q?[]:MENU.products.filter(p=>p.available&&(p.tags||"").split(",").includes("top"));
  let html=tops.length>2?'<section class="gx-sec"><h2>⭐ '+({ru:"Хиты",en:"Popular"}[this.L]||"Eng mashhurlari")+'</h2><div class="gx-top">'+tops.map(p=>this.dish(p,MENU.cats.find(c=>c.id===p.cat_id)||{})).join("")+'</div></section>':"";
  html+=MENU.cats.map(c=>{const ps=MENU.products.filter(p=>p.cat_id===c.id&&(!q||(p.uz+" "+p.ru+" "+p.duz+" "+p.dru).toLowerCase().includes(q)));n+=ps.length;
   return ps.length?'<section class="gx-sec cat" id="c'+c.id+'"><h2>'+esc(pname(c,this.L))+' <small>'+ps.length+'</small></h2><div class="gx-grid">'+ps.map(p=>this.dish(p,c)).join("")+'</div></section>':"";}).join("");
  $("#list").innerHTML=n?html:'<div class="empty">'+T.none+'</div>';this.bar();this.spy();},
 dish(p,c){const T=GT[this.L],q=this.cart[p.id]||0,na=!p.available;const tags=(p.tags||"").split(",").filter(Boolean);
  return '<article class="gx-card'+(na?" na":"")+'" data-id="'+p.id+'"><div class="gx-ph">'+pic(p.img,520,ICON[c.icon]||ICON.qozon)+
   (tags.length?'<div class="tg">'+tags.map(t=>'<span class="'+esc(t)+'">'+esc(T.tags[t]||t)+'</span>').join("")+'</div>':'')+(na?'<div class="naf">'+T.na+'</div>':'')+'</div>'+
   '<div class="gx-bd"><h3>'+esc(pname(p,this.L))+'</h3>'+(pdesc(p,this.L)?'<p>'+esc(pdesc(p,this.L))+'</p>':'')+
   '<div class="gx-ft"><div class="price">'+fmt(p.price)+'<small>'+T.sum+' / '+esc(T.unit[p.unit]||p.unit)+'</small></div>'+
   (na?'':!this.stol?'<div class="qty"><button class="gx-add lock" data-lock aria-label="QR">+</button></div>':(q?'<div class="gx-q qty" data-p="'+p.id+'"><button data-a="-1" aria-label="Kamaytirish">−</button><span>'+q+'</span><button class="p" data-a="1" aria-label="Qo‘shish">+</button></div>':'<div class="qty" data-p="'+p.id+'"><button class="gx-add" data-a="1" aria-label="Qo‘shish">+</button></div>'))+'</div></div></article>';},
 detail(pid){const p=MENU.products.find(x=>x.id===pid);if(!p)return;const c=MENU.cats.find(x=>x.id===p.cat_id)||{};
  const draw=()=>{const T=GT[this.L],q=this.cart[p.id]||0,tags=(p.tags||"").split(",").filter(Boolean);
   return '<div class="gx-det"><div class="big">'+(p.img?'<img src="'+esc(IMG(p.img,1000))+'" alt="" onerror="this.remove()">':'<div style="display:grid;place-items:center;height:100%">'+(ICON[c.icon]||ICON.qozon)+'</div>')+'<button class="x" data-close>×</button></div>'+
    '<h2>'+esc(pname(p,this.L))+'</h2>'+(tags.length?'<div class="tags" style="margin-top:8px">'+tags.map(t=>'<span class="tag '+esc(t)+'">'+esc(T.tags[t]||t)+'</span>').join("")+'</div>':'')+
    (pdesc(p,this.L)?'<p class="d">'+esc(pdesc(p,this.L))+'</p>':'')+
    '<div class="row2"><div class="price money">'+fmt(p.price)+' <small class="mut" style="font-size:13px">'+T.sum+' / '+esc(T.unit[p.unit]||p.unit)+'</small></div>'+
    (!p.available?'<span class="na-l">'+T.na+'</span>':this.stol?'<div class="gx-q qty" data-p="'+p.id+'"><button data-a="-1"'+(q?'':' disabled')+'>−</button><span>'+q+'</span><button class="p" data-a="1">+</button></div>':'')+'</div>'+
    (this.stol&&p.available?'<button class="btn ac w" data-close style="margin-top:16px">'+(q?T.cart+' · '+fmt(this.totals().sum)+' '+T.sum:T.back)+'</button>':(this.stol||!p.available?'':'<button class="btn light w" data-qrinfo style="margin-top:16px">🔒 '+T.qrT+'</button>'))+'</div>';};
  this.ds=sheet(draw(),()=>{this.ds=null;});this.dsDraw=draw;const qi=this.ds.el.querySelector("[data-qrinfo]");if(qi)qi.onclick=()=>{this.ds.close();this.qrInfo();};},
 spy(){if(this.io)this.io.disconnect();this.io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){const id=en.target.id.slice(1);
   document.querySelectorAll("#tabs button").forEach(b=>{const on=b.dataset.c===id;b.classList.toggle("on",on);if(on)b.scrollIntoView({inline:"center",block:"nearest"});});}}),{rootMargin:"-70px 0px -70% 0px"});
  document.querySelectorAll(".cat").forEach(s=>this.io.observe(s));},
 totals(){let n=0,sum=0;for(const k in this.cart){const p=MENU.products.find(x=>x.id==k);if(!p||!p.available)continue;n+=this.cart[k];sum+=p.price*this.cart[k];}return{n,sum};},
 bar(){const T=GT[this.L],t=this.totals(),b=$("#cbar");if(!b)return;const gs=$("#gsteps");if(gs)gs.classList.toggle("done1",!!t.n||!this.stol);b.classList.toggle("hide",!t.n);$("#cbn").textContent=t.n;$("#cbl").textContent=T.cart;$("#cbt").textContent=fmt(t.sum)+" "+T.sum;},
 change(pid,d){if(d>0&&!this.cart[pid]&&navigator.vibrate)try{navigator.vibrate(15);}catch(e){}this.cart[pid]=Math.max(0,(this.cart[pid]||0)+d);if(!this.cart[pid])delete this.cart[pid];this.save();const y=scrollY;this.list();scrollTo(0,y);if(this.cs)this.cs.set(this.cartHTML());if(this.ds)this.ds.set(this.dsDraw());},
 cartHTML(){const T=GT[this.L],t=this.totals();
  return '<div class="row"><h2 class="sp">'+T.cart+'</h2><button class="x" data-close>×</button></div><p class="mut">'+T.table+' '+esc(this.stol)+'</p>'+
   Object.keys(this.cart).map(k=>{const p=MENU.products.find(x=>x.id==k);if(!p)return"";return '<div class="line"><div><b>'+esc(pname(p,this.L))+'</b><div class="mut" style="font-size:13px">'+fmt(p.price)+' × '+this.cart[k]+'</div></div><div class="qty" data-p="'+p.id+'"><button class="m" data-a="-1">−</button><span>'+this.cart[k]+'</span><button data-a="1">+</button></div></div>';}).join("")+
   '<label class="f" for="gcm">'+T.comment+'</label><input id="gcm" maxlength="120" value="'+esc(this.comment)+'">'+
   '<div class="sum t"><span>'+T.total+'</span><span class="money">'+fmt(t.sum)+' '+T.sum+'</span></div>'+
   '<button class="btn ac w" id="gsend" style="margin-top:10px">'+T.send+'</button><button class="btn light w" id="gclr" style="margin-top:8px">'+T.clear+'</button>';},
 cartSheet(){this.cs=sheet(this.cartHTML(),()=>{this.cs=null;});const el=this.cs.el;
  el.addEventListener("click",async e=>{if(e.target.id==="gclr"){this.cart={};this.save();this.cs.close();this.list();}
   if(e.target.id==="gsend"){const items=Object.keys(this.cart).map(k=>({pid:+k,qty:this.cart[k],comment:this.comment}));e.target.disabled=true;
    try{await act("guest_order",{code:this.code,items});this.cart={};this.comment="";this.save();this.cs.close();this.list();toast(GT[this.L].sent);this.poll();}catch(err){e.target.disabled=false;}}});
  el.addEventListener("input",e=>{if(e.target.id==="gcm")this.comment=e.target.value;});},
 renderBill(){const box=$("#gbill");if(!box)return;const T=GT[this.L],o=this.state&&this.state.order;
  if(!o||!o.items.length){box.innerHTML="";return;}
  const act=o.items.filter(i=>i.status!=="canceled").length,pend=o.items.filter(i=>i.status==="pending"),ps=pend.reduce((a,i)=>a+i.price*i.qty,0);
  box.innerHTML='<button id="gb"><span style="font-size:22px">🧾</span><span class="sp"><b>'+T.bill+'</b><br><small class="mut">'+act+' '+T.items+(pend.length?' · <span style="color:var(--warn)">'+T.st.pending.toLowerCase()+': '+fmt(ps)+'</span>':'')+'</small></span><span class="money">'+fmt(o.total)+' '+T.sum+'</span></button>';
  $("#gb").onclick=()=>{this.bs=sheet(this.billHTML(),()=>{this.bs=null;});};},
 billHTML(){const T=GT[this.L],o=this.state&&this.state.order;if(!o)return '<div class="row"><h2 class="sp">'+T.billTitle+'</h2><button class="x" data-close>×</button></div><div class="empty">'+T.empty+'</div>';
  const pend=o.items.some(i=>i.status==="pending");
  return '<div class="row"><h2 class="sp">'+T.billTitle+'</h2><button class="x" data-close>×</button></div><p class="mut">'+T.table+' '+esc(this.stol)+'</p>'+
   o.items.map(i=>{const p=MENU.products.find(x=>x.id===i.product_id);return '<div class="line"><div><b>'+esc(p?pname(p,this.L):i.name)+'</b> × '+i.qty+'<div><span class="chip '+i.status+'">'+T.st[i.status]+'</span></div></div><span class="money">'+fmt(i.price*i.qty)+'</span></div>';}).join("")+
   '<div style="margin-top:10px"><div class="sum"><span>'+T.sub+'</span><span>'+fmt(o.subtotal)+'</span></div>'+(o.discount_sum?'<div class="sum"><span>'+T.disc+' '+o.discount+'%</span><span>−'+fmt(o.discount_sum)+'</span></div>':'')+
   (o.service_sum?'<div class="sum"><span>'+T.serv+' '+o.service+'%</span><span>'+fmt(o.service_sum)+'</span></div>':'')+'<div class="sum t"><span>'+T.total+'</span><span class="money">'+fmt(o.total)+' '+T.sum+'</span></div></div>'+
   (pend?'<div class="note">'+T.pendNote+'</div>':'')+'<button class="btn w" data-close style="margin-top:12px">'+T.back+'</button>';},
 async call(kind,pay){try{await act("guest_call",{code:this.code,kind,pay});toast(kind==="bill"?GT[this.L].billAsked:GT[this.L].called);}catch(e){}},
 askBill(){const T=GT[this.L];const s=sheet('<div class="row"><h2 class="sp">'+T.howPay+'</h2><button class="x" data-close>×</button></div><div class="row" style="margin-top:12px">'+
   Object.keys(PAYN).map(k=>'<button class="btn light" style="flex:1 1 40%" data-pay="'+k+'">'+PAYN[k]+'</button>').join("")+'</div>');
  s.el.addEventListener("click",e=>{const b=e.target.closest("[data-pay]");if(b){s.close();this.call("bill",b.dataset.pay);}});}
};
document.addEventListener("click",e=>{if(view!=="mehmon")return;const b=e.target.closest(".qty[data-p] button");if(b)Guest.change(b.parentElement.dataset.p,+b.dataset.a);});

/* ================= OFITSIANT ================= */
const Waiter={S:null,filter:ls.get("bk_wf","all"),open:null,seen:null,
 async start(){await loadMenu().catch(()=>{});app.innerHTML=staffTop()+'<div class="wrap"><div id="shb"></div><div id="bkb"></div><div class="alerts" id="alerts"></div><div class="filters" id="wf"></div><div class="tables" id="tbls"></div></div>';bindTop();
  $("#wf").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.filter=b.dataset.f;ls.set("bk_wf",this.filter);this.render();};
  $("#tbls").onclick=e=>{const b=e.target.closest(".tbl");if(!b)return;if(b.dataset.other)return toast("Bu stolga "+b.dataset.other+" xizmat qilyapti",true);this.openTable(+b.dataset.t);};
  $("#alerts").onclick=async e=>{const b=e.target.closest("[data-call]");if(b){await act("call_done",{id:+b.dataset.call});this.poll();return;}
   const t=e.target.closest("[data-open]");if(t)this.openTable(+t.dataset.open);};
  await this.poll();timer=setInterval(()=>this.poll(),4000);},
 async poll(){try{this.S=await api("state");}catch(e){return;}
  const sig=this.S.calls.map(c=>"c"+c.id).concat(...this.S.orders.map(o=>o.items.filter(i=>i.status==="pending"||i.status==="ready").map(i=>i.status[0]+i.id)));
  if(this.seen&&sig.some(x=>!this.seen.has(x)))beep(2);this.seen=new Set(sig);
  if(curView()!=="ofitsiant")return;staffBars(this.S,true);this.render();if(this.open)this.renderTable();},
 orderOf(tid){return this.S.orders.find(o=>o.table_id===tid);},
 otherOf(tid){return (this.S.others||[]).find(o=>o.table_id===tid);},
 render(){const S=this.S,myId=me.id;
  const al=[];
  S.calls.forEach(c=>al.push('<div class="alert '+(c.kind==="bill"?"bill":"")+'"><span style="font-size:22px">'+(c.kind==="bill"?"🧾":"🔔")+'</span><div class="sp"><b>Stol '+esc(c.table_name)+'</b><div class="mut" style="font-size:13px">'+(c.kind==="bill"?"Hisob so‘radi"+(c.pay?" · "+PAYN[c.pay]:""):"Ofitsiantni chaqiryapti")+' · '+mins(c.created)+' daq oldin</div></div><button class="btn sm" data-open="'+c.table_id+'">Ochish</button><button class="btn sm light" data-call="'+c.id+'">Bajarildi</button></div>'));
  S.orders.forEach(o=>{const p=o.items.filter(i=>i.status==="pending").length,r=o.items.filter(i=>i.status==="ready").length;
   if(p)al.push('<div class="alert pend"><span style="font-size:22px">📲</span><div class="sp"><b>Stol '+esc(o.table)+'</b><div class="mut" style="font-size:13px">Mehmon '+p+' ta taom buyurtma qildi, tasdiqlang</div></div><button class="btn sm" data-open="'+o.table_id+'">Ko‘rish</button></div>');
   if(r)al.push('<div class="alert ready"><span style="font-size:22px">✅</span><div class="sp"><b>Stol '+esc(o.table)+'</b><div class="mut" style="font-size:13px">'+r+' ta taom tayyor, olib boring</div></div><button class="btn sm ok" data-open="'+o.table_id+'">Ochish</button></div>');});
  $("#alerts").innerHTML=al.join("");
  const busy=S.orders.length+(S.others||[]).length,mine=S.orders.filter(o=>o.waiter_id===myId).length;
  $("#wf").innerHTML=[["all","Hammasi ("+MENU.tables.length+")"],["mine","Mening stollarim ("+mine+")"],["busy","Band ("+busy+")"],["free","Bo‘sh ("+(MENU.tables.length-busy)+")"]].map(([k,n])=>'<button data-f="'+k+'" class="'+(this.filter===k?"on":"")+'">'+n+'</button>').join("");
  $("#tbls").innerHTML=MENU.tables.map(t=>{const o=this.orderOf(t.id),ot=this.otherOf(t.id);
   if(ot){if(this.filter==="mine"||this.filter==="free")return"";return '<button class="tbl other" data-other="'+esc(ot.waiter)+'"><span class="n">'+esc(t.name)+'</span><small>Band · '+esc(ot.waiter)+'</small></button>';}
   if(this.filter==="mine"&&!(o&&o.waiter_id===myId))return"";if(this.filter==="busy"&&!o)return"";if(this.filter==="free"&&o)return"";
   const call=S.calls.some(c=>c.table_id===t.id),pend=o&&o.items.some(i=>i.status==="pending"),rdy=o&&o.items.some(i=>i.status==="ready");
   const cls="tbl"+(o?" busy":"")+(call||pend?" att":rdy?" rdy":"");
   return '<button class="'+cls+'" data-t="'+t.id+'"><span class="n">'+esc(t.name)+'</span>'+(o?'<span class="money">'+fmt(o.total)+'</span><small>'+esc(o.waiter||"—")+' · '+mins(o.opened)+' daq</small>':'<small>Bo‘sh</small>')+
    '<span class="badges">'+(call?'<span class="chip pending">Chaqiruv</span>':'')+(pend?'<span class="chip new">Yangi</span>':'')+(rdy?'<span class="chip ready">Tayyor</span>':'')+'</span></button>';}).join("")||'<div class="empty">Stol yo‘q</div>';},
 openTable(tid){this.open={tid};this.ts=sheet("",()=>{this.open=null;this.ts=null;});this.renderTable();
  this.ts.el.addEventListener("click",e=>this.tableClick(e));
  this.ts.el.addEventListener("change",async e=>{if(e.target.dataset.a!=="disc"||!this.open)return;const o=this.orderOf(this.open.tid);if(!o)return;try{await act("order_set",{order_id:o.id,discount:+e.target.value},"Chegirma qo‘yildi");}catch(err){}await this.poll();});},
 renderTable(){if(!this.ts)return;const t=MENU.tables.find(x=>x.id===this.open.tid),o=this.orderOf(this.open.tid);
  let h='<div class="row"><h2 class="sp">Stol '+esc(t?t.name:"?")+'</h2><button class="x" data-close>×</button></div>';
  if(!o){h+='<p class="mut">Stol bo‘sh.</p><button class="btn ac w" data-a="add" style="margin-top:14px">+ Buyurtma qo‘shish</button>';this.ts.set(h);return;}
  const S=this.S,calls=S.calls.filter(c=>c.table_id===o.table_id);
  h+='<p class="mut">Ochildi '+hm(o.opened)+' · '+esc(o.waiter||"ofitsiant biriktirilmagan")+(o.note?' · '+esc(o.note):'')+'</p>';
  calls.forEach(c=>h+='<div class="alert '+(c.kind==="bill"?"bill":"")+'" style="margin-top:8px"><div class="sp">'+(c.kind==="bill"?"🧾 Hisob so‘radi"+(c.pay?" · "+PAYN[c.pay]:""):"🔔 Chaqiryapti")+'</div><button class="btn sm light" data-call="'+c.id+'">Bajarildi</button></div>');
  h+='<div class="row" style="margin-top:10px"><span class="mut">Mehmonlar:</span><div class="qty"><button class="m" data-a="g-">−</button><span>'+(o.guests||0)+'</span><button data-a="g+">+</button></div><span class="sp"></span><button class="btn sm light" data-a="move">Stolni ko‘chirish</button></div>';
  const pend=o.items.filter(i=>i.status==="pending");
  if(pend.length)h+='<div class="note" style="margin-top:10px"><b>Mehmon buyurtmasi ('+pend.length+' ta taom)</b><br>Tekshirib, tasdiqlang. Tasdiqlangach oshxonaga ketadi.<div class="row" style="margin-top:8px"><button class="btn ok" data-a="confirm">Hammasini tasdiqlash</button></div></div>';
  h+='<div style="margin-top:6px">'+o.items.map(i=>{let b="";
   if(i.status==="pending"||i.status==="new")b+='<div class="qty"><button class="m" data-iq="'+i.id+'" data-v="'+(i.qty-1)+'"'+(i.qty<2?" disabled":"")+'>−</button><span>'+i.qty+'</span><button data-iq="'+i.id+'" data-v="'+(i.qty+1)+'">+</button></div>';
   if(i.status==="ready")b+='<button class="btn sm ok" data-is="'+i.id+'" data-s="served">Keltirildi</button>';
   if(i.status!=="canceled"&&i.status!=="served")b+='<button class="btn sm bad" data-is="'+i.id+'" data-s="canceled" title="Bekor qilish">✕</button>';
   return '<div class="line"><div class="sp"><b>'+esc(i.name)+'</b>'+(i.status==="pending"||i.status==="new"?"":' × '+i.qty)+(i.comment?'<div style="font-size:12px;color:var(--ac)">'+esc(i.comment)+'</div>':'')+
    '<div class="row" style="gap:6px;margin-top:3px"><span class="chip '+i.status+'">'+ST[i.status]+'</span><small class="mut">'+fmt(i.price)+' · '+STN[i.station]+(i.source==="guest"?' · mehmon':'')+'</small></div></div><div class="row" style="gap:6px;justify-content:flex-end">'+b+'</div></div>';}).join("")+'</div>';
  h+='<button class="btn ac w" data-a="add" style="margin-top:12px">+ Taom qo‘shish</button>';
  const mx=MENU.settings.max_discount||0,opts=[0,5,10,15,20,25,30,50].filter(v=>v<=mx||me.role==="admin"||v===o.discount);
  h+='<div class="panel" style="margin-top:12px"><div class="sum"><span>Taomlar</span><span>'+fmt(o.subtotal)+'</span></div>'+
   '<div class="sum"><span>Chegirma <select data-a="disc" style="width:auto;padding:4px 8px;font-size:14px">'+opts.map(v=>'<option value="'+v+'"'+(v===o.discount?" selected":"")+'>'+v+'%</option>').join("")+'</select></span><span>'+(o.discount_sum?'−':'')+fmt(o.discount_sum)+'</span></div>'+
   '<div class="sum"><span>Xizmat haqi '+o.service+'%</span><span>'+fmt(o.service_sum)+'</span></div><div class="sum t"><span>Jami</span><span class="money">'+fmt(o.total)+' so‘m</span></div>'+
   '<div class="row" style="margin-top:10px"><button class="btn light" data-a="print" style="flex:1">🖨 Chek</button><button class="btn" data-a="close" style="flex:2">To‘lov va yopish</button></div></div>';
  this.ts.set(h);},
 async tableClick(e){if(!this.open)return;const o=this.orderOf(this.open.tid),b=e.target.closest("button,select");if(!b||b.hasAttribute("data-close"))return;
  try{
   if(b.dataset.call){await act("call_done",{id:+b.dataset.call});}
   else if(b.dataset.iq){await act("item_qty",{id:+b.dataset.iq,qty:+b.dataset.v});}
   else if(b.dataset.is){if(b.dataset.s==="canceled"&&!confirm("Taomni bekor qilasizmi?"))return;await act("item_status",{id:+b.dataset.is,status:b.dataset.s});}
   else{const a=b.dataset.a;if(!a||a==="disc")return;
    if(a==="add")return this.picker();
    if(a==="confirm")await act("confirm",{order_id:o.id},"Tasdiqlandi, oshxonaga yuborildi");
    if(a==="g+"||a==="g-")await act("order_set",{order_id:o.id,guests:Math.max(0,(o.guests||0)+(a==="g+"?1:-1))});
    if(a==="move")return this.move(o);
    if(a==="print")return printReceipt(o,false);
    if(a==="close")return this.closeSheet(o);}
   await this.poll();}catch(err){}},
 picker(){const sel={};let q="",cat=MENU.cats[0]&&MENU.cats[0].id;const p=sheet("");
  const draw=()=>{const n=Object.values(sel).reduce((a,b)=>a+b,0),sum=Object.keys(sel).reduce((a,k)=>a+sel[k]*MENU.products.find(x=>x.id==k).price,0);
   const list=MENU.products.filter(x=>q?(x.uz+" "+x.ru).toLowerCase().includes(q):x.cat_id===cat);
   p.set('<div class="row"><h2 class="sp">Taom qo‘shish</h2><button class="x" data-close>×</button></div><input id="pq" type="search" placeholder="Qidirish..." value="'+esc(q)+'" style="margin-top:8px">'+
    '<div class="filters" style="margin-top:10px">'+MENU.cats.map(c=>'<button data-cat="'+c.id+'" class="'+(!q&&c.id===cat?"on":"")+'">'+esc(c.uz)+'</button>').join("")+'</div>'+
    list.map(x=>'<div class="line"><div class="sp"><b>'+esc(x.uz)+'</b><div class="mut" style="font-size:13px">'+fmt(x.price)+(x.available?'':' · <span style="color:var(--bad)">tugagan</span>')+'</div></div>'+
     (x.available?'<div class="qty" data-pp="'+x.id+'">'+(sel[x.id]?'<button class="m" data-d="-1">−</button><span>'+sel[x.id]+'</span>':'')+'<button data-d="1">+</button></div>':'')+'</div>').join("")+
    '<div style="position:sticky;bottom:-26px;background:var(--bg);padding:10px 0"><button class="btn ac w" id="padd"'+(n?'':' disabled')+'>Qo‘shish: '+n+' ta · '+fmt(sum)+' so‘m</button></div>');
   const inp=p.el.querySelector("#pq");inp.oninput=()=>{q=inp.value.trim().toLowerCase();draw();const i2=p.el.querySelector("#pq");i2.focus();i2.setSelectionRange(i2.value.length,i2.value.length);};};
  draw();
  p.el.addEventListener("click",async e=>{const c=e.target.closest("[data-cat]");if(c){cat=+c.dataset.cat;q="";draw();return;}
   const d=e.target.closest("[data-d]");if(d){const id=d.parentElement.dataset.pp;sel[id]=Math.max(0,(sel[id]||0)+(+d.dataset.d));if(!sel[id])delete sel[id];draw();return;}
   if(e.target.id==="padd"){const items=Object.keys(sel).map(k=>({pid:+k,qty:sel[k]}));try{await act("waiter_add",{table_id:this.open.tid,items},"Qo‘shildi, oshxonaga yuborildi");p.close();await this.poll();}catch(err){}}});},
 move(o){const free=MENU.tables.filter(t=>!this.orderOf(t.id));
  const s=sheet('<div class="row"><h2 class="sp">Qaysi stolga ko‘chiramiz?</h2><button class="x" data-close>×</button></div><div class="tables" style="margin-top:12px">'+free.map(t=>'<button class="tbl" data-mv="'+t.id+'"><span class="n">'+esc(t.name)+'</span><small>Bo‘sh</small></button>').join("")+'</div>');
  s.el.addEventListener("click",async e=>{const b=e.target.closest("[data-mv]");if(!b)return;try{await act("order_set",{order_id:o.id,table_id:+b.dataset.mv},"Ko‘chirildi");s.close();this.open.tid=+b.dataset.mv;await this.poll();}catch(err){}});},
 closeSheet(o){if(o.items.some(i=>i.status==="pending"))return toast("Avval mehmon buyurtmasini tasdiqlang yoki bekor qiling",true);
  const call=this.S.calls.find(c=>c.table_id===o.table_id&&c.kind==="bill"),bon=MENU.settings.bonus_on!==false;let pay=(call&&call.pay)||"naqd";
  const v={tip:"",phone:"",cname:"",cust:null,use:false,cash:""};
  const due=()=>o.total-(v.use&&v.cust?Math.min(v.cust.points||0,o.total):0);
  const s=sheet("");const draw=()=>{s.set('<div class="row"><h2 class="sp">Stol '+esc(o.table)+' · to‘lov</h2><button class="x" data-close>×</button></div><div class="sum t"><span>Jami</span><span class="money">'+fmt(o.total)+' so‘m</span></div>'+
   (v.use&&v.cust?'<div class="sum"><span>Bonus ball bilan</span><span>−'+fmt(o.total-due())+'</span></div><div class="sum t"><span>To‘lanadi</span><span class="money">'+fmt(due())+' so‘m</span></div>':'')+
   '<label class="f">To‘lov turi</label><div class="row">'+Object.keys(PAYN).map(k=>'<button class="btn '+(pay===k?"":"light")+'" style="flex:1 1 40%" data-pay="'+k+'">'+PAYN[k]+'</button>').join("")+'</div>'+
   (pay==="naqd"?'<label class="f" for="cash">Mehmon bergan pul (qaytimni hisoblash uchun)</label><input id="cash" type="number" inputmode="numeric" placeholder="'+due()+'" value="'+esc(v.cash)+'"><div id="change" class="sum" style="font-size:17px"></div>':'')+
   (bon?'<label class="f" for="cph">Doimiy mijoz telefoni (bonus uchun, ixtiyoriy)</label><div class="row"><div class="telw sp"><span>+998</span><input id="cph" type="tel" inputmode="tel" placeholder="90 123 45 67" value="'+esc(v.phone)+'"></div><button class="btn light" id="cfind">Tekshirish</button></div><div id="cinfo">'+cinfo()+'</div>':'')+
   '<label class="f" for="tip">Choychaqa (ixtiyoriy)</label><input id="tip" type="number" inputmode="numeric" placeholder="0" value="'+esc(v.tip)+'">'+
   '<button class="btn ok w" id="doClose" style="margin-top:14px">To‘landi, stolni yopish</button>');change();};
  const cinfo=()=>{const c=v.cust;if(!c)return"";const pct=+(MENU.settings.bonus_pct||0);
   if(c.new)return '<div class="custbox"><b>Yangi mijoz</b> · bu to‘lovdan '+fmt(Math.floor(o.total*pct/100))+' ball yoziladi<label class="f">Ismi (ixtiyoriy)</label><input id="cname" value="'+esc(v.cname)+'"></div>';
   return '<div class="custbox"><b>'+esc(c.name||("+998 "+c.phone))+'</b> · '+fmt(c.points)+' ball · '+c.visits+' marta kelgan'+(c.points>0?'<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="cuse" style="width:auto"'+(v.use?" checked":"")+'> Ball bilan to‘lash (−'+fmt(Math.min(c.points,o.total))+' so‘m)</label>':'')+'</div>';};
  const change=()=>{const el=s.el.querySelector("#change");if(!el)return;const c=+v.cash||0,ch=c-due();el.innerHTML=c?'<span>Qaytim</span><b style="color:'+(ch<0?"var(--bad)":"var(--ok)")+'">'+(ch<0?"Yetmaydi: "+fmt(-ch):fmt(ch))+' so‘m</b>':"";};
  draw();
  s.el.addEventListener("click",async e=>{const b=e.target.closest("[data-pay]");if(b){pay=b.dataset.pay;draw();return;}
   if(e.target.id==="cuse"){v.use=e.target.checked;draw();return;}
   if(e.target.id==="cfind"){if(!v.phone.trim())return toast("Telefon raqamini yozing",true);try{v.cust=await api("customer_find",{phone:v.phone});v.use=false;draw();}catch(err){toast(err.message,true);}return;}
   if(e.target.id==="doClose"){e.target.disabled=true;try{const r=await act("close",{order_id:o.id,pay,tip:+v.tip||0,phone:bon?v.phone:"",cname:v.cname,use_points:v.use},"Stol yopildi");s.close();if(this.ts)this.ts.close();
     if(r&&r.points_earned)toast("Stol yopildi. Mijozga "+fmt(r.points_earned)+" ball yozildi");if(r&&r.status==="closed"&&confirm("Chekni chop etamizmi?"))printReceipt(r,true);await this.poll();}catch(err){e.target.disabled=false;}}});
  s.el.addEventListener("input",e=>{const id=e.target.id;if(id==="cash"){v.cash=e.target.value;change();}if(id==="tip")v.tip=e.target.value;if(id==="cname")v.cname=e.target.value;if(id==="cph"){v.phone=e.target.value;if(v.cust){v.cust=null;v.use=false;const ci=s.el.querySelector("#cinfo");if(ci)ci.innerHTML="";}}});}
};

function printReceipt(o,paid){const s=MENU.settings,line=(a,b)=>'<div class="r"><span>'+a+'</span><span>'+b+'</span></div>';
 const items=o.items.filter(i=>i.status!=="canceled"&&i.status!=="pending");
 $("#receipt").innerHTML='<h4>'+esc(s.name)+'</h4><div class="c">'+esc(s.address)+'<br>'+esc(s.phone)+'</div><hr>'+line("Chek №"+o.id,"Stol "+esc(o.table))+line("Ofitsiant",esc(o.waiter||"-"))+
  line("Sana",dstr(o.closed||Math.floor(Date.now()/1000))+" "+hm(o.closed||Math.floor(Date.now()/1000)))+(o.guests?line("Mehmonlar",o.guests):"")+'<hr>'+
  items.map(i=>'<div>'+esc(i.name)+'</div>'+line("  "+i.qty+" × "+fmt(i.price),fmt(i.qty*i.price))).join("")+'<hr>'+line("Taomlar",fmt(o.subtotal))+
  (o.discount_sum?line("Chegirma "+o.discount+"%","−"+fmt(o.discount_sum)):"")+(o.service_sum?line("Xizmat haqi "+o.service+"%",fmt(o.service_sum)):"")+(o.points_sum?line("Bonus ball","−"+fmt(o.points_sum)):"")+
  '<div class="r" style="font-weight:bold;font-size:15px"><span>JAMI</span><span>'+fmt(o.total)+' so‘m</span></div>'+(paid?line("To‘lov",PAYN[o.pay]||o.pay):'<div class="c">(to‘lanmagan)</div>')+(o.customer&&paid?'<hr>'+line("Bonus: +"+fmt(o.points_earned||0),"jami "+fmt(o.customer.points)+" ball"):'')+'<hr><div class="c">Rahmat! Yana kutib qolamiz.</div>';
 setTimeout(()=>window.print(),50);}

/* smena va bugungi bronlar (ofitsiant va oshxona uchun) */
function staffBars(S,withBk){const sb=$("#shb");if(sb&&S&&S.me){const st=S.me.shift;
  sb.innerHTML='<div class="shiftbar'+(st?' on':'')+'"><span>'+(st?'🟢 Smenada · '+Math.floor(mins(st)/60)+' soat '+(mins(st)%60)+' daq':'⚪ Smena boshlanmagan')+'</span><button class="btn sm '+(st?'light':'ok')+'" id="shbtn">'+(st?'Smenani tugatish':'▶ Smenani boshlash')+'</button></div>';
  $("#shbtn").onclick=async()=>{if(st&&!confirm("Smenani tugatasizmi?"))return;try{await act("shift",{on:st?0:1},st?"Smena tugadi":"Smena boshlandi");S.me.shift=st?0:Math.floor(Date.now()/1000);staffBars(S,withBk);}catch(e){}};}
 const bb=$("#bkb");if(bb&&withBk){const L=(S&&S.bookings)||[];bb.innerHTML=L.length?'<button class="bkbar" id="bkopen">📅 Bugun '+L.length+' ta bron: '+L.slice(0,3).map(b=>esc(b.time)+' '+esc(b.name)+' ('+b.guests+')').join(", ")+(L.length>3?'…':'')+'</button>':'';
  if(L.length)$("#bkopen").onclick=()=>bookingsSheet(L);}}
function bookingsSheet(L){const s=sheet('<div class="row"><h2 class="sp">📅 Bugungi bronlar</h2><button class="x" data-close>×</button></div>'+L.map(b=>'<div class="bkrow"><b>'+esc(b.time)+'</b><div class="sp"><div>'+esc(b.name)+' · '+b.guests+' kishi'+(b.table_name?' · stol '+esc(b.table_name):'')+'</div><small class="mut">'+(b.phone?'<a href="tel:+998'+esc(b.phone)+'">+998 '+esc(b.phone)+'</a>':'')+(b.note?' · '+esc(b.note):'')+'</small></div>'+(b.status==="came"?'<span class="chip served">Keldi</span>':'<button class="btn sm ok" data-came="'+b.id+'">Keldi</button>')+'</div>').join(""));
 s.el.addEventListener("click",async e=>{const b=e.target.closest("[data-came]");if(!b)return;try{await act("booking_set",{id:+b.dataset.came,status:"came"},"Belgilandi");b.outerHTML='<span class="chip served">Keldi</span>';}catch(err){}});}

/* ================= OSHXONA ================= */
const Kitchen={S:null,st:ls.get("bk_ks","all"),seen:null,
 async start(){if(!MENU)await loadMenu().catch(()=>{});app.innerHTML=staffTop()+'<div class="wrap"><div id="shb"></div><div class="filters" id="kf"></div><div class="k-grid" id="kg"></div></div>';bindTop();
  $("#kf").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.st=b.dataset.s;ls.set("bk_ks",this.st);this.render();};
  $("#kg").onclick=async e=>{const b=e.target.closest("[data-is]");if(!b)return;b.disabled=true;try{await act("item_status",{id:+b.dataset.is,status:b.dataset.s});await this.poll();}catch(err){b.disabled=false;}};
  await this.poll();timer=setInterval(()=>this.poll(),4000);},
 async poll(){try{this.S=await api("state");}catch(e){return;}const ids=[];this.S.orders.forEach(o=>o.items.forEach(i=>{if(i.status==="new")ids.push(i.id);}));
  if(this.seen&&ids.some(x=>!this.seen.has(x)))beep(3);this.seen=new Set(ids);if(curView()==="oshxona"){staffBars(this.S,false);this.render();}},
 render(){const S=this.S,my=(S.me&&S.me.stations)||["mangal","oshxona","bar"];if(this.st!=="all"&&!my.includes(this.st))this.st="all";const f=i=>this.st==="all"||i.station===this.st;
  const cnt=k=>S.orders.reduce((a,o)=>a+o.items.filter(i=>(k==="all"||i.station===k)&&(i.status==="new"||i.status==="cooking")).length,0);
  $("#kf").innerHTML=(my.length>1?[["all","Hammasi"]]:[]).concat(my.map(k=>[k,STN[k]])).map(([k,n])=>'<button data-s="'+k+'" class="'+(this.st===k?"on":"")+'">'+n+' ('+cnt(k)+')</button>').join("");
  const cards=S.orders.map(o=>{const its=o.items.filter(i=>f(i)&&(i.status==="new"||i.status==="cooking"||(i.status==="ready"&&mins(i.updated)<10)));
   if(!its.some(i=>i.status!=="ready"))return null;const old=Math.min(...its.filter(i=>i.status!=="ready").map(i=>i.created));return {o,its,old};}).filter(Boolean).sort((a,b)=>a.old-b.old);
  $("#kg").innerHTML=cards.map(({o,its,old})=>{const m=mins(old);
   return '<div class="kcard'+(m>=20?" vlate":m>=10?" late":"")+'"><header><b>Stol '+esc(o.table)+'</b><span class="sp mut" style="font-size:13px">'+esc(o.waiter||"")+'</span><span class="chip '+(m>=20?"canceled":m>=10?"cooking":"new")+'" style="text-decoration:none">'+m+' daq</span></header>'+
    its.map(i=>'<div class="it '+i.status+'"><span class="q">'+i.qty+'×</span><span class="nm">'+esc(i.name)+(i.comment?'<small>'+esc(i.comment)+'</small>':'')+'<small class="mut" style="color:var(--mut)">'+STN[i.station]+' · '+hm(i.created)+'</small></span>'+
     (i.status==="new"?'<button class="btn sm" data-is="'+i.id+'" data-s="cooking">Boshlash</button>':i.status==="cooking"?'<button class="btn sm ok" data-is="'+i.id+'" data-s="ready">Tayyor</button>':'<span class="chip ready">Tayyor</span>')+'</div>').join("")+'</div>';}).join("")||'<div class="empty" style="grid-column:1/-1">Hozircha buyurtma yo‘q. Yangi buyurtma kelsa, ovoz chiqadi.</div>';}
};

/* ================= EGASI ================= */
const ASEC={bugun:["📊","Hisobot","Tushum, cheklar va eng ko‘p sotilgan taomlar"],zal:["🪑","Zal","Hozir qaysi stol band, kim xizmat qilyapti"],nazorat:["👀","Ishchilar nazorati","Kim nima qilyapti, kim ko‘proq ishlayapti"],menyu:["🍽","Menyu","Taomlar, narxlar, rasmlar va bo‘limlar"],stol:["🔲","Stollar va QR","Stollar ro‘yxati va QR kodlarni chop etish"],xodim:["👥","Ishchilar","Ofitsiant va oshpazlar, login va parollar"],sozlama:["🎨","Ko‘rinish va sozlamalar","Logotip, fon, rang, manzil, xizmat haqi"],
 bron:["📅","Bronlar","Kim qachon stol band qilgan"],ombor:["📦","Ombor","Mahsulot qoldig‘i, kirim va sarf"],xarajat:["💸","Xarajat va foyda","Xarajatlar va sof foyda"],smena:["⏱","Smena va choychaqa","Kim necha soat ishladi, choychaqa"],mijoz:["🎁","Doimiy mijozlar","Bonus ballar va mijozlar"],fikr:["⭐","Mehmon fikrlari","Baholar va fikrlar"]};
const UNITS=["kg","l","dona","quti","bog‘","paket"];
const per4=(id)=>'<div class="filters" id="'+id+'" style="margin:0 0 12px">'+[["d","Bugun"],["y","Kecha"],["w","7 kun"],["m","Shu oy"]].map(([k,n])=>'<button data-p="'+k+'">'+n+'</button>').join("")+'</div>';
const perRange=p=>{const t=Math.floor(Date.now()/1000),D=86400;if(p==="y")return[dstr(t-D),dstr(t-D)];if(p==="w")return[dstr(t-6*D),today()];if(p==="m")return[today().slice(0,8)+"01",today()];return[today(),today()];};
const starStr=n=>"★★★★★".slice(0,Math.round(n))+"☆☆☆☆☆".slice(0,5-Math.round(n));
const Admin={tab:"home",D:null,from:today(),to:today(),R:null,
 async start(){app.innerHTML=staffTop()+'<div class="wrap"><div class="tabs" id="at"></div><div id="ac"></div></div>';bindTop();
  $("#at").onclick=e=>{const b=e.target.closest("[data-t]");if(!b)return;this.go(b.dataset.t);};
  if(!this._ps){this._ps=1;window.addEventListener("popstate",()=>{if(view==="admin"&&this.tab!=="home"){this.tab="home";this.show();}});}
  await this.load();this.show();},
 async load(){this.D=await act("admin_data");MENU={settings:this.D.settings,cats:this.D.cats,products:this.D.products,tables:this.D.tables};Theme.apply();},
 go(t){if(t!=="home"&&this.tab==="home")try{history.pushState({a:t},"",location.href);}catch(e){}this.tab=t;this.show();window.scrollTo(0,0);},
 show(){const S=ASEC[this.tab];$("#at").className="acrumb";
  $("#at").innerHTML=S?'<button class="aback" data-t="home">← Bosh sahifa</button><div class="atitle"><span>'+S[0]+'</span><div><b>'+S[1]+'</b><small>'+S[2]+'</small></div></div>':'';
  clearInterval(timer);timer=null;$("#ac").onclick=null;this[S?this.tab:"home"]();},
 /* --- bosh sahifa: hamma bo'limlar jild ko'rinishida --- */
 async home(){const c=$("#ac");const tile=(k,big,sub,badge)=>'<button class="atile" data-t="'+k+'"><span class="ai">'+ASEC[k][0]+'</span><span class="at">'+ASEC[k][1]+'</span><b class="ab">'+big+'</b><small>'+sub+'</small>'+(badge?'<i class="abadge">'+badge+'</i>':'')+'</button>';
  const draw=(R,S,H)=>{const D=this.D,online=D.staff.filter(x=>x.active&&x.last_seen&&mins(x.last_seen)<2).length,na=D.products.filter(p=>!p.available).length,H0=H||{},
    calls=S?S.calls.length:0,pend=S?S.orders.reduce((a,o)=>a+o.items.filter(i=>i.status==="pending").length,0):0,openSum=S?S.orders.reduce((a,o)=>a+o.total,0):0,unas=S?S.orders.filter(o=>!o.waiter_id).length:0,low=(H0.low_stock||[]);
   const nd=new Date(Date.now()+TZ*1000),MO=["yanvar","fevral","mart","aprel","may","iyun","iyul","avgust","sentabr","oktabr","noyabr","dekabr"],WD=["yakshanba","dushanba","seshanba","chorshanba","payshanba","juma","shanba"],rv=H0.reviews||{};
   c.innerHTML='<div class="ahello"><div><small>'+nd.getUTCDate()+'-'+MO[nd.getUTCMonth()]+', '+WD[nd.getUTCDay()]+'</small><b>Bugungi tushum</b></div><div class="money">'+(R?fmt(R.total)+' so‘m':'…')+'</div></div>'+
    (calls||pend||unas||H0.bookings_new||low.length||H0.reviews_bad?'<div class="aalerts">'+(calls?'<button data-t="zal">🔔 '+calls+' ta chaqiruv</button>':'')+(pend?'<button data-t="zal">📱 '+pend+' ta taom tasdiq kutyapti</button>':'')+(unas?'<button data-t="zal">⚠️ '+unas+' ta stolga ofitsiant biriktirilmagan</button>':'')+
     (H0.bookings_new?'<button data-t="bron">📅 '+H0.bookings_new+' ta yangi bron tasdiq kutyapti</button>':'')+(low.length?'<button data-t="ombor">📦 Omborda kam qoldi: '+low.slice(0,3).map(x=>esc(x.name)).join(", ")+(low.length>3?'…':'')+'</button>':'')+(H0.reviews_bad?'<button data-t="fikr">⭐ '+H0.reviews_bad+' ta past baho (oxirgi 24 soat)</button>':'')+'</div>':'')+
    '<h3 class="agrp">Har kuni</h3><div class="agrid">'+
     tile("zal",(S?S.orders.length:"…")+" / "+MENU.tables.length,"ochiq stol · "+fmt(openSum)+" so‘m",calls?calls:"")+
     tile("bron",(H?H0.bookings_today:"…")+" ta","bugungi bronlar",H0.bookings_new||"")+
     tile("nazorat",online+" kishi","hozir tizimda"+(H?" · "+H0.on_shift+" smenada":""))+'</div>'+
    '<h3 class="agrp">Pul</h3><div class="agrid">'+
     tile("bugun",R?fmt(R.total):"…",(R?R.cheks:"…")+" ta chek · o‘rtacha "+(R?fmt(R.avg):"…"))+
     tile("xarajat",H?fmt((R?R.total:0)-H0.exp_today):"…","bugungi sof foyda · xarajat "+(H?fmt(H0.exp_today):"…"))+
     tile("smena",H?fmt(H0.tips_today):"…","bugungi choychaqa")+'</div>'+
    '<h3 class="agrp">Menyu va ombor</h3><div class="agrid">'+
     tile("menyu",D.products.length+" ta taom",D.cats.length+" bo‘lim"+(na?" · "+na+" ta tugagan":""))+
     tile("ombor",(H?H0.stock_n:"…")+" ta mahsulot",low.length?low.length+" ta kam qoldi":"hammasi yetarli",low.length||"")+
     tile("stol",MENU.tables.length+" ta stol","QR kodlarni chop etish")+'</div>'+
    '<h3 class="agrp">Mijozlar</h3><div class="agrid">'+
     tile("mijoz",(H?H0.customers:"…")+" ta","doimiy mijoz")+
     tile("fikr",rv.n?(Math.round(rv.a*10)/10)+" ★":"—",(rv.n||0)+" ta fikr (30 kun)",H0.reviews_bad||"")+'</div>'+
    '<h3 class="agrp">Boshqaruv</h3><div class="agrid">'+
     tile("xodim",D.staff.filter(x=>x.active).length+" ta ishchi",D.staff.filter(x=>x.active&&x.role==="waiter").length+" ofitsiant · "+D.staff.filter(x=>x.active&&x.role==="kitchen").length+" oshpaz")+
     tile("sozlama","Sozlash","logotip, fon, rang, bonus, Telegram")+'</div>'+
    '<h3 class="agrp">Tez o‘tish</h3><div class="alinks"><a href="'+link("")+'" target="_blank" rel="noopener">👁 Mehmon menyusi</a><a href="'+link("ofitsiant")+'">🧑‍🍳 Ofitsiant paneli</a><a href="'+link("oshxona")+'">🔥 Oshxona ekrani</a></div>';};
  draw(null,null,null);c.onclick=e=>{const b=e.target.closest("[data-t]");if(b)this.go(b.dataset.t);};
  const upd=async()=>{if(this.tab!=="home")return;try{const [R,S,H]=await Promise.all([api("report",{from:today(),to:today()}),api("state"),api("home")]);if(this.tab==="home")draw(R,S,H);}catch(e){}};
  await upd();timer=setInterval(upd,15000);},
 /* --- hisobot --- */
 async bugun(){const c=$("#ac");
  c.innerHTML='<div class="row" style="margin-bottom:12px"><div class="filters" id="per" style="margin:0">'+[["d","Bugun"],["y","Kecha"],["w","7 kun"],["m","Shu oy"]].map(([k,n])=>'<button data-p="'+k+'">'+n+'</button>').join("")+'</div>'+
   '<input type="date" id="f1" value="'+this.from+'" style="width:auto"><input type="date" id="f2" value="'+this.to+'" style="width:auto"><button class="btn sm light" id="csv">Excel (CSV)</button></div><div id="rep"><div class="empty">Yuklanmoqda...</div></div>';
  $("#per").onclick=e=>{const b=e.target.closest("button");if(!b)return;const t=Math.floor(Date.now()/1000),D=86400;
   if(b.dataset.p==="d"){this.from=this.to=today();}if(b.dataset.p==="y"){this.from=this.to=dstr(t-D);}if(b.dataset.p==="w"){this.from=dstr(t-6*D);this.to=today();}if(b.dataset.p==="m"){this.to=today();this.from=today().slice(0,8)+"01";}
   $("#f1").value=this.from;$("#f2").value=this.to;this.rep();};
  $("#f1").onchange=$("#f2").onchange=()=>{this.from=$("#f1").value||today();this.to=$("#f2").value||this.from;if(this.to<this.from)[this.from,this.to]=[this.to,this.from];this.rep();};
  $("#csv").onclick=async()=>{try{const t=await api("export_csv",{from:this.from,to:this.to});const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="baxt-karvon-"+this.from+"_"+this.to+".csv";document.body.append(a);a.click();a.remove();}catch(e){toast(e.message,true);}};
  await this.rep();timer=setInterval(()=>{if(this.tab==="bugun"&&this.to===today())this.rep(true);},30000);},
 async rep(quiet){let R,S;try{[R,S]=await Promise.all([api("report",{from:this.from,to:this.to}),api("state")]);}catch(e){if(!quiet)toast(e.message,true);return;}
  this.R=R;const openSum=S.orders.reduce((a,o)=>a+o.total,0),mx=a=>Math.max(1,...a);
  const pays=Object.entries(R.pays),pm=mx(pays.map(x=>x[1])),tops=R.top.slice(0,10),tm=mx(tops.map(x=>x.sum)),hm_=mx(R.hours);
  const per=this.from===this.to?this.from:this.from+" — "+this.to;
  $("#rep").innerHTML='<div class="kpis"><div class="kpi main"><small>Tushum · '+esc(per)+'</small><b>'+fmt(R.total)+' so‘m</b></div><div class="kpi"><small>Cheklar</small><b>'+R.cheks+'</b></div>'+
   '<div class="kpi"><small>O‘rtacha chek</small><b>'+fmt(R.avg)+'</b></div><div class="kpi"><small>Mehmonlar</small><b>'+R.guests+'</b></div>'+
   '<div class="kpi"><small>Hozir ochiq stollar</small><b>'+S.orders.length+' · '+fmt(openSum)+'</b></div><div class="kpi"><small>Xizmat haqi</small><b>'+fmt(R.service)+'</b></div>'+
   '<div class="kpi"><small>Chegirmalar</small><b>'+fmt(R.discount)+'</b></div><div class="kpi"><small>Bekor qilingan taomlar</small><b style="color:'+(R.canceled?"var(--bad)":"inherit")+'">'+fmt(R.canceled)+'</b></div></div>'+
   '<div class="cols"><div class="panel"><h3>To‘lov turlari</h3>'+(pays.length?pays.map(([k,v])=>'<div class="bar"><span>'+esc(PAYN[k]||k)+'</span><i style="width:'+(v/pm*100)+'%"></i><b>'+fmt(v)+'</b></div>').join(""):'<div class="mut">Hali yo‘q</div>')+'</div>'+
   '<div class="panel"><h3>Ofitsiantlar</h3><div class="scroll"><table class="t"><tr><th>Ism</th><th class="r">Cheklar</th><th class="r">Savdo</th><th class="r">Xizmat haqi</th></tr>'+(Object.entries(R.waiters).map(([n,w])=>'<tr><td>'+esc(n)+'</td><td class="r">'+w.cheks+'</td><td class="r">'+fmt(w.sum)+'</td><td class="r">'+fmt(w.service)+'</td></tr>').join("")||'<tr><td colspan="4" class="mut">Hali yo‘q</td></tr>')+'</table></div></div></div>'+
   '<div class="cols"><div class="panel"><h3>Eng ko‘p sotilgan taomlar</h3>'+(tops.length?tops.map(x=>'<div class="bar"><span>'+esc(x.name)+' <small class="mut">×'+x.qty+'</small></span><i style="width:'+(x.sum/tm*100)+'%;background:var(--ac)"></i><b>'+fmt(x.sum)+'</b></div>').join(""):'<div class="mut">Hali yo‘q</div>')+'</div>'+
   '<div class="panel"><h3>Soatlar bo‘yicha tushum</h3><div class="hours">'+R.hours.map((v,i)=>'<div title="'+i+':00 · '+fmt(v)+'" style="height:'+(v/hm_*100)+'%"></div>').join("")+'</div><div class="hrl">'+R.hours.map((v,i)=>'<span>'+(i%3?"":i)+'</span>').join("")+'</div></div></div>'+
   '<div class="panel"><h3>Yopilgan cheklar ('+R.cheks+')</h3>'+(R.cheks>50?'<p class="mut" style="font-size:13px">Oxirgi 50 tasi. Hammasi Excel (CSV) faylida.</p>':'')+'<div class="scroll"><table class="t"><tr><th>№</th><th>Stol</th><th>Ofitsiant</th><th>Vaqt</th><th>To‘lov</th><th class="r">Jami</th><th></th></tr>'+
   (R.orders.slice(-50).reverse().map(o=>'<tr><td>'+o.id+'</td><td>'+esc(o.table)+'</td><td>'+esc(o.waiter)+'</td><td>'+(this.from===this.to?"":dstr(o.closed).slice(5)+" ")+hm(o.opened)+'–'+hm(o.closed)+'</td><td>'+esc(PAYN[o.pay]||o.pay)+'</td><td class="r money">'+fmt(o.total)+'</td><td><button class="btn sm light" data-ord="'+o.id+'">Chek</button></td></tr>').join("")||'<tr><td colspan="7" class="mut">Bu davrda yopilgan chek yo‘q</td></tr>')+'</table></div></div>';
  $("#rep").onclick=async e=>{const b=e.target.closest("[data-ord]");if(b){try{const o=await api("order_get",{id:+b.dataset.ord});printReceipt(o,true);}catch(err){toast(err.message,true);}}};},
 /* --- zal --- */
 zal(){$("#ac").innerHTML='<div class="row" style="margin-bottom:12px"><a class="btn" href="'+link("ofitsiant")+'">Ofitsiant paneli</a><a class="btn light" href="'+link("oshxona")+'">Oshxona ekrani</a><a class="btn light" href="'+link("")+'" target="_blank" rel="noopener">Mehmon menyusi</a></div><div id="zl"></div>';
  const draw=async()=>{try{const S=await api("state");const sum=S.orders.reduce((a,o)=>a+o.total,0);
   $("#zl").innerHTML='<div class="kpis"><div class="kpi main"><small>Ochiq stollar</small><b>'+S.orders.length+' / '+MENU.tables.length+'</b></div><div class="kpi"><small>Ochiq cheklar summasi</small><b>'+fmt(sum)+'</b></div><div class="kpi"><small>Chaqiruvlar</small><b>'+S.calls.length+'</b></div></div>'+
    '<p class="mut" style="font-size:13px;margin:4px 0 8px">Band stolni bossangiz, uni boshqa ofitsiantga biriktira olasiz.</p><div class="tables">'+MENU.tables.map(t=>{const o=S.orders.find(x=>x.table_id===t.id);return '<div class="tbl'+(o?" busy":"")+'"'+(o?' data-zo="'+o.id+'" role="button" tabindex="0"':'')+'><span class="n">'+esc(t.name)+'</span>'+(o?'<span class="money">'+fmt(o.total)+'</span><small>'+esc(o.waiter||"—")+' · '+mins(o.opened)+' daq · '+o.items.filter(i=>i.status!=="canceled").length+' taom</small>':'<small>Bo‘sh</small>')+'</div>';}).join("")+'</div>';}catch(e){}};
  draw();timer=setInterval(draw,6000);
  $("#zl").onclick=async e=>{const b=e.target.closest("[data-zo]");if(!b)return;const S=await api("state"),o=S.orders.find(x=>x.id===+b.dataset.zo);if(!o)return;
   const ws=this.D.staff.filter(x=>x.active&&(x.role==="waiter"||x.role==="admin"));
   const sh=sheet('<div class="row"><h2 class="sp">Stol '+esc(o.table)+'</h2><button class="x" data-close>×</button></div><p class="mut">Hozir: '+esc(o.waiter||"hech kim biriktirilmagan")+' · '+fmt(o.total)+' so‘m · '+mins(o.opened)+' daq</p>'+
    '<div style="margin-top:8px">'+o.items.filter(i=>i.status!=="canceled").map(i=>'<div class="line"><span class="sp">'+esc(i.name)+' × '+i.qty+'</span><span class="chip '+i.status+'">'+ST[i.status]+'</span></div>').join("")+'</div>'+
    '<label class="f">Qaysi ofitsiant xizmat qilsin?</label><div class="row">'+ws.map(w=>'<button class="btn '+(w.id===o.waiter_id?"":"light")+'" data-w="'+w.id+'" style="flex:1 1 40%">'+esc(w.name)+'</button>').join("")+'</div>');
   sh.el.addEventListener("click",async ev=>{const w=ev.target.closest("[data-w]");if(!w)return;try{await act("order_set",{order_id:o.id,waiter_id:+w.dataset.w},"Biriktirildi");sh.close();draw();}catch(err){}});};},
 /* --- ishchilar nazorati --- */
 async nazorat(){const c=$("#ac");this.nf=this.nf||today();this.nt=this.nt||today();
  c.innerHTML='<div class="row" style="margin-bottom:12px"><div class="filters" id="nper" style="margin:0">'+[["d","Bugun"],["y","Kecha"],["w","7 kun"],["m","Shu oy"]].map(([k,n])=>'<button data-p="'+k+'">'+n+'</button>').join("")+'</div><input type="date" id="n1" value="'+this.nf+'" style="width:auto"><input type="date" id="n2" value="'+this.nt+'" style="width:auto"></div><div id="nz"><div class="empty">Yuklanmoqda...</div></div>';
  $("#nper").onclick=e=>{const b=e.target.closest("button");if(!b)return;const t=Math.floor(Date.now()/1000),D=86400,p=b.dataset.p;
   if(p==="d")this.nf=this.nt=today();if(p==="y")this.nf=this.nt=dstr(t-D);if(p==="w"){this.nf=dstr(t-6*D);this.nt=today();}if(p==="m"){this.nt=today();this.nf=today().slice(0,8)+"01";}
   $("#n1").value=this.nf;$("#n2").value=this.nt;this.nzDraw();};
  $("#n1").onchange=$("#n2").onchange=()=>{this.nf=$("#n1").value||today();this.nt=$("#n2").value||this.nf;if(this.nt<this.nf)[this.nf,this.nt]=[this.nt,this.nf];this.nzDraw();};
  $("#nz").onclick=e=>{const b=e.target.closest("[data-lw]");if(b){this.lw=+b.dataset.lw||0;this.nzLog();}};
  $("#nz").onchange=e=>{if(e.target.id==="lw"){this.lw=+e.target.value||0;this.logAll=false;this.nzLog();}};
  await this.nzDraw();timer=setInterval(()=>{if(this.tab==="nazorat")this.nzDraw(true);},20000);},
 async nzDraw(quiet){let T;try{T=await api("team",{from:this.nf,to:this.nt});}catch(e){if(!quiet)toast(e.message,true);return;}
  const ago=t=>{if(!t)return "hali kirmagan";const m=mins(t);return m<2?"hozir":m<60?m+" daq oldin":m<1440?Math.floor(m/60)+" soat oldin":dstr(t);};
  const W=T.staff.filter(s=>s.role==="waiter"&&s.active),K=T.staff.filter(s=>s.role==="kitchen"&&s.active),mxS=Math.max(1,...W.map(s=>s.sum)),mxK=Math.max(1,...K.map(s=>s.cooked));
  const per=this.nf===this.nt?this.nf:this.nf+" — "+this.nt;
  const live=T.staff.filter(s=>s.active).map(s=>{let doing="";
   if(s.role==="waiter")doing=s.now_tables.length?s.now_tables.map(t=>'<span class="chip new" style="margin:2px">Stol '+esc(t.table)+' · '+fmt(t.total)+(t.ready?' · '+t.ready+' tayyor':'')+'</span>').join(""):'<span class="mut">Ochiq stoli yo‘q</span>';
   else if(s.role==="kitchen")doing=s.now_cooking.length?s.now_cooking.map(i=>'<span class="chip cooking" style="margin:2px">'+esc(i.name)+' ×'+i.qty+' · stol '+esc(i.table_name)+' · '+mins(i.cook_at)+' daq</span>').join(""):'<span class="mut">Hozir taom tayyorlamayapti</span>';
   else doing='<span class="mut">Boshqaruv</span>';
   return '<div class="wk"><div class="row" style="gap:8px"><i class="dot'+(s.online?" on":"")+'" title="'+(s.online?"Hozir tizimda":"Tizimda emas")+'"></i><b>'+esc(s.name)+'</b><small class="mut">'+ROLEN[s.role]+(s.role==="kitchen"?' · '+esc((s.stations||"mangal,oshxona,bar").split(",").map(x=>STN[x]).join(", ")):'')+'</small><span class="sp"></span><small class="mut">'+ago(s.last_seen)+'</small></div>'+
    '<div style="margin-top:6px">'+doing+'</div>'+(s.last_action?'<div class="mut" style="font-size:12px;margin-top:4px">Oxirgi ish: '+esc(s.last_action.act==="kirdi"?"tizimga kirdi":s.last_action.act==="chiqdi"?"tizimdan chiqdi":s.last_action.detail||s.last_action.act)+' · '+hm(s.last_action.ts)+'</div>':'')+'</div>';}).join("");
  const tnames=Object.keys(T.tables).sort((a,b)=>(+a||1e9)-(+b||1e9)||a.localeCompare(b)),wcols=W.filter(w=>tnames.some(t=>T.tables[t][w.id]));
  $("#nz").innerHTML=(T.unassigned?'<div class="alert pend"><span style="font-size:22px">⚠️</span><div class="sp"><b>'+T.unassigned+' ta stolga ofitsiant biriktirilmagan</b><div class="mut" style="font-size:13px">"Zal" bo‘limida stolni bosib, ofitsiant biriktiring.</div></div></div>':'')+
   '<div class="panel"><h3>Hozir kim nima qilyapti</h3><div class="wks">'+live+'</div></div>'+
   '<div class="cols"><div class="panel"><h3>Ofitsiantlar · '+esc(per)+'</h3><div class="scroll"><table class="t"><tr><th>Ism</th><th class="r">Cheklar</th><th class="r">Savdo</th><th class="r">O‘rtacha</th><th class="r">Mehmon</th><th class="r">Stollar</th><th class="r">Keltirdi</th><th class="r">Bekor</th></tr>'+
    (W.sort((a,b)=>b.sum-a.sum).map((s,i)=>'<tr><td>'+(i===0&&s.sum?'🏆 ':'')+'<b>'+esc(s.name)+'</b><div class="mini"><i style="width:'+(s.sum/mxS*100)+'%"></i></div></td><td class="r">'+s.cheks+'</td><td class="r money">'+fmt(s.sum)+'</td><td class="r">'+fmt(s.avg)+'</td><td class="r">'+s.guests+'</td><td class="r">'+s.tables_served+'</td><td class="r">'+s.served+'</td><td class="r"'+(s.cancels?' style="color:var(--bad)"':'')+'>'+s.cancels+'</td></tr>').join("")||'<tr><td colspan="8" class="mut">Ofitsiant yo‘q</td></tr>')+'</table></div></div>'+
   '<div class="panel"><h3>Oshpazlar · '+esc(per)+'</h3><div class="scroll"><table class="t"><tr><th>Ism</th><th>Bo‘lim</th><th class="r">Tayyorladi</th><th class="r">O‘rtacha vaqt</th></tr>'+
    (K.sort((a,b)=>b.cooked-a.cooked).map(s=>'<tr><td><b>'+esc(s.name)+'</b><div class="mini"><i style="width:'+(s.cooked/mxK*100)+'%;background:var(--ac)"></i></div></td><td>'+esc((s.stations||"mangal,oshxona,bar").split(",").map(x=>STN[x]).join(", "))+'</td><td class="r">'+s.cooked+' ta</td><td class="r">'+(s.cooked?s.avg_cook+' daq':'—')+'</td></tr>').join("")||'<tr><td colspan="4" class="mut">Oshpaz yo‘q</td></tr>')+'</table></div></div></div>'+
   '<div class="panel"><h3>Qaysi stolga qaysi ofitsiant borgan (yopilgan cheklar soni)</h3>'+(tnames.length&&wcols.length?'<div class="scroll"><table class="t"><tr><th>Stol</th>'+wcols.map(w=>'<th class="r">'+esc(w.name)+'</th>').join("")+'</tr>'+
    tnames.map(t=>'<tr><td>Stol '+esc(t)+'</td>'+wcols.map(w=>{const n=T.tables[t][w.id]||0;return '<td class="r">'+(n?'<b>'+n+'</b>':'<span class="mut">·</span>')+'</td>';}).join("")+'</tr>').join("")+'</table></div>':'<div class="mut">Bu davrda yopilgan chek yo‘q</div>')+'</div>'+
   '<div class="panel"><div class="row"><h3 class="sp" style="margin:0">Faoliyat jurnali</h3><select id="lw" style="width:auto"><option value="0">Hamma ishchilar</option>'+T.staff.map(s=>'<option value="'+s.id+'"'+(this.lw===s.id?" selected":"")+'>'+esc(s.name)+'</option>').join("")+'</select></div><div id="lg" style="margin-top:8px"></div></div>';
  this.nzLog();},
 async nzLog(){let L;try{L=await api("log",{from:this.nf,to:this.nt,staff_id:this.lw||0});}catch(e){return;}const box=$("#lg");if(!box)return;
  const IC={kirdi:"🔑",chiqdi:"🚪",buyurtma:"📝",tasdiqladi:"✔️",boshladi:"🔥",tayyor:"✅",keltirdi:"🍽",bekor:"✖️",yopdi:"💰",chegirma:"🏷",biriktirdi:"👤","ko'chirdi":"↔️",chaqiruv:"🔔",menyu:"📋",ishchi:"🧑‍💼",sozlama:"⚙️"};
  const all=L.length,show=this.logAll?L:L.slice(0,40);
  box.innerHTML=L.length?'<div class="logl">'+show.map(l=>'<div><span class="tm">'+(this.nf===this.nt?"":dstr(l.ts).slice(5)+" ")+hm(l.ts)+'</span><span>'+(IC[l.act]||"•")+'</span><b>'+esc(l.name||"—")+'</b><span class="sp">'+esc(l.act==="kirdi"?"tizimga kirdi":l.act==="chiqdi"?"tizimdan chiqdi":l.detail||l.act)+'</span></div>').join("")+'</div>'+(all>show.length?'<button class="btn light w" id="lmore" style="margin-top:10px">Yana ko‘rsatish ('+(all-show.length)+' ta)</button>':''):'<div class="mut">Bu davrda yozuv yo‘q</div>';
  const mb=$("#lmore");if(mb)mb.onclick=()=>{this.logAll=true;this.nzLog();};},
 /* --- menyu --- */
 menyu(){const D=this.D;this.mc=this.mc||0;this.mq=this.mq||"";
  $("#ac").innerHTML='<div class="row" style="margin-bottom:10px"><button class="btn ac" id="np">+ Yangi taom</button><button class="btn light" id="nc">+ Yangi bo‘lim</button><span class="sp"></span><a class="btn light" href="'+link("")+'" target="_blank" rel="noopener">👁 Mehmon ko‘rinishi</a></div>'+
   '<div class="gx-search" style="margin:0 0 10px"><svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg><input id="mq" type="search" placeholder="Taom qidirish..." value="'+esc(this.mq)+'"></div>'+
   '<div class="filters" id="mcf"><button data-mc="0" class="'+(this.mc?"":"on")+'">Hammasi ('+D.products.length+')</button>'+D.cats.map(c=>'<button data-mc="'+c.id+'" class="'+(this.mc===c.id?"on":"")+'">'+esc(c.uz)+' ('+D.products.filter(p=>p.cat_id===c.id).length+')</button>').join("")+'</div><div id="ml"></div>'+
   '<p class="hint" style="margin-top:10px">Narxni shu yerning o‘zida o‘zgartirib, Enter yoki ✓ bosing. Rasm, nom va tavsif uchun "Tahrirlash"ni bosing. Tugmacha o‘chiq bo‘lsa, mehmonlarga "Tugagan" deb ko‘rinadi.</p>';
  const draw=()=>{const q=this.mq.toLowerCase(),cats=D.cats.filter(c=>!this.mc||c.id===this.mc);
   $("#ml").innerHTML=cats.map(c=>{const ps=D.products.filter(p=>p.cat_id===c.id&&(!q||(p.uz+" "+p.ru).toLowerCase().includes(q)));if(q&&!ps.length)return"";
    return '<div class="panel"><div class="row" style="margin-bottom:10px"><h3 class="sp" style="margin:0">'+esc(c.uz)+' <small class="mut" style="font:600 12px Manrope">'+STN[c.station]+' · '+ps.length+' ta</small></h3><button class="btn sm light" data-ec="'+c.id+'">Bo‘limni tahrirlash</button><button class="btn sm ac" data-npc="'+c.id+'">+ Taom</button></div>'+
     '<div class="mgrid">'+ps.map(p=>'<div class="mcard'+(p.available?"":" off")+'"><div class="gx-ph">'+pic(p.img,420,ICON[c.icon]||ICON.qozon)+'</div><div class="bd"><b>'+esc(p.uz)+'</b>'+
      '<div class="pr"><input type="number" inputmode="numeric" value="'+p.price+'" data-pp="'+p.id+'" aria-label="Narx"><span class="mut" style="font-size:12px">so‘m</span><button class="btn sm light" data-ps="'+p.id+'" title="Narxni saqlash">✓</button></div>'+
      '<div class="row"><button class="sw'+(p.available?" on":"")+'" data-tg="'+p.id+'" aria-label="Bor yoki tugagan"></button><small class="mut sp">'+(p.available?"Bor":"Tugagan")+'</small><button class="btn sm light" data-ep="'+p.id+'">Tahrirlash</button></div></div></div>').join("")+
     (ps.length?'':'<div class="mut">Bu bo‘limda taom yo‘q</div>')+'</div></div>';}).join("")||'<div class="empty">Topilmadi</div>';};
  draw();
  $("#np").onclick=()=>this.editP({cat_id:this.mc||(D.cats[0]&&D.cats[0].id)});$("#nc").onclick=()=>this.editC({});
  $("#mq").oninput=e=>{this.mq=e.target.value.trim();draw();};
  const savePrice=async id=>{const i=$('[data-pp="'+id+'"]'),p=D.products.find(x=>x.id===id),v=+i.value;if(!(v>0))return toast("Narxni to‘g‘ri yozing",true);if(v===p.price)return;
   try{await act("save_product",Object.assign({},p,{price:v,available:!!p.available}),"Narx saqlandi: "+fmt(v)+" so‘m");p.price=v;}catch(e){}};
  $("#ac").onkeydown=e=>{if(e.key==="Enter"&&e.target.dataset.pp)savePrice(+e.target.dataset.pp);};
  $("#ac").onclick=async e=>{const b=e.target.closest("button");if(!b)return;
   if(b.dataset.mc!=null){this.mc=+b.dataset.mc;this.menyu();return;}
   if(b.dataset.ps)return savePrice(+b.dataset.ps);
   if(b.dataset.tg){await act("toggle_product",{id:+b.dataset.tg});await this.load();this.menyu();}
   if(b.dataset.npc)this.editP({cat_id:+b.dataset.npc});
   if(b.dataset.ep)this.editP(D.products.find(p=>p.id===+b.dataset.ep));if(b.dataset.ec)this.editC(D.cats.find(c=>c.id===+b.dataset.ec));};},
 editC(c){const s=sheet('<div class="row"><h2 class="sp">'+(c.id?"Bo‘limni tahrirlash":"Yangi bo‘lim")+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">Bo‘lim nomi</label><input id="cu" value="'+esc(c.uz||"")+'" placeholder="Masalan: Shashliklar">'+
   '<label class="f">Qayerda tayyorlanadi (buyurtma shu oshpazga boradi)</label><div class="seg" id="cs">'+Object.keys(STN).map(k=>'<button type="button" data-st="'+k+'" class="'+((c.station||"oshxona")===k?"on":"")+'">'+STN[k]+'</button>').join("")+'</div>'+
   '<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Qo‘shimcha: ruscha va inglizcha nom, belgi, tartib</summary><label class="f">Ruscha nomi</label><input id="cr" value="'+esc(c.ru||"")+'"><label class="f">Inglizcha nomi</label><input id="ce" value="'+esc(c.en||"")+'">'+
   '<label class="f">Belgi (rasmi yo‘q taomlarda ko‘rinadi)</label><div class="row" id="ci">'+Object.keys(ICON).map(k=>'<button type="button" data-ic="'+k+'" class="btn light'+(c.icon===k?" ac":"")+'" style="width:52px;height:52px;padding:6px">'+ICON[k]+'</button>').join("")+'</div>'+
   '<label class="f">Tartib raqami (kichigi oldin chiqadi)</label><input id="co" type="number" value="'+(c.sort||0)+'"></details>'+
   '<button class="btn w" id="csave" style="margin-top:14px">Saqlash</button>'+(c.id?'<button class="btn bad w" id="cdel" style="margin-top:8px">Bo‘limni o‘chirish</button>':''));
  let st=c.station||"oshxona",ic=c.icon||"qozon";
  s.el.addEventListener("click",async e=>{const v=id=>s.el.querySelector(id).value;const sb=e.target.closest("[data-st]");if(sb){st=sb.dataset.st;s.el.querySelectorAll("[data-st]").forEach(x=>x.classList.toggle("on",x===sb));return;}
   const ib=e.target.closest("[data-ic]");if(ib){ic=ib.dataset.ic;s.el.querySelectorAll("[data-ic]").forEach(x=>x.classList.toggle("ac",x===ib));return;}
   if(e.target.id==="csave"){try{await act("save_cat",{id:c.id,uz:v("#cu"),ru:v("#cr"),en:v("#ce"),station:st,icon:ic,sort:+v("#co")},"Saqlandi");s.close();await this.load();this.menyu();}catch(err){}}
   if(e.target.id==="cdel"&&confirm("Bo‘limni o‘chirasizmi?")){try{await act("del_cat",{id:c.id},"O‘chirildi");s.close();await this.load();this.menyu();}catch(err){}}});},
 editP(p){const D=this.D,tags=(p.tags||"").split(",");let img=p.img||"";
  const s=sheet('<div class="row"><h2 class="sp">'+(p.id?"Taomni tahrirlash":"Yangi taom")+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">Rasm</label><div class="imgpick"><div class="prev" id="pimg"></div><div class="acts"><label class="btn ac" style="cursor:pointer">📷 Galereyadan yuklash<input type="file" id="pf" accept="image/*" hidden></label><button type="button" class="btn light" id="plib">🖼 Tayyor rasmlardan tanlash</button><button type="button" class="btn light sm" id="pix">Rasmni olib tashlash</button></div></div><div id="libw" class="hide"><div class="lib" id="lib"></div></div>'+
   '<label class="f">Taom nomi</label><input id="pu" value="'+esc(p.uz||"")+'" placeholder="Masalan: Mol go‘shti shashlik">'+
   '<div class="row"><div class="sp"><label class="f">Narxi (so‘m)</label><input id="pp" type="number" inputmode="numeric" value="'+(p.price||"")+'" placeholder="25000" style="font-weight:800;font-size:18px"></div><div style="flex:0 0 140px"><label class="f">Nima uchun narx</label><select id="pn">'+[["six","1 six"],["porsiya","1 porsiya"],["dona","1 dona"],["choynak","1 choynak"],["kg","1 kg"]].map(([u,n])=>'<option value="'+u+'"'+(p.unit===u?" selected":"")+'>'+n+'</option>').join("")+'</select></div></div>'+
   '<label class="f">Bo‘lim</label><select id="pc">'+D.cats.map(c=>'<option value="'+c.id+'"'+(p.cat_id===c.id?" selected":"")+'>'+esc(c.uz)+'</option>').join("")+'</select>'+
   '<label class="f">Qisqa tavsif (mehmon ko‘radi)</label><input id="pdu" value="'+esc(p.duz||"")+'" placeholder="Masalan: yumshoq mol go‘shti, piyoz bilan">'+
   '<label class="f">Belgilar</label><div class="row">'+[["top","⭐ Ko‘p so‘raladi"],["new","Yangi"],["hot","🌶 Achchiq"],["veg","🥗 Vegetarian"]].map(([k,n])=>'<label class="chip" style="padding:9px 12px;cursor:pointer"><input type="checkbox" value="'+k+'" class="ptag" style="width:auto"'+(tags.includes(k)?" checked":"")+'> '+n+'</label>').join("")+'</div>'+
   '<p class="hint">"Ko‘p so‘raladi" belgisi bor taomlar menyuning tepasida alohida ko‘rinadi.</p>'+
   '<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Ruscha va inglizcha nom (ixtiyoriy)</summary><p class="mut" style="font-size:12.5px;margin:6px 0 0">Kirillcha menyu o‘zbekcha nomdan o‘zi yoziladi. Ruscha yoki inglizcha bo‘sh qolsa, o‘zbekcha nom ko‘rinadi.</p><label class="f">Ruscha nomi</label><input id="pr" value="'+esc(p.ru||"")+'"><label class="f">Ruscha tavsif</label><input id="pdr" value="'+esc(p.dru||"")+'"><label class="f">Inglizcha nomi</label><input id="pe" value="'+esc(p.en||"")+'"><label class="f">Inglizcha tavsif</label><input id="pde" value="'+esc(p.den||"")+'"><label class="f">Tartib raqami</label><input id="po" type="number" value="'+(p.sort||0)+'"></details>'+
   '<label class="f" style="display:flex;gap:8px;align-items:center;margin-top:14px"><input type="checkbox" id="pa" style="width:auto"'+(p.id&&!p.available?"":" checked")+'> Hozir bor (o‘chirsangiz, "Tugagan" bo‘ladi)</label>'+
   '<button class="btn w" id="psave" style="margin-top:14px">Saqlash</button>'+(p.id?'<button class="btn bad w" id="pdel" style="margin-top:8px">Taomni o‘chirish</button>':''));
  const showImg=()=>{s.el.querySelector("#pimg").innerHTML=img?'<img src="'+esc(IMG(img,300))+'" alt="">':'Rasm yo‘q';};showImg();
  s.el.addEventListener("change",e=>{if(e.target.id!=="pf")return;const f=e.target.files[0];if(!f)return;
   shrinkImg(f,1200,.82).then(u=>{img=u;showImg();}).catch(()=>toast("Rasmni ochib bo‘lmadi",true));});
  s.el.addEventListener("click",async e=>{const v=id=>s.el.querySelector(id).value;
   if(e.target.id==="plib"){const w=s.el.querySelector("#libw");w.classList.toggle("hide");s.el.querySelector("#lib").innerHTML=(D.library||[]).map(x=>'<button type="button" data-li="'+esc(x.url)+'" class="'+(x.url===img?"on":"")+'" style="background-image:url(\''+esc(IMG(x.url,200))+'\')"><span>'+esc(x.name)+'</span></button>').join("");return;}
   const li=e.target.closest("[data-li]");if(li){img=li.dataset.li;showImg();s.el.querySelectorAll("[data-li]").forEach(x=>x.classList.toggle("on",x===li));return;}
   if(e.target.id==="pix"){img="";showImg();}
   if(e.target.id==="psave"){const tg=[...s.el.querySelectorAll(".ptag:checked")].map(x=>x.value).join(",");e.target.disabled=true;
    try{await act("save_product",{id:p.id,cat_id:+v("#pc"),uz:v("#pu"),ru:v("#pr"),duz:v("#pdu"),dru:v("#pdr"),en:v("#pe"),den:v("#pde"),price:+v("#pp"),unit:v("#pn"),tags:tg,img,available:s.el.querySelector("#pa").checked,sort:+v("#po")},"Saqlandi");s.close();await this.load();this.menyu();}catch(err){e.target.disabled=false;}}
   if(e.target.id==="pdel"&&confirm("Taomni o‘chirasizmi?")){try{await act("del_product",{id:p.id},"O‘chirildi");s.close();await this.load();this.menyu();}catch(err){}}});},
 /* --- stollar va QR --- */
 stol(){const D=this.D,base=location.origin+location.pathname.replace(/(ofitsiant|oshxona|admin)\/?$/,"");
  $("#ac").innerHTML='<div class="cols"><div class="panel"><h3>Stollar</h3><p class="mut" style="font-size:13px">Har qatorga bitta stol nomi. Masalan: 1, 2, 3 yoki Supa 1, VIP xona.</p><textarea id="tn" rows="10">'+esc(D.all_tables.filter(t=>t.active).map(t=>t.name).join("\n"))+'</textarea>'+
   '<div class="row" style="margin-top:8px"><input id="tc" type="number" min="1" max="200" placeholder="Soni" style="width:100px"><button class="btn sm light" id="tgen">1 dan N gacha yozish</button><span class="sp"></span><button class="btn" id="tsave">Saqlash</button></div></div>'+
   '<div class="panel"><h3>QR kodlar</h3><p class="mut" style="font-size:13px">Har stolning o‘z maxfiy QR kodi bor. Mehmon menyuga faqat shu kodni skanerlab kiradi, oddiy manzil bilan menyu ochilmaydi. Chop etib har stolga o‘zinikini qo‘ying.</p><label class="f">Sayt manzili</label><input id="qb" value="'+esc(base)+'"><button class="btn w" id="qp" style="margin-top:10px">🖨 Hammasini chop etish</button>'+
   '<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">QR kod yo‘qolsa yoki kimdir rasmga olib ketsa</summary><p class="mut" style="font-size:13px">Yangi kod yaratilsa, eski QR kod ishlamay qoladi. Keyin yangisini chop etib stolga qo‘yish kerak.</p><button class="btn sm danger" id="qnew">Hamma stollar kodini yangilash</button></details></div></div><div class="qcards" id="qc"></div>';
  const codeOf=t=>(D.all_tables.find(x=>x.id===t.id)||{}).code||"";
  const cards=()=>{const b=$("#qb").value.trim();return MENU.tables.map(t=>{const url=b+(b.includes("?")?"&":"?")+"t="+encodeURIComponent(codeOf(t));const q=qrcode(0,"M");q.addData(url);q.make();
   const num=/^\d+$/.test(t.name);return '<div class="qcard"><div class="notr">'+LOGO+'<b>'+esc(MENU.settings.name)+'</b>'+q.createSvgTag({cellSize:4,margin:2,scalable:true}).replace("<svg ",'<svg class="q" ')+'<div class="qnum">'+esc(num?t.name+"-STOL":t.name)+'</div><div class="qsub">'+(num?'Стол '+esc(t.name)+' · Table '+esc(t.name):'Стол · Table')+'</div><small>Menyu va buyurtma uchun skanerlang</small><small>Сканируйте для меню и заказа · Scan for menu</small></div><a class="qopen noprint" href="'+esc(url)+'" target="_blank" rel="noopener">Ochib ko‘rish ↗</a><button class="qone noprint" data-q="'+t.id+'">↻ Yangi kod</button></div>';}).join("");};
  const draw=()=>{$("#qc").innerHTML=cards();};draw();$("#qb").oninput=draw;
  const regen=async ids=>{try{await act("new_codes",{ids},"Yangi QR kod tayyor. Uni chop etib stolga qo‘ying.");await this.load();this.stol();}catch(e){}};
  $("#qnew").onclick=()=>{if(confirm("Hamma stollar uchun yangi QR kod yaratilsinmi? Eski kodlar ishlamay qoladi."))regen([]);};
  $("#qc").onclick=e=>{const b=e.target.closest(".qone");if(b&&confirm("Shu stol uchun yangi QR kod yaratilsinmi? Eskisi ishlamay qoladi."))regen([+b.dataset.q]);};
  $("#tgen").onclick=()=>{const n=Math.min(200,Math.max(1,+$("#tc").value||0));if(n)$("#tn").value=Array.from({length:n},(_,i)=>i+1).join("\n");};
  $("#tsave").onclick=async()=>{try{await act("save_tables",{names:$("#tn").value.split("\n")},"Saqlandi");await this.load();this.stol();}catch(e){}};
  $("#qp").onclick=()=>{$("#printQR").innerHTML='<div class="qcards">'+cards()+'</div>';document.body.classList.add("printqr");setTimeout(()=>{window.print();document.body.classList.remove("printqr");},60);};},
 /* --- ishchilar --- */
 xodim(){const D=this.D,ago=t=>!t?"hali kirmagan":mins(t)<2?"hozir tizimda":mins(t)<60?mins(t)+" daq oldin":mins(t)<1440?Math.floor(mins(t)/60)+" soat oldin":dstr(t);
  const grp=(r,title)=>{const L=D.staff.filter(s=>s.role===r);return '<h3 style="margin:14px 0 6px">'+title+' ('+L.filter(x=>x.active).length+')</h3>'+(L.map(s=>'<div class="wk'+(s.active?"":" off")+'"><div class="row" style="gap:8px"><i class="dot'+(s.active&&mins(s.last_seen)<2&&s.last_seen?" on":"")+'"></i><b>'+esc(s.name)+'</b><small class="mut">login: <b class="notr">'+esc(s.login)+'</b></small>'+(s.active?'':'<span class="chip served">ishlamaydi</span>')+'<span class="sp"></span><button class="btn sm light" data-es="'+s.id+'">Tahrirlash</button></div>'+
   '<div class="mut" style="font-size:12.5px;margin-top:4px">'+(r==="kitchen"?'Bo‘lim: '+esc((s.stations||"mangal,oshxona,bar").split(",").map(x=>STN[x]).join(", "))+' · ':'')+(s.phone?esc(s.phone)+' · ':'')+'Oxirgi kirish: '+ago(s.last_seen)+'</div></div>').join("")||'<div class="mut">Hali yo‘q</div>');};
  $("#ac").innerHTML='<div class="panel"><div class="row"><h3 class="sp" style="margin:0">Ishchilar</h3><button class="btn ac" id="ns">+ Yangi ishchi</button></div>'+
   '<p class="mut" style="font-size:13px;margin-top:6px">Har bir ishchi o‘z logini va paroli bilan kiradi. Ofitsiant faqat o‘z stollarini, oshpaz faqat o‘z bo‘limi taomlarini ko‘radi. Siz hammasini ko‘rasiz va boshqarasiz.</p>'+
   grp("waiter","Ofitsiantlar")+grp("kitchen","Oshpazlar")+grp("admin","Egalari")+'</div>';
  $("#ns").onclick=()=>this.editS({active:1,role:"waiter"});$("#ac").onclick=e=>{const b=e.target.closest("[data-es]");if(b)this.editS(D.staff.find(s=>s.id===+b.dataset.es));};},
 editS(st){const sts=(st.stations||"").split(",").filter(Boolean),gen=()=>String(Math.floor(1000+Math.random()*9000));
  const s=sheet('<div class="row"><h2 class="sp">'+(st.id?esc(st.name):"Yangi ishchi")+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">Ismi</label><input id="sn" value="'+esc(st.name||"")+'" placeholder="Masalan: Aziz">'+
   '<label class="f">Vazifasi</label><div class="row" id="srs">'+Object.keys(ROLEN).map(k=>'<button type="button" class="btn '+(st.role===k?"":"light")+'" data-r="'+k+'" style="flex:1">'+ROLEN[k]+'</button>').join("")+'</div>'+
   '<div id="stw"'+(st.role==="kitchen"?'':' class="hide"')+'><label class="f">Qaysi bo‘limda ishlaydi (shu bo‘lim taomlarini ko‘radi)</label><div class="row">'+Object.keys(STN).map(k=>'<label class="chip" style="padding:9px 13px"><input type="checkbox" class="stc" value="'+k+'" style="width:auto"'+(!sts.length||sts.includes(k)?" checked":"")+'> '+STN[k]+'</label>').join("")+'</div></div>'+
   '<label class="f">Telefon (ixtiyoriy)</label><input id="sph" type="tel" value="'+esc(st.phone||"")+'" placeholder="+998 90 123 45 67">'+
   '<div class="row"><div class="sp"><label class="f">Login</label><input id="sl" value="'+esc(st.login||"")+'" autocapitalize="none" spellcheck="false" placeholder="aziz" autocomplete="off"></div>'+
   '<div class="sp"><label class="f">'+(st.id?"Yangi parol (o‘zgartirmasangiz bo‘sh)":"Parol")+'</label><div class="pw"><input id="spw" autocomplete="new-password" placeholder="kamida 4 belgi"><button type="button" id="gen" title="Parol o‘ylab topish">🎲</button></div></div></div>'+
   '<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sa" style="width:auto"'+(st.active?" checked":"")+'> Ishlaydi (o‘chirsangiz, tizimga kira olmaydi)</label>'+
   '<div id="sres"></div><button class="btn w" id="ssave" style="margin-top:14px">Saqlash</button>'+(st.id&&st.id!==me.id?'<button class="btn bad w" id="sdel" style="margin-top:8px">Ishdan bo‘shatish</button>':''));
  let role=st.role||"waiter";
  s.el.querySelector("#sn").addEventListener("input",e=>{const l=s.el.querySelector("#sl");if(!st.id&&!l.dataset.touched)l.value=e.target.value.toLowerCase().replace(/[‘’'`ʻʼ]/g,"").replace(/[^a-z0-9]/g,"").slice(0,20);});
  s.el.querySelector("#sl").addEventListener("input",e=>{e.target.dataset.touched=1;});
  s.el.addEventListener("click",async e=>{const r=e.target.closest("[data-r]");if(r){role=r.dataset.r;s.el.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("light",x!==r));s.el.querySelector("#stw").classList.toggle("hide",role!=="kitchen");return;}
   if(e.target.id==="gen"){s.el.querySelector("#spw").value=gen();return;}
   const v=id=>s.el.querySelector(id).value;
   if(e.target.id==="ssave"){const pw=v("#spw"),lg=v("#sl").trim().toLowerCase();
    try{await act("save_staff",{id:st.id,name:v("#sn"),role,login:lg,password:pw,phone:v("#sph"),stations:[...s.el.querySelectorAll(".stc:checked")].map(x=>x.value),active:s.el.querySelector("#sa").checked},"Saqlandi");
     await this.load();this.xodim();
     if(pw){s.set('<div class="row"><h2 class="sp">Kirish ma’lumotlari tayyor</h2><button class="x" data-close>×</button></div><p class="mut">Buni '+esc(v("#sn"))+' ga bering. Parolni keyin faqat siz o‘zgartira olasiz.</p>'+
      '<div class="cred notr"><div><small>Manzil</small><b>'+esc((window.DEMO_API?location.href.split("#")[0]:location.origin)+link({waiter:"ofitsiant",kitchen:"oshxona",admin:"admin"}[role]))+'</b></div><div><small>Login</small><b>'+esc(lg)+'</b></div><div><small>Parol</small><b>'+esc(pw)+'</b></div></div><button class="btn w" data-close style="margin-top:14px">Yopish</button>');}
     else s.close();}catch(err){}}
   if(e.target.id==="sdel"&&confirm(st.name+" ishdan bo‘shatilsinmi? U tizimga kira olmaydi.")){try{const r2=await act("del_staff",{id:st.id});toast(r2.archived?"Ishdan bo‘shatildi. Eski hisobotlarda ismi qoladi.":"O‘chirildi");s.close();await this.load();this.xodim();}catch(err){}}});},
 /* --- sozlamalar --- */
 /* --- bronlar --- */
 bron(){const c=$("#ac");this.bp=this.bp||"w";
  c.innerHTML='<div class="row" style="margin-bottom:12px"><div class="filters" id="bper" style="margin:0">'+[["d","Bugun"],["t","Ertaga"],["w","7 kun"],["a","30 kun"],["o","O‘tganlar"]].map(([k,n])=>'<button data-p="'+k+'" class="'+(this.bp===k?"on":"")+'">'+n+'</button>').join("")+'</div><span class="sp"></span><button class="btn ac" id="bnew">+ Bron qo‘shish</button></div>'+
   '<p class="hint">Mehmonlar saytdagi "Stol band qilish" tugmasi orqali bron qiladi. Yangi bronni tasdiqlang va stol biriktiring, ofitsiantlar bugungi bronlarni o‘z panelida ko‘radi.</p><div id="bl"><div class="empty">Yuklanmoqda...</div></div>';
  const t=Math.floor(Date.now()/1000),D=86400;
  const load=async()=>{const p=this.bp,r=p==="d"?[today(),today()]:p==="t"?[dstr(t+D),dstr(t+D)]:p==="w"?[today(),dstr(t+6*D)]:p==="o"?[dstr(t-30*D),dstr(t-D)]:[today(),dstr(t+30*D)];
   let L;try{L=await api("bookings",{from:r[0],to:r[1]});}catch(e){return toast(e.message,true);}
   const ST={new:["Yangi","new"],ok:["Tasdiqlangan","cooking"],came:["Keldi","served"],no:["Kelmadi","canceled"],canceled:["Bekor","canceled"]};
   const days={};L.forEach(b=>(days[b.day]=days[b.day]||[]).push(b));
   $("#bl").innerHTML=L.length?Object.keys(days).map(dd=>'<h3 class="agrp">'+esc(udate(dd))+(dd===today()?' · bugun':'')+' · '+days[dd].filter(b=>b.status!=="canceled").reduce((a,b)=>a+b.guests,0)+' kishi</h3>'+days[dd].map(b=>'<div class="panel bkcard'+(b.status==="canceled"||b.status==="no"?' off':'')+'"><div class="row"><b class="bkt">'+esc(b.time)+'</b><div class="sp"><b>'+esc(b.name)+'</b> · '+b.guests+' kishi<div class="mut" style="font-size:13px">'+(b.phone?'<a href="tel:+998'+esc(b.phone)+'">+998 '+esc(b.phone)+'</a>':'')+(b.note?' · '+esc(b.note):'')+'</div></div><span class="chip '+ST[b.status][1]+'">'+ST[b.status][0]+'</span></div>'+
     '<div class="row" style="margin-top:8px;gap:6px"><select data-bt="'+b.id+'" style="width:auto"><option value="">Stol tanlanmagan</option>'+MENU.tables.map(x=>'<option value="'+x.id+'"'+(b.table_id===x.id?' selected':'')+'>Stol '+esc(x.name)+'</option>').join("")+'</select><span class="sp"></span>'+
     (b.status==="new"?'<button class="btn sm ok" data-bs="ok" data-id="'+b.id+'">Tasdiqlash</button>':'')+(b.status==="new"||b.status==="ok"?'<button class="btn sm light" data-bs="came" data-id="'+b.id+'">Keldi</button><button class="btn sm light" data-bs="no" data-id="'+b.id+'">Kelmadi</button><button class="btn sm danger" data-bs="canceled" data-id="'+b.id+'">Bekor</button>':'')+'</div></div>').join("")).join(""):'<div class="empty">Bu davrda bron yo‘q</div>';};
  c.onclick=async e=>{const p=e.target.closest("[data-p]");if(p){this.bp=p.dataset.p;c.querySelectorAll("#bper button").forEach(x=>x.classList.toggle("on",x===p));load();return;}
   const b=e.target.closest("[data-bs]");if(b){if(b.dataset.bs==="canceled"&&!confirm("Bron bekor qilinsinmi?"))return;try{await act("booking_set",{id:+b.dataset.id,status:b.dataset.bs},"Saqlandi");load();}catch(err){}return;}
   if(e.target.id==="bnew")this.bookForm(load);};
  c.onchange=async e=>{const sel=e.target.closest("[data-bt]");if(sel){try{await act("booking_set",{id:+sel.dataset.bt,table_id:+sel.value||0},"Stol biriktirildi");}catch(err){}}};
  load();},
 bookForm(done){const s=sheet('<div class="row"><h2 class="sp">Yangi bron</h2><button class="x" data-close>×</button></div><p class="hint">Mehmon telefon qilib band qilsa, shu yerga yozing.</p>'+
   '<label class="f">Ismi</label><input id="fn"><label class="f">Telefon</label><div class="telw"><span>+998</span><input id="fp" type="tel" placeholder="90 123 45 67"></div>'+
   '<div class="row"><div class="sp"><label class="f">Sana</label><input id="fd" type="date" value="'+today()+'"></div><div class="sp"><label class="f">Vaqt</label><input id="ft" type="time" value="19:00"></div></div>'+
   '<div class="row"><div class="sp"><label class="f">Necha kishi</label><input id="fg" type="number" value="4" min="1"></div><div class="sp"><label class="f">Stol</label><select id="fs"><option value="">Keyin</option>'+MENU.tables.map(x=>'<option value="'+x.id+'">Stol '+esc(x.name)+'</option>').join("")+'</select></div></div>'+
   '<label class="f">Izoh</label><input id="fo"><button class="btn ac w" id="fsave" style="margin-top:14px">Saqlash</button>');
  s.el.addEventListener("click",async e=>{if(e.target.id!=="fsave")return;const v=k=>s.el.querySelector(k).value.trim();e.target.disabled=true;
   try{await act("booking_add",{name:v("#fn"),phone:v("#fp"),day:v("#fd"),time:v("#ft"),guests:+v("#fg"),table_id:+v("#fs")||0,note:v("#fo")},"Bron saqlandi");s.close();done&&done();}catch(err){e.target.disabled=false;}});},
 /* --- ombor --- */
 async ombor(){const c=$("#ac");c.innerHTML='<div class="empty">Yuklanmoqda...</div>';let R;try{R=await api("stock_list");}catch(e){return toast(e.message,true);}this.SL=R;
  const low=R.stock.filter(x=>x.qty<=x.min_qty);const q=n=>Math.round(n*100)/100;
  c.innerHTML='<div class="kpis"><div class="kpi main"><small>Ombordagi mahsulot qiymati</small><b>'+fmt(R.value)+' so‘m</b></div><div class="kpi"><small>Mahsulotlar</small><b>'+R.stock.length+'</b></div><div class="kpi"><small>Kam qolgan</small><b style="color:'+(low.length?"var(--bad)":"inherit")+'">'+low.length+'</b></div></div>'+
   '<div class="row" style="margin:12px 0"><input id="sq" type="search" placeholder="Mahsulot qidirish..." style="flex:1"><button class="btn ac" id="snew">+ Mahsulot</button></div>'+
   '<p class="hint">Chek yopilganda sotilgan taomlar uchun mahsulot o‘zi ayiriladi (har mahsulotning "qaysi taomga qancha ketadi" ro‘yxati bo‘yicha). Kelgan mahsulotni "+ Kirim" bilan qo‘shing, sanab chiqqanda "Sanash" bilan to‘g‘rilang.</p><div id="sl"></div>'+
   '<div class="panel" style="margin-top:14px"><h3>Oxirgi kirim va chiqimlar</h3>'+(R.log.length?R.log.slice(0,30).map(l=>'<div class="logrow"><span class="mut">'+sdate(dstr(l.ts))+' '+hm(l.ts)+'</span> <b>'+esc(l.stock)+'</b> <span style="color:'+(l.delta<0?"var(--bad)":"var(--ok)")+'">'+(l.delta>0?"+":"")+q(l.delta)+' '+esc(l.unit)+'</span> · '+esc(l.reason)+(l.who?' · '+esc(l.who):'')+'</div>').join(""):'<div class="mut">Hali yo‘q</div>')+'</div>';
  const list=()=>{const f=($("#sq").value||"").toLowerCase();$("#sl").innerHTML=R.stock.filter(x=>!f||x.name.toLowerCase().includes(f)).sort((a,b)=>(b.qty<=b.min_qty)-(a.qty<=a.min_qty)).map(x=>{const lw=x.qty<=x.min_qty,days=x.used7>0?Math.floor(x.qty/(x.used7/7)):null;
   return '<div class="panel stk'+(lw?' low':'')+'"><div class="row"><div class="sp"><b>'+esc(x.name)+'</b><div class="mut" style="font-size:12.5px">Eng kam: '+q(x.min_qty)+' '+esc(x.unit)+(x.cost?' · narxi '+fmt(x.cost)+' so‘m/'+esc(x.unit):'')+' · 7 kunda sarf: '+q(x.used7)+(days!=null?' · ~'+days+' kunga yetadi':'')+'</div></div><div class="stq">'+q(x.qty)+'<small>'+esc(x.unit)+'</small></div></div>'+
    (x.recipe.length?'<div class="mut" style="font-size:12.5px;margin-top:6px">🍽 '+x.recipe.map(r=>esc(r.product)+' — '+q(r.amount)+' '+esc(x.unit)).join(", ")+'</div>':'<div class="mut" style="font-size:12.5px;margin-top:6px">Hech qaysi taomga bog‘lanmagan</div>')+
    '<div class="row" style="margin-top:8px;gap:6px"><button class="btn sm ok" data-mv="in" data-id="'+x.id+'">+ Kirim</button><button class="btn sm light" data-mv="out" data-id="'+x.id+'">− Chiqim</button><button class="btn sm light" data-mv="count" data-id="'+x.id+'">Sanash</button><span class="sp"></span><button class="btn sm light" data-se="'+x.id+'">Tahrirlash</button></div></div>';}).join("")||'<div class="empty">Topilmadi</div>';};
  list();$("#sq").oninput=list;
  c.onclick=e=>{const m=e.target.closest("[data-mv]");if(m)return this.stockMove(R.stock.find(x=>x.id===+m.dataset.id),m.dataset.mv);const ed=e.target.closest("[data-se]");if(ed)return this.stockEdit(R.stock.find(x=>x.id===+ed.dataset.se));if(e.target.id==="snew")this.stockEdit({name:"",unit:"kg",qty:0,min_qty:0,cost:0,recipe:[]});};},
 stockMove(x,kind){const T={in:["+ Kirim","Kelgan miqdor"],out:["− Chiqim","Chiqqan miqdor (buzildi, xodim ovqati va h.k.)"],count:["Sanash","Hozir omborda aslida qancha bor"]}[kind];
  const s=sheet('<div class="row"><h2 class="sp">'+T[0]+': '+esc(x.name)+'</h2><button class="x" data-close>×</button></div><p class="mut">Hozir: '+Math.round(x.qty*100)/100+' '+esc(x.unit)+'</p><label class="f">'+T[1]+', '+esc(x.unit)+'</label><input id="mq" type="number" step="0.01" inputmode="decimal"'+(kind==="count"?' value="'+Math.round(x.qty*100)/100+'"':'')+'>'+
   '<label class="f">Izoh (ixtiyoriy)</label><input id="mn">'+(kind==="in"&&x.cost?'<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mex" checked style="width:auto"> Xarajatga yozish (miqdor × '+fmt(x.cost)+' so‘m)</label>':'')+'<button class="btn ac w" id="msave" style="margin-top:14px">Saqlash</button>');
  s.el.addEventListener("click",async e=>{if(e.target.id!=="msave")return;const v=s.el.querySelector("#mq").value;if(v===""||isNaN(+v))return toast("Miqdorni yozing",true);e.target.disabled=true;
   try{await act("stock_move",{id:x.id,kind,qty:+v,note:s.el.querySelector("#mn").value,expense:!!(s.el.querySelector("#mex")&&s.el.querySelector("#mex").checked)},"Saqlandi");s.close();this.ombor();}catch(err){e.target.disabled=false;}});},
 stockEdit(x){const rec=x.recipe.map(r=>({product_id:r.product_id,amount:r.amount}));const P=this.D.products;
  const s=sheet("");const draw=()=>s.set('<div class="row"><h2 class="sp">'+(x.id?"Mahsulotni tahrirlash":"Yangi mahsulot")+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">Nomi</label><input id="en" value="'+esc(x.name)+'" placeholder="Masalan: Mol go‘shti"><div class="row"><div class="sp"><label class="f">Birlik</label><select id="eu">'+UNITS.map(u=>'<option'+(x.unit===u?' selected':'')+'>'+u+'</option>').join("")+'</select></div>'+
   (x.id?'':'<div class="sp"><label class="f">Hozirgi qoldiq</label><input id="eq" type="number" step="0.01" value="'+(x.qty||0)+'"></div>')+'</div>'+
   '<div class="row"><div class="sp"><label class="f">Eng kam miqdor (ogohlantirish)</label><input id="em" type="number" step="0.01" value="'+(x.min_qty||0)+'"></div><div class="sp"><label class="f">Narxi, so‘m (1 birlik)</label><input id="ec" type="number" value="'+(x.cost||0)+'"></div></div>'+
   '<h3 style="margin:16px 0 4px">Qaysi taomga qancha ketadi</h3><p class="hint">1 porsiya (1 dona) taom uchun sarf. Masalan: Osh — 0.15 kg guruch.</p>'+
   rec.map((r,i)=>'<div class="row recrow" style="gap:6px;margin-top:6px"><select data-rp="'+i+'" style="flex:1"><option value="">Taomni tanlang</option>'+P.map(p=>'<option value="'+p.id+'"'+(r.product_id===p.id?' selected':'')+'>'+esc(p.uz)+'</option>').join("")+'</select><input data-ra="'+i+'" type="number" step="0.001" value="'+(r.amount||"")+'" style="width:90px" placeholder="0.1"><button class="btn sm light" data-rx="'+i+'">×</button></div>').join("")+
   '<button class="btn light w" id="radd" style="margin-top:8px">+ Taom qo‘shish</button><button class="btn ac w" id="esave" style="margin-top:14px">Saqlash</button>'+(x.id?'<button class="btn danger w" id="edel" style="margin-top:8px">O‘chirish</button>':''));
  const keep=()=>{const g=k=>s.el.querySelector(k);if(!g("#en"))return;x.name=g("#en").value;x.unit=g("#eu").value;x.min_qty=g("#em").value;x.cost=g("#ec").value;if(g("#eq"))x.qty=g("#eq").value;
   s.el.querySelectorAll("[data-rp]").forEach(el=>rec[+el.dataset.rp].product_id=+el.value||0);s.el.querySelectorAll("[data-ra]").forEach(el=>rec[+el.dataset.ra].amount=+el.value||0);};
  draw();s.el.addEventListener("click",async e=>{const id=e.target.id;
   if(id==="radd"){keep();rec.push({product_id:0,amount:0});draw();return;}
   const rx=e.target.closest("[data-rx]");if(rx){keep();rec.splice(+rx.dataset.rx,1);draw();return;}
   if(id==="esave"){keep();e.target.disabled=true;try{await act("stock_save",{id:x.id,name:x.name,unit:x.unit,qty:+x.qty||0,min_qty:+x.min_qty||0,cost:+x.cost||0,recipe:rec.filter(r=>r.product_id&&r.amount>0)},"Saqlandi");s.close();this.ombor();}catch(err){e.target.disabled=false;}}
   if(id==="edel"&&confirm(x.name+" o‘chirilsinmi?")){try{await act("stock_del",{id:x.id},"O‘chirildi");s.close();this.ombor();}catch(err){}}});},
 /* --- xarajat va foyda --- */
 xarajat(){const c=$("#ac");this.xp=this.xp||"m";
  c.innerHTML=per4("xper")+'<div id="xr"><div class="empty">Yuklanmoqda...</div></div>';
  const load=async()=>{const [a,b]=perRange(this.xp);let R;try{R=await api("expenses",{from:a,to:b});}catch(e){return toast(e.message,true);}
   c.querySelectorAll("#xper button").forEach(x=>x.classList.toggle("on",x.dataset.p===this.xp));const mx=Math.max(1,...Object.values(R.cats));
   $("#xr").innerHTML='<div class="kpis"><div class="kpi"><small>Tushum</small><b>'+fmt(R.revenue)+'</b></div><div class="kpi"><small>Xarajat</small><b>'+fmt(R.expenses)+'</b></div><div class="kpi main"><small>Sof foyda</small><b style="color:'+(R.profit<0?"#ffb4a8":"inherit")+'">'+fmt(R.profit)+' so‘m</b></div></div>'+
    '<div class="cols"><div class="panel"><h3>+ Xarajat yozish</h3><label class="f">Turi</label><div class="chips" id="xcat">'+R.cat_list.map((k,i)=>'<button data-xc="'+esc(k)+'" class="'+(i===0?"on":"")+'">'+esc(k)+'</button>').join("")+'</div>'+
     '<div class="row"><div class="sp"><label class="f">Summa, so‘m</label><input id="xa" type="number" inputmode="numeric" placeholder="150000"></div><div class="sp"><label class="f">Sana</label><input id="xd" type="date" value="'+today()+'"></div></div><label class="f">Izoh</label><input id="xn" placeholder="Masalan: 20 kg go‘sht"><button class="btn ac w" id="xsave" style="margin-top:12px">Saqlash</button></div>'+
     '<div class="panel"><h3>Xarajat turlari</h3>'+(Object.keys(R.cats).length?Object.entries(R.cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="bar"><span>'+esc(k)+'</span><i style="width:'+Math.round(v/mx*100)+'%"></i><b>'+fmt(v)+'</b></div>').join(""):'<div class="mut">Hali yo‘q</div>')+'</div></div>'+
    '<div class="panel"><h3>Kunlar bo‘yicha</h3><div class="scroll"><table class="t"><tr><th>Sana</th><th class="r">Tushum</th><th class="r">Xarajat</th><th class="r">Foyda</th></tr>'+R.days.slice().reverse().map(x=>'<tr><td>'+esc(sdate(x.day))+'</td><td class="r">'+fmt(x.rev)+'</td><td class="r">'+fmt(x.exp)+'</td><td class="r" style="color:'+(x.rev-x.exp<0?"var(--bad)":"var(--ok)")+'">'+fmt(x.rev-x.exp)+'</td></tr>').join("")+'</table></div></div>'+
    '<div class="panel"><h3>Xarajatlar ro‘yxati</h3>'+(R.list.length?R.list.map(x=>'<div class="logrow row"><div class="sp"><b>'+fmt(x.amount)+' so‘m</b> · '+esc(x.cat)+(x.note?' · '+esc(x.note):'')+'<div class="mut" style="font-size:12px">'+esc(sdate(x.day))+(x.who?' · '+esc(x.who):'')+'</div></div><button class="btn sm light" data-xdel="'+x.id+'">×</button></div>').join(""):'<div class="mut">Bu davrda xarajat yo‘q</div>')+'</div>';};
  let cat=null;c.onclick=async e=>{const p=e.target.closest("[data-p]");if(p){this.xp=p.dataset.p;load();return;}
   const xc=e.target.closest("[data-xc]");if(xc){cat=xc.dataset.xc;c.querySelectorAll("#xcat button").forEach(x=>x.classList.toggle("on",x===xc));return;}
   if(e.target.id==="xsave"){const amt=+$("#xa").value;if(!amt)return toast("Summani yozing",true);e.target.disabled=true;try{await act("expense_save",{cat:cat||($("#xcat .on")||{}).dataset.xc,amount:amt,day:$("#xd").value,note:$("#xn").value},"Xarajat yozildi");load();}catch(err){e.target.disabled=false;}}
   const xd=e.target.closest("[data-xdel]");if(xd&&confirm("Xarajat o‘chirilsinmi?")){try{await act("expense_del",{id:+xd.dataset.xdel},"O‘chirildi");load();}catch(err){}}};
  load();},
 /* --- smena va choychaqa --- */
 smena(){const c=$("#ac");this.sp=this.sp||"d";
  c.innerHTML=per4("sper")+'<p class="hint">Ofitsiant va oshpazlar o‘z panelining tepasidagi "Smenani boshlash" tugmasini bosadi. Choychaqani ofitsiant stolni yopayotganda yozadi.</p><div id="sr"><div class="empty">Yuklanmoqda...</div></div>';
  const load=async()=>{const [a,b]=perRange(this.sp);let L;try{L=await api("shifts",{from:a,to:b});}catch(e){return toast(e.message,true);}
   c.querySelectorAll("#sper button").forEach(x=>x.classList.toggle("on",x.dataset.p===this.sp));
   const tt=L.reduce((s2,x)=>s2+x.tips,0),th=L.reduce((s2,x)=>s2+x.hours,0);
   $("#sr").innerHTML='<div class="kpis"><div class="kpi main"><small>Jami choychaqa</small><b>'+fmt(tt)+' so‘m</b></div><div class="kpi"><small>Ishlangan soat</small><b>'+Math.round(th*10)/10+'</b></div><div class="kpi"><small>Hozir smenada</small><b>'+L.filter(x=>x.on).length+'</b></div></div>'+
    L.filter(x=>x.hours||x.cheks||(x.active&&x.role!=="admin")).map(x=>'<div class="panel"><div class="row"><i class="dot'+(x.on?" on":"")+'"></i><b class="sp">'+esc(x.name)+' <small class="mut">'+esc(ROLEN[x.role])+'</small></b>'+(x.on?'<span class="chip new">smenada</span>':'')+'</div>'+
     '<div class="mst"><span><small>Soat</small><b>'+x.hours+'</b></span>'+(x.role!=="kitchen"?'<span><small>Cheklar</small><b>'+x.cheks+'</b></span><span><small>Savdo</small><b>'+fmt(x.sales)+'</b></span><span><small>Xizmat haqi</small><b>'+fmt(x.service)+'</b></span><span class="tp"><small>Choychaqa</small><b>'+fmt(x.tips)+'</b></span>':'')+'</div>'+
     (x.shifts.length?'<div class="mut" style="font-size:12.5px;margin-top:6px">🕘 '+x.shifts.slice(0,6).map(s2=>dstr(s2.start).slice(8)+'.'+dstr(s2.start).slice(5,7)+' '+hm(s2.start)+'–'+(s2.end?hm(s2.end):'hozir')).join(" · ")+'</div>':'')+'</div>').join("")||'<div class="empty">Bu davrda smena yo‘q</div>';};
  c.onclick=e=>{const p=e.target.closest("[data-p]");if(p){this.sp=p.dataset.p;load();}};load();},
 /* --- doimiy mijozlar --- */
 mijoz(){const c=$("#ac"),S=this.D.settings;
  c.innerHTML='<div class="panel"><p class="hint" style="margin:0">'+(S.bonus_on!==false?'<span>Bonus yoqilgan: har to‘lovdan</span> '+(+S.bonus_pct||0)+'% <span>ball yoziladi, 1 ball = 1 so‘m.</span> <span>Ofitsiant stolni yopayotganda mijozning telefon raqamini yozadi.</span>':'Bonus o‘chirilgan. "Ko‘rinish va sozlamalar" bo‘limida yoqishingiz mumkin.')+'</p></div>'+
   '<input id="cq" type="search" placeholder="Telefon yoki ism bo‘yicha qidirish..." style="margin:12px 0"><div id="cl"><div class="empty">Yuklanmoqda...</div></div>';
  let L=[];const draw=()=>{$("#cl").innerHTML=(L.length?'<div class="kpis"><div class="kpi"><small>Mijozlar</small><b>'+L.length+'</b></div><div class="kpi"><small>Jami ball</small><b>'+fmt(L.reduce((a,x)=>a+x.points,0))+'</b></div><div class="kpi"><small>Jami xarid</small><b>'+fmt(L.reduce((a,x)=>a+x.spent,0))+'</b></div></div>':'')+
   (L.map((x,i)=>'<div class="panel custrow" data-ci="'+i+'"><div class="row"><span class="rank">'+(i+1)+'</span><div class="sp"><b>'+esc(x.name||"Ismsiz")+'</b><div class="mut" style="font-size:12.5px"><a href="tel:+998'+esc(x.phone)+'">+998 '+esc(x.phone)+'</a> · '+x.visits+' marta · '+fmt(x.spent)+' so‘m · oxirgi: '+(x.last?sdate(dstr(x.last)):'—')+'</div></div><div class="stq">'+fmt(x.points)+'<small>ball</small></div></div></div>').join("")||'<div class="empty">Hali doimiy mijoz yo‘q</div>');};
  const load=async q=>{try{L=await api("customers",{q:q||""});draw();}catch(e){toast(e.message,true);}};
  let tm;$("#cq").oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>load(e.target.value),300);};
  c.onclick=e=>{const r=e.target.closest("[data-ci]");if(!r||e.target.closest("a"))return;const x=L[+r.dataset.ci];
   const s=sheet('<div class="row"><h2 class="sp">+998 '+esc(x.phone)+'</h2><button class="x" data-close>×</button></div><label class="f">Ismi</label><input id="cn" value="'+esc(x.name)+'"><label class="f">Bonus ball</label><input id="cp" type="number" value="'+x.points+'"><button class="btn ac w" id="csave" style="margin-top:14px">Saqlash</button>');
   s.el.addEventListener("click",async ev=>{if(ev.target.id!=="csave")return;try{await act("customer_save",{id:x.id,name:s.el.querySelector("#cn").value,points:+s.el.querySelector("#cp").value},"Saqlandi");s.close();load($("#cq").value);}catch(err){}});};
  load();},
 /* --- mehmon fikrlari --- */
 fikr(){const c=$("#ac");this.fp=this.fp||"m";
  c.innerHTML='<div class="filters" id="fper" style="margin:0 0 12px">'+[["w","7 kun"],["m","30 kun"],["y","1 yil"]].map(([k,n])=>'<button data-p="'+k+'">'+n+'</button>').join("")+'</div><p class="hint">Mehmon stoldagi QR orqali "Baholash" tugmasini bosib, ovqat va xizmatga baho beradi. Past baho kelsa, Telegram\'ingizga xabar keladi.</p><div id="fr"><div class="empty">Yuklanmoqda...</div></div>';
  const load=async()=>{const t=Math.floor(Date.now()/1000),D=86400,a=dstr(t-({w:6,m:29,y:364}[this.fp])*D);let R;try{R=await api("reviews",{from:a,to:today()});}catch(e){return toast(e.message,true);}
   c.querySelectorAll("#fper button").forEach(x=>x.classList.toggle("on",x.dataset.p===this.fp));const mx=Math.max(1,...R.stars);
   $("#fr").innerHTML='<div class="kpis"><div class="kpi main"><small>Ovqat</small><b>'+(R.n?R.food+' ★':'—')+'</b></div><div class="kpi"><small>Xizmat</small><b>'+(R.n?R.service+' ★':'—')+'</b></div><div class="kpi"><small>Fikrlar</small><b>'+R.n+'</b></div></div>'+
    '<div class="cols"><div class="panel"><h3>Yulduzlar</h3>'+[5,4,3,2,1].map(i=>'<div class="bar"><span>'+i+' ★</span><i style="width:'+Math.round(R.stars[i-1]/mx*100)+'%"></i><b>'+R.stars[i-1]+'</b></div>').join("")+'</div>'+
    '<div class="panel"><h3>Ofitsiantlar bo‘yicha</h3>'+(R.waiters.length?'<table class="t"><tr><th>Ism</th><th class="r">Fikr</th><th class="r">Ovqat</th><th class="r">Xizmat</th></tr>'+R.waiters.map(w=>'<tr><td>'+esc(w.name)+'</td><td class="r">'+w.n+'</td><td class="r">'+w.food+'</td><td class="r">'+w.service+'</td></tr>').join("")+'</table>':'<div class="mut">Hali yo‘q</div>')+'</div></div>'+
    '<div class="panel"><h3>Fikrlar</h3>'+(R.list.length?R.list.map(r=>'<div class="rvrow'+(Math.min(r.food,r.service)<=2?' bad':'')+'"><div class="row"><span class="stars sm">'+starStr((r.food+r.service)/2)+'</span><span class="mut sp" style="font-size:12.5px">Ovqat '+r.food+' · Xizmat '+r.service+' · stol '+esc(r.table_name||"?")+(r.waiter?' · '+esc(r.waiter):'')+'</span><span class="mut" style="font-size:12px">'+sdate(dstr(r.created))+' '+hm(r.created)+'</span></div>'+(r.text?'<div style="margin-top:4px">'+esc(r.text)+'</div>':'')+'</div>').join(""):'<div class="mut">Bu davrda fikr yo‘q</div>')+'</div>';};
  c.onclick=e=>{const p=e.target.closest("[data-p]");if(p){this.fp=p.dataset.p;load();}};load();},
 sozlama(){const S=Object.assign({},this.D.settings),D=this.D,cb=(k,l)=>'<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s_'+k+'" style="width:auto"'+(S[k]!==false&&S[k]!==0?" checked":"")+'> '+l+'</label>',f=(k,l,t,ph)=>'<label class="f">'+l+'</label><input id="s_'+k+'" type="'+(t||"text")+'" value="'+esc(S[k]==null?"":S[k])+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>';
  $("#ac").innerHTML='<div class="cols"><div class="panel"><h3>🎨 Ko‘rinish</h3><p class="hint">O‘zgarishlar mehmon menyusida darhol ko‘rinadi. Pastda "Saqlash"ni bosing.</p>'+
   '<label class="f">Logotip</label><div class="imgpick"><div class="prev" id="lgp" style="width:84px;aspect-ratio:1"></div><div class="acts"><label class="btn light" style="cursor:pointer">📷 Logotip yuklash<input type="file" id="lgf" accept="image/*" hidden></label><button class="btn light sm" id="lgx">Olib tashlash</button></div></div>'+
   '<label class="f">Menyu tepasidagi katta rasm (fon)</label><div class="covers" id="cvs"></div><label class="btn light w" style="cursor:pointer;margin-top:8px">📷 O‘z rasmingizni yuklash<input type="file" id="cvf" accept="image/*" hidden></label>'+
   '<label class="f">Asosiy rang (tugmalar)</label><div class="swatches" id="acs">'+(D.accents||["#c2502e"]).map(c=>'<button data-ac="'+c+'" style="background:'+c+'" class="'+(S.accent===c?"on":"")+'" aria-label="Rang '+c+'"></button>').join("")+'</div>'+
   '<label class="f">Kun / tun rejimi (mehmonlar uchun boshlang‘ich)</label><div class="seg" id="thm2">'+[["auto","📱 Telefonga qarab"],["light","☀️ Kun"],["dark","🌙 Tun"]].map(([k,n])=>'<button data-th="'+k+'" class="'+(S.theme===k?"on":"")+'">'+n+'</button>').join("")+'</div><p class="hint">Mehmon menyuda 🌙 tugmasi bilan o‘zi ham almashtira oladi.</p></div>'+
   '<div class="panel"><h3>🏠 Restoran</h3>'+f("name","Nomi")+f("about_uz","Qisqa tavsif","text","Shashlik, milliy taomlar va issiq choy")+f("phone","Telefon","tel")+f("address","Manzil")+
   '<div class="row"><div class="sp">'+f("open_from","Ochiladi","time")+'</div><div class="sp">'+f("open_to","Yopiladi","time")+'</div></div>'+f("wifi","Wi‑Fi paroli (mehmonlarga ko‘rinadi)","text","bo‘sh qoldirsa ko‘rinmaydi")+
   '<details style="margin-top:10px"><summary class="mut" style="cursor:pointer">Ruscha tavsif</summary>'+f("about_ru","Qisqa tavsif (ruscha)")+'</details></div>'+
   '<div class="panel"><h3>💰 Hisob-kitob</h3>'+f("service","Xizmat haqi, %","number")+f("max_discount","Ofitsiant bera oladigan eng katta chegirma, %","number")+
   '<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s_guest_order" style="width:auto"'+(S.guest_order?" checked":"")+'> Mehmonlar QR menyudan o‘zi buyurtma bera oladi</label>'+
   '</div>'+
   '<div class="panel"><h3>🎁 Bonus, bron va baholash</h3>'+cb("bonus_on","Doimiy mijozlarga bonus ball")+f("bonus_pct","Har to‘lovdan necha foiz ball yoziladi, %","number")+cb("booking_on","Mehmonlar saytdan stol band qila oladi")+cb("review_on","Mehmonlar QR orqali baho va fikr qoldira oladi")+'</div>'+
   '<div class="panel"><h3>📨 Telegram</h3><p class="hint">Yangi bron, yopilgan cheklar, past baho, omborda kam qolgan mahsulot va kunlik hisobot egasining Telegram\'iga keladi. Buning uchun @BotFather orqali o‘z botingizni ochib, tokenini va o‘zingizning Chat ID raqamingizni yozing.</p>'+f("tg_token","Bot tokeni")+f("tg_chat","Chat ID")+
    cb("tg_daily","Har kuni kunlik hisobot yuborilsin")+f("tg_daily_time","Hisobot vaqti","time")+'<button class="btn light w" id="tgt" style="margin-top:10px">📨 Hozir hisobot yuborib ko‘rish</button></div></div>'+
   '<div style="position:sticky;bottom:0;padding:10px 0;background:linear-gradient(transparent,var(--bg) 35%)"><button class="btn ac w" id="ssv" style="max-width:420px">Saqlash</button></div>';
  const drawLogo=()=>{$("#lgp").innerHTML=S.logo?'<img src="'+esc(IMG(S.logo,200))+'" alt="">':LOGO;};drawLogo();
  const drawCovers=()=>{const list=(D.covers||[]).slice();if(S.cover&&!list.includes(S.cover))list.unshift(S.cover);
   $("#cvs").innerHTML=list.map(u=>'<button data-cv="'+esc(u)+'" class="'+(u===S.cover?"on":"")+'" style="background-image:url(\''+esc(IMG(u,360))+'\')"></button>').join("")+'<button data-cv="" class="'+(!S.cover?"on":"")+'" style="background:linear-gradient(135deg,#6a2a1c,#2b1410);color:#fff;font-weight:700;font-size:12px">Rasmsiz</button>';};drawCovers();
  $("#lgf").onchange=e=>{const f=e.target.files[0];if(f)shrinkImg(f,400,.9).then(u=>{S.logo=u;drawLogo();});};
  $("#cvf").onchange=e=>{const f=e.target.files[0];if(f)shrinkImg(f,1600,.82).then(u=>{S.cover=u;drawCovers();});};
  $("#ac").onclick=async e=>{const b=e.target.closest("button");if(!b)return;
   if(b.id==="lgx"){S.logo="";drawLogo();}
   if(b.id==="tgt"){b.disabled=true;try{await act("tg_test",{},"Hisobot yuborildi. Telegram\'ingizni tekshiring.");}catch(err){}b.disabled=false;return;}
   if(b.dataset.cv!=null){S.cover=b.dataset.cv;drawCovers();}
   if(b.dataset.ac){S.accent=b.dataset.ac;$("#acs").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));document.documentElement.style.setProperty("--ac",S.accent);}
   if(b.dataset.th){S.theme=b.dataset.th;$("#thm2").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));}
   if(b.id==="ssv"){const d={logo:S.logo,cover:S.cover,accent:S.accent,theme:S.theme};["name","about_uz","about_ru","phone","address","open_from","open_to","wifi","service","max_discount","tg_token","tg_chat","bonus_pct","tg_daily_time"].forEach(k=>d[k]=$("#s_"+k).value);["guest_order","bonus_on","booking_on","review_on","tg_daily"].forEach(k=>d[k]=$("#s_"+k).checked);
    b.disabled=true;try{await act("save_settings",d,"Saqlandi");await this.load();this.sozlama();}catch(err){b.disabled=false;}}};},
};
/* rasmni telefonda kichraytirish (tez yuklansin) */
function shrinkImg(file,max,q){return new Promise((res,rej)=>{if(!/^image\//.test(file.type))return rej();const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const sc=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
  c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",q));};im.onerror=rej;im.src=u;});}
function link(v){if(window.DEMO_API)return "#"+v;const base=location.pathname.replace(/(ofitsiant|oshxona|admin)\/?$/,"");return base+(v||"");}

route();
})();
