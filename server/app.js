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
const ROLEN={admin:"Egasi",waiter:"Ofitsiant",kitchen:"Oshxona"};

/* ---------- yo'naltirish ---------- */
let timer=null, view="";
function curView(){const h=location.hash.replace("#","").split("?")[0],p=location.pathname.replace(/\/+$/,"").split("/").pop();
  for(const v of ["ofitsiant","oshxona","admin"])if(h===v||p===v)return v;return "mehmon";}
function route(){clearInterval(timer);timer=null;view=curView();document.querySelectorAll(".sheet,.sheet-bg").forEach(e=>e.remove());
  if(window.DEMO_BAR)window.DEMO_BAR(view);
  if(view==="mehmon")return Guest.start();
  if(window.DEMO_AUTH){const a=window.DEMO_AUTH(view);if(a){token=a.token;me=a.staff;}}
  if(!token||!me)return pinScreen();
  const need={ofitsiant:["waiter","admin"],oshxona:["kitchen","admin"],admin:["admin"]}[view];
  if(!need.includes(me.role)){app.innerHTML=staffTop()+'<div class="wrap"><div class="empty">Bu bo\'lim '+esc(ROLEN[me.role])+' uchun emas. <br><br><button class="btn" id="lo2">Boshqa PIN bilan kirish</button></div></div>';
    $("#lo2").onclick=logout;bindTop();return;}
  if(view==="ofitsiant")return Waiter.start();if(view==="oshxona")return Kitchen.start();return Admin.start();}
window.addEventListener("hashchange",route);
async function logout(){try{await api("logout");}catch(e){}token="";me=null;ls.set("bk_token","");ls.set("bk_me",null);route();}
function staffTop(title){const T={ofitsiant:"Ofitsiant",oshxona:"Oshxona",admin:"Egasi paneli"}[view]||"";
  return '<div class="s-top">'+LOGO+'<div><b>'+esc(MENU&&MENU.settings?MENU.settings.name:"Baxt Karvon")+'</b><div style="font-size:12px;opacity:.75">'+esc(title||T)+'</div></div><div class="who">'+(me?esc(me.name)+'<br><small>'+esc(ROLEN[me.role])+'</small>':'')+'</div>'+(me?'<button id="lo">Chiqish</button>':'')+'</div>';}
function bindTop(){const b=$("#lo");if(b)b.onclick=logout;}
function pinScreen(){let pin="";
  app.innerHTML=staffTop("Kirish")+'<div class="wrap"><div class="pin"><h2>PIN kodni kiriting</h2><p class="mut" style="margin-top:6px">'+esc({ofitsiant:"Ofitsiant",oshxona:"Oshxona",admin:"Egasi"}[view])+' paneli</p><div class="dots" id="dots"></div><div class="pad" id="pad"></div></div></div>';
  const keys=["1","2","3","4","5","6","7","8","9","⌫","0","OK"];
  $("#pad").innerHTML=keys.map(k=>'<button data-k="'+k+'"'+(k==="OK"?' style="background:var(--dk);color:#fff;font-size:18px"':'')+'>'+k+'</button>').join("");
  const draw=()=>{$("#dots").innerHTML=Array.from({length:Math.max(4,pin.length)},(_,i)=>'<i class="'+(i<pin.length?"f":"")+'"></i>').join("");};draw();
  const go=async()=>{if(pin.length<4)return;try{const r=await api("login",{pin});token=r.token;me=r.staff;ls.set("bk_token",token);ls.set("bk_me",me);route();}catch(e){toast(e.message,true);pin="";draw();}};
  $("#pad").onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;if(k==="⌫")pin=pin.slice(0,-1);else if(k==="OK")return go();else if(pin.length<8)pin+=k;draw();if(pin.length===8)go();};
  document.onkeydown=e=>{if(curView()==="mehmon"||!$("#pad"))return;if(/^\d$/.test(e.key)&&pin.length<8){pin+=e.key;draw();}else if(e.key==="Backspace"){pin=pin.slice(0,-1);draw();}else if(e.key==="Enter")go();};}

/* ---------- menyu ma'lumotlari ---------- */
let MENU=null;
async function loadMenu(){MENU=await api("menu");return MENU;}
function isOpen(s){const n=new Date(Date.now()+TZ*1000),m=n.getUTCHours()*60+n.getUTCMinutes();
  const [a,b]=(s.open_from||"00:00").split(":").map(Number),[c,d]=(s.open_to||"23:59").split(":").map(Number),o=a*60+b,cl=c*60+d;return cl>o?(m>=o&&m<cl):(m>=o||m<cl);}
function sheet(html,onclose){const bg=document.createElement("div");bg.className="sheet-bg";const sh=document.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");
  sh.innerHTML='<div class="in">'+html+'</div>';document.body.append(bg,sh);const close=()=>{bg.remove();sh.remove();onclose&&onclose();};bg.onclick=close;
  sh.querySelectorAll("[data-close]").forEach(b=>b.onclick=close);return {el:sh,close,set(h){const st=sh.scrollTop;sh.innerHTML='<div class="in">'+h+'</div>';sh.scrollTop=st;sh.querySelectorAll("[data-close]").forEach(b=>b.onclick=close);}};}
function pname(p,L){return (L==="ru"&&p.ru)?p.ru:p.uz;}
function pdesc(p,L){return (L==="ru"&&p.dru)?p.dru:p.duz;}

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
  unit:{six:"шампур",porsiya:"порция",dona:"шт",choynak:"чайник",kg:"кг"},made:"Меню сделал:",phone:"Телефон",empty:"Пока ничего не заказано."}};
const Guest={L:ls.get("bk_lang","uz"),cart:{},comment:"",state:null,stol:"",
 async start(){
  this.stol=(new URLSearchParams(location.search).get("stol")||new URLSearchParams(location.hash.split("?")[1]||"").get("stol")||"").slice(0,20);
  try{this.cart=JSON.parse(sessionStorage.getItem("bk_cart")||"{}")||{};}catch(e){this.cart={};}
  app.innerHTML='<div class="empty" style="padding-top:80px">Yuklanmoqda...</div>';
  try{await loadMenu();}catch(e){app.innerHTML='<div class="empty">Menyu yuklanmadi. Internetni tekshirib, sahifani yangilang.</div>';return;}
  if(this.stol&&!MENU.tables.some(t=>t.name===this.stol))this.stol="";
  this.render();
  if(this.stol){this.poll();timer=setInterval(()=>this.poll(),8000);}
 },
 save(){try{sessionStorage.setItem("bk_cart",JSON.stringify(this.cart));}catch(e){}},
 async poll(){try{this.state=await api("guest_state",{table:this.stol});this.renderBill();if(this.bs)this.bs.set(this.billHTML());}catch(e){}},
 render(){const T=GT[this.L],s=MENU.settings,op=isOpen(s);document.documentElement.lang=this.L;
  app.innerHTML='<div class="g-head"><div class="top">'+LOGO+'<div class="nm"><b>'+esc(s.name)+'</b><small>'+esc(this.L==="ru"?s.about_ru:s.about_uz)+'</small></div>'+
   '<div class="lang" id="lang"><button data-l="uz">UZ</button><button data-l="ru">RU</button></div></div>'+
   '<div class="hero"><h1>'+T.menu+'</h1>'+(this.stol?'<span class="tbadge">'+T.table+' '+esc(this.stol)+'</span>':'')+'</div>'+
   '<svg class="dune" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V40C60 20 120 22 180 34s120 18 220-8v34z" fill="rgba(233,162,59,.16)"/><path d="M0 60V48c80-16 150-10 220 0s120 6 180-6v18z" fill="rgba(233,162,59,.12)"/></svg></div>'+
   '<div class="g-info"><div class="box"><div><small>'+T.hours+'</small><b>'+esc(s.open_from+"–"+s.open_to)+'</b><b class="'+(op?"open":"closed")+'">'+(op?T.open:T.closed)+'</b></div>'+
   '<div><small>Wi‑Fi</small><b>'+esc(s.wifi||"—")+'</b></div><div><small>'+T.phone+'</small><b>'+esc(s.phone)+'</b></div></div></div>'+
   '<div class="g-bill" id="gbill"></div>'+(this.stol?'<div class="g-bill"><div class="row"><button class="btn light" id="fW" style="flex:1">🔔 '+T.waiter+'</button><button class="btn light" id="fB" style="flex:1">🧾 '+T.askBill+'</button></div></div>':'')+
   (this.stol?'':'<div class="g-bill"><div class="note">'+T.noTable+'</div></div>')+
   '<div class="g-search"><input id="q" type="search" placeholder="'+T.search+'" autocomplete="off"></div>'+
   '<nav class="g-nav"><div class="sc" id="tabs">'+MENU.cats.map((c,i)=>'<button data-c="'+c.id+'" class="'+(i?"":"on")+'">'+esc(pname(c,this.L))+'</button>').join("")+'</div></nav>'+
   '<div class="g-list" id="list"></div>'+
   '<div class="g-foot">'+esc(s.address)+'<br>'+T.made+' <a href="https://t.me/Dilmurodbekoke" target="_blank" rel="noopener">@Dilmurodbekoke</a></div>'+

   '<button class="cartbar hide" id="cbar"><span id="cbl"></span><span id="cbt"></span></button>';
  document.querySelectorAll("#lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===this.L));
  $("#lang").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.L=b.dataset.l;ls.set("bk_lang",this.L);this.render();};
  $("#q").oninput=()=>this.list();
  $("#tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("#q").value="";this.list();const el=$("#c"+b.dataset.c);if(el)el.scrollIntoView({behavior:"smooth"});};
  $("#cbar").onclick=()=>this.cartSheet();
  if(this.stol){$("#fW").onclick=()=>this.call("waiter");$("#fB").onclick=()=>this.askBill();}
  this.list();this.renderBill();},
 list(){const T=GT[this.L],q=$("#q").value.trim().toLowerCase();let n=0;
  const html=MENU.cats.map(c=>{const ps=MENU.products.filter(p=>p.cat_id===c.id&&(!q||(p.uz+" "+p.ru+" "+p.duz+" "+p.dru).toLowerCase().includes(q)));n+=ps.length;
   return ps.length?'<section class="cat" id="c'+c.id+'"><h2>'+(ICON[c.icon]||ICON.qozon)+esc(pname(c,this.L))+'</h2><div class="grid">'+ps.map(p=>this.dish(p,c)).join("")+'</div></section>':"";}).join("");
  $("#list").innerHTML=html||'<div class="empty">'+T.none+'</div>';this.bar();this.spy();},
 dish(p,c){const T=GT[this.L],q=this.cart[p.id]||0,na=!p.available;const tags=(p.tags||"").split(",").filter(Boolean);
  return '<div class="dish'+(na?" na":"")+'"><div class="pic">'+(p.img?'<img src="'+esc(p.img)+'" alt="" loading="lazy">':(ICON[c.icon]||ICON.qozon))+'</div><div class="bd"><h3>'+esc(pname(p,this.L))+'</h3>'+
   (pdesc(p,this.L)?'<p>'+esc(pdesc(p,this.L))+'</p>':'')+(tags.length?'<div class="tags">'+tags.map(t=>'<span class="tag '+esc(t)+'">'+esc(T.tags[t]||t)+'</span>').join("")+'</div>':'')+
   '<div class="ft"><div class="price">'+fmt(p.price)+' <small>'+T.sum+' / '+esc(T.unit[p.unit]||p.unit)+'</small></div>'+
   (na?'<span class="na-l">'+T.na+'</span>':(this.stol?'<div class="qty" data-p="'+p.id+'">'+(q?'<button class="m" data-a="-1">−</button><span>'+q+'</span>':'')+'<button data-a="1">+</button></div>':''))+'</div></div></div>';},
 spy(){if(this.io)this.io.disconnect();this.io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){const id=en.target.id.slice(1);
   document.querySelectorAll("#tabs button").forEach(b=>{const on=b.dataset.c===id;b.classList.toggle("on",on);if(on)b.scrollIntoView({inline:"center",block:"nearest"});});}}),{rootMargin:"-70px 0px -70% 0px"});
  document.querySelectorAll(".cat").forEach(s=>this.io.observe(s));},
 totals(){let n=0,sum=0;for(const k in this.cart){const p=MENU.products.find(x=>x.id==k);if(!p||!p.available)continue;n+=this.cart[k];sum+=p.price*this.cart[k];}return{n,sum};},
 bar(){const T=GT[this.L],t=this.totals(),b=$("#cbar");if(!b)return;b.classList.toggle("hide",!t.n);$("#cbl").textContent=T.cart+" · "+t.n+" "+T.items;$("#cbt").textContent=fmt(t.sum)+" "+T.sum;},
 change(pid,d){this.cart[pid]=Math.max(0,(this.cart[pid]||0)+d);if(!this.cart[pid])delete this.cart[pid];this.save();const y=scrollY;this.list();scrollTo(0,y);if(this.cs)this.cs.set(this.cartHTML());},
 cartHTML(){const T=GT[this.L],t=this.totals();
  return '<div class="row"><h2 class="sp">'+T.cart+'</h2><button class="x" data-close>×</button></div><p class="mut">'+T.table+' '+esc(this.stol)+'</p>'+
   Object.keys(this.cart).map(k=>{const p=MENU.products.find(x=>x.id==k);if(!p)return"";return '<div class="line"><div><b>'+esc(pname(p,this.L))+'</b><div class="mut" style="font-size:13px">'+fmt(p.price)+' × '+this.cart[k]+'</div></div><div class="qty" data-p="'+p.id+'"><button class="m" data-a="-1">−</button><span>'+this.cart[k]+'</span><button data-a="1">+</button></div></div>';}).join("")+
   '<label class="f" for="gcm">'+T.comment+'</label><input id="gcm" maxlength="120" value="'+esc(this.comment)+'">'+
   '<div class="sum t"><span>'+T.total+'</span><span class="money">'+fmt(t.sum)+' '+T.sum+'</span></div>'+
   '<button class="btn ac w" id="gsend" style="margin-top:10px">'+T.send+'</button><button class="btn light w" id="gclr" style="margin-top:8px">'+T.clear+'</button>';},
 cartSheet(){this.cs=sheet(this.cartHTML(),()=>{this.cs=null;});const el=this.cs.el;
  el.addEventListener("click",async e=>{if(e.target.id==="gclr"){this.cart={};this.save();this.cs.close();this.list();}
   if(e.target.id==="gsend"){const items=Object.keys(this.cart).map(k=>({pid:+k,qty:this.cart[k],comment:this.comment}));e.target.disabled=true;
    try{await act("guest_order",{table:this.stol,items});this.cart={};this.comment="";this.save();this.cs.close();this.list();toast(GT[this.L].sent);this.poll();}catch(err){e.target.disabled=false;}}});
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
 async call(kind,pay){try{await act("guest_call",{table:this.stol,kind,pay});toast(kind==="bill"?GT[this.L].billAsked:GT[this.L].called);}catch(e){}},
 askBill(){const T=GT[this.L];const s=sheet('<div class="row"><h2 class="sp">'+T.howPay+'</h2><button class="x" data-close>×</button></div><div class="row" style="margin-top:12px">'+
   Object.keys(PAYN).map(k=>'<button class="btn light" style="flex:1 1 40%" data-pay="'+k+'">'+PAYN[k]+'</button>').join("")+'</div>');
  s.el.addEventListener("click",e=>{const b=e.target.closest("[data-pay]");if(b){s.close();this.call("bill",b.dataset.pay);}});}
};
document.addEventListener("click",e=>{if(view!=="mehmon")return;const b=e.target.closest(".qty[data-p] button");if(b)Guest.change(b.parentElement.dataset.p,+b.dataset.a);});

/* ================= OFITSIANT ================= */
const Waiter={S:null,filter:ls.get("bk_wf","all"),open:null,seen:null,
 async start(){await loadMenu().catch(()=>{});app.innerHTML=staffTop()+'<div class="wrap"><div class="alerts" id="alerts"></div><div class="filters" id="wf"></div><div class="tables" id="tbls"></div></div>';bindTop();
  $("#wf").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.filter=b.dataset.f;ls.set("bk_wf",this.filter);this.render();};
  $("#tbls").onclick=e=>{const b=e.target.closest(".tbl");if(b)this.openTable(+b.dataset.t);};
  $("#alerts").onclick=async e=>{const b=e.target.closest("[data-call]");if(b){await act("call_done",{id:+b.dataset.call});this.poll();return;}
   const t=e.target.closest("[data-open]");if(t)this.openTable(+t.dataset.open);};
  await this.poll();timer=setInterval(()=>this.poll(),4000);},
 async poll(){try{this.S=await api("state");}catch(e){return;}
  const sig=this.S.calls.map(c=>"c"+c.id).concat(...this.S.orders.map(o=>o.items.filter(i=>i.status==="pending"||i.status==="ready").map(i=>i.status[0]+i.id)));
  if(this.seen&&sig.some(x=>!this.seen.has(x)))beep(2);this.seen=new Set(sig);
  if(curView()!=="ofitsiant")return;this.render();if(this.open)this.renderTable();},
 orderOf(tid){return this.S.orders.find(o=>o.table_id===tid);},
 render(){const S=this.S,myId=me.id;
  const al=[];
  S.calls.forEach(c=>al.push('<div class="alert '+(c.kind==="bill"?"bill":"")+'"><span style="font-size:22px">'+(c.kind==="bill"?"🧾":"🔔")+'</span><div class="sp"><b>Stol '+esc(c.table_name)+'</b><div class="mut" style="font-size:13px">'+(c.kind==="bill"?"Hisob so‘radi"+(c.pay?" · "+PAYN[c.pay]:""):"Ofitsiantni chaqiryapti")+' · '+mins(c.created)+' daq oldin</div></div><button class="btn sm" data-open="'+c.table_id+'">Ochish</button><button class="btn sm light" data-call="'+c.id+'">Bajarildi</button></div>'));
  S.orders.forEach(o=>{const p=o.items.filter(i=>i.status==="pending").length,r=o.items.filter(i=>i.status==="ready").length;
   if(p)al.push('<div class="alert pend"><span style="font-size:22px">📲</span><div class="sp"><b>Stol '+esc(o.table)+'</b><div class="mut" style="font-size:13px">Mehmon '+p+' ta taom buyurtma qildi, tasdiqlang</div></div><button class="btn sm" data-open="'+o.table_id+'">Ko‘rish</button></div>');
   if(r)al.push('<div class="alert ready"><span style="font-size:22px">✅</span><div class="sp"><b>Stol '+esc(o.table)+'</b><div class="mut" style="font-size:13px">'+r+' ta taom tayyor, olib boring</div></div><button class="btn sm ok" data-open="'+o.table_id+'">Ochish</button></div>');});
  $("#alerts").innerHTML=al.join("");
  const busy=S.orders.length,mine=S.orders.filter(o=>o.waiter_id===myId).length;
  $("#wf").innerHTML=[["all","Hammasi ("+MENU.tables.length+")"],["mine","Mening stollarim ("+mine+")"],["busy","Band ("+busy+")"],["free","Bo‘sh ("+(MENU.tables.length-busy)+")"]].map(([k,n])=>'<button data-f="'+k+'" class="'+(this.filter===k?"on":"")+'">'+n+'</button>').join("");
  $("#tbls").innerHTML=MENU.tables.map(t=>{const o=this.orderOf(t.id);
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
  const call=this.S.calls.find(c=>c.table_id===o.table_id&&c.kind==="bill");let pay=(call&&call.pay)||"naqd";
  const s=sheet("");const draw=()=>s.set('<div class="row"><h2 class="sp">Stol '+esc(o.table)+' · to‘lov</h2><button class="x" data-close>×</button></div><div class="sum t"><span>Jami</span><span class="money">'+fmt(o.total)+' so‘m</span></div>'+
   '<label class="f">To‘lov turi</label><div class="row">'+Object.keys(PAYN).map(k=>'<button class="btn '+(pay===k?"":"light")+'" style="flex:1 1 40%" data-pay="'+k+'">'+PAYN[k]+'</button>').join("")+'</div>'+
   (pay==="naqd"?'<label class="f" for="cash">Mehmon bergan pul (qaytimni hisoblash uchun)</label><input id="cash" type="number" inputmode="numeric" placeholder="'+o.total+'"><div id="change" class="sum" style="font-size:17px"></div>':'')+
   '<button class="btn ok w" id="doClose" style="margin-top:14px">To‘landi, stolni yopish</button>');
  draw();
  s.el.addEventListener("click",async e=>{const b=e.target.closest("[data-pay]");if(b){pay=b.dataset.pay;draw();return;}
   if(e.target.id==="doClose"){e.target.disabled=true;try{const r=await act("close",{order_id:o.id,pay},"Stol yopildi");s.close();if(this.ts)this.ts.close();if(r&&r.status==="closed"&&confirm("Chekni chop etamizmi?"))printReceipt(r,true);await this.poll();}catch(err){e.target.disabled=false;}}});
  s.el.addEventListener("input",e=>{if(e.target.id==="cash"){const c=+e.target.value||0,ch=c-o.total;s.el.querySelector("#change").innerHTML=c?'<span>Qaytim</span><b style="color:'+(ch<0?"var(--bad)":"var(--ok)")+'">'+(ch<0?"Yetmaydi: "+fmt(-ch):fmt(ch))+' so‘m</b>':"";}});}
};

function printReceipt(o,paid){const s=MENU.settings,line=(a,b)=>'<div class="r"><span>'+a+'</span><span>'+b+'</span></div>';
 const items=o.items.filter(i=>i.status!=="canceled"&&i.status!=="pending");
 $("#receipt").innerHTML='<h4>'+esc(s.name)+'</h4><div class="c">'+esc(s.address)+'<br>'+esc(s.phone)+'</div><hr>'+line("Chek №"+o.id,"Stol "+esc(o.table))+line("Ofitsiant",esc(o.waiter||"-"))+
  line("Sana",dstr(o.closed||Math.floor(Date.now()/1000))+" "+hm(o.closed||Math.floor(Date.now()/1000)))+(o.guests?line("Mehmonlar",o.guests):"")+'<hr>'+
  items.map(i=>'<div>'+esc(i.name)+'</div>'+line("  "+i.qty+" × "+fmt(i.price),fmt(i.qty*i.price))).join("")+'<hr>'+line("Taomlar",fmt(o.subtotal))+
  (o.discount_sum?line("Chegirma "+o.discount+"%","−"+fmt(o.discount_sum)):"")+(o.service_sum?line("Xizmat haqi "+o.service+"%",fmt(o.service_sum)):"")+
  '<div class="r" style="font-weight:bold;font-size:15px"><span>JAMI</span><span>'+fmt(o.total)+' so‘m</span></div>'+(paid?line("To‘lov",PAYN[o.pay]||o.pay):'<div class="c">(to‘lanmagan)</div>')+'<hr><div class="c">Rahmat! Yana kutib qolamiz.</div>';
 setTimeout(()=>window.print(),50);}

/* ================= OSHXONA ================= */
const Kitchen={S:null,st:ls.get("bk_ks","all"),seen:null,
 async start(){app.innerHTML=staffTop()+'<div class="wrap"><div class="filters" id="kf"></div><div class="k-grid" id="kg"></div></div>';bindTop();
  $("#kf").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.st=b.dataset.s;ls.set("bk_ks",this.st);this.render();};
  $("#kg").onclick=async e=>{const b=e.target.closest("[data-is]");if(!b)return;b.disabled=true;try{await act("item_status",{id:+b.dataset.is,status:b.dataset.s});await this.poll();}catch(err){b.disabled=false;}};
  await this.poll();timer=setInterval(()=>this.poll(),4000);},
 async poll(){try{this.S=await api("state");}catch(e){return;}const ids=[];this.S.orders.forEach(o=>o.items.forEach(i=>{if(i.status==="new")ids.push(i.id);}));
  if(this.seen&&ids.some(x=>!this.seen.has(x)))beep(3);this.seen=new Set(ids);if(curView()==="oshxona")this.render();},
 render(){const S=this.S,f=i=>this.st==="all"||i.station===this.st;
  const cnt=k=>S.orders.reduce((a,o)=>a+o.items.filter(i=>(k==="all"||i.station===k)&&(i.status==="new"||i.status==="cooking")).length,0);
  $("#kf").innerHTML=[["all","Hammasi"],["mangal","Mangal"],["oshxona","Oshxona"],["bar","Bar"]].map(([k,n])=>'<button data-s="'+k+'" class="'+(this.st===k?"on":"")+'">'+n+' ('+cnt(k)+')</button>').join("");
  const cards=S.orders.map(o=>{const its=o.items.filter(i=>f(i)&&(i.status==="new"||i.status==="cooking"||(i.status==="ready"&&mins(i.updated)<10)));
   if(!its.some(i=>i.status!=="ready"))return null;const old=Math.min(...its.filter(i=>i.status!=="ready").map(i=>i.created));return {o,its,old};}).filter(Boolean).sort((a,b)=>a.old-b.old);
  $("#kg").innerHTML=cards.map(({o,its,old})=>{const m=mins(old);
   return '<div class="kcard'+(m>=20?" vlate":m>=10?" late":"")+'"><header><b>Stol '+esc(o.table)+'</b><span class="sp mut" style="font-size:13px">'+esc(o.waiter||"")+'</span><span class="chip '+(m>=20?"canceled":m>=10?"cooking":"new")+'" style="text-decoration:none">'+m+' daq</span></header>'+
    its.map(i=>'<div class="it '+i.status+'"><span class="q">'+i.qty+'×</span><span class="nm">'+esc(i.name)+(i.comment?'<small>'+esc(i.comment)+'</small>':'')+'<small class="mut" style="color:var(--mut)">'+STN[i.station]+' · '+hm(i.created)+'</small></span>'+
     (i.status==="new"?'<button class="btn sm" data-is="'+i.id+'" data-s="cooking">Boshlash</button>':i.status==="cooking"?'<button class="btn sm ok" data-is="'+i.id+'" data-s="ready">Tayyor</button>':'<span class="chip ready">Tayyor</span>')+'</div>').join("")+'</div>';}).join("")||'<div class="empty" style="grid-column:1/-1">Hozircha buyurtma yo‘q. Yangi buyurtma kelsa, ovoz chiqadi.</div>';}
};

/* ================= EGASI ================= */
const Admin={tab:ls.get("bk_at","bugun"),D:null,from:today(),to:today(),R:null,
 async start(){app.innerHTML=staffTop()+'<div class="wrap"><div class="tabs" id="at"></div><div id="ac"></div></div>';bindTop();
  $("#at").onclick=e=>{const b=e.target.closest("button");if(!b)return;this.tab=b.dataset.t;ls.set("bk_at",this.tab);this.show();};
  await this.load();this.show();},
 async load(){this.D=await act("admin_data");MENU={settings:this.D.settings,cats:this.D.cats,products:this.D.products,tables:this.D.tables};},
 show(){$("#at").innerHTML=[["bugun","Hisobot"],["zal","Zal"],["menyu","Menyu"],["stol","Stollar va QR"],["xodim","Xodimlar"],["sozlama","Sozlamalar"]].map(([k,n])=>'<button data-t="'+k+'" class="'+(this.tab===k?"on":"")+'">'+n+'</button>').join("");
  clearInterval(timer);timer=null;$("#ac").onclick=null;this[this.tab]();},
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
    '<div class="tables">'+MENU.tables.map(t=>{const o=S.orders.find(x=>x.table_id===t.id);return '<div class="tbl'+(o?" busy":"")+'"><span class="n">'+esc(t.name)+'</span>'+(o?'<span class="money">'+fmt(o.total)+'</span><small>'+esc(o.waiter||"—")+' · '+mins(o.opened)+' daq · '+o.items.filter(i=>i.status!=="canceled").length+' taom</small>':'<small>Bo‘sh</small>')+'</div>';}).join("")+'</div>';}catch(e){}};
  draw();timer=setInterval(draw,6000);},
 /* --- menyu --- */
 menyu(){const D=this.D;$("#ac").innerHTML='<div class="row" style="margin-bottom:10px"><button class="btn ac" id="np">+ Yangi taom</button><button class="btn light" id="nc">+ Yangi bo‘lim</button></div>'+
  D.cats.map(c=>'<div class="panel"><div class="row"><h3 class="sp" style="margin:0">'+esc(c.uz)+' <small class="mut" style="font:600 12px Manrope">'+esc(c.ru)+' · '+STN[c.station]+'</small></h3><button class="btn sm light" data-ec="'+c.id+'">Tahrirlash</button></div><div class="plist">'+
   D.products.filter(p=>p.cat_id===c.id).map(p=>'<div class="p"><button class="sw'+(p.available?" on":"")+'" data-tg="'+p.id+'" title="'+(p.available?"Bor":"Tugagan")+'" aria-label="Bor yoki tugagan"></button><div class="sp"><b>'+esc(p.uz)+'</b><div class="mut" style="font-size:13px">'+fmt(p.price)+' so‘m / '+esc(p.unit)+(p.available?"":' · <b style="color:var(--bad)">tugagan</b>')+'</div></div><button class="btn sm light" data-ep="'+p.id+'">Tahrirlash</button></div>').join("")+'</div></div>').join("");
  $("#np").onclick=()=>this.editP({});$("#nc").onclick=()=>this.editC({});
  $("#ac").onclick=async e=>{const b=e.target.closest("button");if(!b)return;
   if(b.dataset.tg){await act("toggle_product",{id:+b.dataset.tg});await this.load();this.menyu();}
   if(b.dataset.ep)this.editP(D.products.find(p=>p.id===+b.dataset.ep));if(b.dataset.ec)this.editC(D.cats.find(c=>c.id===+b.dataset.ec));};},
 editC(c){const s=sheet('<div class="row"><h2 class="sp">'+(c.id?"Bo‘limni tahrirlash":"Yangi bo‘lim")+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">Nomi (o‘zbekcha)</label><input id="cu" value="'+esc(c.uz||"")+'"><label class="f">Nomi (ruscha)</label><input id="cr" value="'+esc(c.ru||"")+'">'+
   '<label class="f">Qayerda tayyorlanadi</label><select id="cs">'+Object.keys(STN).map(k=>'<option value="'+k+'"'+(c.station===k?" selected":"")+'>'+STN[k]+'</option>').join("")+'</select>'+
   '<label class="f">Belgi</label><select id="ci">'+Object.keys(ICON).map(k=>'<option'+(c.icon===k?" selected":"")+'>'+k+'</option>').join("")+'</select><label class="f">Tartib raqami</label><input id="co" type="number" value="'+(c.sort||0)+'">'+
   '<button class="btn w" id="csave" style="margin-top:14px">Saqlash</button>'+(c.id?'<button class="btn bad w" id="cdel" style="margin-top:8px">O‘chirish</button>':''));
  s.el.addEventListener("click",async e=>{const v=id=>s.el.querySelector(id).value;
   if(e.target.id==="csave"){try{await act("save_cat",{id:c.id,uz:v("#cu"),ru:v("#cr"),station:v("#cs"),icon:v("#ci"),sort:+v("#co")},"Saqlandi");s.close();await this.load();this.menyu();}catch(err){}}
   if(e.target.id==="cdel"&&confirm("Bo‘limni o‘chirasizmi?")){try{await act("del_cat",{id:c.id},"O‘chirildi");s.close();await this.load();this.menyu();}catch(err){}}});},
 editP(p){const D=this.D,tags=(p.tags||"").split(",");let img=p.img||"";
  const s=sheet('<div class="row"><h2 class="sp">'+(p.id?"Taomni tahrirlash":"Yangi taom")+'</h2><button class="x" data-close>×</button></div>'+
   '<label class="f">Bo‘lim</label><select id="pc">'+D.cats.map(c=>'<option value="'+c.id+'"'+(p.cat_id===c.id?" selected":"")+'>'+esc(c.uz)+'</option>').join("")+'</select>'+
   '<label class="f">Nomi (o‘zbekcha)</label><input id="pu" value="'+esc(p.uz||"")+'"><label class="f">Nomi (ruscha)</label><input id="pr" value="'+esc(p.ru||"")+'">'+
   '<label class="f">Tavsif (o‘zbekcha)</label><input id="pdu" value="'+esc(p.duz||"")+'"><label class="f">Tavsif (ruscha)</label><input id="pdr" value="'+esc(p.dru||"")+'">'+
   '<div class="row"><div class="sp"><label class="f">Narx (so‘m)</label><input id="pp" type="number" inputmode="numeric" value="'+(p.price||"")+'"></div><div class="sp"><label class="f">Birlik</label><select id="pn">'+["six","porsiya","dona","choynak","kg"].map(u=>'<option'+(p.unit===u?" selected":"")+'>'+u+'</option>').join("")+'</select></div></div>'+
   '<label class="f">Belgilar</label><div class="row">'+[["top","Ko‘p so‘raladi"],["new","Yangi"],["hot","Achchiq"],["veg","Vegetarian"]].map(([k,n])=>'<label class="chip" style="padding:8px 12px"><input type="checkbox" value="'+k+'" class="ptag" style="width:auto"'+(tags.includes(k)?" checked":"")+'> '+n+'</label>').join("")+'</div>'+
   '<label class="f">Rasm (ixtiyoriy, 2 MB gacha)</label><div class="row"><div class="dish" style="padding:0;border:0"><div class="pic" id="pimg">'+(img?'<img src="'+esc(img)+'" alt="">':'')+'</div></div><input type="file" id="pf" accept="image/jpeg,image/png,image/webp" style="flex:1"><button class="btn sm light" id="pix">Olib tashlash</button></div>'+
   '<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pa" style="width:auto"'+(p.id&&!p.available?"":" checked")+'> Hozir bor</label><label class="f">Tartib raqami</label><input id="po" type="number" value="'+(p.sort||0)+'">'+
   '<button class="btn w" id="psave" style="margin-top:14px">Saqlash</button>'+(p.id?'<button class="btn bad w" id="pdel" style="margin-top:8px">O‘chirish</button>':''));
  s.el.addEventListener("change",e=>{if(e.target.id!=="pf")return;const f=e.target.files[0];if(!f)return;if(f.size>2*1024*1024){toast("Rasm 2 MB dan kichik bo‘lsin",true);return;}
   const r=new FileReader();r.onload=()=>{img=r.result;s.el.querySelector("#pimg").innerHTML='<img src="'+img+'" alt="">';};r.readAsDataURL(f);});
  s.el.addEventListener("click",async e=>{const v=id=>s.el.querySelector(id).value;
   if(e.target.id==="pix"){img="";s.el.querySelector("#pimg").innerHTML="";}
   if(e.target.id==="psave"){const tg=[...s.el.querySelectorAll(".ptag:checked")].map(x=>x.value).join(",");
    try{await act("save_product",{id:p.id,cat_id:+v("#pc"),uz:v("#pu"),ru:v("#pr"),duz:v("#pdu"),dru:v("#pdr"),price:+v("#pp"),unit:v("#pn"),tags:tg,img,available:s.el.querySelector("#pa").checked,sort:+v("#po")},"Saqlandi");s.close();await this.load();this.menyu();}catch(err){}}
   if(e.target.id==="pdel"&&confirm("Taomni o‘chirasizmi?")){try{await act("del_product",{id:p.id},"O‘chirildi");s.close();await this.load();this.menyu();}catch(err){}}});},
 /* --- stollar va QR --- */
 stol(){const D=this.D,base=location.origin+location.pathname.replace(/(ofitsiant|oshxona|admin)\/?$/,"");
  $("#ac").innerHTML='<div class="cols"><div class="panel"><h3>Stollar</h3><p class="mut" style="font-size:13px">Har qatorga bitta stol nomi. Masalan: 1, 2, 3 yoki Supa 1, VIP xona.</p><textarea id="tn" rows="10">'+esc(D.all_tables.filter(t=>t.active).map(t=>t.name).join("\n"))+'</textarea>'+
   '<div class="row" style="margin-top:8px"><input id="tc" type="number" min="1" max="200" placeholder="Soni" style="width:100px"><button class="btn sm light" id="tgen">1 dan N gacha yozish</button><span class="sp"></span><button class="btn" id="tsave">Saqlash</button></div></div>'+
   '<div class="panel"><h3>QR kodlar</h3><p class="mut" style="font-size:13px">Har stolga kartochka chiqadi. Chop etib stolga qo‘ying. Mehmon skanerlasa, menyu shu stol bilan ochiladi.</p><label class="f">Menyu manzili</label><input id="qb" value="'+esc(base)+'"><button class="btn w" id="qp" style="margin-top:10px">🖨 Hammasini chop etish</button></div></div><div class="qcards" id="qc"></div>';
  const cards=()=>{const b=$("#qb").value.trim();return MENU.tables.map(t=>{const url=b+(b.includes("?")?"&":"?")+"stol="+encodeURIComponent(t.name);const q=qrcode(0,"M");q.addData(url);q.make();
   return '<div class="qcard">'+LOGO+'<b>'+esc(MENU.settings.name)+'</b><div class="t">Stol '+esc(t.name)+'</div>'+q.createSvgTag({cellSize:4,margin:2,scalable:true}).replace("<svg ",'<svg class="q" ')+'<small>Menyu va buyurtma uchun skanerlang</small><small>Сканируйте для меню и заказа</small></div>';}).join("");};
  const draw=()=>{$("#qc").innerHTML=cards();};draw();$("#qb").oninput=draw;
  $("#tgen").onclick=()=>{const n=Math.min(200,Math.max(1,+$("#tc").value||0));if(n)$("#tn").value=Array.from({length:n},(_,i)=>i+1).join("\n");};
  $("#tsave").onclick=async()=>{try{await act("save_tables",{names:$("#tn").value.split("\n")},"Saqlandi");await this.load();this.stol();}catch(e){}};
  $("#qp").onclick=()=>{$("#printQR").innerHTML='<div class="qcards">'+cards()+'</div>';document.body.classList.add("printqr");setTimeout(()=>{window.print();document.body.classList.remove("printqr");},60);};},
 /* --- xodimlar --- */
 xodim(){const D=this.D;$("#ac").innerHTML='<div class="panel"><div class="row"><h3 class="sp" style="margin:0">Xodimlar</h3><button class="btn ac sm" id="ns">+ Xodim qo‘shish</button></div><div class="scroll"><table class="t" style="margin-top:8px"><tr><th>Ism</th><th>Vazifa</th><th>Holat</th><th></th></tr>'+
   D.staff.map(s=>'<tr><td><b>'+esc(s.name)+'</b></td><td>'+ROLEN[s.role]+'</td><td>'+(s.active?'<span class="chip ready">Ishlaydi</span>':'<span class="chip served">O‘chirilgan</span>')+'</td><td class="r"><button class="btn sm light" data-es="'+s.id+'">Tahrirlash</button></td></tr>').join("")+'</table></div>'+
   '<p class="mut" style="font-size:13px;margin-top:10px">Har bir xodim o‘z PIN kodi bilan kiradi. Ofitsiant stollar va cheklarni, oshxona faqat taomlarni ko‘radi, egasi hammasini boshqaradi.</p></div>';
  $("#ns").onclick=()=>this.editS({active:1,role:"waiter"});$("#ac").onclick=e=>{const b=e.target.closest("[data-es]");if(b)this.editS(D.staff.find(s=>s.id===+b.dataset.es));};},
 editS(st){const s=sheet('<div class="row"><h2 class="sp">'+(st.id?"Xodimni tahrirlash":"Yangi xodim")+'</h2><button class="x" data-close>×</button></div><label class="f">Ismi</label><input id="sn" value="'+esc(st.name||"")+'">'+
   '<label class="f">Vazifasi</label><select id="sr">'+Object.keys(ROLEN).map(k=>'<option value="'+k+'"'+(st.role===k?" selected":"")+'>'+ROLEN[k]+'</option>').join("")+'</select>'+
   '<label class="f">PIN kod (4-8 raqam)'+(st.id?", o‘zgartirmasangiz bo‘sh qoldiring":"")+'</label><input id="sp" inputmode="numeric" maxlength="8" autocomplete="off">'+
   '<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sa" style="width:auto"'+(st.active?" checked":"")+'> Ishlaydi</label><button class="btn w" id="ssave" style="margin-top:14px">Saqlash</button>');
  s.el.addEventListener("click",async e=>{if(e.target.id!=="ssave")return;const v=id=>s.el.querySelector(id).value;
   try{await act("save_staff",{id:st.id,name:v("#sn"),role:v("#sr"),pin:v("#sp"),active:s.el.querySelector("#sa").checked},"Saqlandi");s.close();await this.load();this.xodim();}catch(err){}});},
 /* --- sozlamalar --- */
 sozlama(){const s=this.D.settings,f=(k,l,t)=>'<label class="f">'+l+'</label><input id="s_'+k+'" type="'+(t||"text")+'" value="'+esc(s[k]==null?"":s[k])+'">';
  $("#ac").innerHTML='<div class="cols"><div class="panel"><h3>Restoran</h3>'+f("name","Nomi")+f("about_uz","Qisqa tavsif (o‘zbekcha)")+f("about_ru","Qisqa tavsif (ruscha)")+f("phone","Telefon")+f("address","Manzil")+
   '<div class="row"><div class="sp">'+f("open_from","Ochiladi","time")+'</div><div class="sp">'+f("open_to","Yopiladi","time")+'</div></div>'+f("wifi","Wi‑Fi paroli (mehmonlarga ko‘rinadi)")+'</div>'+
   '<div class="panel"><h3>Hisob-kitob</h3>'+f("service","Xizmat haqi, %","number")+f("max_discount","Ofitsiant bera oladigan eng katta chegirma, %","number")+
   '<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s_guest_order" style="width:auto"'+(s.guest_order?" checked":"")+'> Mehmonlar QR menyudan o‘zi buyurtma bera oladi</label>'+
   '<h3 style="margin-top:16px">Telegram xabarlari (ixtiyoriy)</h3><p class="mut" style="font-size:13px">Mehmon buyurtmasi va yopilgan cheklar egasining Telegram\'iga keladi.</p>'+f("tg_token","Bot tokeni")+f("tg_chat","Chat ID")+'</div></div>'+
   '<button class="btn w" id="ssv" style="max-width:360px">Saqlash</button>';
  $("#ssv").onclick=async()=>{const d={};["name","about_uz","about_ru","phone","address","open_from","open_to","wifi","service","max_discount","tg_token","tg_chat"].forEach(k=>d[k]=$("#s_"+k).value);d.guest_order=$("#s_guest_order").checked;
   try{await act("save_settings",d,"Saqlandi");await this.load();}catch(e){}};}
};
function link(v){if(window.DEMO_API)return "#"+v;const base=location.pathname.replace(/(ofitsiant|oshxona|admin)\/?$/,"");return base+(v||"");}

route();
})();
