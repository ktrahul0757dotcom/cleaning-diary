const V='13.4.0',CDN=`https://www.gstatic.com/firebasejs/${V}/`;
const $=s=>document.querySelector(s);
const show=v=>document.querySelectorAll('.view').forEach(e=>e.classList.toggle('active',e.id===v));
const LABELS=['','😞 വളരെ മോശം (Very poor)','🙁 മോശം (Poor)','😐 ശരാശരി (Average)','🙂 നല്ലത് (Good)','😄 വളരെ നല്ലത് (Excellent)'];
const WAIT_MIN=10;
const params=new URLSearchParams(location.search);const EMU=params.has('emulator');
const PLACE_RE=/^[A-Za-z0-9_-]{5,40}$/;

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
const aboutEntry=(params.get('entry')||params.get('e')||'').trim();
const aboutReport=(_pr&&_pr.report)||(params.get('report')||params.get('r')||'').trim();
const placeList=(params.get('p')||params.get('places')||'').split(',').map(s=>s.trim()).filter(id=>PLACE_RE.test(id));
let placeId=(params.get('place')||'').trim();if(!PLACE_RE.test(placeId)&&placeList.length===1)placeId=placeList[0];if(!PLACE_RE.test(placeId))placeId='';
let cfg=window.FIREBASE_CONFIG;if(!cfg&&EMU)cfg={apiKey:'demo-key',authDomain:'demo-cleaning.firebaseapp.com',projectId:'demo-cleaning',appId:'1:1:web:1'};
const bad=msg=>{if(msg)$('#badMsg').innerHTML=msg;show('v-bad')};
if(!cfg){bad();throw new Error('bad link')}
const hasAbout=!!(aboutReport||aboutDate||aboutMonth||placeId||placeList.length);
if(!hasAbout){bad();throw new Error('bad link')}
function fmtAboutDate(d){if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(d))return d||'';try{return new Date(d+'T12:00:00').toLocaleDateString('ml-IN',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}}
function ctxHTML(){const bits=[];if(aboutDate)bits.push('തീയതി: <b>'+fmtAboutDate(aboutDate)+'</b>');else if(aboutMonth)bits.push('മാസം: <b>'+aboutMonth+'</b>');
  if(aboutCircle)bits.push('സർക്കിൾ: <b>'+aboutCircle.replace(/</g,'')+'</b>');
  if(aboutReport)bits.push('റിപ്പോർട്ട്: <b>'+aboutReport.replace(/</g,'')+'</b>');
  if(!bits.length)return '';
  return 'ഈ അഭിപ്രായം ഈ ശുചീകരണ ജോലിയെക്കുറിച്ചാണ്. <span class="en">(This feedback is about the cleaning below.)</span><br>'+bits.join(' · ')}
function showCtx(){const t=ctxHTML();['#fbCtx','#fbCtxPick'].forEach(sel=>{const el=$(sel);if(!el)return;if(t){el.innerHTML=t;el.hidden=false}else el.hidden=true})}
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

const [{initializeApp},A,F]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);
const app=initializeApp(cfg,'feedback'); // separate app name: never mixes with staff login
const auth=A.getAuth(app);const db=F.getFirestore(app);
if(EMU){A.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080)}

(async()=>{
let place=null,rating=0,photo=null,placeUnknown=false;
try{if(!auth.currentUser)await A.signInAnonymously(auth)}catch(e){console.warn('anon',e.code||e.message)}
await loadReportCircle();
function fillPlaceHead(){if(!place)return;$('#plName').textContent=place.name;$('#plSub').textContent=[place.typeLabel?((place.typeIcon||'')+' '+place.typeLabel+(place.typeOther?': '+place.typeOther:'')):'',place.ward,place.area].filter(Boolean).join(' · ')}
function fallbackPlaceId(){const r=aboutReport||'';if(/^[A-Za-z0-9-]{4,36}$/.test(r))return 'r_'+r;
  if(aboutDate&&/^\d{4}-\d{2}-\d{2}$/.test(aboutDate))return 'r_D'+aboutDate.replace(/-/g,'');
  if(aboutMonth&&/^\d{4}-\d{2}$/.test(aboutMonth))return 'r_M'+aboutMonth.replace(/-/g,'');
  return 'r_open'}
function showFallbackForm(){placeUnknown=true;place=null;placeId=fallbackPlaceId();
  const kn=$('#plKnown'),un=$('#plUnknown');if(kn)kn.hidden=true;if(un)un.hidden=false;show('v-form')}
function showForm(){const kn=$('#plKnown'),un=$('#plUnknown');if(kn)kn.hidden=!!placeUnknown;if(un)un.hidden=!placeUnknown;fillPlaceHead();show('v-form')}
async function loadPlace(id){try{const s=await F.getDoc(F.doc(db,'places',id));if(!s.exists())return null;placeId=id;place={id:s.id,...s.data()};return place}catch(e){console.error('loadPlace',id,e);return null}}
try{try{if(!auth.currentUser)await A.signInAnonymously(auth)}catch(e){console.error('anon',e)}
  let rows=[];
  if(placeId){const p=await loadPlace(placeId);if(p)rows=[p]}
  else if(placeList.length){for(const id of placeList){const p=await loadPlace(id);if(p)rows.push(p)}}
  if(rows.length===1){placeId=rows[0].id;place=rows[0];placeUnknown=false;showForm()}
  else if(rows.length>1){place=null;placeId='';placeUnknown=false;
    $('#pickList').innerHTML=rows.map(p=>`<button type="button" data-pid="${p.id}"><b>${p.name||p.id}</b><span class="en">${[p.ward,p.area].filter(Boolean).join(' · ')}</span></button>`).join('');
    $('#pickList').onclick=async e=>{const b=e.target.closest('button[data-pid]');if(!b)return;if(!await loadPlace(b.dataset.pid)){showFallbackForm();$('#err').textContent='⚠️ സ്ഥലം കണ്ടെത്താനായില്ല. പേര് ടൈപ്പ് ചെയ്യുക.';return}placeUnknown=false;showForm()};
    show('v-pick');
  }else showFallbackForm()}
catch(e){console.error(e);showFallbackForm()}
$('#stars').innerHTML=[1,2,3,4,5].map(i=>`<button type="button" data-r="${i}" aria-label="${i} star">★</button>`).join('');
$('#stars').onclick=e=>{const b=e.target.closest('button');if(!b)return;rating=+b.dataset.r;document.querySelectorAll('#stars button').forEach(x=>x.classList.toggle('on',+x.dataset.r<=rating));$('#slabel').textContent=LABELS[rating];$('#err').textContent=''};
$('#comment').oninput=()=>$('#cc').textContent=$('#comment').value.length;
$('#suggestion').oninput=()=>$('#sc').textContent=$('#suggestion').value.length;
if(place)showForm();

function loadImage(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('bad image'));i.src=src})}
async function decodeImage(file){if(window.createImageBitmap){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){}}const url=URL.createObjectURL(file);try{return await loadImage(url)}finally{setTimeout(()=>URL.revokeObjectURL(url),5000)}}
async function compress(file){const img=await decodeImage(file);const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;const cache={};
  for(const [m,q] of [[1600,0.78],[1600,0.68],[1440,0.68],[1280,0.72],[1280,0.62],[1280,0.52],[1024,0.6],[1024,0.5],[900,0.5],[800,0.5],[640,0.45],[480,0.45]]){
    let c=cache[m];if(!c){const s=Math.min(1,m/Math.max(w,h));c=cache[m]=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height)}
    const d=c.toDataURL('image/jpeg',q);if(d.length<190000)return d}
  throw new Error('too big')}
document.querySelectorAll('.phin').forEach(inp=>inp.onchange=async()=>{const f=inp.files[0];inp.value='';if(!f)return;try{photo=await compress(f);$('#phImg').src=photo;$('#ph').style.display='block'}catch(e){$('#err').textContent='⚠️ ഫോട്ടോ ചേർക്കാനായില്ല (Could not add photo)'}});
$('#phDel').onclick=()=>{photo=null;$('#ph').style.display='none'};

$('#send').onclick=async()=>{$('#err').textContent='';const key='niravu_fb_'+(placeId||fallbackPlaceId());

  if(!rating){$('#err').textContent='⭐ റേറ്റിംഗ് തിരഞ്ഞെടുക്കുക (Please choose a star rating)';return}
  if(placeUnknown){const typed=($('#plTyped')?.value||'').trim().slice(0,150);if(!typed){$('#err').textContent='📍 സ്ഥലത്തിന്റെ പേര് ടൈപ്പ് ചെയ്യുക (Please type the place name)';return}place={id:fallbackPlaceId(),name:typed};placeId=place.id}
  const last=+localStorage.getItem(key)||0,left=Math.ceil((last+WAIT_MIN*60000-Date.now())/60000);
  if(left>0){$('#err').innerHTML=`⏳ ഈ സ്ഥലത്തിന് അഭിപ്രായം അയച്ചിട്ടുണ്ട്. ${left} മിനിറ്റ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.<br><span class="en">You already sent feedback for this place. Try again in ${left} min.</span>`;return}
  const phone=$('#phone').value.replace(/[^\d+]/g,'').slice(0,15);const name=$('#name').value.trim().slice(0,60);
  if(phone&&phone.replace(/\D/g,'').length<10){$('#err').textContent='📞 ഫോൺ നമ്പർ ശരിയല്ല (Phone number looks wrong)';return}
  const btn=$('#send');btn.disabled=true;btn.textContent='⏳ അയക്കുന്നു... (Sending)';
  try{if(!auth.currentUser)await A.signInAnonymously(auth);const uid=auth.currentUser.uid;const b=F.writeBatch(db);const fref=F.doc(F.collection(db,'feedback'));
    b.set(F.doc(db,'feedbackRate',uid+'_'+placeId),{placeId,last:F.serverTimestamp()});
    const data={placeId,placeName:place.name||'',area:place.area||'',ward:place.ward||'',rating,comment:$('#comment').value.trim().slice(0,1000),hasPhone:!!phone,status:'visible',uid,createdAt:F.serverTimestamp()};
    const sug=$('#suggestion').value.trim().slice(0,1000);if(sug)data.suggestion=sug;if(photo)data.photo=photo;if(name)data.name=name;
    if(placeUnknown){if(aboutReport)data.report=aboutReport.slice(0,40);if(aboutDate)data.date=aboutDate;if(aboutMonth)data.month=aboutMonth;if(!data.area)delete data.area;if(!data.ward)delete data.ward}
    b.set(fref,data);if(phone)b.set(F.doc(db,'feedback',fref.id,'private','contact'),{phone});
    await b.commit();localStorage.setItem(key,Date.now());
    $('#donePlace').textContent='📍 '+place.name;$('#doneStars').textContent='★'.repeat(rating)+'☆'.repeat(5-rating);show('v-done');window.scrollTo(0,0)}
  catch(e){console.error(e);$('#err').innerHTML=e.code==='permission-denied'?`⏳ അൽപ്പ സമയം മുമ്പ് ഈ സ്ഥലത്തിന് അഭിപ്രായം അയച്ചിട്ടുണ്ട്, അല്ലെങ്കിൽ വിവരങ്ങൾ ശരിയല്ല. ${WAIT_MIN} മിനിറ്റ് കഴിഞ്ഞ് ശ്രമിക്കുക.<br><span class="en">Feedback was sent recently or the data is invalid. Please try again in ${WAIT_MIN} min.</span>`:`⚠️ അയക്കാനായില്ല (${e.code||e.message}). ഇൻ്റർനെറ്റ് പരിശോധിക്കുക.`}
  finally{btn.disabled=false;btn.innerHTML='<svg class="ic"><use href="#i-send"/></svg>അയക്കുക <span class="en">(Submit)</span>'}};

})();
