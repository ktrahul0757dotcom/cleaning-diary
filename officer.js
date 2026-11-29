const V='13.4.0',CDN=`https://www.gstatic.com/firebasejs/${V}/`;
const $=s=>document.querySelector(s);
const show=v=>document.querySelectorAll('.view').forEach(e=>e.classList.toggle('active',e.id===v));
const LABELS=['','★ വളരെ മോശം (Very poor)','★★ മോശം (Poor)','★★★ ശരാശരി (Average)','★★★★ നല്ലത് (Good)','★★★★★ വളരെ നല്ലത് (Excellent)'];
const WAIT_MS=90*1000;
const LS_KEY='bhadram_of_field_last';
const PLACE_RE=/^[A-Za-z0-9_-]{5,40}$/;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE=/^\d{4}-\d{2}$/;
const params=new URLSearchParams(location.search);
const EMU=params.has('emulator');

function parseReportId(r){r=String(r||'').trim();let m;
  if((m=/^DR-(\d{4})(\d{2})(\d{2})$/.exec(r)))return {kind:'day',report:r,date:`${m[1]}-${m[2]}-${m[3]}`};
  if((m=/^MR-(\d{4})(\d{2})$/.exec(r)))return {kind:'month',report:r,month:`${m[1]}-${m[2]}`};
  if((m=/^WE-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})-([A-Za-z0-9]{4,8})$/.exec(r)))return {kind:'entry',report:r,date:`${m[1]}-${m[2]}-${m[3]}`,time:`${m[4]}:${m[5]}`,entryKey:m[6]};
  return null}
function ymdFromCompact(s){s=String(s||'').trim();if(/^\d{8}$/.test(s))return s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;return ''}
function ymFromCompact(s){s=String(s||'').trim();if(/^\d{6}$/.test(s))return s.slice(0,4)+'-'+s.slice(4,6);if(/^\d{4}-\d{2}$/.test(s))return s;return ''}

const _pr=parseReportId(params.get('r')||params.get('report')||'');
let aboutDate=ymdFromCompact(params.get('d')||'')||(_pr&&_pr.date)||(params.get('date')||'').trim();
let aboutMonth=ymFromCompact(params.get('m')||'')||(_pr&&_pr.month)||(params.get('month')||'').trim();
let aboutCircle=(params.get('circle')||params.get('c')||'').trim();
let aboutEntry=(params.get('entry')||params.get('e')||'').trim();
let aboutReport=(_pr&&_pr.report)||(params.get('report')||params.get('r')||'').trim();
const placeList=(params.get('p')||params.get('places')||'').split(',').map(s=>s.trim()).filter(id=>PLACE_RE.test(id));
let placeId=(params.get('place')||'').trim();if(!PLACE_RE.test(placeId)&&placeList.length===1)placeId=placeList[0];if(!PLACE_RE.test(placeId))placeId='';
let place=null,rating=0,staff=null;
let cfg=window.FIREBASE_CONFIG;if(!cfg&&EMU)cfg={apiKey:'demo-key',authDomain:'demo-cleaning.firebaseapp.com',projectId:'demo-cleaning',appId:'1:1:web:1'};
const bad=msg=>{if(msg)$('#badMsg').innerHTML=msg;show('v-bad')};
if(!cfg){bad();throw new Error('missing config')}

function fmtAboutDate(d){if(!d||!DATE_RE.test(d))return d||'';try{return new Date(d+'T12:00:00').toLocaleDateString('ml-IN',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
let aboutWorkers=[];
function ctxHTML(){const bits=[];if(aboutDate&&DATE_RE.test(aboutDate))bits.push('തീയതി: <b>'+fmtAboutDate(aboutDate)+'</b>');else if(aboutMonth&&MONTH_RE.test(aboutMonth))bits.push('മാസം: <b>'+esc(aboutMonth)+'</b>');
  if(aboutCircle)bits.push('സർക്കിൾ: <b>'+esc(aboutCircle)+'</b>');
  if(aboutReport)bits.push('റിപ്പോർട്ട്: <b>'+esc(aboutReport)+'</b>');
  if(place&&place.name)bits.push('സ്ഥലം: <b>'+esc(place.name)+'</b>');
  if(aboutWorkers.length)bits.push(aboutWorkers.map(n=>'ജീവനക്കാരൻ - <b>'+esc(n)+'</b>').join(' · '));
  if(!bits.length)return '';
  return 'ഈ അഭിപ്രായം ഈ ശുചീകരണ ജോലിയുടെ ഫീൽഡ് പരിശോധനയെക്കുറിച്ചാണ്. <span class="en">(This is a field inspection of the work below.)</span><br>'+bits.join(' · ')}
function showCtx(){const el=$('#fbCtx');const t=ctxHTML();if(t){el.innerHTML=t;el.hidden=false}else el.hidden=true}
const JD_CITY='തിരുവനന്തപുരം നഗരസഭ',JD_CIRCLE_DEFAULT='സെക്രട്ടേറിയറ്റ് സർക്കിൾ';
function setJd(circle){aboutCircle=(circle||'').trim();const c=aboutCircle||JD_CIRCLE_DEFAULT;const el=$('#jdLines');if(el)el.textContent=JD_CITY+' / '+c;const box=$('#jd');if(box)box.classList.add('on');showCtx()}
async function loadReportCircle(){
  let fromDoc='';
  if(aboutReport){
    try{if(!auth.currentUser)await A.signInAnonymously(auth);
      const s=await F.getDoc(F.doc(db,'reports',aboutReport));
      if(s.exists()){const d=s.data()||{};fromDoc=String(d.circle||(Array.isArray(d.circles)?d.circles.filter(Boolean).join(', '):'')||'').replace(/\s+/g,' ').trim()}
    }catch(e){console.warn('report circle',e.code||e.message)}
  }
  setJd(fromDoc||aboutCircle);
}
function loginHref(){const u=new URL('index.html',location.href);const p=new URLSearchParams(location.search);p.set('go','officer');if(EMU&&!p.has('emulator'))p.set('emulator','1');u.search=p.toString();return u.toString()}

const [{initializeApp},A,F]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);
const app=initializeApp(cfg);
const auth=A.getAuth(app);const db=F.getFirestore(app);
if(EMU){A.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080)}

function isOfficerRole(role){return role==='admin'||role==='supervisor'||role==='officer'}
function setVerifiedUI(){
  const box=$('#verif'),btn=$('#loginBtn');
  if(staff&&isOfficerRole(staff.role)){
    box.hidden=false;box.className='verif on';
    box.innerHTML='സ്ഥിരീകരിച്ചത് / Verified — ലോഗിൻ ചെയ്ത ഉദ്യോഗസ്ഥൻ: <b>'+esc(staff.name||staff.email||'')+'</b>';
    btn.hidden=true;
    if(staff.name&&!$('#ofName').value)$('#ofName').value=staff.name;
    if((staff.desig||'')&&!$('#ofDesig').value)$('#ofDesig').value=staff.desig;
  }else{
    box.hidden=false;box.className='verif off';
    box.innerHTML='ലോഗിൻ ചെയ്യാതെ / Not verified — പേരും തസ്തികയും ടൈപ്പ് ചെയ്ത് സമർപ്പിക്കാം. ലോഗിൻ ചെയ്താൽ സ്ഥിരീകരിക്കും.';
    btn.hidden=false;
  }
}

async function readStaff(){
  const u=auth.currentUser;
  staff=null;
  if(!u||u.isAnonymous)return;
  try{const s=await F.getDoc(F.doc(db,'users',u.uid));if(s.exists())staff={uid:u.uid,...s.data()}}catch(e){console.warn(e)}
}

async function loadPlace(id){try{const s=await F.getDoc(F.doc(db,'places',id));if(!s.exists())return null;placeId=id;place={id:s.id,...s.data()};return place}catch(e){return null}}

setJd(aboutCircle);
$('#ofName').value=localStorage.getItem('bhadram_of_name')||'';
$('#ofDesig').value=localStorage.getItem('bhadram_of_desig')||'';
$('#ofPhone').value=localStorage.getItem('bhadram_of_phone')||'';
$('#stars').innerHTML=[1,2,3,4,5].map(i=>`<button type="button" data-r="${i}" aria-label="${i} star">★</button>`).join('');
$('#stars').onclick=e=>{const b=e.target.closest('button');if(!b)return;rating=+b.dataset.r;document.querySelectorAll('#stars button').forEach(x=>x.classList.toggle('on',+x.dataset.r<=rating));$('#slabel').textContent=LABELS[rating];$('#err').textContent=''};
$('#ofRemarks').oninput=()=>$('#rc').textContent=$('#ofRemarks').value.length;
$('#ofSuggest').oninput=()=>$('#sc').textContent=$('#ofSuggest').value.length;
$('#loginBtn').onclick=async()=>{
  try{if(auth.currentUser&&auth.currentUser.isAnonymous)await A.signOut(auth)}catch(e){}
  location.href=loginHref();
};

async function setupPlaces(){
  const ids=[...new Set([placeId,...placeList].filter(id=>PLACE_RE.test(id)))];
  if(!ids.length){$('#placeCard').hidden=true;return}
  const rows=[];for(const id of ids){const p=await loadPlace(id);if(p)rows.push(p)}
  if(!rows.length){$('#placeCard').hidden=true;place=null;placeId='';return}
  if(rows.length===1){place=rows[0];placeId=rows[0].id;$('#placeCard').hidden=true;return}
  place=null;placeId='';
  $('#placeCard').hidden=false;
  $('#pickList').innerHTML=`<button type="button" data-pid=""><b>ഈ ദിവസത്തെ ജോലി മൊത്തത്തിൽ</b><span class="en">This day's work overall (no single place)</span></button>`+
    rows.map(p=>`<button type="button" data-pid="${p.id}"><b>${esc(p.name||p.id)}</b><span class="en">${[p.ward,p.area].filter(Boolean).join(' · ')}</span></button>`).join('');
  $('#pickList').onclick=e=>{const b=e.target.closest('button[data-pid]');if(!b)return;
    const id=b.dataset.pid;
    [...$('#pickList').querySelectorAll('button')].forEach(x=>x.style.background='');
    b.style.background='#e8f6ec';
    if(!id){place=null;placeId='';$('#placeChosen').textContent='ഈ ദിവസത്തെ ജോലി മൊത്തത്തിൽ തിരഞ്ഞെടുത്തു.';}
    else {place=rows.find(p=>p.id===id)||null;placeId=id;$('#placeChosen').textContent=place?('സ്ഥലം: '+place.name):'';}
    showCtx();
  };
}

async function loadWorkers(){
  aboutWorkers=[];
  try{
    if(!auth.currentUser||auth.currentUser.isAnonymous)return;
    const col=F.collection(db,'entries');
    const snaps=[];
    if(aboutDate&&DATE_RE.test(aboutDate))snaps.push(await F.getDocs(F.query(col,F.where('date','==',aboutDate))));
    else if(aboutMonth&&MONTH_RE.test(aboutMonth)){
      const a=aboutMonth+'-01',b=aboutMonth+'-31';
      snaps.push(await F.getDocs(F.query(col,F.where('date','>=',a),F.where('date','<=',b))));
    }
    const names=[];
    snaps.forEach(s=>s.docs.forEach(d=>{const n=(d.data().workerName||'').trim();if(n&&!names.includes(n))names.push(n)}));
    aboutWorkers=names;
  }catch(e){console.warn('workers',e.code||e)}
}

A.onAuthStateChanged(auth,async()=>{await readStaff();setVerifiedUI();await loadWorkers();showCtx()});

(async()=>{
  try{
    try{if(!auth.currentUser)await A.signInAnonymously(auth)}catch(e){console.warn('anon',e.code||e.message)}
    await loadReportCircle();
    await setupPlaces();
    await readStaff();
    setVerifiedUI();
    await loadWorkers();
    showCtx();
    show('v-form');
  }catch(e){console.error(e);bad(`⚠️ കണക്ഷൻ പ്രശ്നം. ഇൻ്റർനെറ്റ് പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.<br><span class="en">Connection problem (${esc(e.code||e.message)}).</span>`)}
})();

$('#send').onclick=async()=>{
  $('#err').textContent='';
  const name=$('#ofName').value.trim().slice(0,80);
  const desig=$('#ofDesig').value.trim().slice(0,120);
  const remarks=$('#ofRemarks').value.trim().slice(0,2000);
  const suggestions=$('#ofSuggest').value.trim().slice(0,2000);
  const phone=$('#ofPhone').value.replace(/[^\d+]/g,'').slice(0,15);
  const visited=!!$('#ofVisited').checked;
  if(name.length<2){$('#err').textContent='✍️ ഉദ്യോഗസ്ഥന്റെ പേര് എഴുതുക (Please enter the officer’s name)';return}
  if(desig.length<2){$('#err').textContent='✍️ തസ്തിക / ഓഫീസ് എഴുതുക (Please enter designation / office)';return}
  if(!rating){$('#err').textContent='⭐ റേറ്റിംഗ് തിരഞ്ഞെടുക്കുക (Please choose a star rating)';return}
  if(!remarks){$('#err').textContent='✍️ ഫീൽഡ് പരിശോധന അഭിപ്രായം എഴുതുക (Please enter field remarks)';return}
  if(phone&&phone.replace(/\D/g,'').length<10){$('#err').textContent='📞 ഫോൺ നമ്പർ ശരിയല്ല (Phone number looks wrong)';return}
  const last=+localStorage.getItem(LS_KEY)||0,wait=Math.ceil((last+WAIT_MS-Date.now())/1000);
  if(wait>0){$('#err').innerHTML=`⏳ അൽപ്പ സമയം മുമ്പ് ഒരു അഭിപ്രായം രേഖപ്പെടുത്തിയിട്ടുണ്ട്. ${wait} സെക്കൻഡ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.<br><span class="en">Please wait ${wait}s before sending another remark.</span>`;return}
  const btn=$('#send');btn.disabled=true;btn.textContent='⏳ രേഖപ്പെടുത്തുന്നു… (Saving)';
  try{
    if(!auth.currentUser)await A.signInAnonymously(auth);
    await readStaff();
    const u=auth.currentUser;if(!u)throw new Error('not signed in');
    const verified=!!(staff&&isOfficerRole(staff.role)&&!u.isAnonymous);
    const b=F.writeBatch(db);
    const ref=F.doc(F.collection(db,'officerField'));
    b.set(F.doc(db,'officerFieldRate',u.uid),{last:F.serverTimestamp()});
    const data={name,desig,remarks,rating,visited,verified,uid:u.uid,status:'visible',createdAt:F.serverTimestamp()};
    if(verified)data.officerUid=u.uid;
    if(suggestions)data.suggestions=suggestions;
    if(aboutDate&&DATE_RE.test(aboutDate)){data.date=aboutDate;data.month=aboutDate.slice(0,7)}
    else if(aboutMonth&&MONTH_RE.test(aboutMonth))data.month=aboutMonth;
    if(aboutCircle)data.circle=aboutCircle.slice(0,80);
    if(aboutReport)data.report=aboutReport.slice(0,40);
    if(aboutEntry&&PLACE_RE.test(aboutEntry))data.entryId=aboutEntry;
    if(placeId&&PLACE_RE.test(placeId))data.placeId=placeId;
    if(place&&place.name)data.placeName=String(place.name).slice(0,150);
    b.set(ref,data);
    if(phone)b.set(F.doc(db,'officerField',ref.id,'private','contact'),{phone});
    await b.commit();
    localStorage.setItem(LS_KEY,Date.now());
    localStorage.setItem('bhadram_of_name',name);
    localStorage.setItem('bhadram_of_desig',desig);
    if(phone)localStorage.setItem('bhadram_of_phone',phone);
    $('#doneStars').textContent='★'.repeat(rating)+'☆'.repeat(5-rating);
    $('#doneBadge').textContent=verified?'സ്ഥിരീകരിച്ചത് / Verified':'ലോഗിൻ ചെയ്യാതെ / Not verified';
    $('#doneName').textContent=name+(desig?' · '+desig:'');
    show('v-done');window.scrollTo(0,0);
  }catch(e){
    console.error(e);
    $('#err').innerHTML=e.code==='permission-denied'
      ?`⏳ അൽപ്പ സമയം മുമ്പ് രേഖപ്പെടുത്തിയിട്ടുണ്ട്, അല്ലെങ്കിൽ വിവരങ്ങൾ ശരിയല്ല. കുറച്ച് നേരം കഴിഞ്ഞ് ശ്രമിക്കുക.<br><span class="en">Recently submitted or invalid data. Please wait and try again.</span>`
      :`⚠️ രേഖപ്പെടുത്താനായില്ല (${esc(e.code||e.message)}). ഇൻ്റർനെറ്റ് പരിശോധിക്കുക.`;
  }finally{btn.disabled=false;btn.innerHTML='<svg class="ic"><use href="#i-send"/></svg>രേഖപ്പെടുത്തുക <span class="en">(Submit)</span>'}
};
