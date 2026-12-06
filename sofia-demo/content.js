/* Shared copy + behaviour for the luxury versions (site5–7).
   Pages mark text with data-i="key"; optional hooks: #lang, #heroV/#snd, .vbox, #gal, #tm/#ph/#mb/#br. */
(function(){
const SHOTS=[["img/stage.jpg","stage"],["img/style.webp","style"],["img/home-1.webp","home"],["img/still-upper-press.jpg","shoulders"],["img/still-glute-kick.jpg","glutes"],["img/home-2.webp","home"],["img/still-squat-arms.jpg","squat"],["img/still-upper-fly.jpg","back"],["img/still-glute-lift.jpg","glutes"],["img/still-upper-raise.jpg","shoulders"]];
const T={
he:{n1:"הדגמות",n2:"תוכניות",n3:"הצטרפות",n4:"גלריה",
kicker:"פלטפורמת אימונים לנשים",lead:"תוכניות אימון לבית ולחדר הכושר. סופיה מדגימה כל תרגיל בעצמה, ואת רושמת כל סט, בקצב שלך.",
cta1:"לבחירת תוכנית",cta2:"לצפייה בהדגמה",avail:"ל־Android ול־iPhone, בעברית, ברוסית ובאנגלית.",soundOn:"הפעלת קול",soundOff:"השתקה",
dT:"היא מראה, את עושה",dP:"שלוש הדגמות מקוריות של סופיה, עם הקול שלה. את התוכנית המלאה מקבלים בפנים.",
v1:"כתפיים וגב עם משקולות",v1s:"34 שניות, עם הקול שלה",v2:"ישבן עם גומייה וכיסא",v2s:"25 שניות, עם הקול שלה",v3:"סקוואט עם הרמת ידיים",v3s:"10 שניות, בלי קול",
dNote:"אלה קטעי הדגמה ולא אימון מלא, וצפייה בהם לא נרשמת כאימון שהושלם.",
prT:"התוכניות",prP:"בבית או בחדר הכושר, למתחילות ולמתקדמות. כל תוכנית בנויה סביב ההדגמות של סופיה.",
p1:"מתחילות בבית",p1d:"כניסה לתנועה עם ציוד מינימלי, בקצב שלך.",p1t:"בית, מתחילות",
p2:"מתקדמות בבית",p2d:"יותר עומס ויותר אתגר, בלי לצאת מהבית.",p2t:"בית, מתקדמות",
p3:"ישבן",p3d:"דגש על פלג הגוף התחתון, עם גומייה וכיסא או בחדר הכושר.",p3t:"בית וחדר כושר",
p4:"כתפיים ופלג עליון",p4d:"כתפיים, גב וזרועות למתאמנות מתקדמות.",p4t:"חדר כושר, מתקדמות",
ready:"יש הדגמות",soon:"בצילום, בקרוב",
jT:"שתי דרכים להצטרף",jP:"תוכנית אחת שנפתחת מיד, או מנוי חודשי שנפתח שלב אחרי שלב.",
j1:"תוכנית בודדת",j1a:"כל התוכנית נפתחת מיד",j1b:"הדגמות של סופיה לכל תרגיל",j1c:"יומן סטים, משקלים וחזרות",
j2:"מנוי חודשי",j2a:"מסלול מדורג, שלב אחרי שלב",j2b:"יומן תזונה ומחשבון מנות",j2c:"הצעה לתוכנית המשך",
tbd:"המחיר ייקבע בהמשך",choose:"בחירה",jNote:"הדגמה פרטית: תכולת החבילות והמחירים עוד בהחלטה, ואין חיוב.",
sT:"איך זה עובד",s1:"נכנסים עם הטלפון",s1d:"מספר טלפון וקוד ב־SMS, בלי סיסמאות.",s2:"בוחרים תוכנית",s2d:"בית או חדר כושר, תוכנית אחת או מנוי.",
s3:"מתאמנים ורושמים",s3d:"צופים בהדגמה ורושמים משקל וחזרות לכל סט.",s4:"ממשיכים הלאה",s4d:"בסוף התוכנית מחכה הצעה להמשך.",
openApp:"לאפליקציית ההדגמה",appNote:"תזכורות רק אם ביקשת, ותמיכה טכנית ב־WhatsApp.",
gT:"עוד מסופיה",gP:"צילומים מקוריים ותמונות מתוך סרטוני ההדגמה. לחצי על תמונה להגדלה.",
lab:{stage:"על הבמה",shoulders:"כתפיים",home:"בבית",glutes:"ישבן",style:"מחוץ לאימון",squat:"סקוואט",back:"גב"},
mT:"רגע בשבילך",mD:"שלוש דקות של תנועה ונשימה, בקצב שלך.",start:"התחילי",pause:"השהי",again:"עוד פעם",inh:"שאיפה",exh:"נשיפה",done:"סיימת את הרגע שלך",
foot:"הדגמה פרטית ללא חיוב.",wa:"תמיכה ב־WhatsApp",privacy:"מדיניות פרטיות",ver:"גרסאות",app:"אפליקציה"},
ru:{n1:"Демо",n2:"Программы",n3:"Как присоединиться",n4:"Галерея",
kicker:"Платформа тренировок для женщин",lead:"Программы для дома и зала. София сама показывает каждое упражнение, а ты записываешь каждый подход, в своём темпе.",
cta1:"Выбрать программу",cta2:"Смотреть демо",avail:"Для Android и iPhone, на иврите, русском и английском.",soundOn:"Включить звук",soundOff:"Выключить звук",
dT:"Она показывает, ты делаешь",dP:"Три оригинальных демо Софии с её голосом. Полную программу ты получаешь внутри.",
v1:"Плечи и спина с гантелями",v1s:"34 секунды, с её голосом",v2:"Ягодицы с резинкой и стулом",v2s:"25 секунд, с её голосом",v3:"Присед с подъёмом рук",v3s:"10 секунд, без звука",
dNote:"Это демо-фрагменты, а не полные тренировки. Просмотр не засчитывается как выполненная тренировка.",
prT:"Программы",prP:"Дома или в зале, для новичков и продвинутых. Каждая программа построена вокруг демонстраций Софии.",
p1:"Новичкам дома",p1d:"Начинаем двигаться с минимумом инвентаря, в твоём темпе.",p1t:"дом, новичкам",
p2:"Продвинутым дома",p2d:"Больше нагрузки и вызова, не выходя из дома.",p2t:"дом, продвинутым",
p3:"Ягодицы",p3d:"Акцент на нижнюю часть тела: резинка и стул дома или зал.",p3t:"дом и зал",
p4:"Плечи и верх тела",p4d:"Плечи, спина и руки для продвинутых.",p4t:"зал, продвинутым",
ready:"Есть демо",soon:"Снимается, скоро",
jT:"Два способа присоединиться",jP:"Одна программа, которая открывается сразу, или подписка на месяц с поэтапным доступом.",
j1:"Одна программа",j1a:"Вся программа открывается сразу",j1b:"Демонстрации Софии к каждому упражнению",j1c:"Дневник подходов, веса и повторов",
j2:"Подписка на месяц",j2a:"Поэтапный путь, шаг за шагом",j2b:"Дневник питания и калькулятор порций",j2c:"Предложение следующей программы",
tbd:"Цена определится позже",choose:"Выбрать",jNote:"Частное демо: состав пакетов и цены ещё обсуждаются, оплаты нет.",
sT:"Как это работает",s1:"Вход по телефону",s1d:"Номер и код из SMS, без паролей.",s2:"Выбираешь программу",s2d:"Дом или зал, одна программа или подписка.",
s3:"Тренируешься и записываешь",s3d:"Смотришь демо и записываешь вес и повторы каждого подхода.",s4:"Идёшь дальше",s4d:"В конце программы ждёт предложение продолжения.",
openApp:"Демо-приложение",appNote:"Напоминания только по желанию и техподдержка в WhatsApp.",
gT:"Ещё от Софии",gP:"Оригинальные фото и кадры из демо-видео. Нажми на фото, чтобы увеличить.",
lab:{stage:"На сцене",shoulders:"Плечи",home:"Дома",glutes:"Ягодицы",style:"Вне тренировки",squat:"Присед",back:"Спина"},
mT:"Момент для себя",mD:"Три минуты движения и дыхания в твоём темпе.",start:"Начать",pause:"Пауза",again:"Ещё раз",inh:"Вдох",exh:"Выдох",done:"Твой момент завершён",
foot:"Частное демо без оплаты.",wa:"Поддержка в WhatsApp",privacy:"Политика конфиденциальности",ver:"Версии",app:"Приложение"},
en:{n1:"Demos",n2:"Programs",n3:"Joining",n4:"Gallery",
kicker:"A training platform for women",lead:"Home and gym training programs. Sofia demonstrates every exercise herself, and you log every set, at your own pace.",
cta1:"Choose a program",cta2:"Watch a demo",avail:"For Android and iPhone, in Hebrew, Russian and English.",soundOn:"Turn sound on",soundOff:"Mute",
dT:"She shows you, you do it",dP:"Three of Sofia's original demos, in her own voice. The full program is inside.",
v1:"Shoulders and back with dumbbells",v1s:"34 seconds, in her own voice",v2:"Glutes with a band and chair",v2s:"25 seconds, in her own voice",v3:"Squat with arm raise",v3s:"10 seconds, no sound",
dNote:"These are demo clips, not full workouts, and watching them isn't logged as a completed session.",
prT:"The programs",prP:"At home or in the gym, for beginners and advanced. Every program is built around Sofia's demos.",
p1:"Home for beginners",p1d:"Get moving with minimal gear, at your own pace.",p1t:"home, beginner",
p2:"Home, advanced",p2d:"More load and more challenge without leaving home.",p2t:"home, advanced",
p3:"Glutes",p3d:"Lower-body focus, with a band and chair at home or in the gym.",p3t:"home and gym",
p4:"Shoulders and upper body",p4d:"Shoulders, back and arms for advanced trainees.",p4t:"gym, advanced",
ready:"Demos ready",soon:"Filming soon",
jT:"Two ways to join",jP:"One program that opens right away, or a monthly membership that opens step by step.",
j1:"Single program",j1a:"The whole program opens right away",j1b:"Sofia's demo for every exercise",j1c:"Log of sets, weights and reps",
j2:"Monthly membership",j2a:"A staged path, step by step",j2b:"Nutrition log and portion calculator",j2c:"A follow-up program offer",
tbd:"Price to be set",choose:"Choose",jNote:"Private demo: package contents and prices are still being decided, and nothing is charged.",
sT:"How it works",s1:"Log in with your phone",s1d:"Phone number and an SMS code, no passwords.",s2:"Pick a program",s2d:"Home or gym, one program or a membership.",
s3:"Train and log",s3d:"Watch the demo, then log weight and reps for each set.",s4:"Keep going",s4d:"At the end of a program, a follow-up offer is waiting.",
openApp:"Open the demo app",appNote:"Reminders only if you ask, and tech support on WhatsApp.",
gT:"More of Sofia",gP:"Original photos and stills from her demo videos. Tap a photo to enlarge it.",
lab:{stage:"On stage",shoulders:"Shoulders",home:"At home",glutes:"Glutes",style:"Off duty",squat:"Squat",back:"Back"},
mT:"A moment for you",mD:"Three minutes of movement and breath, at your own pace.",start:"Start",pause:"Pause",again:"Again",inh:"Breathe in",exh:"Breathe out",done:"Your moment is done",
foot:"Private demo, no charges.",wa:"WhatsApp support",privacy:"Privacy policy",ver:"Versions",app:"App"}
};
const KEY="sofia-lux-lang";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let lang="he";

// lightbox (styled by the page through --lb-bg / --lb-acc / --lb-ink)
const lb=document.createElement("div");lb.className="lux-lb";lb.hidden=true;
lb.innerHTML='<img alt=""><button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous">‹</button><button class="nx" aria-label="Next">›</button><p></p>';
const st=document.createElement("style");
st.textContent='.lux-lb{position:fixed;inset:0;z-index:80;background:var(--lb-bg,rgba(0,0,0,.92));display:grid;place-items:center;padding:16px}.lux-lb[hidden]{display:none}.lux-lb img{max-width:min(92vw,540px);max-height:80vh;border-radius:var(--lb-r,6px)}.lux-lb button{position:absolute;width:50px;height:50px;border-radius:50%;background:var(--lb-acc,#fff);color:var(--lb-ink,#000);font-size:26px;border:0;cursor:pointer}.lux-lb .x{top:16px;right:16px}.lux-lb .pv{left:12px;top:calc(50% - 25px)}.lux-lb .nx{right:12px;top:calc(50% - 25px)}.lux-lb p{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:var(--lb-acc,#fff)}';
document.head.appendChild(st);document.body.appendChild(lb);
let cur=0;
const show=i=>{cur=(i+SHOTS.length)%SHOTS.length;const k=SHOTS[cur][1];lb.querySelector("img").src=SHOTS[cur][0];lb.querySelector("img").alt=T[lang].lab[k];lb.querySelector("p").textContent=T[lang].lab[k];lb.hidden=false;lb.querySelector(".x").focus()};
lb.querySelector(".x").onclick=()=>lb.hidden=true;lb.querySelector(".pv").onclick=()=>show(cur-1);lb.querySelector(".nx").onclick=()=>show(cur+1);
lb.onclick=e=>{if(e.target===lb)lb.hidden=true};
document.addEventListener("keydown",e=>{if(lb.hidden)return;if(e.key==="Escape")lb.hidden=true;if(e.key==="ArrowRight")show(cur+1);if(e.key==="ArrowLeft")show(cur-1)});

const heroV=$("heroV");
function setLang(l){
  lang=T[l]?l:"he";const d=T[lang];
  document.documentElement.lang=lang;document.documentElement.dir=lang==="he"?"rtl":"ltr";
  document.querySelectorAll("[data-i]").forEach(e=>{const v=d[e.dataset.i];if(typeof v==="string")e.textContent=v});
  document.querySelectorAll("#lang [data-l]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.l===lang)));
  const g=$("gal");if(g)g.innerHTML=SHOTS.map(([s,k],i)=>`<button class="g" data-n="${i}"><img src="${s}" alt="${esc(d.lab[k])}"><span>${esc(d.lab[k])}</span></button>`).join("");
  if(heroV&&$("snd"))$("snd").textContent=heroV.muted?d.soundOn:d.soundOff;
  syncMoment();
  try{localStorage.setItem(KEY,lang)}catch(e){}
}
const lg=$("lang");if(lg)lg.onclick=e=>{const b=e.target.closest("[data-l]");if(b)setLang(b.dataset.l)};
const g=$("gal");if(g)g.onclick=e=>{const b=e.target.closest(".g");if(b)show(+b.dataset.n)};
if(heroV&&$("snd"))$("snd").onclick=()=>{heroV.muted=!heroV.muted;heroV.play();$("snd").textContent=heroV.muted?T[lang].soundOn:T[lang].soundOff};

document.querySelectorAll(".vbox").forEach(w=>{const v=w.querySelector("video");
  w.querySelector(".play").onclick=()=>{document.querySelectorAll(".vbox video").forEach(o=>{if(o!==v)o.pause()});if(heroV){heroV.muted=true;if($("snd"))$("snd").textContent=T[lang].soundOn}w.classList.add("on");v.controls=true;v.play()};
  v.addEventListener("play",()=>document.querySelectorAll(".vbox video").forEach(o=>{if(o!==v)o.pause()}))});

// a moment for you: 180 s, 8 s breath cycle
let left=180,iv=null,finished=false;
function syncMoment(){
  if(!$("tm"))return;const d=T[lang];
  $("tm").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  if($("ph"))$("ph").textContent=iv?(((180-left)%8)<4?d.inh:d.exh):(finished?d.done:"");
  if($("mb"))$("mb").textContent=iv?d.pause:(finished?d.again:d.start);
  if($("br")){$("br").classList.toggle("run",!!iv);$("br").style.setProperty("--p",((180-left)/180*100)+"%")}
}
if($("mb"))$("mb").onclick=()=>{
  if(iv){clearInterval(iv);iv=null;return syncMoment()}
  if(finished||left<=0){left=180;finished=false}
  iv=setInterval(()=>{left--;if(left<=0){clearInterval(iv);iv=null;finished=true}syncMoment()},1000);syncMoment();
};
let sl="he";try{sl=localStorage.getItem(KEY)||"he"}catch(e){}
window.setLang=setLang;setLang(sl);
})();
