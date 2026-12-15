/* মোবাইল কন্ট্রোল: ডিফল্ট লেআউট + টেনে সাজানোর মোড (সেভ হয় localStorage-এ) */
(()=>{
if(!matchMedia('(pointer:coarse)').matches)return;
const B=document.body,$=id=>document.getElementById(id),KEY='chithi.hud.v1';
B.classList.add('touchui');
const NAMES={joy:'জয়স্টিক',jumpbtn:'লাফ',batk:'ভাঙো',buse:'বসাও',landbtn:'নামো/ওঠো',spdbtn:'গতি',explore:'ফিরে যাও',cambtn:'ক্যামেরা',exud:'ওপর/নিচ',ptools:'টুলবার',hbwrap:'হটবার',hudset:'সেটিংস'};
const IDS=Object.keys(NAMES);
// ডিফল্ট কেন্দ্র-বিন্দু (স্ক্রিনের ভগ্নাংশ): l = আড়াআড়ি, p = খাড়া
const DEF={
 l:{joy:[.12,.70],jumpbtn:[.93,.70],batk:[.84,.82],buse:[.93,.47],landbtn:[.79,.56],spdbtn:[.14,.38],explore:[.87,.17],cambtn:[.87,.34],exud:[.93,.62],ptools:[.14,.21],hbwrap:[.5,.95],hudset:[.045,.38]},
 p:{joy:[.27,.80],jumpbtn:[.82,.80],batk:[.62,.80],buse:[.82,.66],landbtn:[.70,.56],spdbtn:[.20,.52],explore:[.74,.10],cambtn:[.74,.17],exud:[.85,.72],ptools:[.5,.24],hbwrap:[.5,.95],hudset:[.08,.45]}
};
const orient=()=>innerWidth>=innerHeight?'l':'p';
const def=(o,id)=>({x:DEF[o][id][0],y:DEF[o][id][1],s:1,o:1});
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const G=()=>((editing?draft:saved).g)||1;
const OKEY='chithi.hud.opts.v1';
const OPT={cam:1,dz:.08,float:true,haptic:true,hide:true};
try{Object.assign(OPT,JSON.parse(localStorage.getItem(OKEY))||{})}catch(e){}
window.HUDS=OPT;
let floatPid=null,joyPid=null,lockSprint=false,optSnap=null;
let draft=null,sel=null,drag=null,pdrag=null,editing=false;
const clone=o=>JSON.parse(JSON.stringify(o));
const get=(src,o,id)=>Object.assign(def(o,id),(src[o]&&src[o][id])||{});
const cur=id=>{const o=orient();(draft[o]=draft[o]||{});return draft[o][id]=Object.assign(def(o,id),draft[o][id]||{})};

// ⚙ বোতাম, ওভারলে, প্যানেল
const wrap=document.createElement('div');
wrap.innerHTML='<button id="hudset" type="button" aria-label="কন্ট্রোল সাজাও"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg></button><div id="hudedit"></div>'+
'<div id="hudpanel" hidden><div class="hp-top"><span class="grip">⠿</span><b>কন্ট্রোল সাজাও</b><span class="hp-name" id="hpname">বাটন ট্যাপ করো</span></div>'+
'<div id="hpv1"><div class="hp-row"><label>এই বাটন <input id="hpsize" type="range" min="40" max="250" step="5" disabled><em id="hpsv">–</em></label><label>সব বাটন <input id="hpall" type="range" min="50" max="200" step="5"><em id="hpav">100%</em></label></div><div class="hp-row"><label>স্বচ্ছতা <input id="hpop" type="range" min="25" max="100" step="5" disabled></label></div></div>'+
'<div id="hpv2" hidden><div class="hp-row"><label>ক্যামেরা গতি <input id="hpcam" type="range" min="30" max="250" step="5"><em id="hpcamv"></em></label><label>ডেডজোন <input id="hpdz" type="range" min="0" max="40" step="2"><em id="hpdzv"></em></label></div>'+
'<div class="hp-row"><button type="button" class="tg" data-k="float">ভাসমান জয়স্টিক</button><button type="button" class="tg" data-k="haptic">ভাইব্রেশন</button><button type="button" class="tg" data-k="hide">অটো-হাইড</button></div>'+
'<div class="hp-row"><button type="button" id="prl">বাঁ-হাতি</button><button type="button" id="prr">ডান-হাতি</button><button type="button" id="prb">বড় বাটন</button></div></div>'+
'<div class="hp-row"><button id="hpmode" type="button"></button><button id="hptab" type="button">অপশন</button><button id="hpreset" type="button">রিসেট</button><button id="hpcancel" type="button">বাতিল</button><button id="hpsave" type="button" class="pri">সেভ</button></div></div>';
while(wrap.firstChild)B.appendChild(wrap.firstChild);
IDS.forEach(id=>{const e=$(id);e&&e.classList.add('hudit')});

function clampC(id,c){
 const el=$(id),W=innerWidth,H=innerHeight;let w=el.offsetWidth,h=el.offsetHeight,x=c.x*W,y=c.y*H;
 if(id!=='joy'){w*=c.s*G();h*=c.s*G()}
 if(w)x=Math.min(Math.max(x,w/2+4),W-w/2-4);
 if(h)y=Math.min(Math.max(y,h/2+4),H-h/2-4);
 return{x:x/W,y:y/H};
}
function apply(){
 zoneSide();
 const o=orient(),src=editing?draft:saved;
 IDS.forEach(id=>{
  const el=$(id);if(!el)return;
  if(id==='joy'&&floatPid!=null)return;
  const c=get(src,o,id),p=clampC(id,c),sc=c.s*G();
  const st=el.style;
  st.position='fixed';st.right='auto';st.bottom='auto';
  st.left=(p.x*innerWidth)+'px';st.top=(p.y*innerHeight)+'px';
  st.transform=id==='joy'?'translate(-50%,-50%)':'translate(-50%,-50%) scale('+sc+')';
  st.opacity=c.o;st.setProperty('--s',sc);
 });
}
function zoneSide(){const c=get(editing?draft:saved,orient(),'joy');const z=$('joyzone');if(z){z.style.left=c.x<.5?'0':'50%'}}
function hit(x,y){
 let best=null,area=1e12;
 IDS.forEach(id=>{
  const el=$(id);if(!el||getComputedStyle(el).display==='none')return;
  const r=el.getBoundingClientRect();if(!r.width)return;
  if(x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8){const a=r.width*r.height;if(a<area){area=a;best=id}}
 });
 return best;
}
function select(id){
 sel=id;IDS.forEach(i=>{const e=$(i);e&&e.classList.toggle('hudsel',i===id)});
 const s=$('hpsize'),p=$('hpop');s.disabled=p.disabled=!id;
 $('hpname').textContent=id?NAMES[id]:'বাটন ট্যাপ করো';
 if(id){const c=cur(id);s.value=Math.round(c.s*100);p.value=Math.round(c.o*100);$('hpsv').textContent=Math.round(c.s*100)+'%'}else $('hpsv').textContent='–'
}
function modeLabel(){$('hpmode').textContent=B.classList.contains('he-walk')?'মোড: 🚶 হাঁটা':'মোড: 🕊 ওড়া'}
function open(){
 draft=clone(saved);optSnap=Object.assign({},OPT);editing=true;showTab(1);syncOpts();B.classList.add('hudedit');
 B.classList.toggle('he-walk',B.classList.contains('walking'));
 $('hudpanel').hidden=false;$('hudpanel').style.left='';$('hudpanel').style.top='';$('hudpanel').style.transform='';
 modeLabel();$('hpall').value=Math.round(G()*100);$('hpav').textContent=$('hpall').value+'%';select(null);apply();
}
function close(save){
 if(save){saved=clone(draft);try{localStorage.setItem(KEY,JSON.stringify(saved));localStorage.setItem(OKEY,JSON.stringify(OPT))}catch(e){}}else if(optSnap)Object.assign(OPT,optSnap);
 editing=false;drag=pdrag=null;B.classList.remove('hudedit','he-walk');$('hudpanel').hidden=true;
 IDS.forEach(i=>{const e=$(i);e&&e.classList.remove('hudsel')});apply();
}
$('hudset').addEventListener('click',()=>{if(!editing)open()});
$('hpsave').onclick=()=>close(true);
$('hpcancel').onclick=()=>close(false);
$('hpreset').onclick=()=>{draft[orient()]={};draft.g=1;$('hpall').value=100;$('hpav').textContent='100%';apply();select(sel)};
$('hpall').oninput=e=>{draft.g=e.target.value/100;$('hpav').textContent=e.target.value+'%';apply()};
$('hpmode').onclick=()=>{B.classList.toggle('he-walk');modeLabel();select(null);apply()};
$('hpsize').oninput=e=>{if(sel){cur(sel).s=e.target.value/100;$('hpsv').textContent=e.target.value+'%';apply();const c=cur(sel),p=clampC(sel,c);c.x=p.x;c.y=p.y;apply()}};
$('hpop').oninput=e=>{if(sel){cur(sel).o=e.target.value/100;apply()}};

// সাজানোর সময় গেমের সব ইনপুট আটকে, নিজে টানা সামলাই (app.js-এর আগে লোড হয়)
const W_=addEventListener.bind(window);
W_('pointerdown',e=>{
 if(!editing)return;e.stopImmediatePropagation();
 const g=e.target.closest&&e.target.closest('#hudpanel .grip');
 if(g){const pn=$('hudpanel'),r=pn.getBoundingClientRect();pn.style.transform='none';pn.style.left=r.left+'px';pn.style.top=r.top+'px';pdrag={pid:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};return}
 if(e.target.closest&&e.target.closest('#hudpanel'))return;
 e.preventDefault();
 const id=hit(e.clientX,e.clientY);select(id);
 if(id){const c=cur(id);drag={pid:e.pointerId,id,sx:e.clientX,sy:e.clientY,x0:c.x,y0:c.y}}
},true);
W_('pointermove',e=>{
 if(!editing)return;e.stopImmediatePropagation();
 if(pdrag&&e.pointerId===pdrag.pid){const pn=$('hudpanel');pn.style.left=Math.max(0,Math.min(innerWidth-60,e.clientX-pdrag.dx))+'px';pn.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-pdrag.dy))+'px';return}
 if(drag&&e.pointerId===drag.pid){
  const c=cur(drag.id);c.x=drag.x0+(e.clientX-drag.sx)/innerWidth;c.y=drag.y0+(e.clientY-drag.sy)/innerHeight;
  const p=clampC(drag.id,c);c.x=p.x;c.y=p.y;apply();
 }
},true);
const end=e=>{if(!editing)return;e.stopImmediatePropagation();if(drag&&e.pointerId===drag.pid)drag=null;if(pdrag&&e.pointerId===pdrag.pid)pdrag=null};
W_('pointerup',end,true);W_('pointercancel',end,true);
W_('click',e=>{if(!editing)return;if(e.target.closest&&e.target.closest('#hudpanel'))return;e.stopImmediatePropagation();e.preventDefault()},true);

W_('resize',()=>{apply();if(editing)select(sel)});
W_('orientationchange',()=>setTimeout(apply,250));
const cb=$('cambtn'),cs=cb&&cb.querySelector('span');if(cs)new MutationObserver(()=>cb.classList.toggle('auto',/অটো/.test(cs.textContent))).observe(cs,{childList:true,characterData:true,subtree:true});
new MutationObserver(apply).observe(B,{attributes:true,attributeFilter:['class']});
apply();zoneSide();setTimeout(apply,600);setTimeout(apply,2500);

// ---------- অপশন ট্যাব ----------
function showTab(n){$('hpv1').hidden=n!==1;$('hpv2').hidden=n!==2;$('hptab').textContent=n===1?'অপশন':'বাটন'}
function syncOpts(){
 $('hpcam').value=Math.round(OPT.cam*100);$('hpcamv').textContent=Math.round(OPT.cam*100)+'%';
 $('hpdz').value=Math.round(OPT.dz*100);$('hpdzv').textContent=Math.round(OPT.dz*100)+'%';
 document.querySelectorAll('#hudpanel .tg').forEach(b=>b.classList.toggle('on',!!OPT[b.dataset.k]));
}
$('hptab').onclick=()=>showTab($('hpv1').hidden?1:2);
$('hpcam').oninput=e=>{OPT.cam=e.target.value/100;$('hpcamv').textContent=e.target.value+'%'};
$('hpdz').oninput=e=>{OPT.dz=e.target.value/100;$('hpdzv').textContent=e.target.value+'%'};
document.querySelectorAll('#hudpanel .tg').forEach(b=>b.onclick=()=>{OPT[b.dataset.k]=!OPT[b.dataset.k];syncOpts();zoneSide();idleReset()});
$('prr').onclick=()=>{draft[orient()]={};apply();select(sel)};
$('prl').onclick=()=>{const o=orient();draft[o]={};IDS.forEach(id=>{draft[o][id]={x:1-DEF[o][id][0],y:DEF[o][id][1],s:1,o:1}});apply();select(sel)};
$('prb').onclick=()=>{draft.g=1.4;$('hpall').value=140;$('hpav').textContent='140%';apply()};

// ---------- ভাসমান জয়স্টিক ----------
const zone=document.createElement('button');zone.id='joyzone';zone.type='button';zone.tabIndex=-1;zone.setAttribute('aria-hidden','true');B.appendChild(zone);
const joy=$('joy');joy.insertAdjacentHTML('beforeend','<b class="lockb"><svg class="ic" viewBox="0 0 24 24"><path d="M6 11l6-6 6 6M6 18l6-6 6 6"/></svg></b>');
const sprintKey=on=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:'Control'}));
function setLock(on){if(on===lockSprint)return;lockSprint=on;joy.classList.toggle('locked',on);sprintKey(on);if(on)toast('দৌড় লক ✓ — নিচে টানলে খুলবে')}
function toast(t){const e=$('toast');if(!e)return;e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
zone.addEventListener('pointerdown',e=>{
 if(!OPT.float||editing)return;
 e.preventDefault();
 const r=joy.getBoundingClientRect(),R=r.width/2;
 const cx=Math.min(Math.max(e.clientX,R+4),innerWidth-R-4),cy=Math.min(Math.max(e.clientY,R+4),innerHeight-R-4);
 floatPid=e.pointerId;joyPid=e.pointerId;
 joy.style.left=cx+'px';joy.style.top=cy+'px';
 joy.dispatchEvent(new PointerEvent('pointerdown',{pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,clientX:e.clientX,clientY:e.clientY,bubbles:true,cancelable:true}));
});
const rel=e=>{
 if(e.pointerId===floatPid){floatPid=null;apply()}
 if(e.pointerId===joyPid)joyPid=null;
};
W_('pointerup',rel);W_('pointercancel',rel);
// স্প্রিন্ট লক: জয়স্টিকের চেয়ে বেশি ওপরে টানলে
W_('pointermove',e=>{
 if(editing||e.pointerId!==joyPid)return;
 const r=joy.getBoundingClientRect(),R=r.width/2,dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R),d=Math.hypot(dx,dy);
 if(!lockSprint&&d>R*1.3&&dy<-d*.7)setLock(true);
 else if(lockSprint&&dy>R*.3)setLock(false);
},true);
W_('pointerdown',e=>{if(!editing&&e.target.closest&&e.target.closest('#joy')&&joyPid==null)joyPid=e.pointerId},true);

// ---------- হ্যাপটিক + অটো-হাইড ----------
const HAP='#jumpbtn,#batk,#buse,#landbtn,#spdbtn,#explore,#cambtn,#exud button,#ptools button,#hotbar .hbm,#hudset,#joy,#joyzone';
let downs=0,idleT=0;
function idleReset(){B.classList.remove('hud-idle');clearTimeout(idleT);if(OPT.hide&&downs===0)idleT=setTimeout(()=>{if(B.classList.contains('explore')&&!editing)B.classList.add('hud-idle')},4000)}
W_('pointerdown',e=>{
 downs++;idleReset();
 if(!editing&&OPT.haptic&&navigator.vibrate&&e.target.closest&&e.target.closest(HAP))navigator.vibrate(e.target.closest('#joy,#joyzone')?8:14);
},true);
const up=()=>{downs=Math.max(0,downs-1);idleReset()};
W_('pointerup',up,true);W_('pointercancel',up,true);
idleReset();

// ---------- লাফ ডবল-ট্যাপ = ওড়া ----------
let lastJ=0;
$('jumpbtn').addEventListener('pointerdown',()=>{const t=performance.now();if(t-lastJ<320){const f=$('bfly');f&&f.click();lastJ=0}else lastJ=t});

// ---------- ভাঙো ডবল-ট্যাপ = একটানা লক ----------
const ba=$('batk');let lastA=0,lockA=false;
ba.addEventListener('pointerdown',()=>{const t=performance.now();if(lockA){lockA=false;ba.classList.remove('locked');return}if(t-lastA<320){lockA=true;ba.classList.add('locked');toast('একটানা ভাঙা চালু — আবার চাপলে বন্ধ')}lastA=t},true);
['pointerup','pointerleave','pointercancel'].forEach(n=>W_(n,e=>{if(lockA&&e.target===ba&&!editing)e.stopImmediatePropagation()},true));
ba.addEventListener('pointerup',e=>{},true);

// হাঁটা শেষ হলে লক খুলে দাও
new MutationObserver(()=>{if(!B.classList.contains('walking')){setLock(false);if(lockA){lockA=false;ba.classList.remove('locked')}}}).observe(B,{attributes:true,attributeFilter:['class']});
})();
