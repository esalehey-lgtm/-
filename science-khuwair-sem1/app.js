/* نسخة الصف السادس من محرك منصة مدرسة الخوير للعلوم — مبنية بـ build_app.py من work/app.js.
   إضافات الصف السادس معلّمة بتعليقات «الصف السادس»؛ الدمج النهائي على المنسّق. */
"use strict";
/* منصة مدرسة الخوير للعلوم - محرك الدروس (يعمل دون إنترنت، صفر موارد خارجية) */
const DATA = window.__LESSONS__ || [];
const AUTO = (typeof window.__AUTO__ === "number") ? window.__AUTO__ : -1;
const EXAMS_LIST = window.__EXAMS__ || [];
const GRADE = (typeof window.__GRADE__==='number') ? window.__GRADE__ : 5;
const HOME_HREF = window.__HOME_HREF__ || "";
const GIDX = (typeof window.__GIDX__ === "number") ? window.__GIDX__ : -1;
function effIdx(){return GIDX>=0?GIDX:S.lesson;}
const UNIT_COLORS = {1:["#059669","#16a34a"],2:["#db2777","#9333ea"],3:["#0284c7","#06b6d4"],4:["#d97706","#ea580c"],5:["#7c3aed","#2563eb"],6:["#0f766e","#1d4ed8"],7:["#0891b2","#2563eb"],8:["#65a30d","#059669"],9:["#c026d3","#7c3aed"],10:["#ea580c","#dc2626"],11:["#0d9488","#65a30d"],12:["#7c3aed","#db2777"],13:["#0284c7","#7c3aed"],14:["#db2777","#ea580c"],15:["#b45309","#dc2626"],16:["#334155","#0f766e"]};
const LESSON_HUES = [152,96,45,200,330,265,18,175,120,285,210,350];
function lessonGrad(L,i){const u=UNIT_COLORS[L.unit];const h=LESSON_HUES[i%LESSON_HUES.length];
  return "linear-gradient(135deg,"+u[0]+",hsl("+h+",78%,42%))";}
let S={view:"home",lesson:-1,tab:"sharh",actSel:-1,actShown:false,writeShown:false,
  quizIdx:0,quizSel:-1,quizShown:false,quizScore:0,quizDone:false,lab:{},labKind:"",
  game:{on:false,score:0,time:60,idx:0,order:[],answered:0,correct:0},soonMsg:""};
let gameTimer=null;
function loadProg(){try{return JSON.parse(localStorage.getItem("khuwair-sci-sem1-g"+GRADE)||"{}");}catch(e){return{};}}
function saveProg(p){try{localStorage.setItem("khuwair-sci-sem1-g"+GRADE,JSON.stringify(p));}catch(e){}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function $(id){return document.getElementById(id);}

/* ---------- أدوات رسم SVG ---------- */
let UID=0;
function W(inner,h){h=h||300;return '<svg viewBox="0 0 640 '+h+'" width="640" role="img" aria-label="رسم توضيحي">'+inner+"</svg>";}
function T(x,y,s,z,c,a){return '<text x="'+x+'" y="'+y+'" font-size="'+(z||16)+'" fill="'+(c||"#0f172a")+'" text-anchor="'+(a||"middle")+'" font-weight="700" font-family="Tahoma,Arial">'+s+"</text>";}
function sky(h){return '<rect x="0" y="0" width="640" height="'+(h||300)+'" fill="#bae6fd"/><rect x="0" y="'+((h||300)-58)+'" width="640" height="58" fill="#86efac"/>';}
function sun(x,y,r){let rays="";for(let i=0;i<8;i++){const a=i*Math.PI/4;rays+='<line x1="'+(x+Math.cos(a)*(r+4))+'" y1="'+(y+Math.sin(a)*(r+4))+'" x2="'+(x+Math.cos(a)*(r+16))+'" y2="'+(y+Math.sin(a)*(r+16))+'" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>';}
  return rays+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fde047" stroke="#f59e0b" stroke-width="4"/>';}
function cloud(x,y,s,c){s=s||1;c=c||"#ffffff";return '<g fill="'+c+'"><ellipse cx="'+x+'" cy="'+y+'" rx="'+(46*s)+'" ry="'+(24*s)+'"/><ellipse cx="'+(x-34*s)+'" cy="'+(y+8*s)+'" rx="'+(32*s)+'" ry="'+(18*s)+'"/><ellipse cx="'+(x+36*s)+'" cy="'+(y+8*s)+'" rx="'+(34*s)+'" ry="'+(19*s)+'"/></g>';}
function plant(x,gy,h,health,pot){health=(health===undefined)?1:health;const top=gy-h;const lean=(1-health)*26;
  let s='<path d="M'+x+","+gy+" Q"+(x+lean)+","+(gy-h*0.55)+" "+(x+lean*1.4)+","+top+'" stroke="'+(health>0.45?"#16a34a":"#a16207")+'" stroke-width="7" fill="none" stroke-linecap="round"/>';
  const n=Math.max(1,Math.round(2+health*4));
  for(let i=0;i<n;i++){const fy=gy-h*(0.35+0.6*i/Math.max(1,n-1||1));const fx=x+lean*(fy<gy? (gy-fy)/h:0)*1.2;const dir=i%2?1:-1;const ls=16+health*20;
    s+='<path d="M'+fx+","+fy+" q"+(dir*ls)+"," +(-ls*0.75)+" "+(dir*ls*1.7)+"," +(-ls*0.25)+" q"+(-dir*ls*0.9)+","+(ls*0.55)+" "+(-dir*ls*1.7)+","+(ls*0.25)+'" fill="'+(health>0.45?"#22c55e":"#eab308")+'"/>';}
  if(pot){s+='<path d="M'+(x-42)+","+gy+" h84 l-10,52 h-64 z\" fill=\"#b45309\"/><rect x=\""+(x-47)+'" y="'+(gy-8)+'" width="94" height="14" rx="5" fill="#92400e"/>';}
  else{s+='<ellipse cx="'+x+'" cy="'+gy+'" rx="52" ry="10" fill="#a16207"/>';}
  return s;}
function flower(x,y,r,c){c=c||"#ec4899";let s="";for(let i=0;i<6;i++){const a=i*Math.PI/3;
  s+='<ellipse cx="'+(x+Math.cos(a)*r)+'" cy="'+(y+Math.sin(a)*r)+'" rx="'+(r*0.72)+'" ry="'+(r*0.45)+'" fill="'+c+'" transform="rotate('+(i*60)+" "+(x+Math.cos(a)*r)+" "+(y+Math.sin(a)*r)+')"/>';}
  return s+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*0.55)+'" fill="#fde047" stroke="#d97706" stroke-width="3"/>';}
function bee(x,y){return '<g><ellipse cx="'+x+'" cy="'+y+'" rx="17" ry="12" fill="#facc15"/><path d="M'+(x-5)+","+(y-11)+" v22 M"+(x+5)+","+(y-11)+' v22" stroke="#1f2937" stroke-width="5"/><ellipse cx="'+(x-4)+'" cy="'+(y-16)+'" rx="13" ry="7" fill="#e0f2fe" opacity="0.9" transform="rotate(-24 '+(x-4)+" "+(y-16)+')"/><circle cx="'+(x+16)+'" cy="'+y+'" r="6" fill="#1f2937"/></g>';}
function drops(x,y,n,spread,c){let s="";for(let i=0;i<n;i++){const dx=x+((i*47)%(spread||120))-(spread||120)/2;const dy=y+((i*29)%46);
  s+='<path d="M'+dx+","+dy+" q7,12 0,17 q-7,-5 0,-17\" fill=\""+(c||"#38bdf8")+'"/>';}return s;}
function beaker(x,y,w,h,level,color,bubbles){const lh=h*Math.max(0,Math.min(1,level));
  let s='<path d="M'+x+","+y+" h"+w+" l-8,"+h+" h-"+(w-16)+" z\" fill=\"#e0f2fe\" fill-opacity=\"0.55\" stroke=\"#0369a1\" stroke-width=\"4\"/>";
  if(lh>2){const ly=y+h-lh;s+='<path d="M'+(x+3)+","+ly+" h"+(w-6)+" l-6,"+(lh-2)+" h-"+(w-18)+" z\" fill=\""+(color||"#38bdf8")+'" fill-opacity="0.8"/>';}
  if(bubbles){for(let i=0;i<bubbles;i++){const bx=x+14+((i*37)%(w-28));const by=y+h-8-((i*23)%Math.max(10,lh-14));
    s+='<circle cx="'+bx+'" cy="'+by+'" r="'+(3+(i%4))+'" fill="#ffffff" fill-opacity="0.85"/>';}}
  return s;}
function arrow(x1,y1,x2,y2,c,w){const a=Math.atan2(y2-y1,x2-x1);const hx=x2-Math.cos(a)*13,hy=y2-Math.sin(a)*13;
  const px=Math.cos(a+Math.PI/2)*6,py=Math.sin(a+Math.PI/2)*6;
  return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(c||"#dc2626")+'" stroke-width="'+(w||4)+'" stroke-linecap="round"/><polygon points="'+x2+","+y2+" "+(hx+px)+","+(hy+py)+" "+(hx-px)+","+(hy-py)+'" fill="'+(c||"#dc2626")+'"/>';}
function earthBall(x,y,r,rot){rot=rot||0;let s='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>';
  s+='<clipPath id="ec'+(++UID)+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/></clipPath><g clip-path="url(#ec'+UID+')">';
  const off=((rot%360)/360)*r*2;
  for(let k=-1;k<2;k++){const bx=x-r+off+k*r*2;
    s+='<path d="M'+bx+","+(y-r*0.45)+" q"+(r*0.5)+"," +(-r*0.35)+" "+(r*0.85)+",0 q"+(-r*0.2)+","+(r*0.5)+" "+(-r*0.55)+","+(r*0.42)+" q"+(-r*0.45)+"," +(-r*0.05)+" "+(-r*0.3)+"," +(-r*0.42)+'" fill="#22c55e"/>';
    s+='<ellipse cx="'+(bx+r*0.45)+'" cy="'+(y+r*0.55)+'" rx="'+(r*0.34)+'" ry="'+(r*0.2)+'" fill="#16a34a"/>';}
  return s+"</g>";}
function label(x,y,s,c){return '<rect x="'+(x-58)+'" y="'+(y-19)+'" width="116" height="27" rx="13" fill="#ffffff" fill-opacity="0.88"/><text x="'+x+'" y="'+y+'" font-size="15" fill="'+(c||"#0f172a")+'" text-anchor="middle" font-weight="800" font-family="Tahoma,Arial">'+s+"</text>";}


/* ===== الصف السادس: أدوات رسم ومختبرات إضافية ===== */
function g6nodes(nodes,hi,c1,c2){
  const n=nodes.length;let s="";
  nodes.forEach(function(t,i){
    const x=90+i*(460/Math.max(1,n-1||1)),y=150+(i%2?34:-34);
    if(i>0){const px=90+(i-1)*(460/Math.max(1,n-1||1)),py=150+((i-1)%2?34:-34);
      s+=arrow(px+52,py,x-52,y,"#64748b",4);}
    const on=i===hi;
    s+='<circle cx="'+x+'" cy="'+y+'" r="'+(on?54:46)+'" fill="'+(on?c2:"#ffffff")+'" stroke="'+c1+'" stroke-width="'+(on?6:4)+'"/>';
    const words=String(t).split(" ");
    const lines=[];let cur="";
    words.forEach(function(w){if((cur+" "+w).trim().length>13){lines.push(cur.trim());cur=w;}else cur+=" "+w;});
    if(cur.trim())lines.push(cur.trim());
    lines.slice(0,3).forEach(function(ln,j){
      s+=T(x,y+(j-(Math.min(3,lines.length)-1)/2)*17+6,ln,14,on?"#ffffff":"#0f172a");});
  });
  return s;
}
function g6diagram(title,emoji,nodes,c1,c2,hi){
  return W('<rect width="640" height="300" fill="#f0f9ff"/><rect y="242" width="640" height="58" fill="#dcfce7"/>'
    +T(320,44,title,21,c1)+'<text x="320" y="104" font-size="44" text-anchor="middle">'+emoji+'</text>'
    +g6nodes(nodes,(hi===undefined?-1:hi),c1,c2));
}
function g6gaugeSVG(cfg,st,out,hi){
  const frac=clamp(out.max?out.v/out.max:0,0,1);
  let s='<rect width="640" height="300" fill="#f0f9ff"/><rect y="242" width="640" height="58" fill="#dcfce7"/>'
    +T(320,40,cfg.title,20,cfg.c1)+'<text x="320" y="96" font-size="42" text-anchor="middle">'+cfg.emoji+'</text>'
    +g6nodes(cfg.nodes,hi,cfg.c1,cfg.c2)
    +'<rect x="90" y="252" width="460" height="26" rx="13" fill="#e2e8f0"/>'
    +'<rect x="90" y="252" width="'+Math.round(460*frac)+'" height="26" rx="13" fill="'+cfg.c2+'"/>'
    +T(320,271,out.label+": "+out.v+(out.unit||""),16,"#ffffff");
  return W(s);
}
/* مختبر الصف السادس: منزلقات/اختيارات/مفاتيح + حساب خاص بالدرس + مقياس مرئي */
function g6lab(cfg){
  return {
    init:function(){const o={};cfg.controls.forEach(function(c){o[c.k]=c.init;});return o;},
    controls:cfg.controls,
    drag:cfg.drag?{k:cfg.drag}:undefined,
    actions:cfg.actions,
    draw:function(st){
      const out=cfg.calc(st);
      let hi=-1;
      if(cfg.highlight){const c=cfg.controls.find(function(x){return x.k===cfg.highlight;});
        if(c&&c.opts)hi=c.opts.indexOf(st[cfg.highlight]);}
      if(out.hi!==undefined)hi=out.hi;
      return {svg:g6gaugeSVG(cfg,st,out,hi),msg:out.msg};
    }
  };
}
function g6round(v,d){const p=Math.pow(10,d||0);return Math.round(v*p)/p;}

/* ---------- الصور التوضيحية (أعيد رسمها مطابقة لمضمون صورة الكتاب) ---------- */
function svgFor(kind){
 switch(kind){
 case "seed":return W(sky()+T(320,42,"بذرة فاصوليا مفتوحة",21,"#065f46")
  +'<ellipse cx="250" cy="165" rx="95" ry="118" fill="#fde68a" stroke="#b45309" stroke-width="5"/>'
  +'<ellipse cx="405" cy="165" rx="95" ry="118" fill="#fef3c7" stroke="#b45309" stroke-width="5"/>'
  +'<path d="M405,95 q10,55 -6,95 q-22,-8 -20,-40 q1,-35 26,-55" fill="#bbf7d0" stroke="#16a34a" stroke-width="4"/>'
  +'<path d="M399,190 q-4,34 -18,52" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>'
  +label(250,300-24,"الفلقة (غذاء)")+label(405,52,"الجنين")+label(520,215,"قصرة البذرة")
  +arrow(478,205,452,180,"#92400e",3));
 case "sprout":return W(sky()+T(320,40,"مراحل نمو البذرة",21,"#065f46")
  +[110,250,390,530].map(function(x,i){const h=[0,26,62,105][i];
    let s='<ellipse cx="'+x+'" cy="238" rx="46" ry="9" fill="#a16207"/>';
    s+='<ellipse cx="'+x+'" cy="'+(232-h*0.25)+'" rx="17" ry="22" fill="#fde68a" stroke="#b45309" stroke-width="3"/>';
    if(i>=1)s+='<path d="M'+x+',248 q-8,20 -20,30 M'+x+',248 q2,22 -4,34 M'+x+',248 q10,18 20,28" stroke="#f8fafc" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if(i>=2)s+=plant(x,240,h,0.9,false);
    return s+T(x,292,["بذرة","يخرج الجذر","تخرج الساق","أوراق خضراء"][i],16,"#065f46");}).join("")
  +arrow(150,150,205,150,"#16a34a")+arrow(292,150,345,150,"#16a34a")+arrow(432,150,485,150,"#16a34a"));
 case "germTest":return W('<rect width="640" height="300" fill="#fefce8"/>'+T(320,40,"استقصاء شروط الإنبات: أربعة أطباق",20,"#854d0e")
  +[95,245,395,545].map(function(x,i){const ok=i===3;
    let s='<ellipse cx="'+x+'" cy="215" rx="62" ry="17" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/><ellipse cx="'+x+'" cy="208" rx="52" ry="12" fill="'+(i===0?"#f8fafc":"#bae6fd")+'"/>';
    for(let j=0;j<4;j++){const bx=x-33+j*22;s+='<ellipse cx="'+bx+'" cy="202" rx="8" ry="11" fill="#fde68a" stroke="#b45309" stroke-width="2"/>';
      if(ok)s+='<path d="M'+bx+',196 q-3,-22 -12,-30 M'+bx+',196 q4,-18 14,-24" stroke="#16a34a" stroke-width="4" fill="none" stroke-linecap="round"/>';}
    return s+T(x,262,["قطن جاف","مغمور بالماء","رطب وبارد","رطب ودافئ ✓"][i],15,ok?"#15803d":"#b91c1c");}).join("")
  +T(320,92,"الماء + الأكسجين + الدفء = إنبات",19,"#0369a1"));
 case "plantNeeds":return W(sky()+sun(90,70,34)+cloud(520,62,0.9)
  +plant(320,242,150,1,true)+drops(430,120,7,70)
  +label(120,150,"ضوء الشمس")+label(520,150,"ماء")+label(150,262,"أملاح من التربة")+label(500,262,"هواء")
  +arrow(150,138,255,120,"#f59e0b")+arrow(490,138,385,120,"#0284c7"));
 case "phototropism":return W('<rect width="640" height="300" fill="#fefce8"/>'
  +'<rect x="430" y="30" width="180" height="210" fill="#bae6fd" stroke="#0369a1" stroke-width="5"/><line x1="520" y1="30" x2="520" y2="240" stroke="#0369a1" stroke-width="4"/>'
  +sun(545,85,27)+plant(300,242,140,1,true)
  +'<path d="M300,242 Q320,160 400,105" stroke="#16a34a" stroke-width="8" fill="none" stroke-linecap="round"/>'
  +flower(408,98,20,"#f472b6")+arrow(470,120,420,112,"#f59e0b")
  +T(200,60,"تنحني الساق نحو الضوء",20,"#9d174d")+T(200,88,"الانتحاء الضوئي",17,"#475569"));
 case "flower":return W(sky()+sun(565,62,30)+plant(250,244,120,1,false)+flower(250,105,44)
  +plant(450,244,95,1,false)+flower(450,132,34,"#a78bfa")+bee(352,88)
  +arrow(322,92,292,100,"#d97706",3)+arrow(382,86,420,112,"#d97706",3)
  +T(320,42,"الأزهار تجذب الحشرات الملقِّحة",20,"#9d174d"));
 case "disperseWind":return W(sky()+sun(80,62,30)
  +'<path d="M60,120 q90,-26 170,0 M40,168 q110,-30 210,0 M90,216 q80,-22 150,0" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>'
  +[300,410,520].map(function(x,i){const y=95+i*52;let s='<ellipse cx="'+x+'" cy="'+(y+34)+'" rx="7" ry="12" fill="#92400e"/>';
    for(let j=0;j<7;j++){const a=-2.6+j*0.42;s+='<line x1="'+x+'" y1="'+(y+24)+'" x2="'+(x+Math.cos(a)*34)+'" y2="'+(y+24+Math.sin(a)*34)+'" stroke="#f8fafc" stroke-width="3"/>';}
    return s;}).join("")
  +plant(120,244,90,1,false)+T(390,42,"بذور الهندباء تحملها الرياح",20,"#075985"));
 case "disperseAnimal":return W(sky()
  +'<ellipse cx="230" cy="205" rx="95" ry="58" fill="#b45309"/><circle cx="330" cy="165" r="38" fill="#92400e"/>'
  +'<path d="M312,138 l-8,-34 30,20 M348,138 l10,-32 22,26" fill="#92400e"/>'
  +'<circle cx="342" cy="160" r="6" fill="#111827"/><ellipse cx="366" cy="178" rx="13" ry="9" fill="#111827"/>'
  +'<path d="M175,252 v34 M285,252 v34" stroke="#92400e" stroke-width="15" stroke-linecap="round"/>'
  +'<path d="M140,190 q-42,-8 -48,-48" stroke="#92400e" stroke-width="13" fill="none" stroke-linecap="round"/>'
  +[200,245,285].map(function(x,i){return '<g stroke="#365314" stroke-width="3"><circle cx="'+x+'" cy="'+(185+i*22)+'" r="11" fill="#84cc16"/><path d="M'+x+","+(172+i*22)+" v-9 M"+(x-12)+","+(185+i*22)+" h-9 M"+(x+12)+","+(185+i*22)+' h9"/></g>';}).join("")
  +T(500,90,"بذور شوكية",19,"#3f6212")+T(500,118,"تعلق بالفراء",19,"#3f6212")+arrow(448,120,310,190,"#65a30d",3));
 case "flowerParts":return W('<rect width="640" height="300" fill="#fdf2f8"/>'
  +flower(320,140,78,"#f472b6")
  +'<path d="M320,218 v62" stroke="#16a34a" stroke-width="9"/>'
  +[292,320,348].map(function(x){return '<line x1="320" y1="150" x2="'+x+'" y2="102" stroke="#d97706" stroke-width="4"/><circle cx="'+x+'" cy="98" r="9" fill="#facc15"/>';}).join("")
  +'<line x1="320" y1="165" x2="320" y2="82" stroke="#059669" stroke-width="6"/><circle cx="320" cy="76" r="10" fill="#34d399"/>'
  +'<ellipse cx="320" cy="182" rx="17" ry="24" fill="#a7f3d0" stroke="#059669" stroke-width="3"/>'
  +label(112,80,"البتلات")+label(112,180,"السبلات")+label(528,80,"السداة (متك)")+label(528,150,"الميسم")+label(528,225,"المبيض")
  +arrow(168,80,258,95,"#db2777",3)+arrow(472,80,356,95,"#d97706",3)+arrow(472,148,336,82,"#059669",3)+arrow(472,222,342,190,"#059669",3));
 case "pollination":return W(sky()+plant(170,244,115,1,false)+flower(170,112,40)+plant(475,244,115,1,false)+flower(475,112,40,"#a78bfa")
  +bee(322,80)+drops(322,105,6,44,"#facc15")
  +arrow(225,78,282,74,"#d97706")+arrow(365,74,425,88,"#d97706")
  +T(320,42,"النحلة تنقل حبوب اللقاح من زهرة إلى أخرى",19,"#9d174d")
  +label(170,272,"متك: حبوب لقاح")+label(475,272,"ميسم لزج"));
 case "pollTest":return W(sky()+T(320,42,"زهرة مكشوفة وزهرة مغطاة بكيس شبكي",20,"#9d174d")
  +plant(165,244,120,1,false)+flower(165,108,40)+bee(255,80)
  +plant(475,244,120,1,false)+flower(475,108,40,"#a78bfa")
  +'<rect x="408" y="42" width="134" height="150" rx="26" fill="#e2e8f0" fill-opacity="0.55" stroke="#64748b" stroke-width="3" stroke-dasharray="7 6"/>'
  +label(165,272,"بذور كثيرة ✓")+label(475,272,"لا بذور ✗"));
 case "lifeCycle":return W('<rect width="640" height="300" fill="#f0fdf4"/>'+T(320,38,"دورة حياة النبات الزهري",21,"#065f46")
  +[["🌰","بذرة",110,105],["🌱","إنبات",255,72],["🪴","بادرة",405,72],["🌳","نبات بالغ",532,118],["🌸","زهرة",470,228],["🍎","ثمرة وبذور",300,252],["↺","تبدأ من جديد",128,222]].map(function(a){
    return '<circle cx="'+a[2]+'" cy="'+a[3]+'" r="37" fill="#ffffff" stroke="#22c55e" stroke-width="4"/><text x="'+a[2]+'" y="'+(a[3]+3)+'" font-size="30" text-anchor="middle">'+a[0]+"</text>"+T(a[2],a[3]+56,a[1],14,"#065f46");}).join("")
  +arrow(150,88,212,76,"#16a34a",3)+arrow(298,70,362,70,"#16a34a",3)+arrow(448,82,498,100,"#16a34a",3)
  +arrow(520,158,492,192,"#16a34a",3)+arrow(428,240,345,248,"#16a34a",3)+arrow(255,248,172,232,"#16a34a",3));
 case "evap":return W('<rect width="640" height="300" fill="#eff6ff"/>'+sun(90,68,32)
  +beaker(240,120,170,130,0.45,"#38bdf8",0)
  +[285,325,365].map(function(x,i){return '<path d="M'+x+',150 q-16,-26 0,-48 q16,-22 0,-44" stroke="#0284c7" stroke-width="5" fill="none" stroke-linecap="round"/>';}).join("")
  +T(325,42,"بخار ماء غير مرئي يصعد من السطح",19,"#075985")+label(520,190,"ماء سائل")+arrow(462,185,415,195,"#0284c7",3)
  +T(325,282,"التبخر من سطح السائل",18,"#075985"));
 case "saltPan":return W(sky()+sun(545,62,34)
  +'<path d="M60,205 h520 l-26,58 H92 z" fill="#e0f2fe" stroke="#0369a1" stroke-width="4"/>'
  +'<path d="M86,238 h468 l-14,25 H104 z" fill="#ffffff"/>'
  +[150,250,350,450].map(function(x){return '<path d="M'+x+',195 q-13,-24 0,-44 q13,-20 0,-40" stroke="#0284c7" stroke-width="5" fill="none" stroke-linecap="round"/>';}).join("")
  +T(320,48,"أحواض الملح: يتبخر الماء ويبقى الملح",20,"#075985")+label(320,228,"بلورات ملح"));
 case "evapTest":return W('<rect width="640" height="300" fill="#eff6ff"/>'+T(320,42,"اختبار عادل: صحنان متساويان وعامل واحد مختلف",19,"#075985")
  +sun(120,95,28)+beaker(70,150,150,95,0.35)+beaker(420,150,150,95,0.72)
  +'<rect x="420" y="80" width="150" height="160" fill="#334155" fill-opacity="0.14"/>'
  +label(145,272,"في الشمس: ماء أقل")+label(495,272,"في الظل: ماء أكثر"));
 case "solution":return W('<rect width="640" height="300" fill="#f0fdfa"/>'+T(320,42,"تبخير المحلول يستعيد المادة الذائبة",20,"#115e59")
  +beaker(90,105,140,140,0.75,"#7dd3fc",0)+T(160,272,"محلول ملحي",16,"#115e59")
  +arrow(262,170,348,170,"#0d9488",6)+T(305,140,"تبخير",17,"#0d9488")
  +beaker(390,105,140,140,0.1,"#ffffff",0)
  +[425,460,495].map(function(x){return '<polygon points="'+x+',232 '+(x+13)+',210 '+(x+26)+',232" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>';}).join("")
  +T(460,272,"بلورات ملح",16,"#115e59"));
 case "condense":return W('<rect width="640" height="300" fill="#f0f9ff"/>'
  +'<rect x="230" y="45" width="180" height="215" rx="18" fill="#e0f2fe" stroke="#0369a1" stroke-width="5"/>'
  +drops(320,80,26,140,"#0284c7")
  +[120,170,480,530].map(function(x,i){return '<path d="M'+x+',250 q-15,-30 0,-58 q15,-28 0,-56" stroke="#7dd3fc" stroke-width="6" fill="none" stroke-linecap="round"/>';}).join("")
  +T(320,34,"بخار دافئ + مرآة باردة = قطرات ماء",20,"#075985")+label(320,282,"تكثيف"));
 case "waterCycle":return W(sky()+sun(88,64,32)+cloud(400,74,1.15,"#f8fafc")+cloud(520,96,0.85,"#e2e8f0")
  +'<path d="M0,238 q80,-20 160,0 t160,0 t160,0 t160,0 V300 H0 z" fill="#0284c7"/>'
  +'<path d="M470,238 L560,150 L640,238 z" fill="#65a30d"/><path d="M545,168 l15,-18 15,18 z" fill="#ffffff"/>'
  +[360,410,460].map(function(x){return '<path d="M'+x+',225 q-13,-26 0,-50 q13,-24 0,-46" stroke="#0369a1" stroke-width="5" fill="none" stroke-linecap="round"/>';}).join("")
  +drops(500,128,10,110)+arrow(210,120,300,92,"#0284c7",4)
  +label(150,170,"تبخر")+label(420,42,"تكثيف وسحاب")+label(545,205,"هطول"));
 case "boil":return W('<rect width="640" height="300" fill="#fff7ed"/>'
  +'<path d="M210,110 h220 l-16,140 H226 z" fill="#e0f2fe" fill-opacity="0.6" stroke="#0369a1" stroke-width="5"/>'
  +'<path d="M218,140 h204 l-12,104 H230 z" fill="#38bdf8" fill-opacity="0.75"/>'
  +[255,305,355,395].map(function(x,i){return '<circle cx="'+x+'" cy="'+(215-(i%3)*28)+'" r="'+(11+i*3)+'" fill="#ffffff" fill-opacity="0.9"/><circle cx="'+(x+18)+'" cy="'+(165-(i%2)*22)+'" r="8" fill="#ffffff" fill-opacity="0.9"/>';}).join("")
  +[275,325,375].map(function(x){return '<path d="M'+x+',100 q-14,-24 0,-44 q14,-20 0,-38" stroke="#94a3b8" stroke-width="6" fill="none" stroke-linecap="round"/>';}).join("")
  +'<path d="M250,268 q25,-18 50,0 q25,18 50,0 q25,-18 50,0" stroke="#dc2626" stroke-width="7" fill="none" stroke-linecap="round"/>'
  +T(320,36,"الغليان عند 100°س: فقاعات بخار في كل الماء",19,"#9a3412"));
 case "melt":return W('<rect width="640" height="300" fill="#eff6ff"/>'+sun(555,62,30)
  +'<rect x="130" y="105" width="130" height="130" rx="18" fill="#bae6fd" stroke="#0284c7" stroke-width="5" transform="rotate(-6 195 170)"/>'
  +T(195,182,"🧊",54)+T(195,272,"ثلج صلب 0°س",17,"#075985")
  +arrow(292,170,368,170,"#dc2626",6)+T(330,138,"تسخين",17,"#b91c1c")
  +'<ellipse cx="480" cy="238" rx="105" ry="26" fill="#38bdf8"/>'
  +'<path d="M425,232 q10,-42 42,-52 q34,8 38,52 z" fill="#bae6fd" stroke="#0284c7" stroke-width="4"/>'
  +T(480,282,"ماء سائل: انصهار",17,"#075985"));
 case "thermometer":return W('<rect width="640" height="300" fill="#fefce8"/>'
  +'<rect x="292" y="30" width="34" height="205" rx="17" fill="#ffffff" stroke="#64748b" stroke-width="4"/>'
  +'<rect x="301" y="105" width="16" height="130" fill="#dc2626"/><circle cx="309" cy="248" r="27" fill="#dc2626"/>'
  +[0,25,50,75,100].map(function(v){const y=225-v*1.85;return '<line x1="326" y1="'+y+'" x2="352" y2="'+y+'" stroke="#334155" stroke-width="3"/>'+T(388,y+6,v+"°س",17,"#334155","start");}).join("")
  +T(150,90,"أندرس سيليزيوس",21,"#854d0e")+T(150,122,"عالم سويدي",17,"#475569")
  +T(150,168,"0°س انصهار الثلج",17,"#0369a1")+T(150,198,"100°س غليان الماء",17,"#b91c1c"));
 case "lightSources":return W('<rect width="640" height="300" fill="#111827"/>'
  +sun(105,88,36)+T(105,168,"الشمس",17,"#fde047")
  +'<circle cx="300" cy="82" r="27" fill="#fef08a"/><path d="M286,108 h28 l-5,22 h-18 z" fill="#94a3b8"/>'+T(300,168,"مصباح",17,"#fde047")
  +'<rect x="462" y="105" width="30" height="62" fill="#f8fafc"/><path d="M477,62 q17,24 0,42 q-17,-18 0,-42" fill="#fb923c"/>'+T(477,200,"شمعة",17,"#fde047")
  +'<path d="M590,55 a42,42 0 1,0 26,72 a34,34 0 1,1 -26,-72" fill="#e2e8f0"/>'+T(590,200,"القمر: يعكس فقط",15,"#cbd5e1")
  +T(320,262,"مصادر الضوء تصدر ضوءها بنفسها",19,"#ffffff"));
 case "mirror":return W('<rect width="640" height="300" fill="#f8fafc"/>'
  +'<rect x="180" y="228" width="300" height="16" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>'
  +[200,250,300,350,400,450].map(function(x){return '<line x1="'+x+'" y1="244" x2="'+(x-16)+'" y2="262" stroke="#64748b" stroke-width="3"/>';}).join("")
  +'<line x1="330" y1="228" x2="330" y2="52" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/>'
  +arrow(150,58,326,224,"#dc2626",5)+arrow(334,224,512,58,"#059669",5)
  +T(150,42,"شعاع ساقط",17,"#b91c1c")+T(512,42,"شعاع منعكس",17,"#047857")+T(330,282,"مرآة مستوية",17,"#075985")
  +T(282,190,"زاوية السقوط",15,"#b91c1c")+T(392,190,"زاوية الانعكاس",15,"#047857"));
 case "rearMirror":return W(sky()
  +'<path d="M90,225 h300 l42,-52 h110 l34,52 h34 v42 H90 z" fill="#2563eb"/>'
  +'<path d="M405,182 h118 l28,40 H405 z" fill="#bae6fd"/><circle cx="175" cy="270" r="27" fill="#111827"/><circle cx="485" cy="270" r="27" fill="#111827"/>'
  +'<rect x="392" y="150" width="66" height="34" rx="9" fill="#e0f2fe" stroke="#334155" stroke-width="4"/>'
  +'<path d="M120,120 h86 l24,30 h18 v34 h-128 z" fill="#dc2626"/><circle cx="155" cy="188" r="17" fill="#111827"/><circle cx="222" cy="188" r="17" fill="#111827"/>'
  +arrow(230,138,392,162,"#f59e0b",4)+T(320,52,"مرآة السيارة ترينا ما خلفنا",20,"#1e3a8a"));
 case "surfaces":return W('<rect width="640" height="300" fill="#f8fafc"/>'+T(320,40,"سطح أملس يعكس بانتظام، وخشن يشتت الضوء",19,"#334155")
  +'<rect x="70" y="215" width="210" height="15" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>'
  +arrow(105,105,168,210,"#dc2626",4)+arrow(182,210,245,105,"#059669",4)+T(175,262,"مرآة ملساء",17,"#075985")
  +'<path d="M370,222 l28,-14 28,14 28,-14 28,14 28,-14 28,14 v12 H370 z" fill="#a8a29e"/>'
  +arrow(420,105,472,205,"#dc2626",4)
  +[400,455,520,565].map(function(x,i){return arrow(478,205,x,105+(i%2)*34,"#059669",3);}).join("")
  +T(478,262,"سطح خشن",17,"#57534e"));
 case "refraction":return W('<rect width="640" height="300" fill="#eff6ff"/>'
  +'<rect x="0" y="150" width="640" height="150" fill="#7dd3fc" fill-opacity="0.65"/>'
  +'<line x1="0" y1="150" x2="640" y2="150" stroke="#0284c7" stroke-width="4"/>'
  +T(90,80,"هواء",19,"#475569")+T(90,235,"ماء",19,"#075985")
  +arrow(180,45,318,146,"#dc2626",5)+arrow(322,154,405,262,"#059669",5)
  +'<line x1="320" y1="40" x2="320" y2="270" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/>'
  +'<path d="M505,70 l-38,150" stroke="#b45309" stroke-width="13" stroke-linecap="round"/><path d="M467,220 l-24,52" stroke="#b45309" stroke-width="13" stroke-linecap="round"/>'
  +T(520,52,"ملعقة تبدو مكسورة",16,"#92400e"));
 case "pinhole":return W('<rect width="640" height="300" fill="#111827"/>'
  +'<circle cx="82" cy="150" r="24" fill="#fde047"/>'+T(82,205,"مصباح",16,"#fde047")
  +[210,330,450].map(function(x){return '<rect x="'+x+'" y="45" width="16" height="82" fill="#94a3b8"/><rect x="'+x+'" y="173" width="16" height="82" fill="#94a3b8"/>';}).join("")
  +'<line x1="106" y1="150" x2="575" y2="150" stroke="#facc15" stroke-width="7"/>'
  +'<rect x="575" y="70" width="16" height="160" fill="#f8fafc"/><circle cx="583" cy="150" r="13" fill="#fde047"/>'
  +T(320,282,"الضوء يمر فقط إذا اصطفت الثقوب في خط مستقيم",18,"#ffffff"));
 case "transparent":return W('<rect width="640" height="300" fill="#f0f9ff"/>'+sun(70,150,27)
  +[["زجاج شفاف","#bae6fd",0.35],["ورق شمعي","#fef3c7",0.85],["خشب معتم","#b45309",1]].map(function(a,i){
    const x=170+i*165;return '<rect x="'+x+'" y="62" width="92" height="176" rx="8" fill="'+a[1]+'" fill-opacity="'+a[2]+'" stroke="#475569" stroke-width="4"/>'
    +T(x+46,272,a[0],16,"#334155");}).join("")
  +arrow(105,150,162,150,"#f59e0b",6)+arrow(272,150,325,150,"#f59e0b",6)+arrow(437,150,492,150,"#f59e0b",3)
  +'<text x="610" y="162" font-size="30" text-anchor="middle">✗</text>');
 case "silhouette":return W('<rect width="640" height="300" fill="#1e293b"/>'
  +'<circle cx="88" cy="150" r="27" fill="#fde047"/>'+T(88,205,"مصباح",16,"#fde047")
  +'<path d="M118,128 L500,62 V238 L118,172 z" fill="#fef08a" fill-opacity="0.35"/>'
  +'<text x="300" y="192" font-size="92" text-anchor="middle">🐰</text>'
  +'<rect x="500" y="45" width="18" height="210" fill="#f8fafc"/>'
  +'<ellipse cx="509" cy="150" rx="7" ry="62" fill="#334155"/>'
  +T(320,282,"صورة ظلية على الشاشة",18,"#ffffff"));
 case "shadow":return W(sky()+sun(105,72,32)
  +plant(330,244,150,1,false)
  +'<path d="M330,244 L560,244 L470,196 L352,196 z" fill="#334155" fill-opacity="0.45"/>'
  +arrow(140,92,300,150,"#f59e0b",4)+arrow(150,120,405,205,"#f59e0b",3)
  +label(470,272,"الظل")+T(320,42,"الظل في الجهة المعاكسة للشمس",20,"#1e3a8a"));
 case "shadowLength":return W(sky()
  +[["صباحًا",95,120,235],["ظهرًا",320,52,70],["عصرًا",545,120,-235]].map(function(a){
    const x=320;let s=sun(a[1],a[2],26);
    if(a[0]==="ظهرًا")s+='<ellipse cx="'+x+'" cy="248" rx="42" ry="9" fill="#334155" fill-opacity="0.5"/>';
    else s+='<path d="M'+x+',248 L'+(x+a[3])+',248 L'+(x+a[3]*0.55)+',205 L'+x+',205 z" fill="#334155" fill-opacity="0.4"/>';
    return s+T(a[1],a[2]+52,a[0],16,"#92400e");}).join("")
  +plant(320,248,120,1,false)+T(320,290,"طول الظل يتغير مع ارتفاع الشمس",18,"#1e3a8a"));
 case "lightMeter":return W('<rect width="640" height="300" fill="#fffbeb"/>'
  +'<circle cx="105" cy="140" r="34" fill="#fde047" stroke="#f59e0b" stroke-width="5"/><path d="M88,172 h34 l-6,28 h-22 z" fill="#94a3b8"/>'
  +[0,1,2].map(function(i){return '<path d="M150,'+(95+i*45)+' q90,'+(i===1?0:(i===0?-28:28))+' 300,'+(i===1?0:(i===0?-58:58))+'" stroke="#f59e0b" stroke-width="'+(6-i*2)+'" fill="none" stroke-linecap="round" opacity="'+(1-i*0.25)+'"/>';}).join("")
  +'<rect x="480" y="92" width="112" height="118" rx="16" fill="#1e293b"/><rect x="498" y="112" width="76" height="44" rx="8" fill="#a7f3d0"/>'
  +T(536,142,"850",25,"#065f46")+T(536,184,"لوكس",17,"#ffffff")+T(536,238,"مقياس الضوء",16,"#334155")
  +T(280,52,"كلما ابتعدنا عن المصدر قلّت الشدة",19,"#92400e"));
 case "scientists":return W('<rect width="640" height="300" fill="#111827"/>'
  +arrow(60,120,268,148,"#ffffff",7)
  +'<polygon points="320,62 252,215 388,215" fill="#bae6fd" fill-opacity="0.55" stroke="#e0f2fe" stroke-width="4"/>'
  +["#ef4444","#f97316","#facc15","#22c55e","#3b82f6","#6366f1","#a855f7"].map(function(c,i){
    return '<line x1="352" y1="'+(140+i*5)+'" x2="590" y2="'+(72+i*26)+'" stroke="'+c+'" stroke-width="7" stroke-linecap="round"/>';}).join("")
  +T(150,72,"ابن الهيثم ونيوتن",20,"#fde047")+T(470,262,"ألوان الطيف السبعة",18,"#ffffff")
  +T(150,250,"ضوء أبيض",16,"#ffffff"));
 case "sunEarthMoon":return W('<rect width="640" height="300" fill="#0b1026"/>'
  +sun(105,150,48)+T(105,232,"الشمس: نجم",16,"#fde047")
  +'<ellipse cx="105" cy="150" rx="330" ry="112" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="6 7"/>'
  +earthBall(430,150,52,40)+T(430,232,"الأرض",17,"#7dd3fc")
  +'<circle cx="430" cy="150" r="82" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5 6"/>'
  +'<circle cx="500" cy="102" r="17" fill="#e2e8f0"/><circle cx="494" cy="97" r="4" fill="#94a3b8"/><circle cx="506" cy="108" r="3" fill="#94a3b8"/>'
  +T(520,72,"القمر",16,"#e2e8f0")+T(320,36,"الشمس والأرض والقمر",20,"#ffffff"));
 case "sunMove":return W(sky()
  +'<path d="M70,235 A270,205 0 0,1 570,235" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="9 8"/>'
  +sun(105,205,27)+sun(320,58,32)+sun(535,205,27)
  +T(105,262,"شروق: شرق",16,"#92400e")+T(320,118,"ظهرًا: أعلى السماء",16,"#92400e")+T(535,262,"غروب: غرب",16,"#92400e")
  +plant(320,248,80,1,false));
 case "earthAxis":return W('<rect width="640" height="300" fill="#0b1026"/>'
  +sun(85,150,40)+[120,150,180].map(function(y){return arrow(135,y,238,y,"#facc15",4);}).join("")
  +'<g transform="rotate(23.5 400 150)"><line x1="400" y1="18" x2="400" y2="282" stroke="#f472b6" stroke-width="4" stroke-dasharray="9 7"/></g>'
  +earthBall(400,150,92,20)
  +'<path d="M400,58 A92,92 0 0,1 400,242 z" fill="#0b1026" fill-opacity="0.72"/>'
  +T(345,150,"نهار",19,"#ffffff")+T(462,150,"ليل",19,"#e2e8f0")
  +T(520,52,"محور مائل",16,"#f9a8d4")+T(320,290,"تدور الأرض حول محورها في 24 ساعة",17,"#ffffff"));
 case "sunrise":return W('<rect width="640" height="300" fill="#ffedd5"/>'
  +'<rect y="0" width="640" height="150" fill="#7dd3fc"/><rect y="150" width="640" height="88" fill="#fdba74"/>'
  +'<circle cx="320" cy="238" r="58" fill="#fb923c"/><rect y="238" width="640" height="62" fill="#0369a1"/>'
  +'<path d="M0,252 q80,-14 160,0 t160,0 t160,0 t160,0" stroke="#7dd3fc" stroke-width="5" fill="none"/>'
  +plant(105,238,78,1,false)+plant(540,238,92,1,false)
  +T(320,52,"شروق الشمس من الشرق وغروبها في الغرب",20,"#7c2d12"));
 case "orbit":return W('<rect width="640" height="300" fill="#0b1026"/>'
  +'<ellipse cx="320" cy="152" rx="255" ry="102" fill="none" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/>'
  +sun(320,152,40)
  +[[320,50,"صيفنا"],["565",152,"خريف"],[320,254,"شتاؤنا"],[75,152,"ربيع"]].map(function(a){
    return earthBall(+a[0],+a[1],27,30)+'<line x1="'+(+a[0]-11)+'" y1="'+(+a[1]-36)+'" x2="'+(+a[0]+11)+'" y2="'+(+a[1]+36)+'" stroke="#f472b6" stroke-width="3"/>'
    +T(+a[0],+a[1]+(a[1]>200?52:-44),a[2],15,"#e2e8f0");}).join("")
  +T(320,34,"دورة الأرض حول الشمس: سنة وفصول أربعة",19,"#ffffff"));
 case "solarSystem":return W('<rect width="640" height="300" fill="#0b1026"/>'+sun(62,150,42)
  +[["عطارد",128,8,"#a8a29e"],["الزهرة",168,13,"#fbbf24"],["الأرض",214,14,"#38bdf8"],["المريخ",260,11,"#ef4444"],
    ["المشتري",330,30,"#fdba74"],["زحل",425,25,"#fde68a"],["أورانوس",505,18,"#67e8f9"],["نبتون",575,17,"#3b82f6"]].map(function(p,i){
    let s='<circle cx="'+p[1]+'" cy="150" r="'+p[2]+'" fill="'+p[3]+'"/>';
    if(p[0]==="زحل")s+='<ellipse cx="'+p[1]+'" cy="150" rx="44" ry="11" fill="none" stroke="#fde68a" stroke-width="5"/>';
    if(p[0]==="الأرض")s+='<path d="M206,142 q10,-8 18,0 q-4,10 -12,8 q-8,-2 -6,-8" fill="#22c55e"/>';
    return s+T(p[1],150+p[2]+24,p[0],14,"#e2e8f0");}).join("")
  +T(340,44,"النظام الشمسي: ثمانية كواكب حول الشمس",20,"#ffffff"));
 case "stars":return W('<rect width="640" height="300" fill="#070b1f"/>'
  +Array.from({length:70},function(_,i){const x=(i*83)%630+5,y=(i*47)%250+8;return '<circle cx="'+x+'" cy="'+y+'" r="'+(1+(i%3))+'" fill="#ffffff" opacity="'+(0.45+(i%5)*0.12)+'"/>';}).join("")
  +'<path d="M120,210 L185,150 L250,175 L315,105 L390,130" stroke="#facc15" stroke-width="3" fill="none"/>'
  +[[120,210],[185,150],[250,175],[315,105],[390,130]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="7" fill="#fde047"/>';}).join("")
  +T(255,248,"كوكبة نجوم",17,"#fde047")
  +'<path d="M470,235 L565,140 l24,18 L500,258 z" fill="#38bdf8"/><path d="M505,258 L470,292 M545,240 l22,42" stroke="#94a3b8" stroke-width="9" stroke-linecap="round"/>'
  +T(525,108,"تلسكوب",17,"#7dd3fc")+T(320,38,"النجوم شموس بعيدة جدًا",20,"#ffffff"));
 /* ===== الصف السادس: رسوم الدروس ===== */
 case "organs":return g6diagram("أعضاء الجسم تعمل معًا","🧍",["الدماغ", "القلب", "الرئتان", "المعدة"],"#be123c","#f43f5e");
 case "heart":return g6diagram("القلب مضخة الدم","❤️",["الأذينان", "البطينان", "الشرايين", "الأوردة"],"#b91c1c","#ef4444");
 case "pulse":return g6diagram("دقات القلب والنبض","💓",["القلب ينقبض", "موجة الدم", "النبض بالمعصم", "العدّ دقيقة"],"#9f1239","#fb7185");
 case "lungs":return g6diagram("الرئتان والتنفس","🫁",["شهيق: أكسجين", "الحويصلات", "الدم", "زفير: ثاني أكسيد الكربون"],"#0369a1","#38bdf8");
 case "digestive":return g6diagram("رحلة الطعام في الجهاز الهضمي","🍽️",["الفم", "المعدة", "الأمعاء الدقيقة", "الأمعاء الغليظة"],"#b45309","#f59e0b");
 case "kidneys":return g6diagram("الكليتان تنقيان الدم","🫘",["الدم", "الكليتان", "الحالبان", "المثانة"],"#7c2d12","#ea580c");
 case "brain":return g6diagram("الدماغ مركز التحكم","🧠",["الحواس", "الدماغ", "الأعصاب", "العضلات"],"#6d28d9","#a78bfa");
 case "foodChainLocal":return g6diagram("سلسلة غذائية محلية","🌿",["النبات", "الجراد", "الضفدع", "الثعبان"],"#15803d","#22c55e");
 case "producers":return g6diagram("النباتات منتجة للغذاء","🌱",["ضوء الشمس", "البناء الضوئي", "غذاء النبات", "الأكسجين"],"#166534","#4ade80");
 case "predators":return g6diagram("مفترس وفريسة","🦉",["الفريسة", "المفترس", "الطاقة تنتقل", "توازن الأعداد"],"#854d0e","#eab308");
 case "habitats":return g6diagram("سلاسل في مواطن مختلفة","🦁",["الغابة", "الصحراء", "البحر", "القطب"],"#0f766e","#2dd4bf");
 case "deforestation":return g6diagram("إزالة الغابات","🪓",["قطع الأشجار", "فقدان المواطن", "ثاني أكسيد الكربون", "الاحتباس الحراري"],"#365314","#84cc16");
 case "airPollution":return g6diagram("تلوث الهواء","🏭",["المصانع", "السيارات", "هواء ملوث", "أمراض التنفس"],"#475569","#94a3b8");
 case "acidRain":return g6diagram("الأمطار الحمضية","🌧️",["غازات المصانع", "السحب", "مطر حمضي", "تلف المباني والنبات"],"#0369a1","#0ea5e9");
 case "recycling":return g6diagram("إعادة التدوير","♻️",["الفرز", "التنظيف", "إعادة التصنيع", "منتج جديد"],"#15803d","#16a34a");
 case "careEnv":return g6diagram("الاعتناء بالبيئة","🌍",["تقليل النفايات", "إعادة الاستخدام", "التدوير", "بيئة نظيفة"],"#047857","#10b981");
 case "reversible":return g6diagram("تغيرات قابلة وغير قابلة للعكس","🧊",["انصهار الثلج", "ذوبان الملح", "طهو البيض", "احتراق الخشب"],"#0284c7","#06b6d4");
 case "mixtures":return g6diagram("خلط المواد الصلبة وفصلها","🥜",["الخلط", "الغربال", "المغناطيس", "الالتقاط باليد"],"#92400e","#d97706");
 case "soluble":return g6diagram("قابل للذوبان أم لا؟","☕",["السكر يذوب", "الملح يذوب", "الرمل لا يذوب", "الزيت لا يذوب"],"#0e7490","#22d3ee");
 case "filtration":return g6diagram("الترشيح يفصل غير الذائب","🫖",["الخليط", "ورق الترشيح", "المتبقي", "الراشح"],"#155e75","#0891b2");
 case "solutions":return g6diagram("المحلول: مذاب ومذيب","🧪",["المذاب", "المذيب", "التحريك", "محلول صافٍ"],"#1d4ed8","#60a5fa");
 case "dissolveRate":return g6diagram("إذابة أسرع","🥄",["ماء ساخن", "التحريك", "حبيبات صغيرة", "ذوبان أسرع"],"#b91c1c","#f97316");
 case "grainSize":return g6diagram("حجم الحبيبات والذوبان","🧂",["مسحوق ناعم", "حبيبات كبيرة", "مساحة السطح", "سرعة الذوبان"],"#7c3aed","#c084fc");
 case "massWeight":return g6diagram("الكتلة والوزن","⚖️",["الكتلة بالكيلوجرام", "الجاذبية", "الوزن بالنيوتن", "الميزان الزنبركي"],"#334155","#64748b");
 case "forcePairs":return g6diagram("القوى تعمل في أزواج","🧲",["دفع", "دفع مقابل", "شد", "شد مقابل"],"#9a3412","#fb923c");
 case "balancedForces":return g6diagram("قوى متوازنة وغير متوازنة","🪢",["قوة يمينًا", "قوة يسارًا", "المحصلة", "الحركة أو السكون"],"#854d0e","#facc15");
 case "forceEffects":return g6diagram("تأثيرات القوى","🎾",["بدء الحركة", "إيقافها", "تغيير الاتجاه", "تغيير الشكل"],"#be185d","#f472b6");
 case "workEnergy":return g6diagram("القوى والطاقة","🏋️",["القوة", "المسافة", "الشغل", "انتقال الطاقة"],"#b45309","#fbbf24");
 case "friction":return g6diagram("الاحتكاك","🧤",["سطح خشن", "سطح أملس", "قوة معاكسة", "حرارة وتآكل"],"#713f12","#ca8a04");
 case "frictionTest":return g6diagram("استقصاء الاحتكاك العادل","📦",["تغيير عامل واحد", "ثبات البقية", "قياس القوة", "تسجيل النتائج"],"#3f6212","#a3e635");
 case "airResistance":return g6diagram("مقاومة الهواء","🪂",["الوزن لأسفل", "مقاومة الهواء لأعلى", "مساحة كبيرة", "هبوط بطيء"],"#0369a1","#7dd3fc");
 case "conductors":return g6diagram("موصلة أم عازلة؟","🔌",["النحاس موصل", "الحديد موصل", "البلاستيك عازل", "الخشب عازل"],"#b45309","#f59e0b");
 case "waterConduct":return g6diagram("الماء والأملاح والكهرباء","💧",["ماء مقطر", "إضافة الملح", "يصبح موصلًا", "يضيء المصباح"],"#075985","#38bdf8");
 case "metalsConduct":return g6diagram("توصيل المعادن متفاوت","🪙",["النحاس", "الألومنيوم", "الحديد", "قياس الأمبير"],"#57534e","#a8a29e");
 case "safePlug":return g6diagram("قابس آمن","🔋",["مسامير معدنية", "غطاء بلاستيكي", "سلك مغطى", "استخدام آمن"],"#991b1b","#dc2626");
 case "circuitSymbols":return g6diagram("رموز الدائرة الكهربائية","💡",["خلية", "مصباح", "مفتاح", "محرك"],"#854d0e","#fde047");
 case "changeCircuit":return g6diagram("تغيير مكونات الدائرة","🔆",["خلايا أكثر", "سطوع أكبر", "مصابيح أكثر", "سطوع أقل"],"#b45309","#facc15");
 case "components":return g6diagram("لكل مكوّن جهده","🔔",["مصباح 1.5 فولت", "طنان 3 فولت", "جرس 6 فولت", "محرك 24 فولت"],"#6d28d9","#a855f7");
 case "wireResistance":return g6diagram("طول السلك وسمكه","🧵",["سلك طويل رفيع", "مقاومة كبيرة", "سلك قصير سميك", "تيار أكبر"],"#9a3412","#fdba74");
 case "volta":return g6diagram("من جلفاني إلى فولتا","🏺",["أرجل الضفدع", "ملاحظة جلفاني", "عمود فولتا", "بطارية بغداد"],"#713f12","#eab308");
 default:return W(sky()+plant(320,244,130,1,false)+sun(90,66,30));
 }
}

/* ---------- المختبرات الافتراضية التفاعلية ---------- */
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
const LABS={
seedParts:{init:()=>({open:20,sel:"الفلقة"}),
 controls:[{k:"open",label:"اسحب لفتح البذرة",min:0,max:100,unit:"%"},
  {k:"sel",label:"اضغط جزءًا لتعرف وظيفته",type:"choice",opts:["قصرة البذرة","الفلقة","الجنين"]}],
 drag:{k:"open"},
 draw(st){const gap=st.open*1.1;
  const info={"قصرة البذرة":"القصرة غلاف خارجي يحمي الجنين والمخزون الغذائي من الجفاف والتلف.",
   "الفلقة":"الفلقة مخزون غذائي يغذي الجنين حتى تظهر أوراقه وتصنع غذاءه.",
   "الجنين":"الجنين نبات مصغّر فيه جذر وساق، وهو الذي ينمو عند الإنبات."}[st.sel];
  return {svg:W('<rect width="640" height="300" fill="#fefce8"/>'
   +'<ellipse cx="'+(265-gap)+'" cy="155" rx="92" ry="112" fill="#fde68a" stroke="#b45309" stroke-width="5"/>'
   +'<ellipse cx="'+(375+gap)+'" cy="155" rx="92" ry="112" fill="#fef3c7" stroke="#b45309" stroke-width="5"/>'
   +(st.open>25?'<path d="M320,92 q14,58 -4,98 q-26,-10 -24,-44 q2,-38 28,-54" fill="#bbf7d0" stroke="#16a34a" stroke-width="4"/><path d="M316,190 q-4,36 -20,54" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>':'')
   +label(320,282,st.sel)),msg:info+(st.open<25?" افتح البذرة أكثر بالمنزلق أو السحب لترى الداخل.":" أحسنت، ظهر داخل البذرة!")};}
},
germDays:{init:()=>({day:0}),
 controls:[{k:"day",label:"حرّك الأيام بعد الزراعة",min:0,max:10,unit:" يوم"}],
 drag:{k:"day"},
 draw(st){st.day=Math.round(clamp(st.day,0,10));const d=st.day;const h=d<=2?0:(d-2)*17;const root=Math.min(52,d*13);
  let s=sky()+'<rect x="0" y="238" width="640" height="62" fill="#92400e"/>';
  s+='<ellipse cx="320" cy="'+(232-h*0.2)+'" rx="20" ry="26" fill="#fde68a" stroke="#b45309" stroke-width="3"/>';
  if(root>0)s+='<path d="M320,250 q-10,'+(root*0.6)+' -26,'+root+' M320,250 q0,'+(root*0.8)+' -6,'+root+' M320,250 q12,'+(root*0.55)+' 26,'+(root*0.9)+'" stroke="#f8fafc" stroke-width="6" fill="none" stroke-linecap="round"/>';
  if(h>0)s+=plant(320,240,h,clamp(d/9,0.25,1),false);
  const stage=d===0?"اليوم 0: بذرة جافة ساكنة في التربة.":d<=2?"تمتص البذرة الماء وتنتفخ ويتمزق غلافها.":d<=4?"خرج الجذر أولًا ليثبّت النبات ويمتص الماء.":d<=7?"تصعد الساق نحو الضوء وتظهر أوراق صغيرة.":"أوراق خضراء تصنع الغذاء بالبناء الضوئي؛ صارت بادرة مستقلة!";
  return {svg:W(s+T(320,42,"اليوم "+d,22,"#065f46")),msg:stage};}
},
germCond:{init:()=>({water:true,air:true,warm:true,planted:false}),
 controls:[{k:"water",label:"الماء",type:"toggle",on:"💧 ماء متوفر",off:"🏜️ بلا ماء"},
  {k:"air",label:"الأكسجين (الهواء)",type:"toggle",on:"🌬️ هواء متوفر",off:"🚫 بلا هواء (مغمورة)"},
  {k:"warm",label:"الدفء",type:"toggle",on:"☀️ دافئ",off:"❄️ بارد جدًا"}],
 actions:[{label:"🌱 ازرع البذرة وانتظر",do(st){st.planted=true;}}],
 draw(st){const ok=st.water&&st.air&&st.warm;
  let s='<rect width="640" height="300" fill="#fefce8"/><ellipse cx="320" cy="222" rx="150" ry="30" fill="#e2e8f0" stroke="#64748b" stroke-width="4"/>';
  s+='<ellipse cx="320" cy="212" rx="128" ry="22" fill="'+(st.water?"#bae6fd":"#f8fafc")+'"/>';
  if(!st.air)s+='<rect x="185" y="120" width="270" height="96" rx="16" fill="#38bdf8" fill-opacity="0.5"/>';
  if(st.planted&&ok)s+=plant(320,214,105,1,false);
  else s+='<ellipse cx="320" cy="198" rx="19" ry="25" fill="#fde68a" stroke="#b45309" stroke-width="3"/>';
  if(!st.warm)s+=T(320,70,"❄️ ❄️ ❄️",34);
  if(st.warm)s+=sun(90,66,28);
  let msg=!st.planted?"اختر الشروط ثم اضغط «ازرع البذرة». غيّر شرطًا واحدًا كل مرة كالعلماء!":
   ok?"🎉 نبتت البذرة! توفر الماء والأكسجين والدفء. لاحظ: لم تحتج إلى ضوء ولا تربة للإنبات.":
   "لم تنبت البذرة. الشرط الناقص: "+[!st.water?"الماء":null,!st.air?"الأكسجين":null,!st.warm?"الدفء":null].filter(Boolean).join(" و")+".";
  return {svg:W(s),msg:msg};}
},
plantGrow:{init:()=>({water:5,light:6,temp:25,weeks:0}),
 controls:[{k:"water",label:"💧 كمية الماء أسبوعيًا",min:0,max:10,unit:" أكواب"},
  {k:"light",label:"☀️ ساعات الضوء يوميًا",min:0,max:12,unit:" ساعة"},
  {k:"temp",label:"🌡️ درجة الحرارة",min:0,max:45,unit:"°س"}],
 actions:[{label:"⏩ مرّ أسبوع",do(st){st.weeks=Math.min(8,st.weeks+1);}},
          {label:"↺ ازرع من جديد",do(st){st.weeks=0;}}],
 draw(st){const score=(st.water>=3&&st.water<=7?1:st.water===0?0:0.45)+(st.light>=5?1:st.light===0?0:0.4)+(st.temp>=18&&st.temp<=32?1:0.3);
  const health=clamp(score/3,0.06,1);const h=34+st.weeks*15*health;
  const s=sky()+(st.light>0?sun(90,66,26+st.light*1.4):cloud(110,66,1,"#94a3b8"))
   +plant(320,238,h,health,true)+(st.water>0?drops(455,110,Math.min(10,st.water+2),80):"")
   +T(320,42,"الأسبوع "+st.weeks+" — الطول "+Math.round(h*0.55)+" سم",20,"#065f46");
  let msg=st.weeks===0?"اضبط الماء والضوء والحرارة ثم اضغط «مرّ أسبوع» عدة مرات وراقب النمو.":
   health>0.85?"🌿 نبات صحي أخضر ينمو بسرعة! احتياجاته متوفرة بتوازن.":
   health>0.5?"النبات ينمو لكنه ليس بأفضل حال؛ راجع: "+(st.water<3?"الماء قليل. ":st.water>7?"الماء زائد يخنق الجذور. ":"")+(st.light<5?"الضوء قليل. ":"")+((st.temp<18||st.temp>32)?"الحرارة غير مناسبة.":""):
   "⚠️ النبات ضعيف مصفرّ! ينقصه احتياج أساسي: جرّب زيادة الضوء وضبط الماء والحرارة.";
  return {svg:W(s),msg:msg};}
},
plantLight:{init:()=>({sunPos:80,days:0}),
 controls:[{k:"sunPos",label:"اسحب الشمس أو حرّك موضع الضوء",min:0,max:100,unit:"%"}],
 drag:{k:"sunPos"},
 actions:[{label:"⏩ مرّت أيام",do(st){st.days=Math.min(5,st.days+1);}},
          {label:"↺ أعد النبات مستقيمًا",do(st){st.days=0;}}],
 draw(st){const sx=70+st.sunPos*5;const bend=(st.sunPos-50)/50*st.days*17;
  const topX=320+bend,topY=108-Math.abs(bend)*0.12;
  const s='<rect width="640" height="300" fill="#fefce8"/>'+sun(sx,64,29)
   +'<path d="M320,240 Q'+(320+bend*0.35)+',170 '+topX+','+topY+'" stroke="#16a34a" stroke-width="9" fill="none" stroke-linecap="round"/>'
   +flower(topX,topY-14,25,"#f472b6")
   +'<path d="M278,240 h84 l-10,50 h-64 z" fill="#b45309"/><rect x="273" y="232" width="94" height="14" rx="5" fill="#92400e"/>'
   +arrow(sx+(sx<320?42:-42),86,topX+(sx<320?-30:30),topY-16,"#f59e0b",4);
  const msg=st.days===0?"حرّك الشمس إلى جهة ثم اضغط «مرّت أيام» لترى انحناء الساق.":
   Math.abs(st.sunPos-50)<14?"الضوء فوق النبات تقريبًا، فينمو مستقيمًا إلى أعلى.":
   "انحنت الساق نحو الضوء في جهة "+(st.sunPos>50?"اليمين":"اليسار")+" لتحصل أوراقها على ضوء أكثر. هذا هو الانتحاء الضوئي!";
  return {svg:W(s),msg:msg};}
},
flowerBee:{init:()=>({beePos:0,visits:0}),
 controls:[{k:"beePos",label:"حرّك النحلة بين الأزهار",min:0,max:100,unit:"%"}],
 drag:{k:"beePos"},
 actions:[{label:"🐝 طيري يا نحلة إلى الزهرة التالية",do(st){st.visits=Math.min(6,st.visits+1);st.beePos=[0,50,100,50,0,50,100][st.visits];}}],
 draw(st){const bx=150+st.beePos*3.4,by=88-Math.sin(st.beePos/100*Math.PI)*34;
  const s=sky()+plant(150,244,118,1,false)+flower(150,112,40)+plant(320,244,98,1,false)+flower(320,132,33,"#facc15")
   +plant(490,244,118,1,false)+flower(490,112,40,"#a78bfa")+bee(bx,by)+drops(bx,by+18,Math.min(8,st.visits*2),40,"#facc15")
   +T(320,42,"زيارات النحلة: "+st.visits+" — بذور ستتكون: "+(st.visits*4),19,"#9d174d");
  return {svg:W(s),msg:st.visits===0?"حرّك النحلة أو اضغط زر الطيران، ولاحظ غبار اللقاح الأصفر يعلق بجسمها.":
   "كل زيارة تنقل حبوب اللقاح بين الأزهار، فيحدث التلقيح وتتكون بذور أكثر. الأزهار الملونة العطرة تجذب النحلة بالرحيق!"};}
},
seedWind:{init:()=>({wind:5,launched:false,dist:0}),
 controls:[{k:"wind",label:"🌬️ قوة الرياح",min:0,max:10,unit:" /10"}],
 actions:[{label:"🍃 أطلق البذور",do(st){st.launched=true;st.dist=st.wind*st.wind*1.6;}}],
 draw(st){let s=sky()+plant(105,244,105,1,false)+flower(105,128,26,"#f8fafc");
  s+='<path d="M40,90 q'+(60+st.wind*16)+',-24 '+(130+st.wind*26)+',0 M40,140 q'+(50+st.wind*14)+',-20 '+(115+st.wind*22)+',0" stroke="#38bdf8" stroke-width="'+(2+st.wind*0.7)+'" fill="none" stroke-linecap="round"/>';
  if(st.launched){for(let i=0;i<6;i++){const x=130+st.dist*2.6-i*26,y=105+i*22;
    s+='<ellipse cx="'+x+'" cy="'+(y+26)+'" rx="6" ry="10" fill="#92400e"/>';
    for(let j=0;j<6;j++){const a=-2.7+j*0.45;s+='<line x1="'+x+'" y1="'+(y+18)+'" x2="'+(x+Math.cos(a)*27)+'" y2="'+(y+18+Math.sin(a)*27)+'" stroke="#ffffff" stroke-width="3"/>';}}
    s+=T(320,282,"انتشرت البذور مسافة "+Math.round(st.dist)+" مترًا تقريبًا",18,"#075985");}
  return {svg:W(s),msg:!st.launched?"اضبط قوة الرياح ثم أطلق البذور. جرّب رياحًا ضعيفة ثم قوية وقارن المسافة.":
   st.wind<=2?"رياح ضعيفة: سقطت البذور قرب الأم فستتزاحم على الضوء والماء.":
   st.wind>=8?"رياح قوية: حملت البذور الخفيفة ذات المظلة بعيدًا إلى مكان جديد بلا تزاحم!":
   "انتشرت البذور مسافة جيدة بعيدًا عن الأم، فتقل المنافسة على الضوء والماء."};}
},
seedAnimal:{init:()=>({type:"بذرة شوكية",go:false}),
 controls:[{k:"type",label:"اختر نوع البذرة",type:"choice",opts:["بذرة شوكية","ثمرة لذيذة","قرن متفجر"]}],
 actions:[{label:"🚀 أطلق الانتشار",do(st){st.go=true;}}],
 draw(st){let s=sky()+plant(110,244,110,1,false);
  if(st.type==="بذرة شوكية"){s+=flower(110,122,24,"#84cc16");
   const x=st.go?430:170;s+='<ellipse cx="'+x+'" cy="205" rx="92" ry="55" fill="#b45309"/><circle cx="'+(x+98)+'" cy="168" r="36" fill="#92400e"/><path d="M'+(x-55)+',252 v32 M'+(x+55)+',252 v32" stroke="#92400e" stroke-width="14" stroke-linecap="round"/>';
   [x-40,x,x+40].forEach(function(bx,i){s+='<circle cx="'+bx+'" cy="'+(188+i*18)+'" r="12" fill="#84cc16" stroke="#365314" stroke-width="3"/>';});}
  else if(st.type==="ثمرة لذيذة"){s+=flower(110,122,24,"#ef4444");
   const x=st.go?470:210,y=st.go?105:150;
   s+='<ellipse cx="'+x+'" cy="'+y+'" rx="42" ry="26" fill="#38bdf8"/><circle cx="'+(x+42)+'" cy="'+(y-14)+'" r="17" fill="#0284c7"/><polygon points="'+(x+56)+','+(y-16)+' '+(x+82)+','+(y-9)+' '+(x+56)+','+(y-2)+'" fill="#f59e0b"/><path d="M'+(x-38)+','+y+' l-46,-16 l8,34 z" fill="#0369a1"/><circle cx="'+(x+46)+'" cy="'+(y-18)+'" r="4" fill="#111827"/>';
   if(st.go)s+='<circle cx="500" cy="252" r="10" fill="#92400e"/><circle cx="528" cy="256" r="8" fill="#92400e"/>';}
  else{s+='<path d="M110,150 q42,10 62,48" stroke="#65a30d" stroke-width="13" fill="none" stroke-linecap="round"/>';
   if(st.go){[300,390,480,555].forEach(function(x,i){s+='<ellipse cx="'+x+'" cy="'+(215-i*8)+'" rx="11" ry="15" fill="#92400e"/>'+arrow(195,185,x-18,205-i*8,"#65a30d",3);});}
   else s+=T(300,180,"قرن جاف على وشك الانفجار…",18,"#3f6212");}
  const msgs={"بذرة شوكية":"علقت البذور الشوكية بفراء الحيوان، وستسقط بعيدًا عندما يحكّ جسمه أو تسقط من الفراء.",
   "ثمرة لذيذة":"أكل الطائر الثمرة اللذيذة، وستخرج بذورها مع فضلاته في مكان بعيد مع سماد طبيعي!",
   "قرن متفجر":"انفجر القرن الجاف فقذف بذوره بعيدًا في كل اتجاه دون حاجة لرياح أو حيوان."};
  return {svg:W(s),msg:st.go?msgs[st.type]:"اختر نوع البذرة ثم اضغط «أطلق الانتشار» ولاحظ وسيلتها."};}
},
flowerParts:{init:()=>({part:"البتلات",zoom:50}),
 controls:[{k:"part",label:"اضغط جزءًا من الزهرة",type:"choice",opts:["البتلات","السبلات","السداة","الكربلة"]},
  {k:"zoom",label:"🔍 تكبير الزهرة",min:20,max:100,unit:"%"}],
 draw(st){const r=34+st.zoom*0.55;
  const info={"البتلات":"البتلات ملونة وعطرة غالبًا لتجذب الحشرات الملقِّحة إلى الزهرة.",
   "السبلات":"السبلات خضراء تحمي برعم الزهرة قبل تفتحه.",
   "السداة":"السداة العضو الذكري؛ في أعلاها المتك الذي ينتج حبوب اللقاح.",
   "الكربلة":"الكربلة العضو الأنثوي؛ أعلاها الميسم اللزج وفي قاعدتها المبيض ذو البويضات."}[st.part];
  let s='<rect width="640" height="300" fill="#fdf2f8"/>';
  if(st.part==="السبلات")s+='<circle cx="320" cy="145" r="'+(r+22)+'" fill="none" stroke="#22c55e" stroke-width="9" stroke-dasharray="16 10"/>';
  s+=flower(320,145,r,st.part==="البتلات"?"#f472b6":"#f9a8d4");
  [292,320,348].forEach(function(x){s+='<line x1="320" y1="155" x2="'+x+'" y2="'+(145-r*0.62)+'" stroke="'+(st.part==="السداة"?"#b45309":"#d97706")+'" stroke-width="'+(st.part==="السداة"?8:4)+'"/><circle cx="'+x+'" cy="'+(140-r*0.62)+'" r="'+(st.part==="السداة"?14:9)+'" fill="#facc15"/>';});
  s+='<line x1="320" y1="170" x2="320" y2="'+(132-r*0.72)+'" stroke="#059669" stroke-width="'+(st.part==="الكربلة"?11:6)+'"/><circle cx="320" cy="'+(126-r*0.72)+'" r="'+(st.part==="الكربلة"?16:10)+'" fill="#34d399"/>';
  s+='<path d="M320,'+(145+r*0.8)+' v55" stroke="#16a34a" stroke-width="9"/>';
  return {svg:W(s+label(320,288,st.part)),msg:info};}
},
pollinate:{init:()=>({step:0}),
 controls:[],
 actions:[{label:"🐝 ١: زوري الزهرة الأولى",do(st){st.step=Math.max(st.step,1);}},
          {label:"🐝 ٢: زوري الزهرة الثانية",do(st){if(st.step>=1)st.step=2;}},
          {label:"🌱 ٣: ماذا يحدث بعد؟",do(st){if(st.step>=2)st.step=3;}},
          {label:"↺ من جديد",do(st){st.step=0;}}],
 draw(st){const bx=[320,170,475,475][st.step],by=[70,78,78,70][st.step];
  let s=sky()+plant(170,244,118,1,false)+flower(170,112,40)+plant(475,244,118,1,false)+flower(475,112,40,"#a78bfa")+bee(bx,by);
  if(st.step>=1)s+=drops(bx,by+16,7,42,"#facc15");
  if(st.step>=3)s+='<path d="M475,150 q30,42 8,78 q-34,16 -52,-8 q-10,-42 44,-70" fill="#fca5a5" stroke="#dc2626" stroke-width="4"/><circle cx="462" cy="196" r="8" fill="#92400e"/><circle cx="482" cy="208" r="8" fill="#92400e"/>';
  const msgs=["اضغط الخطوة ١ لتبدأ النحلة زيارتها بحثًا عن الرحيق.",
   "علقت حبوب اللقاح الصفراء بجسم النحلة من متك الزهرة الأولى.",
   "لامست النحلة ميسم الزهرة الثانية فانتقلت حبوب اللقاح إليه: هذا هو التلقيح!",
   "بعد التلقيح يحدث الإخصاب داخل المبيض، فتتكون الثمرة وبذورها. 🎉"];
  return {svg:W(s+T(320,40,"الخطوة "+st.step+" من ٣",19,"#9d174d")),msg:msgs[st.step]};}
},
pollTest:{init:()=>({covered:false,done:false}),
 controls:[{k:"covered",label:"حالة الزهرة",type:"toggle",on:"🧺 مغطاة بكيس شبكي",off:"🌸 مكشوفة للحشرات"}],
 actions:[{label:"⏩ انتظر أسبوعين",do(st){st.done=true;}},
          {label:"↺ تجربة جديدة",do(st){st.done=false;}}],
 draw(st){let s=sky()+plant(320,244,125,1,false)+flower(320,108,42);
  if(st.covered)s+='<rect x="248" y="38" width="144" height="158" rx="28" fill="#e2e8f0" fill-opacity="0.55" stroke="#64748b" stroke-width="3" stroke-dasharray="7 6"/>';
  else s+=bee(445,82);
  if(st.done&&!st.covered)s+='<path d="M320,148 q36,46 10,86 q-40,18 -60,-10 q-12,-48 50,-76" fill="#fca5a5" stroke="#dc2626" stroke-width="4"/>'
   +[300,322,312].map(function(x,i){return '<circle cx="'+x+'" cy="'+(196+i*13)+'" r="7" fill="#92400e"/>';}).join("");
  if(st.done&&st.covered)s+=T(320,272,"لا ثمرة ولا بذور ✗",19,"#b91c1c");
  const msg=!st.done?"اختر حالة الزهرة ثم انتظر أسبوعين. جرّب الحالتين وقارن كالعلماء!":
   st.covered?"الزهرة المغطاة لم تصلها الحشرات فلم تُلقَّح ولم تنتج بذورًا. إذن الحشرات ضرورية لهذا النبات!":
   "الزهرة المكشوفة زارتها النحلة فتُلقِّحت وأنتجت ثمرة مليئة بالبذور. قارنها بالمغطاة لتستنتج دور الحشرات.";
  return {svg:W(s),msg:msg};}
},
lifeCycle:{init:()=>({stage:0}),
 controls:[{k:"stage",label:"حرّك مراحل دورة الحياة",min:0,max:5,unit:""}],
 drag:{k:"stage"},
 actions:[{label:"⏩ المرحلة التالية",do(st){st.stage=(st.stage+1)%6;}}],
 draw(st){st.stage=Math.round(clamp(st.stage,0,5));const names=["بذرة","إنبات وبادرة","نبات بالغ","زهرة","ثمرة وبذور","بذور تنتشر وتبدأ دورة جديدة"];
  const icons=["🌰","🌱","🌳","🌸","🍎","🍃"];
  let s='<rect width="640" height="300" fill="#f0fdf4"/>';
  names.forEach(function(n,i){const a=-Math.PI/2+i*Math.PI/3;const x=320+Math.cos(a)*205,y=152+Math.sin(a)*102;
   const on=i===st.stage;
   s+='<circle cx="'+x+'" cy="'+y+'" r="'+(on?47:36)+'" fill="'+(on?"#bbf7d0":"#ffffff")+'" stroke="'+(on?"#16a34a":"#86efac")+'" stroke-width="'+(on?6:3)+'"/>'
    +'<text x="'+x+'" y="'+(y+11)+'" font-size="'+(on?42:30)+'" text-anchor="middle">'+icons[i]+"</text>"
    +T(x,y+(on?72:60),n,14,on?"#065f46":"#475569");});
  const msgs=["بذرة ساكنة تحمل جنينًا ومخزونًا غذائيًا.","تنبت البذرة: جذر أولًا ثم ساق وأوراق.","ينمو النبات بالضوء والماء والأملاح حتى يبلغ.","يُزهر النبات وتجذب أزهاره الملقِّحات.","بعد التلقيح تتكون الثمرة وبذورها.","تنتشر البذور بعيدًا وتبدأ دورة حياة جديدة!"];
  return {svg:W(s),msg:"المرحلة "+(st.stage+1)+": "+names[st.stage]+" — "+msgs[st.stage]};}
},
evap:{init:()=>({temp:30,wind:3,surface:50,hours:0}),
 controls:[{k:"temp",label:"🌡️ حرارة الشمس",min:5,max:50,unit:"°س"},
  {k:"wind",label:"🌬️ قوة الرياح",min:0,max:10,unit:" /10"},
  {k:"surface",label:"🍽️ مساحة سطح الماء",min:10,max:100,unit:"%"}],
 actions:[{label:"⏩ مرّت ساعة",do(st){st.hours=Math.min(6,st.hours+1);}},
          {label:"↺ املأ الصحن من جديد",do(st){st.hours=0;}}],
 draw(st){const rate=(st.temp/50)*0.5+(st.wind/10)*0.3+(st.surface/100)*0.45;
  const level=clamp(0.92-st.hours*rate*0.22,0.03,0.92);
  const w=110+st.surface*1.7;
  let s='<rect width="640" height="300" fill="#eff6ff"/>'+sun(88,64,24+st.temp*0.35);
  s+=beaker(320-w/2,125,w,125,level,"#38bdf8",0);
  const vap=Math.round(rate*9);
  for(let i=0;i<vap;i++){const x=320-w/2+24+((i*53)%(w-48));
   s+='<path d="M'+x+',118 q-13,-24 0,-44 q13,-20 0,-38" stroke="#0284c7" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/>';}
  s+=T(320,286,"بعد "+st.hours+" ساعة: بقي "+Math.round(level*100)+"% من الماء",18,"#075985");
  return {svg:W(s),msg:st.hours===0?"اضبط الحرارة والرياح ومساحة السطح ثم مرّر الساعات. جرّب تغيير عامل واحد وقارن سرعة نقص الماء.":
   rate>0.85?"تبخر سريع جدًا! الحرارة والرياح والسطح الواسع تسرّع هروب جسيمات الماء.":
   rate<0.35?"تبخر بطيء: برودة أو هدوء أو سطح ضيق يبطئ التبخر.":
   "يتبخر الماء من سطحه تدريجيًا ويتحول إلى بخار غير مرئي في الهواء."};}
},
saltEvap:{init:()=>({sun:6,days:0}),
 controls:[{k:"sun",label:"☀️ قوة شمس الملاحة",min:1,max:10,unit:" /10"}],
 actions:[{label:"⏩ مرّ يوم",do(st){st.days=Math.min(7,st.days+1);}},
          {label:"↺ املأ الحوض بماء البحر",do(st){st.days=0;}}],
 draw(st){const evap=clamp(st.days*st.sun/42,0,1);const waterH=64*(1-evap);
  let s=sky()+sun(550,60,24+st.sun*2.2);
  s+='<path d="M70,190 h500 l-30,72 H104 z" fill="#e2e8f0" stroke="#64748b" stroke-width="4"/>';
  if(waterH>3)s+='<path d="M84,'+(252-waterH)+' h472 l-16,'+(waterH-4)+' H104 z" fill="#38bdf8" fill-opacity="0.8"/>';
  const salt=Math.round(evap*14);
  for(let i=0;i<salt;i++){const x=130+i*31;s+='<polygon points="'+x+',256 '+(x+12)+',236 '+(x+24)+',256" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>';}
  for(let i=0;i<Math.round(st.sun*0.9);i++){const x=140+i*52;s+='<path d="M'+x+','+(196-waterH)+' q-12,-24 0,-44 q12,-20 0,-38" stroke="#0284c7" stroke-width="5" fill="none" stroke-linecap="round"/>';}
  s+=T(320,42,"اليوم "+st.days+" — تبخّر "+Math.round(evap*100)+"% من الماء",19,"#075985");
  return {svg:W(s),msg:st.days===0?"حوض مملوء بماء البحر. اضبط قوة الشمس ومرّر الأيام لاستخراج الملح.":
   evap>=1?"🎉 تبخر الماء كله وبقي الملح الأبيض بلورات في الحوض، جاهزًا للجمع!":
   "يتبخر الماء بالشمس ويبقى الملح الذي كان ذائبًا فيه؛ كلما قويّت الشمس أسرع الاستخراج."};}
},
evapTest:{init:()=>({factor:"الحرارة",done:false}),
 controls:[{k:"factor",label:"العامل الذي ستختبره وحده",type:"choice",opts:["الحرارة","الرياح","مساحة السطح"]}],
 actions:[{label:"🔬 ابدأ الاستقصاء وانتظر يومًا",do(st){st.done=true;}},
          {label:"↺ استقصاء جديد",do(st){st.done=false;}}],
 draw(st){const labels={"الحرارة":["صحن في الشمس","صحن في الظل"],"الرياح":["صحن في مهب الرياح","صحن محمي من الرياح"],"مساحة السطح":["صحن واسع","كوب ضيق"]}[st.factor];
  const l1=st.done?0.32:0.85,l2=st.done?0.68:0.85;
  const w1=st.factor==="مساحة السطح"?210:150,w2=st.factor==="مساحة السطح"?95:150;
  let s='<rect width="640" height="300" fill="#eff6ff"/>';
  if(st.factor==="الحرارة")s+=sun(120,72,29)+'<rect x="410" y="42" width="190" height="205" fill="#334155" fill-opacity="0.14"/>';
  if(st.factor==="الرياح")s+='<path d="M35,95 q90,-28 175,0 M35,145 q90,-28 175,0" stroke="#38bdf8" stroke-width="7" fill="none" stroke-linecap="round"/>';
  s+=beaker(175-w1/2,140,w1,105,l1)+beaker(475-w2/2,140,w2,105,l2);
  s+=label(175,272,labels[0])+label(475,272,labels[1]);
  s+=T(320,40,"نثبّت كل شيء عدا: "+st.factor,19,"#075985");
  return {svg:W(s),msg:!st.done?"لاحظ: كمية الماء الابتدائية نفسها في الصحنين. ابدأ الاستقصاء وانتظر يومًا.":
   "نقص ماء الصحن الأول أكثر! إذن "+(st.factor==="الحرارة"?"الحرارة الأعلى":st.factor==="الرياح"?"الرياح الأقوى":"مساحة السطح الأكبر")+" تسرّع التبخر. اختبار عادل لأننا غيّرنا عاملًا واحدًا فقط."};}
},
solutionEvap:{init:()=>({sol:"محلول ملح",temp:60,done:0}),
 controls:[{k:"sol",label:"اختر المحلول",type:"choice",opts:["محلول ملح","محلول سكر"]},
  {k:"temp",label:"🔥 حرارة التسخين",min:20,max:100,unit:"°س"}],
 actions:[{label:"♨️ بخّر المحلول",do(st){st.done=Math.min(3,st.done+1);}},
          {label:"↺ محلول جديد",do(st){st.done=0;}}],
 draw(st){const level=clamp(0.85-st.done*(0.18+st.temp/220),0.04,0.85);
  const crystals=st.done===0?0:Math.round((0.85-level)*22);
  let s='<rect width="640" height="300" fill="#f0fdfa"/>'+beaker(235,72,175,168,level,"#7dd3fc",st.temp>70?9:0);
  for(let i=0;i<crystals;i++){const x=258+((i*29)%125);s+='<polygon points="'+x+',236 '+(x+10)+',220 '+(x+20)+',236" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>';}
  if(st.done>0)for(let i=0;i<4;i++){const x=272+i*34;s+='<path d="M'+x+',62 q-12,-22 0,-40" stroke="#0284c7" stroke-width="5" fill="none" stroke-linecap="round"/>';}
  s+='<path d="M262,262 q29,-17 58,0 q29,17 58,0" stroke="#dc2626" stroke-width="7" fill="none" stroke-linecap="round"/>';
  const mat=st.sol==="محلول ملح"?"الملح":"السكر";
  return {svg:W(s),msg:st.done===0?st.sol+" صافٍ لا ترى فيه المادة الذائبة. سخّن وبخّر لترى ماذا يبقى.":
   level<=0.1?"🎉 تبخر الماء كله وبقيت بلورات "+mat+" كما كانت؛ الذوبان تغيّر فيزيائي يمكن عكسه!":
   "يتبخر الماء تدريجيًا وتبدأ بلورات "+mat+" بالظهور في القاع. واصل التبخير!"};}
},
condense:{init:()=>({cold:5,humid:6}),
 controls:[{k:"cold",label:"🧊 برودة المرآة",min:0,max:10,unit:" /10"},
  {k:"humid",label:"💨 رطوبة الهواء (بخار الماء)",min:0,max:10,unit:" /10"}],
 drag:{k:"cold"},
 draw(st){const n=Math.round(st.cold*st.humid*0.55);
  let s='<rect width="640" height="300" fill="#f0f9ff"/><rect x="225" y="42" width="190" height="218" rx="18" fill="#e0f2fe" stroke="#0369a1" stroke-width="5"/>';
  s+=drops(320,72,n,150,"#0284c7");
  for(let i=0;i<st.humid;i++){const x=70+((i*97)%500);if(x>205&&x<435)continue;
   s+='<path d="M'+x+',262 q-14,-30 0,-58 q14,-28 0,-54" stroke="#7dd3fc" stroke-width="6" fill="none" stroke-linecap="round"/>';}
  s+=T(320,34,"قطرات متكثفة: "+n,19,"#075985");
  return {svg:W(s),msg:n===0?"لا تكثيف! تحتاج بخار ماء في الهواء وسطحًا باردًا معًا. حرّك المنزلقين.":
   n>34?"تكثيف غزير! هواء رطب جدًا يلامس مرآة باردة جدًا فتتكون قطرات كثيرة.":
   "يبرد بخار الماء عند ملامسة المرآة فيتكثف قطرات. زد البرودة أو الرطوبة لترى قطرات أكثر."};}
},
waterCycle:{init:()=>({heat:6,step:0}),
 controls:[{k:"heat",label:"☀️ حرارة الشمس",min:1,max:10,unit:" /10"}],
 actions:[{label:"⏩ تقدّم بالزمن",do(st){st.step=(st.step+1)%4;}}],
 draw(st){const stage=st.step;
  let s=sky()+sun(85,62,22+st.heat*2);
  s+='<path d="M0,242 q80,-18 160,0 t160,0 t160,0 t160,0 V300 H0 z" fill="#0284c7"/>';
  s+='<path d="M455,242 L552,148 L640,242 z" fill="#65a30d"/>';
  if(stage>=0)for(let i=0;i<st.heat;i++){const x=90+i*36;s+='<path d="M'+x+',228 q-12,-26 0,-50 q12,-24 0,-44" stroke="#0369a1" stroke-width="5" fill="none" stroke-linecap="round"/>';}
  if(stage>=1)s+=cloud(405,72,0.8+st.heat*0.05,stage>=2?"#cbd5e1":"#ffffff");
  if(stage>=2)s+=drops(470,118,4+st.heat,130);
  if(stage>=3)s+='<path d="M552,170 q-26,44 -8,74" stroke="#0284c7" stroke-width="9" fill="none" stroke-linecap="round"/>';
  const names=["١ التبخر: حرارة الشمس تبخّر ماء البحر فيصعد بخارًا.","٢ التكثيف: يبرد البخار عاليًا فيتكثف مكوّنًا السحاب.","٣ الهطول: تثقل القطرات فتسقط مطرًا على الجبال والأرض.","٤ التجمّع: تجري المياه في الأودية عائدة إلى البحر، وتبدأ الدورة من جديد!"];
  return {svg:W(s+label(320,42,["تبخر","تكثيف","هطول","تجمّع"][stage])),msg:names[stage]+(st.heat>=8?" الشمس الحارة تسرّع الدورة كلها.":"")};}
},
boil:{init:()=>({temp:25}),
 controls:[{k:"temp",label:"🌡️ سخّن الماء",min:20,max:110,unit:"°س"}],
 drag:{k:"temp"},
 draw(st){const t=Math.min(st.temp,100);const boiling=st.temp>=100;
  const bubbles=boiling?16:st.temp>75?5:0;
  let s='<rect width="640" height="300" fill="#fff7ed"/>';
  s+='<path d="M215,92 h210 l-15,152 H230 z" fill="#e0f2fe" fill-opacity="0.6" stroke="#0369a1" stroke-width="5"/>';
  s+='<path d="M223,124 h194 l-11,114 H234 z" fill="#38bdf8" fill-opacity="0.75"/>';
  for(let i=0;i<bubbles;i++){const x=248+((i*41)%145),y=228-((i*31)%92);
   s+='<circle cx="'+x+'" cy="'+y+'" r="'+(4+(i%5)*2)+'" fill="#ffffff" fill-opacity="0.9"/>';}
  const vap=boiling?5:st.temp>55?3:st.temp>35?1:0;
  for(let i=0;i<vap;i++){const x=262+i*30;s+='<path d="M'+x+',82 q-13,-24 0,-44" stroke="#94a3b8" stroke-width="6" fill="none" stroke-linecap="round"/>';}
  s+='<path d="M248,268 q24,-17 48,0 q24,17 48,0 q24,-17 48,0" stroke="'+(st.temp>40?"#dc2626":"#cbd5e1")+'" stroke-width="7" fill="none" stroke-linecap="round"/>';
  s+=T(520,130,t+"°س",34,boiling?"#b91c1c":"#334155");
  return {svg:W(s),msg:boiling?"🔥 يغلي الماء! فقاعات بخار تتكون في كل أجزائه وتصعد، والحرارة ثابتة عند 100°س مهما زدت التسخين.":
   st.temp>75?"الماء ساخن جدًا وتبخره سريع من السطح، لكنه لم يغلِ بعد؛ الغليان عند 100°س.":
   "تبخر هادئ من السطح فقط. ارفع الحرارة إلى 100°س لترى الغليان بفقاعاته."};}
},
melt:{init:()=>({temp:-5}),
 controls:[{k:"temp",label:"🌡️ درجة الحرارة حول الثلج",min:-10,max:35,unit:"°س"}],
 drag:{k:"temp"},
 draw(st){const melt=clamp((st.temp)/22,0,1);const size=128*(1-melt*0.72);
  let s='<rect width="640" height="300" fill="#eff6ff"/>';
  if(st.temp>2)s+=sun(552,60,24+st.temp*0.5);else s+=T(552,72,"❄️",40);
  s+='<ellipse cx="320" cy="246" rx="'+(58+melt*95)+'" ry="'+(10+melt*17)+'" fill="#38bdf8"/>';
  if(size>14)s+='<rect x="'+(320-size/2)+'" y="'+(242-size)+'" width="'+size+'" height="'+size+'" rx="16" fill="#bae6fd" stroke="#0284c7" stroke-width="5"/>';
  s+=T(320,52,st.temp+"°س",32,st.temp<0?"#0369a1":"#b91c1c");
  return {svg:W(s),msg:st.temp<0?"الثلج صلب ثابت تحت 0°س. ارفع الحرارة إلى الصفر لترى الانصهار.":
   st.temp===0?"عند 0°س يبدأ الثلج بالانصهار، وتبقى الحرارة ثابتة حتى ينصهر كله.":
   melt>=1?"انصهر الثلج كله وصار ماءً سائلًا؛ الكتلة نفسها لم تختفِ، تغيّرت الحالة فقط.":
   "ينصهر الثلج تدريجيًا متحولًا إلى ماء، ويمتص حرارة مما حوله فيبرّده."};}
},
thermo:{init:()=>({temp:37}),
 controls:[{k:"temp",label:"🌡️ حرّك عمود السائل واقرأ الدرجة",min:-10,max:110,unit:"°س"}],
 drag:{k:"temp"},
 draw(st){const t=st.temp;const topY=228-(t+10)*1.62;
  let s='<rect width="640" height="300" fill="#fefce8"/>';
  s+='<rect x="292" y="26" width="34" height="208" rx="17" fill="#ffffff" stroke="#64748b" stroke-width="4"/>';
  s+='<rect x="301" y="'+topY+'" width="16" height="'+(234-topY)+'" fill="#dc2626"/><circle cx="309" cy="250" r="27" fill="#dc2626"/>';
  [0,25,50,75,100].forEach(function(v){const y=228-(v+10)*1.62;
   s+='<line x1="326" y1="'+y+'" x2="354" y2="'+y+'" stroke="#334155" stroke-width="3"/>'+T(392,y+6,v+"°س",16,"#334155","start");});
  const what=t<=0?"عند انصهار الثلج أو أبرد":t<20?"جو بارد":t<34?"جو لطيف":t<=38?"قرب حرارة جسمك الطبيعية 37°س":t<60?"حار جدًا":t<100?"ماء ساخن يقترب من الغليان":"عند غليان الماء!";
  s+=T(150,120,t+"°س",40,"#b91c1c")+T(150,158,what,16,"#475569");
  s+=label(505,80,"100°س غليان الماء")+label(505,240,"0°س انصهار الثلج");
  return {svg:W(s),msg:"قرأتَ "+t+" درجة سيليزية على تدريج سيليزيوس: "+what+". تذكّر: الصفر انصهار الثلج والمئة غليان الماء."};}
},
lightSource:{init:()=>({src:"الشمس",dist:50}),
 controls:[{k:"src",label:"اختر ما يضيء الكتاب",type:"choice",opts:["الشمس","المصباح","الشمعة","القمر"]},
  {k:"dist",label:"📏 بعد المصدر عن الكتاب",min:10,max:100,unit:" سم"}],
 drag:{k:"dist"},
 draw(st){const power={"الشمس":10,"المصباح":7,"الشمعة":3.5,"القمر":1.6}[st.src];
  const bright=clamp(power*900/(st.dist*st.dist)*10,2,100);
  const sx=90,sy=130,bx=90+st.dist*4.6;
  let s='<rect width="640" height="300" fill="#111827"/>';
  if(st.src==="الشمس")s+=sun(sx,sy,34);
  else if(st.src==="المصباح")s+='<circle cx="'+sx+'" cy="'+sy+'" r="27" fill="#fef08a"/><path d="M76,156 h28 l-5,24 h-18 z" fill="#94a3b8"/>';
  else if(st.src==="الشمعة")s+='<rect x="76" y="140" width="28" height="62" fill="#f8fafc"/><path d="M90,92 q18,26 0,46 q-18,-20 0,-46" fill="#fb923c"/>';
  else s+='<path d="M112,92 a42,42 0 1,0 24,72 a34,34 0 1,1 -24,-72" fill="#e2e8f0"/>';
  s+='<path d="M'+(sx+42)+','+(sy-34)+' L'+bx+','+(sy-58)+' L'+bx+','+(sy+58)+' L'+(sx+42)+','+(sy+34)+' z" fill="#fde047" fill-opacity="'+(0.08+bright/220)+'"/>';
  s+='<rect x="'+bx+'" y="'+(sy-58)+'" width="66" height="116" rx="7" fill="hsl(45,90%,'+(28+bright*0.55)+'%)" stroke="#92400e" stroke-width="4"/>';
  s+=T(bx+33,sy+8,"📖",38)+T(320,272,"شدة إضاءة الكتاب: "+Math.round(bright)+"%",19,"#ffffff");
  s+=label(90,248,st.src);
  return {svg:W(s),msg:st.src==="القمر"?"القمر لا يصدر ضوءه؛ ما يصلك منه ضوء شمس منعكس، لذلك إضاءته ضعيفة. قرّبه أو أبعده ولاحظ الفرق.":
   st.src+" مصدر ضوء يصدر ضوءه بنفسه. كلما اقترب من الكتاب زادت شدة إضاءته، وكلما ابتعد ضعفت."};}
},
mirror:{init:()=>({angle:35}),
 controls:[{k:"angle",label:"اسحب المصباح أو حرّك زاوية السقوط",min:5,max:80,unit:"°"}],
 drag:{k:"angle"},
 draw(st){const a=st.angle*Math.PI/180;const cx=320,cy=230;const L=195;
  const x1=cx-Math.sin(a)*L,y1=cy-Math.cos(a)*L,x2=cx+Math.sin(a)*L,y2=y1;
  let s='<rect width="640" height="300" fill="#f8fafc"/>';
  s+='<rect x="150" y="230" width="340" height="16" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>';
  for(let x=175;x<490;x+=42)s+='<line x1="'+x+'" y1="246" x2="'+(x-15)+'" y2="263" stroke="#64748b" stroke-width="3"/>';
  s+='<line x1="320" y1="230" x2="320" y2="38" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/>';
  s+=arrow(x1,y1,cx-4,cy-4,"#dc2626",5)+arrow(cx+4,cy-4,x2,y2,"#059669",5);
  s+='<circle cx="'+x1+'" cy="'+y1+'" r="15" fill="#fde047" stroke="#d97706" stroke-width="4"/>';
  s+=T(320,290,"زاوية السقوط "+st.angle+"° = زاوية الانعكاس "+st.angle+"°",19,"#0f172a");
  return {svg:W(s),msg:"مهما غيّرت زاوية سقوط الشعاع على المرآة، تنعكس بالزاوية نفسها على الجهة الأخرى من العمود. هذا قانون الانعكاس!"};}
},
periscope:{init:()=>({height:55,look:false}),
 controls:[{k:"height",label:"📏 ارتفاع المنظار فوق الجدار",min:10,max:100,unit:"%"}],
 actions:[{label:"👀 انظر في المنظار",do(st){st.look=true;}}],
 draw(st){const topY=150-st.height*0.95;
  let s=sky()+'<rect x="300" y="150" width="150" height="150" fill="#b45309"/>';
  for(let y=172;y<300;y+=30)s+='<line x1="300" y1="'+y+'" x2="450" y2="'+y+'" stroke="#92400e" stroke-width="3"/>';
  s+=plant(545,246,105,1,false)+flower(545,132,30,"#ef4444");
  s+='<rect x="196" y="'+topY+'" width="42" height="'+(252-topY)+'" fill="#475569"/>';
  s+='<rect x="196" y="'+topY+'" width="86" height="40" fill="#475569"/>';
  s+='<line x1="204" y1="'+(topY+34)+'" x2="240" y2="'+(topY+4)+'" stroke="#bae6fd" stroke-width="7"/>';
  s+='<line x1="202" y1="246" x2="234" y2="214" stroke="#bae6fd" stroke-width="7"/>';
  s+='<text x="150" y="252" font-size="52" text-anchor="middle">🧒</text>';
  if(st.look){s+=arrow(528,128,292,topY+18,"#f59e0b",4)+arrow(220,topY+34,220,212,"#f59e0b",4)+arrow(212,230,168,236,"#f59e0b",4);}
  return {svg:W(s),msg:!st.look?"الجدار يحجب الزهرة عن الطفل. ارفع المنظار فوق الجدار ثم انظر فيه.":
   st.height<32?"المنظار ما زال أخفض من الجدار تقريبًا؛ ارفعه أكثر لترى الزهرة خلفه.":
   "🎉 رأيت الزهرة خلف الجدار! انعكس ضوؤها عن المرآة العلوية ثم السفلية المائلتين 45° حتى وصل إلى عينك."};}
},
surfaces:{init:()=>({surf:"مرآة ملساء"}),
 controls:[{k:"surf",label:"اختر السطح العاكس",type:"choice",opts:["مرآة ملساء","ورق أبيض","جدار خشن","قماش أسود"]}],
 draw(st){let s='<rect width="640" height="300" fill="#f8fafc"/>';
  s+=arrow(150,62,300,208,"#dc2626",5)+T(140,46,"شعاع ساقط",16,"#b91c1c");
  if(st.surf==="مرآة ملساء"){s+='<rect x="120" y="214" width="400" height="15" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>';
   s+=arrow(320,208,472,62,"#059669",5)+T(485,46,"انعكاس منتظم: صورة واضحة",16,"#047857");}
  else if(st.surf==="قماش أسود"){s+='<rect x="120" y="214" width="400" height="26" fill="#111827"/>';
   s+=arrow(320,208,360,168,"#94a3b8",3)+T(455,120,"يمتص معظم الضوء",17,"#334155");}
  else{const rough=st.surf==="جدار خشن";
   s+='<path d="M120,224 '+(rough?"l40,-16 40,16 40,-16 40,16 40,-16 40,16 40,-16 40,16 40,-16 40,16":"h400")+' v18 H120 z" fill="'+(rough?"#a8a29e":"#f8fafc")+'" stroke="#94a3b8" stroke-width="3"/>';
   [205,320,440,540].forEach(function(x,i){s+=arrow(320,208,x,78+(i%2)*40,"#059669",3);});
   s+=T(455,52,"انعكاس مشتت: لا صورة",16,"#047857");}
  s+=label(320,282,st.surf);
  const msgs={"مرآة ملساء":"السطح الأملس اللامع يعكس الأشعة بانتظام في اتجاه واحد فتتكون صورة واضحة.",
   "ورق أبيض":"الورق الأبيض يشتت معظم الضوء في كل الاتجاهات فيبدو أبيض، لكنه لا يكوّن صورة.",
   "جدار خشن":"السطح الخشن يشتت الضوء؛ نرى الجدار نفسه لكن لا نرى فيه صورة للأجسام.",
   "قماش أسود":"القماش الأسود يمتص معظم الضوء ولا يعكس إلا قليلًا، لذلك يبدو أسود ويسخن في الشمس."};
  return {svg:W(s),msg:msgs[st.surf]};}
},
refraction:{init:()=>({angle:40,medium:"ماء"}),
 controls:[{k:"angle",label:"اسحب الشعاع أو حرّك زاوية الدخول",min:0,max:75,unit:"°"},
  {k:"medium",label:"الوسط الشفاف الثاني",type:"choice",opts:["ماء","زجاج"]}],
 drag:{k:"angle"},
 draw(st){const a=st.angle*Math.PI/180;const n=st.medium==="ماء"?1.33:1.5;
  const b=Math.asin(Math.sin(a)/n);const cx=320,cy=150,L=165;
  const x1=cx-Math.sin(a)*L,y1=cy-Math.cos(a)*L;
  const x2=cx+Math.sin(b)*L,y2=cy+Math.cos(b)*L;
  const straightX=cx+Math.sin(a)*L,straightY=cy+Math.cos(a)*L;
  let s='<rect width="640" height="300" fill="#eff6ff"/><rect y="150" width="640" height="150" fill="'+(st.medium==="ماء"?"#7dd3fc":"#c4b5fd")+'" fill-opacity="0.6"/>';
  s+='<line x1="0" y1="150" x2="640" y2="150" stroke="#0284c7" stroke-width="4"/>';
  s+='<line x1="320" y1="30" x2="320" y2="275" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/>';
  s+='<line x1="320" y1="150" x2="'+straightX+'" y2="'+straightY+'" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6 7"/>';
  s+=arrow(x1,y1,cx-3,cy-3,"#dc2626",5)+arrow(cx+3,cy+3,x2,y2,"#059669",5);
  s+=T(85,78,"هواء",18,"#475569")+T(85,238,st.medium,18,"#075985");
  s+=T(320,292,"زاوية الدخول "+st.angle+"° ← زاوية الانكسار "+Math.round(b*180/Math.PI)+"°",17,"#0f172a");
  return {svg:W(s),msg:st.angle===0?"الشعاع العمودي يمر دون انحراف. حرّك الزاوية لترى الانكسار.":
   "انكسر الشعاع مقتربًا من العمود عند دخوله "+st.medium+" لأن سرعته تغيّرت. الخط المتقطع يبين مساره لو لم ينكسر. جرّب الزجاج: انكساره أكبر!"};}
},
pinhole:{init:()=>({align:50,on:false}),
 controls:[{k:"align",label:"حرّك الحاجز الأوسط يمينًا ويسارًا",min:0,max:100,unit:"%"}],
 drag:{k:"align"},
 actions:[{label:"🔦 شغّل المصباح",do(st){st.on=true;}}],
 draw(st){const off=(st.align-50)*1.5;const aligned=Math.abs(st.align-50)<7;
  let s='<rect width="640" height="300" fill="#111827"/>';
  s+='<circle cx="80" cy="150" r="24" fill="'+(st.on?"#fde047":"#64748b")+'"/>'+T(80,208,"مصباح",16,"#fde047");
  [205,445].forEach(function(x){s+='<rect x="'+x+'" y="42" width="16" height="84" fill="#94a3b8"/><rect x="'+x+'" y="174" width="16" height="84" fill="#94a3b8"/>';});
  s+='<rect x="325" y="'+(42+off)+'" width="16" height="84" fill="#f472b6"/><rect x="325" y="'+(174+off)+'" width="16" height="84" fill="#f472b6"/>';
  if(st.on){if(aligned){s+='<line x1="104" y1="150" x2="578" y2="150" stroke="#facc15" stroke-width="8"/><circle cx="584" cy="150" r="14" fill="#fde047"/>';}
   else s+='<line x1="104" y1="150" x2="325" y2="150" stroke="#facc15" stroke-width="8"/>';}
  s+='<rect x="578" y="66" width="16" height="168" fill="#f8fafc"/>';
  return {svg:W(s+T(320,288,aligned?"الثقوب مصطفة في خط مستقيم ✓":"الثقوب غير مصطفة ✗",17,"#ffffff")),
   msg:!st.on?"حرّك الحاجز الوردي الأوسط ثم شغّل المصباح، ولاحظ متى يصل الضوء إلى الشاشة.":
    aligned?"🎉 وصل الضوء إلى الشاشة! الثقوب مصطفة في خط مستقيم، فالضوء يسير مستقيمًا.":
    "لم يصل الضوء إلى الشاشة؛ حجب الحاجز الأوسط طريقه لأن الضوء لا ينحني حول الحواجز. حرّكه حتى تصطف الثقوب."};}
},
materials:{init:()=>({mat:"زجاج شفاف"}),
 controls:[{k:"mat",label:"اختر المادة بين المصباح والكتاب",type:"choice",opts:["زجاج شفاف","ورق شمعي","ستارة خفيفة","لوح خشب"]}],
 draw(st){const info={"زجاج شفاف":[0.18,0.95,"شفافة: يمر الضوء ونرى الكتاب بوضوح تام."],
   "ورق شمعي":[0.82,0.42,"شبه شفافة: يمر بعض الضوء مشتتًا فنرى وهجًا دون تفاصيل الكتاب."],
   "ستارة خفيفة":[0.68,0.55,"شبه شفافة: يدخل نور النهار لكن لا نرى ما خلفها بوضوح."],
   "لوح خشب":[1,0,"معتمة: تمنع الضوء تمامًا ويتكون ظل داكن خلفها."]}[st.mat];
  let s='<rect width="640" height="300" fill="#f0f9ff"/>'+sun(78,150,29);
  s+=arrow(118,150,238,150,"#f59e0b",7);
  s+='<rect x="248" y="58" width="86" height="186" rx="8" fill="'+(st.mat==="لوح خشب"?"#b45309":st.mat==="زجاج شفاف"?"#bae6fd":"#fef3c7")+'" fill-opacity="'+info[0]+'" stroke="#475569" stroke-width="4"/>';
  if(info[1]>0)s+=arrow(344,150,452,150,"#f59e0b",2+info[1]*6);
  else s+='<path d="M344,92 h150 v116 H344 z" fill="#334155" fill-opacity="0.4"/>';
  s+='<text x="545" y="172" font-size="62" text-anchor="middle" opacity="'+(0.12+info[1]*0.88)+'">📖</text>';
  s+=label(291,278,st.mat);
  return {svg:W(s),msg:info[2]};}
},
silhouette:{init:()=>({dist:45,screen:70}),
 controls:[{k:"dist",label:"📏 بعد الدمية عن المصباح",min:15,max:90,unit:" سم"},
  {k:"screen",label:"📏 بعد الشاشة عن الدمية",min:20,max:100,unit:" سم"}],
 draw(st){const dx=120+st.dist*2.1;const sx=dx+st.screen*2.2;
  const scale=clamp((st.dist+st.screen)/st.dist,1.15,3.4);
  let s='<rect width="640" height="300" fill="#1e293b"/>';
  s+='<circle cx="82" cy="150" r="26" fill="#fde047"/>'+T(82,206,"مصباح",16,"#fde047");
  s+='<path d="M108,126 L'+sx+','+(150-58*scale)+' L'+sx+','+(150+58*scale)+' L108,174 z" fill="#fef08a" fill-opacity="0.3"/>';
  s+='<text x="'+dx+'" y="182" font-size="74" text-anchor="middle">🐰</text>';
  s+='<rect x="'+sx+'" y="34" width="17" height="232" fill="#f8fafc"/>';
  s+='<ellipse cx="'+(sx+8)+'" cy="150" rx="7" ry="'+(34*scale)+'" fill="#334155"/>';
  s+=T(320,290,"حجم الصورة الظلية: "+Math.round(scale*100)+"% من حجم الدمية",17,"#ffffff");
  return {svg:W(s),msg:scale>2.3?"صورة ظلية ضخمة! الدمية قريبة من المصباح وبعيدة عن الشاشة، كما في مسرح خيال الظل.":
   scale<1.45?"صورة ظلية صغيرة قريبة من حجم الدمية؛ ابتعدت الدمية عن المصباح واقتربت من الشاشة.":
   "غيّر البعدين ولاحظ: تقريب الدمية من المصباح يكبّر ظلها، وتقريبها من الشاشة يصغّره ويجعله أحدّ."};}
},
shadowMake:{init:()=>({pos:25,size:50}),
 controls:[{k:"pos",label:"اسحب المصباح حول الكرة",min:0,max:100,unit:"%"},
  {k:"size",label:"⚽ حجم الكرة",min:20,max:90,unit:"%"}],
 drag:{k:"pos"},
 draw(st){const lx=70+st.pos*5;const r=18+st.size*0.42;
  const dir=lx<320?1:-1;const shadowLen=clamp(Math.abs(320-lx)*0.85,36,265);
  let s=sky();
  s+='<path d="M320,248 L'+(320+dir*shadowLen)+',248 L'+(320+dir*shadowLen*0.62)+','+(248-r*1.15)+' L320,'+(248-r*1.15)+' z" fill="#334155" fill-opacity="0.48"/>';
  s+='<circle cx="320" cy="'+(248-r)+'" r="'+r+'" fill="#ef4444" stroke="#991b1b" stroke-width="4"/>';
  s+=sun(lx,74,27)+arrow(lx+(dir>0?38:-38),92,320-dir*r*0.5,248-r*1.25,"#f59e0b",4);
  s+=label(320+dir*shadowLen*0.55,282,"الظل");
  return {svg:W(s),msg:"الظل دائمًا في الجهة المعاكسة للمصباح. حرّك المصباح إلى الجهة الأخرى ولاحظ انتقال الظل، وكبّر الكرة ليكبر ظلها."};}
},
shadowLength:{init:()=>({hour:9}),
 controls:[{k:"hour",label:"🕐 وقت اليوم (ساعة)",min:6,max:18,unit:""}],
 drag:{k:"hour"},
 draw(st){st.hour=Math.round(clamp(st.hour,6,18));const frac=(st.hour-6)/12;const sx=70+frac*500;const sy=225-Math.sin(frac*Math.PI)*165;
  const shadowLen=clamp(240/Math.max(0.22,Math.sin(frac*Math.PI))-95,28,285);
  const dir=st.hour<12?1:-1;
  let s=sky()+sun(sx,sy,29);
  s+='<path d="M320,250 L'+(320+dir*shadowLen)+',250 L'+(320+dir*shadowLen*0.6)+',198 L320,198 z" fill="#334155" fill-opacity="0.48"/>';
  s+=plant(320,250,118,1,false);
  s+='<line x1="320" y1="264" x2="'+(320+dir*shadowLen)+'" y2="264" stroke="#0f172a" stroke-width="3"/>';
  s+=T(320,292,"الساعة "+st.hour+":00 — طول الظل "+Math.round(shadowLen/9)+" أمتار تقريبًا",17,"#1e3a8a");
  return {svg:W(s),msg:st.hour===12?"الظهر: الشمس أعلى ما تكون والظل أقصر ما يكون تحت الشجرة.":
   st.hour<9?"صباحًا الشمس منخفضة في الشرق فالظل طويل متجه إلى الغرب.":
   st.hour>15?"عصرًا الشمس منخفضة في الغرب فالظل طويل متجه إلى الشرق.":
   "كلما ارتفعت الشمس في السماء قصر الظل، وكلما انخفضت طال. سجّل قياساتك كالعلماء!"};}
},
lightMeter:{init:()=>({dist:60,power:7}),
 controls:[{k:"dist",label:"📏 بعد المصباح عن مقياس الضوء",min:20,max:200,unit:" سم"},
  {k:"power",label:"💡 قوة المصباح",min:1,max:10,unit:" /10"}],
 drag:{k:"dist"},
 draw(st){const lux=Math.round(st.power*42000/(st.dist*st.dist)*10);
  const lx=600-st.dist*2.15;
  let s='<rect width="640" height="300" fill="#fffbeb"/>';
  s+='<circle cx="'+lx+'" cy="140" r="'+(20+st.power*2.2)+'" fill="#fde047" stroke="#f59e0b" stroke-width="5"/>';
  s+='<path d="M'+(lx-15)+','+(140+20+st.power*2.2)+' h30 l-5,24 h-20 z" fill="#94a3b8"/>';
  [102,140,178].forEach(function(y){s+='<line x1="'+(lx+38)+'" y1="'+y+'" x2="468" y2="'+y+'" stroke="#f59e0b" stroke-width="'+(2+lux/260)+'" opacity="0.75"/>';});
  s+='<rect x="478" y="88" width="122" height="126" rx="16" fill="#1e293b"/><rect x="496" y="108" width="86" height="48" rx="8" fill="#a7f3d0"/>';
  s+=T(539,142,lux,27,"#065f46")+T(539,188,"لوكس",17,"#ffffff")+T(539,240,"مقياس الضوء",15,"#334155");
  s+=T(250,52,"البعد "+st.dist+" سم",19,"#92400e");
  return {svg:W(s),msg:"قراءة مقياس الضوء "+lux+" لوكس. قرّب المصباح تتضاعف القراءة بسرعة، وأبعده تضعف؛ فالضوء يتوزع على مساحة أكبر كلما ابتعد."};}
},
prism:{init:()=>({angle:45,on:false}),
 controls:[{k:"angle",label:"🔺 زاوية المنشور",min:15,max:75,unit:"°"}],
 drag:{k:"angle"},
 actions:[{label:"☀️ مرّر شعاع الشمس",do(st){st.on=true;}}],
 draw(st){const spread=(st.angle-15)/60;
  let s='<rect width="640" height="300" fill="#111827"/>';
  s+='<polygon points="320,58 248,222 392,222" fill="#bae6fd" fill-opacity="0.5" stroke="#e0f2fe" stroke-width="4" transform="rotate('+((st.angle-45)*0.35)+' 320 150)"/>';
  if(st.on){s+=arrow(48,118,272,142,"#ffffff",8)+T(110,92,"ضوء أبيض",16,"#ffffff");
   ["#ef4444","#f97316","#facc15","#22c55e","#3b82f6","#6366f1","#a855f7"].forEach(function(c,i){
    s+='<line x1="358" y1="'+(138+i*5)+'" x2="598" y2="'+(150+(i-3)*(13+spread*24))+'" stroke="'+c+'" stroke-width="8" stroke-linecap="round"/>';});
   s+=T(520,272,"ألوان الطيف السبعة",17,"#ffffff");}
  else s+=T(320,272,"اضغط «مرّر شعاع الشمس» لترى التحلل",17,"#e2e8f0");
  return {svg:W(s),msg:!st.on?"المنشور الزجاجي جاهز. مرّر شعاع الشمس الأبيض عبره كما فعل نيوتن.":
   "تحلل الضوء الأبيض إلى ألوان الطيف السبعة لأن كل لون ينكسر بزاوية مختلفة. غيّر زاوية المنشور ولاحظ اتساع شريط الألوان!"};}
},
moonOrbit:{init:()=>({pos:50}),
 controls:[{k:"pos",label:"🌙 حرّك القمر في مداره حول الأرض",min:0,max:100,unit:"%"}],
 drag:{k:"pos"},
 draw(st){const a=st.pos/100*Math.PI*2;const mx=360+Math.cos(a)*168,my=152+Math.sin(a)*104;
  const phase=Math.cos(a); /* 1 بدر عند اليمين بعيدًا عن الشمس يسارًا */
  let s='<rect width="640" height="300" fill="#0b1026"/>';
  s+=sun(72,152,38)+[108,152,196].map(function(y){return arrow(118,y,238,y,"#facc15",3);}).join("");
  s+='<ellipse cx="360" cy="152" rx="168" ry="104" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="6 7"/>';
  s+=earthBall(360,152,46,30);
  s+='<circle cx="'+mx+'" cy="'+my+'" r="21" fill="#334155"/>';
  s+='<path d="M'+mx+','+(my-21)+' A21,21 0 0,0 '+mx+','+(my+21)+' A'+(21*Math.abs(phase))+',21 0 0,'+(phase>0?1:0)+' '+mx+','+(my-21)+' z" fill="#f8fafc"/>';
  const name=st.pos<8||st.pos>92?"بدر مكتمل 🌕":st.pos>42&&st.pos<58?"محاق (لا نرى القمر) 🌑":
   (st.pos>=20&&st.pos<=32)||(st.pos>=68&&st.pos<=82)?"تربيع (نصف مضيء) 🌓":
   phase>0?"أحدب (أكثر من النصف) 🌔":"هلال (جزء صغير) 🌙";
  s+='<rect x="512" y="34" width="104" height="104" rx="14" fill="#1e293b"/><circle cx="564" cy="86" r="38" fill="#334155"/>'
   +'<path d="M564,48 A38,38 0 0,0 564,124 A'+(38*Math.abs(phase))+',38 0 0,'+(phase>0?1:0)+' 564,48 z" fill="#f8fafc"/>'
   +T(564,160,"كما نراه من الأرض",13,"#e2e8f0");
  return {svg:W(s),msg:"طور القمر الآن: "+name+". القمر يعكس ضوء الشمس، ويتغير مقدار وجهه المضيء الذي نراه بتغير موضعه حول الأرض."};}
},
sunApparent:{init:()=>({hour:9}),
 controls:[{k:"hour",label:"🕐 وقت اليوم",min:6,max:18,unit:""}],
 drag:{k:"hour"},
 draw(st){st.hour=Math.round(clamp(st.hour,6,18));const frac=(st.hour-6)/12;const sx=70+frac*500,sy=228-Math.sin(frac*Math.PI)*168;
  const dir=st.hour<12?1:-1;const sl=clamp(210/Math.max(0.25,Math.sin(frac*Math.PI))-80,30,260);
  let s=sky()+'<path d="M70,238 A270,200 0 0,1 570,238" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="9 8"/>';
  s+=sun(sx,sy,29);
  s+='<path d="M320,250 L'+(320+dir*sl)+',250 L'+(320+dir*sl*0.6)+',204 L320,204 z" fill="#334155" fill-opacity="0.45"/>';
  s+=plant(320,250,105,1,false)+T(90,282,"الشرق",16,"#92400e")+T(550,282,"الغرب",16,"#92400e");
  s+=T(320,42,"الساعة "+st.hour+":00",20,"#92400e");
  return {svg:W(s),msg:"تبدو الشمس وكأنها تعبر السماء من الشرق إلى الغرب، لكن الحقيقة أن الأرض تدور بنا حول محورها من الغرب إلى الشرق، فتبدو الشمس متحركة عكسنا."};}
},
earthSpin:{init:()=>({hour:10}),
 controls:[{k:"hour",label:"🕐 حرّك ساعات اليوم وأدر الأرض",min:0,max:24,unit:""}],
 drag:{k:"hour"},
 actions:[{label:"🌍 أدر الأرض ٣ ساعات",do(st){st.hour=(st.hour+3)%25;}}],
 draw(st){st.hour=Math.round(clamp(st.hour,0,24));const rot=st.hour/24*360;
  const isDay=st.hour>=6&&st.hour<18;
  const dotA=(st.hour-12)/12*Math.PI; /* ظهرًا يواجه الشمس يسارًا */
  const dx=400-Math.cos(dotA)*72,dy=152+Math.sin(dotA)*34;
  let s='<rect width="640" height="300" fill="#0b1026"/>';
  s+=sun(82,152,40)+[112,152,192].map(function(y){return arrow(130,y,262,y,"#facc15",4);}).join("");
  s+='<g transform="rotate(23.5 400 152)"><line x1="400" y1="16" x2="400" y2="288" stroke="#f472b6" stroke-width="4" stroke-dasharray="9 7"/></g>';
  s+=earthBall(400,152,94,rot);
  s+='<path d="M400,58 A94,94 0 0,1 400,246 z" fill="#0b1026" fill-opacity="0.74"/>';
  s+='<circle cx="'+dx+'" cy="'+dy+'" r="10" fill="#ef4444" stroke="#ffffff" stroke-width="3"/>';
  s+=T(338,152,"نهار",18,"#ffffff")+T(468,152,"ليل",18,"#e2e8f0");
  s+=T(400,292,"الساعة "+st.hour+":00 عند النقطة الحمراء (مكانك)",17,"#ffffff");
  return {svg:W(s),msg:isDay?"☀️ مكانك (النقطة الحمراء) في الجانب المواجه للشمس: إنه النهار. واصل تدوير الأرض ليدخل مكانك في الليل.":
   "🌙 مكانك في الجانب البعيد عن الشمس: إنه الليل. الأرض تدور فسيعود مكانك إلى ضوء الشمس صباحًا."};}
},
sunriseSet:{init:()=>({hour:7}),
 controls:[{k:"hour",label:"🕐 حرّك الوقت من الفجر إلى الليل",min:5,max:20,unit:""}],
 drag:{k:"hour"},
 draw(st){st.hour=Math.round(clamp(st.hour,5,20));const frac=clamp((st.hour-6)/12,0,1);const sx=60+frac*520;
  const sy=st.hour<6?262:st.hour>18?262:238-Math.sin(frac*Math.PI)*168;
  const dusk=st.hour<8||st.hour>16;
  const skyC=st.hour<6||st.hour>18?"#1e293b":dusk?"#fdba74":"#7dd3fc";
  let s='<rect width="640" height="300" fill="'+skyC+'"/>';
  if(st.hour>=6&&st.hour<=18)s+=sun(sx,sy,30);
  else s+='<path d="M'+sx+',52 a34,34 0 1,0 20,58 a27,27 0 1,1 -20,-58" fill="#e2e8f0"/>';
  s+='<rect y="240" width="640" height="60" fill="#0369a1"/>';
  s+='<path d="M0,254 q80,-13 160,0 t160,0 t160,0 t160,0" stroke="#7dd3fc" stroke-width="5" fill="none"/>';
  const dir=st.hour<12?1:-1;const sl=st.hour>=6&&st.hour<=18?clamp(200/Math.max(0.22,Math.sin(frac*Math.PI))-70,26,240):0;
  if(sl)s+='<path d="M150,240 L'+(150+dir*sl)+',240 L'+(150+dir*sl*0.6)+',202 L150,202 z" fill="#334155" fill-opacity="0.45"/>';
  s+=plant(150,240,88,1,false)+plant(520,240,72,1,false);
  const names=st.hour<6?"قبل الشروق: فجر":st.hour<8?"شروق الشمس من الشرق 🌅":st.hour<16?"نهار والشمس عالية ☀️":st.hour<=18?"غروب الشمس في الغرب 🌇":"ليل بعد الغروب 🌙";
  s+=T(320,42,names+" — الساعة "+st.hour+":00",19,dusk||st.hour<6||st.hour>18?"#7c2d12":"#075985");
  return {svg:W(s),msg:st.hour<8?"تشرق الشمس من الأفق الشرقي وتتلون السماء بالأحمر والبرتقالي، والظلال أطول ما تكون.":
   st.hour>16&&st.hour<=18?"تغرب الشمس عند الأفق الغربي وتتلون السماء، والظلال طويلة في الاتجاه المعاكس للصباح.":
   "الشروق والغروب نتيجة دوران الأرض حول محورها، لا حركة الشمس حولنا."};}
},
earthOrbit:{init:()=>({month:6}),
 controls:[{k:"month",label:"📅 حرّك شهور السنة",min:1,max:12,unit:""}],
 drag:{k:"month"},
 draw(st){st.month=Math.round(clamp(st.month,1,12));const a=(st.month-3)/12*Math.PI*2-Math.PI/2;
  const ex=320+Math.cos(a)*238,ey=154+Math.sin(a)*96;
  const months=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const seasonN=st.month>=6&&st.month<=8?"صيف في النصف الشمالي (عندنا) ☀️":st.month>=12||st.month<=2?"شتاء في النصف الشمالي ❄️":
   st.month>=3&&st.month<=5?"ربيع في النصف الشمالي 🌸":"خريف في النصف الشمالي 🍂";
  let s='<rect width="640" height="300" fill="#0b1026"/>';
  s+='<ellipse cx="320" cy="154" rx="238" ry="96" fill="none" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/>';
  s+=sun(320,154,38)+arrow(320+(ex>320?46:-46),154,ex+(ex>320?-34:34),ey,"#facc15",3);
  s+=earthBall(ex,ey,30,st.month*30);
  s+='<line x1="'+(ex-12)+'" y1="'+(ey-40)+'" x2="'+(ex+12)+'" y2="'+(ey+40)+'" stroke="#f472b6" stroke-width="4"/>';
  s+=T(320,38,months[st.month-1]+" — "+seasonN,19,"#ffffff");
  s+=T(320,290,"محور الأرض مائل وثابت الاتجاه أثناء دورانها حول الشمس",15,"#cbd5e1");
  return {svg:W(s),msg:"في "+months[st.month-1]+": "+seasonN+"، وفي النصف الجنوبي الفصل المعاكس. سبب الفصول ميل المحور لا قرب الأرض من الشمس."};}
},
solarExplore:{init:()=>({planet:"الأرض"}),
 controls:[{k:"planet",label:"اضغط كوكبًا لاستكشافه",type:"choice",opts:["عطارد","الزهرة","الأرض","المريخ","المشتري","زحل","أورانوس","نبتون"]}],
 draw(st){const P={"عطارد":[128,9,"#a8a29e","الأقرب إلى الشمس","88 يومًا","صخري صغير، حار نهارًا وبارد ليلًا"],
   "الزهرة":[170,14,"#fbbf24","الثاني من الشمس","225 يومًا","الأحرّ بسبب غلافه الغازي الكثيف"],
   "الأرض":[216,15,"#38bdf8","الثالث من الشمس","365 يومًا","كوكبنا: ماء سائل وحياة"],
   "المريخ":[262,12,"#ef4444","الرابع من الشمس","687 يومًا","الكوكب الأحمر لغبار أكسيد الحديد"],
   "المشتري":[334,32,"#fdba74","الخامس من الشمس","12 سنة","أكبر الكواكب، عملاق غازي"],
   "زحل":[430,26,"#fde68a","السادس من الشمس","29 سنة","مشهور بحلقاته الجليدية الواسعة"],
   "أورانوس":[508,19,"#67e8f9","السابع من الشمس","84 سنة","يميل على جانبه أثناء دورانه"],
   "نبتون":[576,18,"#3b82f6","الثامن والأبعد","165 سنة","أزرق عاصف شديد البرودة"]};
  let s='<rect width="640" height="300" fill="#0b1026"/>'+sun(58,138,40);
  Object.keys(P).forEach(function(name){const p=P[name];const on=name===st.planet;
   if(on)s+='<circle cx="'+p[0]+'" cy="138" r="'+(p[1]+11)+'" fill="none" stroke="#facc15" stroke-width="4"/>';
   s+='<circle cx="'+p[0]+'" cy="138" r="'+p[1]+'" fill="'+p[2]+'"/>';
   if(name==="زحل")s+='<ellipse cx="'+p[0]+'" cy="138" rx="46" ry="11" fill="none" stroke="#fde68a" stroke-width="5"/>';
   s+=T(p[0],138+p[1]+25,name,on?16:13,on?"#fde047":"#cbd5e1");});
  const p=P[st.planet];
  s+=T(320,252,st.planet+": "+p[3]+" — سنته "+p[4],18,"#ffffff");
  return {svg:W(s),msg:st.planet+" "+p[3]+". مدة دورانه حول الشمس "+p[4]+". "+p[5]+". كلما بعد الكوكب عن الشمس طالت سنته."};}
},
telescope:{init:()=>({zoom:30,obj:"كوكبة الجبار"}),
 controls:[{k:"zoom",label:"🔭 تكبير التلسكوب",min:5,max:100,unit:"×"},
  {k:"obj",label:"الجرم الذي ترصده",type:"choice",opts:["كوكبة الجبار","مجرة درب التبانة","نجم بعيد"]}],
 drag:{k:"zoom"},
 draw(st){const n=Math.round(14+st.zoom*1.5);
  let s='<rect width="640" height="300" fill="#070b1f"/>';
  for(let i=0;i<n;i++){const x=(i*83)%624+8,y=(i*47)%238+8;
   s+='<circle cx="'+x+'" cy="'+y+'" r="'+(1+(i%3)+(st.zoom>65&&i%7===0?2:0))+'" fill="#ffffff" opacity="'+(0.4+(i%5)*0.13)+'"/>';}
  if(st.obj==="كوكبة الجبار"){
   s+='<path d="M190,215 L262,148 L340,176 L418,102 L492,132" stroke="#facc15" stroke-width="3" fill="none"/>';
   [[190,215],[262,148],[340,176],[418,102],[492,132]].forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(5+st.zoom/14)+'" fill="#fde047"/>';});}
  else if(st.obj==="مجرة درب التبانة"){
   s+='<path d="M60,238 Q320,60 600,205" stroke="#e0e7ff" stroke-width="'+(16+st.zoom*0.55)+'" fill="none" opacity="0.4" stroke-linecap="round"/>';
   s+='<ellipse cx="340" cy="148" rx="'+(38+st.zoom*0.7)+'" ry="'+(15+st.zoom*0.26)+'" fill="#fef3c7" opacity="0.85" transform="rotate(-16 340 148)"/>';}
  else{s+=sun(340,142,16+st.zoom*0.5)+T(340,238,"نجم: شمس بعيدة جدًا",16,"#fde047");}
  s+=T(320,282,"التكبير "+st.zoom+"× — نجوم ظاهرة: "+n,17,"#e2e8f0");
  return {svg:W(s),msg:"كلما زاد تكبير التلسكوب جمع ضوءًا أكثر فظهرت نجوم خافتة لم ترها عينك. ضوء النجوم البعيدة سافر سنوات ليصل إلينا، فنراها كما كانت في الماضي!"};}
},
/* ===== الصف السادس: مختبرات الدروس 1-20 ===== */
organsExplore:g6lab({title:"استكشف أعضاء الجسم",emoji:"🧍",c1:"#be123c",c2:"#f43f5e",highlight:"sel",
 nodes:["الدماغ","القلب","الرئتان","المعدة"],
 controls:[{k:"sel",label:"اضغط عضوًا لتعرف وظيفته ومكانه",type:"choice",opts:["الدماغ","القلب","الرئتان","المعدة"],init:"القلب"}],
 calc:function(st){const info={"الدماغ":"الدماغ داخل الرأس وتحميه الجمجمة، وهو مركز التحكم في الجسم كله.",
  "القلب":"القلب داخل الصدر بين الرئتين، يضخ الدم إلى جميع أجزاء الجسم.",
  "الرئتان":"الرئتان داخل الصدر وتحميهما الأضلاع، تأخذان الأكسجين من الهواء.",
  "المعدة":"المعدة في البطن، تخلط الطعام بالعصارات الهاضمة وتفككه."};
  return {v:["الدماغ","القلب","الرئتان","المعدة"].indexOf(st.sel)+1,max:4,label:"العضو المختار",unit:" من 4",msg:info[st.sel]};}}),
heartPump:g6lab({title:"اضخّ بالقلب",emoji:"❤️",c1:"#b91c1c",c2:"#ef4444",drag:"bpm",
 nodes:["الأذينان","البطينان","الشرايين","الأوردة"],
 controls:[{k:"bpm",label:"حرّك معدل دقات القلب",min:30,max:180,unit:" دقة/دقيقة",init:70}],
 calc:function(st){const b=st.bpm;const who=b<45?"قريب من نبض الفيل (حوالي 30)؛ قلب كبير يدق ببطء.":
   b<80?"قريب من قلب البالغ وقت الراحة (حوالي 70 دقة في الدقيقة).":
   b<110?"قريب من قلب طفل وقت الراحة (حوالي 90 دقة في الدقيقة).":
   b<150?"قلب يعمل بجهد بعد الجري ليضخ أكسجين أكثر للعضلات.":
   "معدل مرتفع جدًا؛ حتى قلب الفأر الصغير يصل إلى 500 دقة في الدقيقة!";
  return {v:b,max:180,label:"دقات القلب",unit:" دقة/دقيقة",msg:who+" جرّب قيمًا مختلفة وقارن."};}}),
pulseMeasure:g6lab({title:"قس نبضك",emoji:"💓",c1:"#9f1239",c2:"#fb7185",drag:"sec",
 nodes:["القلب ينقبض","موجة الدم","النبض بالمعصم","العدّ دقيقة"],
 controls:[{k:"bpm",label:"معدل النبض",min:40,max:160,unit:" دقة/دقيقة",init:90},
  {k:"sec",label:"زمن العدّ",min:10,max:60,step:5,unit:" ثانية",init:15}],
 calc:function(st){const n=Math.round(st.bpm*st.sec/60);
  return {v:n,max:160,label:"نبضات تعدّها",unit:" نبضة",msg:"في "+st.sec+" ثانية ستعدّ حوالي "+n+" نبضة. للتحويل إلى دقيقة كاملة اضرب العدد في "+(60/st.sec)+". ضع إصبعيك على معصمك وجرّب بنفسك بأمان."};}}),
breathing:g6lab({title:"تنفّس بعمق",emoji:"🫁",c1:"#0369a1",c2:"#38bdf8",drag:"rate",
 nodes:["شهيق: أكسجين","الحويصلات","الدم","زفير: ثاني أكسيد الكربون"],
 controls:[{k:"rate",label:"عدد الأنفاس في الدقيقة",min:6,max:40,unit:" نفس/دقيقة",init:16},
  {k:"deep",label:"عمق النفس",min:1,max:10,unit:" /10",init:5}],
 calc:function(st){const air=g6round(st.rate*st.deep*0.09,1);
  return {v:air,max:36,label:"هواء يدخل الرئتين",unit:" لتر/دقيقة",msg:"عند الجري تتنفس أسرع وأعمق فيدخل أكسجين أكثر إلى الدم. جرّب رفع المعدل والعمق معًا ولاحظ الفرق."};}}),
digestionJourney:g6lab({title:"رحلة لقمة الطعام",emoji:"🍽️",c1:"#b45309",c2:"#f59e0b",drag:"stage",
 nodes:["الفم","المعدة","الأمعاء الدقيقة","الأمعاء الغليظة"],
 controls:[{k:"stage",label:"حرّك اللقمة في الجهاز الهضمي",min:0,max:3,step:1,unit:"",init:0}],
 calc:function(st){st.stage=Math.round(st.stage);const m=["في الفم: الأسنان تقطّع الطعام واللعاب يبدأ تفكيك النشويات.",
   "في المعدة: العضلات تعجن الطعام والعصارة الحمضية تفككه وتقتل الجراثيم.",
   "في الأمعاء الدقيقة: تُمتَص المواد الغذائية المفككة إلى الدم عبر الخملات.",
   "في الأمعاء الغليظة: يُمتَص الماء المتبقي وتتكون الفضلات الصلبة."];
  return {v:st.stage+1,max:4,label:"المحطة",unit:" من 4",hi:st.stage,msg:m[st.stage]};}}),
kidneyFilter:g6lab({title:"نقِّ الدم بالكليتين",emoji:"🫘",c1:"#7c2d12",c2:"#ea580c",drag:"cups",
 nodes:["الدم","الكليتان","الحالبان","المثانة"],
 controls:[{k:"cups",label:"أكواب الماء التي تشربها يوميًا",min:0,max:12,unit:" أكواب",init:7}],
 calc:function(st){const urine=g6round(0.4+st.cups*0.12,1);
  const m=st.cups<4?"ماء قليل! يصبح البول مركزًا وداكنًا وتتعب الكليتان. اشرب 6 إلى 8 أكواب يوميًا.":
   st.cups<=9?"كمية مناسبة: يمر الدم بالكليتين حوالي 40 مرة يوميًا ويُفرَز حوالي لتر من البول.":
   "ماء كثير؛ سيزيد البول ويصبح فاتح اللون. الاعتدال أفضل.";
  return {v:urine,max:2,label:"البول المفرز تقريبًا",unit:" لتر/يوم",msg:m};}}),
brainControl:g6lab({title:"الدماغ يستقبل ويأمر",emoji:"🧠",c1:"#6d28d9",c2:"#a78bfa",highlight:"sel",
 nodes:["الحواس","الدماغ","الأعصاب","العضلات"],
 controls:[{k:"sel",label:"اختر حاسة أو فعلًا",type:"choice",opts:["البصر","السمع","اللمس","الحركة"],init:"البصر"}],
 calc:function(st){const info={"البصر":"العينان ترسلان إشارات عبر الأعصاب إلى الدماغ فيفسّر ما تراه.",
   "السمع":"الأذنان تلتقطان الصوت ويرسل الدماغ أوامر للالتفات نحو مصدره.",
   "اللمس":"الجلد يحس بالحرارة والألم، فيأمر الدماغ بسحب اليد فورًا عن الساخن.",
   "الحركة":"الدماغ يرسل أوامر عبر الأعصاب إلى العضلات فتنقبض وتتحرك."};
  return {v:["البصر","السمع","اللمس","الحركة"].indexOf(st.sel)+1,max:4,label:"المسار",unit:" من 4",msg:info[st.sel]};}}),
chainBuilder:g6lab({title:"ابنِ سلسلة غذائية",emoji:"🌿",c1:"#15803d",c2:"#22c55e",drag:"plants",
 nodes:["النبات","الجراد","الضفدع","الثعبان"],
 controls:[{k:"plants",label:"كمية النباتات في الموطن",min:0,max:100,unit:"%",init:70}],
 calc:function(st){const grass=Math.round(st.plants*1.4),frog=Math.round(grass*0.35),snake=Math.round(frog*0.3);
  return {v:snake,max:15,label:"الثعابين التي يعيلها الموطن",unit:" ثعبانًا تقريبًا",
   msg:"نباتات "+st.plants+"٪ تعيل حوالي "+grass+" جرادة و"+frog+" ضفدعًا و"+snake+" ثعبانًا. كلما قلّت النباتات قلّ الغذاء في كل حلقة من السلسلة."};}}),
photosynthesis:g6lab({title:"اصنع غذاء النبات",emoji:"🌱",c1:"#166534",c2:"#4ade80",drag:"light",
 nodes:["ضوء الشمس","البناء الضوئي","غذاء النبات","الأكسجين"],
 controls:[{k:"light",label:"شدة ضوء الشمس",min:0,max:10,unit:" /10",init:7},
  {k:"water",label:"كمية الماء",min:0,max:10,unit:" /10",init:6}],
 calc:function(st){const rate=Math.round(Math.min(st.light,st.water)*10);
  const m=rate===0?"لا بناء ضوئي! النبات يحتاج الضوء والماء معًا ليصنع غذاءه.":
   rate<50?"بناء ضوئي بطيء؛ العامل الأقل هو الذي يحدّ السرعة. زد الضوء أو الماء.":
   "بناء ضوئي نشط: يصنع النبات غذاءه ويطلق الأكسجين، فتبدأ السلاسل الغذائية.";
  return {v:rate,max:100,label:"معدل البناء الضوئي",unit:"٪",msg:m};}}),
predatorPrey:g6lab({title:"وازِن المفترس والفريسة",emoji:"🦉",c1:"#854d0e",c2:"#eab308",drag:"prey",
 nodes:["الفريسة","المفترس","الطاقة تنتقل","توازن الأعداد"],
 controls:[{k:"prey",label:"عدد الفرائس",min:0,max:200,step:10,unit:" فريسة",init:100},
  {k:"pred",label:"عدد المفترسات",min:0,max:40,step:2,unit:" مفترسًا",init:10}],
 calc:function(st){st.cells=Math.round(st.cells);const need=st.pred*8;const left=Math.max(0,st.prey-need);
  const m=st.pred===0?"بلا مفترسات تتكاثر الفرائس وتأكل النباتات كلها فيختل الموطن.":
   left===0?"المفترسات أكثر من غذائها؛ ستجوع أعداد منها وتهاجر أو تموت.":
   "توازن تقريبي: تبقى حوالي "+left+" فريسة تتكاثر، والمفترسات تجد غذاءها.";
  return {v:left,max:200,label:"فرائس تبقى بعد موسم",unit:" فريسة",msg:m};}}),
habitatChains:g6lab({title:"سلاسل في مواطن مختلفة",emoji:"🦁",c1:"#0f766e",c2:"#2dd4bf",highlight:"sel",
 nodes:["الغابة","الصحراء","البحر","القطب"],
 controls:[{k:"sel",label:"اختر موطنًا طبيعيًا",type:"choice",opts:["الغابة","الصحراء","البحر","القطب"],init:"البحر"}],
 calc:function(st){const info={"الغابة":"أوراق الأشجار ← اليرقات ← الطيور ← الصقور.",
   "الصحراء":"نباتات شوكية ← الجراد ← السحالي ← الثعابين.",
   "البحر":"العوالق النباتية ← الأسماك الصغيرة ← الأسماك الكبيرة ← أسماك القرش.",
   "القطب":"الطحالب تحت الجليد ← القشريات الصغيرة ← الأسماك ← الفقمات ← الدببة القطبية."};
  return {v:["الغابة","الصحراء","البحر","القطب"].indexOf(st.sel)+1,max:4,label:"الموطن",unit:" من 4",msg:"سلسلة "+st.sel+": "+info[st.sel]};}}),
forestCut:g6lab({title:"ماذا لو قُطعت الغابة؟",emoji:"🪓",c1:"#365314",c2:"#84cc16",drag:"cut",
 nodes:["قطع الأشجار","فقدان المواطن","ثاني أكسيد الكربون","الاحتباس الحراري"],
 controls:[{k:"cut",label:"نسبة الغابة المقطوعة",min:0,max:100,unit:"%",init:20}],
 calc:function(st){const co2=Math.round(20+st.cut*1.6);
  const m=st.cut<25?"غابة شبه سليمة: تمتص ثاني أكسيد الكربون وتطلق الأكسجين وتأوي كائنات كثيرة.":
   st.cut<70?"قطع متزايد: تفقد الكائنات مواطنها ويزيد ثاني أكسيد الكربون في الهواء.":
   "إزالة شبه كاملة! تُقطع الغابات المطيرة بمعدل ملعب كرة قدم كل ثانية، ونمو بديلها قد يستغرق حوالي 100 عام.";
  return {v:co2,max:180,label:"ثاني أكسيد الكربون النسبي",unit:" وحدة",msg:m};}}),
pollutionMeter:g6lab({title:"قس تلوث الهواء",emoji:"🏭",c1:"#475569",c2:"#94a3b8",drag:"cars",
 nodes:["المصانع","السيارات","هواء ملوث","أمراض التنفس"],
 controls:[{k:"cars",label:"عدد السيارات في المدينة (بالألوف)",min:0,max:100,unit:" ألفًا",init:40},
  {k:"fact",label:"عدد المصانع بلا مرشحات",min:0,max:20,unit:" مصنعًا",init:5}],
 calc:function(st){const aqi=Math.round(st.cars*1.2+st.fact*9);
  const m=aqi<60?"هواء نظيف نسبيًا؛ التنفس آمن في الخارج.":
   aqi<140?"هواء ملوث: قد يهيّج العيون والرئتين، خاصة لمرضى الربو.":
   "تلوث خطير! مرشحات المصانع والنقل العام وزراعة الأشجار تخفّضه.";
  return {v:aqi,max:300,label:"مؤشر تلوث الهواء",unit:"",msg:m};}}),
acidRainLab:g6lab({title:"اصنع مطرًا حمضيًا",emoji:"🌧️",c1:"#0369a1",c2:"#0ea5e9",drag:"gas",
 nodes:["غازات المصانع","السحب","مطر حمضي","تلف المباني والنبات"],
 controls:[{k:"gas",label:"غازات الكبريت والنيتروجين المنبعثة",min:0,max:100,unit:"%",init:30}],
 calc:function(st){const ph=g6round(7-st.gas*0.035,1);
  const m=ph>6?"مطر شبه طبيعي؛ حمضيته خفيفة لا تؤذي كثيرًا.":
   ph>4.5?"مطر حمضي: يتلف أوراق النبات ويؤذي الكائنات المائية.":
   "حمضية شديدة: تذيب الحجر الجيري في المباني والتماثيل وتقتل الأسماك في البحيرات.";
  return {v:ph,max:7,label:"درجة حمضية المطر pH",unit:"",msg:m+" خفّض الانبعاثات بمرشحات المصانع ووقود أنظف."};}}),
recycleSort:g6lab({title:"افرز للنفايات",emoji:"♻️",c1:"#15803d",c2:"#16a34a",highlight:"sel",
 nodes:["الفرز","التنظيف","إعادة التصنيع","منتج جديد"],
 controls:[{k:"sel",label:"اختر مادة لفرزها",type:"choice",opts:["قارورة بلاستيك","علبة ألومنيوم","صحيفة قديمة","قشر موز"],init:"علبة ألومنيوم"}],
 calc:function(st){const info={"قارورة بلاستيك":"حاوية البلاستيك: تُغسل وتُصهر لتُصنع منها منتجات جديدة بدل رميها.",
   "علبة ألومنيوم":"حاوية المعادن: إعادة تدوير الألومنيوم توفر طاقة كبيرة مقارنة باستخراجه.",
   "صحيفة قديمة":"حاوية الورق: يُعاد تصنيعها ورقًا جديدًا فيقل قطع الأشجار.",
   "قشر موز":"نفايات عضوية: تتحلل طبيعيًا وتصبح سمادًا للتربة."};
  return {v:["قارورة بلاستيك","علبة ألومنيوم","صحيفة قديمة","قشر موز"].indexOf(st.sel)+1,max:4,label:"المادة",unit:" من 4",msg:info[st.sel]};}}),
ecoChoices:g6lab({title:"اختيارات صديقة للبيئة",emoji:"🌍",c1:"#047857",c2:"#10b981",
 nodes:["تقليل النفايات","إعادة الاستخدام","التدوير","بيئة نظيفة"],
 controls:[{k:"bag",label:"كيس قماشي للتسوق",type:"toggle",on:"🛍️ أستخدم كيسًا قماشيًا",off:"🛍️ أكياس بلاستيك كل مرة",init:true},
  {k:"tap",label:"إغلاق الصنبور عند التنظيف",type:"toggle",on:"🚰 أغلق الصنبور",off:"🚰 أترك الماء يجري",init:false},
  {k:"sort",label:"فرز النفايات",type:"toggle",on:"♻️ أفرز للتدوير",off:"🗑️ كل شيء في سلة واحدة",init:false},
  {k:"walk",label:"المشي للمسافات القصيرة",type:"toggle",on:"🚶 أمشي أو أركب الدراجة",off:"🚗 السيارة لكل مشوار",init:false}],
 calc:function(st){const n=[st.bag,st.tap,st.sort,st.walk].filter(Boolean).length;
  return {v:n*25,max:100,label:"نقاطك البيئية",unit:" نقطة",msg:n===4?"🏆 بطل بيئة! اختياراتك الأربعة تحمي الماء والهواء والتربة.":
   "أحسنت في "+n+" من 4 اختيارات. فعّل البقية لترى نقاطك ترتفع."};}}),
reversibleTest:g6lab({title:"هل التغير قابل للعكس؟",emoji:"🧊",c1:"#0284c7",c2:"#06b6d4",highlight:"sel",
 nodes:["انصهار الثلج","ذوبان الملح","طهو البيض","احتراق الخشب"],
 controls:[{k:"sel",label:"اختر تغيرًا",type:"choice",opts:["انصهار الثلج","ذوبان الملح في الماء","طهو البيض","احتراق الخشب"],init:"انصهار الثلج"}],
 calc:function(st){const info={"انصهار الثلج":"قابل للعكس: جمّد الماء فيعود ثلجًا كما كان.",
   "ذوبان الملح في الماء":"قابل للعكس: بخّر الماء فيتبقى الملح من جديد.",
   "طهو البيض":"غير قابل للعكس: لا يمكن إعادة البيضة المطهوة نية.",
   "احتراق الخشب":"غير قابل للعكس: يتحول الخشب إلى رماد وغازات ولا يعود."};
  const rev=st.sel.indexOf("انصهار")===0||st.sel.indexOf("ذوبان")===0;
  return {v:rev?100:10,max:100,label:"قابلية العكس",unit:"٪",msg:info[st.sel]};}}),
separateMix:g6lab({title:"افصل الخليط",emoji:"🥜",c1:"#92400e",c2:"#d97706",highlight:"sel",
 nodes:["الخلط","الغربال","المغناطيس","الالتقاط باليد"],
 controls:[{k:"sel",label:"اختر خليطًا لفصله",type:"choice",opts:["رمل وحصى","برادة حديد ورمل","حبوب وفول سوداني","سكر وملح"],init:"رمل وحصى"}],
 calc:function(st){const info={"رمل وحصى":"الغربال: يمر الرمل الناعم من الثقوب ويبقى الحصى الكبير.",
   "برادة حديد ورمل":"المغناطيس: يجذب برادة الحديد ولا يجذب الرمل.",
   "حبوب وفول سوداني":"الالتقاط باليد أو الغربال واسع الثقوب لاختلاف الحجم والشكل.",
   "سكر وملح":"صعب الفصل لأنهما متشابهان في الحجم والذوبان؛ ليست كل الخلائط سهلة الفصل!"};
  return {v:["رمل وحصى","برادة حديد ورمل","حبوب وفول سوداني","سكر وملح"].indexOf(st.sel)+1,max:4,label:"الخليط",unit:" من 4",msg:info[st.sel]};}}),
dissolveTest:g6lab({title:"يذوب أم لا يذوب؟",emoji:"☕",c1:"#0e7490",c2:"#22d3ee",highlight:"sel",
 nodes:["السكر يذوب","الملح يذوب","الرمل لا يذوب","الزيت لا يذوب"],
 controls:[{k:"sel",label:"اختر مادة وأضفها إلى الماء",type:"choice",opts:["السكر","الملح","الرمل","الزيت"],init:"السكر"},
  {k:"stir",label:"التحريك",type:"toggle",on:"🥄 أحرّك جيدًا",off:"🥄 بلا تحريك",init:true}],
 calc:function(st){const sol=st.sel==="السكر"||st.sel==="الملح";
  const m=sol?(st.stir?"ذاب "+st.sel+" واختفى في الماء مكوّنًا محلولًا صافيًا؛ فهو قابل للذوبان.":
    "يذوب "+st.sel+" ببطء دون تحريك؛ التحريك يسرّع الذوبان.")
   :(st.sel==="الرمل"?"الرمل لا يذوب مهما حرّكت؛ يترسب في القاع فهو غير قابل للذوبان.":
     "الزيت لا يذوب في الماء؛ يطفو فوقه في طبقة منفصلة.");
  return {v:sol?(st.stir?100:60):5,max:100,label:"نسبة الذوبان",unit:"٪",msg:m};}}),
filterLab:g6lab({title:"رشّح الخليط",emoji:"🫖",c1:"#155e75",c2:"#0891b2",drag:"grain",
 nodes:["الخليط","ورق الترشيح","المتبقي","الراشح"],
 controls:[{k:"grain",label:"حجم حبيبات المادة غير الذائبة",min:1,max:10,unit:" /10",init:6},
  {k:"paper",label:"ورق الترشيح",type:"toggle",on:"📄 ورق ترشيح موجود",off:"📄 بلا ورق ترشيح",init:true}],
 calc:function(st){const clear=st.paper?Math.min(100,55+st.grain*5):15;
  const m=!st.paper?"بلا ورق ترشيح يمر الخليط كله عكرًا كما هو.":
   st.grain<4?"حبيبات دقيقة جدًا قد تسد الورق وتبطئ الترشيح، لكن الراشح صافٍ.":
   "راشح صافٍ في الكأس، والمادة غير الذائبة بقيت على ورق الترشيح (المتبقي).";
  return {v:clear,max:100,label:"صفاء الراشح",unit:"٪",msg:m};}}),
/* ===== الصف السادس: مختبرات الدروس 21-40 ===== */
solutionMake:g6lab({title:"اصنع محلولًا",emoji:"🧪",c1:"#1d4ed8",c2:"#60a5fa",drag:"spoons",
 nodes:["المذاب","المذيب","التحريك","محلول صافٍ"],
 controls:[{k:"spoons",label:"ملاعق الملح المذاب",min:0,max:12,unit:" ملعقة",init:3},
  {k:"water",label:"كمية الماء",min:50,max:500,step:50,unit:" ملليلتر",init:200}],
 calc:function(st){const conc=g6round(st.spoons*5/(st.water/100),1);
  const sat=st.spoons>st.water/40;
  return {v:Math.min(100,conc*4),max:100,label:"تركيز المحلول النسبي",unit:"٪",
   msg:sat?"محلول مشبع! لا يذوب مزيد من الملح ويبقى فائض في القاع مهما حرّكت.":
   st.spoons===0?"ماء فقط بلا مذاب؛ أضف ملاعق الملح لتصنع محلولًا.":
   "محلول صافٍ تركيزه "+conc+" غرام تقريبًا في كل 100 ملليلتر. زد الماء فيخف التركيز."};}}),
dissolveSpeed:g6lab({title:"أذِب بسرعة",emoji:"🥄",c1:"#b91c1c",c2:"#f97316",drag:"temp",
 nodes:["ماء ساخن","التحريك","حبيبات صغيرة","ذوبان أسرع"],
 controls:[{k:"temp",label:"درجة حرارة الماء",min:5,max:90,step:5,unit:"°س",init:25},
  {k:"stir",label:"سرعة التحريك",min:0,max:10,unit:" /10",init:3}],
 calc:function(st){const time=Math.max(4,Math.round(120/(1+st.temp/18+st.stir*0.55)));
  return {v:time,max:120,label:"زمن ذوبان ملعقة سكر",unit:" ثانية",
   msg:"الماء الأسخن والتحريك الأسرع يجعلان الذوبان أسرع. احذر الماء الساخن جدًا في التجارب الحقيقية واطلب إشراف معلمك."};}}),
grainDissolve:g6lab({title:"حبيبات كبيرة أم مسحوق؟",emoji:"🧂",c1:"#7c3aed",c2:"#c084fc",drag:"size",
 nodes:["مسحوق ناعم","حبيبات كبيرة","مساحة السطح","سرعة الذوبان"],
 controls:[{k:"size",label:"حجم حبيبات السكر",min:1,max:10,unit:" /10",init:8},
  {k:"temp",label:"درجة حرارة الماء",min:5,max:80,step:5,unit:"°س",init:30}],
 calc:function(st){const time=Math.max(3,Math.round(st.size*14/(1+st.temp/25)));
  return {v:time,max:140,label:"زمن الذوبان",unit:" ثانية",
   msg:st.size<=3?"مسحوق ناعم: مساحة سطحه الملامسة للماء كبيرة فيذوب بسرعة.":
   "حبيبات كبيرة: مساحة سطحها أقل فيذوب ببطء. اطحنها لتصبح مسحوقًا ولاحظ الفرق، مع تثبيت حرارة الماء لاستقصاء عادل."};}}),
massWeightLab:g6lab({title:"كتلة أم وزن؟",emoji:"⚖️",c1:"#334155",c2:"#64748b",drag:"mass",
 nodes:["الكتلة بالكيلوجرام","الجاذبية","الوزن بالنيوتن","الميزان الزنبركي"],
 controls:[{k:"mass",label:"كتلة الجسم",min:0,max:20,unit:" كيلوجرام",init:5},
  {k:"where",label:"أين تقيس؟",type:"choice",opts:["الأرض","القمر"],init:"الأرض"}],
 calc:function(st){const g=st.where==="الأرض"?10:1.7;const w=g6round(st.mass*g,1);
  return {v:w,max:200,label:"الوزن",unit:" نيوتن",
   msg:"الكتلة ثابتة "+st.mass+" كيلوجرام في كل مكان، لكن الوزن قوة الجاذبية: على الأرض كل 1 كيلوجرام وزنه حوالي 10 نيوتن، وعلى القمر أقل بكثير لضعف جاذبيته."};}}),
forceArrows:g6lab({title:"ادفع وتغلّب على الاحتكاك",emoji:"🧲",c1:"#9a3412",c2:"#fb923c",drag:"push",
 nodes:["دفع","دفع مقابل","شد","شد مقابل"],
 controls:[{k:"push",label:"قوة دفعك للصندوق",min:0,max:100,step:5,unit:" نيوتن",init:40},
  {k:"fric",label:"قوة الاحتكاك المعاكسة",min:0,max:100,step:5,unit:" نيوتن",init:30}],
 calc:function(st){const net=st.push-st.fric;
  return {v:Math.abs(net),max:100,label:"المحصلة",unit:" نيوتن",
   msg:net>0?"دفعك أكبر من الاحتكاك بمقدار "+net+" نيوتن فيتحرك الصندوق ويتسارع.":
   net<0?"الاحتكاك أكبر من دفعك؛ الصندوق لا يتحرك. ادفع بقوة أكبر.":
   "قوتان متوازنتان؛ المحصلة صفر فيبقى الصندوق ساكنًا."};}}),
tugOfWar:g6lab({title:"شد الحبل",emoji:"🪢",c1:"#854d0e",c2:"#facc15",drag:"right",
 nodes:["قوة يمينًا","قوة يسارًا","المحصلة","الحركة أو السكون"],
 controls:[{k:"right",label:"قوة الفريق الأيمن",min:50,max:150,step:5,unit:" نيوتن",init:105},
  {k:"left",label:"قوة الفريق الأيسر",min:50,max:150,step:5,unit:" نيوتن",init:95}],
 calc:function(st){const net=st.right-st.left;
  return {v:Math.abs(net),max:100,label:"قوة المحصلة",unit:" نيوتن",
   msg:net===0?"قوى متوازنة: الحبل لا يتحرك.":
   "قوى غير متوازنة: يتحرك الحبل نحو "+(net>0?"اليمين":"اليسار")+" بقوة محصلة "+Math.abs(net)+" نيوتن، مثل مثال الكتاب 105 مقابل 95."};}}),
forceEffectsLab:g6lab({title:"ماذا تفعل القوة؟",emoji:"🎾",c1:"#be185d",c2:"#f472b6",highlight:"sel",
 nodes:["بدء الحركة","إيقافها","تغيير الاتجاه","تغيير الشكل"],
 controls:[{k:"sel",label:"اختر تأثيرًا للقوة",type:"choice",opts:["بدء الحركة","إيقاف الحركة","تغيير الاتجاه","تغيير الشكل"],init:"تغيير الشكل"},
  {k:"force",label:"مقدار القوة",min:0,max:100,step:5,unit:" نيوتن",init:50}],
 calc:function(st){const info={"بدء الحركة":"ركلة تحرّك الكرة الساكنة؛ القوة بدأت حركتها.",
   "إيقاف الحركة":"يد الحارس توقف الكرة المتحركة؛ القوة أوقفتها.",
   "تغيير الاتجاه":"المضرب يرد الكرة في اتجاه جديد؛ القوة غيّرت اتجاهها.",
   "تغيير الشكل":"الضغط على عجينة أو إسفنجة يغير شكلها؛ وكلما زادت القوة زاد التشوه."};
  return {v:st.force,max:100,label:"مقدار التأثير",unit:"٪",msg:info[st.sel]};}}),
workLab:g6lab({title:"الشغل = قوة × مسافة",emoji:"🏋️",c1:"#b45309",c2:"#fbbf24",drag:"dist",
 nodes:["القوة","المسافة","الشغل","انتقال الطاقة"],
 controls:[{k:"force",label:"القوة المبذولة",min:0,max:100,step:5,unit:" نيوتن",init:50},
  {k:"dist",label:"المسافة التي تحركها الجسم",min:0,max:20,unit:" مترًا",init:4}],
 calc:function(st){const work=st.force*st.dist;
  return {v:work,max:2000,label:"الشغل المبذول",unit:" وحدة شغل",
   msg:st.dist===0?"دفعت بقوة لكن الجسم لم يتحرك؛ لا شغل ولا انتقال طاقة رغم تعبك!":
   "شغل = "+st.force+" × "+st.dist+" = "+work+". انتقلت الطاقة من عضلاتك إلى الجسم المتحرك."};}}),
frictionLab:g6lab({title:"اسحب على أسطح مختلفة",emoji:"🧤",c1:"#713f12",c2:"#ca8a04",highlight:"sel",
 nodes:["سطح خشن","سطح أملس","قوة معاكسة","حرارة وتآكل"],
 controls:[{k:"sel",label:"اختر سطح السحب",type:"choice",opts:["سجادة خشنة","بلاط أملس","جليد زلق"],init:"بلاط أملس"},
  {k:"mass",label:"كتلة الصندوق",min:1,max:20,unit:" كيلوجرام",init:5}],
 calc:function(st){const k={"سجادة خشنة":6,"بلاط أملس":3,"جليد زلق":0.6}[st.sel];
  const f=g6round(st.mass*k,1);
  return {v:f,max:120,label:"قوة الاحتكاك",unit:" نيوتن",
   msg:"على "+st.sel+" تحتاج قوة أكبر من "+f+" نيوتن تقريبًا لتحريك الصندوق. الاحتكاك يعاكس الحركة وينتج حرارة ويسبب التآكل، لكنه يساعدنا على المشي والإمساك."};}}),
frictionFair:g6lab({title:"استقصاء عادل للاحتكاك",emoji:"📦",c1:"#3f6212",c2:"#a3e635",drag:"rough",
 nodes:["تغيير عامل واحد","ثبات البقية","قياس القوة","تسجيل النتائج"],
 controls:[{k:"rough",label:"خشونة السطح",min:1,max:10,unit:" /10",init:5},
  {k:"mass",label:"كتلة الصندوق (ثبّتها للمقارنة العادلة)",min:1,max:20,unit:" كيلوجرام",init:5}],
 calc:function(st){const pull=g6round(st.mass*st.rough*1.2,1);
  return {v:pull,max:240,label:"قوة السحب بالميزان الزنبركي",unit:" نيوتن",
   msg:"لاستقصاء عادل غيّر خشونة السطح فقط وثبّت الكتلة والميزان وطريقة السحب، ثم قارن القراءات وسجّلها في جدول."};}}),
parachute:g6lab({title:"أنزل المظلة",emoji:"🪂",c1:"#0369a1",c2:"#7dd3fc",drag:"area",
 nodes:["الوزن لأسفل","مقاومة الهواء لأعلى","مساحة كبيرة","هبوط بطيء"],
 controls:[{k:"area",label:"مساحة سطح المظلة",min:1,max:10,unit:" /10",init:6},
  {k:"mass",label:"كتلة الجسم الهابط",min:10,max:100,step:10,unit:" كيلوجرام",init:50}],
 calc:function(st){const speed=g6round(Math.max(1,st.mass/(st.area*1.6)),1);
  const time=g6round(100/speed,1);
  return {v:time,max:100,label:"زمن الهبوط من 100 متر",unit:" ثانية",
   msg:"سرعة الهبوط حوالي "+speed+" متر/ثانية. المظلة الأكبر مساحة تجمع هواء أكثر فتزيد مقاومة الهواء ويبطؤ الهبوط؛ لهذا مظلات الهبوط كبيرة وخفيفة."};}}),
conductorTest:g6lab({title:"اختبر توصيل المواد",emoji:"🔌",c1:"#b45309",c2:"#f59e0b",highlight:"sel",
 nodes:["النحاس موصل","الحديد موصل","البلاستيك عازل","الخشب عازل"],
 controls:[{k:"sel",label:"ضع مادة في الدائرة",type:"choice",opts:["النحاس","الحديد","البلاستيك","الخشب"],init:"النحاس"}],
 calc:function(st){const cond=st.sel==="النحاس"||st.sel==="الحديد";
  return {v:cond?100:0,max:100,label:"إضاءة المصباح",unit:"٪",
   msg:cond?"💡 أضاء المصباح! "+st.sel+" مادة موصلة تسمح بمرور التيار.":
   "المصباح منطفئ؛ "+st.sel+" مادة عازلة لا تسمح بمرور التيار، ولهذا يغطي الأسلاك."};}}),
saltWater:g6lab({title:"ماء مقطر أم مالح؟",emoji:"💧",c1:"#075985",c2:"#38bdf8",drag:"salt",
 nodes:["ماء مقطر","إضافة الملح","يصبح موصلًا","يضيء المصباح"],
 controls:[{k:"salt",label:"ملاعق الملح المذابة في الماء",min:0,max:6,unit:" ملعقة",init:0}],
 calc:function(st){const bright=Math.min(100,st.salt*28);
  return {v:bright,max:100,label:"إضاءة المصباح",unit:"٪",
   msg:st.salt===0?"ماء مقطر نقي بلا أملاح مذابة؛ لا يوصل الكهرباء والمصباح منطفئ.":
   "💡 أضاء المصباح! الأملاح المذابة جعلت الماء موصلًا. لهذا يخطر استخدام مجفف الشعر قرب الماء."};}}),
metalMeter:g6lab({title:"قارن توصيل المعادن",emoji:"🪙",c1:"#57534e",c2:"#a8a29e",highlight:"sel",
 nodes:["النحاس","الألومنيوم","الحديد","قياس الأمبير"],
 controls:[{k:"sel",label:"اختر معدنًا أو سبيكة",type:"choice",opts:["النحاس","الألومنيوم","الحديد","الفولاذ المقاوم للصدأ"],init:"النحاس"}],
 calc:function(st){const cur={"النحاس":0.9,"الألومنيوم":0.65,"الحديد":0.4,"الفولاذ المقاوم للصدأ":0.25}[st.sel];
  return {v:cur,max:1,label:"قراءة الأميتر",unit:" أمبير",
   msg:"كل المعادن موصلة بدرجات متفاوتة؛ قراءة "+st.sel+" حوالي "+cur+" أمبير في هذه الدائرة. النحاس أفضلها توصيلًا ومناسب الثمن للأسلاك، والذهب ممتاز لكنه غالٍ."};}}),
plugParts:g6lab({title:"افحص القابس بأمان",emoji:"🔋",c1:"#991b1b",c2:"#dc2626",highlight:"sel",
 nodes:["مسامير معدنية","غطاء بلاستيكي","سلك مغطى","استخدام آمن"],
 controls:[{k:"sel",label:"اضغط جزءًا من القابس والسلك",type:"choice",opts:["المسامير المعدنية","الغطاء البلاستيكي","السلك المغطى","سلك تالف مكشوف"],init:"الغطاء البلاستيكي"}],
 calc:function(st){const info={"المسامير المعدنية":"موصلة: تمرر الكهرباء من المقبس الجداري إلى الجهاز؛ لا تلمسها وهي موصولة.",
   "الغطاء البلاستيكي":"عازل: الجزء الذي تمسكه بيدك بأمان لسحب القابس.",
   "السلك المغطى":"النحاس داخله موصل والبلاستيك حوله عازل يحميك؛ لا تضعه تحت سجادة.",
   "سلك تالف مكشوف":"⚠️ خطر! قد يسبب صدمة كهربائية أو حريقًا؛ لا تستخدمه وأخبر شخصًا بالغًا."};
  const safe=st.sel!=="سلك تالف مكشوف";
  return {v:safe?100:5,max:100,label:"الأمان",unit:"٪",msg:info[st.sel]};}}),
symbolMatch:g6lab({title:"تعرّف رموز الدائرة",emoji:"💡",c1:"#854d0e",c2:"#fde047",highlight:"sel",
 nodes:["خلية","مصباح","مفتاح","محرك"],
 controls:[{k:"sel",label:"اختر مكوّنًا لترى رمزه",type:"choice",opts:["خلية","مصباح","مفتاح مغلق","محرك"],init:"مصباح"},
  {k:"closed",label:"المفتاح في الدائرة",type:"toggle",on:"🔒 مفتاح مغلق: الدائرة كاملة",off:"🔓 مفتاح مفتوح: الدائرة مقطوعة",init:true}],
 calc:function(st){const info={"خلية":"رمز الخلية خط قصير وخط طويل، وجهدها 1.5 فولت؛ خليتان معًا بطارية 3 فولت.",
   "مصباح":"رمز المصباح دائرة بداخلها علامة ضرب.",
   "مفتاح مغلق":"رمز المفتاح المغلق خط يصل النقطتين فيكمل المسار؛ والمفتوح خط مائل لا يصلهما.",
   "محرك":"رمز المحرك حرف M داخل دائرة."};
  return {v:st.closed?100:0,max:100,label:"إضاءة المصباح",unit:"٪",
   msg:info[st.sel]+(st.closed?" الدائرة كاملة على التوالي فيسري التيار ويضيء المصباح.":" المفتاح مفتوح فلا مسار كامل ولا يضيء المصباح.")};}}),
cellsLamps:g6lab({title:"غيّر الخلايا والمصابيح",emoji:"🔆",c1:"#b45309",c2:"#facc15",drag:"cells",
 nodes:["خلايا أكثر","سطوع أكبر","مصابيح أكثر","سطوع أقل"],
 controls:[{k:"cells",label:"عدد الخلايا",min:1,max:4,unit:" خلايا",init:2},
  {k:"lamps",label:"عدد المصابيح على التوالي",min:1,max:4,unit:" مصابيح",init:2}],
 calc:function(st){st.cells=Math.round(st.cells);st.lamps=Math.round(st.lamps);const bright=Math.min(100,Math.round(st.cells/st.lamps*50));
  return {v:bright,max:100,label:"سطوع كل مصباح",unit:"٪",
   msg:"بطارية "+(st.cells*1.5)+" فولت مع "+st.lamps+" مصباح على التوالي. إضافة خلية تزيد السطوع، وإضافة مصباح على التوالي تقلله لتقاسم الطاقة."};}}),
componentVoltage:g6lab({title:"شغّل المكونات بجهدها",emoji:"🔔",c1:"#6d28d9",c2:"#a855f7",highlight:"sel",
 nodes:["مصباح 1.5 فولت","طنان 3 فولت","جرس 6 فولت","محرك 24 فولت"],
 controls:[{k:"sel",label:"اختر مكوّنًا",type:"choice",opts:["مصباح","طنان","جرس","محرك"],init:"طنان"},
  {k:"cells",label:"عدد خلايا 1.5 فولت",min:1,max:16,unit:" خلية",init:2}],
 calc:function(st){st.cells=Math.round(st.cells);const need={"مصباح":1.5,"طنان":3,"جرس":6,"محرك":24}[st.sel];
  const have=g6round(st.cells*1.5,1);const pct=Math.min(100,Math.round(have/need*100));
  return {v:pct,max:100,label:"كفاءة التشغيل",unit:"٪",
   msg:"بطاريتك "+have+" فولت و"+st.sel+" يحتاج "+need+" فولت. "+
    (have<need?"الجهد غير كافٍ؛ أضف خلايا حتى يعمل بكفاءة.":"يعمل بكفاءة! لكل مكوّن جهده المناسب.")};}}),
wireLab:g6lab({title:"غيّر طول السلك وسمكه",emoji:"🧵",c1:"#9a3412",c2:"#fdba74",drag:"len",
 nodes:["سلك طويل رفيع","مقاومة كبيرة","سلك قصير سميك","تيار أكبر"],
 controls:[{k:"len",label:"طول سلك المقاومة",min:10,max:100,step:10,unit:" سنتيمتر",init:50},
  {k:"thick",label:"سمك السلك",min:1,max:10,unit:" /10",init:5}],
 calc:function(st){const cur=g6round(Math.min(2,st.thick*4/st.len),2);
  return {v:cur,max:2,label:"قراءة المقياس المتعدد",unit:" أمبير",
   msg:"السلك الأطول أو الأرفع مقاومته أكبر فيقل التيار؛ والأقصر أو الأسمك مقاومته أقل فيزيد التيار. لهذا كابلات التمديد الطويلة تصنع سميكة."};}}),
voltaPile:g6lab({title:"ابنِ عمود فولتا",emoji:"🏺",c1:"#713f12",c2:"#eab308",drag:"pairs",
 nodes:["أرجل الضفدع","ملاحظة جلفاني","عمود فولتا","بطارية بغداد"],
 controls:[{k:"pairs",label:"عدد أزواج أقراص النحاس والخارصين",min:0,max:10,unit:" أزواج",init:3}],
 calc:function(st){st.pairs=Math.round(st.pairs);const volt=g6round(st.pairs*0.8,1);
  return {v:volt,max:8,label:"جهد العمود تقريبًا",unit:" فولت",
   msg:st.pairs===0?"بلا أقراص لا كهرباء؛ رتّب أقراص النحاس والخارصين وبينها ورق مقوى مشبع بالماء المالح.":
   "كلما زاد عدد الأقراص ازدادت الطاقة الكهربائية، كما اكتشف فولتا عام 1800. وحدة الفولت سميت على اسمه."};}})
};


"use strict";
/* مختبرات الصف السابع التفاعلية — منصة مدرسة الخوير للعلوم
   الدمج: يُلصق هذا الملف داخل app.js بعد تعريف LABS وDATA وقبل أول render،
   أو يُحمّل بعده في النطاق نفسه. يعتمد على دوال الرسم W,T,sky,sun,cloud,
   drops,beaker,arrow,label,clamp وesc الموجودة في app.js، ويسجل مختبر كل
   درس يحمل lp في LABS بمفتاح L.lab، ويضيف ألوان الوحدات 7-11. */
Object.assign(UNIT_COLORS,{7:["#059669","#65a30d"],8:["#b45309","#dc2626"],
 9:["#2563eb","#7c3aed"],10:["#0d9488","#0891b2"],11:["#db2777","#ea580c"]});

function g7Scene(emoji,title,extra){
  return '<rect width="640" height="300" fill="#f0f9ff"/>'
    +'<rect x="0" y="238" width="640" height="62" fill="#bbf7d0"/>'
    +sun(72,58,26)+cloud(520,52,0.85)
    +'<text x="320" y="185" font-size="96" text-anchor="middle">'+emoji+'</text>'
    +(title?T(320,44,title,21,"#075985"):"")+(extra||"");
}
function g7Bar(x,y,w,frac,color,labelText){
  frac=clamp(frac,0,1);
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="26" rx="13" fill="#e2e8f0"/>'
    +'<rect x="'+x+'" y="'+y+'" width="'+Math.max(14,w*frac)+'" height="26" rx="13" fill="'+color+'"/>'
    +(labelText?T(x+w/2,y+19,labelText,15,"#0f172a"):"");
}
function g7Zone(v,opt){return v<opt[0]?"low":(v>opt[1]?"high":"mid");}

function makeG7Lab(L){
  const lp=L.lp, type=lp.type;
  if(type==="choice"){
    return {init:()=>({sel:lp.items[0][0]}),
      controls:[{k:"sel",label:"اضغط عنصرًا لاستكشافه",type:"choice",
                 opts:lp.items.map(i=>i[0])}],
      actions:[{label:"⏩ العنصر التالي",do(st){
        const i=lp.items.findIndex(x=>x[0]===st.sel);
        st.sel=lp.items[(i+1)%lp.items.length][0];}}],
      draw(st){
        const it=lp.items.find(x=>x[0]===st.sel)||lp.items[0];
        const idx=lp.items.indexOf(it);
        const dots=lp.items.map((x,i)=>'<circle cx="'+(320+(i-(lp.items.length-1)/2)*34)
          +'" cy="272" r="'+(i===idx?10:7)+'" fill="'+(i===idx?"#0284c7":"#cbd5e1")+'"/>').join("");
        return {svg:W(g7Scene(lp.emoji,L.title)+label(320,228,it[0])+dots),msg:it[1]};
      }};
  }
  if(type==="gauge"){
    const mid=(lp.min+lp.max)/2;
    return {init:()=>({v:Math.round(mid)}),
      controls:[{k:"v",label:lp.label,min:lp.min,max:lp.max,unit:lp.unit||""}],
      drag:{k:"v"},
      actions:[{label:"⬆️ زد القيمة",do(st){st.v=clamp(st.v+(lp.max-lp.min)/10,lp.min,lp.max);}},
               {label:"⬇️ أنقص القيمة",do(st){st.v=clamp(st.v-(lp.max-lp.min)/10,lp.min,lp.max);}}],
      draw(st){
        const frac=(st.v-lp.min)/(lp.max-lp.min), zone=g7Zone(st.v,lp.opt);
        const color=zone==="mid"?"#22c55e":(zone==="low"?"#38bdf8":"#f97316");
        const size=56+frac*70;
        const svg=W('<rect width="640" height="300" fill="#fffbeb"/>'
          +'<rect x="0" y="238" width="640" height="62" fill="#fde68a"/>'
          +T(320,44,L.title,21,"#92400e")
          +'<text x="320" y="'+(150+size/3)+'" font-size="'+size+'" text-anchor="middle">'+lp.emoji+'</text>'
          +g7Bar(120,252,400,frac,color,lp.label+": "+Math.round(st.v)+(lp.unit||"")));
        return {svg:svg,msg:lp[zone]};
      }};
  }
  if(type==="steps"){
    return {init:()=>({s:0}),
      controls:[{k:"s",label:lp.label+" — اسحب للتنقل بين المراحل",
                 min:0,max:lp.stages.length-1,unit:""}],
      drag:{k:"s"},
      actions:[{label:"⏩ المرحلة التالية",do(st){st.s=Math.min(lp.stages.length-1,Math.round(st.s)+1);}},
               {label:"↺ من البداية",do(st){st.s=0;}}],
      draw(st){
        st.s=clamp(Math.round(st.s),0,lp.stages.length-1);
        const stage=lp.stages[st.s];
        let nodes="";
        lp.stages.forEach((x,i)=>{
          const x1=90+i*(460/Math.max(1,lp.stages.length-1));
          if(i>0)nodes+=arrow(x1-460/Math.max(1,lp.stages.length-1)+34,238,x1-34,238,"#0284c7",4);
          nodes+='<circle cx="'+x1+'" cy="238" r="'+(i===st.s?30:23)+'" fill="'
            +(i<=st.s?"#22c55e":"#e2e8f0")+'" stroke="#0369a1" stroke-width="3"/>'
            +T(x1,246,String(i+1),19,i<=st.s?"#ffffff":"#475569");
        });
        return {svg:W(g7Scene(lp.emoji,stage[0])+nodes),
                msg:"المرحلة "+(st.s+1)+" من "+lp.stages.length+": "+stage[1]};
      }};
  }
  if(type==="classify"){
    const def={init:()=>({i:0,score:0,answered:0,msg:"اختر التصنيف الصحيح ثم اضغط زر التصنيف."}),
      controls:[],
      actions:lp.cats.map((cat,ci)=>({label:"🏷️ "+cat,do(st){
        if(st.answered>=lp.items.length)return;
        const it=lp.items[st.i];
        if(it[1]===ci){st.score+=10;st.msg="🎉 صحيح! "+it[2];}
        else st.msg="💡 ليس تمامًا. "+it[2];
        st.answered++;st.i=(st.i+1)%lp.items.length;
        if(st.answered>=lp.items.length)
          st.msg+=" انتهت الجولة، نتيجتك "+st.score+" من "+(lp.items.length*10)+". اضغط «العب من جديد».";
      }})).concat([{label:"↺ العب من جديد",do(st){st.i=0;st.score=0;st.answered=0;
        st.msg="جولة جديدة: اختر التصنيف الصحيح لكل عنصر.";}}]),
      draw(st){
        const it=lp.items[st.i];
        return {svg:W(g7Scene(lp.emoji,L.title)+label(320,228,it[0])
          +T(320,282,"النقاط: "+st.score+" — أجبت عن "+st.answered+" من "+lp.items.length,17,"#075985")),
          msg:st.msg};
      }};
    return def;
  }
  if(type==="cond"){
    const init={done:false}; lp.toggles.forEach((t,i)=>init["t"+i]=true);
    return {init:()=>Object.assign({},init),
      controls:lp.toggles.map((t,i)=>({k:"t"+i,label:t[0],type:"toggle",on:t[1],off:t[2]})),
      actions:[{label:"▶️ "+lp.action,do(st){st.done=true;}},
               {label:"↺ إعادة",do(st){st.done=false;}}],
      draw(st){
        const missing=lp.toggles.filter((t,i)=>!st["t"+i]).map(t=>t[0]);
        const ok=missing.length===0;
        const icons=lp.toggles.map((t,i)=>'<text x="'+(200+i*120)+'" y="96" font-size="40" '
          +'text-anchor="middle" opacity="'+(st["t"+i]?1:0.25)+'">'+t[1].split(" ")[0]+'</text>').join("");
        const msg=!st.done?"فعّل الشروط أو أوقفها بالأزرار، ثم اضغط «"+lp.action+"» ولاحظ النتيجة. غيّر شرطًا واحدًا كل مرة كالعلماء!":
          ok?lp.ok:lp.fail+" الشرط الناقص: "+missing.join(" و")+".";
        return {svg:W(g7Scene(lp.emoji,L.title)+icons
          +(st.done?label(320,228,ok?"نجح ✓":"لم ينجح ✗"):"")),msg:msg};
      }};
  }
  if(type==="particles"){
    return {init:()=>({v:20}),
      controls:[{k:"v",label:lp.label,min:lp.min,max:lp.max,unit:lp.unit||""}],
      drag:{k:"v"},
      actions:[{label:"🔥 سخّن",do(st){st.v=clamp(st.v+25,lp.min,lp.max);}},
               {label:"❄️ برّد",do(st){st.v=clamp(st.v-25,lp.min,lp.max);}}],
      draw(st){
        const zone=st.v<=0?0:(st.v>=100?2:1);
        const spread=[26,58,105][zone], r=[15,13,10][zone];
        let dots="";
        for(let i=0;i<28;i++){
          const gx=320+((i%7)-3)*spread*0.62+((i*37)%23-11)*(zone+1);
          const gy=150+(Math.floor(i/7)-1.5)*spread*0.52+((i*29)%19-9)*(zone+1);
          dots+='<circle cx="'+clamp(gx,70,570)+'" cy="'+clamp(gy,70,232)+'" r="'+r
            +'" fill="'+["#38bdf8","#22c55e","#f97316"][zone]+'" fill-opacity="0.85"/>';
          if(zone===2)dots+='<line x1="'+clamp(gx,70,570)+'" y1="'+clamp(gy,70,232)
            +'" x2="'+clamp(gx+((i%5)-2)*16,60,580)+'" y2="'+clamp(gy+((i%3)-1)*16,60,240)
            +'" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/>';
        }
        const frac=(st.v-lp.min)/(lp.max-lp.min);
        return {svg:W('<rect width="640" height="300" fill="#eff6ff"/>'
          +'<rect x="55" y="58" width="530" height="196" rx="18" fill="#ffffff" stroke="#0369a1" stroke-width="4"/>'
          +dots+T(320,40,lp.states[zone][0]+" — "+Math.round(st.v)+(lp.unit||""),20,"#075985")
          +g7Bar(120,264,400,frac,["#38bdf8","#22c55e","#f97316"][zone],"")),
          msg:lp.states[zone][1]};
      }};
  }
  if(type==="two"){
    return {init:()=>({a:Math.round((lp.a.min+lp.a.max)/2),b:Math.round((lp.b.min+lp.b.max)/2)}),
      controls:[{k:"a",label:lp.a.label,min:lp.a.min,max:lp.a.max,unit:lp.a.unit||""},
                {k:"b",label:lp.b.label,min:lp.b.min,max:lp.b.max,unit:lp.b.unit||""}],
      drag:{k:"a"},
      actions:[{label:"⬆️ زد العاملين",do(st){
          st.a=clamp(st.a+(lp.a.max-lp.a.min)/5,lp.a.min,lp.a.max);
          st.b=clamp(st.b+(lp.b.max-lp.b.min)/5,lp.b.min,lp.b.max);}},
               {label:"↺ إعادة الضبط",do(st){
          st.a=Math.round((lp.a.min+lp.a.max)/2);st.b=Math.round((lp.b.min+lp.b.max)/2);}}],
      draw(st){
        const fa=(st.a-lp.a.min)/(lp.a.max-lp.a.min);
        const fb=(st.b-lp.b.min)/(lp.b.max-lp.b.min);
        const score=Math.sqrt(Math.max(0,fa*fb));
        const zone=score<0.34?"low":(score>0.72?"high":"mid");
        const size=52+score*76;
        return {svg:W(g7Scene(lp.emoji,L.title)
          +'<text x="320" y="150" font-size="'+size+'" text-anchor="middle" opacity="0.001">.</text>'
          +g7Bar(120,252,400,score,zone==="high"?"#f97316":(zone==="mid"?"#22c55e":"#38bdf8"),
                 lp.result+": "+Math.round(score*100)+"%")),
          msg:lp[zone]+" ("+lp.a.label+" "+Math.round(st.a)+(lp.a.unit||"")+"، "
              +lp.b.label+" "+Math.round(st.b)+(lp.b.unit||")")+")"};
      }};
  }
  if(type==="layers"){
    return {init:()=>({v:0}),
      controls:[{k:"v",label:lp.label+" — اسحب للنزول في الطبقات",
                 min:lp.min,max:lp.max,unit:lp.unit||""}],
      drag:{k:"v"},
      actions:[{label:"⬇️ انزل أعمق",do(st){st.v=clamp(st.v+(lp.max-lp.min)/4,lp.min,lp.max);}},
               {label:"⬆️ اصعد للسطح",do(st){st.v=0;}}],
      draw(st){
        const frac=(st.v-lp.min)/(lp.max-lp.min);
        const idx=Math.min(lp.layers.length-1,Math.floor(frac*lp.layers.length));
        const colors=["#86efac","#fde68a","#d97706","#78716c","#44403c"];
        let bands="";
        lp.layers.forEach((lay,i)=>{
          const y=64+i*(196/lp.layers.length), h=196/lp.layers.length;
          bands+='<rect x="90" y="'+y+'" width="460" height="'+h+'" fill="'+colors[i%colors.length]
            +'" stroke="#ffffff" stroke-width="2"/>'
            +(i===idx?'<rect x="90" y="'+y+'" width="460" height="'+h
              +'" fill="none" stroke="#dc2626" stroke-width="5"/>':"")
            +T(320,y+h/2+6,lay[0],17,"#1c1917");
        });
        return {svg:W('<rect width="640" height="300" fill="#fefce8"/>'
          +T(320,40,L.title+" "+lp.emoji,21,"#854d0e")+bands
          +T(320,288,lp.label+": "+Math.round(st.v)+(lp.unit||""),16,"#854d0e")),
          msg:lp.layers[idx][1]};
      }};
  }
  if(type==="orbit"){
    return {init:()=>({v:lp.min}),
      controls:[{k:"v",label:lp.label,min:lp.min,max:lp.max,unit:lp.unit||""}],
      drag:{k:"v"},
      actions:[{label:"⏩ قدّم الزمن",do(st){st.v=clamp(st.v+(lp.max-lp.min)/6,lp.min,lp.max);}},
               {label:"↺ من البداية",do(st){st.v=lp.min;}}],
      draw(st){
        const frac=(st.v-lp.min)/(lp.max-lp.min);
        const ang=frac*Math.PI*2-Math.PI/2;
        const ex=320+Math.cos(ang)*185, ey=155+Math.sin(ang)*88;
        const zone=frac<0.34?"low":(frac>0.72?"high":"mid");
        return {svg:W('<rect width="640" height="300" fill="#0f172a"/>'
          +Array.from({length:40},(_,i)=>'<circle cx="'+((i*97)%630+5)+'" cy="'+((i*53)%280+10)
            +'" r="'+(1+(i%3))+'" fill="#ffffff" opacity="0.8"/>').join("")
          +'<ellipse cx="320" cy="155" rx="185" ry="88" fill="none" stroke="#475569" stroke-width="3" stroke-dasharray="8 7"/>'
          +sun(320,155,34)
          +'<circle cx="'+ex+'" cy="'+ey+'" r="24" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>'
          +'<path d="M'+(ex-14)+','+(ey-6)+' q14,-12 28,0 q-6,12 -16,10 q-12,-2 -12,-10" fill="#22c55e"/>'
          +T(320,36,L.title,20,"#e0f2fe")
          +T(320,288,lp.label+": "+Math.round(st.v)+(lp.unit||""),16,"#bae6fd")),
          msg:lp[zone]};
      }};
  }
  if(type==="force"){
    return {init:()=>({a:50,b:50}),
      controls:[{k:"a",label:lp.a.label,min:lp.a.min,max:lp.a.max,unit:lp.a.unit||""},
                {k:"b",label:lp.b.label,min:lp.b.min,max:lp.b.max,unit:lp.b.unit||""}],
      drag:{k:"a"},
      actions:[{label:"⚖️ وازِن القوتين",do(st){st.b=st.a;}},
               {label:"↺ إعادة",do(st){st.a=50;st.b=50;}}],
      draw(st){
        const diff=st.a-st.b, shift=clamp(diff*1.7,-150,150);
        const zone=Math.abs(diff)<5?"low":(Math.abs(diff)>45?"high":"mid");
        const cx=320+shift;
        return {svg:W(sky()+T(320,44,L.title,21,"#075985")
          +'<line x1="60" y1="168" x2="580" y2="168" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>'
          +'<text x="'+cx+'" y="150" font-size="64" text-anchor="middle">'+lp.emoji+'</text>'
          +arrow(190,120,190+st.a*1.1,120,"#059669",6)
          +arrow(450,120,450-st.b*1.1,120,"#dc2626",6)
          +T(190,100,lp.a.label+" "+Math.round(st.a),15,"#065f46")
          +T(450,100,lp.b.label+" "+Math.round(st.b),15,"#991b1b")
          +label(320,272,"المحصلة "+Math.abs(Math.round(diff))+" نيوتن"
                 +(Math.abs(diff)<5?"":(diff>0?" لليمين":" لليسار")))),
          msg:lp[zone]};
      }};
  }
  return {init:()=>({v:50}),
    controls:[{k:"v",label:"حرّك المنزلق",min:0,max:100,unit:"%"}],
    drag:{k:"v"},
    draw(st){return {svg:W(g7Scene(lp.emoji||"🔬",L.title)),msg:L.lab_hint};}};
}
DATA.forEach(function(L){if(L.lp&&L.lab)LABS[L.lab]=makeG7Lab(L);});


/* معاملات مختبرات الصف الثامن (مولّدة من content1.py وcontent2.py) */
const G8_PARAMS = {"g8_01": {"x": "شدة الضوء", "unit": "%", "y": "فقاعات الأكسجين في الدقيقة", "k": 0.55, "cap": 42, "note": "كلما زادت شدة الضوء زاد معدل التمثيل الضوئي حتى يثبت عند حدّ أقصى لأن عاملًا آخر يصبح هو المحدِّد.", "lab_type": "rate", "title": "التمثيل الضوئي", "icon": "🌿", "unit_title": "النباتات"}, "g8_02": {"items": [["النصل العريض المسطح", "سطح واسع يلتقط أكبر قدر من ضوء الشمس."], ["الكلوروفيل", "الصبغة الخضراء التي تمتص طاقة الضوء."], ["الثغور", "فتحات صغيرة تسمح بدخول ثاني أكسيد الكربون وخروج الأكسجين وبخار الماء."], ["العروق (الحزم الوعائية)", "تنقل الماء والأملاح إلى الورقة والغذاء المصنوع منها إلى بقية النبات."], ["الطبقة الشمعية", "تقلل فقدان الماء من سطح الورقة."]], "lab_type": "parts", "title": "أوراق النبات", "icon": "🍃", "unit_title": "النباتات"}, "g8_03": {"x": "تركيز ثاني أكسيد الكربون", "unit": "%", "y": "معدل التمثيل الضوئي (وحدة نسبية)", "k": 0.8, "cap": 60, "note": "يزداد المعدل بزيادة العامل المحدِّد حتى يثبت، وعندها يحدّه عامل آخر كشدة الضوء أو درجة الحرارة.", "lab_type": "rate", "title": "المزيد حول التمثيل الضوئي", "icon": "☀️", "unit_title": "النباتات"}, "g8_04": {"toggles": [["light", "☀️ ضوء متوفر", "🌑 ظلام"], ["co2", "🫧 ثاني أكسيد الكربون متوفر", "🚫 بلا ثاني أكسيد الكربون"]], "note": "الورقة التي قامت بالتمثيل الضوئي تخزّن النشا فيزرقّ لونها مع اليود، أما المحرومة من الضوء أو ثاني أكسيد الكربون فلا تصنع نشا.", "lab_type": "growth", "title": "استقصاء التمثيل الضوئي", "icon": "🔬", "unit_title": "النباتات"}, "g8_05": {"items": [["الشعيرات الجذرية", "امتدادات دقيقة تزيد مساحة سطح الامتصاص زيادة كبيرة."], ["قمة الجذر", "منطقة النمو التي تدفع الجذر داخل التربة."], ["القلنسوة", "غطاء يحمي قمة الجذر أثناء اختراق التربة."], ["الأوعية الخشبية", "تنقل الماء والأملاح المعدنية إلى الساق والأوراق."], ["الجذر الرئيس والفروع", "يثبّتان النبات في التربة ويصلان إلى الماء في الأعماق."]], "lab_type": "parts", "title": "الجذور", "icon": "🌱", "unit_title": "النباتات"}, "g8_06": {"x": "حرارة الجو", "unit": "°س", "y": "سرعة صعود الماء (سم في الساعة)", "k": 0.45, "cap": 20, "note": "يتبخر الماء من الأوراق (النتح) فيسحب عمود الماء إلى أعلى عبر الأوعية الخشبية، ويزداد النتح مع الحرارة والرياح والضوء.", "xmax": 50, "lab_type": "rate", "title": "نقل الماء والأملاح المعدنية", "icon": "💧", "unit_title": "النباتات"}, "g8_07": {"items": [["النيتروجين", "صنع البروتينات والنمو", "نقصه: اصفرار الأوراق وضعف النمو"], ["المغنيسيوم", "صنع الكلوروفيل", "نقصه: اصفرار بين عروق الورقة"], ["الفوسفور", "نمو الجذور والأزهار", "نقصه: ضعف الجذور وتأخر الإزهار"], ["البوتاسيوم", "صحة الأزهار والثمار ومقاومة الأمراض", "نقصه: احتراق حواف الأوراق وضعف الثمار"]], "lab_type": "classify", "title": "الأملاح المعدنية للنباتات", "icon": "🧂", "unit_title": "النباتات"}, "g8_08": {"items": [["الصبار", "أوراق إبرية وساق لحمية تخزّن الماء وطبقة شمعية سميكة", 8], ["نبات مائي (زنبق الماء)", "أوراق عريضة طافية وثغور على السطح العلوي", 90], ["شجرة الغاف", "جذور عميقة جدًا وأوراق صغيرة تقلل النتح", 25]], "lab_type": "compare", "title": "النباتات والماء", "icon": "🏜️", "unit_title": "النباتات"}, "g8_09": {"x": "درجة الحرارة", "unit": "°س", "y": "سرعة حركة الجسيمات", "note": "المادة مكوّنة من جسيمات صغيرة جدًا في حركة دائمة؛ بالتسخين تزداد حركتها وتباعدها، وبالتحريد تقترب وتبطأ.", "lab_type": "particles", "title": "الذرّات", "icon": "⚛️", "unit_title": "العناصر والمركّبات"}, "g8_10": {"items": [["الحديد Fe", "عنصر", "ذرات حديد فقط"], ["الأكسجين O₂", "عنصر", "ذرات أكسجين فقط، ولو اجتمعت في جزيئات"], ["الماء H₂O", "مركّب", "ذرات هيدروجين وأكسجين مرتبطة كيميائيًا"], ["الهواء", "مخلوط", "غازات مختلفة غير مرتبطة كيميائيًا"]], "lab_type": "classify", "title": "الذرّات والعناصر", "icon": "🧩", "unit_title": "العناصر والمركّبات"}, "g8_11": {"items": [["المجموعة الأولى", "فلزات قلوية", "لينة شديدة التفاعل مع الماء كالصوديوم والبوتاسيوم"], ["المجموعة السابعة", "هالوجينات", "لا فلزات نشطة كالكلور والفلور"], ["المجموعة الثامنة (الصفرية)", "غازات نبيلة", "خاملة لا تتفاعل تقريبًا كالهيليوم والنيون"], ["الوسط", "فلزات انتقالية", "صلبة لامعة كالحديد والنحاس والذهب"]], "lab_type": "classify", "title": "الجدول الدوريّ", "icon": "🗂️", "unit_title": "العناصر والمركّبات"}, "g8_12": {"items": [["البروتون", "في النواة، شحنته موجبة، وعدده يحدد العنصر (العدد الذري)."], ["النيوترون", "في النواة، بلا شحنة، وكتلته قريبة من البروتون."], ["الإلكترون", "يدور حول النواة في مدارات، شحنته سالبة وكتلته صغيرة جدًا."], ["النواة", "مركز الذرة الصغير الكثيف الذي يحمل معظم كتلتها."]], "lab_type": "parts", "title": "المزيد حول تركيب الذرة", "icon": "🔎", "unit_title": "العناصر والمركّبات"}, "g8_13": {"x": "النزول في المجموعة (1=ليثيوم، 2=صوديوم، 3=بوتاسيوم)", "unit": "", "y": "شدة التفاعل مع الماء", "k": 30, "cap": 95, "note": "تزداد فعالية الفلزات القلوية كلما نزلنا في المجموعة، وهي لينة تُقطع بالسكين وتُحفظ تحت الزيت لبعدها عن الهواء والماء.", "xmin": 1, "xmax": 3, "lab_type": "rate", "title": "خواص المجموعة الأولى", "icon": "💥", "unit_title": "العناصر والمركّبات"}, "g8_14": {"items": [["الهالوجينات (7)", "لافلزات ملونة سامة، تقل فعاليتها نزولًا في المجموعة", 70], ["الغازات النبيلة (8)", "خاملة تمامًا تقريبًا، تُستخدم في الإضاءة والبالونات", 5], ["الفلزات الانتقالية", "صلبة قوية ملونة مركّباتها، عوامل حفازة جيدة", 40]], "lab_type": "compare", "title": "خواص بعض المجموعات الأخرى", "icon": "🧪", "unit_title": "العناصر والمركّبات"}, "g8_15": {"a": "كتلة الحديد", "b": "كتلة الكبريت", "unit": "غ", "result": "كتلة كبريتيد الحديد الناتج", "note": "المركّب مادة جديدة بخواص مختلفة عن عناصره، ولا يمكن فصل عناصره إلا بتفاعل كيميائي، ونسبته ثابتة دائمًا.", "lab_type": "mix", "title": "المركّبات الكيميائية", "icon": "🔗", "unit_title": "العناصر والمركّبات"}, "g8_16": {"items": [["H₂O", "الماء", "ذرتا هيدروجين وذرة أكسجين"], ["CO₂", "ثاني أكسيد الكربون", "ذرة كربون وذرتا أكسجين"], ["CH₄", "الميثان", "ذرة كربون وأربع ذرات هيدروجين"], ["CaCO₃", "كربونات الكالسيوم", "كالسيوم وكربون وثلاث ذرات أكسجين"]], "lab_type": "classify", "title": "الصيغ الكيميائية", "icon": "✍️", "unit_title": "العناصر والمركّبات"}, "g8_17": {"items": [["ماء مالح", "مخلوط: يفصل بالتبخير والتكثيف ويحتفظ الملح بخواصه", 30], ["رمل وحديد", "مخلوط: يفصل بالمغناطيس", 20], ["أكسيد المغنيسيوم", "مركّب: لا يفصل إلا كيميائيًا وخواصه جديدة", 85]], "lab_type": "compare", "title": "المركّبات والمخاليط", "icon": "🥗", "unit_title": "العناصر والمركّبات"}, "g8_18": {"items": [["المخلوط", "رمل وملح ذائب في الماء في كأس واحدة."], ["الترشيح", "يمر الماء المالح من ورقة الترشيح ويبقى الرمل عليها."], ["التبخير", "نسخّن الماء المالح فيتبخر الماء ويبقى الملح."], ["التكثيف", "إذا أردنا الماء نفسه نكثّف البخار فنحصل على ماء نقي (التقطير)."]], "lab_type": "stages", "title": "المزيد حول المخاليط", "icon": "🧂", "unit_title": "العناصر والمركّبات"}, "g8_19": {"mode": "straight", "note": "ينتقل الضوء في خطوط مستقيمة، فلا يصل إلى الشاشة إلا إذا اصطفت الثقوب على استقامة واحدة.", "lab_type": "ray", "title": "كيف ينتقل الضوء؟", "icon": "🔦", "unit_title": "الضوء"}, "g8_20": {"mode": "shadow", "note": "كلما اقترب الجسم من مصدر الضوء كبر ظله، وكلما اقترب من الشاشة صار الظل أصغر وأوضح حدودًا.", "lab_type": "ray", "title": "كيف تتكوّن الظلال؟", "icon": "🌑", "unit_title": "الضوء"}, "g8_21": {"mode": "reflect", "note": "قانون الانعكاس: زاوية السقوط تساوي زاوية الانعكاس، مقاستين من العمود المقام على السطح.", "lab_type": "ray", "title": "كيف تتكوّن الانعكاسات؟", "icon": "🪞", "unit_title": "الضوء"}, "g8_22": {"mode": "refract", "note": "ينكسر الضوء عند انتقاله بين وسطين شفافين مختلفي الكثافة لتغير سرعته، فيقترب من العمود عند دخوله الماء.", "lab_type": "ray", "title": "كيف ينكسر الضوء؟", "icon": "🥤", "unit_title": "الضوء"}, "g8_23": {"mode": "spectrum", "note": "الضوء الأبيض خليط ألوان الطيف، والمنشور يكسر كل لون بزاوية مختلفة فيفرّقها، والأحمر أقلها انكسارًا والبنفسجي أكثرها.", "lab_type": "ray", "title": "طيف الضوء الأبيض", "icon": "🌈", "unit_title": "الضوء"}, "g8_24": {"items": [["مرشح أحمر", "يمرر الضوء الأحمر فقط ويمتص بقية الألوان", 15], ["مرشح أخضر", "يمرر الأخضر فقط، فيبدو الجسم الأحمر تحته أسود", 15], ["بلا مرشح", "تمر ألوان الطيف كلها فيبدو الضوء أبيض", 100]], "lab_type": "compare", "title": "الضوء الملوّن", "icon": "🎨", "unit_title": "الضوء"}, "g8_25": {"items": [["الكربوهيدرات", "مصدر الطاقة الرئيس", "الخبز والأرز والتمر"], ["البروتينات", "بناء الجسم ونموه وإصلاحه", "اللحم والبيض والعدس"], ["الدهون", "طاقة مخزنة وعزل وحماية", "الزيوت والسمن والمكسرات"], ["الفيتامينات والأملاح", "وقاية وتنظيم عمليات الجسم", "الفواكه والخضروات والحليب"]], "lab_type": "classify", "title": "المجموعات الغذائية", "icon": "🍽️", "unit_title": "الغذاء والهضم"}, "g8_26": {"items": [["كربوهيدرات وخضروات وفواكه", "النسبة الأكبر في الطبق: طاقة وألياف وفيتامينات", 45], ["بروتينات", "نسبة معتدلة لبناء الجسم ونموه", 25], ["دهون وسكريات", "النسبة الأصغر: طاقة مركزة تؤخذ باعتدال", 10], ["ماء", "أساسي كل يوم لعمل الجسم كله", 20]], "lab_type": "compare", "title": "النظام الغذائيّ المتوازن", "icon": "🥗", "unit_title": "الغذاء والهضم"}, "g8_27": {"items": [["الفم", "المضغ واللعاب يبدآن تكسير النشا والطعام قطعًا صغيرة."], ["المعدة", "حمض وإنزيمات وخلط يحوّل الطعام إلى سائل ويبدأ هضم البروتين."], ["الأمعاء الدقيقة", "يكتمل الهضم بالإنزيمات ويُمتص الغذاء المهضوم إلى الدم عبر الخملات."], ["الأمعاء الغليظة", "يُمتص الماء والأملاح ويتكون البراز من الفضلات."]], "lab_type": "stages", "title": "الهضم والامتصاص", "icon": "🧬", "unit_title": "الغذاء والهضم"}, "g8_28": {"items": [["الفم والأسنان", "تقطيع الطعام وطحنه وخلطه باللعاب."], ["المريء", "أنبوب عضلي يدفع الطعام إلى المعدة بحركة دودية."], ["المعدة", "كيس عضلي يخلط الطعام بالحمض والإنزيمات."], ["الكبد والبنكرياس", "يفرزان العصارة الصفراوية والإنزيمات إلى الأمعاء الدقيقة."], ["الأمعاء الدقيقة والغليظة", "الهضم النهائي والامتصاص ثم امتصاص الماء وتكوين الفضلات."]], "lab_type": "parts", "title": "الجهاز الهضميّ للإنسان", "icon": "🫃", "unit_title": "الغذاء والهضم"}, "g8_29": {"items": [["القواطع", "حادة مسطحة", "تقطع الطعام وعضّه"], ["الأنياب", "مدببة قوية", "تمزق الطعام كاللحم"], ["الضواحك والأضراس", "عريضة مسطحة", "تطحن الطعام وتسحقه"], ["مينا الأسنان", "أقسى مادة في الجسم", "تغطي السن وتحميه من التآكل"]], "lab_type": "classify", "title": "الأسنان", "icon": "🦷", "unit_title": "الغذاء والهضم"}, "g8_30": {"items": [["انصهار الثلج", "تغيّر فيزيائي", "المادة نفسها ماء، تغيرت حالته فقط"], ["احتراق الورق", "تغيّر كيميائي", "نتج رماد وغازات جديدة لا تعود ورقًا"], ["ذوبان الملح في الماء", "تغيّر فيزيائي", "يعود الملح بالتبخير كما كان"], ["صدأ الحديد", "تغيّر كيميائي", "نتجت مادة جديدة بنية هشة"]], "lab_type": "classify", "title": "التغيّرات الفيزيائية والكيميائية", "icon": "🔄", "unit_title": "تغيّرات المادة"}, "g8_31": {"toggles": [["fuel", "🕯️ وقود متوفر", "🚫 بلا وقود"], ["o2", "🌬️ أكسجين متوفر", "🚫 بلا أكسجين"], ["heat", "🔥 حرارة كافية", "🧊 بارد"]], "note": "الاحتراق يحتاج وقودًا وأكسجينًا وحرارة (مثلث الحريق)، وإزالة أي ضلع يطفئ النار.", "lab_type": "growth", "title": "الاحتراق", "icon": "🔥", "unit_title": "تغيّرات المادة"}, "g8_32": {"x": "كتلة الوقود المحترق", "unit": "غ", "y": "ثاني أكسيد الكربون الناتج (غ)", "k": 2.2, "cap": 220, "note": "كلما احترق وقود أكثر نتج ثاني أكسيد كربون أكثر، وهو غاز دفيئة يرفع حرارة الأرض عند زيادته في الجو.", "xmax": 100, "lab_type": "rate", "title": "المزيد حول الاحتراق", "icon": "⛽", "unit_title": "تغيّرات المادة"}, "g8_33": {"a": "كمية الحمض", "b": "كمية الفلز", "unit": "وحدة", "result": "فقاعات الهيدروجين المنطلقة", "note": "تتفاعل الأحماض مع الفلزات النشطة منتجة ملحًا وغاز الهيدروجين، ومع الكربونات منتجة ملحًا وماء وثاني أكسيد الكربون.", "lab_type": "mix", "title": "التفاعلات مع الأحماض", "icon": "🧫", "unit_title": "تغيّرات المادة"}, "g8_34": {"items": [["المتفاعلات", "جزيئات الميثان والأكسجين قبل التفاعل."], ["انكسار الروابط", "تنفصل الذرات عن بعضها بفعل الحرارة."], ["إعادة الترتيب", "ترتبط الذرات نفسها بترتيب جديد."], ["النواتج", "ثاني أكسيد الكربون وبخار الماء، وعدد الذرات كما كان تمامًا."]], "lab_type": "stages", "title": "إعادة ترتيب الذرّات", "icon": "♻️", "unit_title": "تغيّرات المادة"}, "g8_35": {"note": "قانون حفظ الكتلة: كتلة المتفاعلات تساوي كتلة النواتج، لأن الذرات نفسها موجودة قبل التفاعل وبعده.", "lab_type": "balance", "title": "المزيد حول حفظ الكتلة", "icon": "⚖️", "unit_title": "تغيّرات المادة"}, "g8_36": {"items": [["الهيدروجين", "عود ثقاب مشتعل", "فرقعة صغيرة"], ["الأكسجين", "عود متوهج", "يشتعل من جديد"], ["ثاني أكسيد الكربون", "ماء الجير الرائق", "يتعكر ويصبح حليبيًا"], ["بخار الماء", "كبريتات النحاس اللامائية البيضاء", "تتحول إلى زرقاء"]], "lab_type": "classify", "title": "الكشف عن التفاعلات الكيميائية", "icon": "🔍", "unit_title": "تغيّرات المادة"}, "g8_37": {"toggles": [["water", "💧 ماء متوفر", "🏜️ جاف"], ["air", "🌬️ هواء (أكسجين)", "🚫 بلا هواء"], ["salt", "🧂 ماء مالح", "ماء عذب"]], "note": "يصدأ الحديد بوجود الماء والأكسجين معًا، والملح يسرّع الصدأ، والدهان والجلفنة يمنعانه بعزل الحديد عنهما.", "lab_type": "growth", "title": "الصدأ", "icon": "🟤", "unit_title": "تغيّرات المادة"}, "g8_38": {"x": "المسافة المقطوعة في 10 ثوانٍ", "unit": "م", "y": "السرعة (م/ث)", "k": 0.1, "cap": 12, "note": "السرعة = المسافة ÷ الزمن، وتقاس بالمتر في الثانية أو الكيلومتر في الساعة.", "xmax": 100, "lab_type": "rate", "title": "السرعة", "icon": "🏃", "unit_title": "الحركة وعزم القوة"}, "g8_39": {"items": [["تحديد المسافة", "علّم خطي بداية ونهاية وقِس المسافة بينهما بالمسطرة."], ["قياس الزمن", "شغّل ساعة الإيقاف عند الانطلاق وأوقفها عند خط النهاية."], ["التكرار", "كرر القياس ثلاث مرات وخذ المتوسط لتقليل الخطأ."], ["الحساب", "السرعة = المسافة ÷ متوسط الزمن."]], "lab_type": "stages", "title": "التحقّق من السرعة", "icon": "🚗", "unit_title": "الحركة وعزم القوة"}, "g8_40": {"x": "الزمن", "unit": "ثانية", "y": "المسافة المقطوعة (م) بسرعة 15 م/ث", "k": 15, "cap": 300, "xmax": 20, "note": "المسافة = السرعة × الزمن؛ فبسرعة 15 م/ث تقطع 15 مترًا كل ثانية، و150 مترًا في 10 ثوانٍ.", "lab_type": "rate", "title": "حساب السرعة", "icon": "🧮", "unit_title": "الحركة وعزم القوة"}, "g8_41": {"items": [["سرعة ثابتة", "يقطع مسافات متساوية في أزمنة متساوية", 50], ["تسارع", "تزداد سرعته مع الزمن كسيارة تنطلق", 85], ["تباطؤ", "تقل سرعته حتى يقف كسيارة تفرمل", 20], ["سكون", "لا تتغير موضعه مع الزمن", 0]], "lab_type": "compare", "title": "أنماط الحركة", "icon": "📈", "unit_title": "الحركة وعزم القوة"}, "g8_42": {"x": "الزمن", "unit": "ثانية", "y": "المسافة المقطوعة (م)", "k": 4, "cap": 80, "note": "ميل خط المسافة-الزمن يمثل السرعة؛ فالخط الأشد انحدارًا أسرع، والخط الأفقي يعني السكون.", "xmax": 20, "lab_type": "rate", "title": "تطبيقات على الرسوم البيانية للمسافة/الزمن", "icon": "📊", "unit_title": "الحركة وعزم القوة"}, "g8_43": {"note": "عزم القوة = القوة × البعد العمودي عن محور الدوران، ويقاس بالنيوتن متر، ويكبر بزيادة القوة أو طول الذراع.", "lab_type": "balance", "title": "عزم دوران القوة", "icon": "🔧", "unit_title": "الحركة وعزم القوة"}, "g8_44": {"note": "يتوازن الجسم عندما يتساوى عزم القوى المدوّرة في اتجاه مع عزم القوى المدوّرة في الاتجاه المعاكس.", "lab_type": "balance", "title": "مبدأ عزم القوة", "icon": "⚖️", "unit_title": "الحركة وعزم القوة"}, "g8_45": {"note": "العزم = القوة × البعد العمودي، وعند الحساب نحدد اتجاه كل عزم: مع عقارب الساعة أو عكسها، ثم نساوي المتعاكسين عند التوازن.", "lab_type": "balance", "title": "حساب عزم القوة", "icon": "🧮", "unit_title": "الحركة وعزم القوة"}, "g8_46": {"items": [["القلب يضخ", "يضخ القلب الدم إلى الرئتين والجسم في دورتين."], ["الدورة الرئوية", "يذهب الدم إلى الرئتين فيأخذ الأكسجين ويطرح ثاني أكسيد الكربون."], ["الدورة الجهازية", "يوزع القلب الدم المؤكسج على خلايا الجسم كلها."], ["العودة", "يعود الدم المحمل بثاني أكسيد الكربون إلى القلب لتبدأ الدورة من جديد."]], "lab_type": "stages", "title": "الجهاز الدوريّ للإنسان", "icon": "🫀", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_47": {"items": [["الأذينان", "حجرتان علويتان تستقبلان الدم العائد إلى القلب."], ["البطينان", "حجرتان سفليتان قويتان تضخان الدم إلى الرئتين والجسم."], ["الصمامات", "تمنع رجوع الدم إلى الخلف فيسير في اتجاه واحد."], ["الجدار العضلي الأيسر", "الأسمك لأنه يضخ الدم إلى الجسم كله بقوة كبيرة."]], "lab_type": "parts", "title": "القلب", "icon": "❤️", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_48": {"items": [["خلايا الدم الحمراء", "نقل الأكسجين بالهيموجلوبين", "قرصية بلا نواة لتتسع لأكسجين أكثر"], ["خلايا الدم البيضاء", "الدفاع ضد الميكروبات", "تبتلع الميكروبات أو تنتج أجسامًا مضادة"], ["الصفائح الدموية", "تجلط الدم والتئام الجروح", "تكوّن الجلطة التي تسد الجرح"], ["البلازما", "نقل الغذاء والفضلات والهرمونات", "السائل الأصفر الذي تسبح فيه الخلايا"]], "lab_type": "classify", "title": "الدَّم", "icon": "🩸", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_49": {"items": [["الشرايين", "تنقل الدم من القلب، جدرانها سميكة مرنة تتحمل الضغط العالي", 90], ["الأوردة", "تعيد الدم إلى القلب، جدرانها أرق وفيها صمامات تمنع الرجوع", 35], ["الشعيرات الدموية", "جدرانها بسمك خلية واحدة لتبادل المواد مع الخلايا", 10]], "lab_type": "compare", "title": "الأوعية الدموية", "icon": "🛣️", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_50": {"items": [["الأنف", "يرشّح الهواء ويرطّبه ويدفئه قبل دخوله."], ["القصبة الهوائية", "أنبوب مدعوم بحلقات غضروفية يبقيه مفتوحًا."], ["الشعب والشعيبات", "تتفرع داخل الرئتين موزعة الهواء على كل أجزائهما."], ["الحويصلات الهوائية", "أكياس دقيقة رقيقة الجدران يحدث عندها تبادل الغازات."]], "lab_type": "stages", "title": "الجهاز التنفسيّ للإنسان", "icon": "🫁", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_51": {"x": "تركيز الأكسجين في الحويصلة", "unit": "%", "y": "سرعة انتشار الأكسجين إلى الدم", "k": 0.9, "cap": 80, "note": "ينتشر الأكسجين من الحويصلة حيث تركيزه عالٍ إلى الدم حيث تركيزه منخفض، وينتشر ثاني أكسيد الكربون بالعكس.", "lab_type": "rate", "title": "تبادل الغازات", "icon": "🔄", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_52": {"a": "كمية الجلوكوز", "b": "كمية الأكسجين", "unit": "وحدة", "result": "الطاقة المنطلقة للخلية", "note": "التنفس الهوائي: جلوكوز + أكسجين ← ثاني أكسيد كربون + ماء + طاقة، ويحدث في الميتوكندريا.", "lab_type": "mix", "title": "التنفس الهوائيّ", "icon": "⚡", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_53": {"x": "شدة التمرين", "unit": "%", "y": "معدل نبض القلب (نبضة في الدقيقة)", "k": 1.1, "cap": 180, "xmin": 0, "note": "التمرين المنتظم يقوّي القلب والرئتين فيضخ القلب دمًا أكثر في كل نبضة، فينخفض نبض الراحة وتتحسن اللياقة.", "base": 70, "lab_type": "rate", "title": "الحفاظ على اللياقة البدنية", "icon": "🏋️", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_54": {"items": [["النيكوتين", "مادة مسببة للإدمان", "تضيّق الأوعية وترفع ضغط الدم ونبض القلب"], ["القطران", "مادة مسرطنة", "تترسب في الرئتين وتدمر الحويصلات وتسبب السرطان"], ["أول أكسيد الكربون", "غاز سام", "يرتبط بالهيموجلوبين فيقلل نقل الأكسجين"], ["الجسيمات والدخان", "مهيّجة للشعب", "تشل الأهداب وتسبب السعال والتهاب الشعب المزمن"]], "lab_type": "classify", "title": "السجائر والصحة", "icon": "🚭", "unit_title": "الجهاز الدوريّ وتبادل الغازات"}, "g8_55": {"items": [["كلوريد الصوديوم", "من حمض الهيدروكلوريك", "ملح الطعام"], ["كبريتات النحاس", "من حمض الكبريتيك", "بلورات زرقاء تستخدم في المختبر والمبيدات"], ["نترات البوتاسيوم", "من حمض النيتريك", "سماد ومكوّن في البارود"], ["كربونات الكالسيوم", "من حمض الكربونيك", "الحجر الجيري والطباشير"]], "lab_type": "classify", "title": "ما الملح؟", "icon": "🧂", "unit_title": "الأملاح"}, "g8_56": {"items": [["التفاعل", "أضف زنكًا زائدًا إلى حمض كبريتيك مخفف دافئ حتى يتوقف انطلاق الهيدروجين."], ["الترشيح", "رشّح لإزالة الزنك الزائد غير المتفاعل."], ["التبخير", "بخّر المحلول حتى نقطة التبلور."], ["التبلور والتجفيف", "اتركه يبرد فتتكون بلورات كبريتات الزنك وجففها بين ورقتي ترشيح."]], "lab_type": "stages", "title": "تحضير ملح باستخدام فلز وحمض", "icon": "⚗️", "unit_title": "الأملاح"}, "g8_57": {"a": "كمية كربونات الكالسيوم", "b": "كمية حمض الهيدروكلوريك", "unit": "وحدة", "result": "فقاعات ثاني أكسيد الكربون", "note": "كربونات + حمض ← ملح + ماء + ثاني أكسيد الكربون، والفوران علامة التفاعل ويعكّر الغاز ماء الجير.", "lab_type": "mix", "title": "كربونات الفلزّات والأحماض", "icon": "🫧", "unit_title": "الأملاح"}, "g8_58": {"note": "حدة الصوت تعتمد على تردد الاهتزاز، وشدته على سعة الاهتزاز؛ فالوتر القصير المشدود يهتز أسرع فيعطي صوتًا أحدّ.", "lab_type": "sound", "title": "تغيّر الأصوات", "icon": "🎸", "unit_title": "الصوت"}, "g8_59": {"note": "الصوت اهتزازات تنتقل في وسط مادي؛ فكل صوت مصدره جسم مهتز، وإذا توقف الاهتزاز توقف الصوت.", "lab_type": "sound", "title": "الاهتزازات", "icon": "📳", "unit_title": "الصوت"}, "g8_60": {"items": [["الهواء", "ينتقل بسرعة نحو 340 م/ث في درجة حرارة الغرفة", 34], ["الماء", "أسرع من الهواء نحو 1500 م/ث لتقارب الجسيمات", 75], ["الحديد", "الأسرع نحو 5000 م/ث لتراص الجسيمات وقوة روابطها", 100]], "lab_type": "compare", "title": "كيف ينتقل الصوت؟", "icon": "🔊", "unit_title": "الصوت"}, "g8_61": {"note": "على راسم الذبذبات: الموجات المتقاربة صوت حاد عالي التردد، والموجات المرتفعة صوت شديد عالي السعة.", "lab_type": "sound", "title": "تمثيل الأصوات على شاشة جهاز رسم الذبذبات", "icon": "📺", "unit_title": "الصوت"}, "g8_62": {"items": [["الحيوان المنوي", "صغير جدًا، أعداد هائلة، ذيل للسباحة ورأس فيه النواة", 15], ["البويضة", "كبيرة نسبيًا، واحدة شهريًا غالبًا، فيها غذاء مخزّن للجنين", 85]], "lab_type": "compare", "title": "الأمشاج", "icon": "🧬", "unit_title": "التكاثر والتطور"}, "g8_63": {"items": [["الخصيتان", "تنتجان الحيوانات المنوية وهرمون التستوستيرون."], ["المبيضان", "ينتجان البويضات وهرموني الإستروجين والبروجسترون."], ["الرحم", "ينمو فيه الجنين ويتغذى عبر المشيمة طوال الحمل."], ["قناة فالوب", "يحدث فيها الإخصاب غالبًا وتنقل البويضة إلى الرحم."]], "lab_type": "parts", "title": "الجهاز التناسليّ للإنسان", "icon": "👥", "unit_title": "التكاثر والتطور"}, "g8_64": {"items": [["نضج البويضة", "تنضج بويضة في المبيض وتزداد بطانة الرحم سمكًا استعدادًا."], ["الإباضة", "تخرج البويضة إلى قناة فالوب في منتصف الدورة تقريبًا."], ["إن خُصّبت", "تنغرس في جدار الرحم ويبدأ الحمل وتتوقف الدورة."], ["إن لم تُخصّب", "تنهار بطانة الرحم وتنزل مع الدم: الحيض، وتبدأ دورة جديدة."]], "lab_type": "stages", "title": "ماذا يحدث للبويضة؟", "icon": "🥚", "unit_title": "التكاثر والتطور"}, "g8_65": {"items": [["البويضة المخصبة", "تنقسم مرارًا وهي تنتقل إلى الرحم وتنغرس في جداره."], ["الجنين المبكر", "تتكون الأعضاء الرئيسة: القلب والدماغ والأطراف في الأسابيع الأولى."], ["الجنين النامي", "ينمو ويتحرك وتكتمل أعضاؤه ويزداد وزنه في المشيمة."], ["الولادة", "انقباضات الرحم تدفع الطفل إلى الخارج ويبدأ تنفسه بنفسه."]], "lab_type": "stages", "title": "من جنين في مراحله الأولية إلى طفل وليد", "icon": "🤰", "unit_title": "التكاثر والتطور"}, "g8_66": {"x": "العمر", "unit": "سنة", "y": "الطول التقريبي (سم)", "k": 7.2, "cap": 172, "xmax": 20, "note": "ينمو الإنسان بسرعة في الطفولة المبكرة والبلوغ، ثم يتباطأ النمو ويقف الطول في نهاية المراهقة تقريبًا.", "base": 50, "lab_type": "rate", "title": "النمو والتطور", "icon": "📏", "unit_title": "التكاثر والتطور"}, "g8_67": {"items": [["نشاط وغذاء متوازن", "قلب قوي ووزن صحي ولياقة عالية وطاقة يومية", 90], ["خمول ووجبات سريعة", "سمنة وخطر سكري وأمراض قلب وضعف لياقة", 25], ["تدخين وسهر وإجهاد", "تلف رئتين وقلب وضعف مناعة وتركيز", 15]], "lab_type": "compare", "title": "نمط الحياة والصحة", "icon": "🏃", "unit_title": "التكاثر والتطور"}, "g8_68": {"items": [["الحديد", "مادة مغناطيسية", "ينجذب بقوة إلى المغناطيس"], ["النيكل والكوبالت", "مواد مغناطيسية", "تنجذب إلى المغناطيس كالحديد"], ["الألمنيوم", "غير مغناطيسية", "فلز لكنه لا ينجذب إلى المغناطيس"], ["الخشب والبلاستيك", "غير مغناطيسية", "لا تنجذب إلى المغناطيس أبدًا"]], "lab_type": "classify", "title": "المغناطيس والمواد المغناطيسية", "icon": "🧲", "unit_title": "المغناطيسية والكهرباء"}, "g8_69": {"items": [["شمالي مع جنوبي", "تجاذب: يلتصق المغناطيسان بقوة", 90], ["شمالي مع شمالي", "تنافر: يدفع كل منهما الآخر بعيدًا", 10], ["جنوبي مع جنوبي", "تنافر أيضًا بين القطبين المتشابهين", 10]], "lab_type": "compare", "title": "قطبا المغناطيس", "icon": "🧭", "unit_title": "المغناطيسية والكهرباء"}, "g8_70": {"items": [["خطوط المجال", "تخرج من القطب الشمالي وتدخل الجنوبي خارج المغناطيس."], ["كثافة الخطوط", "تقاربها عند القطبين يعني مجالًا أقوى هناك."], ["برادة الحديد", "تصطف على خطوط المجال فتكشف نمطه حول المغناطيس."], ["المجال بين قطبين مختلفين", "خطوط متقاربة مستقيمة تقريبًا: مجال قوي منتظم."]], "lab_type": "parts", "title": "أنماط المجال المغناطيسي", "icon": "🌀", "unit_title": "المغناطيسية والكهرباء"}, "g8_71": {"note": "الملف السلكي حول قلب حديدي يصبح مغناطيسًا عند مرور التيار، ويزول مغناطيسيته بانقطاعه، لذلك يتحكم فيه بالمفتاح.", "lamp_label": "🧲 عدد لفات الملف (مستويات)", "lab_type": "circuit", "title": "صُنع مغناطيس كهربائيّ", "icon": "🔌", "unit_title": "المغناطيسية والكهرباء"}, "g8_72": {"x": "عدد لفات الملف", "unit": "لفة", "y": "مشابك يجذبها المغناطيس", "k": 0.35, "cap": 35, "xmax": 100, "note": "تقوى المغناطيسية بزيادة لفات الملف أو التيار أو بوجود قلب حديدي، وتضعف ببعده عن الجسم.", "lab_type": "rate", "title": "طرق أخرى لجعل المغناطيس الكهربائيّ أقوى", "icon": "💪", "unit_title": "المغناطيسية والكهرباء"}, "g8_73": {"toggles": [["rub", "🎈 بالون مدلوك بالصوف", "بالون غير مدلوك"], ["dry", "🏜️ هواء جاف", "💧 هواء رطب"]], "note": "الدلك ينقل إلكترونات بين الجسمين فيشحنهما، والشحنات المختلفة تتجاذب والمتشابهة تتنافر، والرطوبة تسرّب الشحنة.", "lab_type": "growth", "title": "الكهرباء الساكنة", "icon": "⚡", "unit_title": "المغناطيسية والكهرباء"}, "g8_74": {"items": [["ذرة متعادلة", "إلكتروناتها تساوي بروتوناتها فشحنتها صفر", 50], ["جسم سالب", "اكتسب إلكترونات زائدة فشحنته سالبة", 85], ["جسم موجب", "فقد إلكترونات فغلبت بروتوناته فشحنته موجبة", 15]], "lab_type": "compare", "title": "الشُّحنة الموجبة والسالبة", "icon": "➕", "unit_title": "المغناطيسية والكهرباء"}, "g8_75": {"note": "التيار الكهربائي حركة إلكترونات في موصل مغلق الدائرة، تدفعها الخلية من قطبها السالب إلى الموجب عبر الأسلاك.", "lab_type": "circuit", "title": "حركة الإلكترونات", "icon": "🔋", "unit_title": "المغناطيسية والكهرباء"}, "g8_76": {"note": "يقاس التيار بالأميتر بوحدة الأمبير موصلًا على التوالي، والجهد بالفولتميتر بوحدة الفولت على التوازي مع المكوّن.", "lab_type": "circuit", "title": "التيار الكهربائيّ في الدائرة الكهربائية", "icon": "💡", "unit_title": "المغناطيسية والكهرباء"}, "g8_77": {"note": "توصيل الخلايا على التوالي باتجاه واحد يجمع جهودها: خليتان 1.5 فولت تعطيان 3 فولت، فيزداد التيار والإضاءة.", "lab_type": "circuit", "title": "توصيل الخلايا في الدوائر الكهربائية", "icon": "🔋", "unit_title": "المغناطيسية والكهرباء"}, "g8_78": {"x": "المقاومة في الدائرة", "unit": "أوم", "y": "شدة التيار (أمبير نسبي)", "k": 0.02, "cap": 2, "xmax": 100, "note": "المقاومة تعيق مرور التيار وتقاس بالأوم؛ فكلما زادت المقاومة نقص التيار عند ثبات الجهد، والسلك الطويل الرفيع مقاومته أكبر.", "inv": true, "lab_type": "rate", "title": "المقاومة الكهربائية", "icon": "🚧", "unit_title": "المغناطيسية والكهرباء"}, "g8_79": {"note": "في التوصيل على التوازي يأخذ كل فرع جهد الخلية كاملًا، فإذا تلف مصباح بقي غيره مضيئًا، لذلك توصل أجهزة المنزل على التوازي.", "lab_type": "circuit", "title": "التوصيل على التوازي", "icon": "🔀", "unit_title": "المغناطيسية والكهرباء"}};
"use strict";
/* مختبرات الصف الثامن الافتراضية التفاعلية — تُدمج مع محرك المنصة (app.js)
   تستخدم أدوات الرسم W/T/label/clamp من المحرك. كل درس له مختبر g8_NN
   بمعاملاته الخاصة (عناوين وقيم وملاحظة استنتاج من محتوى الدرس). */
function g8bg(c1,c2){return '<rect width="640" height="300" fill="'+c1+'"/><rect y="242" width="640" height="58" fill="'+c2+'"/>';}
function g8title(p){return T(320,36,p.icon+" "+p.title,21,"#0f172a");}
function g8bar(x,y,w,frac,c,lab){frac=clamp(frac,0,1);
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="26" rx="13" fill="#e2e8f0"/>'
  +'<rect x="'+x+'" y="'+y+'" width="'+Math.max(8,w*frac)+'" height="26" rx="13" fill="'+c+'"/>'
  +T(x+w/2,y+19,lab,15,"#0f172a");}
function g8dots(n,spread,speed,c){let s="";for(let i=0;i<n;i++){
  const x=90+((i*67+speed*13)%460),y=80+((i*41+speed*7)%140);
  s+='<circle cx="'+x+'" cy="'+y+'" r="'+(5+(i%3)*2)+'" fill="'+c+'" opacity="0.85"/>';}return s;}

function makeRate(p){const xmax=p.xmax||100,xmin=(p.xmin!==undefined?p.xmin:0);
 return {init:()=>({x:Math.round((xmin+xmax)/2),rec:""}),
  controls:[{k:"x",label:p.x,min:xmin,max:xmax,unit:p.unit?(" "+p.unit):""}],
  actions:[{label:"📌 سجّل القراءة",do(st){st.rec="سجّلت: "+p.x+" = "+st.x+(p.unit||"")+" ← "+p.y+" = "+g8rateY(p,st.x)+". غيّر القيمة وسجّل قراءة أخرى وقارن.";}}],
  drag:{k:"x"},
  draw(st){const y=g8rateY(p,st.x);const fx=(st.x-xmin)/(xmax-xmin);
   let pts="";for(let i=0;i<=20;i++){const xv=xmin+(xmax-xmin)*i/20;
     pts+=(90+i*23)+","+(238-150*(g8rateY(p,xv)/p.cap))+" ";}
   let s=g8bg("#eff6ff","#bbf7d0")+g8title(p)
    +'<line x1="90" y1="238" x2="560" y2="238" stroke="#334155" stroke-width="3"/>'
    +'<line x1="90" y1="238" x2="90" y2="70" stroke="#334155" stroke-width="3"/>'
    +'<polyline points="'+pts+'" fill="none" stroke="#0284c7" stroke-width="5" stroke-linejoin="round"/>'
    +'<circle cx="'+(90+fx*460)+'" cy="'+(238-150*(y/p.cap))+'" r="11" fill="#dc2626" stroke="#fff" stroke-width="3"/>'
    +T(320,272,p.x+" ← "+st.x+(p.unit||""),16,"#1e3a8a")
    +g8bar(120,52,400,y/p.cap,"#22c55e",p.y+": "+y);
   return {svg:W(s),msg:(st.rec?st.rec+" ":"")+p.note};}};}
function g8rateY(p,x){const base=p.base||0;const y=p.inv?(base+(p.cap-base)/(1+p.k*x)):(base+Math.min(p.cap-base,p.k*x));return Math.round(y*10)/10;}

function makeParts(p){const names=p.items.map(function(it){return it[0];});
 return {init:()=>({sel:names[0],zoom:55}),
  controls:[{k:"sel",label:"اضغط جزءًا لتعرف وظيفته",type:"choice",opts:names},
            {k:"zoom",label:"🔍 التكبير",min:20,max:100,unit:"%"}],
  drag:{k:"zoom"},
  draw(st){const idx=names.indexOf(st.sel);const r=34+st.zoom*0.75;
   let s=g8bg("#fefce8","#fde68a")+g8title(p)
    +'<circle cx="320" cy="160" r="'+r+'" fill="#ffffff" fill-opacity="0.75" stroke="#d97706" stroke-width="4"/>'
    +T(320,160+16,p.icon,54,"#0f172a");
   p.items.forEach(function(it,i){const a=-Math.PI/2+i*2*Math.PI/p.items.length;
     const x=320+Math.cos(a)*225,y=160+Math.sin(a)*92;
     s+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===idx?17:11)+'" fill="'+(i===idx?"#dc2626":"#94a3b8")+'"/>'
       +label(x,y+(y<160?-30:34),it[0].split(" (")[0]);});
   return {svg:W(s),msg:"<b>"+st.sel+":</b> "+p.items[idx][1]};}};}

function makeClassify(p){const names=p.items.map(function(it){return it[0];});
 return {init:()=>({sel:names[0]}),
  controls:[{k:"sel",label:"اضغط على عنصر لتصنيفه",type:"choice",opts:names}],
  draw(st){const it=p.items[names.indexOf(st.sel)];
   let s=g8bg("#f5f3ff","#ddd6fe")+g8title(p)
    +'<rect x="150" y="70" width="340" height="150" rx="22" fill="#ffffff" stroke="#7c3aed" stroke-width="4"/>'
    +T(320,122,p.icon+" "+it[0],26,"#4c1d95")+T(320,168,it[1],21,"#7c3aed")
    +T(320,262,"جرّب عنصرًا آخر وقارن التصنيف",16,"#475569");
   return {svg:W(s),msg:"<b>"+it[0]+" — "+it[1]+":</b> "+it[2]};}};}

function makeCompare(p){const names=p.items.map(function(it){return it[0];});
 return {init:()=>({sel:names[0]}),
  controls:[{k:"sel",label:"اختر وقارن",type:"choice",opts:names}],
  draw(st){const it=p.items[names.indexOf(st.sel)];
   let s=g8bg("#ecfeff","#a5f3fc")+g8title(p)+T(320,96,p.icon+" "+it[0],25,"#164e63");
   p.items.forEach(function(o,i){s+=g8bar(120,120+i*42,400,o[2]/100,
     o[0]===st.sel?"#0891b2":"#cbd5e1",o[0]+": "+o[2]);});
   return {svg:W(s),msg:"<b>"+it[0]+":</b> "+it[1]};}};}

function makeStages(p){const n=p.items.length;
 return {init:()=>({stage:0}),
  controls:[{k:"stage",label:"حرّك المراحل",min:0,max:n-1,unit:""}],
  actions:[{label:"⏩ المرحلة التالية",do(st){st.stage=(st.stage+1)%n;}},
           {label:"↺ من البداية",do(st){st.stage=0;}}],
  drag:{k:"stage"},
  draw(st){st.stage=Math.round(clamp(st.stage,0,n-1));const it=p.items[st.stage];
   let s=g8bg("#fff7ed","#fed7aa")+g8title(p);
   p.items.forEach(function(o,i){const x=70+i*(500/Math.max(1,n-1||1));
     s+='<circle cx="'+x+'" cy="120" r="'+(i===st.stage?30:20)+'" fill="'+(i<=st.stage?"#ea580c":"#cbd5e1")+'"/>'
       +T(x,128,String(i+1),20,"#ffffff")
       +(i<n-1?'<line x1="'+(x+24)+'" y1="120" x2="'+(x+500/Math.max(1,n-1)-24)+'" y2="120" stroke="#94a3b8" stroke-width="4"/>':"");});
   s+=T(320,196,p.icon+" "+it[0],24,"#7c2d12")
     +T(320,262,"المرحلة "+(st.stage+1)+" من "+n,16,"#475569");
   return {svg:W(s),msg:"<b>"+it[0]+":</b> "+it[1]};}};}

function makeGrowth(p){const keys=p.toggles.map(function(t){return t[0];});
 return {init:function(){const o={days:0};keys.forEach(function(k){o[k]=true;});return o;},
  controls:p.toggles.map(function(t){return {k:t[0],label:t[1].replace(/^[^ ]+ /,""),type:"toggle",on:t[1],off:t[2]};}),
  actions:[{label:"⏩ طبّق الشروط وانتظر",do(st){st.days=Math.min(7,st.days+1);}},
           {label:"↺ تجربة جديدة",do(st){st.days=0;}}],
  draw(st){const on=keys.filter(function(k){return st[k];}).length;
   const done=st.days>0, full=on===keys.length;
   let s=g8bg(done?(full?"#dcfce7":"#fee2e2"):"#f1f5f9","#bbf7d0")+g8title(p)
    +T(320,150,p.icon,72,"#0f172a");
   p.toggles.forEach(function(t,i){const x=150+i*170;
     s+='<circle cx="'+x+'" cy="215" r="17" fill="'+(st[t[0]]?"#16a34a":"#dc2626")+'"/>'
       +T(x,222,st[t[0]]?"✓":"✗",19,"#ffffff");});
   s+=T(320,272,done?("مرّت "+st.days+" فترة — الشروط المتوفرة: "+on+" من "+keys.length)
                     :"اضبط الشروط بالأزرار ثم طبّقها ولاحظ النتيجة",16,"#334155");
   const verdict=!done?"":full?"✅ توفرت الشروط كلها فحدثت الظاهرة كما هو متوقع. "
     :"❌ نقص شرط أو أكثر فلم تحدث الظاهرة كاملة. غيّر شرطًا واحدًا كل مرة كالعلماء. ";
   return {svg:W(s),msg:verdict+p.note};}};}

function makeMix(p){
 return {init:()=>({a:20,b:20,mixed:false}),
  controls:[{k:"a",label:p.a,min:0,max:50,unit:" "+p.unit},
            {k:"b",label:p.b,min:0,max:50,unit:" "+p.unit}],
  actions:[{label:"🧪 اخلط وفاعل",do(st){st.mixed=true;}},
           {label:"↺ من جديد",do(st){st.mixed=false;}}],
  drag:{k:"a"},
  draw(st){const lim=Math.min(st.a,st.b);const prod=st.mixed?lim*2:0;
   let s=g8bg("#fdf2f8","#fbcfe8")+g8title(p)
    +beaker(90,90,130,140,st.a/50,"#38bdf8",st.mixed?8:0)
    +T(155,262,p.a+": "+st.a,16,"#831843")+T(268,165,"+",34,"#831843")
    +beaker(300,90,130,140,st.b/50,"#facc15",st.mixed?8:0)
    +T(365,262,p.b+": "+st.b,16,"#831843")+T(472,165,"←",34,"#831843")
    +beaker(505,90,110,140,prod/100,"#a855f7",st.mixed?12:0)
    +T(560,262,prod+"",17,"#581c87");
   const msg=st.mixed?("<b>"+p.result+" = "+prod+" "+p.unit+"</b> (يحدّها الأقل كمية من المتفاعلين). "):"اضبط الكميتين ثم اخلط. ";
   return {svg:W(s),msg:msg+p.note};}};}

function makeBalance(p){
 return {init:()=>({pos:50,force:20}),
  controls:[{k:"pos",label:"اسحب موضع الثقل على الذراع",min:5,max:100,unit:"%"},
            {k:"force",label:"القوة أو الوزن",min:5,max:60,unit:" نيوتن"}],
  actions:[{label:"⚖️ تحقق من التوازن",do(st){st.checked=true;}}],
  drag:{k:"pos"},
  draw(st){const moment=Math.round(st.force*(st.pos/50)*10)/10;
   const tilt=clamp((moment-40)*0.35,-16,16);
   let s=g8bg("#fefce8","#fde68a")+g8title(p)
    +'<g transform="rotate('+tilt+' 320 190)"><rect x="80" y="182" width="480" height="14" rx="7" fill="#92400e"/>'
    +'<circle cx="'+(110+st.pos*4.2)+'" cy="158" r="25" fill="#dc2626"/><text x="'+(110+st.pos*4.2)+'" y="166" font-size="19" fill="#fff" text-anchor="middle" font-weight="800">'+st.force+'</text>'
    +'<rect x="105" y="140" width="52" height="42" rx="8" fill="#2563eb"/><text x="131" y="167" font-size="16" fill="#fff" text-anchor="middle" font-weight="800">40</text></g>'
    +'<polygon points="320,196 282,262 358,262" fill="#475569"/>'
    +T(320,84,"العزم = القوة × البعد = "+moment+" نيوتن متر",19,"#713f12");
   const verdict=Math.abs(moment-40)<=2?"✅ متوازن تقريبًا: تساوى العزمان. "
     :(moment>40?"يميل لجهة الثقل لأن عزمه أكبر من 40. ":"يميل للجهة الأخرى لأن عزمه أقل من 40. ");
   return {svg:W(s),msg:verdict+p.note};}};}

function makeParticles(p){
 return {init:()=>({temp:25}),
  controls:[{k:"temp",label:"🌡️ درجة الحرارة",min:-10,max:100,unit:"°س"}],
  actions:[{label:"🔥 سخّن 20 درجة",do(st){st.temp=Math.min(100,st.temp+20);}},
           {label:"🧊 برّد 20 درجة",do(st){st.temp=Math.max(-10,st.temp-20);}}],
  drag:{k:"temp"},
  draw(st){const f=(st.temp+10)/110;const n=Math.round(14+f*30);
   const state=st.temp<0?"صلب: جسيمات متقاربة تهتز في مواضعها"
     :st.temp<60?"سائل: جسيمات متقاربة تنزلق فوق بعضها"
     :"غاز: جسيمات متباعدة سريعة الحركة";
   let s=g8bg(st.temp<0?"#e0f2fe":st.temp<60?"#fef9c3":"#fee2e2","#cbd5e1")+g8title(p)
    +g8dots(n,460,Math.round(f*40),st.temp<0?"#0284c7":st.temp<60?"#d97706":"#dc2626")
    +g8bar(120,248,400,f,"#f97316","الحرارة: "+st.temp+"°س");
   return {svg:W(s),msg:"<b>"+state+".</b> "+p.note};}};}

function makeRay(p){const mode=p.mode;
 return {init:()=>({ang:40,on:true}),
  controls:[{k:"ang",label:mode==="shadow"?"📏 بعد الجسم عن المصباح":mode==="spectrum"?"🔺 زاوية المنشور":"اسحب الشعاع أو حرّك الزاوية",min:5,max:85,unit:mode==="shadow"?" سم":"°"}],
  actions:[{label:"🔦 شغّل / أطفئ الضوء",do(st){st.on=!st.on;}}],
  drag:{k:"ang"},
  draw(st){let s=g8bg("#1e293b","#334155")+T(320,36,p.icon+" "+p.title,21,"#f8fafc");
   if(!st.on){s+=T(320,165,"الضوء مطفأ — شغّله لترى الشعاع",20,"#e2e8f0");
     return {svg:W(s),msg:"شغّل الضوء بالأزرار ثم حرّك المنزلق. "+p.note};}
   const a=st.ang*Math.PI/180;
   if(mode==="reflect"){
     s+='<rect x="110" y="215" width="420" height="14" fill="#e2e8f0"/>'
      +'<line x1="320" y1="215" x2="320" y2="70" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 7"/>'
      +arrow(320-Math.sin(a)*180,215-Math.cos(a)*180,320,215,"#facc15",5)
      +arrow(320,215,320+Math.sin(a)*180,215-Math.cos(a)*180,"#38bdf8",5)
      +T(320,262,"زاوية السقوط = زاوية الانعكاس = "+st.ang+"°",18,"#f8fafc")+label(320,238,"مرآة");
   }else if(mode==="refract"){
     s+='<rect x="60" y="165" width="520" height="110" fill="#0369a1" opacity="0.75"/>'
      +'<line x1="320" y1="60" x2="320" y2="275" stroke="#e2e8f0" stroke-width="3" stroke-dasharray="8 7"/>'
      +arrow(320-Math.sin(a)*170,165-Math.cos(a)*130,320,165,"#facc15",5);
     const b=Math.asin(Math.sin(a)/1.33);
     s+=arrow(320,165,320+Math.sin(b)*150,165+Math.cos(b)*105,"#7dd3fc",5)
      +T(150,100,"هواء",18,"#f8fafc")+T(150,240,"ماء",18,"#bae6fd")
      +T(430,262,"ينكسر مقتربًا من العمود",16,"#e0f2fe");
   }else if(mode==="spectrum"){
     const cols=["#ef4444","#f97316","#facc15","#22c55e","#3b82f6","#6366f1","#a855f7"];
     s+=arrow(70,120,270,150,"#ffffff",6)
      +'<polygon points="320,80 390,215 250,215" fill="#bae6fd" opacity="0.65" stroke="#e0f2fe" stroke-width="3"/>';
     cols.forEach(function(c,i){s+=arrow(345,150,585,105+i*22+st.ang*0.25,c,5);});
     s+=T(320,262,"ألوان الطيف السبعة",18,"#f8fafc");
   }else if(mode==="shadow"){
     const d=st.ang, sh=clamp(190-d*1.5,45,175);
     s+=sun(95,150,30)
      +'<rect x="'+(150+d*2.2)+'" y="105" width="26" height="95" rx="8" fill="#f8fafc"/>'
      +'<rect x="520" y="55" width="16" height="205" fill="#e2e8f0"/>'
      +'<polygon points="'+(176+d*2.2)+',105 520,'+(150-sh/2)+' 520,'+(150+sh/2)+' '+(176+d*2.2)+',200" fill="#0f172a" opacity="0.75"/>'
      +T(320,282,"كلما اقترب الجسم من المصباح كبر ظله",16,"#e2e8f0");
   }else{ /* straight */
     const off=(st.ang-45)*1.6;
     s+=sun(80,150,28)
      +'<rect x="250" y="60" width="18" height="180" fill="#94a3b8"/><circle cx="259" cy="150" r="13" fill="#1e293b"/>'
      +'<rect x="400" y="60" width="18" height="180" fill="#94a3b8"/><circle cx="409" cy="'+(150+off)+'" r="13" fill="#1e293b"/>'
      +'<rect x="530" y="60" width="16" height="180" fill="#e2e8f0"/>'
      +arrow(112,150,250,150,"#facc15",5);
     if(Math.abs(off)<10)s+=arrow(268,150,530,150,"#facc15",5)+T(320,272,"اصطفت الثقوب فوصل الضوء إلى الشاشة",16,"#bbf7d0");
     else s+=T(320,272,"الثقوب غير مصطفة فلا يصل الضوء: ينتقل مستقيمًا",16,"#fecaca");
   }
   return {svg:W(s),msg:p.note};}};}

function makeCircuit(p){
 return {init:()=>({cells:2,lamps:1,closed:true}),
  controls:[{k:"cells",label:"🔋 عدد الخلايا",min:1,max:4,unit:" خلية"},
            {k:"lamps",label:p.lamp_label||"💡 عدد المصابيح على التوالي",min:1,max:3,unit:" مصباح"},
            {k:"closed",label:"المفتاح",type:"toggle",on:"🔌 الدائرة مغلقة",off:"⭕ الدائرة مفتوحة"}],
  actions:[{label:"🔁 افتح / أغلق المفتاح",do(st){st.closed=!st.closed;}}],
  drag:{k:"cells"},
  draw(st){st.cells=Math.round(st.cells);st.lamps=Math.round(st.lamps);
   const bright=st.closed?clamp(st.cells/(st.lamps*2.2),0,1):0;
   let s=g8bg("#fffbeb","#fde68a")+g8title(p)
    +'<rect x="110" y="85" width="420" height="150" fill="none" stroke="#334155" stroke-width="5"/>';
   for(let i=0;i<st.cells;i++)s+='<rect x="'+(150+i*42)+'" y="222" width="30" height="26" fill="#16a34a"/><text x="'+(165+i*42)+'" y="241" font-size="15" fill="#fff" text-anchor="middle" font-weight="800">+</text>';
   for(let i=0;i<st.lamps;i++){const x=250+i*110;
     s+='<circle cx="'+x+'" cy="85" r="'+(24+bright*14)+'" fill="#facc15" opacity="'+(0.15+bright*0.75)+'"/>'
       +'<circle cx="'+x+'" cy="85" r="19" fill="'+(bright>0.05?"#fef08a":"#e2e8f0")+'" stroke="#92400e" stroke-width="3"/>'
       +T(x,92,"✕",17,"#92400e");}
   s+=T(320,282,st.closed?("الجهد الكلي "+(st.cells*1.5)+" فولت — الإضاءة "+Math.round(bright*100)+"%")
                          :"الدائرة مفتوحة فلا يمر تيار",17,"#713f12");
   return {svg:W(s),msg:(st.closed?"كلما زادت الخلايا زاد الجهد فازدادت الإضاءة، وكلما زادت المصابيح على التوالي تقاسمت الجهد فخفتت. "
     :"المفتاح المفتوح يقطع الدائرة فلا يمر تيار ولا يضيء المصباح. ")+p.note};}};}

function makeSound(p){
 return {init:()=>({freq:4,amp:40}),
  controls:[{k:"freq",label:"🎵 التردد (عدد الاهتزازات)",min:1,max:10,unit:" هرتز نسبي"},
            {k:"amp",label:"🔊 سعة الاهتزاز (شدة الصوت)",min:5,max:80,unit:""}],
  actions:[{label:"🥁 اقرع بقوة أكبر",do(st){st.amp=Math.min(80,st.amp+20);}}],
  drag:{k:"freq"},
  draw(st){let pts="";for(let x=60;x<=580;x+=8){
     pts+=x+","+(160-Math.sin((x-60)/520*st.freq*2*Math.PI)*st.amp)+" ";}
   let s=g8bg("#fdf4ff","#f5d0fe")+g8title(p)
    +'<line x1="60" y1="160" x2="580" y2="160" stroke="#cbd5e1" stroke-width="3"/>'
    +'<polyline points="'+pts+'" fill="none" stroke="#a21caf" stroke-width="5"/>'
    +T(320,272,"تردد أعلى = صوت أحدّ، وسعة أكبر = صوت أعلى",16,"#701a75");
   return {svg:W(s),msg:p.note};}};}

const G8_FACTORIES={rate:makeRate,parts:makeParts,classify:makeClassify,compare:makeCompare,
 stages:makeStages,growth:makeGrowth,mix:makeMix,balance:makeBalance,particles:makeParticles,
 ray:makeRay,circuit:makeCircuit,sound:makeSound};
const LABS_G8={};
Object.keys(G8_PARAMS).forEach(function(k){const p=G8_PARAMS[k];
  LABS_G8[k]=G8_FACTORIES[p.lab_type](p);});
function svgForG8(kind){const p=G8_PARAMS[kind];
  if(!p)return W(sky()+plant(320,244,130,1,false)+sun(90,66,30));
  return W(g8bg("#eff6ff","#bbf7d0")+sun(90,66,30)+cloud(500,60,0.9)
    +T(320,150,p.icon,84,"#0f172a")+T(320,225,p.title,26,"#0f172a")
    +label(320,268,p.unit_title));}


/* مختبرات الصف التاسع التفاعلية — يُضمَّن بعد app.js (يستخدم W,T,label,arrow,clamp وLABS وUNIT_COLORS منه).
   كل درس له مختبر g9_NNN بعناصر تحكم حقيقية: منزلقات/سحب/أزرار/اختيارات تغيّر القيم والنتيجة. */
Object.assign(UNIT_COLORS,{7:["#0891b2","#2563eb"],8:["#65a30d","#059669"],9:["#c026d3","#7c3aed"],10:["#ea580c","#dc2626"],11:["#0d9488","#65a30d"],12:["#7c3aed","#db2777"],13:["#0284c7","#7c3aed"],14:["#db2777","#ea580c"],15:["#b45309","#dc2626"],16:["#334155","#0f766e"]});
function g9fmt(v){if(!isFinite(v))return "—";const r=Math.round(v*100)/100;return String(r);}
function g9bg(c1,c2){return '<rect width="640" height="300" fill="'+c1+'"/><rect y="238" width="640" height="62" fill="'+c2+'"/>';}
function g9particles(n,c){let s="";n=Math.max(0,Math.min(60,Math.round(n)));
 for(let i=0;i<n;i++){const x=40+((i*97)%560),y=36+((i*53)%180);
  s+='<circle cx="'+x+'" cy="'+y+'" r="'+(4+(i%4)*2)+'" fill="'+c+'" opacity="0.75"/>';}return s;}
function g9bar(x,y,w,frac,c,lab,val){frac=clamp(frac,0,1);
 return T(x,y-8,lab,16,"#0f172a","start")+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="26" rx="13" fill="#e2e8f0"/>'
 +'<rect x="'+x+'" y="'+y+'" width="'+Math.max(8,w*frac)+'" height="26" rx="13" fill="'+c+'"/>'
 +T(x+w+8,y+19,val,17,"#0f172a","start");}
function g9calc(st,s){const a=st.a,b=st.b;let r;
 if(s.f==="div")r=b===0?NaN:a/b;else if(s.f==="mul"||s.f==="mul2")r=a*b;
 else if(s.f==="add")r=a+b;else if(s.f==="sub")r=a-b;
 else if(s.f==="pct")r=b===0?NaN:a/b*100;else if(s.f==="pctof")r=a*b/100;
 else if(s.f==="mul10")r=a*b*10;else r=a;
 const fa=(a-s.amin)/Math.max(1e-9,(s.amax-s.amin)),fb=(b-s.bmin)/Math.max(1e-9,(s.bmax-s.bmin));
 let svg=g9bg("#eff6ff","#bfdbfe")+g9particles(6+fa*20+fb*14,"#38bdf8")
  +g9bar(60,74,380,fa,"#0284c7",s.al,g9fmt(a)+s.au)
  +g9bar(60,140,380,fb,"#d97706",s.bl,g9fmt(b)+s.bu)
  +'<rect x="150" y="196" width="340" height="58" rx="18" fill="#065f46"/>'
  +T(320,233,s.rl+" = "+g9fmt(r)+s.ru,23,"#ffffff");
 return {svg:W(svg),msg:s.msg+" النتيجة الآن: "+s.rl+" = "+g9fmt(r)+s.ru+". غيّر القيم بالمنزلقين أو اسحب على المسرح وقارن."};}
function g9state(st,s){const v=st.v;let stage=s.stages[0];
 s.stages.forEach(function(x){if(v>=x[0])stage=x;});
 const frac=(v-s.min)/Math.max(1e-9,(s.max-s.min));
 let svg=g9bg("#fefce8","#fde68a")+g9particles(4+frac*46,"#f59e0b")
  +'<circle cx="320" cy="128" r="'+(38+frac*52)+'" fill="#38bdf8" opacity="0.85"/>'
  +T(320,136,g9fmt(v)+s.unit,24,"#0c4a6e")
  +g9bar(90,222,380,frac,"#059669",s.label,g9fmt(v)+s.unit)
  +label(320,44,stage[1]);
 return {svg:W(svg),msg:stage[2]+" القيمة الآن: "+g9fmt(v)+s.unit+". حرّك المنزلق أو اسحب على المسرح ولاحظ التغير."};}
function g9choice(st,s){const idx=Math.max(0,s.opts.findIndex(function(o){return o[0]===st.sel;}));
 const opt=s.opts[idx]||s.opts[0];let svg=g9bg("#fdf4ff","#f5d0fe");
 s.opts.forEach(function(o,i){const x=110+i*(420/Math.max(1,s.opts.length-1||1));
  const on=i===idx;
  svg+='<circle cx="'+x+'" cy="'+(150-(o[2]||50)*0.7)+'" r="'+(on?40:30)+'" fill="'+(on?"#9333ea":"#c4b5fd")+'" stroke="#581c87" stroke-width="'+(on?5:2)+'"/>'
   +T(x,238,o[0],15,on?"#581c87":"#475569");});
 svg+=label(320,42,opt[0]);
 return {svg:W(svg),msg:opt[1]+" اضغط خيارًا آخر وقارن بينها."};}
function g9compare(st,s){const idx=Math.max(0,s.opts.findIndex(function(o){return o[0]===st.sel;}));
 const opt=s.opts[idx]||s.opts[0];const max=Math.max.apply(null,s.opts.map(function(o){return o[1];}).concat([1]));
 let svg=g9bg("#ecfeff","#a5f3fc");
 s.opts.forEach(function(o,i){svg+=g9bar(50,52+i*56,360,o[1]/max,i===idx?"#0891b2":"#94a3b8",o[0],g9fmt(o[1])+o[2]);});
 return {svg:W(svg),msg:opt[3]+" القيمة: "+g9fmt(opt[1])+opt[2]+". اضغط خيارًا آخر وقارن الأعمدة."};}
function g9toggle(st,s){const keys=["t0","t1","t2"];const missing=[];
 let svg=g9bg("#f0fdf4","#bbf7d0");
 s.items.forEach(function(it,i){const on=!!st[keys[i]];if(!on)missing.push(it[0]);
  const x=130+i*190;
  svg+='<rect x="'+(x-78)+'" y="84" width="156" height="110" rx="20" fill="'+(on?"#16a34a":"#cbd5e1")+'"/>'
   +T(x,128,on?"✔":"✘",38,"#ffffff")+T(x,172,it[0],17,"#ffffff");});
 const ok=missing.length===0;
 svg+=label(320,44,ok?"اكتملت الشروط ✔":"شروط ناقصة: "+missing.length);
 return {svg:W(svg),msg:ok?s.ok:(s.fail+missing.join("، ")+". فعّل الأزرار أسفل المسرح ولاحظ النتيجة.")};}
function g9steps(st,s){const i=clamp(st.step,0,s.steps.length-1);const cur=s.steps[i];
 let svg=g9bg("#fff7ed","#fed7aa")+g9particles(8+i*10,"#fb923c");
 s.steps.forEach(function(x,j){const cx=90+j*(460/Math.max(1,s.steps.length-1||1));
  svg+='<circle cx="'+cx+'" cy="150" r="'+(j===i?42:30)+'" fill="'+(j<=i?"#ea580c":"#e2e8f0")+'"/>'
   +T(cx,158,String(j+1),24,j<=i?"#ffffff":"#64748b");});
 svg+=label(320,52,cur[0]);
 return {svg:W(svg),msg:"الخطوة "+(i+1)+" من "+s.steps.length+": "+cur[1]+" اضغط «التالي» للمتابعة أو «ابدأ من جديد»."};}

Object.assign(LABS,{
g9_001:{init:()=>({v:2}),controls:[{k:'v',label:"الدقة المطلوبة",min:1,max:5,step:0.5,unit:" مستوى"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "الدقة المطلوبة", "min": 1, "max": 5, "unit": " مستوى", "stages": [[1, "تقدير بالعين", "التقدير يكفي لمعرفة تقريبية، لكنه لا يصلح لبناء أو تجربة علمية."], [2, "مسطرة عادية", "المسطرة تقيس الأطوال المدرسية بدقة مليمتر واحد تقريبًا."], [3, "قدمة ذات ورنية", "القدمة تقيس الأقطار الصغيرة بدقة 0.1 مليمتر."], [4, "ميكرومتر", "الميكرومتر يقيس سمك سلك أو ورقة بدقة 0.01 مليمتر."], [5, "ساعة ذرية / GPS", "القياسات الفائقة الدقة تحتاج أجهزة إلكترونية وذرية كما في تحديد المواقع."]]});}},
g9_002:{init:()=>({a:3,b:3}),controls:[{k:'a',label:"طول الضلع",min:1,max:10,unit:" سم"},{k:'b',label:"طول الضلع مرة أخرى",min:1,max:10,unit:" سم"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "طول الضلع", "amin": 1, "amax": 10, "au": " سم", "bl": "طول الضلع مرة أخرى", "bmin": 1, "bmax": 10, "bu": " سم", "f": "mul2", "rl": "مساحة الوجه", "ru": " سم²", "msg": "مساحة الوجه = الضلع × الضلع، والحجم = الضلع × الضلع × الضلع. لاحظ أن الحجم يكبر أسرع بكثير من الطول."});}},
g9_003:{init:()=>({a:30,b:15}),controls:[{k:'a',label:"الزمن الكلي",min:10,max:60,unit:" ثانية"},{k:'b',label:"عدد التأرجحات",min:5,max:30,unit:" تأرجح"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الزمن الكلي", "amin": 10, "amax": 60, "au": " ثانية", "bl": "عدد التأرجحات", "bmin": 5, "bmax": 30, "bu": " تأرجح", "f": "div", "rl": "الزمن الدوري", "ru": " ثانية", "msg": "الزمن الدوري = الزمن الكلي ÷ عدد التأرجحات. قياس تأرجحات كثيرة معًا يقلل أثر خطأ رد الفعل."});}},
g9_004:{init:()=>({a:100,b:20}),controls:[{k:'a',label:"المسافة",min:10,max:200,unit:" متر"},{k:'b',label:"الزمن",min:2,max:50,unit:" ثانية"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "المسافة", "amin": 10, "amax": 200, "au": " متر", "bl": "الزمن", "bmin": 2, "bmax": 50, "bu": " ثانية", "f": "div", "rl": "السرعة", "ru": " م/ث", "msg": "السرعة = المسافة ÷ الزمن. كلما قطعت مسافة أكبر في زمن أقل زادت السرعة."});}},
g9_005:{init:()=>({v:8}),controls:[{k:'v',label:"السرعة",min:0,max:20,step:0.5,unit:" م/ث"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "السرعة", "min": 0, "max": 20, "unit": " م/ث", "stages": [[0, "جسم ساكن", "خط أفقي في منحنى المسافة والزمن يعني أن المسافة لا تتغير: الجسم ساكن."], [1, "حركة بطيئة", "ميل صغير يعني سرعة صغيرة: المسافة تزيد ببطء مع الزمن."], [8, "حركة أسرع", "كلما زاد ميل الخط زادت السرعة."], [15, "حركة سريعة جدًا", "ميل حاد يعني أن الجسم يقطع مسافة كبيرة في زمن قصير."]]});}},
g9_006:{init:()=>({a:25,b:5}),controls:[{k:'a',label:"السرعة النهائية",min:0,max:40,unit:" م/ث"},{k:'b',label:"السرعة الابتدائية",min:0,max:40,unit:" م/ث"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "السرعة النهائية", "amin": 0, "amax": 40, "au": " م/ث", "bl": "السرعة الابتدائية", "bmin": 0, "bmax": 40, "bu": " م/ث", "f": "sub", "rl": "تغير السرعة", "ru": " م/ث", "msg": "التسارع = تغير السرعة ÷ الزمن. إذا كانت النهائية أكبر فالجسم يتسارع، وإذا كانت أصغر فهو يتباطأ."});}},
g9_007:{init:()=>({a:30,b:6}),controls:[{k:'a',label:"تغير السرعة",min:5,max:60,unit:" م/ث"},{k:'b',label:"الزمن",min:1,max:20,unit:" ثانية"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "تغير السرعة", "amin": 5, "amax": 60, "au": " م/ث", "bl": "الزمن", "bmin": 1, "bmax": 20, "bu": " ثانية", "f": "div", "rl": "التسارع", "ru": " م/ث²", "msg": "التسارع = تغير السرعة ÷ الزمن. تذكّر: اكتب القانون، عوّض بالأرقام مع الوحدات، ثم احسب."});}},
g9_008:{init:()=>({a:60,b:10}),controls:[{k:'a',label:"الكتلة",min:10,max:100,unit:" كجم"},{k:'b',label:"شدة الجاذبية",min:2,max:25,unit:" نيوتن/كجم"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الكتلة", "amin": 10, "amax": 100, "au": " كجم", "bl": "شدة الجاذبية", "bmin": 2, "bmax": 25, "bu": " نيوتن/كجم", "f": "mul", "rl": "الوزن", "ru": " نيوتن", "msg": "الوزن = الكتلة × شدة مجال الجاذبية. على الأرض الجاذبية نحو 10 نيوتن/كجم، وعلى القمر نحو 1.6 فقط."});}},
g9_009:{init:()=>({a:200,b:100}),controls:[{k:'a',label:"الكتلة",min:10,max:500,unit:" جم"},{k:'b',label:"الحجم",min:10,max:500,unit:" سم³"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الكتلة", "amin": 10, "amax": 500, "au": " جم", "bl": "الحجم", "bmin": 10, "bmax": 500, "bu": " سم³", "f": "div", "rl": "الكثافة", "ru": " جم/سم³", "msg": "الكثافة = الكتلة ÷ الحجم. إذا كانت أقل من كثافة الماء طفا الجسم، وإذا كانت أكبر غاص."});}},
g9_010:{init:()=>({v:25}),controls:[{k:'v',label:"درجة الحرارة",min:-20,max:120,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "درجة الحرارة", "min": -20, "max": 120, "unit": " °س", "stages": [[-20, "صلب (جليد)", "في الحالة الصلبة الجزيئات متراصة تهتز في أماكنها وللجسم شكل وحجم ثابتان."], [0, "ينصهر", "عند الصفر يبدأ الجليد بالانصهار ويتحول إلى سائل."], [25, "سائل (ماء)", "في السائل الجزيئات متقاربة لكنها تنزلق فوق بعضها، فله حجم ثابت وشكل الإناء."], [100, "يغلي ويتبخر", "عند 100 درجة يغلي الماء ويتحول إلى بخار تنتشر جزيئاته في كل الاتجاهات."], [120, "غاز (بخار)", "في الغاز الجزيئات متباعدة سريعة الحركة، فلا شكل ولا حجم ثابتان."]]});}},
g9_011:{init:()=>({v:3}),controls:[{k:'v',label:"الطاقة الحرارية",min:1,max:10,step:0.5,unit:" مستوى"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "الطاقة الحرارية", "min": 1, "max": 10, "unit": " مستوى", "stages": [[1, "جزيئات بطيئة متراصة", "في الصلب تهتز الجزيئات حول مواضع ثابتة بقوى جذب قوية بينها."], [4, "جزيئات تنزلق", "في السائل تضعف قوى الجذب فتنزلق الجزيئات فوق بعضها مع بقائها متقاربة."], [7, "جزيئات سريعة متباعدة", "في الغاز تتغلب الطاقة الحركية على قوى الجذب فتنطلق الجزيئات بحرية."], [10, "طاقة قصوى", "كلما زادت الطاقة الحرارية زادت سرعة الجزيئات وضغط الغاز على جدران إنائه."]]});}},
g9_012:{init:()=>({sel:"صلبة"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["صلبة", "سائلة", "غازية"]}],draw(st){return g9compare(st,{"opts": [["صلبة", 90, "٪", "قوى جذب قوية جدًا تبقي الجزيئات في مواضع ثابتة، لذلك الصلب صعب الضغط وله شكل ثابت."], ["سائلة", 55, "٪", "قوى جذب متوسطة تبقي الجزيئات متقاربة لكنها تسمح لها بالانزلاق، فالسائل يجري ويصعب ضغطه."], ["غازية", 10, "٪", "قوى جذب ضعيفة جدًا والجزيئات متباعدة، لذلك الغاز سهل الضغط وينتشر بسرعة."]]});}},
g9_013:{init:()=>({a:5,b:5}),controls:[{k:'a',label:"درجة الحرارة النسبية",min:1,max:10,unit:" مستوى"},{k:'b',label:"الحجم",min:1,max:10,unit:" لتر"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "درجة الحرارة النسبية", "amin": 1, "amax": 10, "au": " مستوى", "bl": "الحجم", "bmin": 1, "bmax": 10, "bu": " لتر", "f": "div", "rl": "الضغط النسبي", "ru": " وحدة", "msg": "ضغط الغاز يزداد بزيادة الحرارة وبنقصان الحجم، لأن تصادمات الجزيئات بالجدران تصبح أكثر وأقوى."});}},
g9_014:{init:()=>({v:20}),controls:[{k:'v',label:"درجة الحرارة",min:0,max:200,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "درجة الحرارة", "min": 0, "max": 200, "unit": " °س", "stages": [[0, "طول عادي", "عند الحرارة المنخفضة تهتز الجزيئات ببطء ويكون طول القضيب في حده الأدنى."], [50, "يبدأ التمدد", "ازدياد اهتزاز الجزيئات يدفعها لبعضها فيزداد طول القضيب قليلًا."], [120, "تمدد واضح", "التمدد يزداد مع الحرارة، لذلك تُترك فجوات بين قضبان السكك الحديدية."], [200, "تمدد كبير", "المعادن تتمدد بمقادير مختلفة؛ فالألمنيوم يتمدد أكثر من الحديد عند التسخين نفسه."]]});}},
g9_015:{init:()=>({v:37}),controls:[{k:'v',label:"درجة الحرارة",min:-10,max:110,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "درجة الحرارة", "min": -10, "max": 110, "unit": " °س", "stages": [[-10, "تحت الصفر", "درجات تحت الصفر تعني أبرد من تجمد الماء، كما في الثلاجات العميقة."], [0, "تجمد الماء", "الصفر المئوي هو درجة تجمد الماء وانصهار الجليد."], [37, "حرارة جسم الإنسان", "حرارة الجسم الطبيعية نحو 37 درجة مئوية."], [60, "ماء ساخن", "ماء بهذه الحرارة قد يحرق الجلد عند لمسه."], [100, "غليان الماء", "المئة المئوية هي درجة غليان الماء عند الضغط الجوي العادي."]]});}},
g9_016:{init:()=>({a:5,b:2}),controls:[{k:'a',label:"حجم مستودع السائل",min:1,max:10,unit:" وحدة"},{k:'b',label:"قطر الأنبوب الرفيع",min:1,max:10,unit:" وحدة"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "حجم مستودع السائل", "amin": 1, "amax": 10, "au": " وحدة", "bl": "قطر الأنبوب الرفيع", "bmin": 1, "bmax": 10, "bu": " وحدة", "f": "div", "rl": "الحساسية النسبية", "ru": " وحدة", "msg": "كلما كبر المستودع وصغُر قطر الأنبوب ازدادت حساسية الميزان، لكن مداه يقل. التصميم الجيد يوازن بين الحساسية والمدى."});}},
g9_017:{init:()=>({sel:"مصباح كهربائي"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["مصباح كهربائي", "محرك سيارة", "سد مائي", "خلية شمسية"]}],draw(st){return g9choice(st,{"opts": [["مصباح كهربائي", "الطاقة الكهربائية تتحول إلى طاقة ضوئية وحرارية؛ والضوء هو المفيد والحرارة ضائعة غالبًا.", 70], ["محرك سيارة", "الطاقة الكيميائية في الوقود تتحول إلى طاقة حركية وحرارية وصوتية.", 35], ["سد مائي", "طاقة وضع الماء المرتفع تتحول إلى طاقة حركية ثم كهربائية في المولد.", 85], ["خلية شمسية", "الطاقة الضوئية من الشمس تتحول مباشرة إلى طاقة كهربائية.", 22]]});}},
g9_018:{init:()=>({sel:"مصباح LED"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["مصباح LED", "مصباح متوهج", "سخان شمسي", "محرك بنزين"]}],draw(st){return g9compare(st,{"opts": [["مصباح LED", 85, "٪", "يحول معظم الكهرباء إلى ضوء وقليلًا إلى حرارة، لذلك يوفر الطاقة."], ["مصباح متوهج", 10, "٪", "معظم طاقته حرارة ضائعة وضوؤه قليل، لذلك استُبدل بمصابيح أكفأ."], ["سخان شمسي", 70, "٪", "يمتص حرارة الشمس لتسخين الماء بكفاءة جيدة وبلا وقود."], ["محرك بنزين", 30, "٪", "جزء صغير من طاقة الوقود يصبح حركة والباقي حرارة ضائعة."]]});}},
g9_019:{init:()=>({a:500,b:40}),controls:[{k:'a',label:"الطاقة الداخلة",min:100,max:1000,unit:" جول"},{k:'b',label:"الكفاءة",min:10,max:90,unit:" ٪"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الطاقة الداخلة", "amin": 100, "amax": 1000, "au": " جول", "bl": "الكفاءة", "bmin": 10, "bmax": 90, "bu": " ٪", "f": "pctof", "rl": "الطاقة المفيدة", "ru": " جول", "msg": "الطاقة لا تفنى ولا تُستحدث: الداخلة = المفيدة + الضائعة. جرّب كفاءات مختلفة ولاحظ أن المجموع ثابت."});}},
g9_020:{init:()=>({a:10,b:20}),controls:[{k:'a',label:"الكتلة",min:1,max:50,unit:" كجم"},{k:'b',label:"الارتفاع",min:1,max:50,unit:" متر"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الكتلة", "amin": 1, "amax": 50, "au": " كجم", "bl": "الارتفاع", "bmin": 1, "bmax": 50, "bu": " متر", "f": "mul10", "rl": "طاقة الوضع", "ru": " جول", "msg": "طاقة الوضع = الكتلة × الجاذبية (10) × الارتفاع. وطاقة الحركة = نصف الكتلة × مربع السرعة."});}},
g9_021:{init:()=>({sel:"رافعة سريعة"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["رافعة سريعة", "عامل قوي", "مصباح LED", "غلاية كهربائية"]}],draw(st){return g9compare(st,{"opts": [["رافعة سريعة", 1000, " واط", "تنجز الشغل نفسه في زمن قصير فقدرتها كبيرة."], ["عامل قوي", 200, " واط", "يرفع الحمل في زمن أطول فقدرته أقل رغم إنجاز الشغل نفسه."], ["مصباح LED", 10, " واط", "يستهلك طاقة قليلة كل ثانية فقدرته صغيرة."], ["غلاية كهربائية", 2000, " واط", "تحول طاقة كبيرة كل ثانية لتسخين الماء بسرعة."]]});}},
g9_022:{init:()=>({a:1000,b:10}),controls:[{k:'a',label:"القدرة",min:100,max:3000,unit:" واط"},{k:'b',label:"الزمن",min:1,max:60,unit:" ثانية"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "القدرة", "amin": 100, "amax": 3000, "au": " واط", "bl": "الزمن", "bmin": 1, "bmax": 60, "bu": " ثانية", "f": "mul", "rl": "الطاقة", "ru": " جول", "msg": "الطاقة = القدرة × الزمن. وفي فاتورة الكهرباء تُقاس الطاقة بالكيلوواط ساعة: قدرة بالكيلوواط × زمن بالساعة."});}},
g9_023:{init:()=>({sel:"النحاس"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["النحاس", "الألمنيوم", "الحديد", "الخشب والبلاستيك"]}],draw(st){return g9compare(st,{"opts": [["النحاس", 95, "٪", "موصل ممتاز للحرارة، لذلك تصنع منه قواعد القدور."], ["الألمنيوم", 80, "٪", "موصل جيد وخفيف، يستخدم في القدور وأغطية التبريد."], ["الحديد", 45, "٪", "موصل متوسط أبطأ من النحاس والألمنيوم."], ["الخشب والبلاستيك", 5, "٪", "عوازل رديئة التوصيل، لذلك تصنع منها مقابض القدور."]]});}},
g9_024:{init:()=>({v:60}),controls:[{k:'v',label:"حرارة القاع",min:20,max:100,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "حرارة القاع", "min": 20, "max": 100, "unit": " °س", "stages": [[20, "لا تيارات", "عند تساوي الحرارة لا توجد تيارات حمل تذكر."], [45, "تيارات بطيئة", "الماء الساخن يتمدد وتقل كثافته فيصعد، والبارد الأكثف ينزل مكانه."], [75, "تيارات قوية", "كلما زاد فرق الحرارة قويت تيارات الحمل وانتقلت الحرارة أسرع."], [100, "غليان وخلط كامل", "عند الغليان تختلط طبقات الماء كلها بتيارات الحمل القوية."]]});}},
g9_025:{init:()=>({sel:"أسود غير لامع"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["أسود غير لامع", "أبيض", "فضي لامع", "رمادي"]}],draw(st){return g9compare(st,{"opts": [["أسود غير لامع", 95, "٪", "يمتص الإشعاع ويشعه بأكبر قدر، لذلك تسخن الأسطح السوداء في الشمس بسرعة."], ["أبيض", 45, "٪", "يعكس جزءًا كبيرًا من الإشعاع فيسخن ببطء، لذلك تدهن البيوت الحارة بالأبيض."], ["فضي لامع", 10, "٪", "يعكس معظم الإشعاع ويشع قليلًا، لذلك تستخدمه الترمسات والبطانيات الحرارية."], ["رمادي", 65, "٪", "امتصاصه وإشعاعه متوسطان بين الأسود والأبيض."]]});}},
g9_026:{init:()=>({t0:false,t1:false,t2:false}),controls:[{k:'t0',label:"عزل الجدران",type:'toggle',on:"🧱 جدران معزولة",off:"🧱 جدران بلا عزل"},{k:'t1',label:"زجاج مزدوج",type:'toggle',on:"🪟 زجاج مزدوج",off:"🪟 زجاج مفرد"},{k:'t2',label:"سطح أبيض عاكس",type:'toggle',on:"🏠 سطح أبيض",off:"🏠 سطح داكن"}],actions:[{label:'✔ فعّل الكل',do(st){st.t0=st.t1=st.t2=true;}},{label:'↺ أعد الضبط',do(st){st.t0=st.t1=st.t2=false;}}],draw(st){return g9toggle(st,{"items": [["عزل الجدران", "🧱 جدران معزولة", "🧱 جدران بلا عزل"], ["زجاج مزدوج", "🪟 زجاج مزدوج", "🪟 زجاج مفرد"], ["سطح أبيض عاكس", "🏠 سطح أبيض", "🏠 سطح داكن"]], "ok": "بيت معزول جيدًا: قلّ فقد الحرارة بالتوصيل والحمل والإشعاع، فانخفض استهلاك التكييف والتدفئة.", "fail": "ما زال البيت يفقد حرارة. الشرط الناقص: "});}},
g9_027:{init:()=>({sel:"النفط والغاز"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["النفط والغاز", "الطاقة الشمسية", "طاقة الرياح", "الطاقة المائية"]}],draw(st){return g9choice(st,{"opts": [["النفط والغاز", "وقود أحفوري ناضب تكون من بقايا كائنات قديمة، وحرقه يطلق ثاني أكسيد الكربون المسبب للاحتباس الحراري.", 90], ["الطاقة الشمسية", "مصدر متجدد لا ينضب ولا يلوث أثناء التشغيل، لكنه يعتمد على سطوع الشمس ويحتاج تخزينًا لليل.", 60], ["طاقة الرياح", "متجددة ونظيفة، لكن إنتاجها يتغير بتغير سرعة الرياح وتحتاج مواقع مناسبة.", 45], ["الطاقة المائية", "متجددة وموثوقة من السدود، لكن بناء السدود يغير البيئة النهرية ويحتاج أماكن خاصة.", 70]]});}},
g9_028:{init:()=>({a:10,b:800}),controls:[{k:'a',label:"مساحة اللوح",min:1,max:20,unit:" م²"},{k:'b',label:"شدة الإشعاع الشمسي",min:100,max:1000,unit:" واط/م²"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "مساحة اللوح", "amin": 1, "amax": 20, "au": " م²", "bl": "شدة الإشعاع الشمسي", "bmin": 100, "bmax": 1000, "bu": " واط/م²", "f": "mul", "rl": "القدرة الشمسية الساقطة", "ru": " واط", "msg": "القدرة الساقطة = المساحة × شدة الإشعاع، ولا يتحول منها إلى كهرباء إلا جزء بحسب كفاءة اللوح."});}},
g9_029:{init:()=>({a:300,b:1000}),controls:[{k:'a',label:"الطاقة المفيدة",min:10,max:900,unit:" جول"},{k:'b',label:"الطاقة الداخلة",min:100,max:1000,unit:" جول"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الطاقة المفيدة", "amin": 10, "amax": 900, "au": " جول", "bl": "الطاقة الداخلة", "bmin": 100, "bmax": 1000, "bu": " جول", "f": "pct", "rl": "الكفاءة", "ru": " ٪", "msg": "الكفاءة = الطاقة المفيدة ÷ الطاقة الداخلة × 100٪. لا يمكن أن تتجاوز 100٪ لأن الطاقة لا تُستحدث."});}},
g9_030:{init:()=>({v:30}),controls:[{k:'v',label:"زاوية السقوط",min:0,max:80,step:1,unit:" درجة"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "زاوية السقوط", "min": 0, "max": 80, "unit": " درجة", "stages": [[0, "سقوط عمودي", "الشعاع العمودي ينعكس على نفسه وزاوية الانعكاس صفر."], [20, "انعكاس منتظم", "زاوية الانعكاس تساوي زاوية السقوط دائمًا على السطح الأملس."], [45, "انعكاس بزاوية 45", "الشعاع المنعكس يبتعد عن العمود بالزاوية نفسها على الجهة الأخرى."], [80, "سقوط مائل جدًا", "مهما مالت زاوية السقوط بقي قانون الانعكاس: الزاويتان متساويتان."]]});}},
g9_031:{init:()=>({v:40}),controls:[{k:'v',label:"زاوية السقوط في الهواء",min:0,max:80,step:1,unit:" درجة"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "زاوية السقوط في الهواء", "min": 0, "max": 80, "unit": " درجة", "stages": [[0, "دخول عمودي", "الشعاع العمودي يدخل الماء دون انحراف لكن سرعته تقل."], [25, "انكسار نحو العمود", "عند دخول الضوء وسطًا أكثف كالماء ينكسر مقتربًا من العمود."], [50, "انحراف أكبر", "كلما زادت زاوية السقوط زاد مقدار الانحراف عند السطح."], [80, "سقوط مائل جدًا", "الشعاع ينكسر بشدة نحو العمود داخل الماء لأن سرعته فيه أقل."]]});}},
g9_032:{init:()=>({v:30}),controls:[{k:'v',label:"زاوية السقوط داخل الزجاج",min:0,max:80,step:1,unit:" درجة"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "زاوية السقوط داخل الزجاج", "min": 0, "max": 80, "unit": " درجة", "stages": [[0, "يخرج دون انحراف", "الشعاع العمودي يخرج من الزجاج إلى الهواء مستقيمًا."], [25, "ينكسر مبتعدًا عن العمود", "عند الخروج إلى الهواء يبتعد الشعاع عن العمود."], [42, "الزاوية الحرجة", "عند الزاوية الحرجة ينكسر الشعاع بمحاذاة السطح تمامًا."], [60, "انعكاس داخلي كلي", "بعد الزاوية الحرجة لا يخرج الضوء بل ينعكس كليًا داخل الزجاج كأنه مرآة."]]});}},
g9_033:{init:()=>({v:30}),controls:[{k:'v',label:"بعد الجسم عن العدسة",min:5,max:60,step:1,unit:" سم"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "بعد الجسم عن العدسة", "min": 5, "max": 60, "unit": " سم", "stages": [[5, "أقرب من البؤرة: صورة مكبرة معتدلة", "عندما يكون الجسم بين العدسة وبؤرتها تتكون صورة تقديرية مكبرة معتدلة، كما في العدسة المكبرة."], [15, "عند البؤرة تقريبًا", "الأشعة تخرج متوازية ولا تتكون صورة واضحة على حائل."], [25, "بين البؤرة وضعفها: صورة مكبرة مقلوبة", "تتكون صورة حقيقية مكبرة مقلوبة، كما في جهاز العرض."], [45, "أبعد من ضعف البؤرة: صورة مصغرة مقلوبة", "تتكون صورة حقيقية مصغرة مقلوبة، كما في الكاميرا والعين."]]});}},
g9_034:{init:()=>({a:30,b:10}),controls:[{k:'a',label:"الشحنة الكهربائية",min:1,max:100,unit:" كولوم"},{k:'b',label:"الزمن",min:1,max:50,unit:" ثانية"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الشحنة الكهربائية", "amin": 1, "amax": 100, "au": " كولوم", "bl": "الزمن", "bmin": 1, "bmax": 50, "bu": " ثانية", "f": "div", "rl": "شدة التيار", "ru": " أمبير", "msg": "شدة التيار = الشحنة ÷ الزمن. التيار هو معدل تدفق الشحنات في الدائرة."});}},
g9_035:{init:()=>({a:120,b:10}),controls:[{k:'a',label:"الطاقة المنقولة",min:10,max:500,unit:" جول"},{k:'b',label:"الشحنة",min:1,max:50,unit:" كولوم"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الطاقة المنقولة", "amin": 10, "amax": 500, "au": " جول", "bl": "الشحنة", "bmin": 1, "bmax": 50, "bu": " كولوم", "f": "div", "rl": "فرق الجهد", "ru": " فولت", "msg": "فرق الجهد = الطاقة ÷ الشحنة. القوة الدافعة للبطارية هي الطاقة التي تعطيها لكل كولوم يمر فيها."});}},
g9_036:{init:()=>({a:12,b:5}),controls:[{k:'a',label:"فرق الجهد",min:1,max:240,unit:" فولت"},{k:'b',label:"شدة التيار",min:1,max:20,unit:" أمبير"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "فرق الجهد", "amin": 1, "amax": 240, "au": " فولت", "bl": "شدة التيار", "bmin": 1, "bmax": 20, "bu": " أمبير", "f": "mul", "rl": "القدرة الكهربائية", "ru": " واط", "msg": "القدرة الكهربائية = فرق الجهد × شدة التيار، والطاقة = القدرة × الزمن."});}},
g9_037:{init:()=>({a:12,b:4}),controls:[{k:'a',label:"فرق الجهد",min:1,max:24,unit:" فولت"},{k:'b',label:"المقاومة",min:1,max:24,unit:" أوم"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "فرق الجهد", "amin": 1, "amax": 24, "au": " فولت", "bl": "المقاومة", "bmin": 1, "bmax": 24, "bu": " أوم", "f": "div", "rl": "شدة التيار", "ru": " أمبير", "msg": "قانون أوم: التيار = فرق الجهد ÷ المقاومة. كلما زادت المقاومة قل التيار عند الجهد نفسه."});}},
g9_038:{init:()=>({a:10,b:5}),controls:[{k:'a',label:"طول السلك",min:1,max:20,unit:" متر"},{k:'b',label:"مساحة مقطع السلك",min:1,max:20,unit:" وحدة"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "طول السلك", "amin": 1, "amax": 20, "au": " متر", "bl": "مساحة مقطع السلك", "bmin": 1, "bmax": 20, "bu": " وحدة", "f": "div", "rl": "المقاومة النسبية", "ru": " وحدة", "msg": "مقاومة السلك تزداد بطوله وتقل بزيادة سمكه، وتتوقف أيضًا على مادته وحرارته."});}},
g9_039:{init:()=>({v:25}),controls:[{k:'v',label:"درجة الحرارة",min:-20,max:120,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "درجة الحرارة", "min": -20, "max": 120, "unit": " °س", "stages": [[-20, "حالة صلبة", "الجسيمات متراصة تهتز في أماكنها، وللمادة شكل وحجم ثابتان."], [0, "انصهار", "عند درجة الانصهار تتحول المادة الصلبة إلى سائلة باكتساب الطاقة."], [40, "حالة سائلة", "الجسيمات متقاربة تنزلق فوق بعضها، فللسائل حجم ثابت وشكل الإناء."], [100, "غليان وتبخر", "عند الغليان تتحول المادة إلى غاز تنتشر جسيماته في كل الاتجاهات."]]});}},
g9_040:{init:()=>({sel:"رمل وماء"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["رمل وماء", "ملح ذائب في ماء", "حبر ملون", "زيت وماء"]}],draw(st){return g9choice(st,{"opts": [["رمل وماء", "الترشيح: يمر الماء من ورقة الترشيح ويبقى الرمل غير الذائب فوقها.", 80], ["ملح ذائب في ماء", "التبخير أو التبلور: يتبخر الماء ويبقى الملح بلورات نقية.", 75], ["حبر ملون", "الكروماتوجرافيا: تنفصل الأصباغ بحسب ذوبانها وسرعة حركتها على الورق.", 65], ["زيت وماء", "قمع الفصل: سائلان لا يمتزجان مختلفا الكثافة فينفصلان طبقتين.", 70]]});}},
g9_041:{init:()=>({sel:"غاز الأكسجين O₂"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["غاز الأكسجين O₂", "الماء H₂O", "الحديد Fe", "ثاني أكسيد الكربون CO₂"]}],draw(st){return g9choice(st,{"opts": [["غاز الأكسجين O₂", "عنصر: جزيئاته من ذرتي أكسجين متماثلتين، ولا يمكن تفكيكه إلى مواد أبسط كيميائيًا.", 60], ["الماء H₂O", "مركب: جزيئاته من ذرتي هيدروجين وذرة أكسجين مرتبطتين كيميائيًا بنسبة ثابتة.", 80], ["الحديد Fe", "عنصر فلزي ذراته متماثلة متراصة في بنية بلورية.", 90], ["ثاني أكسيد الكربون CO₂", "مركب من ذرة كربون وذرتي أكسجين، وخصائصه تختلف تمامًا عن عنصريه.", 70]]});}},
g9_042:{init:()=>({a:6,b:6}),controls:[{k:'a',label:"عدد البروتونات",min:1,max:20,unit:" بروتون"},{k:'b',label:"عدد النيوترونات",min:0,max:24,unit:" نيوترون"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "عدد البروتونات", "amin": 1, "amax": 20, "au": " بروتون", "bl": "عدد النيوترونات", "bmin": 0, "bmax": 24, "bu": " نيوترون", "f": "add", "rl": "العدد الكتلي", "ru": " وحدة", "msg": "العدد الذري = عدد البروتونات ويحدد العنصر، والعدد الكتلي = البروتونات + النيوترونات. الإلكترونات في ذرة متعادلة تساوي البروتونات."});}},
g9_043:{init:()=>({v:11}),controls:[{k:'v',label:"العدد الذري",min:1,max:20,step:0.5,unit:" بروتون"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "العدد الذري", "min": 1, "max": 20, "unit": " بروتون", "stages": [[1, "الهيدروجين: 1", "إلكترون واحد في المستوى الأول الذي يتسع لإلكترونين كحد أقصى."], [6, "الكربون: 2,4", "المستوى الأول ممتلئ بإلكترونين، وفي الثاني أربعة إلكترونات."], [11, "الصوديوم: 2,8,1", "إلكترون وحيد في المستوى الخارجي يجعل الصوديوم شديد النشاط ويفقده بسهولة."], [18, "الأرجون: 2,8,8", "مستوى خارجي ممتلئ بثمانية إلكترونات، لذلك الغازات النبيلة خاملة لا تتفاعل."]]});}},
g9_044:{init:()=>({sel:"الفلزات القلوية (المجموعة 1)"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الفلزات القلوية (المجموعة 1)", "الهالوجينات (المجموعة 17)", "الغازات النبيلة (المجموعة 18)", "الفلزات الانتقالية (الوسط)"]}],draw(st){return g9choice(st,{"opts": [["الفلزات القلوية (المجموعة 1)", "فلزات لينة شديدة النشاط تتفاعل بعنف مع الماء، ونشاطها يزداد بالنزول في المجموعة.", 95], ["الهالوجينات (المجموعة 17)", "لافلزات نشطة تكون أملاحًا مع الفلزات، ونشاطها يقل بالنزول في المجموعة.", 80], ["الغازات النبيلة (المجموعة 18)", "غازات خاملة مستواها الخارجي ممتلئ، تستخدم في المصابيح والبالونات.", 5], ["الفلزات الانتقالية (الوسط)", "فلزات قوية ملونة المركبات، منها الحديد والنحاس، وتستخدم عوامل حفازة.", 50]]});}},
g9_045:{init:()=>({v:11}),controls:[{k:'v',label:"العدد الذري في الدورة الثالثة",min:11,max:18,step:0.5,unit:" عنصر"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "العدد الذري في الدورة الثالثة", "min": 11, "max": 18, "unit": " عنصر", "stages": [[11, "الصوديوم: فلز شديد النشاط", "بداية الدورة فلز قلوي يفقد إلكترونه الخارجي بسهولة."], [13, "الألمنيوم: فلز أقل نشاطًا", "كلما اتجهنا يمينًا قلت الصفة الفلزية تدريجيًا."], [15, "الفوسفور: لافلز", "في يمين الدورة تظهر اللافلزات التي تكسب الإلكترونات أو تشاركها."], [17, "الكلور: لافلز شديد النشاط", "الهالوجينات تكسب إلكترونًا واحدًا لتكمل ثمانيتها."], [18, "الأرجون: غاز نبيل خامل", "نهاية الدورة غاز نبيل ممتلئ المستوى الخارجي فلا يتفاعل."]]});}},
g9_046:{init:()=>({sel:"رابطة أيونية (ملح الطعام)"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["رابطة أيونية (ملح الطعام)", "رابطة تساهمية (الماء)", "رابطة فلزية (الحديد)", "لا رابطة (غاز نبيل)"]}],draw(st){return g9choice(st,{"opts": [["رابطة أيونية (ملح الطعام)", "الصوديوم يفقد إلكترونًا فيصبح أيونًا موجبًا، والكلور يكسبه فيصبح سالبًا، ويتجاذبان كهربائيًا.", 85], ["رابطة تساهمية (الماء)", "ذرات تشارك أزواجًا من الإلكترونات لتكمل مستوياتها الخارجية دون فقد أو كسب كامل.", 70], ["رابطة فلزية (الحديد)", "أيونات فلزية موجبة محاطة ببحر من الإلكترونات الحرة الحركة، فتوصل الكهرباء وتقبل الطرق.", 90], ["لا رابطة (غاز نبيل)", "مستوى خارجي ممتلئ أصلًا، فلا حاجة لفقد أو كسب أو مشاركة إلكترونات.", 5]]});}},
g9_047:{init:()=>({sel:"الماء H₂O"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الماء H₂O", "ثاني أكسيد الكربون CO₂", "ملح الطعام NaCl", "حمض الكبريتيك H₂SO₄"]}],draw(st){return g9choice(st,{"opts": [["الماء H₂O", "ذرتا هيدروجين وذرة أكسجين واحدة؛ الرقم الصغير بعد الرمز يدل على عدد الذرات.", 70], ["ثاني أكسيد الكربون CO₂", "ذرة كربون وذرتا أكسجين، وهو غاز الاحتباس الحراري الرئيس.", 65], ["ملح الطعام NaCl", "أيون صوديوم موجب وأيون كلوريد سالب بنسبة واحد إلى واحد في شبكة بلورية.", 85], ["حمض الكبريتيك H₂SO₄", "ذرتا هيدروجين وذرة كبريت وأربع ذرات أكسجين في جزيء الحمض القوي.", 90]]});}},
g9_048:{init:()=>({sel:"الماس"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["الماس", "الجرافيت", "ملح الطعام", "السيليكا (الرمل)"]}],draw(st){return g9compare(st,{"opts": [["الماس", 100, "٪ صلابة", "شبكة تساهمية عملاقة كل ذرة كربون مرتبطة بأربع ذرات، فهو أصلب مادة طبيعية ولا يوصل الكهرباء."], ["الجرافيت", 20, "٪ صلابة", "طبقات كربون تنزلق فوق بعضها فيستخدم في أقلام الرصاص، ويوصل الكهرباء بإلكترونات حرة بين الطبقات."], ["ملح الطعام", 55, "٪ صلابة", "شبكة أيونية عملاقة هشة تذوب في الماء ويوصل محلولها ومنصهرها الكهرباء."], ["السيليكا (الرمل)", 85, "٪ صلابة", "شبكة تساهمية عملاقة من السيليكون والأكسجين، صلبة عالية الانصهار لا تذوب في الماء."]]});}},
g9_049:{init:()=>({a:60,b:30}),controls:[{k:'a',label:"حجم الغاز الناتج",min:10,max:200,unit:" سم³"},{k:'b',label:"الزمن",min:5,max:100,unit:" ثانية"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "حجم الغاز الناتج", "amin": 10, "amax": 200, "au": " سم³", "bl": "الزمن", "bmin": 5, "bmax": 100, "bu": " ثانية", "f": "div", "rl": "معدل السرعة", "ru": " سم³/ث", "msg": "معدل سرعة التفاعل = تغير كمية مادة ÷ الزمن، كحجم غاز ناتج أو نقص كتلة المتفاعل في الثانية."});}},
g9_050:{init:()=>({t0:false,t1:false,t2:false}),controls:[{k:'t0',label:"الحرارة",type:'toggle',on:"🔥 تسخين",off:"❄️ تبريد"},{k:'t1',label:"التركيز",type:'toggle',on:"🧪 تركيز عالٍ",off:"💧 تركيز منخفض"},{k:'t2',label:"العامل الحفاز",type:'toggle',on:"✨ عامل حفاز",off:"🚫 بلا حفاز"}],actions:[{label:'✔ فعّل الكل',do(st){st.t0=st.t1=st.t2=true;}},{label:'↺ أعد الضبط',do(st){st.t0=st.t1=st.t2=false;}}],draw(st){return g9toggle(st,{"items": [["الحرارة", "🔥 تسخين", "❄️ تبريد"], ["التركيز", "🧪 تركيز عالٍ", "💧 تركيز منخفض"], ["العامل الحفاز", "✨ عامل حفاز", "🚫 بلا حفاز"]], "ok": "تفاعل سريع جدًا: الحرارة والتركيز والعامل الحفاز زادت التصادمات الفعالة بين الجسيمات.", "fail": "التفاعل أبطأ مما يمكن. العامل الناقص: "});}},
g9_051:{init:()=>({sel:"احتراق الوقود"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["احتراق الوقود", "ذوبان نترات الأمونيوم في الماء", "تعادل حمض وقاعدة", "البناء الضوئي"]}],draw(st){return g9choice(st,{"opts": [["احتراق الوقود", "تفاعل طارد للحرارة: يطلق طاقة حرارية وضوئية إلى الوسط فترتفع حرارته.", 95], ["ذوبان نترات الأمونيوم في الماء", "تفاعل ماص للحرارة: يمتص حرارة من الماء فيبرد، ويستخدم في أكياس التبريد الفورية.", 30], ["تعادل حمض وقاعدة", "تفاعل طارد للحرارة: ترتفع حرارة المحلول عند خلط الحمض بالقاعدة.", 70], ["البناء الضوئي", "تفاعل ماص للطاقة: يمتص طاقة ضوء الشمس ويخزنها في الجلوكوز.", 40]]});}},
g9_052:{init:()=>({sel:"عصير الليمون"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["عصير الليمون", "ماء الجير", "الصودا الكاوية NaOH", "أكسيد النحاس CuO"]}],draw(st){return g9choice(st,{"opts": [["عصير الليمون", "حمض طبيعي: طعمه حامض، ويحمر ورقة عباد الشمس الزرقاء، ويتفاعل مع الكربونات مطلقًا غازًا.", 70], ["ماء الجير", "قلوي: قاعدة ذائبة في الماء، يزرق ورقة عباد الشمس الحمراء ويعكر بغاز ثاني أكسيد الكربون.", 60], ["الصودا الكاوية NaOH", "قلوي قوي أكّال: يذيب الدهون ويستخدم في صناعة الصابون وتنظيف المصارف بحذر شديد.", 95], ["أكسيد النحاس CuO", "قاعدة غير ذائبة: تتفاعل مع الأحماض مكوّنة ملحًا وماء، لكنها ليست قلويًا لأنها لا تذوب.", 50]]});}},
g9_053:{init:()=>({v:7}),controls:[{k:'v',label:"الرقم الهيدروجيني pH",min:0,max:14,step:0.5,unit:""}],drag:{k:'v'},draw(st){return g9state(st,{"label": "الرقم الهيدروجيني pH", "min": 0, "max": 14, "unit": "", "stages": [[0, "حمض قوي جدًا", "أحمر: حمض مركز أكّال كحمض الكبريتيك المركز، خطر شديد."], [3, "حمضي", "برتقالي: كعصير الليمون والخل، محلول حمضي واضح."], [7, "متعادل", "أخضر: الماء النقي متعادل لا حمضي ولا قلوي."], [10, "قلوي", "أزرق: كمحلول الصابون وماء الجير."], [14, "قلوي قوي جدًا", "بنفسجي: صودا كاوية مركزة أكّالة خطرة."]]});}},
g9_054:{init:()=>({v:10}),controls:[{k:'v',label:"حجم القاعدة المضافة",min:0,max:50,step:1,unit:" سم³"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "حجم القاعدة المضافة", "min": 0, "max": 50, "unit": " سم³", "stages": [[0, "حمض فقط", "المحلول حمضي والكاشف أحمر، لم نضف قاعدة بعد."], [15, "بدأ التحييد", "القاعدة تعادل جزءًا من الحمض فيرتفع الرقم الهيدروجيني تدريجيًا."], [25, "نقطة التعادل", "تعادل الحمض والقاعدة تمامًا: ملح وماء فقط والرقم الهيدروجيني 7 والكاشف أخضر."], [40, "قاعدة زائدة", "تجاوزنا التعادل فأصبح المحلول قلويًا والكاشف أزرق."]]});}},
g9_055:{init:()=>({sel:"أكسيد المغنيسيوم MgO"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["أكسيد المغنيسيوم MgO", "ثاني أكسيد الكربون CO₂", "ثاني أكسيد الكبريت SO₂", "أكسيد الكالسيوم CaO"]}],draw(st){return g9choice(st,{"opts": [["أكسيد المغنيسيوم MgO", "أكسيد فلز قاعدي: يعادل الأحماض ويكون محلوله قلويًا خفيفًا.", 60], ["ثاني أكسيد الكربون CO₂", "أكسيد لافلز حمضي: يذوب في الماء مكونًا حمضًا ضعيفًا، وهو غاز الاحتباس الحراري.", 70], ["ثاني أكسيد الكبريت SO₂", "أكسيد لافلز حمضي: من حرق الوقود، يسبب المطر الحمضي الذي يضر المباني والنبات.", 90], ["أكسيد الكالسيوم CaO", "أكسيد فلز قاعدي (الجير الحي): يستخدم لمعادلة حموضة التربة وصناعة الأسمنت.", 75]]});}},
g9_056:{init:()=>({v:1}),controls:[{k:'v',label:"جزيئات الهيدروجين H₂",min:1,max:4,step:0.5,unit:" جزيء"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "جزيئات الهيدروجين H₂", "min": 1, "max": 4, "unit": " جزيء", "stages": [[1, "غير موزونة", "H₂ + O₂ ← H₂O : ذرات الأكسجين غير متساوية في الطرفين."], [2, "موزونة!", "2H₂ + O₂ ← 2H₂O : أربع ذرات هيدروجين وذرتا أكسجين في كل طرف. قانون حفظ الكتلة متحقق."], [3, "زائدة عن الحاجة", "ثلاثة جزيئات هيدروجين تزيد على المطلوب وتختل الموازنة من جديد."], [4, "غير موزونة", "المعاملات يجب أن تكون أصغر أعداد صحيحة تحقق تساوي الذرات."]]});}},
g9_057:{init:()=>({sel:"رمز الحالة (s)"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["رمز الحالة (s)", "رمز الحالة (aq)", "السهم العكسي ⇌", "العامل الحفاز فوق السهم"]}],draw(st){return g9choice(st,{"opts": [["رمز الحالة (s)", "يعني أن المادة صلبة، كما في CaCO₃(s) كربونات الكالسيوم الصلبة.", 60], ["رمز الحالة (aq)", "يعني محلولًا مائيًا: مادة ذائبة في الماء كالأحماض والقلويات المخففة.", 70], ["السهم العكسي ⇌", "يعني تفاعلًا انعكاسيًا يسير في الاتجاهين ويصل إلى اتزان، كتفاعلات كثيرة في الصناعة.", 80], ["العامل الحفاز فوق السهم", "مادة تسرع التفاعل دون أن تُستهلك، وتكتب صيغتها فوق سهم المعادلة.", 75]]});}},
g9_058:{init:()=>({sel:"حمض + قلوي"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["حمض + قلوي", "حمض + فلز", "حمض + كربونات", "ترسيب ملح غير ذائب"]}],draw(st){return g9choice(st,{"opts": [["حمض + قلوي", "تحييد ينتج ملحًا وماء، ويحضر الملح الذائب بالمعايرة ثم التبخير والتبلور.", 80], ["حمض + فلز", "ينتج ملحًا وغاز هيدروجين يتصاعد بفوران، كما في تفاعل الزنك مع حمض الكبريتيك.", 75], ["حمض + كربونات", "ينتج ملحًا وماء وغاز ثاني أكسيد الكربون، ويستخدم في اختبار الكربونات.", 85], ["ترسيب ملح غير ذائب", "خلط محلولين ذائبين ينتج راسب ملح غير ذائب يفصل بالترشيح والغسل والتجفيف.", 70]]});}},
g9_059:{init:()=>({sel:"كلوريد الصوديوم"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["كلوريد الصوديوم", "كبريتات الباريوم", "كربونات الكالسيوم", "نترات البوتاسيوم"]}],draw(st){return g9compare(st,{"opts": [["كلوريد الصوديوم", 90, "٪ ذوبان", "ملح الطعام يذوب بسهولة في الماء، وكل الكلوريدات ذائبة تقريبًا عدا كلوريد الفضة."], ["كبريتات الباريوم", 2, "٪ ذوبان", "ملح غير ذائب أبيض يستخدم في التصوير الطبي للجهاز الهضمي لأنه لا يذوب ولا يمتص."], ["كربونات الكالسيوم", 5, "٪ ذوبان", "غير ذائبة تقريبًا، وهي مكون الحجر الجيري والرخام وأصداف البحر."], ["نترات البوتاسيوم", 85, "٪ ذوبان", "ملح ذائب يستخدم سمادًا، وكل النترات ذائبة في الماء."]]});}},
g9_060:{init:()=>({sel:"سلامة الغذاء والماء"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["سلامة الغذاء والماء", "الطب والتشخيص", "الصناعة والجودة", "البيئة والتلوث"]}],draw(st){return g9choice(st,{"opts": [["سلامة الغذاء والماء", "الكشف عن الملوثات والجراثيم والمعادن الثقيلة لحماية صحة الناس.", 95], ["الطب والتشخيص", "تحليل الدم والبول يكشف الأمراض ويتابع العلاج بدقة.", 90], ["الصناعة والجودة", "فحص نقاء المواد الخام والمنتجات قبل بيعها كالأدوية والوقود.", 85], ["البيئة والتلوث", "رصد تلوث الهواء والماء والتربة وتتبع مصادره لمعالجته.", 88]]});}},
g9_061:{init:()=>({sel:"كبريتات النحاس اللامائية البيضاء"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["كبريتات النحاس اللامائية البيضاء", "ورق كلوريد الكوبالت الأزرق", "قياس درجة الغليان", "قياس درجة التجمد"]}],draw(st){return g9choice(st,{"opts": [["كبريتات النحاس اللامائية البيضاء", "تتحول إلى اللون الأزرق عند ملامسة الماء، فتدل على وجوده.", 85], ["ورق كلوريد الكوبالت الأزرق", "يتحول إلى اللون الوردي عند امتصاص الماء أو الرطوبة.", 80], ["قياس درجة الغليان", "الماء النقي يغلي عند 100 درجة مئوية تمامًا عند الضغط العادي، وانحرافها يدل على شوائب.", 95], ["قياس درجة التجمد", "الماء النقي يتجمد عند صفر مئوي، والشوائب تخفض درجة تجمده.", 90]]});}},
g9_062:{init:()=>({sel:"الهيدروجين"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الهيدروجين", "الأكسجين", "ثاني أكسيد الكربون", "الكلور"]}],draw(st){return g9choice(st,{"opts": [["الهيدروجين", "يحدث فرقعة خفيفة عند تقريب عود مشتعل من فوهة الأنبوب.", 80], ["الأكسجين", "يعيد إشعال عود متوهج دون لهب فيشتعل من جديد.", 85], ["ثاني أكسيد الكربون", "يعكر ماء الجير الصافي فيصبح حليبيًا أبيض.", 90], ["الكلور", "غاز أخضر مصفر يبيّض ورقة عباد الشمس الرطبة وله رائحة خانقة.", 75]]});}},
g9_063:{init:()=>({sel:"الصوديوم Na⁺"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الصوديوم Na⁺", "البوتاسيوم K⁺", "الكالسيوم Ca²⁺", "النحاس Cu²⁺"]}],draw(st){return g9choice(st,{"opts": [["الصوديوم Na⁺", "لهب أصفر شديد يطغى على غيره، كما في ملح الطعام عند رشه على النار.", 95], ["البوتاسيوم K⁺", "لهب بنفسجي فاتح (ليلكي) مميز يرى بوضوح عبر زجاج أزرق.", 70], ["الكالسيوم Ca²⁺", "لهب أحمر طوبي، كما في مركبات الجير والعظام.", 65], ["النحاس Cu²⁺", "لهب أخضر مزرق جميل يستخدم في الألعاب النارية.", 80]]});}},
g9_064:{init:()=>({sel:"الكربونات CO₃²⁻"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الكربونات CO₃²⁻", "الكلوريد Cl⁻", "الكبريتات SO₄²⁻", "النترات NO₃⁻"]}],draw(st){return g9choice(st,{"opts": [["الكربونات CO₃²⁻", "تضيف حمضًا مخففًا فيتصاعد غاز يعكر ماء الجير: ثاني أكسيد الكربون.", 85], ["الكلوريد Cl⁻", "تضيف نترات الفضة مع حمض نيتريك مخفف فيتكون راسب أبيض.", 90], ["الكبريتات SO₄²⁻", "تضيف كلوريد الباريوم مع حمض هيدروكلوريك مخفف فيتكون راسب أبيض لا يذوب.", 88], ["النترات NO₃⁻", "تسخن مع هيدروكسيد الصوديوم ومسحوق ألمنيوم فيتصاعد غاز أمونيا قلوي.", 70]]});}},
g9_065:{init:()=>({sel:"النيتروجين"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["النيتروجين", "الأكسجين", "الأرجون", "ثاني أكسيد الكربون"]}],draw(st){return g9compare(st,{"opts": [["النيتروجين", 78, "٪", "أكبر مكونات الهواء، خامل نسبيًا يخفف أكسجين الهواء وتثبته البكتيريا لصنع البروتينات."], ["الأكسجين", 21, "٪", "غاز التنفس والاحتراق، تنتجه النباتات بالبناء الضوئي."], ["الأرجون", 1, "٪", "غاز نبيل خامل يستخدم في المصابيح ولحام المعادن."], ["ثاني أكسيد الكربون", 0, "٪ تقريبًا", "نسبته ضئيلة نحو 0.04٪ لكنه أساسي للبناء الضوئي وغاز احتباس حراري مهم."]]});}},
g9_066:{init:()=>({step:0}),controls:[],actions:[{label:'التالي ⬅️',do(st){st.step=Math.min(3,st.step+1);}},{label:'↺ ابدأ من جديد',do(st){st.step=0;}}],draw(st){return g9steps(st,{"steps": [["استخراج الحجر الجيري", "يستخرج من المحاجر وهو كربونات كالسيوم CaCO₃ تكونت من بقايا كائنات بحرية قديمة."], ["التسخين الشديد", "يسخن في أفران فيتفكك حراريًا إلى أكسيد كالسيوم (جير حي) وغاز ثاني أكسيد الكربون."], ["إضافة الماء", "يضاف الماء إلى الجير الحي فيتكون هيدروكسيد الكالسيوم (جير مطفأ) مع انطلاق حرارة."], ["الاستخدامات", "يستخدم في صناعة الأسمنت والزجاج والحديد ومعادلة حموضة التربة والماء."]]});}},
g9_067:{init:()=>({sel:"شجرة نخيل"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["شجرة نخيل", "حجر", "بكتيريا", "فيروس"]}],draw(st){return g9choice(st,{"opts": [["شجرة نخيل", "كائن حي: تتغذى بالبناء الضوئي، وتتنفس، وتنمو، وتستجيب للضوء، وتتكاثر بالبذور، وتخرج فضلاتها.", 90], ["حجر", "غير حي: لا يتغذى ولا يتنفس ولا ينمو من داخله ولا يتكاثر، رغم أنه قد يتفتت بعوامل خارجية.", 5], ["بكتيريا", "كائن حي وحيد الخلية: تتغذى وتتنفس وتنمو وتنقسم للتكاثر وتستجيب لبيئتها.", 85], ["فيروس", "على حدود الحياة: لا يقوم بخصائص الحياة وحده خارج خلية عائل، ويتكاثر فقط داخل خلايا حية.", 40]]});}},
g9_068:{init:()=>({v:40}),controls:[{k:'v',label:"تكبير المجهر",min:10,max:400,step:1,unit:" مرة"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "تكبير المجهر", "min": 10, "max": 400, "unit": " مرة", "stages": [[10, "تكبير صغير", "ترى الخلايا أشكالًا صغيرة متراصة دون تفاصيل داخلية واضحة."], [100, "تظهر النواة والسيتوبلازم", "عند تكبير أكبر تظهر النواة والسيتوبلازم والغشاء الخلوي بوضوح."], [250, "تظهر البلاستيدات الخضراء", "في الخلية النباتية تظهر البلاستيدات الخضراء والفجوة العصارية الكبيرة والجدار الخلوي."], [400, "تفاصيل أدق", "المجهر الضوئي يصل إلى حد، والتراكيب الأصغر كالريبوسومات تحتاج مجهرًا إلكترونيًا."]]});}},
g9_069:{init:()=>({sel:"خلية دم حمراء"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["خلية دم حمراء", "خلية عصبية", "خلية شعيرة جذرية", "خلية حيوان منوي"]}],draw(st){return g9choice(st,{"opts": [["خلية دم حمراء", "قرصية مقعرة بلا نواة ومليئة بالهيموجلوبين، تحمل الأكسجين بكفاءة وتمر في شعيرات ضيقة.", 85], ["خلية عصبية", "طويلة متفرعة تنقل الإشارات الكهربائية بسرعة عبر الجسم.", 90], ["خلية شعيرة جذرية", "لها امتداد طويل يزيد مساحة امتصاص الماء والأملاح من التربة.", 80], ["خلية حيوان منوي", "لها ذيل سوطي يحركها ومحملة بالميتوكوندريا لإنتاج الطاقة اللازمة للسباحة.", 88]]});}},
g9_070:{init:()=>({v:25}),controls:[{k:'v',label:"درجة الحرارة",min:5,max:80,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "درجة الحرارة", "min": 5, "max": 80, "unit": " °س", "stages": [[5, "انتشار بطيء", "في الماء البارد تتحرك الجسيمات ببطء فينتشر اللون ببطء شديد."], [25, "انتشار متوسط", "الجسيمات تتحرك عشوائيًا من منطقة التركيز العالي إلى المنخفض."], [50, "انتشار أسرع", "الحرارة تزيد طاقة الجسيمات وسرعتها فينتشر اللون أسرع."], [80, "انتشار سريع جدًا", "عند حرارة عالية تتوزع الجسيمات بالتساوي في وقت قصير."]]});}},
g9_071:{init:()=>({v:5}),controls:[{k:'v',label:"تركيز المحلول الخارجي",min:0,max:10,step:0.5,unit:"٪"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "تركيز المحلول الخارجي", "min": 0, "max": 10, "unit": "٪", "stages": [[0, "ماء نقي: الخلية تنتفخ", "الماء يدخل الخلية بالأسموزية فتنتفخ ويضغط السيتوبلازم على الجدار فتصبح مشدودة قوية."], [5, "تركيز مساوٍ: لا تغير", "تركيز المحلول يساوي تركيز الخلية فلا حركة صافية للماء وتبقى الخلية كما هي."], [10, "محلول مركز: الخلية تنكمش", "الماء يخرج من الخلية إلى المحلول المركز فينكمش السيتوبلازم وتبتعد عن الجدار وتذبل."]]});}},
g9_072:{init:()=>({sel:"الماء"}),controls:[{k:'sel',label:'قارن بين الخيارات',type:'choice',opts:["الماء", "البروتينات", "الدهون", "الأملاح المعدنية والفيتامينات"]}],draw(st){return g9compare(st,{"opts": [["الماء", 65, "٪", "أكبر مكونات الجسم، مذيب التفاعلات ووسط نقل المواد ومنظم حرارة الجسم."], ["البروتينات", 16, "٪", "لبنات بناء العضلات والإنزيمات والهرمونات والأجسام المضادة."], ["الدهون", 15, "٪", "مخزون طاقة وعازل حراري وحماية للأعضاء الداخلية."], ["الأملاح المعدنية والفيتامينات", 4, "٪", "كميات صغيرة لكنها ضرورية للعظام والدم وتنظيم التفاعلات."]]});}},
g9_073:{init:()=>({sel:"الجلوكوز"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الجلوكوز", "النشا", "الجليكوجين", "السليلوز"]}],draw(st){return g9choice(st,{"opts": [["الجلوكوز", "سكر بسيط أحادي: وقود الخلايا الرئيس في التنفس، وينتج من البناء الضوئي.", 80], ["النشا", "عديد سكريات تخزيني في النبات: جزيئات جلوكوز مرتبطة، يوجد في البطاطس والأرز والقمح.", 90], ["الجليكوجين", "مخزون الجلوكوز في كبد الإنسان وعضلاته، يفكك عند الحاجة إلى طاقة.", 75], ["السليلوز", "عديد سكريات بنائي في جدران خلايا النبات، وهو الألياف الغذائية التي لا يهضمها الإنسان.", 85]]});}},
g9_074:{init:()=>({sel:"مخزون طاقة"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["مخزون طاقة", "عزل حراري", "حماية الأعضاء", "بناء الأغشية"]}],draw(st){return g9choice(st,{"opts": [["مخزون طاقة", "الدهون تخزن طاقة تعادل ضعف ما تخزنه الكربوهيدرات في الكتلة نفسها، لوقت الحاجة.", 95], ["عزل حراري", "طبقة الدهون تحت الجلد تقلل فقد حرارة الجسم، كما في حيوانات المناطق الباردة.", 80], ["حماية الأعضاء", "وسائد دهنية حول الكلى والقلب والعين تحميها من الصدمات.", 75], ["بناء الأغشية", "الدهون مكون أساسي لأغشية الخلايا وهرمونات مهمة في الجسم.", 85]]});}},
g9_075:{init:()=>({v:10}),controls:[{k:'v',label:"عدد الأحماض الأمينية",min:1,max:100,step:1,unit:" حمض"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "عدد الأحماض الأمينية", "min": 1, "max": 100, "unit": " حمض", "stages": [[1, "حمض أميني واحد", "وحدة بناء البروتين، وهناك عشرون نوعًا مختلفًا من الأحماض الأمينية."], [10, "سلسلة قصيرة (ببتيد)", "ترتبط الأحماض الأمينية بروابط ببتيدية مكوّنة سلسلة يتحدد ترتيبها بالوراثة."], [50, "سلسلة طويلة تنطوي", "تنطوي السلسلة بشكل ثلاثي الأبعاد يحدد وظيفة البروتين كالإنزيم أو الهرمون."], [100, "بروتين كامل الوظيفة", "شكل البروتين النهائي يجعله إنزيمًا أو جسمًا مضادًا أو مكونًا بنائيًا كالكيراتين."]]});}},
g9_076:{init:()=>({v:37}),controls:[{k:'v',label:"درجة الحرارة",min:0,max:80,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "درجة الحرارة", "min": 0, "max": 80, "unit": " °س", "stages": [[0, "نشاط شبه متوقف", "في البرد الشديد تتحرك الجسيمات ببطء فيكاد نشاط الإنزيم يتوقف دون أن يتلف."], [25, "نشاط متزايد", "كلما ارتفعت الحرارة زادت التصادمات بين الإنزيم والمادة المتفاعلة فزاد النشاط."], [37, "الحرارة المثلى للجسم", "إنزيمات الإنسان تعمل بأفضل نشاط قرب حرارة الجسم 37 درجة."], [60, "الإنزيم يتلف", "الحرارة العالية تغير شكل الموقع النشط فيفقد الإنزيم قدرته على العمل نهائيًا."]]});}},
g9_077:{init:()=>({t0:false,t1:false,t2:false}),controls:[{k:'t0',label:"كربوهيدرات",type:'toggle',on:"🍞 خبز وأرز",off:"🚫 بلا كربوهيدرات"},{k:'t1',label:"بروتينات",type:'toggle',on:"🥚 بيض ولحم وبقول",off:"🚫 بلا بروتينات"},{k:'t2',label:"خضار وفواكه",type:'toggle',on:"🥦 خضار وفواكه",off:"🚫 بلا خضار"}],actions:[{label:'✔ فعّل الكل',do(st){st.t0=st.t1=st.t2=true;}},{label:'↺ أعد الضبط',do(st){st.t0=st.t1=st.t2=false;}}],draw(st){return g9toggle(st,{"items": [["كربوهيدرات", "🍞 خبز وأرز", "🚫 بلا كربوهيدرات"], ["بروتينات", "🥚 بيض ولحم وبقول", "🚫 بلا بروتينات"], ["خضار وفواكه", "🥦 خضار وفواكه", "🚫 بلا خضار"]], "ok": "وجبة متوازنة: طاقة وبناء وفيتامينات وألياف، مع ماء كافٍ ودهون باعتدال.", "fail": "وجبتك ناقصة. المكون الغائب: "});}},
g9_078:{init:()=>({a:2500,b:2000}),controls:[{k:'a',label:"الطاقة المأخوذة يوميًا",min:1000,max:4000,unit:" سعرة"},{k:'b',label:"الطاقة المستهلكة يوميًا",min:1000,max:4000,unit:" سعرة"}],drag:{k:'a'},draw(st){return g9calc(st,{"al": "الطاقة المأخوذة يوميًا", "amin": 1000, "amax": 4000, "au": " سعرة", "bl": "الطاقة المستهلكة يوميًا", "bmin": 1000, "bmax": 4000, "bu": " سعرة", "f": "sub", "rl": "فائض الطاقة", "ru": " سعرة", "msg": "إذا زادت الطاقة المأخوذة على المستهلكة خُزن الفائض دهونًا فزادت الكتلة، وإذا نقصت استخدم الجسم مخزونه."});}},
g9_079:{init:()=>({sel:"تنفس هوائي"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["تنفس هوائي", "تنفس لاهوائي في العضلات", "تنفس لاهوائي في الخميرة", "البناء الضوئي (عكس التنفس)"]}],draw(st){return g9choice(st,{"opts": [["تنفس هوائي", "جلوكوز + أكسجين ← ثاني أكسيد الكربون + ماء + طاقة كبيرة. يحدث في الميتوكوندريا.", 95], ["تنفس لاهوائي في العضلات", "جلوكوز ← حمض لاكتيك + طاقة قليلة. يحدث عند الجهد الشديد ونقص الأكسجين ويسبب تعب العضلات.", 30], ["تنفس لاهوائي في الخميرة", "جلوكوز ← كحول إيثيلي + ثاني أكسيد الكربون + طاقة قليلة. أساس صناعة الخبز الذي ينتفخ بالغاز.", 35], ["البناء الضوئي (عكس التنفس)", "ثاني أكسيد الكربون + ماء + طاقة ضوئية ← جلوكوز + أكسجين. يخزن الطاقة التي يحررها التنفس.", 90]]});}},
g9_080:{init:()=>({v:2}),controls:[{k:'v',label:"شدة التمرين",min:0,max:10,step:0.5,unit:" مستوى"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "شدة التمرين", "min": 0, "max": 10, "unit": " مستوى", "stages": [[0, "راحة تامة", "معدل التنفس نحو 16 مرة في الدقيقة والنبض نحو 70، لإمداد الجسم بحاجته الأساسية."], [3, "مشي خفيف", "تزداد حاجة العضلات للأكسجين فيرتفع معدل التنفس والنبض قليلًا."], [6, "جري متوسط", "التنفس والنبض يرتفعان بوضوح لتوصيل أكسجين أكثر وإزالة ثاني أكسيد الكربون."], [10, "جهد أقصى", "أعلى معدل تنفس ونبض، وقد تلجأ العضلات للتنفس اللاهوائي فيتراكم حمض اللاكتيك."]]});}},
g9_081:{init:()=>({sel:"الجهاز العصبي"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الجهاز العصبي", "جهاز الغدد الصماء", "الاتزان الداخلي", "الحواس الخمس"]}],draw(st){return g9choice(st,{"opts": [["الجهاز العصبي", "إشارات كهربائية سريعة عبر الأعصاب: استجابة فورية كسحب اليد عن جسم ساخن.", 95], ["جهاز الغدد الصماء", "هرمونات في الدم: استجابة أبطأ لكنها أطول أثرًا كنمو الجسم وضبط سكر الدم.", 60], ["الاتزان الداخلي", "الحفاظ على حرارة الجسم وسكر الدم والماء في حدود ثابتة رغم تغير البيئة.", 85], ["الحواس الخمس", "مستقبلات تلتقط المؤثرات من البيئة وترسلها للدماغ ليقرر الاستجابة.", 80]]});}},
g9_082:{init:()=>({step:0}),controls:[],actions:[{label:'التالي ⬅️',do(st){st.step=Math.min(3,st.step+1);}},{label:'↺ ابدأ من جديد',do(st){st.step=0;}}],draw(st){return g9steps(st,{"steps": [["المؤثر والمستقبل", "مؤثر كالحرارة أو الضوء يلتقطه مستقبل حسي في الجلد أو العين ويحوله إلى إشارة عصبية."], ["العصب الحسي", "تنتقل الإشارة عبر عصب حسي إلى الحبل الشوكي أو الدماغ بسرعة كبيرة."], ["المعالجة والقرار", "يعالج الدماغ أو الحبل الشوكي الإشارة ويقرر الاستجابة المناسبة."], ["العصب الحركي والعضلة", "تنتقل إشارة عبر عصب حركي إلى عضلة تنقبض فتحدث الاستجابة كسحب اليد."]]});}},
g9_083:{init:()=>({v:50}),controls:[{k:'v',label:"بعد الجسم عن العين",min:10,max:200,step:1,unit:" سم"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "بعد الجسم عن العين", "min": 10, "max": 200, "unit": " سم", "stages": [[10, "جسم قريب جدًا", "العضلات الهدبية تنقبض فتصبح العدسة أكثر تحدبًا لتركيز صورة القريب على الشبكية."], [30, "قراءة كتاب", "عدسة متوسطة التحدب تركز حروف الكتاب بوضوح على الشبكية."], [100, "جسم بعيد", "العضلات الهدبية ترتخي فتصبح العدسة أقل تحدبًا لتركيز صورة البعيد."], [200, "أفق بعيد", "عدسة شبه مسطحة تركز أشعة الأفق المتوازية على الشبكية."]]});}},
g9_084:{init:()=>({v:90}),controls:[{k:'v',label:"سكر الدم",min:60,max:200,step:1,unit:" ملجم/ديسيلتر"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "سكر الدم", "min": 60, "max": 200, "unit": " ملجم/ديسيلتر", "stages": [[60, "سكر منخفض", "يفرز البنكرياس الجلوكاجون فيحول جليكوجين الكبد إلى جلوكوز يرفع سكر الدم."], [90, "مستوى طبيعي", "سكر الدم في حدوده الطبيعية والجسم في اتزان."], [150, "بعد وجبة غنية", "يرتفع السكر فيفرز البنكرياس الإنسولين ليدخل الجلوكوز إلى الخلايا ويخزن الفائض جليكوجين."], [200, "سكر مرتفع جدًا", "استمرار الارتفاع قد يدل على داء السكري لنقص الإنسولين أو مقاومة الجسم له."]]});}},
g9_085:{init:()=>({v:25}),controls:[{k:'v',label:"حرارة الجو",min:0,max:45,step:1,unit:" °س"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "حرارة الجو", "min": 0, "max": 45, "unit": " °س", "stages": [[0, "برد شديد", "ترتجف العضلات لتوليد الحرارة وتنقبض أوعية الجلد لتقليل فقدها، ويقف شعر الجسم."], [25, "جو معتدل", "حرارة الجسم ثابتة قرب 37 درجة دون جهد كبير من آليات التنظيم."], [37, "جو حار", "تتوسع أوعية الجلد ويزداد العرق فيتبخر مبردًا الجسم."], [45, "حر شديد خطر", "العرق الغزير يفقد الجسم ماء وأملاحًا، ويجب الشرب والظل تجنبًا لضربة الشمس."]]});}},
g9_086:{init:()=>({sel:"شجرة نخيل"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["شجرة نخيل", "إنسان", "فطر عيش الغراب", "بكتيريا البناء الضوئي"]}],draw(st){return g9choice(st,{"opts": [["شجرة نخيل", "ذاتية التغذية: تصنع غذاءها بالبناء الضوئي من الماء وثاني أكسيد الكربون وضوء الشمس.", 90], ["إنسان", "غير ذاتي التغذية: يأكل كائنات أخرى أو منتجاتها ويهضمها ليحصل على الطاقة والبناء.", 85], ["فطر عيش الغراب", "غير ذاتي التغذية رمي: يفرز إنزيمات على المواد العضوية الميتة ويمتص نواتج هضمها.", 70], ["بكتيريا البناء الضوئي", "ذاتية التغذية: تصنع غذاءها بالضوء كالنباتات رغم أنها وحيدة الخلية.", 75]]});}},
g9_087:{init:()=>({t0:false,t1:false,t2:false}),controls:[{k:'t0',label:"ضوء الشمس",type:'toggle',on:"☀️ ضوء متوفر",off:"🌑 ظلام"},{k:'t1',label:"ثاني أكسيد الكربون",type:'toggle',on:"🌬️ غاز متوفر",off:"🚫 بلا غاز"},{k:'t2',label:"الماء والكلوروفيل",type:'toggle',on:"💧 ورقة خضراء مروية",off:"🍂 ورقة ذابلة بلا ماء"}],actions:[{label:'✔ فعّل الكل',do(st){st.t0=st.t1=st.t2=true;}},{label:'↺ أعد الضبط',do(st){st.t0=st.t1=st.t2=false;}}],draw(st){return g9toggle(st,{"items": [["ضوء الشمس", "☀️ ضوء متوفر", "🌑 ظلام"], ["ثاني أكسيد الكربون", "🌬️ غاز متوفر", "🚫 بلا غاز"], ["الماء والكلوروفيل", "💧 ورقة خضراء مروية", "🍂 ورقة ذابلة بلا ماء"]], "ok": "بناء ضوئي نشط: النبات يصنع الجلوكوز ويطلق الأكسجين مستخدمًا طاقة الشمس.", "fail": "توقف البناء الضوئي. العامل الناقص: "});}},
g9_088:{init:()=>({sel:"الطبقة العمادية"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الطبقة العمادية", "الثغور", "العروق (الحزم الوعائية)", "البشرة والكيوتيكل"]}],draw(st){return g9choice(st,{"opts": [["الطبقة العمادية", "خلايا طويلة مكتظة بالبلاستيدات الخضراء قرب السطح العلوي، وهي موقع معظم البناء الضوئي.", 95], ["الثغور", "فتحات صغيرة في البشرة السفلية تحرسها خليتان حارستان، لتبادل الغازات وفقد بخار الماء.", 85], ["العروق (الحزم الوعائية)", "أوعية خشب تنقل الماء إلى الورقة وأوعية لحاء تنقل الغذاء المصنوع إلى بقية النبات.", 88], ["البشرة والكيوتيكل", "طبقة شمعية شفافة تقلل فقد الماء وتحمي الورقة وتسمح بمرور الضوء.", 75]]});}},
g9_089:{init:()=>({sel:"التنفس الخلوي"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["التنفس الخلوي", "التخزين نشًا", "بناء السليلوز", "صنع البروتينات والدهون"]}],draw(st){return g9choice(st,{"opts": [["التنفس الخلوي", "جزء من الجلوكوز يفكك في الميتوكوندريا لإطلاق طاقة النمو والأنشطة.", 90], ["التخزين نشًا", "الفائض يحول إلى نشا غير ذائب يخزن في الأوراق والبذور والدرنات كالبطاطس.", 85], ["بناء السليلوز", "جلوكوز يرتبط ليكون سليلوز جدران الخلايا الجديدة أثناء النمو.", 80], ["صنع البروتينات والدهون", "الجلوكوز مع النترات من التربة يصنع أحماضًا أمينية وبروتينات ودهونًا للبذور.", 75]]});}},
g9_090:{init:()=>({v:40}),controls:[{k:'v',label:"شدة الضوء",min:0,max:100,step:1,unit:"٪"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "شدة الضوء", "min": 0, "max": 100, "unit": "٪", "stages": [[0, "ظلام: لا بناء ضوئي", "بدون ضوء يتوقف البناء الضوئي ولا تنطلق فقاعات أكسجين، بل يتنفس النبات فقط."], [25, "ضوء ضعيف", "فقاعات قليلة: الضوء عامل محدد يبطئ معدل البناء الضوئي."], [60, "ضوء متوسط", "المعدل يزداد بزيادة الضوء لأن طاقة أكثر تصل إلى البلاستيدات."], [100, "ضوء شديد: ثبات المعدل", "يستقر المعدل لأن عاملًا آخر كثاني أكسيد الكربون أو الحرارة أصبح هو المحدد."]]});}},
g9_091:{init:()=>({sel:"النشا"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["النشا", "البروتينات", "الدهون", "الماء والأملاح"]}],draw(st){return g9choice(st,{"opts": [["النشا", "الأميليز في الفم والأمعاء يفككه إلى سكريات بسيطة كالجلوكوز تمتص إلى الدم.", 85], ["البروتينات", "الببسين في المعدة ثم إنزيمات الأمعاء تفككها إلى أحماض أمينية.", 88], ["الدهون", "العصارة الصفراوية تستحلبها قطرات صغيرة، وإنزيم الليبيز يفككها إلى أحماض دهنية وجليسرول.", 80], ["الماء والأملاح", "لا تحتاج هضمًا، تمتص مباشرة من الأمعاء الغليظة والدقيقة إلى الدم.", 60]]});}},
g9_092:{init:()=>({step:0}),controls:[],actions:[{label:'التالي ⬅️',do(st){st.step=Math.min(3,st.step+1);}},{label:'↺ ابدأ من جديد',do(st){st.step=0;}}],draw(st){return g9steps(st,{"steps": [["الفم والمريء", "الأسنان تفتت الطعام واللعاب يرطبه ويبدأ هضم النشا، ثم يدفعه المريء بحركة دودية إلى المعدة."], ["المعدة", "عضلاتها تعجن الطعام وحمضها يقتل الجراثيم وإنزيم الببسين يبدأ هضم البروتينات."], ["الأمعاء الدقيقة", "تكمل الإنزيمات الهضم، وتمتص الخملات الجلوكوز والأحماض الأمينية والدهون إلى الدم."], ["الأمعاء الغليظة", "تمتص الماء والأملاح من بقايا الطعام، وتخرج الفضلات الصلبة من الجسم."]]});}},
g9_093:{init:()=>({sel:"أوعية الخشب"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["أوعية الخشب", "أوعية اللحاء", "الحزم الوعائية", "الجذور والشعيرات"]}],draw(st){return g9choice(st,{"opts": [["أوعية الخشب", "تنقل الماء والأملاح المعدنية من الجذور إلى الأوراق، وهي أنابيب ميتة مجوفة مقواة باللجنين.", 90], ["أوعية اللحاء", "تنقل الغذاء المصنوع (السكروز) من الأوراق إلى بقية أجزاء النبات، وهي خلايا حية.", 85], ["الحزم الوعائية", "تجمع الخشب واللحاء معًا في الساق والجذر وعروق الورقة، وتدعم النبات أيضًا.", 80], ["الجذور والشعيرات", "تمتص الماء والأملاح من التربة وتثبت النبات، وبداية رحلة النقل الصاعدة.", 75]]});}},
g9_094:{init:()=>({v:60}),controls:[{k:'v',label:"رطوبة التربة",min:0,max:100,step:1,unit:"٪"}],drag:{k:'v'},draw(st){return g9state(st,{"label": "رطوبة التربة", "min": 0, "max": 100, "unit": "٪", "stages": [[0, "تربة جافة", "لا ماء لتمتصه الشعيرات الجذرية فيذبل النبات ويتوقف البناء الضوئي."], [30, "رطوبة قليلة", "امتصاص بطيء بالأسموزية عبر الشعيرات الجذرية ذات مساحة السطح الكبيرة."], [60, "رطوبة مناسبة", "الماء يمتص بالأسموزية ويصعد في الخشب بشد النتح من الأوراق."], [100, "تربة مشبعة", "ماء وفير لكن غرق الجذور يمنعها من التنفس، فالاعتدال في الري أفضل."]]});}},
g9_095:{init:()=>({t0:false,t1:false,t2:false}),controls:[{k:'t0',label:"حرارة وضوء",type:'toggle',on:"☀️ يوم مشمس حار",off:"🌑 ليل بارد"},{k:'t1',label:"رياح",type:'toggle',on:"🌬️ هواء متحرك",off:"🍃 هواء ساكن"},{k:'t2',label:"رطوبة منخفضة",type:'toggle',on:"🏜️ هواء جاف",off:"💧 هواء رطب"}],actions:[{label:'✔ فعّل الكل',do(st){st.t0=st.t1=st.t2=true;}},{label:'↺ أعد الضبط',do(st){st.t0=st.t1=st.t2=false;}}],draw(st){return g9toggle(st,{"items": [["حرارة وضوء", "☀️ يوم مشمس حار", "🌑 ليل بارد"], ["رياح", "🌬️ هواء متحرك", "🍃 هواء ساكن"], ["رطوبة منخفضة", "🏜️ هواء جاف", "💧 هواء رطب"]], "ok": "نتح سريع: الماء يتبخر من الثغور بسرعة فيسحب ماء جديدًا من الجذور ويبرد الورقة.", "fail": "النتح أبطأ مما يمكن. العامل الناقص: "});}},
g9_096:{init:()=>({sel:"ثمار نامية"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["ثمار نامية", "جذور ودرنات", "قمم نامية وبراعم", "بذور"]}],draw(st){return g9choice(st,{"opts": [["ثمار نامية", "الغذاء ينتقل باللحاء من الأوراق إلى الثمار فيخزن سكريات ونشا يجعلها حلوة مغذية.", 90], ["جذور ودرنات", "الفائض ينقل إلى الجذور والدرنات ويخزن نشا لمواسم النمو القادمة.", 85], ["قمم نامية وبراعم", "الغذاء يصل مناطق النمو لبناء خلايا جديدة وأوراق وأزهار.", 88], ["بذور", "الغذاء يخزن في البذرة ليغذي الجنين عند الإنبات قبل ظهور أوراقه.", 92]]});}},
g9_097:{init:()=>({sel:"الضوء من جهة واحدة"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الضوء من جهة واحدة", "الجاذبية الأرضية", "اللمس والدعامة", "الماء في التربة"]}],draw(st){return g9choice(st,{"opts": [["الضوء من جهة واحدة", "الساق تنمو نحو الضوء (انتحاء ضوئي موجب) لتعرض أوراقها لضوء أكثر للبناء الضوئي.", 90], ["الجاذبية الأرضية", "الجذر ينمو لأسفل مع الجاذبية والساق لأعلى عكسها، فيثبت النبات ويرتفع للضوء.", 85], ["اللمس والدعامة", "محاليق نبات متسلق تلتف حول الدعامة عند لمسها فتصعد نحو الضوء.", 80], ["الماء في التربة", "الجذور تنمو باتجاه الرطوبة باحثة عن الماء اللازم لبقاء النبات.", 75]]});}},
g9_098:{init:()=>({sel:"الأوكسينات"}),controls:[{k:'sel',label:'اختر ولاحظ',type:'choice',opts:["الأوكسينات", "الجبريلينات", "الإيثيلين", "حمض الأبسيسيك"]}],draw(st){return g9choice(st,{"opts": [["الأوكسينات", "تنظم استطالة الخلايا والانتحاءات ونمو الجذور، وتستخدم في تجذير العقل وقتل الأعشاب الضارة بتركيزات عالية.", 90], ["الجبريلينات", "تحفز استطالة الساق وإنبات البذور، وتستخدم لإنتاج عنب بلا بذور أكبر حجمًا.", 80], ["الإيثيلين", "غاز ينضج الثمار، ويستخدم تجاريًا لإنضاج الموز والطماطم بعد قطفها.", 85], ["حمض الأبسيسيك", "يوقف النمو ويغلق الثغور عند الجفاف، فيحمي النبات من فقد الماء.", 75]]});}}
});


/* تسجيل مختبرات الصف الثامن في المحرك الموحد (كانت في LABS_G8 فقط فلا تظهر أدواتها) */
Object.assign(LABS, LABS_G8);
/* ضمان أن الأداة المذكورة في تعليمات المختبر موجودة فعلًا وتغيّر النتيجة */
(function ensureLabTools(){
  const labels={solarExplore:"🪐 البعد عن الشمس",recycleSort:"♻️ نسبة التدوير",
    reversibleTest:"🌡️ التسخين والتبريد",dissolveTest:"🥄 التحريك",
    g7_01:"🌱 نمو النبات",g7_73:"💪 قوة سحب الصندوق",g9_023:"🔥 حرارة الطرف"};
  const seen={};
  DATA.forEach(function(L){
    const def=LABS[L.lab]; if(!def||seen[L.lab])return; seen[L.lab]=1;
    const hint=L.lab_hint||"";
    const hasRange=(def.controls||[]).some(function(c){return !c.type||c.type==="range";});
    const hasButton=!!((def.actions||[]).length||(def.controls||[]).some(function(c){return c.type==="toggle"||c.type==="choice";}));
    const needRange=/منزلق/.test(hint)&&!hasRange;
    const needDrag=/(اسحب|السحب على|بالسحب)/.test(hint)&&!def.drag;
    const needButton=/(اضغط|أزرار|زر )/.test(hint)&&!hasButton;
    if(needRange||needDrag){
      const oldInit=def.init,oldDraw=def.draw;
      def.controls=(def.controls||[]).concat([{k:"__tool",label:labels[L.lab]||"حرّك المنزلق",min:0,max:100,unit:"%"}]);
      def.init=function(){const st=oldInit();st.__tool=50;return st;};
      def.draw=function(st){
        const out=oldDraw(st);const v=Math.round(clamp(st.__tool==null?50:st.__tool,0,100));
        const gauge='<rect x="120" y="292" width="400" height="12" rx="6" fill="#e2e8f0"/>'
          +'<rect x="120" y="292" width="'+(v*4)+'" height="12" rx="6" fill="#0284c7"/>'
          +T(320,288,(labels[L.lab]||"المنزلق")+": "+v+"%",14,"#075985");
        return {svg:out.svg.replace("</svg>",gauge+"</svg>"),
          msg:out.msg+" قيمة المنزلق الآن "+v+"٪؛ حرّكه ولاحظ تغيّر المؤشر والنتيجة."};
      };
      def.drag={k:"__tool"};
    }else if(needDrag){
      const r=(def.controls||[]).find(function(c){return !c.type||c.type==="range";});
      if(r)def.drag={k:r.k};
    }
    if(needButton){
      const oldInit2=def.init,oldDraw2=def.draw;
      def.actions=(def.actions||[]).concat([{label:"▶️ جرّب الآن",do:function(st){st.__pressed=!st.__pressed;}}]);
      def.init=function(){const st=oldInit2();st.__pressed=false;return st;};
      def.draw=function(st){const out=oldDraw2(st);
        return {svg:out.svg,msg:out.msg+(st.__pressed?" نفّذت الخطوة، قارن النتيجة قبلها وبعدها.":" اضغط «جرّب الآن» لتنفيذ الخطوة.")};};
    }
  });
})();

/* ---------- الواجهة والتنقل ---------- */
const GRADE_STYLE=[[5,"🌱","#059669,#16a34a"],[6,"🔬","#0284c7,#2563eb"],[7,"⚗️","#9333ea,#db2777"],[8,"🧪","#d97706,#dc2626"],[9,"🌌","#0f766e,#1d4ed8"]];
const GRADE_NAMES={5:"الصف الخامس",6:"الصف السادس",7:"الصف السابع",8:"الصف الثامن",9:"الصف التاسع"};
function render(keepScroll){
  const app=$("app");if(!app)return;
  const y=keepScroll?(window.scrollY||window.pageYOffset||0):0;
  if(S.view==="home")app.innerHTML=viewHome();
  else if(S.view==="grade")app.innerHTML=viewGrade();
  else app.innerHTML=viewLesson();
  /* عند الإجابة أو عرض الإجابة أو التالي نبقى في الموضع نفسه ليرى الطالب نتيجته */
  try{window.scrollTo({top:y,left:0,behavior:"instant"});}catch(e){window.scrollTo(0,y);}
}
/* ---------- التعليق الصوتي المدمج ---------- */
let curAudio=null,curKey="";
function clipText(L,key){
  const cards=[L.defn,L.why,L.example,L.mistake,L.link];
  if(key.indexOf("sharh")===0)return cards[+key.slice(5)]||"";
  if(key==="lab")return L.lab_title+". "+L.lab_hint;
  if(key==="actq")return L.act[0]+" الخيارات: "+L.act[1].join("، ");
  if(key==="actx")return L.act[3];
  if(key==="writeq")return L.write[0];
  if(key==="writex")return "الإجابة النموذجية: "+L.write[1];
  if(key.indexOf("quizx")===0)return L.quiz[+key.slice(5)][3];
  if(key.indexOf("quiz")===0){const q=L.quiz[+key.slice(4)];return q[0]+" الخيارات: "+q[1].join("، ");}
  return "";
}
function audioBtn(key,label){
  const L=DATA[S.lesson];
  if(!L)return "";
  return '<span class="audioctl"><button type="button" class="abtn" data-akey="'+key+'" onclick="playClip(\''+key+'\',this)">🔊 '+(label||"استمع")+'</button>'
    +'<button type="button" class="abtn replay" title="إعادة من البداية" onclick="restartClip(\''+key+'\')">↺ إعادة</button></span>';
}
function markAudioBtns(){
  if(typeof document.querySelectorAll!=="function")return;
  Array.prototype.forEach.call(document.querySelectorAll(".abtn[data-akey]"),function(b){
    const on=curAudio&&b.getAttribute("data-akey")===curKey;
    b.textContent=on&&!curAudio.paused?"⏸️ إيقاف مؤقت":on?"▶️ أكمل الاستماع":"🔊 استمع";
    b.classList.toggle("playing",!!on);
  });
}
function playClip(key,btn){
  const L=DATA[S.lesson];
  if(!L)return;
  if(!L.audio||!L.audio[key]){ /* مقطع ناقص: نطق عربي من الجهاز */
    if(typeof speechSynthesis==="undefined")return;
    if(curKey===key&&speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();return;}
    if(curKey===key&&speechSynthesis.paused){speechSynthesis.resume();return;}
    stopAudio();curKey=key;
    const u=new SpeechSynthesisUtterance(clipText(L,key));u.lang="ar-SA";u.rate=0.95;
    u.onend=function(){curKey="";};
    speechSynthesis.speak(u);return;
  }
  if(typeof Audio==="undefined")return;
  if(curAudio&&curKey===key){ /* الزر نفسه: إيقاف مؤقت / استئناف دون تحريك الصفحة */
    if(curAudio.paused)curAudio.play();else curAudio.pause();
    markAudioBtns();return;
  }
  stopAudio();
  curAudio=new Audio(L.audio[key]);curKey=key;
  curAudio.onended=function(){curAudio=null;curKey="";markAudioBtns();};
  curAudio.onerror=function(){const L2=DATA[S.lesson];curAudio=null;curKey="";if(L2&&typeof speechSynthesis!=="undefined"){const u=new SpeechSynthesisUtterance(clipText(L2,key));u.lang="ar-SA";u.rate=0.95;speechSynthesis.speak(u);}markAudioBtns();};
  const _pp=curAudio.play();if(_pp&&_pp.catch)_pp.catch(function(){if(curAudio)curAudio.onerror();});
  markAudioBtns();
}
function restartClip(key){
  const L=DATA[S.lesson];
  if(!L)return;
  if(!L.audio||!L.audio[key]){stopAudio();curKey="";playClip(key);return;}
  if(typeof Audio==="undefined")return;
  stopAudio();
  curAudio=new Audio(L.audio[key]);curKey=key;
  curAudio.onended=function(){curAudio=null;curKey="";markAudioBtns();};
  curAudio.onerror=function(){const L2=DATA[S.lesson];curAudio=null;curKey="";if(L2&&typeof speechSynthesis!=="undefined"){const u=new SpeechSynthesisUtterance(clipText(L2,key));u.lang="ar-SA";u.rate=0.95;speechSynthesis.speak(u);}markAudioBtns();};
  const _pp=curAudio.play();if(_pp&&_pp.catch)_pp.catch(function(){if(curAudio)curAudio.onerror();});
  markAudioBtns();
}
function stopAudio(){if(curAudio){try{curAudio.pause();}catch(e){}curAudio=null;}if(typeof speechSynthesis!=="undefined"){try{speechSynthesis.cancel();}catch(e){}}curKey="";}
function viewHome(){
  let h='<div class="wrap"><p class="note">👋 أهلًا بك في <b>منصة مدرسة الخوير للعلوم – الفصل الدراسي الأول</b>! اختر صفك لتبدأ: شرح ملوّن بصور الكتاب، ومختبر افتراضي تجرّب فيه بنفسك، ونشاط ولعبة واختبار قصير، واختبارات نهائية للفصل الدراسي الأول.</p><p class="note" style="border-color:#dc2626;background:#fef2f2">⚠️ <b>مهم:</b> فكّ ضغط الحزمة كاملة أولًا في مجلد واحد، ثم افتح المنصة من داخل المجلد. إن فتحتها من داخل الملف المضغوط مباشرة ستظهر رسالة «الملف غير موجود» عند فتح أي صف.</p><p class="note" style="display:none"><div class="grades">';
  GRADE_STYLE.forEach(function(g){
    const n=DATA.filter(function(L){return L.grade===g[0];}).length;
    if(g[0]===GRADE)h+='<button class="grade" style="background:linear-gradient(135deg,'+g[2]+')" onclick="goGrade()"><span class="big">'+g[1]+'</span>'+GRADE_NAMES[g[0]]+'<br><span class="tag">▶ ابدأ الآن: '+n+' درسًا</span></button>';
    else h+='<a class="grade" style="background:linear-gradient(135deg,'+g[2]+');text-decoration:none" href="grade'+g[0]+'.html"><span class="big">'+g[1]+'</span>'+GRADE_NAMES[g[0]]+'<br><span class="tag">▶ افتح الصف</span></a>';
  });
  h+='</div><p class="note">📚 دروس واختبارات <b>الفصل الدراسي الأول فقط</b> من كتب العلوم بوزارة التعليم، بصور توضيحية من الكتاب نفسه وتعليق صوتي عربي. تعمل المنصة دون إنترنت، ويجب بقاء ملفات الصفوف والاختبارات بجانب ملف المنصة في المجلد نفسه دون إعادة تسمية.</p></div>';
  return h;
}
function showSoon(g){}
function goGrade(){stopAudio();S.view="grade";render();}
function goHome(){stopGame();stopAudio();if(HOME_HREF){window.location.href=HOME_HREF;return;}S.view="home";render();}
function viewGrade(){
  const prog=loadProg();
  const SUBJ={physics:["⚛️ الفيزياء","#2563eb,#7c3aed"],chemistry:["⚗️ الكيمياء","#059669,#0d9488"],biology:["🧬 الأحياء","#db2777,#9333ea"]};
  let h='<div class="wrap"><button class="back" onclick="goHome()">🏠 منصة مدرسة الخوير للعلوم – الفصل الدراسي الأول</button>';
  h+='<h2 class="sem">'+GRADE_NAMES[GRADE]+' — العلوم — الفصل الدراسي الأول</h2>';
  const subjects=GRADE===9?["physics","chemistry","biology"]:[null];
  subjects.forEach(function(subj){
    if(subj)h+='<div class="unit" style="background:linear-gradient(90deg,'+SUBJ[subj][1]+');font-size:24px">'+SUBJ[subj][0]+'</div>';
    [1].forEach(function(sem){
      const semLessons=DATA.map(function(L,i){return [L,i];}).filter(function(p){return p[0].sem===sem&&(!subj||p[0].subject===subj);});
      if(!semLessons.length)return;
      h+='<h3 class="sem">'+("🍂 الفصل الدراسي الأول")+"</h3>";
      const units=[];semLessons.forEach(function(p){if(units.indexOf(p[0].unit)<0)units.push(p[0].unit);});
      units.sort(function(a,b){return a-b;});
      units.forEach(function(u){
        const first=semLessons.find(function(p){return p[0].unit===u;})[0];
        const c=UNIT_COLORS[u]||UNIT_COLORS[1];
        h+='<div class="unit" style="background:linear-gradient(90deg,'+c[0]+","+c[1]+')">الوحدة '+u+": "+esc(first.unit_title)+"</div>";
        h+='<div class="lessons">';
        semLessons.forEach(function(p){
          const L=p[0],i=p[1];if(L.unit!==u)return;
          const done=prog["done"+i]?"<span class=\"done\">✔ أنجزته</span>":"";
          h+='<button class="card" style="background:'+lessonGrad(L,i)+'" onclick="openLesson('+i+')"><span class="ic">'+L.icon+'</span><span class="tt">'+esc(L.title)+'</span><span class="start">📖 ابدأ الشرح</span>'+done+"</button>";
        });
        h+="</div>";
      });
    });
    EXAMS_LIST.forEach(function(e){
      if(subj&&e[2]!==subj)return;
      h+='<a class="exams" href="'+e[0]+'">📝 الاختبارات النهائية للفصل الدراسي الأول — '+esc(e[1])+'</a>';
    });
  });
  h+='<p class="note">📌 أيقونة «الاختبارات النهائية» تفتح ملف الاختبارات الشقيق، فيجب أن تبقى ملفات المنصة كلها في مجلد واحد دون إعادة تسمية.</p></div>';
  return h;
}
function openLesson(i){
  stopGame();stopAudio();
  S.view="lesson";S.lesson=i;S.tab="sharh";
  S.actSel=-1;S.actShown=false;S.writeShown=false;
  S.quizIdx=0;S.quizSel=-1;S.quizShown=false;S.quizScore=0;S.quizDone=false;
  S.game={on:false,score:0,time:60,idx:0,order:[],answered:0,correct:0};
  const L=DATA[i];S.labKind=L.lab;S.lab=LABS[L.lab]?LABS[L.lab].init():{};
  render();
}
function setTab(t){if(t!=="game")stopGame();stopAudio();S.tab=t;render();}
function viewLesson(){
  const L=DATA[S.lesson];
  const tabs=[["sharh","📖 الشرح"],["lab","🧪 المختبر الافتراضي"],["act","✏️ نشاط"],["game","🎮 لعبة"],["quiz","📝 اختبار قصير"]];
  let h='<div class="wrap">';
  h+=AUTO>=0?'<button class="back" onclick="goHome()">🏠 منصة مدرسة الخوير للعلوم – الفصل الدراسي الأول</button>'
             :'<button class="back" onclick="goGrade()">↩ دروس الصف</button>';
  h+='<div class="lessonhead" style="background:'+lessonGrad(L,effIdx())+'"><h2>'+L.icon+" "+esc(L.title)+'</h2><p>'+GRADE_NAMES[GRADE]+" — "+("الفصل الدراسي الأول")+" — الوحدة "+L.unit+": "+esc(L.unit_title)+"</p></div>";
  h+='<div class="tabs">'+tabs.map(function(t){
    return '<button class="tab'+(S.tab===t[0]?" on":"")+'" '+(S.tab===t[0]?'style="background:'+lessonGrad(L,effIdx())+'"':"")+' onclick="setTab(\''+t[0]+'\')">'+t[1]+"</button>";
  }).join("")+"</div>";
  if(S.tab==="sharh")h+=panelSharh(L);
  else if(S.tab==="lab")h+=panelLab(L);
  else if(S.tab==="act")h+=panelAct(L);
  else if(S.tab==="game")h+=panelGame(L);
  else h+=panelQuiz(L);
  h+="</div>";
  return h;
}
function partImg(L,part){
  if(L.imgs&&L.imgs[part])return L.imgs[part];
  if(L.book_img)return {img:L.book_img,cap:L.book_cap,page:L.book_page};
  return null;
}
function figHTML(L,part){
  const im=partImg(L,part||"main");
  if(im)return '<div class="fig"><img src="'+im.img+'" alt="'+esc(im.cap||"صورة توضيحية من الكتاب")+'"'
    +(im.w&&im.h?' width="'+im.w+'" height="'+im.h+'" style="aspect-ratio:'+im.w+"/"+im.h+'"':"")
    +'><div class="figcap">🖼️ '+esc(im.cap||"صورة توضيحية من كتاب الطالب")+' — من كتاب الطالب، الفصل '+(L.sem===1?"الأول":"الثاني")+(im.page?'، صفحة '+im.page:"")+'</div></div>';
  return '<div class="fig">'+svgFor(L.svg)+'</div>';
}
function cardImgHTML(L,i){
  const im=(L.imgs&&L.imgs.cards&&L.imgs.cards[i])||null;
  if(!im)return "";
  return '<img class="cardimg" src="'+im.img+'" alt="'+esc(im.cap||"صورة من الكتاب")+'"'
    +(im.w&&im.h?' width="'+im.w+'" height="'+im.h+'" style="aspect-ratio:'+im.w+"/"+im.h+'"':"")+'>';
}
function panelSharh(L){
  const cards=[["c-def","📌 ما الفكرة؟ (تعريف)",L.defn],["c-why","🤔 لماذا؟ (التفسير)",L.why],
   ["c-ex","🌍 مثال من حياتك",L.example],["c-mist","⚠️ تنبيه: خطأ شائع",L.mistake],
   ["c-link","🔗 اربط بما تعلمته",L.link]];
  let h='<div class="panel">'+figHTML(L,"main");
  cards.forEach(function(c,i){h+='<div class="xcard '+c[0]+'">'+cardImgHTML(L,i)+'<b class="t">'+c[1]+"</b>"+esc(c[2])
    +'<div class="audirow">'+audioBtn("sharh"+i,"استمع إلى الشرح")+"</div></div>";});
  h+='<div class="btnrow"><button class="btn" onclick="setTab(\'lab\')">🧪 جرّب بنفسك في المختبر الافتراضي ←</button></div></div>';
  return h;
}
/* ---------- المختبر ---------- */
function panelLab(L){
  const def=LABS[L.lab];
  let h='<div class="panel"><h3 style="margin-top:0;font-size:23px">🧪 '+esc(L.lab_title)+'</h3><p style="font-size:17px;line-height:1.9">'+esc(L.lab_hint)+'</p><div class="audirow">'+audioBtn("lab","استمع إلى تعليمات المختبر")+"</div>";
  h+='<div class="labstage" id="labStage" onpointerdown="labDrag(event)" onpointermove="labDrag(event)"></div>';
  if(def&&def.controls&&def.controls.length){
    h+='<div class="controls">';
    def.controls.forEach(function(c){
      h+='<div class="ctrl"><label>'+esc(c.label)+'</label>';
      if(c.type==="toggle"){
        h+='<button class="btn ghost" id="tgl-'+c.k+'" onclick="labToggle(\''+c.k+'\')"></button>';
      }else if(c.type==="choice"){
        h+='<div class="btnrow" id="ch-'+c.k+'">'+c.opts.map(function(o){
          return '<button class="btn ghost" data-k="'+c.k+'" data-v="'+esc(o)+'" onclick="labChoice(this)">'+esc(o)+"</button>";
        }).join("")+"</div>";
      }else{
        h+='<input type="range" id="rng-'+c.k+'" data-k="'+c.k+'" min="'+c.min+'" max="'+c.max+'" step="'+(c.step||1)+'" value="'+S.lab[c.k]+'" oninput="labRange(this)">'
          +'<span class="val" id="val-'+c.k+'"></span>';
      }
      h+="</div>";
    });
    h+="</div>";
  }
  if(def&&def.actions&&def.actions.length){
    h+='<div class="btnrow">'+def.actions.map(function(a,i){
      return '<button class="btn'+(i===0?"":" alt")+'" onclick="labAction('+i+')">'+esc(a.label)+"</button>";
    }).join("")+"</div>";
  }
  h+='<div class="result" id="labResult"></div>';
  if(L.imgs&&L.imgs.lab)h+=figHTML(L,"lab");
  h+='<div class="btnrow"><button class="btn alt" onclick="setTab(\'act\')">✏️ انتقل إلى النشاط ←</button></div></div>';
  setTimeout(updateLab,0);
  return h;
}
function updateLab(){
  const def=LABS[S.labKind];if(!def)return;
  const stage=$("labStage"),res=$("labResult");if(!stage||!res)return;
  const out=def.draw(S.lab);
  stage.innerHTML=out.svg;res.textContent=out.msg;
  (def.controls||[]).forEach(function(c){
    if(c.type==="toggle"){const b=$("tgl-"+c.k);if(b)b.textContent=S.lab[c.k]?c.on:c.off;}
    else if(c.type==="choice"){const box=$("ch-"+c.k);if(box){Array.prototype.forEach.call(box.children,function(b){
      const on=b.getAttribute("data-v")===String(S.lab[c.k]);
      b.style.background=on?"linear-gradient(90deg,#0284c7,#059669)":"#fff";
      b.style.color=on?"#fff":"#0369a1";});}}
    else{const r=$("rng-"+c.k),v=$("val-"+c.k);
      if(r&&document.activeElement!==r)r.value=S.lab[c.k];
      if(v)v.textContent=S.lab[c.k]+(c.unit||"");}
  });
}
function labRange(el){S.lab[el.getAttribute("data-k")]=parseFloat(el.value);updateLab();}
function labToggle(k){S.lab[k]=!S.lab[k];updateLab();}
function labChoice(el){S.lab[el.getAttribute("data-k")]=el.getAttribute("data-v");updateLab();}
function labAction(i){const def=LABS[S.labKind];if(def&&def.actions&&def.actions[i]){def.actions[i].do(S.lab);updateLab();}}
function labDrag(ev){
  const def=LABS[S.labKind];if(!def||!def.drag)return;
  if(ev.type==="pointermove"&&ev.buttons!==1)return;
  const stage=$("labStage");if(!stage)return;
  const rect=stage.getBoundingClientRect();
  const frac=clamp((ev.clientX-rect.left)/rect.width,0,1);
  const c=(def.controls||[]).find(function(x){return x.k===def.drag.k;});
  if(!c||c.type)return;
  let v=c.min+frac*(c.max-c.min);
  v=Math.round(v/(c.step||1))*(c.step||1);
  S.lab[c.k]=clamp(v,c.min,c.max);
  updateLab();
}
/* ---------- النشاط ---------- */
function panelAct(L){
  const a=L.act;
  let h='<div class="panel"><h3 style="margin-top:0;font-size:23px">✏️ نشاط تفاعلي — تصحيح فوري</h3>'+figHTML(L,"act");
  h+='<div class="qbox">١) '+esc(a[0])+'</div><div class="audirow">'+audioBtn("actq","استمع إلى السؤال")+'</div><div class="opts">';
  a[1].forEach(function(o,i){
    let cls="opt";
    if(S.actShown&&i===a[2])cls+=" right";
    else if(S.actShown&&i===S.actSel&&i!==a[2])cls+=" wrong";
    else if(i===S.actSel)cls+=" sel";
    h+='<button class="'+cls+'" onclick="actPick('+i+')">'+["أ","ب","ج"][i]+") "+esc(o)+"</button>";
  });
  h+="</div>";
  if(S.actShown){
    const ok=S.actSel===a[2];
    h+='<div class="feedback show '+(ok?"ok":"no")+'">'+(ok?"🎉 أحسنت! إجابة صحيحة. ":"💡 ليست الإجابة الصحيحة. ")+esc(a[3])+'<div class="audirow">'+audioBtn("actx","استمع إلى الشرح")+"</div></div>";
  }else h+='<p style="font-size:16px;color:#475569">اختر إجابتك وستظهر النتيجة فورًا. وقت التفكير مفتوح، خذ وقتك!</p>';
  h+='<div class="qbox" style="margin-top:22px">٢) <label for="writeBox">'+esc(L.write[0])+'</label></div><div class="audirow">'+audioBtn("writeq","استمع إلى السؤال")+"</div>";
  h+='<textarea class="write" id="writeBox" placeholder="اكتب إجابتك هنا بلمس المربع والكتابة…" autocomplete="off"></textarea>';
  h+='<div class="btnrow"><button class="btn" onclick="showWrite()">👁️ اعرض لي الإجابة النموذجية</button></div>';
  if(S.writeShown)h+='<div class="feedback show info">✅ الإجابة النموذجية: '+esc(L.write[1])+'<div class="audirow">'+audioBtn("writex","استمع إلى الإجابة")+"</div></div>";
  h+='<div class="btnrow"><button class="btn alt" onclick="setTab(\'game\')">🎮 انتقل إلى اللعبة ←</button></div></div>';
  return h;
}
function actPick(i){S.actSel=i;S.actShown=true;render(true);}
function showWrite(){S.writeShown=true;const v=$("writeBox")?$("writeBox").value:"";render(true);
  const b=$("writeBox");if(b)b.value=v;}
/* ---------- اللعبة الموقوتة ---------- */
function panelGame(L){
  const g=S.game;
  let h='<div class="panel"><h3 style="margin-top:0;font-size:23px">🎮 لعبة «صح أم خطأ؟» — ضد الساعة!</h3>'+figHTML(L,"game");
  h+='<p style="font-size:17px;line-height:1.9">لديك <b>٦٠ ثانية</b>. كل إجابة صحيحة <b>+١٠ نقاط</b>، والخاطئة <b>−٥ نقاط</b>. هذه اللعبة وحدها موقوتة لأن التوقيت جزء من متعتها؛ أما الشرح والنشاط والاختبار فبلا عدّاد.</p>';
  if(!g.on&&g.answered===0){
    h+='<div class="btnrow"><button class="btn warn" onclick="startGame()">▶ ابدأ اللعبة</button></div></div>';
    return h;
  }
  h+='<div class="scorebar"><span>⏱️ الوقت: <b id="gtime">'+g.time+'</b> ثانية</span><span>⭐ النقاط: '+g.score+'</span><span>✔ صحيحة: '+g.correct+" / "+g.answered+"</span></div>";
  if(g.on){
    const st=L.game[g.order[g.idx%g.order.length]];
    h+='<div class="qbox">'+esc(st[0])+"</div>";
    h+='<div class="btnrow"><button class="btn" onclick="gameAnswer(true)">✅ صح</button><button class="btn warn" onclick="gameAnswer(false)">❌ خطأ</button></div>';
    if(g.lastMsg)h+='<div class="feedback show '+(g.lastOk?"ok":"no")+'">'+esc(g.lastMsg)+"</div>";
  }else{
    h+='<div class="feedback show info">🏁 انتهى الوقت! نقاطك: <b>'+g.score+"</b> — أجبت عن "+g.answered+" عبارة، منها "+g.correct+" صحيحة. "+(g.score>=60?"🏆 رائع، أنت نجم الدرس!":g.score>=30?"👏 جيد جدًا، واصل!":"💪 حاول مرة أخرى وستتحسن!")+"</div>";
    h+='<div class="btnrow"><button class="btn warn" onclick="startGame()">↺ العب مرة أخرى</button><button class="btn alt" onclick="setTab(\'quiz\')">📝 انتقل إلى الاختبار القصير ←</button></div>';
  }
  h+="</div>";
  return h;
}
function startGame(){
  const L=DATA[S.lesson];
  const order=L.game.map(function(_,i){return i;});
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=order[i];order[i]=order[j];order[j]=t;}
  S.game={on:true,score:0,time:60,idx:0,order:order,answered:0,correct:0,lastMsg:"",lastOk:false};
  stopGame();
  gameTimer=setInterval(function(){
    S.game.time--;
    const el=$("gtime");if(el)el.textContent=S.game.time;
    if(S.game.time<=0){S.game.on=false;stopGame();if(S.tab==="game")render(true);}
  },1000);
  render(true);
}
function stopGame(){if(gameTimer){clearInterval(gameTimer);gameTimer=null;}}
function gameAnswer(v){
  const L=DATA[S.lesson],g=S.game;if(!g.on)return;
  const st=L.game[g.order[g.idx%g.order.length]];
  const ok=v===st[1];
  g.answered++;if(ok){g.correct++;g.score+=10;}else g.score=Math.max(0,g.score-5);
  g.lastOk=ok;g.lastMsg=ok?"🎉 صح! +١٠ نقاط":"❌ خطأ، −٥ نقاط. فكّر في العبارة التالية!";
  g.idx++;
  if(g.idx%g.order.length===0){ /* إعادة خلط لجولة جديدة */
    for(let i=g.order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=g.order[i];g.order[i]=g.order[j];g.order[j]=t;}
  }
  render(true);
}
/* ---------- الاختبار القصير ---------- */
function panelQuiz(L){
  const total=L.quiz.length+1;
  let h='<div class="panel"><h3 style="margin-top:0;font-size:23px">📝 اختبار قصير</h3>';
  h+='<p style="font-size:16px;color:#475569">وقت التفكير مفتوح بلا عدّاد. اختر إجابتك (يمكنك تغييرها)، ثم اضغط «اعرض لي الإجابة»، وبعدها «التالي».</p>';
  if(S.quizDone){
    const pct=Math.round(S.quizScore/total*100);
    h+='<div class="feedback show '+(pct>=70?"ok":"info")+'">🏁 نتيجتك: <b>'+S.quizScore+" من "+total+"</b> ("+pct+"٪). "+
      (pct===100?"🏆 ممتاز! أتقنت الدرس تمامًا.":pct>=70?"👏 أحسنت! راجع ما أخطأت فيه.":"💪 لا بأس، أعد قراءة الشرح ثم حاول مرة أخرى.")+"</div>";
    h+='<div class="btnrow"><button class="btn" onclick="restartQuiz()">↺ إعادة الاختبار</button>'
      +(AUTO>=0?'<button class="btn alt" onclick="goHome()">🏠 المنصة</button>':'<button class="btn alt" onclick="goGrade()">↩ دروس أخرى</button>')
      +"</div></div>";
    return h;
  }
  h+='<div class="progress"><i style="width:'+Math.round(S.quizIdx/total*100)+'%"></i></div>';
  h+='<p style="font-weight:800">السؤال '+(S.quizIdx+1)+" من "+total+" — نقاطك حتى الآن: "+S.quizScore+"</p>";
  h+=figHTML(L,S.quizIdx<L.quiz.length?"quiz"+S.quizIdx:"write");
  if(S.quizIdx<L.quiz.length){
    const q=L.quiz[S.quizIdx];
    h+='<div class="qbox">'+esc(q[0])+'</div><div class="audirow">'+audioBtn("quiz"+S.quizIdx,"استمع إلى السؤال")+'</div><div class="opts">';
    q[1].forEach(function(o,i){
      let cls="opt";
      if(S.quizShown&&i===q[2])cls+=" right";
      else if(S.quizShown&&i===S.quizSel&&i!==q[2])cls+=" wrong";
      else if(i===S.quizSel)cls+=" sel";
      h+='<button class="'+cls+'" onclick="quizPick('+i+')">'+["أ","ب","ج"][i]+") "+esc(o)+"</button>";
    });
    h+="</div>";
    if(S.quizShown){
      const ok=S.quizSel===q[2];
      h+='<div class="feedback show '+(ok?"ok":"no")+'">'+(ok?"🎉 إجابة صحيحة! ":"💡 الإجابة الصحيحة مظللة بالأخضر. ")+esc(q[3])+'<div class="audirow">'+audioBtn("quizx"+S.quizIdx,"استمع إلى الشرح")+"</div></div>";
    }
  }else{
    h+='<div class="qbox"><label for="quizWrite">'+esc(L.write[0])+'</label></div><div class="audirow">'+audioBtn("writeq","استمع إلى السؤال")+"</div>";
    h+='<textarea class="write" id="quizWrite" placeholder="اكتب إجابتك هنا…" autocomplete="off"></textarea>';
    if(S.quizShown)h+='<div class="feedback show info">✅ الإجابة النموذجية: '+esc(L.write[1])+'<div class="audirow">'+audioBtn("writex","استمع إلى الإجابة")+'</div><br>قارن إجابتك بها بصدق، ثم اضغط «التالي».</div>';
  }
  h+='<div class="btnrow">';
  if(!S.quizShown)h+='<button class="btn" onclick="quizShow()">👁️ اعرض لي الإجابة</button>';
  else h+='<button class="btn alt" onclick="quizNext()">التالي ←</button>';
  h+="</div></div>";
  return h;
}
function quizPick(i){if(S.quizShown)return;S.quizSel=i;render(true);}
function quizShow(){
  const L=DATA[S.lesson];
  if(S.quizIdx<L.quiz.length&&S.quizSel<0){alert("اختر إجابة أولًا، أو خذ وقتك في التفكير.");return;}
  S.quizShown=true;
  if(S.quizIdx<L.quiz.length&&S.quizSel===L.quiz[S.quizIdx][2])S.quizScore++;
  const v=$("quizWrite")?$("quizWrite").value:"";
  render(true);
  const b=$("quizWrite");if(b)b.value=v;
}
function quizNext(){
  const L=DATA[S.lesson];
  if(S.quizIdx>=L.quiz.length){ /* سؤال الكتابة: نقطة عند الإتمام */
    const b=$("quizWrite");
    if(b&&b.value.trim().length>=4)S.quizScore++;
    S.quizDone=true;
    const prog=loadProg();prog["done"+effIdx()]=1;prog["score"+effIdx()]=S.quizScore;saveProg(prog);
  }else{
    S.quizIdx++;S.quizSel=-1;S.quizShown=false;
  }
  stopAudio();
  render(true);
}
function restartQuiz(){stopAudio();S.quizIdx=0;S.quizSel=-1;S.quizShown=false;S.quizScore=0;S.quizDone=false;render(true);}
/* ---------- البدء ---------- */
if(AUTO>=0&&DATA[AUTO]){openLesson(AUTO);}
else{S.view=(window.__START__==="grade"?"grade":"home");render();}
