const APP_VER='v129';const V='13.4.0',CDN=`https://www.gstatic.com/firebasejs/${V}/`;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function syncDock(){const d=$('#bottomDock');if(!d)return;const tabs=$('#tabs');const on=tabs&&getComputedStyle(tabs).display!=='none';d.style.display=on?'flex':'none';const h=on?Math.ceil(d.getBoundingClientRect().height):0;document.documentElement.style.setProperty('--dock-h',(h||0)+'px')}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());const nowTime=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const DATE_AHEAD_MAX=30;
const addDays=(s,n)=>{const d=new Date((s||today())+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)};
const dateHorizon=()=>addDays(today(),DATE_AHEAD_MAX);
function applyDateLimits(){const max=dateHorizon();['#fDate','#dTo','#rDate'].forEach(s=>{const el=$(s);if(el)el.max=max})}
function includeDateInRange(d){if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(d))return;let ch=false;if(!$('#dFrom').value||d<$('#dFrom').value){$('#dFrom').value=d;ch=true}if(!$('#dTo').value||d>$('#dTo').value){$('#dTo').value=d;ch=true}if(ch)subscribeEntries()}
function saveErrorMsg(e){const c=String((e&&(e.code||e.name))||'').replace(/^[^/]*\//,'');const raw=String((e&&e.message)||'');const tag=c||raw.slice(0,80)||'unknown';
  if(c==='permission-denied')return '⚠️ സേവ് ചെയ്യാൻ അനുമതിയില്ല. വീണ്ടും ലോഗിൻ ചെയ്ത് ശ്രമിക്കുക. (Permission denied – '+tag+')';
  if(c==='unavailable')return '⚠️ സെർവറിലേക്ക് ബന്ധിപ്പിക്കാൻ കഴിഞ്ഞില്ല. നെറ്റ് പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക. ഫോട്ടോകൾ ഫോമിൽ തന്നെ ഉണ്ട്. (Cannot reach the server – '+tag+')';
  if(c==='deadline-exceeded'||c==='timeout')return '⚠️ സേവ് സമയം കഴിഞ്ഞു. ഫോട്ടോകൾ ഫോമിൽ തന്നെ ഉണ്ട്; വീണ്ടും ശ്രമിക്കുക. (Save timed out – photos kept – '+tag+')';
  if(c==='resource-exhausted'||c==='out-of-range'||/payload.?too|too (large|big)|maximum size|1\s*MiB|1048576/i.test(c+' '+raw))return '⚠️ ഫോട്ടോകൾ വലുതായി – സേവ് ആയില്ല. എണ്ണം കുറച്ച് വീണ്ടും ശ്രമിക്കുക. ഫോട്ടോകൾ ഫോമിൽ തന്നെ ഉണ്ട്. (Photos too large to save – '+tag+')';
  if(c==='invalid-argument')return '⚠️ സേവ് ആയില്ല – ഡാറ്റ അസാധുവാണ് അല്ലെങ്കിൽ വലുതാണ്. ഫോട്ടോകൾ ഫോമിൽ തന്നെ ഉണ്ട്. (Invalid or too large – '+tag+')';
  return '⚠️ സേവ് ആയില്ല ('+tag+'). ഫോട്ടോകൾ ഫോമിൽ തന്നെ ഉണ്ട്; വീണ്ടും ശ്രമിക്കുക. (Save failed – photos kept)'}
const MONTHS=['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ','ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'];
const fmtDate=s=>{if(!s)return'';const[y,m,d]=s.split('-');return `${+d} ${MONTHS[+m-1]} ${y}`};
const fmtMonth=s=>{if(!s)return'';const[y,m]=s.split('-');return `${MONTHS[+m-1]} ${y}`};
const DAILY_DEFAULT=[['sweep','🧹','തൂത്തുവാരൽ','Sweeping'],['waste','🗑️','മാലിന്യ ശേഖരണം','Waste collection'],['drain','🚰','ഓട വൃത്തിയാക്കൽ','Drain cleaning'],['grass','🌿','പുല്ല് വെട്ടൽ','Grass cutting'],['plastic','♻️','പ്ലാസ്റ്റിക് നീക്കൽ','Plastic removal']].map(([id,icon,ml,en])=>({id,icon,ml,en,active:true}));
let dailyTypes=DAILY_DEFAULT.slice();
const dailyById=id=>dailyTypes.find(t=>t.id===id);
const activeDaily=()=>dailyTypes.filter(t=>t.active!==false);
function dailyLabelOf(id,e,en,icons=true){if(id==='other')return (e&&e.workOther)?e.workOther:(en?'Other':'മറ്റുള്ളവ');
  const t=dailyById(id);if(t)return (icons&&t.icon?t.icon+' ':'')+(en&&t.en?t.en:t.ml);
  const ids=(e&&e.works||[]).filter(w=>w!=='other'),snap=(e&&e.workLabels)||[],i=ids.indexOf(id);return (i>=0&&snap[i])||id}
function dailyItems(e){const ws=e.works||[],known=new Set(dailyTypes.map(t=>t.id));
  const L=dailyTypes.filter(t=>t.active!==false||ws.includes(t.id)).map(t=>({on:ws.includes(t.id),label:(t.icon?t.icon+' ':'')+t.ml+(t.en?' ('+t.en+')':''),removed:t.active===false}));
  ws.filter(id=>id!=='other'&&!known.has(id)).forEach(id=>{const ids=ws.filter(w=>w!=='other');L.push({on:true,label:(e.workLabels||[])[ids.indexOf(id)]||id,removed:true})});return L}
/* night duty ("നൈറ്റ് ഡ്യൂട്ടി") work types – defaults; admin/supervisor can edit the list (meta/nightWorks) */
const NIGHT_DEFAULT=[['n_sweep','🧹','തൂത്തുവാരൽ','Sweeping'],['n_waste','🗑️','മാലിന്യ ശേഖരണം','Waste collection'],['n_drain','🚰','ഓട വൃത്തിയാക്കൽ','Drain cleaning'],['n_bin','🧺','ബിന്നിലെ മാലിന്യം നീക്കൽ','Bin waste removal'],['n_plastic','♻️','പ്ലാസ്റ്റിക് നീക്കൽ','Plastic removal'],['n_grass','🌿','പുല്ല് വെട്ടൽ','Grass cutting'],['n_road','🛣️','റോഡും പരിസരവും ശുചീകരണം','Road & surroundings'],['n_market','🛒','മാർക്കറ്റ് ശുചീകരണം','Market cleaning']].map(([id,icon,ml,en])=>({id,icon,ml,en,active:true}));
let nightTypes=NIGHT_DEFAULT.slice();
const nightById=id=>nightTypes.find(t=>t.id===id);
const activeNight=()=>nightTypes.filter(t=>t.active!==false);
function nightLabelOf(id,e,en,icons=true){if(id==='other')return (e&&e.nightOther)?e.nightOther:(en?'Other':'മറ്റുള്ളവ');
  const t=nightById(id);if(t)return (icons&&t.icon?t.icon+' ':'')+(en&&t.en?t.en:t.ml);
  const ids=(e&&e.nightWorks||[]).filter(w=>w!=='other'),snap=(e&&e.nightLabels)||[],i=ids.indexOf(id);return (i>=0&&snap[i])||id}
function nightItems(e){const ws=e.nightWorks||[],known=new Set(nightTypes.map(t=>t.id));
  const L=nightTypes.filter(t=>t.active!==false||ws.includes(t.id)).map(t=>({on:ws.includes(t.id),label:(t.icon?t.icon+' ':'')+t.ml+(t.en?' ('+t.en+')':''),removed:t.active===false}));
  ws.filter(id=>id!=='other'&&!known.has(id)).forEach(id=>{const ids=ws.filter(w=>w!=='other');L.push({on:true,label:(e.nightLabels||[])[ids.indexOf(id)]||id,removed:true})});return L}
function nightLabels(e,en,icons=true){const snap=e.nightLabels||[];const L=(e.nightWorks||[]).filter(id=>id!=='other').map((id,i)=>{const t=nightById(id);return t?((icons&&t.icon?t.icon+' ':'')+(en&&t.en?t.en:t.ml)):(snap[i]||id)});if(e.nightOther)L.push(e.nightOther);return L}
const nightWorksText=(e,en)=>nightLabels(e,en,!en).join(', ');
/* mass cleaning work ("മാസ് വർക്ക്") types – defaults; admin/supervisor can edit the list (meta/massWorks) */
const MASS_DEFAULT=[['m_sweep','🧹','തൂത്തുവാരൽ','Sweeping'],['m_grass','🌿','പുല്ല് / കാട് വെട്ടൽ','Grass / bush cutting'],['m_drain','🚰','ഓട വൃത്തിയാക്കൽ','Drain cleaning'],['m_plastic','♻️','പ്ലാസ്റ്റിക് തരംതിരിക്കൽ','Plastic segregation'],['m_glass','🍾','പൊട്ടുന്ന കുപ്പികൾ തരംതിരിക്കൽ','Glass / breakable bottle segregation'],['m_organic','🍂','അഴുകുന്ന മാലിന്യങ്ങൾ തരംതിരിക്കൽ','Biodegradable waste segregation'],['m_soil','🪨','റോഡിലെ മണ്ണ് നീക്കം ചെയ്യൽ','Removing soil from road'],['m_food','🍲','ഫുഡ് വേസ്റ്റ് നീക്കം ചെയ്യൽ','Food waste removal'],['m_busstand','🚌','ബസ് സ്റ്റാൻഡും പരിസരവും ശുചീകരണം','Bus stand & surroundings'],['m_railway','🚉','റെയിൽവേ സ്റ്റേഷനും പരിസരവും ശുചീകരണം','Railway station & surroundings'],['m_school','🏫','സ്കൂളുകളും പരിസരവും ശുചീകരണം','Schools & surroundings'],['m_stadium','🏟️','സ്റ്റേഡിയവും പരിസരവും ശുചീകരണം','Stadium & surroundings'],['m_grill','🌧️','മഴവെള്ളം താഴാനുള്ള റോഡ് ഗ്രില്ലുകളുടെ ശുചീകരണം','Road storm-water grills'],['m_divider','🛣️','റോഡ് ഡിവൈഡറുകളുടെ ശുചീകരണം','Road dividers'],['m_park','🌳','പാർക്കുകളും പരിസരവും ശുചീകരണം','Parks & surroundings'],['m_toilet','🚻','പബ്ലിക് ടോയ്‌ലറ്റുകളുടെ ശുചീകരണം','Public toilets'],['m_river','🏞️','പുഴകൾ, തോടുകൾ ശുചീകരണം','Rivers & streams']].map(([id,icon,ml,en])=>({id,icon,ml,en,active:true}));
let massTypes=MASS_DEFAULT.slice();
const massById=id=>massTypes.find(t=>t.id===id);
const activeMass=()=>massTypes.filter(t=>t.active!==false);
function massLabels(e,en,icons=true){const snap=e.massLabels||[];const L=(e.massWorks||[]).map((id,i)=>{const t=massById(id);return t?((icons&&t.icon?t.icon+' ':'')+(en&&t.en?t.en:t.ml)):(snap[i]||id)});if(e.massOther)L.push(e.massOther);return L}
/* workers' names ("തൊഴിലാളികളുടെ പേരുകൾ") – managed list in meta/crew; entries keep a snapshot */
let crewNames=[];
const crewById=id=>crewNames.find(c=>c.id===id);
const activeCrew=()=>crewNames.filter(c=>c.active!==false);
const splitNames=t=>String(t||'').split(/[,،\n;]+/).map(x=>x.trim()).filter(Boolean);
function crewOf(e){const snap=e.crewNames||[];const L=(e.crew||[]).map((id,i)=>crewById(id)?.name||snap[i]||id);return L.concat(splitNames(e.crewOther))}
const WORKER_DESIG='സാനിട്ടേഷൻ വർക്കർ';
/* v89: a name may carry the section it was typed for, e.g. "ഡോളി (കോടതിയുടെ മുൻ ഭാഗങ്ങൾ)". The person is the same, so strip a trailing (section) before comparing or showing.
   Stripped when the bracket holds a section name (any route section we know, or text with 'ഭാഗ'). */
function secNamesKnown(){const o=new Set();try{(rtRoutes||[]).forEach(r=>((r&&r.secs)||[]).forEach(x=>{if(x&&x.n)o.add(String(x.n).replace(/\s+/g,'').toLowerCase())}))}catch(e){}return o}
function secStrip(n){const t=String(n==null?'':n);const m=/^(.*?)\s*[\(（]([^()（）]*)[\)）]\s*$/.exec(t);if(!m||!m[1].trim())return t;const inner=m[2].replace(/\s+/g,'').toLowerCase();
  if(/ഭാഗ/.test(m[2])||(inner&&secNamesKnown().has(inner)))return m[1].trim();return t}
const nameKey=n=>secStrip(n).replace(/\s+/g,'').toLowerCase();
/* skeleton of a name (Malayalam or Latin) used only to see that e.g. 'രാഹുൽ' is the main worker 'Rahul Krishnan' */
const ML_LAT={ക:'k',ഖ:'k',ഗ:'g',ഘ:'g',ങ:'n',ച:'c',ഛ:'c',ജ:'j',ഝ:'j',ഞ:'n',ട:'t',ഠ:'t',ഡ:'d',ഢ:'d',ണ:'n',ത:'t',ഥ:'t',ദ:'d',ധ:'d',ന:'n',പ:'p',ഫ:'p',ബ:'b',ഭ:'b',മ:'m',യ:'',ര:'r',ല:'l',വ:'',ശ:'s',ഷ:'s',സ:'s',ഹ:'',ള:'l',ഴ:'z',റ:'r','ൽ':'l','ൺ':'n','ൻ':'n','ർ':'r','ൾ':'l','ൿ':'k'};
function nameSkel(t){let s=String(t||'').toLowerCase();s=s.replace(/[\u0D00-\u0D7F]/g,ch=>ML_LAT[ch]||'');s=s.replace(/(th|dh|kh|gh|bh|ph|jh|sh|zh|ch)/g,m=>({th:'t',dh:'d',kh:'k',gh:'g',bh:'b',ph:'p',jh:'j',sh:'s',zh:'z',ch:'c'}[m]));
  s=s.replace(/[^a-z]/g,'').replace(/[aeiouhyw]/g,'').replace(/(.)\1+/g,'$1');return s}
const hasML=t=>/[\u0D00-\u0D7F]/.test(t);
function nameAliasOf0(a,main){const A=secStrip(a).trim(),M=secStrip(main).trim();if(!A||!M||hasML(A)===hasML(M))return false;const ml=hasML(A)?A:M,la=hasML(A)?M:A;
  const k1=nameSkel(ml),k2=nameSkel(la.split(/\s+/)[0]),k3=nameSkel(la);return !!k1&&(k1===k2||k1===k3)}
/* v118: optional official name (Settings, this phone only) shown for the user's own name on reports. Stored entries are never changed. */
const OFN_KEY='bhOfName';
function ofName(){try{return String(localStorage.getItem(OFN_KEY)||'').replace(/\s+/g,' ').trim().slice(0,80)}catch(_){return ''}}
function acctNames(){const s=[];let a=[];try{a=[meDoc&&meDoc.name,me&&me.displayName]}catch(_){}a.forEach(n=>{n=String(n||'').trim();if(n&&!s.includes(n))s.push(n)});return s}
function ofnSave(quiet){const el=document.getElementById('sOfName');if(!el)return;const v=String(el.value||'').replace(/\s+/g,' ').trim().slice(0,80);if(v===ofName())return;
  try{if(v)localStorage.setItem(OFN_KEY,v);else localStorage.removeItem(OFN_KEY)}catch(_){if(!quiet&&typeof toast==='function')toast('⚠️ ഫോൺ സ്റ്റോറേജ് നിറഞ്ഞു, പേര് സേവ് ആയില്ല (Storage full – not saved)');return}
  el.value=v;try{const w=document.querySelector('#who div');if(w&&meDoc)w.textContent=(myName()||'')+' · '+(ROLES[role()]||'').split(' (')[0]}catch(_){}
  try{if(typeof renderDash==='function'&&entries&&entries.length)renderDash()}catch(_){}
  try{const ro=document.getElementById('reportOut');if(ro&&ro.children.length&&typeof makeReport==='function')makeReport()}catch(_){}
  if(!quiet&&typeof toast==='function')toast(v?'✅ ഔദ്യോഗിക പേര് സേവ് ചെയ്തു (Official name saved)':'✅ അക്കൗണ്ടിലെ പേര് തന്നെ ഉപയോഗിക്കും (Account name will be used)')}
function myName(){return ofName()||acctNames()[0]||''}
function isOwnName(n){const k=nameKey(String(n||''));return !!k&&acctNames().some(a=>nameKey(a)===k)}
function isOwnEntry(e){if(!e)return false;let uid='';try{uid=(me&&me.uid)||''}catch(_){}if(uid&&e.workerUid)return e.workerUid===uid;return isOwnName(e.workerName)}
function ofWN(e){const n=String((e&&e.workerName)||'').trim();const o=ofName();return (o&&n&&isOwnEntry(e))?o:n}
function ofDN(n,e){const o=ofName();if(!o)return n;const t=String(n||'').trim();if(!t)return n;if(isOwnName(t))return o;if(e&&isOwnEntry(e)&&nameKey(t)===nameKey(e.workerName))return o;return n}
function nameAliasOf(a,main){if(nameAliasOf0(a,main))return true;const o=ofName();if(!o)return false;const ka=nameKey(String(a||'')),km=nameKey(String(main||''));if(!ka||!km||ka===km)return false;
  const ko=nameKey(o),self=(x,k)=>k===ko||acctNames().some(n=>nameKey(n)===k||nameAliasOf0(x,n));return self(a,ka)&&self(main,km)}
const namesInclude=(list,name)=>{const k=nameKey(name);return !!k&&list.some(n=>nameKey(n)===k)};
function entrySelfName(e){return ((e&&e.workerName)||(meDoc&&meDoc.name)||(me&&me.displayName)||'').trim()}
function formSelfName(){return entrySelfName(typeof editing!=='undefined'?editing:null)}
/* Count = named co-workers + the entry's own worker, without double-counting if he is already in the list.
   Stored e.workers is kept when it is already higher (manual extra people). */
function workersOf(e){if(!e)return null;
  const names=crewOf(e).map(n=>(n||'').trim()).filter(Boolean);
  const self=(e.workerName||'').trim();
  const computed=names.length+(self&&!namesInclude(names,self)?1:0);
  const stored=e.workers==null||e.workers===''?null:+e.workers;
  if(stored==null||Number.isNaN(stored))return computed||null;
  if(stored>names.length)return stored;
  return Math.max(stored,computed)||null}
function workerLabel(name){const n=(name||'').trim();return n?`${n} — ${WORKER_DESIG}`:''}
function preparedDesig(){return meDoc?.role==='officer'?noEmoji((meDoc.desig||'').trim()||ROLES.officer||''):WORKER_DESIG}
function profileSig(u){return ((u&&(u.sigImage||u.signature))||'').trim()}

/* kind of work for mass-mode entries: മാസ് വർക്ക് and/or സ്പെഷ്യൽ വർക്ക് (old mass entries = മാസ് വർക്ക്) */
const KIND={daily:['🧹','ശുചീകരണ പ്രവർത്തനങ്ങൾ (ദൈനം ദിനം)','Cleaning activities (Daily)'],night:['🌙','ശുചീകരണ പ്രവർത്തനങ്ങൾ (നൈറ്റ് ഡ്യൂട്ടി)','Cleaning activities (Night duty)'],special:['⭐','ശുചീകരണ പ്രവർത്തനങ്ങൾ (സ്പെഷ്യൽ വർക്ക്)','Cleaning activities (Special work)'],mass:['💪','ശുചീകരണ പ്രവർത്തനങ്ങൾ (മാസ് വർക്ക്)','Cleaning activities (Mass work)'],
  aft:['🌤️','ശുചീകരണ പ്രവർത്തനങ്ങൾ (ഉച്ച മുതൽ)','Cleaning activities (Afternoon onward)'],wst:['🚛','ശുചീകരണ പ്രവർത്തനങ്ങളുമായി ബന്ധപ്പെട്ട് തരം തിരിച്ച് ചാക്കുകളിൽ ശേഖരിച്ച മാലിന്യങ്ങൾ വണ്ടിയിൽ കയറ്റി അയക്കൽ','Sorted, sacked waste loaded onto the vehicle and sent off'],oth:['🏘️','ശുചീകരണ പ്രവർത്തനങ്ങൾ (മറ്റുള്ള സർക്കിൾ)','Cleaning activities (Other circle)']};
/* v92: the three new categories ('aft' afternoon onward, 'wst' sorted-waste dispatch, 'oth' other circle) are separate top-level categories with their own
   work-item lists (editable in Settings; kept as a hidden record in meta/circles so no rules change is needed). Old keys (daily/night/mass/special) are unchanged,
   so old entries map as before; the order of KIND is the one display order everywhere. */
const XC_KEYS=['aft','wst','oth'];
const XC_DEF={aft:[['a_sweep','🧹','തൂത്തുവാരൽ','Sweeping'],['a_waste','🗑️','മാലിന്യ ശേഖരണം','Waste collection'],['a_drain','🚰','ഓട വൃത്തിയാക്കൽ','Drain cleaning'],['a_bin','🧺','ബിന്നിലെ മാലിന്യം നീക്കൽ','Bin waste removal'],['a_plastic','♻️','പ്ലാസ്റ്റിക് നീക്കൽ','Plastic removal'],['a_road','🛣️','റോഡും പരിസരവും ശുചീകരണം','Road & surroundings'],['a_market','🛒','മാർക്കറ്റ് ശുചീകരണം','Market cleaning']],
 wst:[['w_count','🔢','ചാക്കുകൾ എണ്ണൽ','Counting sacks'],['w_bio','🍃','ജൈവ മാലിന്യം തരം തിരിക്കൽ','Sorting – bio waste'],['w_nonbio','🧱','അജൈവ മാലിന്യം തരം തിരിക്കൽ','Sorting – non-bio waste'],['w_plastic','♻️','പ്ലാസ്റ്റിക് മാലിന്യം തരം തിരിക്കൽ','Sorting – plastic waste'],['w_sack','🛍️','ചാക്കുകളിൽ നിറയ്ക്കൽ','Filling sacks'],['w_load','🚛','വണ്ടിയിൽ കയറ്റൽ','Loading onto the vehicle'],['w_send','📤','വണ്ടി അയച്ചു','Vehicle sent off']],
 oth:[['o_sweep','🧹','തൂത്തുവാരൽ','Sweeping'],['o_waste','🗑️','മാലിന്യ ശേഖരണം','Waste collection'],['o_drain','🚰','ഓട വൃത്തിയാക്കൽ','Drain cleaning'],['o_bin','🧺','ബിന്നിലെ മാലിന്യം നീക്കൽ','Bin waste removal'],['o_plastic','♻️','പ്ലാസ്റ്റിക് നീക്കൽ','Plastic removal'],['o_grass','🌿','പുല്ല് വെട്ടൽ','Grass cutting'],['o_road','🛣️','റോഡും പരിസരവും ശുചീകരണം','Road & surroundings']]};
const xcDefault=k=>XC_DEF[k].map(([id,icon,ml,en])=>({id,icon,ml,en,active:true}));
let xcTypes={aft:xcDefault('aft'),wst:xcDefault('wst'),oth:xcDefault('oth')};
const xcById=(k,id)=>(xcTypes[k]||[]).find(t=>t.id===id);
const xcActive=k=>(xcTypes[k]||[]).filter(t=>t.active!==false);
const xcIds=(e,k)=>((e&&e.xcWorks&&e.xcWorks[k])||[]).filter(w=>w!=='other');
const xcHasOther=(e,k)=>!!(e&&((e.xcWorks&&(e.xcWorks[k]||[]).includes('other'))||(e.xcOther&&e.xcOther[k])));
/* ticked items of one new category: [{label (ml), en, icon, removed}] – removed/renamed items fall back to the label saved on the entry */
function xcTicked(e,k){const ids=xcIds(e,k),snap=(e.xcLabels&&e.xcLabels[k])||[];return ids.map((id,i)=>{const t=xcById(k,id);return t?{label:t.ml,en:t.en||'',icon:t.icon||'',removed:t.active===false}:{label:snap[i]||id,en:'',icon:'',removed:true}})}
function xcLabelsOf(e,k,en,icons=true){const L=xcTicked(e,k).map(t=>(icons&&t.icon?t.icon+' ':'')+(en&&t.en?t.en:t.label));const o=e&&e.xcOther&&e.xcOther[k];if(o)L.push(o);return L}
const xcExtraText=(e,k,en)=>{const b=[];if(k==='wst'){if(e.wstVehicle)b.push((en?'Vehicle no. ':'വണ്ടി നമ്പർ ')+e.wstVehicle);if(e.wstSacks!=null&&e.wstSacks!=='')b.push((en?'Sacks sent ':'അയച്ച ചാക്കുകൾ ')+e.wstSacks)}
  if(k==='oth'){if(e.othCircle)b.push((en?'Circle ':'സർക്കിൾ ')+e.othCircle);if(e.othPlace)b.push((en?'Place ':'സ്ഥലം ')+e.othPlace)}return b};
const xcOf=e=>XC_KEYS.filter(k=>kindsOf(e).includes(k));
/* work categories (any combination): old entries = ദൈനംദിന unless flagged mass; old mass entries = മാസ് (+ ദൈനംദിന if they also had daily works) */
const kindsOf=e=>{if(!e)return [];if(Array.isArray(e.cats)&&e.cats.length)return Object.keys(KIND).filter(k=>e.cats.includes(k));
  if(!e.mass)return ['daily'];const mk=Array.isArray(e.massKind)&&e.massKind.length?e.massKind.filter(k=>KIND[k]&&k!=='daily'):['mass'];return ((e.works||[]).length?['daily']:[]).concat(mk)};
/* v92: with three or more categories the report title carries the count (the full names are in the checklist right below) */
const kindTitle=(e,en)=>{const n=kindsOf(e).length;return n>2?(en?`${n} cleaning categories`:`${n} ശുചീകരണ വിഭാഗങ്ങൾ`):kindText(e,en,false)};
const catMarks=(e,en)=>{const ks=kindsOf(e);return Object.entries(KIND).map(([k,v])=>`${ks.includes(k)?'☑':'☐'} ${en?v[2]:v[1]}`).join('  ')};
/* v90: 'സ്ഥിര റൂട്ടുകൾ' (fixed routes) is a markable sub-option under the heading 'ദൈനം ദിന ശുചീകരണ പ്രവർത്തനങ്ങൾ'. Stored on the entry as fixedRoute (true/false); older entries: auto when the entry is a route entry. */
const fixedRouteOf=e=>{if(!e)return false;if(typeof e.fixedRoute==='boolean')return e.fixedRoute;return typeof entryIsRoute==='function'&&entryIsRoute(e)};
const catMarksV=(e,en)=>{const ks=kindsOf(e);const out=[];Object.entries(KIND).forEach(([k,v])=>{out.push(`${ks.includes(k)?'☑':'☐'} ${en?v[2]:v[1]}`);if(k==='daily')out.push(`↳ ${fixedRouteOf(e)?'☑':'☐'} ${en?'Fixed routes':'സ്ഥിര റൂട്ടുകൾ'}`)});return out.join('  ')};
const catMarksHTML=e=>{const ks=kindsOf(e);return Object.entries(KIND).map(([k,v])=>`<div class="cs-r"><span class="cs-b">${ks.includes(k)?'☑':'☐'}</span> ${esc(v[1])}</div>`+(k==='daily'?`<div class="cs-r sub"><span class="cs-b">${fixedRouteOf(e)?'☑':'☐'}</span> ↳ സ്ഥിര റൂട്ടുകൾ</div>`:'')).join('')};
const regWorksText=(e,en)=>(e.works||[]).map(w=>dailyLabelOf(w,e,en,!en)).join(', ');
const kindText=(e,en,icons=true)=>kindsOf(e).map(k=>(icons?KIND[k][0]+' ':'')+(en?KIND[k][2]:KIND[k][1])).join(' + ');
const kindBadge=e=>{const ks=kindsOf(e);if(!e.mass&&!ks.some(k=>k!=='daily'))return '';return ks.map(k=>`<span class="badge mwb${k==='special'?' spb':k==='daily'?' dlb':k==='night'?' ndb':''}">${KIND[k][0]} ${KIND[k][1]}</span>`).join(' ')+' '};
const massPlaceOf=e=>e.mass?(e.massPlace||(!e.placeId?e.placeName:'')||''):'';
const massWardOf=e=>e.mass?(e.massWard||(!e.placeId?e.ward:'')||''):'';
const massAreaOf=e=>e.mass?(e.massArea||(!e.placeId?e.area:'')||''):'';
/* v96: an entry that is only special / mass work takes its place heading from what was typed for it (place, ward, area) – never from the team header default
   (JD_DEFAULTS.area) or the route names. Only when nothing was typed does it fall back to the picked place's own name (never the fixed default). */
const massOnlyE=e=>{if(!e||!e.mass)return false;const ks=kindsOf(e);return ks.length>0&&ks.every(k=>k==='mass'||k==='special')};
const massTypedE=e=>!!(massPlaceOf(e)||massWardOf(e)||massAreaOf(e));
const massTitleOf=e=>{if(!e)return '';if(massOnlyE(e)){const t=massPlaceOf(e);if(t)return t}return e.placeName||''};
const massLocText=(e,sep=' · ')=>[massPlaceOf(e),massWardOf(e)?'വാർഡ് (Ward): '+massWardOf(e):'',massAreaOf(e)?'ഏരിയ (Area): '+massAreaOf(e):''].filter(Boolean).join(sep);
/* every active common work type (+ removed/unknown ones used by this entry) with done state */
function massItems(e){const mw=e.massWorks||[];const known=new Set(massTypes.map(t=>t.id));
  const L=massTypes.filter(t=>t.active!==false||mw.includes(t.id)).map(t=>({on:mw.includes(t.id),label:(t.icon?t.icon+' ':'')+t.ml,removed:t.active===false}));
  mw.filter(id=>!known.has(id)).forEach(id=>L.push({on:true,label:(e.massLabels||[])[mw.indexOf(id)]||id,removed:true}));return L}
const RATE={good:['👍 നല്ലത്','Good','r-good',100],ok:['👌 തൃപ്തികരം','Satisfactory','r-ok',70],bad:['⚠️ മെച്ചപ്പെടണം','Needs improvement','r-bad',40]};
const BUILTIN_TYPES=[['main_road','🛣️','മെയിൻ റോഡ്','Main road'],['byroad','🛤️','ഇടറോഡ്','By-road'],['lane','🚶','ഇടവഴി','Lane / footpath'],['busstop','🚏','ബസ് സ്റ്റോപ്പ്','Bus stop'],
  ['office_road','🏢','ഓഫീസുകൾക്ക് മുന്നിലെ റോഡ്','Road in front of offices'],['shop_road','🏪','കടകൾക്ക് മുന്നിലെ റോഡ്','Road in front of shops'],['house_road','🏘️','വീടുകൾക്ക് മുന്നിലെ റോഡ്','Road in front of houses'],
  ['drain','🚰','ഓട','Drain'],['slab','🧱','സ്ലാബ്','Slab'],['mosquito','🦟','കൊതുക് നശീകരണം','Mosquito control'],['leafbin','🍂','കരിയില സംഭരണി','Dry-leaf storage / bin']].map(([id,icon,ml,en])=>({id,icon,ml,en}));
const OTHER_TYPE={id:'other',icon:'📌',ml:'മറ്റുള്ളവ',en:'Other'};
let customTypes=[];
const allTypes=()=>[...BUILTIN_TYPES,...customTypes,OTHER_TYPE];
const typeById=id=>allTypes().find(t=>t.id===id);
const TYPELESS_DAILY_ID='__daily__';
const hasStoredType=e=>!!(e&&(e.placeType||e.placeTypeOther));
const isWorkEntry=x=>!!(x&&(x.workerUid||x.cats||x.works||x.mass||x.hasBefore!=null||x.photoCount!=null));
function placeTypeOf(x){if(!x)return 'other';if(x.type!==undefined&&x.placeId===undefined)return x.type||'other';
  if(hasStoredType(x))return x.placeType||'other';
  /* typeless daily work entries: do not infer Main road etc. from the place */
  if(isWorkEntry(x))return TYPELESS_DAILY_ID;
  const p=places.find(q=>q.id===x.placeId);return x.placeType||p?.type||'other'}
function typeInfo(id,obj){if(id===TYPELESS_DAILY_ID)return {id:TYPELESS_DAILY_ID,icon:'🧹',ml:'ദൈനംദിന ശുചീകരണം',en:'Daily cleaning'};
  const t=typeById(id)||(obj&&obj.typeLabel?{id,icon:obj.typeIcon||'🏷️',ml:obj.typeLabel,en:''}:OTHER_TYPE);
  const other=obj&&(obj.typeOther||obj.placeTypeOther);return (t.id==='other'&&other)?{...t,ml:'മറ്റുള്ളവ: '+other,en:'Other'}:t}
const typeBadge=(id,obj)=>{const t=typeInfo(id,obj);return `<span class="tbadge"><i class="te">${t.icon}</i>${esc(t.ml)}${t.en?` <span style="opacity:.75;font-weight:500">(${esc(t.en)})</span>`:''}</span>`};
const entryTypeBadge=e=>{const id=placeTypeOf(e);return id===TYPELESS_DAILY_ID?typeBadge(id,e):''};
const ico=(n,c='')=>`<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const hic=(n,c='')=>`<span class="hic ${c}">${ico(n)}</span>`;
const MARK_SVG=`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="13.6" r="7" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M4.4 15.3c2.1-.9 4.4-.9 6.6 0s4.5.9 6.6 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/><path d="M12.6 11.6C12.7 6.6 15.7 3.4 21.2 3c-.2 5.4-3.4 8.5-8.6 8.6z" fill="#9be8c6"/><path d="M12.8 11.4 17.2 7" stroke="#0b5d4b" stroke-width="1.1" stroke-linecap="round"/></svg>`;
const emptyHTML=(icon,ml,en)=>`<div class="empty"><svg class="art" viewBox="0 0 160 120" aria-hidden="true"><circle cx="80" cy="62" r="50" fill="var(--brand-50)"/><rect x="52" y="34" width="56" height="62" rx="12" fill="var(--surface)" stroke="var(--brand-100)" stroke-width="2"/><g transform="translate(68 53)" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><use href="#i-${icon}" width="24" height="24"/></g><circle cx="126" cy="30" r="5" fill="var(--sun)"/><circle cx="32" cy="90" r="4" fill="var(--teal)" opacity=".55"/><circle cx="118" cy="98" r="3" fill="var(--earth)" opacity=".6"/></svg><b>${ml}</b><span class="en">${en}</span></div>`;
const skelHTML=(n=2)=>Array.from({length:n},()=>`<div class="skc"><div class="sk t"></div><div class="ls"><div class="sk l" style="width:70%"></div><div class="sk l" style="width:45%"></div><div class="sk l" style="width:58%"></div></div></div>`).join('');
const typeOptions=(first)=>(first?`<option value="">${first}</option>`:'')+allTypes().map(t=>`<option value="${t.id}">${t.icon} ${esc(t.ml)}${t.en?' ('+esc(t.en)+')':''}</option>`).join('');
const ROLES={admin:'👑 അഡ്മിൻ (Admin)',supervisor:'🧑‍💼 സൂപ്പർവൈസർ (Supervisor)',officer:'👮 ഉദ്യോഗസ്ഥൻ (Officer)',worker:'👷 തൊഴിലാളി (Worker)',pending:'⏳ കാത്തിരിക്കുന്നു (Pending)',disabled:'🚫 തടഞ്ഞു (Disabled)'};
function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),ms)}
function ask(msg,o={}){if(window.__testAsk!=null)return Promise.resolve(!!window.__testAsk);return new Promise(res=>{$('#mMsg').textContent=msg;const y=$('#mYes');y.textContent=o.yes||'ശരി';y.classList.toggle('delred',!!o.danger);$('#modal').classList.add('show');const d=v=>{$('#modal').classList.remove('show');y.textContent='ശരി';y.classList.remove('delred');res(v)};y.onclick=()=>d(true);$('#mNo').onclick=()=>d(false)})}
const scoreColor=s=>s==null?'#94a3b8':s>=85?'#15803d':s>=65?'#b45309':'#b91c1c';
const worksText=(e,en)=>{const b=worksText0(e,en);const x=xcOf(e).map(k=>(en?KIND[k][2]:KIND[k][1])+': '+xcLabelsOf(e,k,en,false).concat(xcExtraText(e,k,en)).join(', '));return [b].concat(x).filter(Boolean).join(' · ')};
const worksText0=(e,en)=>{const r=(e.works||[]).map(w=>dailyLabelOf(w,e,!!en,!en));const n=nightLabels(e,en,false);if(e.mass)return `${kindText(e,en)}: `+massLabels(e,en,false).concat(r).concat(n).join(', ');const bits=[];if(r.length)bits.push(r.join(', '));if(n.length)bits.push((en?KIND.night[2]:KIND.night[1])+': '+n.join(', '));return bits.join(' · ')};

function show(v){if(v==='v-set')setTimeout(()=>{renderVer();if(typeof renderWkCrew==='function')renderWkCrew();try{renderWphSelf();renderWphCard()}catch(_){}if(typeof bkRefreshMeta==='function')bkRefreshMeta()},0);if(v==='v-new'&&typeof refreshFormOrd==='function')setTimeout(()=>{refreshFormOrd();if(typeof renderFormSa==='function')renderFormSa();if(typeof lvRender==='function')lvRender();if(can.work()&&me&&wkLoaded!==me.uid)void wkLoad();if(can.work())void rvEnsureFor(formDate())},0);$$('.view').forEach(e=>e.classList.toggle('active',e.id===v));$$('nav.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.v===v));window.scrollTo(0,0);
  if(v==='v-new')setTimeout(()=>{renderFormSa();refreshNoChrome()},0);if(v==='v-report'&&!$('#reportOut').innerHTML)makeReport();if(v==='v-dash'&&meDoc)renderDash();
  if(v==='v-detail'){const e=entries.find(x=>x.id===detailId);if(e)$('#jdLines').innerHTML=jdHTMLE(e);else applyJd()}else applyJd()}
const params=new URLSearchParams(location.search);const EMU=params.has('emulator');
let cfg=window.FIREBASE_CONFIG;if(!cfg&&EMU)cfg={apiKey:'demo-key',authDomain:'demo-cleaning.firebaseapp.com',projectId:'demo-cleaning',storageBucket:'demo-cleaning.appspot.com',appId:'1:1:web:1'};
const OPT=window.APP_OPTIONS||{};
if(!cfg){show('v-setup');throw new Error('not configured')}
const BOOTSTRAP_ADMIN_EMAIL='ktrahul0757@gmail.com';

const [{initializeApp},A,F,S]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js'),OPT.storageEnabled?import(CDN+'firebase-storage.js'):Promise.resolve(null)]);
const app=initializeApp(cfg);
const auth=A.getAuth(app);
let db;try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
const storage=S?S.getStorage(app):null;
if(EMU){A.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});const FS_PORT=Math.max(1,parseInt(params.get('fsport')||'8080',10)||8080);F.connectFirestoreEmulator(db,'127.0.0.1',FS_PORT);if(storage)S.connectStorageEmulator(storage,'127.0.0.1',9199);
  window.__testLogin=(email,name)=>A.signInWithCredential(auth,A.GoogleAuthProvider.credential(JSON.stringify({sub:email.replace(/\W/g,''),email,name,email_verified:true})))}
const {collection,doc,setDoc,getDoc,getDocs,updateDoc,deleteDoc,writeBatch,onSnapshot,query,where,orderBy,limit,serverTimestamp,runTransaction}=F;

/* ---------- state ---------- */
let me=null,meDoc=null,users=[],places=[],entries=[],editing=null,curPhotos=[],gps=null,unsubs=[],entryUnsub=null,detailId=null,detailUnsubs=[],notifs=[],notifReady=false;
const role=()=>meDoc?.role||'none';
/* photo kinds: before, after, present status, and optional today's team (group or individual). Old entries have only before/after. */
const PH_KIND={before:['📷','മുമ്പ്','Before'],after:['✨','ശേഷം','After'],present:['📍','ഇപ്പോഴത്തെ അവസ്ഥ','Present Status'],route:['📷','റൂട്ട് ഹാജർ','Route attendance'],team_group:['👥','ഡ്യൂട്ടിക്ക് കയറുമ്പോൾ','At duty start'],team_group_end:['👥','ഡ്യൂട്ടി കഴിഞ്ഞ് ഇറങ്ങുമ്പോൾ','At duty end'],team_single:['👤','ജീവനക്കാരൻ','Staff']};
const PH_ORDER=['before','after','present'];
/* Work-photo categories in the order the PDF (and form) must use. Night follows the three Rahul named. */
const PH_CAT_ORDER=['daily','night','special','mass','aft','wst','oth'];
const phCatOf=p=>{const c=p&&p.cat;return PH_CAT_ORDER.includes(c)?c:''};
function inferredPhotoCat(e){const ks=(kindsOf(e)||[]).filter(k=>PH_CAT_ORDER.includes(k));return ks.length===1?ks[0]:''}
function workPhotoCat(p,e){return phCatOf(p)||inferredPhotoCat(e)}
/* v96: special and mass work are always done together by the whole group / office, so their photos are one group – no sweeper / collector split.
   Saved worker labels (p.wk) on old photos are kept in the database and never deleted; they are simply not shown or asked for in these two categories. */
const isGroupCat=c=>c==='special'||c==='mass';
const grpPhoto=(p,e)=>{try{return isGroupCat(e?workPhotoCat(p,e):phCatOf(p))}catch(_){return false}};
const grpPlaceOf=e=>{if(!e)return '';const t=massPlaceOf(e);if(t)return t;const n=String(e.placeName||'').trim();return n&&!isCityPlaceName(n)?n:''};
function grpCapHTML(e){const pl=grpPlaceOf(e);return `<span class="ba-grp">${pl?'📍 '+esc(pl)+' · ':''}കൂട്ടായ പ്രവർത്തനം <i>(Team work)</i></span>`}
function catHeadingHTML(k){const v=KIND[k];return v?`${v[0]} ${esc(v[1])} <i>${esc(v[2])}</i>`:esc(k)}
const TEAM_SINGLE_MAX=8;const WORK_PHOTO_MAX=120;/* v96: was 60 in total – with several photos per place (3–4 each) a long route ran out */const RG_PLACE_PHOTO_MAX=12;const PHOTO_CHUNK=3;const DEL_CHUNK=400;
const isTeamGroupKind=k=>k==='team_group'||k==='team_group_end'||k==='team_group_start';
const isTeamKind=k=>k==='team_single'||isTeamGroupKind(k);
const isRouteKind=k=>k==='route';
const isRoutePhoto=p=>!!(p&&(isRouteKind(p.kind)||p.rp));
const isGroupEnd=k=>k==='team_group_end';
const workPhotosOf=list=>(list||[]).filter(p=>p&&!p.removed&&!isTeamKind(p.kind));
const teamSlot=p=>isTeamGroupKind(p.kind)?(isGroupEnd(p.kind)?1:0):2;
const teamPhotosOf=list=>(list||[]).filter(p=>p&&!p.removed&&isTeamKind(p.kind)).sort((a,b)=>teamSlot(a)-teamSlot(b)||(a.ts||0)-(b.ts||0));
const phCap=k=>{const t=PH_KIND[k]||['','',k];return `${t[0]} ${t[1]} (${t[2]})`};
const PH_NOTE_MAX=300;
const PH_NOTE_CHIPS=['Special Work ഉള്ളതിനാൽ വാരാൻ പറ്റിയില്ല','സ്വീപ്പ് മാത്രം ചെയ്തു (വാരിയില്ല)','വണ്ടി വൈകിയതിനാൽ വാരിയില്ല'];
const TEAM_NAME_MAX=80;
const phNoteOf=p=>{let n=String(p&&p.note||'').replace(/\r\n/g,'\n').replace(/\u00a0/g,' ');
  n=n.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').replace(/[ \t]{2,}/g,' ');
  return n.trim().slice(0,PH_NOTE_MAX)};
const teamNameOf=p=>String(p&&p.name||'').replace(/\s+/g,' ').trim().slice(0,TEAM_NAME_MAX);
function tsToLocalInput(ts){const d=new Date(+ts||0);if(!+ts||isNaN(d))return '';const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`}
function localInputToTs(v){if(!v)return 0;const t=new Date(v).getTime();return isNaN(t)?0:t}
function photoTakenLine(p){const t=+((p&&p.ts)||0);if(!t)return '';const d=new Date(t);if(isNaN(d))return '';const ymd=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const hm=d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});return `${fmtDate(ymd)} · ${hm}`}
function parseExifDateStr(s){const m=/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(s||'');if(!m)return 0;const t=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]).getTime();return (t>8e11&&t<Date.now()+864e5*2)?t:0}
function exifTakenAt(u8){try{if(u8[0]!==0xFF||u8[1]!==0xD8)return 0;let i=2;while(i+8<u8.length){if(u8[i]!==0xFF)break;const m=u8[i+1],len=(u8[i+2]<<8)|u8[i+3];if(m===0xE1){const off=i+4;if(u8[off]===0x45&&u8[off+1]===0x78&&u8[off+2]===0x69&&u8[off+3]===0x66){const tiff=off+6,view=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);const le=u8[tiff]===0x49;const u16=o=>{const p=tiff+o;return p+2>u8.length?0:(le?view.getUint16(p,true):view.getUint16(p,false))};const u32=o=>{const p=tiff+o;return p+4>u8.length?0:(le?view.getUint32(p,true):view.getUint32(p,false))};const readIFD=off=>{if(off<0||tiff+off+2>u8.length)return {};const n=u16(off),found={};for(let j=0;j<n;j++){const e=off+2+j*12,tag=u16(e),type=u16(e+2),cnt=u32(e+4),val=u32(e+8);if(tag===0x8769)Object.assign(found,readIFD(val));if((tag===0x9003||tag===0x9004||tag===0x0132)&&type===2&&cnt>=19){const so=cnt<=4?e+8-tiff:val;const s=String.fromCharCode.apply(null,u8.subarray(tiff+so,tiff+so+Math.min(cnt-1,19)));found[tag]=s}}return found};const f=readIFD(u32(4));return parseExifDateStr(f[0x9003]||f[0x9004]||f[0x0132])}}if(m===0xDA||m===0xD9)break;i+=2+len} }catch(e){}return 0}
async function fileTakenAt(file){try{const buf=await file.slice(0,256*1024).arrayBuffer();const t=exifTakenAt(new Uint8Array(buf));if(t)return t}catch(e){}const lm=file&&file.lastModified;if(lm&&lm>8e11&&lm<Date.now()+864e5)return lm;return Date.now()}
/* ===== v85 photo location stamp: GPS (EXIF or live fix) + date/time + place burned into the bottom of the photo ===== */
function exifGps(u8){try{if(u8[0]!==0xFF||u8[1]!==0xD8)return null;let i=2;while(i+8<u8.length){if(u8[i]!==0xFF)break;const m=u8[i+1],len=(u8[i+2]<<8)|u8[i+3];
  if(m===0xE1&&u8[i+4]===0x45&&u8[i+5]===0x78&&u8[i+6]===0x69&&u8[i+7]===0x66){const tiff=i+10,v=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),le=u8[tiff]===0x49;
    const g16=o=>{const p=tiff+o;return p+2>u8.length?0:v.getUint16(p,le)},g32=o=>{const p=tiff+o;return p+4>u8.length?0:v.getUint32(p,le)};
    const rat=o=>{const d=g32(o+4);return d?g32(o)/d:0};
    const ifd=off=>{const n=g16(off),o={};for(let k=0;k<n&&k<64;k++){const e=off+2+k*12;o[g16(e)]={type:g16(e+2),cnt:g32(e+4),val:e+8,off:g32(e+8)}}return o};
    const i0=ifd(g32(4)),gp=i0[0x8825];if(!gp)return null;const G=ifd(gp.off);
    const ref=t=>{const e=G[t];return e?String.fromCharCode(u8[tiff+e.val-tiff]):''};
    const dms=t=>{const e=G[t];if(!e||e.type!==5||e.cnt<3)return null;const b=e.off;return rat(b)+rat(b+8)/60+rat(b+16)/3600};
    let la=dms(2),lo=dms(4);if(la==null||lo==null||(!la&&!lo))return null;if(ref(1)==='S')la=-la;if(ref(3)==='W')lo=-lo;
    if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>90||Math.abs(lo)>180)return null;return {la:+la.toFixed(6),lo:+lo.toFixed(6)}}
  i+=2+len}}catch(e){}return null}
async function fileGps(file){try{const buf=await file.slice(0,256*1024).arrayBuffer();return exifGps(new Uint8Array(buf))}catch(e){return null}}
let gpFix=null,gpDenied=false,gpWarned=false;
function gpGetFix(ms){ms=ms||7000;return new Promise(res=>{const fresh=v=>v&&Date.now()-v.t<120000;if(fresh(gpFix))return res(gpFix);if(!navigator.geolocation)return res(null);
  let done=false;const fin=v=>{if(!done){done=true;res(v)}};const tm=setTimeout(()=>fin(gpFix&&Date.now()-gpFix.t<900000?gpFix:null),ms+500);
  try{navigator.geolocation.getCurrentPosition(p=>{clearTimeout(tm);gpDenied=false;gpFix={la:+p.coords.latitude.toFixed(6),lo:+p.coords.longitude.toFixed(6),ac:Math.round(p.coords.accuracy||0),t:Date.now()};fin(gpFix)},err=>{clearTimeout(tm);if(err&&err.code===1)gpDenied=true;fin(null)},{enableHighAccuracy:true,timeout:ms,maximumAge:60000})}catch(e){clearTimeout(tm);fin(null)}})}
const gpFmt=g=>g&&g.la!=null?`${Math.abs(g.la).toFixed(5)}°${g.la<0?'S':'N'}  ${Math.abs(g.lo).toFixed(5)}°${g.lo<0?'W':'E'}${g.ac?`  ±${Math.round(g.ac)} m`:''}`:'';
function gpStampLines(st){const out=[];const g=gpFmt(st&&st.g);if(g)out.push('GPS '+g);const t=+((st&&st.ts)||0);let w='';if(t){const d=new Date(t),p=n=>String(n).padStart(2,'0');w=`${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`}
  const l2=[w,String((st&&st.place)||'').trim()].filter(Boolean).join(' · ');if(l2)out.push(l2);return out}
/* draws a dark strip with the stamp at the bottom of the canvas; the picture itself is never scaled or cropped */
function stampCanvas(c,st){const lines=gpStampLines(st);if(!lines.length||!c||!c.width)return c;const w=c.width,h=c.height;
  const font=f=>`700 ${f}px system-ui,"Noto Sans Malayalam","Noto Sans",Arial,sans-serif`;
  const t=document.createElement('canvas').getContext('2d');let fs=Math.max(Math.round(Math.min(w,h)*0.04),10);t.font=font(fs);
  const widest=()=>Math.max(...lines.map(l=>t.measureText(l).width));while(fs>8&&widest()>w*0.94){fs--;t.font=font(fs)}
  const pad=Math.round(fs*0.5),lh=Math.round(fs*1.3),bh=lines.length*lh+pad*2;
  const m=document.createElement('canvas');m.width=w;m.height=h+bh;const x=m.getContext('2d');
  x.drawImage(c,0,0);x.fillStyle='#10201a';x.fillRect(0,h,w,bh);x.font=font(fs);x.fillStyle='#fff';x.textBaseline='top';x.textAlign='left';
  lines.forEach((l,k)=>{let q=l;while(q.length>4&&x.measureText(q).width>w-pad*2)q=q.slice(0,-2);if(q!==l)q=q.trim()+'…';x.fillText(q,pad,h+pad+k*lh+Math.round((lh-fs)/2))});
  try{c.width=c.height=0}catch(e){}return m}
const gpBadge=p=>p&&p.g&&p.g.la!=null?`<span class="gp-b" title="GPS ${esc(gpFmt(p.g))}">📍</span>`:'';
let teamMode='group';
const phNoteHTML=p=>{const n=phNoteOf(p);return n?`<div class="phn unote">${esc(n).replace(/\n/g,'<br>')}</div>`:''};
/* v115 (pt431u/pt432u): text the user writes as a note prints in deep ink blue (#0b3a8c) so readers notice it. Only the note text is wrapped; labels keep their colour. */
const unoteT=t=>t?`<span class="unote">${esc(t)}</span>`:t;
const phRank=k=>{const i=PH_ORDER.indexOf(k);return i<0?99:i};
const phSort=(x,z)=>phRank(x.kind)-phRank(z.kind)||(x.ts||0)-(z.ts||0);
const hasPres=e=>!!(e&&e.hasPresent);
const PH_PRIOR_ML='മുമ്പ് കാണപ്പെട്ടിരുന്ന അവസ്ഥ',PH_PRIOR_EN='Previously observed condition';
function photoStatus(e,photos){const b=!!e.hasBefore,a=!!e.hasAfter,p=hasPres(e);
  if(b&&a)return '✅ മുമ്പും ശേഷവും ഫോട്ടോ (Before+after)'+(p?' · 📍 ഇപ്പോഴത്തെ അവസ്ഥ (Present status)':'');
  if(p&&!b&&!a)return '✅ ഇപ്പോഴത്തെ അവസ്ഥ ഫോട്ടോ (Present status)';
  if(p||b||a)return '⚠️ '+PH_PRIOR_ML+(p?' + ഇപ്പോഴത്തെ അവസ്ഥ ('+PH_PRIOR_EN+' + Present status)':' ('+PH_PRIOR_EN+')');
  const ph=workPhotosOf(photos||[]);
  const routeN=ph.filter(x=>isRoutePhoto(x)&&!x.sw).length;
  const swN=ph.filter(x=>!!x.sw).length;
  const n=ph.length||+(e&&(e.photoCount||((e.hasRoute||e.hasSwPhoto)?1:0))||0);
  const hasRoute=routeN>0||!!(e&&e.hasRoute);
  const hasSw=swN>0||!!(e&&e.hasSwPhoto);
  if(hasRoute||hasSw||n){const bits=[];
    if(hasRoute)bits.push('റൂട്ട് ഫോട്ടോ'+(routeN?(' '+routeN):'')+' (Route photos)');
    if(hasSw)bits.push('സ്പെഷ്യൽ വർക്ക് ഫോട്ടോ'+(swN?(' '+swN):'')+' (Special-work photos)');
    if(!bits.length)bits.push('ഫോട്ടോ '+n+' (Photos)');
    return '✅ '+bits.join(' · ')}
  return '❌ ഫോട്ടോ ഇല്ല (No photos)'}
const photoProof=e=>!!((e.hasBefore&&e.hasAfter)||e.hasPresent||e.hasRoute||e.hasSwPhoto||(e.rpv&&e.rpv.length));
const can={staff:()=>['admin','supervisor','officer'].includes(role()),moderate:()=>['admin','officer'].includes(role()),work:()=>['admin','supervisor','worker'].includes(role()),remark:()=>['admin','supervisor','officer'].includes(role()),sup:()=>['admin','supervisor'].includes(role()),admin:()=>role()==='admin'};
function setNet(){$('#net').textContent=navigator.onLine?'ഓൺലൈൻ':'ഓഫ്‌ലൈൻ';$('#net').classList.toggle('off',!navigator.onLine)}
addEventListener('online',setNet);addEventListener('offline',setNet);setNet();

/* ---------- auth ---------- */
$('#loginBtn').onclick=async()=>{const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await A.signInWithPopup(auth,p)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code))return A.signInWithRedirect(auth,p);if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')toast('⚠️ ലോഗിൻ പരാജയപ്പെട്ടു: '+e.code)}};
document.addEventListener('click',async e=>{const a=e.target.closest('[data-act]');if(!a)return;
  if(a.dataset.act==='logout'){if(await ask('ലോഗൗട്ട് ചെയ്യണോ? (Sign out?)')){cleanup();await A.signOut(auth)}}
  if(a.dataset.act==='back')show('v-dash')});
function cleanup(){unsubs.forEach(u=>u());unsubs=[];entryUnsub&&entryUnsub();entryUnsub=null;detailUnsubs.forEach(u=>u());detailUnsubs=[];notifReady=false}
/* ---------- jurisdiction: fixed city + per-entry circle ---------- */
const JD_CITY='തിരുവനന്തപുരം നഗരസഭ';
const JD_CIRCLE_DEFAULT='സെക്രട്ടേറിയറ്റ് സർക്കിൾ';
/* v91: the header location line is four editable team settings (നഗരസഭ / സർക്കിൾ / വാർഡ് / ഏരിയ), stored in meta/header.
   Empty fields are left out (no dangling '/'). A job or report whose own circle differs from the team circle shows only
   നഗരസഭ / that circle (the team ward/area belong to the team circle, so they are not claimed for another one). */
const JD_DEFAULTS={city:JD_CITY,circle:JD_CIRCLE_DEFAULT,ward:'വഞ്ചിയൂർ',area:'കോടതി കോംപ്ലക്സിന് ചുറ്റുമുള്ള ഭാഗങ്ങൾ'};
const jdClean=x=>String(x==null?'':x).replace(/\s*\/+\s*/g,' ').replace(/\s+/g,' ').trim();
let JDC={...JD_DEFAULTS};
try{const j=JSON.parse(localStorage.getItem('bhJd')||'null');if(j&&typeof j==='object')JDC={city:jdClean(j.city),circle:jdClean(j.circle),ward:jdClean(j.ward),area:jdClean(j.area)}}catch(_){}
const CIRCLE_DEFAULT={id:'c_secretariat',ml:JD_CIRCLE_DEFAULT,active:true};
let circles=[CIRCLE_DEFAULT];
/* v91: the header location is also kept as a hidden record (id '__jdhdr') inside meta/circles, which the live rules already let
   admin/supervisor write. So the team setting syncs without changing the live database rules. meta/header is read/written too when allowed. */
const JD_HDR_ID='__jdhdr';let jdHdrRec=null,jdMetaRec=null,circlesRaw=[];
const circleName=c=>{const n=String(c||'').replace(/\s+/g,' ').trim();return n||JDC.circle};
const jdParts=c=>{const circ=circleName(c);const p=[JDC.city,circ];if(circ===JDC.circle){p.push(JDC.ward,JDC.area)}return p.filter(Boolean)};
const jdLine=c=>jdParts(c).join(' / ');
const jdWrapHTML=t=>{const p=String(t||'').split(' / ').filter(Boolean);return p.map((x,i)=>`<span class="jp">${esc(x)}${i<p.length-1?' /':''}</span>`).join(' ')};
const jdHTML=c=>jdWrapHTML(jdLine(c));
const jdLines=c=>[jdLine(c)];
function uniqCircles(list){const s=[];for(const e of (list||[])){const n=circleName(e&&e.circle);if(!s.includes(n))s.push(n)}if(!s.length)s.push(JDC.circle);
  return s.sort((a,b)=>a===JDC.circle?-1:b===JDC.circle?1:a.localeCompare(b,'ml'))}
const jdOfficeLines=list=>{const cs=uniqCircles(list);return [jdLine(cs.join(', '))]};
const jdReportHTML=list=>`<div class="rp-jd">🏛️ അധികാര പരിധി (Jurisdiction)<b>${jdHTMLL(list)}</b></div>`;
/* v93: അധികാര പരിധി (Jurisdiction) = fixed നഗരസഭ / the circle entered or picked for the entry.
   നഗരസഭ is fixed (never the editable header-setting value). Circle: for a (മറ്റുള്ള സർക്കിൾ) entry the other circle typed/picked; otherwise the entry's circle; else the team circle.
   No ward and no area here. */
const jdCorp=()=>JD_CITY;
const jdEntryCircle=e=>{if(!e)return JDC.circle;const ocRaw=String(e.othCircle||e.otherCircle||'').trim();/* v94: othCircle (saved field) and the older name otherCircle */const oc=(kindsOf(e).includes('oth')&&ocRaw)?ocRaw:'';return circleName(oc||e.circle)};
const jdLineE=e=>[jdCorp(),jdEntryCircle(e)].filter(Boolean).join(' / ');
const jdLineL=list=>{const cs=[];for(const e of (list||[])){const n=jdEntryCircle(e);if(n&&!cs.includes(n))cs.push(n)}if(!cs.length)cs.push(JDC.circle);
  cs.sort((a,b)=>a===JDC.circle?-1:b===JDC.circle?1:a.localeCompare(b,'ml'));return [jdCorp(),...cs].filter(Boolean).join(' / ')};
const jdHTMLL=list=>jdWrapHTML(jdLineL(list));
/* v94: letterhead line under the report title. Corporation is fixed, then the circle(s) of the entry / report, then the location detail
   (ward, area, place). An other-circle entry shows its own circle and place, not the saved team header. Normal entries of the team circle
   keep the saved team header (corporation / team circle / ward / area). Several circles in a day are listed; the entry places follow them. */
function lhLineE(e){const circ=jdEntryCircle(e);const team=circ===JDC.circle&&!kindsOf(e).includes('oth')&&!massOnlyE(e);/* v96: special / mass-only entries show their own typed place, not the team ward / area */
  const parts=team?jdParts(JDC.circle).slice():[jdCorp(),circ];
  const extra=team?'':placeDetailE(e);if(extra)parts.push(extra);/* normal (team-circle) entries keep the saved team header unchanged */
  return [...new Set(parts.filter(Boolean))].join(' / ')}
function lhLineL(list){list=(list||[]).filter(Boolean);if(!list.length||(list.some(e=>!massOnlyE(e))&&list.every(e=>jdEntryCircle(e)===JDC.circle&&!kindsOf(e).includes('oth'))))return jdLine(JDC.circle);/* v96: a day made only of special / mass entries shows their typed places instead */
  const parts=jdLineL(list).split(' / ');const extra=placeDetailL(list);if(extra&&parts.length<=3)parts.push(extra);
  return [...new Set(parts.filter(Boolean))].join(' / ')}
const jdHTMLE=e=>jdWrapHTML(jdLineE(e));
/* v93: സ്ഥലം row = only the location detail (ward, area, the entry's place / route places). Corporation and circle names are never repeated here. */
const normLoc=x=>String(x||'').replace(/\s+/g,' ').trim();
function placeDetailL(list){list=(list||[]).filter(Boolean);const skip=new Set([normLoc(JD_CITY),normLoc(JDC.city),...circles.map(c=>normLoc(c.ml))].filter(Boolean));
  for(const e of list){skip.add(normLoc(e.circle));skip.add(normLoc(e.othCircle))}
  const ward=[],area=[],place=[];const seenL=new Set();const add=(arr,v)=>{const n=normLoc(v);if(n&&!skip.has(n)&&!seenL.has(n)){seenL.add(n);arr.push(n)}};
  const isTeam=e=>jdEntryCircle(e)===JDC.circle;
  const mo=list.filter(massOnlyE),rest=list.filter(e=>!massOnlyE(e));
  /* v96: special / mass-only entries show only what was typed for them (ward, area, place); the saved team ward / area default is not added for them */
  for(const e of mo){if(massTypedE(e)){add(ward,massWardOf(e));add(area,massAreaOf(e));add(place,massPlaceOf(e))}else{add(ward,e.ward);add(area,e.area);add(place,isCityPlaceName(e.placeName)?'':e.placeName)}add(place,e.othPlace)}
  for(const e of rest){add(ward,e.ward);add(area,e.area)}
  if(!ward.length&&JDC.ward&&rest.some(isTeam))add(ward,JDC.ward);if(!area.length&&JDC.area&&rest.some(isTeam))add(area,JDC.area);
  for(const e of rest){add(place,e.placeName);add(place,e.othPlace);
    const g=e.routeGrid;if(g&&g.show&&Array.isArray(g.routes))g.routes.forEach(R=>add(place,R&&R.n))}
  return [...ward,...area,...place].join(', ')}
const placeDetailE=e=>placeDetailL([e]);
const activeCircles=()=>circles.filter(c=>c.active!==false&&!hiddenId(c));
const circleById=id=>circles.find(c=>c.id===id);
function applyJd(){const el=$('#jdLines');if(!el)return;el.innerHTML=jdWrapHTML(jdLineL([]));const box=$('#jd');if(box)box.classList.add('on')}
/* v92: the browser's own <datalist> only offers options that match what is already typed – with the circle pre-filled it showed just that one name,
   so saved circles could not be picked. Every saved circle is now also shown as a tap-to-pick chip under the field (typing a new name still works). */
const circleNames=()=>{const names=[];for(const n of [JDC.circle,...activeCircles().map(c=>c.ml)])if(n&&!String(n).startsWith('__')&&!names.includes(n))names.push(n);return names};
const CP_MAP=[['fCircle','fCircleChips'],['fOthCircle','fOthCircleChips']];
function renderCirclePickers(){const names=circleNames();CP_MAP.forEach(([i,c])=>{const box=$('#'+c),inp=$('#'+i);if(!box||!inp)return;const cur=(inp.value||'').trim();
  box.innerHTML=names.map(n=>`<button type="button" class="cchip${n===cur?' on':''}" data-cn="${esc(n)}" aria-pressed="${n===cur}">${esc(n)}</button>`).join('');
  box.querySelectorAll('.cchip').forEach(b=>b.onclick=()=>{inp.value=b.dataset.cn;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));renderCirclePickers()})})}
CP_MAP.forEach(([i])=>{const el=document.getElementById(i);if(el){el.addEventListener('input',()=>{CP_MAP.forEach(([j,c])=>{if(j!==i)return;const cur=(el.value||'').trim();document.querySelectorAll('#'+c+' .cchip').forEach(b=>{const on=b.dataset.cn===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})})});el.addEventListener('focus',()=>{try{el.select()}catch(_){}})}});
function fillCircleList(){const dl=$('#circleList');if(!dl)return;const names=circleNames();
  dl.innerHTML=names.map(n=>`<option value="${esc(n)}">`).join('');const inp=$('#fCircle');if(inp&&!inp.value)inp.value=JDC.circle;renderCirclePickers()}
function jdHdrItem(o){return {id:JD_HDR_ID,ml:JD_HDR_ID,active:false,city:jdClean(o.city),circle:jdClean(o.circle),ward:jdClean(o.ward),area:jdClean(o.area)}}
const XC_REC_ID='__wklists';
function hiddenId(t){return String(t&&t.id||'').startsWith('__')||String(t&&t.ml||'').startsWith('__')}
function xcRecItem(lists){const o={};XC_KEYS.forEach(k=>{o[k]=(lists[k]||[]).map(t=>({id:t.id,icon:t.icon||'',ml:t.ml,en:t.en||'',active:t.active!==false}))});return {id:XC_REC_ID,ml:XC_REC_ID,active:false,lists:o}}
/* hidden records live in meta/circles (kept verbatim on every write so a worker adding a circle never alters them) */
function circTypesOut(next,hdr,lists){const out=next.filter(t=>!hiddenId(t)).map(t=>({...t,active:t.active!==false}));const keep=circlesRaw.filter(hiddenId);
  let h=keep.find(x=>x.id===JD_HDR_ID),l=keep.find(x=>x.id===XC_REC_ID);
  if(hdr!==undefined){if(hdr)h=jdHdrItem(hdr)}else if(!h&&jdHdrRec)h=jdHdrItem(jdHdrRec);
  if(lists!==undefined){if(lists)l=xcRecItem(lists)}
  if(h)out.push(h);if(l)out.push(l);return out}
function xcFromRec(r){const L=r&&r.lists&&typeof r.lists==='object'?r.lists:null;XC_KEYS.forEach(k=>{const a=L&&Array.isArray(L[k])?L[k].filter(x=>x&&x.id&&x.ml):[];xcTypes[k]=a.length?a.map(x=>({id:x.id,icon:x.icon||'',ml:x.ml,en:x.en||'',active:x.active!==false})):xcDefault(k)})}
function saveXc(k,next,msg){const lists={};XC_KEYS.forEach(x=>{lists[x]=x===k?next:xcTypes[x]});xcTypes[k]=next;renderXcAll();renderXcManagers();
  setDoc(doc(db,'meta','circles'),{types:circTypesOut(circles.length?circles:[CIRCLE_DEFAULT],undefined,lists),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
const XC_MGR={aft:'xa',wst:'xw',oth:'xo'};const xcEditing={};
function xcResetForm(k){const P=XC_MGR[k];xcEditing[k]=null;[P+'Icon',P+'Ml',P+'En'].forEach(i=>$('#'+i).value='');$('#'+P+'Add').innerHTML=ico('plus')+'ജോലി ചേർക്കുക <span class="en">(Add work type)</span>';$('#'+P+'Cancel').style.display='none';$('#'+P+'EditHint').style.display='none'}
function renderXcManager(k){const P=XC_MGR[k];if(!$('#'+P+'List')||!can.sup())return;const all=xcTypes[k]||[],act=xcActive(k),off=all.filter(t=>t.active===false);
  const row=(t,i,n,on)=>`<div class="plrow${on?'':' off'}" data-xrow="${esc(t.id)}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}</b>${t.en?` <span class="en">${esc(t.en)}</span>`:''}</div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-xup="${esc(t.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-xdn="${esc(t.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-xedit="${esc(t.id)}" aria-label="rename">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-xoff="${esc(t.id)}" aria-label="remove">${ico('pause')}</button>`:`<button class="btn sec sm" data-xon="${esc(t.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#'+P+'List').innerHTML=act.map((t,i)=>row(t,i,act.length,true)).join('')||'<p class="hint">ഇല്ല – മുകളിൽ ചേർക്കുക (none – add above)</p>';$('#'+P+'OffList').innerHTML=off.map(t=>row(t,0,0,false)).join('');
  $('#'+P+'Count').textContent=act.length;$('#'+P+'OffCount').textContent=off.length;$('#'+P+'OffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=xcActive(k),i=a.findIndex(t=>t.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=all.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveXc(k,next)};
  $$('#'+P+'List [data-xup]').forEach(b=>b.onclick=()=>mv(b.dataset.xup,-1));$$('#'+P+'List [data-xdn]').forEach(b=>b.onclick=()=>mv(b.dataset.xdn,1));
  $$('#'+P+'List [data-xedit]').forEach(b=>b.onclick=()=>{const t=xcById(k,b.dataset.xedit);xcEditing[k]=t;$('#'+P+'Icon').value=t.icon||'';$('#'+P+'Ml').value=t.ml;$('#'+P+'En').value=t.en||'';
    $('#'+P+'Add').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#'+P+'Cancel').style.display='flex';$('#'+P+'EditName').textContent=t.ml;$('#'+P+'EditHint').style.display='block';$('#'+P+'Ml').scrollIntoView({block:'center'})});
  $$('#'+P+'List [data-xoff]').forEach(b=>b.onclick=async()=>{const t=xcById(k,b.dataset.xoff);if(!await ask(`"${t.ml}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപുതിയ എൻട്രികൾക്ക് കാണിക്കില്ല. പഴയ എൻട്രികളും റിപ്പോർട്ടുകളും അതേപടി നിലനിൽക്കും. (Hidden for new entries; old entries keep it; can be restored.)`))return;
    if(xcEditing[k]?.id===t.id)xcResetForm(k);saveXc(k,all.map(x=>x.id===t.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+t.ml)});
  $$('#'+P+'OffList [data-xon]').forEach(b=>b.onclick=()=>{const t=xcById(k,b.dataset.xon);saveXc(k,all.map(x=>x.id===t.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+t.ml)})}
function renderXcManagers(){XC_KEYS.forEach(renderXcManager)}
XC_KEYS.forEach(k=>{const P=XC_MGR[k];if(!$('#'+P+'Add'))return;$('#'+P+'Cancel').onclick=()=>xcResetForm(k);
  $('#'+P+'Add').onclick=()=>{const ml=$('#'+P+'Ml').value.trim(),en=$('#'+P+'En').value.trim(),icon=$('#'+P+'Icon').value.trim();if(!ml)return toast('⚠️ ജോലിയുടെ പേര് (മലയാളം) നൽകുക');
    if(ml==='മറ്റുള്ളവ'||ml.toLowerCase()==='other')return toast('⚠️ "മറ്റുള്ളവ" ഫോമിൽ തന്നെ ടിക്ക് ചെയ്ത് എഴുതാം (Use Other on the form)');
    const all=xcTypes[k]||[],ed=xcEditing[k];if(all.some(t=>t.ml===ml&&t.id!==ed?.id))return toast('⚠️ ഈ ജോലി ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
    if(ed)saveXc(k,all.map(x=>x.id===ed.id?{...x,ml,en,icon}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)');else saveXc(k,[...all,{id:'x'+k[0]+'_'+Date.now().toString(36),icon:icon||KIND[k][0],ml,en,active:true}],'✅ ചേർത്തു (Added)');xcResetForm(k)}});
function saveCircles(next,msg){setDoc(doc(db,'meta','circles'),{types:circTypesOut(next),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
async function ensureCircleInList(name){const n=circleName(name);if(circles.some(c=>c.ml===n))return;
  const next=(circles.length?circles.slice():[CIRCLE_DEFAULT]).concat([{id:'c_'+Date.now().toString(36),ml:n,active:true}]);
  try{await setDoc(doc(db,'meta','circles'),{types:circTypesOut(next),updatedBy:me.uid,updatedAt:serverTimestamp()})}catch(e){console.warn('circle add',e.code||e.message)}}
let editingCircle=null;
function resetCircleForm(){editingCircle=null;if($('#ciMl'))$('#ciMl').value='';if($('#ciAdd'))$('#ciAdd').innerHTML=ico('plus')+'സർക്കിൾ ചേർക്കുക <span class="en">(Add circle)</span>';if($('#ciCancel'))$('#ciCancel').style.display='none';if($('#ciEditHint'))$('#ciEditHint').style.display='none'}
function renderCircleManager(){if(!$('#ciList')||!can.sup())return;const act=activeCircles(),off=circles.filter(c=>c.active===false);
  const locked=id=>id===CIRCLE_DEFAULT.id;
  const row=(t,i,n,on)=>`<div class="plrow${on?'':' off'}" data-cirow="${esc(t.id)}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${esc(t.ml)}</b>${locked(t.id)?' <span class="en">(default)</span>':''}</div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-ciup="${esc(t.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-cidn="${esc(t.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-ciedit="${esc(t.id)}" aria-label="rename"${locked(t.id)?' disabled':''}>${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-cioff="${esc(t.id)}" aria-label="remove"${locked(t.id)?' disabled':''}>${ico('pause')}</button>`:`<button class="btn sec sm" data-cion="${esc(t.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#ciList').innerHTML=act.map((t,i)=>row(t,i,act.length,true)).join('');
  $('#ciOffList').innerHTML=off.map(t=>row(t,0,0,false)).join('');
  $('#ciCount').textContent=act.length;$('#ciOffCount').textContent=off.length;$('#ciOffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=activeCircles(),i=a.findIndex(t=>t.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=circles.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveCircles(next)};
  $$('#ciList [data-ciup]').forEach(b=>b.onclick=()=>mv(b.dataset.ciup,-1));$$('#ciList [data-cidn]').forEach(b=>b.onclick=()=>mv(b.dataset.cidn,1));
  $$('#ciList [data-ciedit]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const t=circleById(b.dataset.ciedit);editingCircle=t;$('#ciMl').value=t.ml;
    $('#ciAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#ciCancel').style.display='flex';$('#ciEditName').textContent=t.ml;$('#ciEditHint').style.display='block';$('#ciMl').scrollIntoView({block:'center'})});
  $$('#ciList [data-cioff]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;const t=circleById(b.dataset.cioff);if(!await ask(`"${t.ml}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപഴയ എൻട്രികളിൽ സൂക്ഷിച്ച പേര് നിലനിൽക്കും. (Old entries keep their saved circle.)`))return;
    if(editingCircle?.id===t.id)resetCircleForm();saveCircles(circles.map(x=>x.id===t.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+t.ml)});
  $$('#ciOffList [data-cion]').forEach(b=>b.onclick=()=>{const t=circleById(b.dataset.cion);saveCircles(circles.map(x=>x.id===t.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+t.ml)})}
if($('#ciCancel'))$('#ciCancel').onclick=resetCircleForm;
if($('#ciAdd'))$('#ciAdd').onclick=()=>{const ml=jdClean($('#ciMl').value);if(!ml)return toast('⚠️ സർക്കിളിൻ്റെ പേര് നൽകുക (Enter a circle name)');
  if(circles.some(t=>t.ml===ml&&t.id!==editingCircle?.id))return toast('⚠️ ഈ സർക്കിൾ ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
  if(editingCircle){if(editingCircle.id===CIRCLE_DEFAULT.id)return toast('⚠️ സാധാരണ സർക്കിൾ മാറ്റാനാവില്ല (Default circle cannot be renamed)');saveCircles(circles.map(x=>x.id===editingCircle.id?{...x,ml}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
  else saveCircles([...(circles.length?circles:[CIRCLE_DEFAULT]),{id:'c_'+Date.now().toString(36),ml,active:true}],'✅ ചേർത്തു (Added)');resetCircleForm()};
/* v91: editable header location (team setting meta/header: city, circle, ward, area) */
const JD_KEYS=['city','circle','ward','area'];
function jdSetCfg(o,persistLocal=true){JDC={city:JD_CITY,/* v93: നഗരസഭ is fixed */circle:jdClean(o.circle),ward:jdClean(o.ward),area:jdClean(o.area)};
  if(persistLocal){try{localStorage.setItem('bhJd',JSON.stringify(JDC))}catch(_){}}}
function jdPickTeam(){const r=jdHdrRec||jdMetaRec;if(r)jdSetCfg(r);else jdSetCfg(JD_DEFAULTS,false);jdRefreshAll()}
function jdCfgFromForm(){const g=k=>jdClean(($('#jc'+k[0].toUpperCase()+k.slice(1))||{}).value);return {city:g('city'),circle:g('circle'),ward:g('ward'),area:g('area')}}
function jdCfgPreview(){const el=$('#jcPrev');if(!el)return;const o=jdCfgFromForm();const p=[o.city,o.circle,o.ward,o.area].filter(Boolean).join(' / ');el.innerHTML=p?jdWrapHTML(p):'<span class="en">(ശൂന്യം / empty)</span>'}
function jdCfgFill(force){if(!$('#jcCity'))return;if(!force&&document.activeElement&&/^jc/.test(document.activeElement.id||''))return;
  JD_KEYS.forEach(k=>{const el=$('#jc'+k[0].toUpperCase()+k.slice(1));if(el)el.value=JDC[k]});jdCfgPreview()}
function jdRefreshAll(){applyJd();if(typeof fillCircleList==='function')fillCircleList();jdCfgFill(false);
  try{if($('#v-detail')&&$('#v-detail').classList.contains('active')&&detailId){const e=entries.find(x=>x.id===detailId);if(e)$('#jdLines').innerHTML=jdHTMLE(e)}}catch(_){}
  try{if($('#v-dash')&&$('#v-dash').classList.contains('active')&&meDoc)renderDash()}catch(_){}}
async function jdCfgSave(o,msg){if(!can.sup())return;jdSetCfg(o);jdRefreshAll();
  let okT=false,err=null;
  try{const base=circlesRaw.length?circlesRaw:(circles.length?circles:[CIRCLE_DEFAULT]);
    await setDoc(doc(db,'meta','circles'),{types:circTypesOut(base,JDC),updatedBy:me.uid,updatedAt:serverTimestamp()});jdHdrRec={...JDC};okT=true}catch(e){err=e}
  if(!okT){try{await setDoc(doc(db,'meta','header'),{city:JDC.city,circle:JDC.circle,ward:JDC.ward,area:JDC.area,updatedBy:me.uid,updatedAt:serverTimestamp()});okT=true}catch(e){err=err||e}}
  if(okT)toast(msg||'✅ സേവ് ചെയ്തു (Saved)');
  else{const e=err||{};toast('⚠️ ടീം സെറ്റിംഗ്സിൽ സേവ് ആയില്ല – ഈ ഫോണിൽ മാത്രം (Not saved to the team: '+(e.code||e.message)+')')}}
['jcCity','jcCircle','jcWard','jcArea'].forEach(id=>{const el=$('#'+id);if(el)el.addEventListener('input',jdCfgPreview)});
if($('#jcSave'))$('#jcSave').onclick=()=>jdCfgSave(jdCfgFromForm());
if($('#jcReset'))$('#jcReset').onclick=async()=>{if(!await ask('തലക്കെട്ടിലെ സ്ഥലം സാധാരണ രീതിയിലേക്ക് മാറ്റണോ? (Reset the header location to the defaults?)'))return;jdSetCfg(JD_DEFAULTS);jdCfgFill(true);jdCfgSave(JD_DEFAULTS,'✅ സാധാരണ രീതിയിലേക്ക് മാറ്റി (Reset to defaults)')};
jdCfgFill(true);
applyJd();

A.onAuthStateChanged(auth,async u=>{cleanup();me=u;meDoc=null;
  if(u&&u.isAnonymous){await A.signOut(auth);return}
  if(!u){$('#who').innerHTML='';$('#tabs').style.display='none';syncDock();show('v-login');return}
  $('#who').innerHTML=`${u.photoURL?`<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer"> `:''}<div>${esc(u.displayName||u.email)}</div>`;
  show('v-loading');
  try{await ensureUserDoc(u)}catch(e){console.error(e);toast('⚠️ '+e.message)}
  unsubs.push(onSnapshot(doc(db,'users',u.uid),s=>{const prev=role();meDoc=s.data()||null;$('#who div').textContent=(myName()||u.displayName||'')+' · '+(ROLES[role()]||'').split(' (')[0];
    if(prev!==role())startApp()},e=>console.error(e)))});
async function ensureUserDoc(u){
  /* Use a server transaction, never a cache-only getDoc + setDoc overwrite.
     A miss in the persistent local cache (offline, first load after a refresh) used to
     write role:'pending' over the existing admin document. */
  const ref=doc(db,'users',u.uid),adminRef=doc(db,'meta','admin');
  const bootstrap=(u.email||'').toLowerCase()===BOOTSTRAP_ADMIN_EMAIL;
  const base={name:u.displayName||u.email,email:u.email||'',photoURL:u.photoURL||'',phone:'',createdAt:serverTimestamp()};
  const r=await runTransaction(db,async tx=>{
    const s=await tx.get(ref),a=await tx.get(adminRef);
    const claimAdmin=bootstrap||(a.exists()&&a.data().uid===u.uid)||!a.exists();
    if(s.exists()){
      if(claimAdmin&&s.data().role!=='admin'){tx.update(ref,{role:'admin'});return 'restored'}
      return 'exists'}
    if(!a.exists()){tx.set(adminRef,{uid:u.uid,createdAt:serverTimestamp()});tx.set(ref,{...base,role:'admin'});return 'claimed'}
    tx.set(ref,{...base,role:claimAdmin?'admin':'pending'});return claimAdmin?'claimed':'pending'});
  if(r==='claimed')toast('👑 നിങ്ങളാണ് ആദ്യ ഉപയോക്താവ് – അഡ്മിൻ (You are the admin)',4000);
}


function applyDeepLinkDates(){const p=new URLSearchParams(location.search);const date=(p.get('date')||'').trim(),month=(p.get('month')||'').trim();
  if(date&&/^\d{4}-\d{2}-\d{2}$/.test(date)){$('#dFrom').value=date;$('#dTo').value=date;if($('#rDate'))$('#rDate').value=date;if($('#rMonth'))$('#rMonth').value=date.slice(0,7)}
  else if(month&&/^\d{4}-\d{2}$/.test(month)){const last=ymd(new Date(+month.slice(0,4),+month.slice(5),0));$('#dFrom').value=month+'-01';$('#dTo').value=last;if($('#rMonth'))$('#rMonth').value=month}}
function consumeDeepLink(){if(window.__deepDone||!meDoc)return;
  const p=new URLSearchParams(location.search);const entry=(p.get('entry')||p.get('e')||'').trim();const date=(p.get('date')||'').trim();const month=(p.get('month')||'').trim();const place=(p.get('place')||'').trim();
  if(!entry&&!date&&!month&&!place)return;
  window.__deepDone=1;
  if(place&&$('#dSearch')){/* officers can also land on the day's list and scan by place name if needed */}
  if(entry){openDetail(entry);return}
  if(month&&!date){rMode='month';const b=document.querySelector('#rMode [data-m=month]');if(b)b.click();show('v-report');setTimeout(()=>makeReport(),400);return}
  show('v-dash');renderDash()}

function officerReturn(){const p=new URLSearchParams(location.search);if((p.get('go')||'')!=='officer')return false;
  p.delete('go');if(EMU&&!p.has('emulator'))p.set('emulator','1');
  location.replace('officer.html'+(p.toString()?'?'+p.toString():''));return true}
function startApp(){if(officerReturn())return;unsubs.splice(1).forEach(u=>u());entryUnsub&&entryUnsub();entryUnsub=null;
  const r=role();
  if(r==='none'||r==='pending'||r==='disabled'){$('#tabs').style.display='none';syncDock();$('#pendingMail').textContent=me.email+' · '+(ROLES[r]||'');show('v-pending');return}
  $('#tabs').style.display='flex';$('#tabNew').style.display=can.work()?'flex':'none';syncDock();
  $('#placesCard').style.display=can.sup()?'block':'none';if($('#rtCard'))$('#rtCard').style.display=can.work()?'block':'none';if($('#wkCard'))$('#wkCard').style.display=can.work()?'block':'none';if($('#wphCard'))$('#wphCard').style.display=(can.work()||can.sup())?'block':'none';if(can.work()){wkLoadLocal();renderWkCrew();if(wkLoaded!==me.uid)void wkLoad()}if(can.work()&&rtLoaded!==me.uid)void routeLoad();$('#dwCard').style.display=can.sup()?'block':'none';$('#nwCard').style.display=can.sup()?'block':'none';$('#mwCard').style.display=can.sup()?'block':'none';$('#crCard').style.display=can.sup()?'block':'none';$('#ofCard').style.display=can.sup()?'block':'none';$('#tabFb').style.display=can.staff()?'flex':'none';$('#qrCard').style.display=can.staff()?'block':'none';$('#usersCard').style.display=can.admin()?'block':'none';$('#jdCard').style.display=can.sup()?'block':'none';if($('#jdCfgCard'))$('#jdCfgCard').style.display=can.sup()?'block':'none';['#xaCard','#xwCard','#xoCard'].forEach(c=>{if($(c))$(c).style.display=can.sup()?'block':'none'});renderXcManagers();
  $('#sName').value=meDoc.name||'';if($('#sOfName')&&document.activeElement!==$('#sOfName'))$('#sOfName').value=ofName();$('#sPhone').value=meDoc.phone||'';if(document.activeElement!==$('#sDesig'))$('#sDesig').value=meDoc.desig||'';if(typeof loadProfileSig==='function')loadProfileSig();$('#meInfo').textContent=`${me.email} · ${ROLES[r]}`;
  $('#phMode').textContent=OPT.storageEnabled?'☁️ ഫോട്ടോകൾ Firebase Storage-ൽ സൂക്ഷിക്കുന്നു (Photos stored in Cloud Storage)':`💾 ഫോട്ടോകൾ ചുരുക്കി ഡാറ്റാബേസിൽ സൂക്ഷിക്കുന്നു. മുമ്പ്/ശേഷം/ഇപ്പോൾ ആകെ ${WORK_PHOTO_MAX} വരെ + ഡ്യൂട്ടി ഫോട്ടോകൾ. (Free-plan: compressed photos in Firestore, up to ${WORK_PHOTO_MAX} work photos plus duty photos.)`;
  $('#aboutTxt').innerHTML=`ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം (Bhadram Ee Bhoomi – Daily Cleaning) · പതിപ്പ് (version) team-3 · Firebase: ${esc(cfg.projectId)}${EMU?' (emulator)':''} · Photos: ${OPT.storageEnabled?'Storage':'Firestore (free plan)'}`;
  unsubs.push(onSnapshot(doc(db,'meta','officers'),s=>{const n=s.data()?.list;offNames=Array.isArray(n)?n.filter(x=>x&&x.id&&x.name):[];renderOffManager()},e=>console.warn('officers',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','crew'),s=>{const n=s.data()?.names;crewNames=Array.isArray(n)?n.filter(x=>x&&x.id&&x.name):[];renderCrewChips();renderCrewManager()},e=>console.warn('crew',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','dailyWorks'),s=>{const t=s.data()?.types;dailyTypes=Array.isArray(t)&&t.length?t.filter(x=>x&&x.id&&x.ml):DAILY_DEFAULT.slice();renderDailyChips();renderDailyManager()},e=>console.warn('dailyWorks',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','nightWorks'),s=>{const t=s.data()?.types;nightTypes=Array.isArray(t)&&t.length?t.filter(x=>x&&x.id&&x.ml):NIGHT_DEFAULT.slice();renderNightChips();renderNightManager()},e=>console.warn('nightWorks',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','header'),s=>{const d=s.exists()?s.data():null;jdMetaRec=(d&&JD_KEYS.some(k=>typeof d[k]==='string'))?{city:d.city,circle:d.circle,ward:d.ward,area:d.area}:null;jdPickTeam()},e=>console.warn('header',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','circles'),s=>{const t=s.data()?.types;circlesRaw=Array.isArray(t)?t.filter(x=>x&&x.id&&x.ml):[];const hr=circlesRaw.find(x=>x.id===JD_HDR_ID);jdHdrRec=hr?{city:hr.city,circle:hr.circle,ward:hr.ward,area:hr.area}:null;jdPickTeam();xcFromRec(circlesRaw.find(x=>x.id===XC_REC_ID));renderXcAll();renderXcManagers();const raw=circlesRaw.filter(x=>!hiddenId(x));circles=raw.length?raw: [CIRCLE_DEFAULT];if(!circles.some(c=>c.id===CIRCLE_DEFAULT.id||c.ml===JD_CIRCLE_DEFAULT))circles=[CIRCLE_DEFAULT,...circles];fillCircleList();renderCircleManager();
    if($('#v-detail')&&$('#v-detail').classList.contains('active')&&detailId){const e=entries.find(x=>x.id===detailId);if(e)$('#jdLines').innerHTML=jdHTMLE(e);else applyJd()}else applyJd()},e=>console.warn('circles',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','massWorks'),s=>{const t=s.data()?.types;massTypes=Array.isArray(t)&&t.length?t.filter(x=>x&&x.id&&x.ml):MASS_DEFAULT.slice();renderMassChips();renderMassManager()},e=>console.warn('massWorks',e.code)));
  unsubs.push(onSnapshot(doc(db,'meta','placeTypes'),s=>{customTypes=(s.data()?.types||[]).filter(t=>t&&t.id&&t.ml);renderPlaces();fillFilters();if($('#v-dash').classList.contains('active'))renderDash()},e=>console.error('types',e)));
  unsubs.push(onSnapshot(collection(db,'places'),s=>{places=s.docs.map(d=>({id:d.id,...d.data()})).sort(placeSort);renderPlaces();if(can.staff())fillSquadPlaces()},e=>console.error(e)));
  unsubs.push(onSnapshot(collection(db,'users'),s=>{users=s.docs.map(d=>({uid:d.id,...d.data()}));renderUsers();fillFilters()},e=>console.error(e)));
  unsubs.push(onSnapshot(query(collection(db,'users',me.uid,'notifications'),orderBy('createdAt','desc'),limit(100)),s=>{
    if(notifReady)s.docChanges().forEach(c=>{if(c.type==='added'&&!c.doc.metadata.hasPendingWrites){const n=c.doc.data();toast('🔔 '+n.text,4500);try{if(Notification.permission==='granted')new Notification('ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം',{body:n.text,icon:'icon-192.png'})}catch(e){}}});
    notifReady=true;notifs=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));renderNotifs()},e=>console.error(e)));
  if(!$('#dFrom').value){const d=new Date();$('#dFrom').value=ymd(new Date(d.getFullYear(),d.getMonth(),1));$('#dTo').value=dateHorizon();$('#rMonth').value=today().slice(0,7);$('#rDate').value=today()}
  applyDateLimits();
  applyDeepLinkDates();subscribeEntries();resetForm();feedback=[];squadFb=[];squadLinks=[];if(can.staff()){subscribeFeedback();subscribeSquad()}setTimeout(consumeDeepLink,1200);setTimeout(()=>{restoreDraft().catch(e=>console.warn('restoreDraft',e))},900);
  try{if('Notification'in window&&Notification.permission==='default')setTimeout(()=>Notification.requestPermission().catch(()=>{}),4000)}catch(e){}
  show(can.work()&&!entries.length&&false?'v-new':'v-dash')}

/* ---------- entries (live) ---------- */
let dashTimer=0,entriesSig='',filterSig='',searchTimer=0;
function entriesSignature(list){return list.map(e=>[e.id,e.updatedAt?.seconds||e.updatedAt||'',e._pending?1:0,e.photoCount||0,e.score??'',e.remarkCount||0,e.thumb?1:0,e.lastRating||''].join('|')).join('~')}
function subscribeEntries(){entryUnsub&&entryUnsub();entriesSig='';const f=$('#dFrom').value,t=$('#dTo').value;
  entryUnsub=onSnapshot(query(collection(db,'entries'),where('date','>=',f),where('date','<=',t),orderBy('date','desc')),s=>{
    const next=s.docs.map(d=>({id:d.id,_pending:d.metadata.hasPendingWrites,...d.data({serverTimestamps:'estimate'})}));
    const sig=entriesSignature(next);entries=next;rvIngest(next,f,t);if(typeof wclUpsertMany==='function')wclUpsertMany(next);
    const refreshDetail=()=>{if(detailId&&$('#v-detail').classList.contains('active'))renderDetail();consumeDeepLink()};
    if(sig===entriesSig){refreshDetail();return}
    entriesSig=sig;clearTimeout(dashTimer);dashTimer=setTimeout(()=>{renderDash();refreshDetail()},48);
  },e=>{console.error(e);toast('⚠️ '+e.code)})}
['#dFrom','#dTo'].forEach(s=>$(s).addEventListener('change',()=>{if($('#dFrom').value&&$('#dTo').value)subscribeEntries()}));
['#dArea','#dWard','#dWorker','#dType','#dSearch'].forEach(s=>$(s).addEventListener('input',()=>{
  if(s==='#dArea')fillFilters();
  if(s==='#dSearch'){clearTimeout(searchTimer);searchTimer=setTimeout(()=>renderDash(),120);return}
  renderDash()}));
function uniq(a){return [...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y))}
function fillFilters(){const sig=places.map(p=>p.id+':'+(p.area||'')+':'+(p.ward||'')+':'+(p.name||'')).join('|')+'~'+entries.map(e=>(e.area||'')+'/'+(e.ward||'')+'/'+(e.workerUid||'')).join('|')+'~'+users.map(u=>(u.uid||'')+(u.role||'')+(u.name||'')).join('|')+'~'+($('#dArea')&&$('#dArea').value||'')+'|' +($('#rArea')&&$('#rArea').value||'')+'|' +($('#rWard')&&$('#rWard').value||'');
  if(sig===filterSig)return;filterSig=sig;
  for(const p of ['d','r']){const ar=$(`#${p}Area`),wd=$(`#${p}Ward`),wk=$(`#${p}Worker`);const a=ar.value,w=wd.value,k=wk.value;
  ar.innerHTML='<option value="">എല്ലാ ഏരിയയും (All areas)</option>'+uniq(places.map(x=>x.area).concat(entries.map(e=>e.area))).map(x=>`<option>${esc(x)}</option>`).join('');ar.value=a;
  wd.innerHTML='<option value="">എല്ലാ വാർഡും (All wards)</option>'+uniq(places.filter(x=>!ar.value||x.area===ar.value).map(x=>x.ward).concat(entries.filter(e=>!ar.value||e.area===ar.value).map(e=>e.ward))).map(x=>`<option>${esc(x)}</option>`).join('');wd.value=w;
  wk.innerHTML='<option value="">എല്ലാ തൊഴിലാളികളും (All workers)</option>'+users.filter(u=>['worker','supervisor','admin'].includes(u.role)).map(u=>`<option value="${u.uid}">${esc(u.name)}</option>`).join('');wk.value=k}
  {const s=$('#rPlace'),v=s.value,a=$('#rArea').value,w=$('#rWard').value;s.innerHTML='<option value="">എല്ലാ സ്ഥലവും (All places)</option>'+places.filter(p=>(!a||p.area===a)&&(!w||p.ward===w)).map(p=>`<option value="${p.id}">${placePickerLabel(p)}</option>`).join('');s.value=v}
  for(const id of ['#dType','#rType']){const s=$(id);if(s){s.innerHTML='';s.value=''}}
  $('#areaList').innerHTML=uniq(places.map(x=>x.area)).map(x=>`<option value="${esc(x)}">`).join('');$('#wardList').innerHTML=uniq(places.map(x=>x.ward)).map(x=>`<option value="${esc(x)}">`).join('')}
function filtered(p='d'){const ty=$(`#${p}Type`).value,a=$(`#${p}Area`).value,w=$(`#${p}Ward`).value,k=$(`#${p}Worker`).value,q=p==='d'?$('#dSearch').value.trim().toLowerCase():'';
  return entries.filter(e=>(!ty||placeTypeOf(e)===ty)&&(!a||e.area===a)&&(!w||e.ward===w)&&(!k||e.workerUid===k)&&(!q||[e.placeName,e.area,e.ward,e.workerName,e.notes,worksText(e),worksText(e,1),fmtDate(e.date)].join(' ').toLowerCase().includes(q)))}
function stats(list){const scored=list.filter(e=>e.score!=null);const avg=scored.length?Math.round(scored.reduce((s,e)=>s+e.score,0)/scored.length):null;
  const proof=list.length?Math.round(100*list.filter(e=>photoProof(e)).length/list.length):0;
  const waste={};list.forEach(e=>{if(e.waste!=null){const u=e.wasteUnit||'kg';waste[u]=(waste[u]||0)+e.waste}});
  return{avg,proof,scored:scored.length,awaiting:list.filter(e=>!e.remarkCount).length,days:new Set(list.map(e=>e.date)).size,places:new Set(list.map(e=>e.placeId||e.placeName)).size,workers:list.reduce((s,e)=>s+(workersOf(e)||0),0),waste,photos:list.reduce((s,e)=>s+(e.photoCount||0),0)}}
/* v86: a day's fixed-route coverage: route places visited today / all places on the routes used */
function routeCoverage(list){const tot=new Set(),vis=new Set();
  (list||[]).forEach(e=>{const g=e&&e.routeGrid;if(g&&g.show&&Array.isArray(g.routes))g.routes.forEach(R=>(R.p||[]).forEach(p=>tot.add(String(p.i))));
    (e&&Array.isArray(e.rpv)?e.rpv:[]).forEach(id=>vis.add(String(id)));
    (e&&Array.isArray(e.swItems)?e.swItems:[]).forEach(it=>{if(it&&it.d)(it.p||[]).forEach(id=>vis.add(String(id)))})});
  if(!tot.size)return null;let done=0;tot.forEach(id=>{if(vis.has(id))done++});return {done,total:tot.size}}
const entryIsRoute=e=>!!(e&&e.routeGrid&&e.routeGrid.show&&Array.isArray(e.routeGrid.routes)&&e.routeGrid.routes.length);
/* everyone who worked on an entry: main worker, ticked crew, other names, photo names, replacements / covers (people on leave are excluded) */
function reportNamesOf(e,photos){const out=[],seen=new Set(),cover=lvCoverNameSet(e),subs=lvSubNameSet(e),onLv=lvLeaveNameSet(e);
  const mainN=String((e&&e.workerName)||'').trim(),mainK=nameKey(mainN);const add=(n,tag)=>{const t=secStrip(String(n||'').trim()).trim();if(!t)return;let k=nameKey(t);if(mainK&&k!==mainK&&nameAliasOf(t,mainN))k=mainK;if(seen.has(k)||onLv.has(k))return;seen.add(k);out.push({n:t,tag:tag||(cover.has(k)?'കവർ ചെയ്തു':subs.has(k)?'പകരം':'')})};
  add(e&&e.workerName);crewOf(e||{}).forEach(n=>add(n));
  if(photos)workPhotosOf(photos).forEach(p=>wkOf(p).forEach(x=>(x.n||[]).forEach(n=>add(n))));
  lvNorm(e&&e.wkLeave).forEach(x=>{(x.nbr||[]).forEach(n=>add(n,'കവർ ചെയ്തു'));(x.subs||[]).forEach(n=>add(n,'പകരം'))});
  return out}
const reportLeaveOf=e=>lvNorm(e&&e.wkLeave).map(x=>({n:x.n,r:x.r}));
function ringHTML(v){const r=52,c=2*Math.PI*r,p=v==null?0:Math.max(0,Math.min(1,v/100));return `<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/>${p>0?`<circle cx="60" cy="60" r="${r}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(c*p).toFixed(1)} ${c.toFixed(1)}"/>`:''}</svg><div class="v">${v??'–'}</div></div>`}
function chartHTML(list){const end=new Date(($('#dTo').value||today())+'T12:00:00'),start=$('#dFrom').value;const days=[];for(let i=13;i>=0;i--){const d=new Date(end);d.setDate(d.getDate()-i);const s=ymd(d);if(!start||s>=start)days.push(s)}
  const cnt=Object.fromEntries(days.map(d=>[d,0]));list.forEach(e=>{if(e.date in cnt)cnt[e.date]++});const mx=Math.max(1,...Object.values(cnt));
  return `<div class="bars" role="img" aria-label="entries per day">`+days.map((d,i)=>`<div class="col" title="${fmtDate(d)}: ${cnt[d]}"><b>${cnt[d]||''}</b><i class="${cnt[d]?'':'z'}" style="height:${cnt[d]?Math.max(8,92*cnt[d]/mx):3}%"></i><span>${(days.length-1-i)%2===0?+d.slice(8):''}</span></div>`).join('')+'</div>'}
function renderDash(){fillFilters();const list=filtered('d');const st=stats(list);
  const byWard={};list.forEach(e=>{const k=(e.area?e.area+' · ':'')+(e.ward||e.placeName||'-');(byWard[k]=byWard[k]||[]).push(e)});
  const ward=Object.keys(byWard).length>1?`<div class="rp-sub">${ico('pin','sm')}വാർഡ് തിരിച്ച് <span class="en">(By ward)</span></div>`+Object.entries(byWard).map(([k,a])=>{const s=stats(a).avg;return `<div class="wardrow"><div>${esc(k)} <span class="en">(${a.length})</span></div><div class="bar"><i style="width:${s??0}%;background:${scoreColor(s)}"></i></div><b style="color:${scoreColor(s)}">${s??'–'}</b></div>`}).join(''):'';
  const kpi=(i,c,v,ml,en)=>`<div class="kpi"><div class="k">${hic(i,c)}<span>${ml}<br><span class="en">${en}</span></span></div><b>${v}</b></div>`;
  $('#dStats').innerHTML=`<div class="dash-hero"><div class="dash-kicker">ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം</div><div class="dash-jd">${jdWrapHTML(jdLineL([]))}</div></div><div class="kpis"><div class="scorecard">${ringHTML(st.avg)}<div class="lbl">ശുചിത്വ സ്കോർ<br><span class="en">Cleanliness score / 100</span></div></div>
    <div class="kgrid">${kpi('check2','','<span>'+list.length+'</span>','ജോലികൾ','Entries')}${kpi('badge','earth',st.awaiting,'അഭിപ്രായം ബാക്കി','Awaiting remark')}${kpi('camera','info',st.proof+'%','ഫോട്ടോ തെളിവ്','Before + after')}${kpi('users','warn',st.workers,'തൊഴിൽ','Worker-days')}</div></div>
    <div class="card"><div class="secttl">${hic('chart')}പ്രവർത്തനം <span class="en">(Activity – last 14 days)</span></div>${chartHTML(list)}</div>
    <div class="card dash-more">${fbDashHTML()}${sqDashHTML()}${typeDashHTML(list)}${ward}</div>`;
  if(!$('#dStats .dash-more').textContent.trim())$('#dStats .dash-more').remove();
  if(typeof renderWcDash==='function')renderWcDash();
  if(!list.length){$('#dList').innerHTML=emptyHTML('inbox','ഈ കാലയളവിൽ ജോലികൾ ഇല്ല','No entries for this period');return}
  let h='',last='';for(const e of list){if(e.date!==last){h+=`<div class="dayhead">${ico('cal','sm')} ${fmtDate(e.date)}</div>`;last=e.date}const r=RATE[e.lastRating];
    h+=`<div class="card entry" data-id="${e.id}">${e.thumb?`<img class="thumb" data-tid="${e.id}" alt="" width="84" height="84" decoding="async">`:'<div class="thumb">🧹</div>'}<div class="info"><div class="t">📍 ${esc(massTitleOf(e))} <span class="en">${esc(e.time||'')}</span></div><div>${kindBadge(e)}${entryTypeBadge(e)}</div><div class="s">👷 ${esc(ofWN(e))} · ${esc(massOnlyE(e)?(massWardOf(e)||''):(e.ward||''))}</div>${crewOf(e).length?`<div class="s crs">👥 ${esc(crewOf(e).join(', '))}</div>`:''}<div class="s">${esc(worksText(e))}</div><div>${e.photoCount?`<span class="badge">📷 ${e.photoCount}</span>`:''}${r?`<span class="badge ${r[2]}">${r[0]}</span>`:'<span class="badge">💬 അഭിപ്രായം ബാക്കി</span>'}${e.score!=null?`<span class="badge" style="background:${scoreColor(e.score)};color:#fff">${e.score}</span>`:''}${e._pending?'<span class="badge r-ok">⏫ സിങ്ക് ബാക്കി</span>':''}</div></div><button class="epdf" data-epdf="${e.id}" aria-label="PDF – അയയ്ക്കുക / സേവ് / പ്രിൻ്റ് (Share / Save / Print)" aria-haspopup="menu" title="PDF – അയയ്ക്കുക / സേവ് / പ്രിൻ്റ്">${ico('share')}<span>PDF</span></button></div>`}
  $('#dList').innerHTML=h;$$('#dList .entry').forEach(el=>el.onclick=()=>openDetail(el.dataset.id));$$('#dList [data-epdf]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();entryPdfMenu(b.dataset.epdf,b)});bindDashThumbs($('#dList'))}
function bindLazyImgs(root,eager,apply){if(!root)return;if(root._lazyIO){root._lazyIO.disconnect();root._lazyIO=null}
  const imgs=[...root.querySelectorAll('img[data-tid],img[data-ph]')];
  const show=img=>{try{apply(img)}catch(e){}}
  if(!('IntersectionObserver'in window)){imgs.forEach(show);return}
  const io=new IntersectionObserver(ents=>{for(const e of ents){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}},{root:null,rootMargin:'280px',threshold:0.01});
  root._lazyIO=io;imgs.forEach((img,i)=>{if(i<eager)show(img);else io.observe(img)})}
function bindDashThumbs(root){bindLazyImgs(root,8,img=>{const e=entries.find(x=>x.id===img.dataset.tid);if(e&&e.thumb){img.src=e.thumb;img.removeAttribute('data-tid')}})}
function photoDisplaySrc(p){return (p&&(p.thumb||p.url||p.data||p.src||p.inline))||''}
function photoFullSrc(p){return (p&&(p.url||p.data||p.inline||p.src))||''}
function bindDetailPhotos(root,photos,eager=2){const byId=Object.fromEntries((photos||[]).filter(p=>p&&p.id).map(p=>[p.id,p]));
  bindLazyImgs(root,eager,img=>{const p=byId[img.dataset.ph];const src=photoDisplaySrc(p);if(src)img.src=src})}
function resolveImgSrc(im){if(im.dataset.full)return im.dataset.full;const id=im.dataset.ph;if(id){const p=(detPhotos||[]).find(x=>x.id===id)||(curPhotos||[]).find(x=>x.id===id);if(p)return photoFullSrc(p)||im.src}return im.src}

/* ---------- places & users (admin) ---------- */
let editingPlace=null;
function placeSort(a,b){const oa=typeof a.order==='number'?a.order:1e9,ob=typeof b.order==='number'?b.order:1e9;return oa-ob||((a.area||'')+(a.ward||'')+(a.name||'')).localeCompare((b.area||'')+(b.ward||'')+(b.name||''))}
const isActivePlace=p=>p&&p.active!==false;
const activePlaces=()=>places.filter(isActivePlace);
const placeOffTag=p=>isActivePlace(p)?'':' (ഒഴിവാക്കി · removed)';
function placeRowHTML(p,i,n,on){const sub=[p.ward,p.area].filter(Boolean).map(esc).join(' · ');
  return `<div class="plrow${on?'':' off'}" data-row="${p.id}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${esc(p.name)}</b>${sub?` <span class="en">${sub}</span>`:''}</div>
  <div class="plbtns">${on?`<button class="btn out sm iconbtn" data-pup="${p.id}" aria-label="move up" ${i===0?'disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-pdn="${p.id}" aria-label="move down" ${i===n-1?'disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-pedit="${p.id}" aria-label="rename / edit">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-poff="${p.id}" aria-label="remove (deactivate)">${ico('pause')}</button>`
    :`<button class="btn sec sm" data-pon="${p.id}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>${can.admin()?`<button class="btn danger sm iconbtn" data-pdel="${p.id}" aria-label="delete permanently">${ico('trash')}</button>`:''}`}</div></div>`}
function orderFix(b,act){act.forEach((p,k)=>{if(p.order!==k)b.update(doc(db,'places',p.id),{order:k,updatedBy:me.uid,updatedAt:serverTimestamp()})})}
async function movePlace(id,dir){const act=activePlaces();const i=act.findIndex(p=>p.id===id),j=i+dir;if(i<0||j<0||j>=act.length)return;
  [act[i],act[j]]=[act[j],act[i]];const b=writeBatch(db);let n=0;act.forEach((p,k)=>{if(p.order!==k){b.update(doc(db,'places',p.id),{order:k,updatedBy:me.uid,updatedAt:serverTimestamp()});n++}});
  try{await b.commit()}catch(e){toast('⚠️ '+(e.code||e.message))}}
function isCityPlaceName(s){const n=String(s||'').replace(/\s+/g,' ').trim();if(!n)return true;
  const city=JDC.city||JD_CITY;
  const low=n.toLowerCase();
  return n===city||n==='തിരുവനന്തപുരം നഗരസഭ'||low==='thiruvananthapuram'||low==='thiruvananthapuram corporation'}
/* Visible title for a place in pickers. If Name was saved as the corporation and the
   road/place was typed in Area, use Area so the option itself is selectable on Android. */
function placeTitle(p){const name=(p&&p.name||'').trim(),area=(p&&p.area||'').trim(),ward=(p&&p.ward||'').trim();
  if(name&&!isCityPlaceName(name))return name;if(area)return area;return name||ward||'സ്ഥലം'}
function placePickerLabel(p){const title=placeTitle(p),ward=(p.ward||'').trim(),area=(p.area||'').trim(),name=(p.name||'').trim();
  const extra=[];if(ward&&ward!==title)extra.push(ward);
  if(title===name&&area&&area!==title&&area!==ward)extra.push(area);
  return esc(title)+(extra.length?` (${esc(extra.join(' · '))})`:'')+placeOffTag(p)}
/* Group by ward only — never put the place name on a non-selectable optgroup heading. */
function placeGroupKey(p){return ((p.ward||'').trim())||'മറ്റുള്ളവ (Other)'}
function placeOptionsHTML(selPl){const opt=p=>`<option value="${p.id}">${placePickerLabel(p)}</option>`;
  const map=new Map(),keys=[];
  for(const p of selPl){const k=placeGroupKey(p);if(!map.has(k)){map.set(k,[]);keys.push(k)}map.get(k).push(p)}
  if(keys.length<=1)return selPl.map(opt).join('');
  return keys.map(k=>`<optgroup label="${esc(k)}">${map.get(k).map(opt).join('')}</optgroup>`).join('')}
let pendingPlaceId='';
function renderPlaces(){const sel=$('#fPlace'),cur=pendingPlaceId||sel.value;
  const selPl=places.filter(p=>isActivePlace(p)||(editing&&editing.placeId===p.id)||p.id===pendingPlaceId);
  sel.innerHTML='<option value="">-- സ്ഥലം തിരഞ്ഞെടുക്കുക (Select place) --</option>'+placeOptionsHTML(selPl);
  sel.value=cur;if(sel.value!==cur)sel.value='';
  if(pendingPlaceId&&sel.value===pendingPlaceId)pendingPlaceId='';
  syncMassForm();if(cur==='__oneoff'){sel.value=cur;syncMassForm()}
  $('#fPlaceHint').textContent=activePlaces().length?'':(can.sup()?'⚙️ ക്രമീകരണത്തിൽ സ്ഥലങ്ങൾ ചേർക്കുക (Add places in Settings)':'സൂപ്പർവൈസർ സ്ഥലങ്ങൾ ചേർക്കണം (Supervisor must add places)');
  {const act=activePlaces(),off=places.filter(p=>!isActivePlace(p));
  $('#pList').innerHTML=act.map((p,k)=>placeRowHTML(p,k,act.length,true)).join('')||'<p class="hint">ഇതുവരെ ഇല്ല – മുകളിൽ ചേർക്കുക (none yet – add above)</p>';
  $('#pCount').textContent=act.length;$('#pOffCount').textContent=off.length;$('#pOffWrap').style.display=off.length?'block':'none';
  $('#pOffList').innerHTML=off.map(p=>placeRowHTML(p,0,0,false)).join('')}
  renderQRList();renderFeedback();
  $$('#pList [data-pedit]').forEach(b=>b.onclick=()=>{const p=places.find(x=>x.id===b.dataset.pedit);editingPlace=p;$('#pArea').value=p.area||'';$('#pWard').value=p.ward||'';$('#pName').value=p.name||'';
    $('#pAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save place)</span>';$('#pCancel').style.display='flex';$('#pEditName').textContent=p.name||'';$('#pEditHint').style.display='block';$('#pName').scrollIntoView({block:'center'})});
  $$('#pList [data-pup]').forEach(b=>b.onclick=()=>movePlace(b.dataset.pup,-1));$$('#pList [data-pdn]').forEach(b=>b.onclick=()=>movePlace(b.dataset.pdn,1));
  $$('#pList [data-poff]').forEach(b=>b.onclick=async()=>{const p=places.find(x=>x.id===b.dataset.poff);
    if(!await ask(`"${p.name}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപുതിയ എൻട്രികൾക്ക് കാണിക്കില്ല. പഴയ എൻട്രികളും റിപ്പോർട്ടുകളും അതേപടി നിലനിൽക്കും; പിന്നീട് തിരികെ ചേർക്കാം. (Hidden for new entries; old entries & reports stay; can be restored.)`))return;
    if(editingPlace?.id===p.id)resetPlaceForm();
    updateDoc(doc(db,'places',p.id),{active:false,removedAt:serverTimestamp(),updatedBy:me.uid,updatedAt:serverTimestamp()}).then(()=>toast('⏸ ഒഴിവാക്കി (Removed) – '+p.name)).catch(e=>toast('⚠️ '+e.code))});
  $$('#pOffList [data-pon]').forEach(b=>b.onclick=()=>{const p=places.find(x=>x.id===b.dataset.pon);
    const act=activePlaces(),bt=writeBatch(db);orderFix(bt,act);bt.update(doc(db,'places',p.id),{active:true,order:act.length,updatedBy:me.uid,updatedAt:serverTimestamp()});bt.commit().then(()=>toast('✅ തിരികെ ചേർത്തു (Restored) – '+p.name)).catch(e=>toast('⚠️ '+e.code))});
  $$('#pOffList [data-pdel]').forEach(b=>b.onclick=async()=>{const p=places.find(x=>x.id===b.dataset.pdel);
    if(!await ask(`"${p.name}" സ്ഥിരമായി ഡിലീറ്റ് ചെയ്യണോ? (Delete permanently?)\nപഴയ എൻട്രികൾ ഡിലീറ്റ് ആകില്ല, പക്ഷേ ഈ സ്ഥലം വീണ്ടും തിരികെ ചേർക്കാൻ കഴിയില്ല. (Old entries are kept, but this cannot be undone.)`))return;
    deleteDoc(doc(db,'places',p.id)).then(()=>toast('🗑️ ഡിലീറ്റ് ചെയ്തു (Deleted)')).catch(e=>toast('⚠️ '+e.code))});
  fillFilters()}
function resetPlaceForm(){editingPlace=null;$('#pName').value='';$('#pAdd').innerHTML=ico('plus')+'ചേർക്കുക <span class="en">(Add place)</span>';$('#pCancel').style.display='none';$('#pEditHint').style.display='none'}
$('#pCancel').onclick=resetPlaceForm;
$('#pAdd').onclick=async()=>{const area=$('#pArea').value.trim(),ward=$('#pWard').value.trim(),name=$('#pName').value.trim();if(!name)return toast('⚠️ സ്ഥലത്തിൻ്റെ പേര് നൽകുക (Enter place name)');
  const data={area,ward,name};
  const btn=$('#pAdd');btn.disabled=true;
  try{if(editingPlace){await updateDoc(doc(db,'places',editingPlace.id),{...data,updatedBy:me.uid,updatedAt:serverTimestamp()});toast('✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
    else{const act=activePlaces(),b=writeBatch(db);orderFix(b,act);const ref=doc(collection(db,'places'));b.set(ref,{...data,active:true,order:act.length,createdBy:me.uid,createdAt:serverTimestamp()});await b.commit();pendingPlaceId=ref.id;toast('✅ ചേർത്തു (Added)')}resetPlaceForm()}
  catch(e){toast('⚠️ '+(e.code||e.message))}
  finally{btn.disabled=false}};
/* mass work types manager (Settings) */
let editingDaily=null;
function saveDaily(next,msg){setDoc(doc(db,'meta','dailyWorks'),{types:next.map(t=>({id:t.id,icon:t.icon||'',ml:t.ml,en:t.en||'',active:t.active!==false})),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
function resetDailyForm(){editingDaily=null;['#dwIcon','#dwMl','#dwEn'].forEach(s=>$(s).value='');$('#dwAdd').innerHTML=ico('plus')+'ജോലി ചേർക്കുക <span class="en">(Add work type)</span>';$('#dwCancel').style.display='none';$('#dwEditHint').style.display='none'}
function renderDailyManager(){if(!$('#dwList')||!can.sup())return;const act=activeDaily(),off=dailyTypes.filter(t=>t.active===false);
  const row=(t,i,n,on)=>`<div class="plrow${on?'':' off'}" data-drow="${esc(t.id)}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}</b>${t.en?` <span class="en">${esc(t.en)}</span>`:''}</div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-dup="${esc(t.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-ddn="${esc(t.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-dedit="${esc(t.id)}" aria-label="rename">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-doff="${esc(t.id)}" aria-label="remove">${ico('pause')}</button>`:`<button class="btn sec sm" data-don="${esc(t.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#dwList').innerHTML=act.map((t,i)=>row(t,i,act.length,true)).join('')||'<p class="hint">ഇല്ല – മുകളിൽ ചേർക്കുക (none – add above)</p>';$('#dwOffList').innerHTML=off.map(t=>row(t,0,0,false)).join('');
  $('#dwCount').textContent=act.length;$('#dwOffCount').textContent=off.length;$('#dwOffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=activeDaily(),i=a.findIndex(t=>t.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=dailyTypes.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveDaily(next)};
  $$('#dwList [data-dup]').forEach(b=>b.onclick=()=>mv(b.dataset.dup,-1));$$('#dwList [data-ddn]').forEach(b=>b.onclick=()=>mv(b.dataset.ddn,1));
  $$('#dwList [data-dedit]').forEach(b=>b.onclick=()=>{const t=dailyById(b.dataset.dedit);editingDaily=t;$('#dwIcon').value=t.icon||'';$('#dwMl').value=t.ml;$('#dwEn').value=t.en||'';
    $('#dwAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#dwCancel').style.display='flex';$('#dwEditName').textContent=t.ml;$('#dwEditHint').style.display='block';$('#dwMl').scrollIntoView({block:'center'})});
  $$('#dwList [data-doff]').forEach(b=>b.onclick=async()=>{const t=dailyById(b.dataset.doff);if(!await ask(`"${t.ml}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപുതിയ എൻട്രികൾക്ക് കാണിക്കില്ല. പഴയ എൻട്രികളും റിപ്പോർട്ടുകളും അതേപടി നിലനിൽക്കും; പിന്നീട് തിരികെ ചേർക്കാം. (Hidden for new entries; old entries keep it; can be restored.)`))return;
    if(editingDaily?.id===t.id)resetDailyForm();saveDaily(dailyTypes.map(x=>x.id===t.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+t.ml)});
  $$('#dwOffList [data-don]').forEach(b=>b.onclick=()=>{const t=dailyById(b.dataset.don);saveDaily(dailyTypes.map(x=>x.id===t.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+t.ml)})}
$('#dwCancel').onclick=resetDailyForm;
$('#dwAdd').onclick=()=>{const ml=$('#dwMl').value.trim(),en=$('#dwEn').value.trim(),icon=$('#dwIcon').value.trim();if(!ml)return toast('⚠️ ജോലിയുടെ പേര് (മലയാളം) നൽകുക');
  if(ml==='മറ്റുള്ളവ'||ml.toLowerCase()==='other')return toast('⚠️ "മറ്റുള്ളവ" ഫോമിൽ തന്നെ ടിക്ക് ചെയ്ത് എഴുതാം (Use Other on the form)');
  if(dailyTypes.some(t=>t.ml===ml&&t.id!==editingDaily?.id))return toast('⚠️ ഈ ജോലി ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
  if(editingDaily){const id=editingDaily.id;saveDaily(dailyTypes.map(x=>x.id===id?{...x,ml,en,icon}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
  else saveDaily([...dailyTypes,{id:'dw_'+Date.now().toString(36),icon:icon||'🧹',ml,en,active:true}],'✅ ചേർത്തു (Added)');resetDailyForm()};
let editingNight=null;
function saveNight(next,msg){setDoc(doc(db,'meta','nightWorks'),{types:next.map(t=>({id:t.id,icon:t.icon||'',ml:t.ml,en:t.en||'',active:t.active!==false})),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
function resetNightForm(){editingNight=null;['#nwIcon','#nwMl','#nwEn'].forEach(s=>$(s).value='');$('#nwAdd').innerHTML=ico('plus')+'ജോലി ചേർക്കുക <span class="en">(Add work type)</span>';$('#nwCancel').style.display='none';$('#nwEditHint').style.display='none'}
function renderNightManager(){if(!$('#nwList')||!can.sup())return;const act=activeNight(),off=nightTypes.filter(t=>t.active===false);
  const row=(t,i,n,on)=>`<div class="plrow${on?'':' off'}" data-nrow="${esc(t.id)}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}</b>${t.en?` <span class="en">${esc(t.en)}</span>`:''}</div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-nup="${esc(t.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-ndn="${esc(t.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-nedit="${esc(t.id)}" aria-label="rename">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-noff="${esc(t.id)}" aria-label="remove">${ico('pause')}</button>`:`<button class="btn sec sm" data-non="${esc(t.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#nwList').innerHTML=act.map((t,i)=>row(t,i,act.length,true)).join('')||'<p class="hint">ഇല്ല – മുകളിൽ ചേർക്കുക (none – add above)</p>';$('#nwOffList').innerHTML=off.map(t=>row(t,0,0,false)).join('');
  $('#nwCount').textContent=act.length;$('#nwOffCount').textContent=off.length;$('#nwOffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=activeNight(),i=a.findIndex(t=>t.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=nightTypes.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveNight(next)};
  $$('#nwList [data-nup]').forEach(b=>b.onclick=()=>mv(b.dataset.nup,-1));$$('#nwList [data-ndn]').forEach(b=>b.onclick=()=>mv(b.dataset.ndn,1));
  $$('#nwList [data-nedit]').forEach(b=>b.onclick=()=>{const t=nightById(b.dataset.nedit);editingNight=t;$('#nwIcon').value=t.icon||'';$('#nwMl').value=t.ml;$('#nwEn').value=t.en||'';
    $('#nwAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#nwCancel').style.display='flex';$('#nwEditName').textContent=t.ml;$('#nwEditHint').style.display='block';$('#nwMl').scrollIntoView({block:'center'})});
  $$('#nwList [data-noff]').forEach(b=>b.onclick=async()=>{const t=nightById(b.dataset.noff);if(!await ask(`"${t.ml}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപുതിയ എൻട്രികൾക്ക് കാണിക്കില്ല. പഴയ എൻട്രികളും റിപ്പോർട്ടുകളും അതേപടി നിലനിൽക്കും; പിന്നീട് തിരികെ ചേർക്കാം. (Hidden for new entries; old entries keep it; can be restored.)`))return;
    if(editingNight?.id===t.id)resetNightForm();saveNight(nightTypes.map(x=>x.id===t.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+t.ml)});
  $$('#nwOffList [data-non]').forEach(b=>b.onclick=()=>{const t=nightById(b.dataset.non);saveNight(nightTypes.map(x=>x.id===t.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+t.ml)})}
$('#nwCancel').onclick=resetNightForm;
$('#nwAdd').onclick=()=>{const ml=$('#nwMl').value.trim(),en=$('#nwEn').value.trim(),icon=$('#nwIcon').value.trim();if(!ml)return toast('⚠️ ജോലിയുടെ പേര് (മലയാളം) നൽകുക');
  if(ml==='മറ്റുള്ളവ'||ml.toLowerCase()==='other')return toast('⚠️ "മറ്റുള്ളവ" ഫോമിൽ തന്നെ ടിക്ക് ചെയ്ത് എഴുതാം (Use Other on the form)');
  if(nightTypes.some(t=>t.ml===ml&&t.id!==editingNight?.id))return toast('⚠️ ഈ ജോലി ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
  if(editingNight){const id=editingNight.id;saveNight(nightTypes.map(x=>x.id===id?{...x,ml,en,icon}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
  else saveNight([...nightTypes,{id:'nw_'+Date.now().toString(36),icon:icon||'🌙',ml,en,active:true}],'✅ ചേർത്തു (Added)');resetNightForm()};
let editingMass=null;
function saveMass(next,msg){setDoc(doc(db,'meta','massWorks'),{types:next.map(t=>({id:t.id,icon:t.icon||'',ml:t.ml,en:t.en||'',active:t.active!==false})),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
function resetMassForm(){editingMass=null;['#mwIcon','#mwMl','#mwEn'].forEach(s=>$(s).value='');$('#mwAdd').innerHTML=ico('plus')+'ജോലി ചേർക്കുക <span class="en">(Add work type)</span>';$('#mwCancel').style.display='none';$('#mwEditHint').style.display='none'}
function renderMassManager(){if(!$('#mwList')||!can.sup())return;const act=activeMass(),off=massTypes.filter(t=>t.active===false);
  const row=(t,i,n,on)=>`<div class="plrow${on?'':' off'}" data-mrow="${esc(t.id)}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}</b>${t.en?` <span class="en">${esc(t.en)}</span>`:''}</div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-mup="${esc(t.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-mdn="${esc(t.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-medit="${esc(t.id)}" aria-label="rename">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-moff="${esc(t.id)}" aria-label="remove">${ico('pause')}</button>`:`<button class="btn sec sm" data-mon="${esc(t.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#mwList').innerHTML=act.map((t,i)=>row(t,i,act.length,true)).join('')||'<p class="hint">ഇല്ല – മുകളിൽ ചേർക്കുക (none – add above)</p>';$('#mwOffList').innerHTML=off.map(t=>row(t,0,0,false)).join('');
  $('#mwCount').textContent=act.length;$('#mwOffCount').textContent=off.length;$('#mwOffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=activeMass(),i=a.findIndex(t=>t.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=massTypes.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveMass(next)};
  $$('#mwList [data-mup]').forEach(b=>b.onclick=()=>mv(b.dataset.mup,-1));$$('#mwList [data-mdn]').forEach(b=>b.onclick=()=>mv(b.dataset.mdn,1));
  $$('#mwList [data-medit]').forEach(b=>b.onclick=()=>{const t=massById(b.dataset.medit);editingMass=t;$('#mwIcon').value=t.icon||'';$('#mwMl').value=t.ml;$('#mwEn').value=t.en||'';
    $('#mwAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#mwCancel').style.display='flex';$('#mwEditName').textContent=t.ml;$('#mwEditHint').style.display='block';$('#mwMl').scrollIntoView({block:'center'})});
  $$('#mwList [data-moff]').forEach(b=>b.onclick=async()=>{const t=massById(b.dataset.moff);if(!await ask(`"${t.ml}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപുതിയ എൻട്രികൾക്ക് കാണിക്കില്ല. പഴയ എൻട്രികളും റിപ്പോർട്ടുകളും അതേപടി നിലനിൽക്കും; പിന്നീട് തിരികെ ചേർക്കാം. (Hidden for new entries; old entries keep it; can be restored.)`))return;
    if(editingMass?.id===t.id)resetMassForm();saveMass(massTypes.map(x=>x.id===t.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+t.ml)});
  $$('#mwOffList [data-mon]').forEach(b=>b.onclick=()=>{const t=massById(b.dataset.mon);saveMass(massTypes.map(x=>x.id===t.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+t.ml)})}
$('#mwCancel').onclick=resetMassForm;
$('#mwAdd').onclick=()=>{const ml=$('#mwMl').value.trim(),en=$('#mwEn').value.trim(),icon=$('#mwIcon').value.trim();if(!ml)return toast('⚠️ ജോലിയുടെ പേര് (മലയാളം) നൽകുക');
  if(massTypes.some(t=>t.ml===ml&&t.id!==editingMass?.id))return toast('⚠️ ഈ ജോലി ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
  if(editingMass){const id=editingMass.id;saveMass(massTypes.map(x=>x.id===id?{...x,ml,en,icon}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
  else saveMass([...massTypes,{id:'mw_'+Date.now().toString(36),icon:icon||'🧹',ml,en,active:true}],'✅ ചേർത്തു (Added)');resetMassForm()};
/* workers' names manager (Settings) – admin/supervisor */
let editingCrew=null;
function saveCrew(next,msg){setDoc(doc(db,'meta','crew'),{names:next.map(c=>({id:c.id,name:c.name,active:c.active!==false})),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
function resetCrewForm(){editingCrew=null;$('#crName').value='';$('#crAdd').innerHTML=ico('plus')+'പേര് ചേർക്കുക <span class="en">(Add name)</span>';$('#crCancel').style.display='none';$('#crEditHint').style.display='none'}
function renderCrewManager(){if(!$('#crList')||!can.sup())return;const act=activeCrew(),off=crewNames.filter(c=>c.active===false);
  const row=(c,i,n,on)=>`<div class="plrow${on?'':' off'}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${esc(c.name)}</b></div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-cup="${esc(c.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-cdn="${esc(c.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-cedit="${esc(c.id)}" aria-label="rename">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-coff="${esc(c.id)}" aria-label="remove">${ico('pause')}</button>`:`<button class="btn sec sm" data-con="${esc(c.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#crList').innerHTML=act.map((c,i)=>row(c,i,act.length,true)).join('')||'<p class="hint">ഇല്ല – മുകളിൽ ചേർക്കുക (none – add above)</p>';$('#crOffList').innerHTML=off.map(c=>row(c,0,0,false)).join('');
  $('#crCount').textContent=act.length;$('#crOffCount').textContent=off.length;$('#crOffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=activeCrew(),i=a.findIndex(c=>c.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=crewNames.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveCrew(next)};
  $$('#crList [data-cup]').forEach(b=>b.onclick=()=>mv(b.dataset.cup,-1));$$('#crList [data-cdn]').forEach(b=>b.onclick=()=>mv(b.dataset.cdn,1));
  $$('#crList [data-cedit]').forEach(b=>b.onclick=()=>{const c=crewById(b.dataset.cedit);editingCrew=c;$('#crName').value=c.name;
    $('#crAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#crCancel').style.display='flex';$('#crEditName').textContent=c.name;$('#crEditHint').style.display='block';$('#crName').scrollIntoView({block:'center'})});
  $$('#crList [data-coff]').forEach(b=>b.onclick=async()=>{const c=crewById(b.dataset.coff);if(!await ask(`"${c.name}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപുതിയ എൻട്രികൾക്ക് കാണിക്കില്ല. പഴയ എൻട്രികളിലും റിപ്പോർട്ടുകളിലും പേര് നിലനിൽക്കും; പിന്നീട് തിരികെ ചേർക്കാം. (Hidden for new entries; old entries keep the name; can be restored.)`))return;
    if(editingCrew?.id===c.id)resetCrewForm();saveCrew(crewNames.map(x=>x.id===c.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+c.name)});
  $$('#crOffList [data-con]').forEach(b=>b.onclick=()=>{const c=crewById(b.dataset.con);saveCrew(crewNames.map(x=>x.id===c.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+c.name)})}
$('#crCancel').onclick=resetCrewForm;
$('#crAdd').onclick=()=>{const name=$('#crName').value.trim().replace(/\s+/g,' ').slice(0,80);if(!name)return toast('⚠️ തൊഴിലാളിയുടെ പേര് നൽകുക (Type a name)');
  if(crewNames.some(c=>c.name.toLowerCase()===name.toLowerCase()&&c.id!==editingCrew?.id))return toast('⚠️ ഈ പേര് ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
  if(crewNames.length>=300&&!editingCrew)return toast('⚠️ പരമാവധി 300 പേര് (Max 300 names)');
  if(editingCrew){const id=editingCrew.id;saveCrew(crewNames.map(x=>x.id===id?{...x,name}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
  else saveCrew([...crewNames,{id:'w_'+Date.now().toString(36),name,active:true}],'✅ ചേർത്തു (Added) – '+name);resetCrewForm()};
$('#crName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#crAdd').click()}});
/* ---------- officers' evaluation ("ഓഫീസർമാരുടെ പ്രവർത്തനങ്ങളുടെ വിലയിരുത്തൽ") – one review per date (reviews/{YYYY-MM-DD}); officer list in meta/officers ---------- */
const RV_OFFICE='പബ്ലിക് ഹെൽത്ത് ഇൻസ്പെക്ടർ ഓഫീസ്';
function rvCircleText(circle,list){if(list&&list.length)return uniqCircles(list).join(', ');if(Array.isArray(circle))return (circle.map(circleName).filter((n,i,a)=>a.indexOf(n)===i).join(', ')||JDC.circle);return circleName(circle)}
function rvHeading(circle,list){return [JDC.city,RV_OFFICE,rvCircleText(circle,list)].filter(Boolean).join(', ')}
const RV_H1=()=>rvHeading();
const RV_H2='പൊതുജനങ്ങൾക്ക് വേണ്ടി, ഇന്ന് നടത്തിയ ശുചീകരണ പ്രവർത്തന സേവനങ്ങളിൽ, മേൽനോട്ടം വഹിച്ച ഈ സർക്കിളിലെ ഓഫീസർമാരുടെ പ്രവർത്തനങ്ങളുടെ വിലയിരുത്തൽ';
const RV_C=['ശുചീകരണ പ്രവർത്തനങ്ങളുടെ പ്രാധാന്യം (priority) അനുസരിച്ച് ആദ്യം ചെയ്ത് തീർക്കേണ്ട ജോലികളുടെ ആസൂത്രണം',
  'ചെയ്യാൻ പോകുന്ന ശുചീകരണ പ്രവർത്തനങ്ങളുടെ പ്രാധാന്യം, ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങൾ തുടങ്ങിയ കാര്യങ്ങളെക്കുറിച്ച് സാനിട്ടേഷൻ വർക്കർമാരോട് പറഞ്ഞു മനസ്സിലാക്കി കൊടുക്കൽ',
  'ബന്ധപ്പെട്ട സ്ഥലത്ത് ശുചീകരണം നടത്താൻ ആവശ്യമായ സാനിട്ടേഷൻ വർക്കർമാരുടെ എണ്ണത്തിൽ ഉള്ള ക്രമീകരണം',
  'ശുചീകരണം നടത്തേണ്ട സ്ഥലങ്ങളിലെ സാനിട്ടേഷൻ വർക്കർമാർക്ക് ശുചീകരണ പ്രവർത്തനങ്ങൾ നടത്തുവാൻ ആവശ്യമായ ടൂൾസ്, ചാക്കുകൾ, ഗ്ലൗസ്, മാസ്ക് തുടങ്ങിയവ ഉറപ്പാക്കൽ',
  'ശുചീകരണ പ്രവർത്തനങ്ങളുടെ മേൽനോട്ടം, ഏകോപനം, തുല്യ നീതി'];
const RV_G='വളരെ മികച്ചത്',RV_P='തൃപ്തികരമല്ല',RV_MIN=5;
let offNames=[];const offById=id=>offNames.find(o=>o.id===id);const activeOff=()=>offNames.filter(o=>o.active!==false);
const dmy=d=>(d||'').split('-').reverse().join('/');
async function getReview(d){if(!d)return null;try{const s=await getDoc(doc(db,'reviews',d));return s.exists()?s.data({serverTimestamps:'estimate'}):null}catch(e){console.warn('review',e.code);return null}}
async function getMonthReviews(m){try{const s=await getDocs(query(collection(db,'reviews'),where('date','>=',m+'-01'),where('date','<=',m+'-31')));return s.docs.map(d=>d.data({serverTimestamps:'estimate'})).sort((a,b)=>a.date.localeCompare(b.date))}catch(e){console.warn('reviews',e.code);return []}}
const rvOfficers=r=>(r?.officers||[]).filter(o=>o&&(o.name||'').trim());
const rvCrit=r=>RV_C.map((_,i)=>{const c=(r?.crit||[])[i]||{};return {v:c.v==='good'||c.v==='poor'?c.v:'',why:String(c.why||'')}});
const rvBox=on=>`<span class="rv-bx${on?' on':''}">${on?'✓':''}</span>`;
const rvHead=(sub,circle,list)=>`<div class="rv-h"><b>${esc(rvHeading(circle,list))}</b><div class="rv-h2">${RV_H2}</div><div class="rv-dt">${sub}</div></div>`;
/* PDF / print block for one day (blank boxes + lines when not filled, for pen filling) */
function reviewPdfHTML(r,d,circle,list){const of=rvOfficers(r);const n=Math.max(RV_MIN,of.length);const cr=rvCrit(r);
  const orows=Array.from({length:n},(_,i)=>{const o=of[i];return `<tr><td class="rvn">${i+1}</td><td>${o?esc(o.name):''}</td><td>${o?esc(o.desig||''):''}</td></tr>`}).join('');
  const crows=cr.map((c,i)=>`<tr><td class="rvn">${i+1}</td><td class="rvq">${RV_C[i]}</td><td class="rvx">${rvBox(c.v==='good')}</td><td class="rvx">${rvBox(c.v==='poor')}</td><td class="rvw">${esc(c.why)}</td></tr>`).join('');
  return `${rvHead(`തീയതി <i>Date</i>: <b>${d?dmy(d):'____ / ____ / ________'}</b>`,circle,list)}
  <div class="rp-sub rv-sub">മേൽനോട്ടം വഹിച്ച ഓഫീസർമാർ <span class="en">(Supervising officers)</span></div>
  <table class="rp-tbl rv-of"><tr><th class="rvn">ക്രമ നം.</th><th>പേര് <i>Name</i></th><th>തസ്തിക <i>Designation</i></th></tr>${orows}</table>
  <div class="rp-sub rv-sub">വിലയിരുത്തൽ <span class="en">(Evaluation – tick one per item)</span></div>
  <table class="rp-tbl rv-ct"><tr><th class="rvn">നം.</th><th>വിഷയം <i>Item</i></th><th class="rvx">${RV_G}</th><th class="rvx">${RV_P}</th><th class="rvw">കാരണം <i>Reason</i></th></tr>${crows}</table>
  <div class="rv-by">${r&&r.byName?`വിലയിരുത്തിയത് <i>Evaluated by</i>: <b>${esc(r.byName)}</b>${r.updatedAt?.toDate?' · '+fmtGen(r.updatedAt.toDate()):''}`:'വിലയിരുത്തിയത് <i>Evaluated by</i>: <span class="sg-line"></span>'}</div>
  ${pdfMottoHTML(circle,list)}`}
/* monthly: the month's daily reviews summarised; blank form when none */
function reviewMonthHTML(list,m,circles){if(!list.length)return reviewPdfHTML(null,'',circles).replace('തീയതി <i>Date</i>: <b>____ / ____ / ________</b>',`മാസം <i>Month</i>: <b>${esc(fmtMonth(m))}</b> · തീയതി <i>Date</i>: ____ / ____ / ________`);
  const om=new Map();list.forEach(r=>rvOfficers(r).forEach(o=>{const k=o.name.trim().toLowerCase();const x=om.get(k)||{name:o.name.trim(),desig:o.desig||'',days:0};x.days++;if(!x.desig&&o.desig)x.desig=o.desig;om.set(k,x)}));
  const ofs=[...om.values()];const n=Math.max(RV_MIN,ofs.length);
  const orows=Array.from({length:n},(_,i)=>{const o=ofs[i];return `<tr><td class="rvn">${i+1}</td><td>${o?esc(o.name):''}</td><td>${o?esc(o.desig):''}</td><td class="rvx">${o?o.days:''}</td></tr>`}).join('');
  const crows=RV_C.map((q,i)=>{let g=0,p=0;const why=[];list.forEach(r=>{const c=rvCrit(r)[i];if(c.v==='good')g++;if(c.v==='poor')p++;if(c.why.trim())why.push(`${dmy(r.date).slice(0,5)}: ${esc(c.why.trim())}`)});
    return `<tr><td class="rvn">${i+1}</td><td class="rvq">${q}</td><td class="rvx"><b>${g}</b></td><td class="rvx"><b>${p}</b></td><td class="rvw">${why.join('<br>')}</td></tr>`}).join('');
  return `${rvHead(`മാസം <i>Month</i>: <b>${esc(fmtMonth(m))}</b> · വിലയിരുത്തിയ ദിവസങ്ങൾ <i>Days evaluated</i>: <b>${list.length}</b>`,circles)}
  <div class="rp-sub rv-sub">മേൽനോട്ടം വഹിച്ച ഓഫീസർമാർ <span class="en">(Supervising officers)</span></div>
  <table class="rp-tbl rv-of"><tr><th class="rvn">ക്രമ നം.</th><th>പേര് <i>Name</i></th><th>തസ്തിക <i>Designation</i></th><th class="rvx">ദിവസങ്ങൾ <i>Days</i></th></tr>${orows}</table>
  <div class="rp-sub rv-sub">വിലയിരുത്തൽ – ദിവസങ്ങളുടെ എണ്ണം <span class="en">(Evaluation – number of days)</span></div>
  <table class="rp-tbl rv-ct"><tr><th class="rvn">നം.</th><th>വിഷയം <i>Item</i></th><th class="rvx">${RV_G}</th><th class="rvx">${RV_P}</th><th class="rvw">കാരണം <i>Reason</i></th></tr>${crows}</table>
  <div class="rv-by">ദിവസങ്ങൾ <i>Dates</i>: ${list.map(r=>dmy(r.date).slice(0,5)).join(', ')}</div>
  ${pdfMottoHTML(circles)}`}
/* Reports tab card: read view for everyone, editor for admin/supervisor */
let rvCur=null,rvEditing=false,rvTok=0;
async function renderReviewCard(){const box=$('#rvBody');if(!box)return;const tok=++rvTok;paintRvMotto('#rvMotto');
  if(rMode==='range'){const rf=$('#rFrom')?.value||rtWeekStart(today()),rt=$('#rTo')?.value||today();$('#rvTitleSub').textContent=lvaDmy(rf)+' – '+lvaDmy(rt);box.innerHTML='<p class="hint" style="margin-top:0">📄 ആഴ്ച / തീയതി റിപ്പോർട്ട് (Date-range report)</p>';$('#rvEdit').style.display='none';return}
  if(rMode!=='day'){const m=$('#rMonth').value||today().slice(0,7);$('#rvTitleSub').textContent=fmtMonth(m);box.innerHTML='<p class="hint">…</p>';const L=await getMonthReviews(m);if(tok!==rvTok)return;
    box.innerHTML=`<p class="hint" style="margin-top:0">📄 മാസ PDF-ൽ ഈ മാസത്തെ വിലയിരുത്തലുകളുടെ സംഗ്രഹം ഉണ്ടാകും <span class="en">(The monthly PDF includes a summary of this month's evaluations)</span></p>`+(L.length?`<div class="rv-sum">${RV_C.map((q,i)=>{let g=0,p=0;L.forEach(r=>{const c=rvCrit(r)[i];if(c.v==='good')g++;if(c.v==='poor')p++});return `<div class="rv-sr"><span class="rvq"><b>${i+1}.</b> ${q}</span><span class="rv-cnt"><span class="g">✓ ${RV_G}: ${g}</span><span class="p">✗ ${RV_P}: ${p}</span></span></div>`}).join('')}</div><p class="hint">🗓️ ${L.length} ദിവസം <span class="en">(days)</span>: ${L.map(r=>dmy(r.date).slice(0,5)).join(', ')}</p>`:'<p class="hint">ഈ മാസം വിലയിരുത്തൽ ഇല്ല – PDF-ൽ ശൂന്യ ഫോം (blank form for pen filling)</p>');$('#rvEdit').style.display='none';return}
  const d=$('#rDate').value||today();$('#rvTitleSub').textContent=fmtDate(d);if(rvEditing)return;box.innerHTML='<p class="hint">…</p>';
  const r=await getReview(d);if(tok!==rvTok)return;rvCur={d,r};
  $('#rvEdit').style.display=can.sup()?'flex':'none';$('#rvEdit').innerHTML=ico('edit')+(r?'മാറ്റം വരുത്തുക <span class="en">(Edit)</span>':'പൂരിപ്പിക്കുക <span class="en">(Fill in)</span>');
  if(!r){box.innerHTML=`<p class="hint" style="margin:0">⏳ ഈ ദിവസം വിലയിരുത്തൽ പൂരിപ്പിച്ചിട്ടില്ല. <span class="en">(Not filled for this day – PDFs show a blank form for pen filling.)</span></p>`;return}
  box.innerHTML=rvReadHTML(r)}
function rvRowHTML(o,i){return `<div class="rvo"><span class="no">${i+1}</span><div class="rvo-f"><input type="text" class="rvn" maxlength="80" list="offDl" placeholder="പേര് (Name)" value="${esc(o?.name||'')}"><input type="text" class="rvd" maxlength="80" list="offDesDl" placeholder="തസ്തിക (Designation)" value="${esc(o?.desig||'')}"></div></div>`}
/* shared review editor pieces (Reports card + entry form) */
function rvReadHTML(r){const of=rvOfficers(r),cr=rvCrit(r);
  return `<div class="rv-ofl">${of.map((o,i)=>`<div class="rv-or"><span class="no">${i+1}</span><span><b>${esc(o.name)}</b>${o.desig?` <span class="en">· ${esc(o.desig)}</span>`:''}</span></div>`).join('')||'<p class="hint">ഓഫീസർമാരുടെ പേര് ഇല്ല (no officers)</p>'}</div>
    ${cr.map((c,i)=>`<div class="rv-sr"><span class="rvq"><b>${i+1}.</b> ${RV_C[i]}</span><span class="rv-cnt">${c.v==='good'?`<span class="g">✓ ${RV_G}</span>`:c.v==='poor'?`<span class="p">✗ ${RV_P}</span>`:'<span class="n">— ടിക്ക് ഇല്ല (not ticked)</span>'}</span>${c.why?`<span class="rv-why">കാരണം <span class="en">(Reason)</span>: ${esc(c.why)}</span>`:''}</div>`).join('')}
    <p class="hint" style="margin:8px 0 0">✍️ ${esc(r.byName||'')}${r.updatedAt?.toDate?' · '+fmtGen(r.updatedAt.toDate()):''}</p>`}
function rvEditorHTML(d,r,pfx){const base=r?rvOfficers(r):activeOff().map(o=>({id:o.id,name:o.name,desig:o.desig||''}));const rows=base.concat(Array(Math.max(0,RV_MIN-base.length)).fill(null));const cr=rvCrit(r);
  $('#offDl').innerHTML=activeOff().map(o=>`<option value="${esc(o.name)}">`).join('');fillDesDl();
  return `<p class="hint" style="margin-top:0">🗓️ <b>${fmtDate(d)}</b> – ഓഫീസർമാരുടെ പേരും തസ്തികയും <span class="en">(officers' names & designations)</span></p>
    <div id="${pfx}Rows" class="rvRows">${rows.map(rvRowHTML).join('')}</div>
    <button class="btn out sm rvAddRow" id="${pfx}AddRow" type="button">${ico('plus','sm')}വരി ചേർക്കുക <span class="en">(Add row)</span></button>
    <div class="rv-crit">${cr.map((c,i)=>`<div class="rvc" data-i="${i}"><div class="rvq"><b>${i+1}.</b> ${RV_C[i]}</div><div class="rvt"><label class="mwc rvg${c.v==='good'?' on':''}"><input type="checkbox" data-v="good"${c.v==='good'?' checked':''}><span class="mwbx"></span><span>${RV_G}</span></label><label class="mwc rvp${c.v==='poor'?' on':''}"><input type="checkbox" data-v="poor"${c.v==='poor'?' checked':''}><span class="mwbx"></span><span>${RV_P}</span></label></div><textarea class="rvw" rows="2" maxlength="300" placeholder="കാരണം (Reason)">${esc(c.why)}</textarea></div>`).join('')}</div>`}
function bindRvEditor(root){const rowsEl=root.querySelector('.rvRows');
  root.querySelector('.rvAddRow').onclick=()=>{const n=rowsEl.querySelectorAll('.rvo').length;if(n>=40)return toast('⚠️ പരമാവധി 40 (Max 40)');rowsEl.insertAdjacentHTML('beforeend',rvRowHTML(null,n));[...rowsEl.querySelectorAll('.rvn')].at(-1).focus();root.dispatchEvent(new Event('input',{bubbles:true}))};
  rowsEl.addEventListener('change',e=>{if(!e.target.classList.contains('rvn'))return;const o=activeOff().find(x=>x.name.toLowerCase()===e.target.value.trim().toLowerCase());const dz=e.target.closest('.rvo').querySelector('.rvd');if(o&&o.desig&&!dz.value.trim())dz.value=o.desig});
  root.querySelectorAll('.rvc').forEach(c=>c.addEventListener('change',e=>{const t=e.target;if(t.type!=='checkbox')return;if(t.checked)c.querySelectorAll('input[type=checkbox]').forEach(x=>{if(x!==t)x.checked=false});c.querySelectorAll('.mwc').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked))}))}
function collectRv(root){const officers=[...root.querySelectorAll('.rvRows .rvo')].map(x=>({name:x.querySelector('.rvn').value.trim().replace(/\s+/g,' ').slice(0,80),desig:x.querySelector('.rvd').value.trim().replace(/\s+/g,' ').slice(0,80)})).filter(o=>o.name).map(o=>{const m=offNames.find(x=>x.name.toLowerCase()===o.name.toLowerCase());return m?{id:m.id,...o}:o});
  const crit=[...root.querySelectorAll('.rvc')].map(c=>({v:c.querySelector('input[data-v=good]').checked?'good':c.querySelector('input[data-v=poor]').checked?'poor':'',why:c.querySelector('.rvw').value.trim().slice(0,300)}));
  return {officers,crit,empty:!officers.length&&!crit.some(c=>c.v||c.why)}}
const saveRv=(d,v)=>setDoc(doc(db,'reviews',d),{date:d,officers:v.officers,crit:v.crit,by:me.uid,byName:meDoc.name||me.email||'',updatedAt:serverTimestamp()});
function openReviewEditor(){if(!can.sup()||!rvCur)return;rvEditing=true;const {d,r}=rvCur;
  $('#rvEdit').style.display='none';
  $('#rvBody').innerHTML=rvEditorHTML(d,r,'rv')+`<div class="row" style="margin-top:12px"><button class="btn out" id="rvCancel" type="button">${ico('x')}റദ്ദാക്കുക</button><button class="btn block" id="rvSave" type="button">${ico('save')}സേവ് ചെയ്യുക <span class="en">(Save)</span></button></div>
    ${r?`<button class="btn out sm" id="rvClear" type="button" style="margin-top:10px">${ico('trash','sm')}ഈ ദിവസത്തെ വിലയിരുത്തൽ മായ്ക്കുക <span class="en">(Clear)</span></button>`:''}`;
  bindRvEditor($('#rvBody'));
  $('#rvCancel').onclick=()=>{rvEditing=false;renderReviewCard()};
  $('#rvSave').onclick=async()=>{const v=collectRv($('#rvBody'));if(v.empty)return toast('⚠️ ഒന്നും പൂരിപ്പിച്ചിട്ടില്ല (Nothing filled)');
    const b=$('#rvSave');b.disabled=true;try{await saveRv(d,v);toast('✅ വിലയിരുത്തൽ സേവ് ചെയ്തു (Evaluation saved)');rvEditing=false;resetPdfBtn();renderReviewCard()}catch(e){toast('⚠️ '+(e.code||e.message))}finally{b.disabled=false}};
  if($('#rvClear'))$('#rvClear').onclick=async()=>{if(!await ask(`${fmtDate(d)} – വിലയിരുത്തൽ മായ്ക്കണോ? (Clear this day's evaluation?)`,{danger:true,yes:'മായ്ക്കുക (Clear)'}))return;try{await deleteDoc(doc(db,'reviews',d));toast('🗑️ മായ്ച്ചു (Cleared)');rvEditing=false;resetPdfBtn();renderReviewCard()}catch(e){toast('⚠️ '+(e.code||e.message))}};
  $('#rvCard').scrollIntoView({block:'start'})}
/* entry form section: same reviews/{entry date} record; loaded when opened / date changes; saved with the entry only if touched */
let fRv={d:null,r:null,touched:false,tok:0,loaded:false};
async function loadFormReview(){const box=$('#fRvBody');if(!box)return;paintRvMotto('#fRvMotto',{circle:($('#fCircle')&&$('#fCircle').value)||JDC.circle});const d=$('#fDate').value||today();const tok=++fRv.tok;fRv={...fRv,d,touched:false,loaded:false};
  $('#fRvDate').textContent=fmtDate(d);if(!$('#fRvWrap').open){$('#fRvState').textContent='';box.innerHTML='';return}
  box.innerHTML='<p class="hint">…</p>';const r=await getReview(d);if(tok!==fRv.tok)return;fRv.r=r;fRv.loaded=true;
  $('#fRvState').textContent=r?'✓ പൂരിപ്പിച്ചു (filled)':'';
  if(can.sup()){box.innerHTML=rvEditorHTML(d,r,'fRv')+`<p class="hint" style="margin:10px 0 0">💾 ജോലി സേവ് ചെയ്യുമ്പോൾ ഈ വിലയിരുത്തലും സേവ് ആകും (${fmtDate(d)} – റിപ്പോർട്ടിലെ അതേ വിലയിരുത്തൽ). <span class="en">(Saved together with the entry; same record as the Reports card.)</span></p>`;bindRvEditor(box)}
  else box.innerHTML=r?rvReadHTML(r):`<p class="hint" style="margin:0">⏳ ഈ ദിവസം വിലയിരുത്തൽ പൂരിപ്പിച്ചിട്ടില്ല. അഡ്മിൻ / സൂപ്പർവൈസർ പൂരിപ്പിക്കും. <span class="en">(Not filled yet – admin / supervisor fills it.)</span></p>`}
$('#fRvWrap').addEventListener('toggle',()=>{if($('#fRvWrap').open&&(!fRv.loaded||fRv.d!==($('#fDate').value||today())))loadFormReview()});
$('#fRvBody').addEventListener('input',()=>{if(fRv.loaded)fRv.touched=true});$('#fRvBody').addEventListener('change',()=>{if(fRv.loaded)fRv.touched=true});
if($('#fSaShow'))$('#fSaShow').addEventListener('change',renderFormSa);if($('#fSaList')){const sl=$('#fSaList');sl.addEventListener('click',saListClick);sl.addEventListener('change',saListChange);sl.addEventListener('input',saListInput)}document.addEventListener('change',ev=>{const t=ev.target;if(t&&['fDaily','fSpecial','fMass','fNight','fAft','fWst','fOth','fDate'].includes(t.id)&&typeof renderFormSa==='function')renderFormSa()});
$('#fDate').addEventListener('change',async()=>{renderFormSa();const nd=$('#fDate').value||today();if(nd===fRv.d)return;
  if(fRv.touched&&can.sup()&&!await ask(`വിലയിരുത്തലിലെ മാറ്റങ്ങൾ സേവ് ചെയ്തിട്ടില്ല. ${fmtDate(nd)} ലെ വിലയിരുത്തൽ തുറക്കണോ? (Unsaved evaluation changes will be dropped – load ${dmy(nd)}?)`)){$('#fDate').value=fRv.d;return}
  loadFormReview()});
function resetFormReview(){fRv={d:null,r:null,touched:false,tok:fRv.tok+1,loaded:false};const w=$('#fRvWrap');if(w){w.open=false;$('#fRvBody').innerHTML='';$('#fRvState').textContent='';$('#fRvDate').textContent=fmtDate($('#fDate').value||today())}}
if($('#fCircle'))$('#fCircle').addEventListener('change',()=>paintRvMotto('#fRvMotto',{circle:$('#fCircle').value||JDC.circle}));
$('#rvEdit').onclick=openReviewEditor;
$('#rvJump').onclick=()=>$('#rvCard').scrollIntoView({block:'start',behavior:'smooth'});
/* officers' names manager (Settings) – admin/supervisor; soft remove keeps old reviews (they store a snapshot) */
let editingOff=null;
function fillDesDl(){const dl=$('#offDesDl');if(dl)dl.innerHTML=[...new Set(offNames.map(o=>o.desig).filter(Boolean).concat(['ഹെൽത്ത് സൂപ്പർവൈസർ','പബ്ലിക് ഹെൽത്ത് ഇൻസ്പെക്ടർ','ഹെൽത്ത് ഇൻസ്പെക്ടർ','ജൂനിയർ പബ്ലിക് ഹെൽത്ത് ഇൻസ്പെക്ടർ']))].map(x=>`<option value="${esc(x)}">`).join('')}
function saveOff(next,msg){setDoc(doc(db,'meta','officers'),{list:next.map(o=>({id:o.id,name:o.name,desig:o.desig||'',active:o.active!==false})),updatedBy:me.uid,updatedAt:serverTimestamp()}).catch(e=>toast('⚠️ '+(e.code||e.message)));if(msg)toast(msg)}
function resetOffForm(){editingOff=null;$('#ofName').value='';$('#ofDesig').value='';$('#ofAdd').innerHTML=ico('plus')+'ചേർക്കുക <span class="en">(Add)</span>';$('#ofCancel').style.display='none';$('#ofEditHint').style.display='none'}
function renderOffManager(){fillDesDl();if(!$('#ofList')||!can.sup())return;const act=activeOff(),off=offNames.filter(o=>o.active===false);
  const row=(c,i,n,on)=>`<div class="plrow${on?'':' off'}">${on?`<span class="plno">${i+1}</span>`:''}<div class="plnm"><b>${esc(c.name)}</b>${c.desig?`<small>${esc(c.desig)}</small>`:''}</div><div class="plbtns">${on?`<button class="btn out sm iconbtn" data-oup="${esc(c.id)}" aria-label="move up"${i===0?' disabled':''}>${ico('up')}</button><button class="btn out sm iconbtn" data-odn="${esc(c.id)}" aria-label="move down"${i===n-1?' disabled':''}>${ico('down')}</button><button class="btn sec sm iconbtn" data-oedit="${esc(c.id)}" aria-label="edit">${ico('edit')}</button><button class="btn out sm iconbtn warnb" data-ooff="${esc(c.id)}" aria-label="remove">${ico('pause')}</button>`:`<button class="btn sec sm" data-oon="${esc(c.id)}">${ico('undo','sm')}തിരികെ <span class="en">(Restore)</span></button>`}</div></div>`;
  $('#ofList').innerHTML=act.map((c,i)=>row(c,i,act.length,true)).join('')||'<p class="hint">ഇല്ല – മുകളിൽ ചേർക്കുക (none – add above)</p>';$('#ofOffList').innerHTML=off.map(c=>row(c,0,0,false)).join('');
  $('#ofCount').textContent=act.length;$('#ofOffCount').textContent=off.length;$('#ofOffWrap').style.display=off.length?'block':'none';
  const mv=(id,d)=>{const a=activeOff(),i=a.findIndex(c=>c.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const next=offNames.slice(),x=next.indexOf(a[i]),y=next.indexOf(a[j]);[next[x],next[y]]=[next[y],next[x]];saveOff(next)};
  $$('#ofList [data-oup]').forEach(b=>b.onclick=()=>mv(b.dataset.oup,-1));$$('#ofList [data-odn]').forEach(b=>b.onclick=()=>mv(b.dataset.odn,1));
  $$('#ofList [data-oedit]').forEach(b=>b.onclick=()=>{const c=offById(b.dataset.oedit);editingOff=c;$('#ofName').value=c.name;$('#ofDesig').value=c.desig||'';
    $('#ofAdd').innerHTML=ico('save')+'മാറ്റം സേവ് <span class="en">(Save)</span>';$('#ofCancel').style.display='flex';$('#ofEditName').textContent=c.name;$('#ofEditHint').style.display='block';$('#ofName').scrollIntoView({block:'center'})});
  $$('#ofList [data-ooff]').forEach(b=>b.onclick=async()=>{const c=offById(b.dataset.ooff);if(!await ask(`"${c.name}" ലിസ്റ്റിൽ നിന്ന് ഒഴിവാക്കണോ? (Remove from list?)\nപഴയ വിലയിരുത്തലുകളിൽ പേര് നിലനിൽക്കും; പിന്നീട് തിരികെ ചേർക്കാം. (Old evaluations keep the name; can be restored.)`))return;
    if(editingOff?.id===c.id)resetOffForm();saveOff(offNames.map(x=>x.id===c.id?{...x,active:false}:x),'⏸ ഒഴിവാക്കി (Removed) – '+c.name)});
  $$('#ofOffList [data-oon]').forEach(b=>b.onclick=()=>{const c=offById(b.dataset.oon);saveOff(offNames.map(x=>x.id===c.id?{...x,active:true}:x),'✅ തിരികെ ചേർത്തു (Restored) – '+c.name)})}
$('#ofCancel').onclick=resetOffForm;
$('#ofAdd').onclick=()=>{const name=$('#ofName').value.trim().replace(/\s+/g,' ').slice(0,80),desig=$('#ofDesig').value.trim().replace(/\s+/g,' ').slice(0,80);if(!name)return toast('⚠️ ഓഫീസറുടെ പേര് നൽകുക (Type a name)');
  if(offNames.some(c=>c.name.toLowerCase()===name.toLowerCase()&&c.id!==editingOff?.id))return toast('⚠️ ഈ പേര് ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');
  if(offNames.length>=100&&!editingOff)return toast('⚠️ പരമാവധി 100 (Max 100)');
  if(editingOff){const id=editingOff.id;saveOff(offNames.map(x=>x.id===id?{...x,name,desig}:x),'✅ മാറ്റം സേവ് ചെയ്തു (Saved)')}
  else saveOff([...offNames,{id:'o_'+Date.now().toString(36),name,desig,active:true}],'✅ ചേർത്തു (Added) – '+name);resetOffForm()};
$('#ofName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#ofDesig').focus()}});
/* entry form: tick boxes of names + others; count auto-fills from the names (stays editable) */
function formCrewNames(){const ids=$$('#fCrew input:checked').map(i=>i.value);
  return ids.map(id=>{const c=crewById(id);if(c?.name)return c.name;
    if(editing){const i=(editing.crew||[]).indexOf(id);if(i>=0)return (editing.crewNames||[])[i]||''}
    return ''}).filter(Boolean).concat(splitNames($('#fCrewOther')?$('#fCrewOther').value:''))}
function crewCount(){const names=formCrewNames(),self=formSelfName();return names.length+(self&&!namesInclude(names,self)?1:0)}
function syncCrewCount(){const n=crewCount(),w=$('#fWorkers');if(w.dataset.manual!=='1')w.value=n?n:'';$('#fCrewN').textContent=n?`✓ ${n} പേര് (names)`:''}
function renderCrewChips(){const box=$('#fCrew');if(!box)return;const cur=new Set($$('#fCrew input:checked').map(i=>i.value));const keep=new Set(editing?.crew||[]);
  const list=crewNames.filter(c=>c.active!==false||keep.has(c.id)||cur.has(c.id));
  box.innerHTML=list.map(c=>`<label class="mwc crc${cur.has(c.id)?' on':''}"><input type="checkbox" value="${esc(c.id)}"${cur.has(c.id)?' checked':''}><span class="mwbx"></span><span class="mwt">${esc(c.name)}${c.active===false?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}</span></label>`).join('');
  // names removed from the list entirely but on the entry being edited
  if(editing)(editing.crew||[]).forEach((id,i)=>{if(!crewById(id)){box.insertAdjacentHTML('beforeend',`<label class="mwc crc${cur.has(id)?' on':''}"><input type="checkbox" value="${esc(id)}"${cur.has(id)?' checked':''}><span class="mwbx"></span><span class="mwt">${esc((editing.crewNames||[])[i]||id)}</span></label>`)}});
  $('#fCrewEmpty').style.display=list.length?'none':'block';syncCrewCount()}
$('#fCrew').addEventListener('change',e=>{const l=e.target.closest('.mwc');if(l)l.classList.toggle('on',e.target.checked);syncCrewCount()});
$('#fCrewOther').addEventListener('input',syncCrewCount);
$('#fWorkers').addEventListener('input',()=>{$('#fWorkers').dataset.manual=$('#fWorkers').value===''?'':'1'});
function crewReportHTML(list,monthly,phOf){const m=new Map(),lv=new Map();
  list.forEach(e=>{reportNamesOf(e,phOf&&phOf.get(e.id)).forEach(x0=>{const x={...x0,n:ofDN(x0.n,e)};const k=nameKey(x.n);const o=m.get(k)||{n:x.n,tag:x.tag,days:new Set(),es:0,pl:new Set()};if(!o.tag&&x.tag)o.tag=x.tag;o.days.add(e.date);o.es++;o.pl.add(e.placeName);m.set(k,o)});
    reportLeaveOf(e).forEach(x=>{const k=nameKey(x.n);const o=lv.get(k)||{n:x.n,r:x.r,days:new Set()};o.days.add(e.date);lv.set(k,o)})});
  if(!m.size&&!lv.size)return '';const order=new Map(crewNames.map((c,i)=>[nameKey(c.name),i]));
  const rows=[...m.entries()].sort((a,b)=>(order.get(a[0])??1e9)-(order.get(b[0])??1e9)||a[1].n.localeCompare(b[1].n)).map(x=>x[1]);
  const tbl=rows.length?`<table class="rp-tbl crtbl"><tr><th>#</th><th>പേര് (Name)</th>${monthly?'<th>ദിവസം (Days)</th>':''}<th>ജോലി (Entries)</th><th>സ്ഥലം (Places)</th></tr>${rows.map((o,i)=>`<tr><td>${i+1}</td><td>${wphWho(o.n,esc(o.n)+(o.tag?` <span class="en">(${o.tag})</span>`:''),null)}</td>${monthly?`<td><b>${o.days.size}</b></td>`:''}<td>${o.es}</td><td>${esc([...o.pl].join(', '))}</td></tr>`).join('')}</table>`:'';
  const lvl=lv.size?`<p class="crlv">🏖️ ലീവ് <span class="en">(On leave)</span>: ${[...lv.values()].map(o=>`<b>${esc(o.n)}</b>${o.r?` <span class="en">(${esc(o.r)})</span>`:''}${monthly?` – ${o.days.size} ദിവസം`:''}`).join(', ')}</p>`:'';
  return `<div class="rp-sub" style="font-size:15px">👥 തൊഴിലാളികളുടെ പേരുകൾ <span class="en">(Workers' names)</span>: ${rows.length}</div>${tbl}${lvl}`}
function namesRowHTML(e,ph){const mk=nameKey(e&&e.workerName),N=reportNamesOf(e,ph).filter(x=>nameKey(x.n)!==mk),L=reportLeaveOf(e);let h='';/* v89: the main worker is already in the Worker row above */
  if(N.length)h+=`<tr><td>👥 ${mk?'കൂടെയുള്ളവർ (Other workers)':'തൊഴിലാളികളുടെ പേരുകൾ (Names)'}</td><td>${(()=>{const it=N.map(x=>({n:x.n,h:esc(x.n)+(x.tag?` <i>(${x.tag})</i>`:'')}));return wphList(it,e)??it.map(x=>x.h).join(', ')})()}</td></tr>`;
  if(L.length)h+=`<tr><td>🏖️ ലീവ് (On leave)</td><td>${L.map(x=>esc(x.n)+(x.r?` <i>(${esc(x.r)})</i>`:'')).join(', ')}</td></tr>`;return h}
function coverLeaveHTML(list){const parts=[],multi=(list||[]).length>1;
  (list||[]).forEach(e=>{const lv=lvPDFHTML(e);if(!lv)return;parts.push(`<div class="cov-lv-e">${multi?`<div class="cov-lv-h"><b>${esc(e.placeName||'')}</b>${e.time?' · '+esc(e.time):''}</div>`:''}${lv}</div>`)});
  const locs=(list||[]).filter(e=>e.gps&&e.gps.lat!=null&&e.gps.lng!=null).map(e=>`${multi?esc(e.placeName||'')+': ':''}${(+e.gps.lat).toFixed(5)}, ${(+e.gps.lng).toFixed(5)}${e.gps.acc?` (±${Math.round(e.gps.acc)} m)`:''}`);
  return (parts.length?`<div class="cov-lv">${parts.join('')}</div>`:'')+(locs.length?`<div class="cov-loc">📍 ലൊക്കേഷൻ <i>Location</i>: ${locs.join(' · ')}</div>`:'')}
function crewShare(list,monthly){const m=new Map();list.forEach(e=>crewOf(e).forEach(n=>{const k=n.toLowerCase();const o=m.get(k)||{n,days:new Set()};o.days.add(e.date);m.set(k,o)}));
  return m.size?`👥 തൊഴിലാളികൾ (Workers): ${m.size}\n`+[...m.values()].map(o=>`   • ${o.n}${monthly?` – ${o.days.size} ദിവസം`:''}`).join('\n'):''}
function typeDashHTML(list){return ''}
function typeReportHTML(list,fbList){const m={};const add=k=>m[k]=m[k]||{n:0,places:new Set(),fb:0,fbSum:0,score:[]};
  list.forEach(e=>{const k=placeGroupKey(e);add(k);m[k].n++;m[k].places.add(e.placeId||e.placeName);if(e.score!=null)m[k].score.push(e.score)});
  (fbList||[]).forEach(f=>{const k=placeGroupKey(f);add(k);m[k].fb++;m[k].fbSum+=f.rating});
  const ks=Object.keys(m).sort((x,y)=>x.localeCompare(y,'ml'));if(!ks.length)return '';
  return `<div class="rp-sub" style="font-size:15px">📍 വാർഡ് / ഏരിയ സംഗ്രഹം (Summary by ward / area)</div><table class="rp-tbl"><tr><th>വാർഡ് / ഏരിയ (Ward / area)</th><th>ജോലി (Work)</th><th>സ്ഥലങ്ങൾ (Places)</th><th>സ്കോർ (Score)</th><th>സ്ഥലവാസി ★ (Feedback avg)</th></tr>`+
    ks.map(k=>{const o=m[k];return `<tr><td>${esc(k)}</td><td>${o.n}</td><td>${o.places.size}</td><td>${o.score.length?Math.round(o.score.reduce((a,b)=>a+b,0)/o.score.length):'–'}</td><td>${o.fb?(o.fbSum/o.fb).toFixed(1)+' ('+o.fb+')':'–'}</td></tr>`}).join('')+'</table>'}
function renderUsers(){if(!can.admin())return;const order={pending:0,admin:1,supervisor:2,officer:3,worker:4,disabled:5};
  $('#uList').innerHTML=users.slice().sort((a,b)=>(order[a.role]??9)-(order[b.role]??9)||String(a.name).localeCompare(b.name)).map(u=>`<div class="u">${u.photoURL?`<img src="${esc(u.photoURL)}" referrerpolicy="no-referrer" alt="">`:hic('user')}<div class="nm"><b>${esc(u.name)}</b><br><span class="en">${esc(u.email)}</span><input type="text" class="udesig" data-uid="${u.uid}" maxlength="80" list="desigList2" value="${esc(u.desig||'')}" placeholder="പദവി (Designation)" aria-label="പദവി (Designation)"></div>
    <select data-uid="${u.uid}" ${u.uid===me.uid?'disabled':''}>${Object.entries(ROLES).map(([k,v])=>`<option value="${k}" ${u.role===k?'selected':''}>${v}</option>`).join('')}</select></div>`).join('');
  $$('#uList .udesig').forEach(i=>i.onchange=()=>{const v=i.value.trim().slice(0,80);updateDoc(doc(db,'users',i.dataset.uid),{desig:v}).then(()=>toast('✅ പദവി സേവ് ചെയ്തു (Designation saved)')).catch(e=>toast('⚠️ '+e.code))});$$('#uList select').forEach(s=>s.onchange=async()=>{const u=users.find(x=>x.uid===s.dataset.uid);if(!await ask(`${u.name} → ${ROLES[s.value]}?`)){s.value=u.role;return}
    updateDoc(doc(db,'users',u.uid),{role:s.value,roleBy:me.uid,roleAt:serverTimestamp()}).then(()=>toast('✅ റോൾ മാറ്റി (Role updated)')).catch(e=>{toast('⚠️ '+e.code);s.value=u.role})})}
/* sSave handler is bound with the Settings signature pad (v54) */

/* ---------- photos ---------- */
function loadImage(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('bad image'));i.src=src})}
const SIG_MAX=50000,SIG_W=400,SIG_H=160;
async function compactSig(src){if(!src)return '';
  const img=await loadImage(src);const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  const s=Math.min(SIG_W/iw,SIG_H/ih,1);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(iw*s));c.height=Math.max(1,Math.round(ih*s));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);
  for(const q of [0.72,0.58,0.45,0.34,0.25]){const url=c.toDataURL('image/jpeg',q);if(url.length<=SIG_MAX)return url}
  const c2=document.createElement('canvas');const s2=Math.min(240/c.width,100/c.height,1);c2.width=Math.max(1,Math.round(c.width*s2));c2.height=Math.max(1,Math.round(c.height*s2));
  c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);const url=c2.toDataURL('image/jpeg',0.3);if(url.length<=SIG_MAX)return url;
  throw new Error('signature too large')}

// Decode honoring EXIF orientation; always scale proportionally (never crop).
async function decodeImage(file){if(window.createImageBitmap){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){}}
  const url=URL.createObjectURL(file);try{return await loadImage(url)}finally{setTimeout(()=>URL.revokeObjectURL(url),5000)}}
const dims=img=>[img.naturalWidth||img.width,img.naturalHeight||img.height];
function scaleCanvas(img,max){const [w,h]=dims(img);const s=Math.min(1,max/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);return c}
async function toCanvasBlob(img,max,q){const c=scaleCanvas(img,max);return{c,blob:await new Promise(r=>c.toBlob(r,'image/jpeg',q))}}
const INLINE_LIMIT=120000; // dataURL chars (~90 KB JPEG) – keeps many photos inside Firestore write budgets
const STEPS=[[1280,0.7],[1280,0.6],[1024,0.62],[1024,0.52],[900,0.5],[800,0.48],[720,0.45],[640,0.42],[560,0.4],[480,0.4],[400,0.38],[360,0.35]];
async function compressPhoto(file,stamp){const img=await decodeImage(file);const sc=(im,m)=>{let c=scaleCanvas(im,m);if(stamp)try{c=stampCanvas(c,stamp)}catch(e){}return c};
  /* Do not keep a full-resolution blob in memory on the free plan (Storage is off). */
  let blob=null;if(OPT.storageEnabled){const fc=sc(img,1600),full={c:fc,blob:await new Promise(r=>fc.toBlob(r,'image/jpeg',0.82))};blob=full.blob;try{full.c.width=full.c.height=0}catch(e){}}
  let inline=null,cache={};
  for(const [m,q] of STEPS){const c=cache[m]||(cache[m]=sc(img,m));const d=c.toDataURL('image/jpeg',q);if(d.length<INLINE_LIMIT){inline=d;break}}
  const thumbC=sc(img,240),thumb=thumbC.toDataURL('image/jpeg',0.65);
  try{thumbC.width=thumbC.height=0}catch(e){}
  for(const c of Object.values(cache)){try{c.width=c.height=0}catch(e){}}
  if(img.close)img.close();
  if(!inline)throw Object.assign(new Error('photo too large after compression'),{code:'invalid-argument'});
  return blob?{blob,inline,thumb}:{inline,thumb}}
window.__compressPhoto=compressPhoto;
function workPhotoCount(){return curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)).length}
async function addPhotosFromInput(inp){const fs=[...inp.files];inp.value='';if(!fs.length)return;
  const kind=inp.dataset.kind,cat=phCatOf({cat:inp.dataset.cat}),rpPre=inp.dataset.rp||'',swPre=inp.dataset.sw||'',live=curPhotos.filter(p=>!p.removed);
  const takenSame=live.filter(p=>kind==='team_group'?(!isGroupEnd(p.kind)&&isTeamGroupKind(p.kind)):p.kind===kind).length;
  let room=isTeamGroupKind(kind)?Math.max(0,1-takenSame):kind==='team_single'?Math.max(0,TEAM_SINGLE_MAX-takenSame):Math.max(0,WORK_PHOTO_MAX-workPhotoCount());
  if(rpPre&&!swPre&&!isTeamKind(kind)){const here=live.filter(p=>!isTeamKind(p.kind)&&!p.sw&&p.rp===rpPre).length;if(RG_PLACE_PHOTO_MAX-here<=0){return toast(`⚠️ ഒരു സ്ഥലത്തിന് പരമാവധി ${RG_PLACE_PHOTO_MAX} ഫോട്ടോ (Maximum ${RG_PLACE_PHOTO_MAX} photos per place)`)}room=Math.min(room,RG_PLACE_PHOTO_MAX-here)}
  if(!room)return toast(isTeamGroupKind(kind)?'⚠️ ഈ സ്ലോട്ടിൽ ഒരു ഫോട്ടോ മാത്രം (Only one photo in this slot)':kind==='team_single'?`⚠️ പരമാവധി ${TEAM_SINGLE_MAX} ജീവനക്കാരുടെ ഫോട്ടോ (Maximum ${TEAM_SINGLE_MAX} staff photos)`:`⚠️ മുമ്പ്/ശേഷം/ഇപ്പോൾ ആകെ ${WORK_PHOTO_MAX} ഫോട്ടോ മാത്രം (Maximum ${WORK_PHOTO_MAX} work photos)`);
  const use=fs.slice(0,room);if(fs.length>use.length)toast(`⚠️ ${use.length} ഫോട്ടോ മാത്രം ചേർത്തു (Only ${use.length} photo(s) added – limit reached)`);
  toast('⏳ ഫോട്ടോ ചേർക്കുന്നു...');
  let okN=0,fail=0,newIds=[];
  const stampOn=!isTeamKind(kind)||isTeamGroupKind(kind);const live0=stampOn&&!use.every(f=>f&&f.lastModified&&Date.now()-f.lastModified>9e5)?await gpGetFix(7000):null;
  let gpWarn='';if(stampOn&&!live0&&gpDenied&&!gpWarned){gpWarned=true;gpWarn='\n⚠️ ലൊക്കേഷൻ അനുമതി ഇല്ല – ഫോട്ടോയിൽ GPS സ്റ്റാമ്പ് ഇല്ല (Allow Location in browser settings for the GPS stamp)'}
  for(let i=0;i<use.length;i++){const f=use[i];if(use.length>1)toast(`⏳ ഫോട്ടോ ${i+1} / ${use.length} ചേർക്കുന്നു (Adding photos)`,3000);
    try{const fp=typeof phFileFingerprint==='function'?await phFileFingerprint(f):'';
      const dup=fp&&typeof phFindDup==='function'?phFindDup(fp):null;
      if(dup){toast('⚠️ ഒരേ ഫോട്ടോ ആവർത്തിക്കുന്നു! (Duplicate photo: '+(f.name||'photo')+' already added)',5000)}
      const ts=await fileTakenAt(f);let g=null;if(stampOn){const eg=await fileGps(f);if(eg)g={la:eg.la,lo:eg.lo};else if(live0&&Math.abs(Date.now()-ts)<9e5)g={la:live0.la,lo:live0.lo,...(live0.ac?{ac:live0.ac}:{})}}
      const place=stampOn?(rpPre&&typeof rpPlaceName==='function'?rpPlaceName(rpPre):((places.find(x=>x.id===$('#fPlace').value)||{}).name||'')):'';
      const p=await compressPhoto(f,stampOn?{g,ts,place}:null);const id=doc(collection(db,'x')).id;curPhotos.push({id,kind,isNew:true,ts,...(fp?{fp}:{}),...(dup?{isDup:true}:{}),...(g?{g}:{}),...p,src:p.thumb||p.inline,inline:p.inline,thumb:p.thumb,name:'',note:'',rp:rpPre,...(swPre?{sw:swPre}:{}),...(cat?{cat}:{}),...(!isTeamKind(kind)&&!isGroupCat(cat)&&!(cat==='oth'&&!swPre&&owOnlyForm())?wkAutoFill(swPre?swPrefill(swPre):rpPre?wkPrefillFor(rpPre):wkPrefill()):{}),...(cat==='oth'&&!swPre&&!isTeamKind(kind)&&owOnlyForm()?{ow:'gen'}:{})});newIds.push(id);okN++}catch(e){fail++;toast('⚠️ ഫോട്ടോ ചേർക്കാനായില്ല'+(e&&e.code?' ('+e.code+')':''),4000)}
    use[i]=null}
  if(okN&&!gps){const fg=curPhotos.find(p=>!p.removed&&p.isNew&&p.g&&p.g.la!=null);if(fg){gps={lat:fg.g.la,lng:fg.g.lo,acc:fg.g.ac||0};renderGPS()}}
  if(rpPre&&okN){rgNoteTag(rpPre);{const r=rtRouteOf(rpPre);if(r)rtSetLast(r.id)}void rvEnsureFor(formDate())}renderFormPhotos();persistDraft();
  if(okN)toast('✅ ഫോട്ടോ ചേർത്തു'+(fail?` · ${fail} പറ്റിയില്ല (failed)`:'')+gpWarn,gpWarn?7000:undefined);
  if(okN&&rpPre&&!swPre&&!isTeamKind(kind)&&!isGroupCat(cat)&&typeof wkOpenSheet==='function'){const openId=newIds[0];setTimeout(()=>{const th=document.querySelector(`[data-wksheet="${openId}"]`);if(th)th.scrollIntoView({block:'center',behavior:'smooth'});wkOpenSheet(openId)},0)}
}
if($('#v-new'))$('#v-new').addEventListener('change',e=>{const inp=e.target&&e.target.closest&&e.target.closest('input[type=file][data-kind]');if(inp)addPhotosFromInput(inp)});
function setTeamMode(mode){teamMode=mode==='single'?'single':'group';
  $$('#fTeamMode [data-tm]').forEach(b=>b.classList.toggle('on',b.dataset.tm===teamMode));
  const g=$('#fTeamGroup'),s=$('#fTeamSingle');if(g)g.hidden=teamMode!=='group';if(s)s.hidden=teamMode!=='single'}
function inferTeamMode(photos,e){if(e&&(e.teamMode==='single'||e.teamMode==='group'))return e.teamMode;
  return (photos||[]).some(p=>!p.removed&&p.kind==='team_single')?'single':'group'}

/* ===== v72 photo workers (ജോലി ചെയ്തവർ) ===== */
const WK_PRESET=['സ്വീപ്പർ','മാലിന്യം വാരിയത്'];
const WK_EN={'സ്വീപ്പർ':'Sweeper','മാലിന്യം വാരിയത്':'Waste collected by'};
/* v101 (t376u): a special job (പ്രത്യേക ജോലി) has its own work type; the name fields under its photos follow that type. Items saved before v101 have no type and keep the old Sweeper / Waste-collector fields. */
const SW_TYPES=[{k:'grass',l:'പുല്ല് വെട്ടൽ',en:'Grass cutting',r:['പുല്ല് വെട്ടിയവർ']},{k:'drain',l:'ഓട / കാന വൃത്തിയാക്കൽ',en:'Drain / canal cleaning',r:['ഓട / കാന വൃത്തിയാക്കിയവർ']},{k:'bush',l:'കാട് വെട്ടിത്തെളിക്കൽ',en:'Bush clearing',r:['കാട് വെട്ടിത്തെളിച്ചവർ']},{k:'waste',l:'മാലിന്യ നീക്കം',en:'Waste removal',r:['മാലിന്യം നീക്കിയവർ']},{k:'sweep',l:'സ്വീപ്പിംഗ്',en:'Sweeping',r:['സ്വീപ്പർ','മാലിന്യം വാരിയത്']},{k:'other',l:'മറ്റുള്ളവ',en:'Other',r:['ജോലി ചെയ്തവർ']}];
Object.assign(WK_EN,{'പുല്ല് വെട്ടിയവർ':'Grass cut by','ഓട / കാന വൃത്തിയാക്കിയവർ':'Drain / canal cleaned by','കാട് വെട്ടിത്തെളിച്ചവർ':'Bush cleared by','മാലിന്യം നീക്കിയവർ':'Waste removed by','ജോലി ചെയ്തവർ':'Work done by'});
const SW_WO_MAX=60;
const SW_ONLY_ROLES=new Set(SW_TYPES.flatMap(t=>t.r).filter(r=>!WK_PRESET.includes(r)));
function swType(k){return SW_TYPES.find(t=>t.k===k)||null}
function swTypeText(w,wo){const t=swType(w);if(!t)return '';if(t.k==='other'){const o=String(wo||'').replace(/\s+/g,' ').trim();return o||t.l}return t.l}
function swTypeEn(w){const t=swType(w);return t?t.en:''}
function swRolesFor(w){const t=swType(w);return t?t.r.slice():WK_PRESET.slice()}
const WK_ROLES_MAX=8,WK_NAMES_MAX=8,WK_ROLE_MAX=40,WK_NAME_MAX=40,WK_MRU_MAX=40,WK_CROLE_MAX=20;
let wkNames=[],wkRoles=[],wkCrew=[],wkDirty=false,wkLoaded='',wkFocus={id:'',r:WK_PRESET[0]};
const wkKey=k=>'wk.'+k+'.'+(me&&me.uid||'x');
function wkCleanName(s){return secStrip(String(s||'').replace(/\s+/g,' ').trim()).trim().slice(0,WK_NAME_MAX)}
function wkCleanRole(s){return String(s||'').replace(/\s+/g,' ').trim().slice(0,WK_ROLE_MAX)}
function wkNorm(list){const out=[],seen=new Map();
  (Array.isArray(list)?list:[]).forEach(x=>{if(!x||typeof x!=='object')return;const r=wkCleanRole(x.r);if(!r)return;
    const ns=[].concat(x.n==null?[]:x.n).map(wkCleanName).filter(Boolean);const uniq=[];ns.forEach(n=>{if(!uniq.includes(n))uniq.push(n)});if(!uniq.length)return;
    if(seen.has(r)){const rec=seen.get(r);uniq.forEach(n=>{if(!rec.n.includes(n)&&rec.n.length<WK_NAMES_MAX)rec.n.push(n)})}
    else if(out.length<WK_ROLES_MAX){const rec={r,n:uniq.slice(0,WK_NAMES_MAX)};out.push(rec);seen.set(r,rec)}});
  return out}
function wkClone(list){return wkNorm(list).map(x=>({r:x.r,n:x.n.slice()}))}
function wkSig(list){return wkNorm(list).map(x=>x.r+'\t'+x.n.join('\t')).join('\n')}
function wkHas(list){return wkNorm(list).length>0}
/* v93: display names – an alias of the entry's main worker (e.g. 'രാഹുൽ' for 'Rahul Krishnan') is shown as the main worker's name, and duplicates are dropped */
function canonNames(ns,main){const out=[];for(let n of (ns||[])){n=String(n||'').trim();if(!n)continue;const base=n.split(' — ')[0].trim();if(main&&(nameAliasOf(base,main)||nameKey(base)===nameKey(main)))n=n.replace(base,ofDN(main));else if(isOwnName(base)&&ofName())n=n.replace(base,ofName());
  if(!out.some(x=>nameKey(x.split(' — ')[0])===nameKey(n.split(' — ')[0])))out.push(n)}return out}
function wkTextE(list,e){const main=String((e&&e.workerName)||'').trim();return wkNorm(list).map(x=>x.r+': '+canonNames(x.n,main).join(', ')).join(' · ')}
function wkText(list){return wkNorm(list).map(x=>x.r+': '+x.n.join(', ')).join(' · ')}
function wkOf(p){return wkNorm(p&&p.wk)}
function wkMeName(){return wkCleanName((meDoc&&meDoc.name)||(me&&me.displayName)||'')}
function wkRoleLabel(r){return WK_EN[r]?`${r} (${WK_EN[r]})`:r}
function wkEmptyCrew(){return WK_PRESET.map(r=>({r,n:[]}))}
function wkNormCrew(list){const out=[],seen=new Set();
  (Array.isArray(list)&&list.length?list:wkEmptyCrew()).forEach(x=>{
    const r=wkCleanRole(x&&x.r);if(!r||seen.has(r)||out.length>=20)return;seen.add(r);
    const ns=[];(Array.isArray(x.n)?x.n:[]).forEach(it=>{
      const n=wkCleanName(it&&(typeof it==='string'?it:(it.n||it.name||'')));if(!n||ns.some(y=>y.n===n)||ns.length>=16)return;
      ns.push({n,on:!!(it&&typeof it==='object'&&it.on)});
    });out.push({r,n:ns})});
  return out.length?out:wkEmptyCrew()}
function wkPrefill(){const off=new Set(lvNorm(wkLeave).map(x=>lvKey(x.r,x.n)));return wkNormCrew(wkCrew).filter(x=>!SW_ONLY_ROLES.has(x.r)).map(x=>({r:x.r,n:x.n.filter(i=>i.on&&!off.has(lvKey(x.r,i.n))).map(i=>i.n)})).filter(x=>x.n.length)}
const WK_SUBS_MAX=20,WK_FROM_MAX=16,OBS_MAX=3,OBS_LEN=240;
const OBS_CHIPS=['ഇരുവശത്തും വാഹനങ്ങൾ പാർക്ക് ചെയ്തിരുന്നതിനാൽ പൂർണ്ണമായി സ്വീപ്പ് ചെയ്യാൻ കഴിഞ്ഞില്ല','മഴയും വെള്ളക്കെട്ടും കാരണം ഭാഗികമായി മാത്രം ചെയ്തു'];
let wkLeave=[],wkSubs=[],wkFroms=[],wkObs=[],obsDraft={t:'',p:'',chip:''};
function lvKey(r,n){return wkCleanRole(r)+'\t'+wkCleanName(n)}
function lvNames(v){const a=Array.isArray(v)?v:(v?String(v).split(/[,،;]/):[]),out=[];
  a.forEach(n=>{n=wkCleanName(typeof n==='string'?n:(n&&n.n)||'');if(n&&!out.includes(n)&&out.length<8)out.push(n)});return out}
function lvNorm(list){const out=[],seen=new Set();
  (Array.isArray(list)?list:[]).forEach(x=>{if(!x||typeof x!=='object')return;
    const r=wkCleanRole(x.r),n=wkCleanName(x.n);if(!r||!n)return;const id=lvKey(r,n);if(seen.has(id)||out.length>=12)return;seen.add(id);
    const subs=lvNames(x.subs!=null?x.subs:x.sub),nbr=lvNames(x.nbr||x.cover||x.nb);
    const from=String(x.from||x.area||x.rt||'').replace(/\s+/g,' ').trim().slice(0,80);
    const at=String(x.at||x.time||'').replace(/\s+/g,' ').trim().slice(0,24);
    let k=x.k||x.kind||'';
    if(k!=='sub'&&k!=='none'&&k!=='nbr'){if(x.none&&!subs.length)k='none';else if(nbr.length||from||at)k='nbr';else if(subs.length)k='sub';else k=''}
    const sc=String(x.sc||'').trim().slice(0,24),scn=String(x.scn||'').replace(/\s+/g,' ').trim().slice(0,60);
    const nr=k==='none'&&(x.nr==='same'||x.nr==='urgent'||x.nr==='other')?x.nr:'';const nrt=nr==='other'?String(x.nrt||'').replace(/\s+/g,' ').trim().slice(0,200):'';
    const rec={r,n,k,subs:k==='sub'?subs:[],nbr:k==='nbr'?nbr:[],from:k==='nbr'?from:'',at:k==='nbr'?at:'',none:k==='none',...(sc?{sc}:{}),...(sc&&sc!=='-'&&scn?{scn}:{}),...(nr?{nr}:{}),...(nrt?{nrt}:{})};
    if(k==='sub')rec.sub=subs.join(', ');
    out.push(rec)});
  return out}
function obsNorm(list){const out=[],seen=new Set();
  (Array.isArray(list)?list:[]).forEach(x=>{const t=String(x&&(x.t||x.note)||'').replace(/\s+/g,' ').trim().slice(0,OBS_LEN);if(!t||out.length>=OBS_MAX)return;
    const p=String(x&&(x.p||x.place)||'').trim().slice(0,40);const k=t+'\t'+p;if(seen.has(k))return;seen.add(k);out.push(p?{t,p}:{t})});
  return out}
function lvCrewPeople(){const out=[],seen=new Set();
  wkNormCrew(wkCrew).forEach(x=>(x.n||[]).forEach(it=>{const n=wkCleanName(it&&it.n);if(!n)return;const k=lvKey(x.r,n);if(seen.has(k))return;seen.add(k);out.push({r:x.r,n})}));
  return out}
function lvSuggestPeople(){const have=new Set(lvCrewPeople().concat(lvNorm(wkLeave)).map(p=>wkCleanName(p.n)));
  const out=[],seen=new Set();
  const add=(r,n)=>{n=wkCleanName(n);if(!n||have.has(n)||seen.has(n))return;seen.add(n);out.push({r:wkCleanRole(r)||WK_PRESET[0],n})};
  try{(typeof curPhotos!=='undefined'&&Array.isArray(curPhotos)?curPhotos:[]).forEach(p=>wkOf(p).forEach(x=>(x.n||[]).forEach(n=>add(x.r,n))))}catch(e){}
  (wkNames||[]).forEach(n=>add(WK_PRESET[0],n));
  (wkSubs||[]).forEach(n=>add(WK_PRESET[0],n));
  return out.slice(0,10)}
function lvAddPerson(n,r,oneOff,quiet){n=wkCleanName(n);r=wkCleanRole(r)||WK_PRESET[0];if(!n){if(!quiet)toast('⚠️ പേര് എഴുതുക (Enter a name)');return false}
  if(oneOff){lvSet(lvKey(r,n),{});if(!quiet)toast('✓ ഇന്നത്തെ ലീവ് കുറിച്ചു (Marked on leave for today)');return true}
  if(lvCrewPeople().some(p=>lvKey(p.r,p.n)===lvKey(r,n))){if(!quiet)toast('✓ ലിസ്റ്റിൽ ഉണ്ട് (Already in the list)');lvRender();return true}
  wkPinName(r,n,true);if(!quiet)toast('✓ സ്ഥിരം ജോലിക്കാരിൽ ചേർത്തു (Saved to regular crew)');return true}
function lvCommitCrewInputs(){const sh=$('#lvCrewSheet');if(!sh||sh.hidden)return 0;let n=0;
  sh.querySelectorAll('[data-lvsheetin]').forEach(inp=>{const rec=wkCrew[+inp.dataset.lvsheetin],nm=wkCleanName(inp.value);if(rec&&nm){wkPinName(rec.r,nm,true);inp.value='';n++}});return n}
function lvCommitAddBox(){const a=lvReadAdd();if(!a.n)return 0;
  lvAddDraft={n:'',r:a.r};lvAddOpen=false;const inp=$('#lvAddName');if(inp)inp.value='';return lvAddPerson(a.n,a.r,false,true)?1:0}
function lvCommitPending(){return lvCommitCrewInputs()+lvCommitAddBox()}
let lvCrewPushed=false,lvAddOpen=false,lvAddDraft={n:'',r:''};
function lvCaptureAdd(){const box=$('#lvAddBox'),inp=$('#lvAddName');if(box)lvAddOpen=!box.hidden;if(inp)lvAddDraft.n=String(inp.value||'');const rEl=document.querySelector('#fLeaveWrap input[name=lvAddRole]:checked');if(rEl)lvAddDraft.r=wkCleanRole(rEl.value)||WK_PRESET[0]}
function lvReadAdd(){const n=wkCleanName(($('#lvAddName')||{}).value);const rEl=document.querySelector('#fLeaveWrap input[name=lvAddRole]:checked');const r=wkCleanRole(rEl&&rEl.value)||WK_PRESET[0];return {n,r}}
function lvOpenCrewSheet(){let sh=$('#lvCrewSheet');if(!sh){sh=document.createElement('div');sh.id='lvCrewSheet';sh.className='wk-sheet lv-crew-sheet';sh.hidden=true;sh.innerHTML=`<div class="wk-sheet-bd" data-lvcrewclose="1"></div><div class="wk-sheet-box" role="dialog" aria-modal="true" aria-labelledby="lvCrewSheetTitle"><div class="wk-sheet-scroller" id="lvCrewSheetBody"></div><div class="wk-sheet-bar"><button type="button" class="wk-sheet-ok" data-lvcrewclose="1">✔ ശരി <span class="en">(Done)</span></button></div></div>`;document.body.appendChild(sh);
    sh.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('[data-lvcrewclose]')){lvCloseCrewSheet();return}
      const add=ev.target.closest&&ev.target.closest('[data-lvsheetadd]');if(add){const rec=wkCrew[+add.dataset.lvsheetadd],inp=sh.querySelector(`[data-lvsheetin="${add.dataset.lvsheetadd}"]`);const n=wkCleanName(inp&&inp.value);if(rec&&n){wkPinName(rec.r,n,true);if(inp)inp.value='';lvPaintCrewSheet()}return}
      const nx=ev.target.closest&&ev.target.closest('[data-lvsheetx]');if(nx){const rec=wkCrew[+nx.dataset.lvsheetx];if(rec){rec.n.splice(+nx.dataset.j,1);wkDirty=true;wkSaveLocal();void wkPush();if(typeof renderWkCrew==='function')renderWkCrew();lvPaintCrewSheet()}return}});
    sh.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const sin=ev.target.closest&&ev.target.closest('[data-lvsheetin]');if(!sin)return;ev.preventDefault();const rec=wkCrew[+sin.dataset.lvsheetin],n=wkCleanName(sin.value);if(rec&&n){wkPinName(rec.r,n,true);sin.value='';lvPaintCrewSheet()}});
    sh.addEventListener('focusout',ev=>{const inp=ev.target.closest&&ev.target.closest('[data-lvsheetin]');if(!inp||!String(inp.value||'').trim())return;
      setTimeout(()=>{const a=document.activeElement;if(a&&sh.contains(a)&&(a.matches('[data-lvsheetin], [data-lvsheetadd]')||a.closest('[data-lvsheetin],[data-lvsheetadd]')))return;
        const rec=wkCrew[+inp.dataset.lvsheetin],n=wkCleanName(inp.value);if(rec&&n){wkPinName(rec.r,n,true);inp.value='';lvPaintCrewSheet()}},0)});
    window.addEventListener('popstate',()=>{const s=$('#lvCrewSheet');if(s&&!s.hidden)lvCloseCrewSheet(true)})}
  lvPaintCrewSheet();sh.hidden=false;document.body.classList.add('wk-sheet-open');
  try{if(lvCrewPushed)history.replaceState({lvCrew:1},'');else{history.pushState({lvCrew:1},'');lvCrewPushed=true}}catch(e){}}
function lvCloseCrewSheet(fromPop){lvCommitCrewInputs();const sh=$('#lvCrewSheet');const open=sh&&!sh.hidden;if(sh)sh.hidden=true;document.body.classList.remove('wk-sheet-open');const pushed=lvCrewPushed;lvCrewPushed=false;if(typeof lvRender==='function')lvRender();if(!fromPop&&pushed&&open){try{history.back()}catch(e){}}}
function lvPaintCrewSheet(){const box=$('#lvCrewSheetBody');if(!box)return;wkCrew=wkNormCrew(wkCrew);
  box.innerHTML=`<div class="lv-h" id="lvCrewSheetTitle">👷 സ്ഥിരം ജോലിക്കാർ <span class="en">(Regular crew)</span></div><p class="hint">ഇവിടെ ചേർക്കുന്ന പേരുകൾ ക്രമീകരണത്തിലെ അതേ ലിസ്റ്റിലാണ് സേവ് ചെയ്യുക. ഫോം നഷ്ടമാകില്ല. <span class="en">(Saves to the same list as Settings, without leaving this form.)</span></p>`+wkCrew.map((role,i)=>`<div class="wk-def"><div class="wk-def-h"><b>${esc(wkRoleLabel(role.r))}</b></div><div class="wk-def-ns">${(role.n||[]).map((it,j)=>`<span class="wk-def-chip${it.on?' on':''}"><span>${esc(it.n)}</span><button type="button" data-lvsheetx="${i}" data-j="${j}" aria-label="നീക്കം ചെയ്യുക">×</button></span>`).join('')}
    <input type="text" class="wk-def-in" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പേര് ചേർക്കുക (Add name)" data-lvsheetin="${i}" enterkeyhint="done">
    <button type="button" class="btn out sm" data-lvsheetadd="${i}">＋</button></div></div>`).join('')}
function obsCaptureDraft(){const ta=$('#obsText'),pl=$('#obsPlace');if(ta)obsDraft.t=String(ta.value||'');if(pl)obsDraft.p=String(pl.value||'');
  if(obsDraft.chip&&obsDraft.t!==obsDraft.chip)obsDraft.chip='';
  else if(!obsDraft.chip){const hit=OBS_CHIPS.find(c=>c===obsDraft.t);if(hit)obsDraft.chip=hit}}
function obsToggleChip(t){obsCaptureDraft();t=String(t||'');
  if(obsDraft.chip===t){obsDraft.t='';obsDraft.chip='';const ta=$('#obsText');if(ta)ta.value='';obsPaintChips();return}
  obsDraft.t=t;obsDraft.chip=t;const ta=$('#obsText');if(ta){ta.value=t;ta.focus()}obsPaintChips()}
function obsPaintChips(){document.querySelectorAll('#fLeaveWrap .obs-chip').forEach(b=>{const on=!!(obsDraft.chip&&b.dataset.obschip===obsDraft.chip);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')})}
function lvSubNames(){const out=[],seen=new Set();
  lvNorm(wkLeave).forEach(x=>[...(x.subs||[]),...(x.nbr||[])].forEach(n=>{const k=x.r+'\t'+n;if(seen.has(k))return;seen.add(k);out.push({r:x.r,n})}));
  return out}
function lvOnLeave(r,n){const k=lvKey(r,n);return lvNorm(wkLeave).some(x=>lvKey(x.r,x.n)===k)}
function lvRemember(n){n=wkCleanName(n);if(!n)return;wkSubs=wkSubs.filter(x=>x!==n);wkSubs.unshift(n);wkSubs=wkSubs.slice(0,WK_SUBS_MAX);
  wkNames=wkNames.filter(x=>x!==n);wkNames.unshift(n);wkNames=wkNames.slice(0,WK_MRU_MAX);wkSaveLocal()}
function lvRememberFrom(s){s=String(s||'').replace(/\s+/g,' ').trim().slice(0,80);if(!s)return;wkFroms=wkFroms.filter(x=>x!==s);wkFroms.unshift(s);wkFroms=wkFroms.slice(0,WK_FROM_MAX);wkSaveLocal()}
function lvSecFor(x){if(!x||x.sc==='-')return null;const all=rtAllSecs();
  if(x.sc){const h=all.find(o=>o.sec.id===x.sc);if(h)return h}
  const k=nameKey(x.n);return all.find(o=>wkNorm(o.sec.w).some(g=>g.n.some(n=>nameKey(n)===k)))||null}
function lvResolveSec(list){return lvNorm(list).map(x=>{const h=lvSecFor(x);if(h)return {...x,sc:h.sec.id,scn:h.sec.n};
  if(x.sc&&x.sc!=='-'&&x.scn)return x;const y={...x};if(y.sc!=='-'){delete y.sc}delete y.scn;return y})}
function lvSnapshotFromForm(){return {wkLeave:lvResolveSec(wkLeave),wkObs:obsNorm(wkObs)}}
function lvPickNames(except){const skip=new Set((except||[]).map(wkCleanName).filter(Boolean));
  const out=[];const add=n=>{n=wkCleanName(n);if(!n||skip.has(n)||out.includes(n))return;out.push(n)};
  wkSubs.forEach(add);wkNames.forEach(add);return out.slice(0,12)}
function lvPlaces(){const ids=typeof rgIds==='function'?rgIds():[];const out=[];
  (typeof rtRoutes!=='undefined'?rtRoutes:[]).forEach(r=>{if(ids.length&&!ids.includes(r.id))return;(r.places||[]).forEach(p=>{if(p&&p.id)out.push({i:p.id,n:p.n||p.id,rn:r.name||''})})});
  return out}
function obsPlaceName(e,pid){if(!pid)return '';
  const g=e&&e.routeGrid,rs=g&&Array.isArray(g.routes)?g.routes:[];
  for(const R of rs){const hit=(R.p||R.places||[]).find(x=>x&&(x.i||x.id)===pid);if(hit)return hit.n||pid}
  const pl=(typeof rtRoutes!=='undefined'?rtRoutes:[]).flatMap(r=>r.places||[]).find(x=>x.id===pid);
  return (pl&&pl.n)||pid}
function obsForPlace(e,pid){return obsNorm(e&&e.wkObs).filter(o=>o.p===pid)}
function obsCaption(e,pid){const L=obsForPlace(e,pid);return L.length?L.map(o=>`<span class="rg-obs">തടസ്സം: ${unoteT(o.t)}</span>`).join(''):''}
function lvPills(key,arr,kind){return (arr||[]).map(n=>`<span class="lv-pill">${esc(n)}<button type="button" data-lvx="${esc(key)}" data-lvk="${kind}" data-n="${esc(n)}" aria-label="നീക്കം ചെയ്യുക">×</button></span>`).join('')}
function lvRender(){const wrap=$('#fLeaveWrap'),box=$('#fLeaveList');if(!wrap||!box)return;
  const crewP=lvCrewPeople();const secP=[];rtAllSecs().forEach(o=>wkNorm(o.sec.w).forEach(g=>g.n.forEach(n=>{if(!crewP.some(p=>nameKey(p.n)===nameKey(n))&&!secP.some(p=>nameKey(p.n)===nameKey(n)))secP.push({r:g.r,n})})));
  const people=crewP.concat(secP);const extra=lvNorm(wkLeave).filter(x=>!people.some(p=>lvKey(p.r,p.n)===lvKey(x.r,x.n)));
  const hasSecs=rtAllSecs().length>0;
  const rows=people.concat(extra);const cur=new Map(lvNorm(wkLeave).map(x=>[lvKey(x.r,x.n),x]));
  wrap.hidden=false;
  let peopleH=rows.length?rows.map(p=>{const rec=cur.get(lvKey(p.r,p.n));const on=!!rec;const k=rec&&rec.k||'';
    const key=lvKey(p.r,p.n);
    const sh=on?lvSecFor(rec):null;
    const secSel=on&&hasSecs?`<div class="lv-sec"><label class="lv-subh" for="lvsec-${esc(key)}">📍 ഏത് ഭാഗം <span class="en">(Route section)</span></label><select class="lv-in lv-secsel" id="lvsec-${esc(key)}" data-lvsec="${esc(key)}"><option value="">${sh&&!(rec.sc&&rec.sc!=='-')?'സ്വയം · '+esc(rtSecLabel(sh.R,sh.sec)):'സ്വയം – ഭാഗം കണ്ടില്ല (auto – none found)'}</option>${rtAllSecs().map(o=>`<option value="${esc(o.sec.id)}"${rec.sc===o.sec.id?' selected':''}>${esc(rtSecLabel(o.R,o.sec))}</option>`).join('')}<option value="-"${rec.sc==='-'?' selected':''}>ഭാഗത്തോട് ബന്ധിപ്പിക്കേണ്ട (No link)</option></select></div>`:'';
    const opts=on?`<div class="lv-opts">${secSel}
        <label class="lv-opt${k==='sub'?' on':''}"><input type="radio" name="lvk-${esc(key)}" data-lvkind="${esc(key)}" value="sub" ${k==='sub'?'checked':''}><span><b>പകരം ആളെ വിട്ടു</b> <span class="en">(Sent a replacement)</span></span></label>
        ${k==='sub'?`<div class="lv-pad">
          <div class="lv-chips">${lvPickNames([p.n,...(rec.subs||[])]).map(n=>`<button type="button" class="lv-chip" data-lvadd="${esc(key)}" data-lvk="sub" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <div class="lv-pills">${lvPills(key,rec.subs,'sub')}</div>
          <input type="text" class="lv-in" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പേര് ചേർക്കുക (Add name)" aria-label="പകരം ആളുടെ പേര്" enterkeyhint="done" data-lvaddin="${esc(key)}" data-lvk="sub">
        </div>`:''}
        <label class="lv-opt${k==='none'?' on':''}"><input type="radio" name="lvk-${esc(key)}" data-lvkind="${esc(key)}" value="none" ${k==='none'?'checked':''}><span><b>പകരം ആരെയും വിട്ടില്ല</b> <span class="en">(No replacement)</span></span></label>
        ${k==='none'?`<div class="lv-nrw"><label class="lv-subh">പകരം ക്രമീകരിക്കാൻ കഴിയാത്തതിന്റെ കാരണം <span class="en">(Reason – optional)</span></label><select class="lv-in" data-lvnr="${esc(key)}"><option value="">— (ഒന്നുമില്ല · none) —</option><option value="same"${rec.nr==='same'?' selected':''}>${esc(NR_PRESETS.same)}</option><option value="urgent"${rec.nr==='urgent'?' selected':''}>${esc(NR_PRESETS.urgent)}</option><option value="other"${rec.nr==='other'?' selected':''}>മറ്റ് കാരണം (Other reason)</option></select>${rec.nr==='other'?`<input type="text" class="lv-in" lang="ml" maxlength="200" data-lvnrt="${esc(key)}" value="${esc(rec.nrt||'')}" placeholder="കാരണം എഴുതുക (Type the reason)">`:''}</div>`:''}
        <label class="lv-opt${k==='nbr'?' on':''}"><input type="radio" name="lvk-${esc(key)}" data-lvkind="${esc(key)}" value="nbr" ${k==='nbr'?'checked':''}><span><b>കവർ ചെയ്തു</b> – തൊട്ടടുത്ത റൂട്ടിലെ ജോലിക്കാർ സ്വന്തം ജോലി കഴിഞ്ഞ് ചെയ്തു <span class="en">(Covered by a neighbouring route after their own duty)</span></span></label>
        ${k==='nbr'?`<div class="lv-pad">
          <div class="lv-subh">പേരുകൾ <span class="en">(Names)</span></div>
          <div class="lv-chips">${lvPickNames([p.n,...(rec.nbr||[])]).map(n=>`<button type="button" class="lv-chip" data-lvadd="${esc(key)}" data-lvk="nbr" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <div class="lv-pills">${lvPills(key,rec.nbr,'nbr')}</div>
          <input type="text" class="lv-in" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പേര് ചേർക്കുക (Add name)" enterkeyhint="done" data-lvaddin="${esc(key)}" data-lvk="nbr">
          <div class="lv-subh">ഏത് റൂട്ട് / ഭാഗം <span class="en">(Which route / area)</span></div>
          <div class="lv-chips">${(wkFroms||[]).filter(s=>s!==rec.from).slice(0,8).map(s=>`<button type="button" class="lv-chip" data-lvfromchip="${esc(key)}" data-n="${esc(s)}">${esc(s)}</button>`).join('')}</div>
          <input type="text" class="lv-in" lang="ml" maxlength="80" placeholder="ഉദാ. സെക്രട്ടേറിയറ്റ് റോഡ്" data-lvfrom="${esc(key)}" value="${esc(rec.from||'')}">
          <div class="lv-subh">ഏകദേശം സമയം <span class="en">(Approximate time)</span></div>
          <input type="text" class="lv-in" lang="ml" maxlength="24" placeholder="ഉദാ. 10:30" inputmode="numeric" data-lvat="${esc(key)}" value="${esc(rec.at||'')}">
        </div>`:''}
      </div>`:'';
    return `<div class="lv-item${on?' open':''}" data-lvkey="${esc(key)}">
      <label class="lv-row"><input type="checkbox" data-lvtog="${esc(key)}" ${on?'checked':''}><span class="lv-who"><b>${esc(p.n)}</b><small>${esc(wkRoleLabel(p.r))}${sh?' · 📍 '+esc(sh.sec.n):''}</small></span></label>
      ${opts}
    </div>`}).join(''):'';
  if(!rows.length){
    const sug=lvSuggestPeople();
    peopleH=`<p class="hint lv-empty">സ്ഥിരം ജോലിക്കാരില്ല. താഴെ പേര് ചേർക്കുക, അല്ലെങ്കിൽ ക്രമീകരണത്തിൽ ചേർക്കുക. <span class="en">(No regular crew yet. Add a name below, or in Settings.)</span></p>`+(sug.length?`<div class="lv-sug"><div class="lv-subh">ഈയിടെ ഉപയോഗിച്ച പേരുകൾ <span class="en">(Recently used on photos)</span></div><div class="lv-chips">${sug.map(s=>`<button type="button" class="lv-chip" data-lvsug="${esc(s.n)}" data-r="${esc(s.r)}">${esc(s.n)}</button>`).join('')}</div></div>`:'')}
  const addH=`<div class="lv-add">
      <button type="button" class="lv-add-tog" id="lvAddTog">＋ പേര് ചേർക്കുക <span class="en">(Add a name)</span></button>
      <div class="lv-add-box" id="lvAddBox"${lvAddOpen?'':' hidden'}>
        <input type="text" class="lv-in" id="lvAddName" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പേര് (Name)" enterkeyhint="done" autocomplete="off" value="${esc(lvAddDraft.n||'')}">
        <div class="lv-add-roles">${WK_PRESET.map((r,i)=>`<label class="lv-opt"><input type="radio" name="lvAddRole" value="${esc(r)}" ${(lvAddDraft.r?lvAddDraft.r===r:i===0)?'checked':''}><span>${esc(wkRoleLabel(r))}</span></label>`).join('')}</div>
        <div class="lv-add-acts">
          <button type="button" class="btn sm" id="lvAddCrew">＋ സ്ഥിരം ലിസ്റ്റിൽ ചേർക്കുക <span class="en">(Save to regular crew)</span></button>
          <button type="button" class="btn out sm" id="lvAddOnce">ലീവ് · ഇന്ന് മാത്രം <span class="en">(On leave today only)</span></button>
        </div>
      </div>
      <button type="button" class="lv-link" id="lvOpenCrew">👷 സ്ഥിരം ജോലിക്കാരുടെ ലിസ്റ്റ് തുറക്കുക <span class="en">(Open regular crew)</span></button>
    </div>`;
  const notes=obsNorm(wkObs);const places=lvPlaces();
  const obsH=`<div class="obs-box">
    <div class="lv-h obs-h">തടസ്സം / കുറിപ്പ് <span class="en">(Obstruction / note – optional)</span></div>
    ${notes.map((o,i)=>{const pn=o.p?((places.find(x=>x.i===o.p)||{}).n||o.p):'';return `<div class="obs-row"><p>${esc(o.t)}${pn?` <small>· ${esc(pn)}</small>`:''}</p><button type="button" class="lv-x" data-obsx="${i}" aria-label="നീക്കം ചെയ്യുക">×</button></div>`}).join('')}
    ${notes.length<OBS_MAX?`<div class="lv-chips obs-chips">${OBS_CHIPS.map(t=>`<button type="button" class="lv-chip obs-chip${obsDraft.chip===t?' on':''}" data-obschip="${esc(t)}" aria-pressed="${obsDraft.chip===t?'true':'false'}">${obsDraft.chip===t?'✓ ':''}${esc(t)}</button>`).join('')}</div>
      <textarea class="lv-in obs-ta" id="obsText" lang="ml" maxlength="${OBS_LEN}" rows="2" placeholder="കുറിപ്പ് എഴുതുക (Write a note)">${esc(obsDraft.t||'')}</textarea>
      ${places.length?`<label class="obs-pl"><span>സ്ഥലം (ഐച്ഛികം) <span class="en">(Place, optional)</span></span>
        <select id="obsPlace"><option value="">—</option>${places.map(p=>`<option value="${esc(p.i)}">${esc(p.n)}${p.rn?' · '+esc(p.rn):''}</option>`).join('')}</select></label>`:''}
      <button type="button" class="btn out sm" id="obsAdd">➕ കുറിപ്പ് ചേർക്കുക <span class="en">(Add note)</span></button>`:''}
  </div>`;
  box.innerHTML=peopleH+addH+obsH;
  if(obsDraft.p&&$('#obsPlace'))$('#obsPlace').value=obsDraft.p}
function lvGet(key){return wkLeave.find(x=>lvKey(x.r,x.n)===key)}
function lvSet(key,patch){const [r,n]=String(key||'').split('\t');if(!r||!n)return;
  const k=lvKey(r,n);let rec=wkLeave.find(x=>lvKey(x.r,x.n)===k);
  if(patch===false){wkLeave=wkLeave.filter(x=>lvKey(x.r,x.n)!==k);lvRender();if(typeof rgRender==='function')rgRender();persistDraft();return}
  if(!rec){rec={r,n,k:'',subs:[],nbr:[],from:'',at:'',none:false};wkLeave=wkLeave.concat([rec])}
  if(patch&&typeof patch==='object'){
    if(patch.k){rec.k=patch.k;rec.none=rec.k==='none';if(rec.k!=='sub')rec.subs=[];if(rec.k!=='nbr'){rec.nbr=[];rec.from='';rec.at=''}}
    if('subs' in patch){rec.subs=lvNames(patch.subs);rec.k='sub';rec.none=false}
    if('add' in patch){const list=patch.as==='nbr'?'nbr':'subs';rec.k=patch.as==='nbr'?'nbr':'sub';rec.none=false;rec[list]=lvNames((rec[list]||[]).concat([patch.add]));if(patch.add)lvRemember(patch.add)}
    if('rm' in patch){const list=patch.as==='nbr'?'nbr':'subs';rec[list]=(rec[list]||[]).filter(x=>x!==patch.rm)}
    if('from' in patch){rec.from=String(patch.from||'').replace(/\s+/g,' ').trim().slice(0,80);rec.k='nbr';rec.none=false;if(rec.from)lvRememberFrom(rec.from)}
    if('at' in patch){rec.at=String(patch.at||'').replace(/\s+/g,' ').trim().slice(0,24);rec.k='nbr';rec.none=false}
    if('nr' in patch){if(patch.nr==='same'||patch.nr==='urgent'||patch.nr==='other')rec.nr=patch.nr;else delete rec.nr;if(rec.nr!=='other')delete rec.nrt}
    if('nrt' in patch){const t=String(patch.nrt||'').replace(/\s+/g,' ').trim().slice(0,200);if(t)rec.nrt=t;else delete rec.nrt}
    if('sc' in patch){if(patch.sc)rec.sc=String(patch.sc).slice(0,24);else delete rec.sc;delete rec.scn}
    if(patch.none||patch.k==='none'){rec.k='none';rec.none=true;rec.subs=[];rec.nbr=[];rec.from='';rec.at='';rec.sub=''}
  }
  wkLeave=lvNorm(wkLeave);lvRender();if(typeof rgRender==='function')rgRender();if(typeof rpRefreshCounts==='function')rpRefreshCounts();persistDraft()}
function obsAdd(t,p){t=String(t||'').replace(/\s+/g,' ').trim().slice(0,OBS_LEN);if(!t)return;const pl=String(p||'').trim().slice(0,40);
  wkObs=obsNorm(wkObs.concat([pl?{t,p:pl}:{t}]));lvRender();persistDraft()}
function initLvUi(){if(initLvUi.ok)return;const wrap=$('#fLeaveWrap');if(!wrap)return;initLvUi.ok=1;
  wrap.addEventListener('change',ev=>{
    const tog=ev.target.closest&&ev.target.closest('[data-lvtog]');if(tog){lvSet(tog.dataset.lvtog,tog.checked?{}:false);return}
    const scs=ev.target.closest&&ev.target.closest('[data-lvsec]');if(scs){lvSet(scs.dataset.lvsec,{sc:scs.value});return}
    const kind=ev.target.closest&&ev.target.closest('[data-lvkind]');if(kind&&ev.target.value){lvSet(kind.dataset.lvkind,{k:ev.target.value});return}
    const nrs=ev.target.closest&&ev.target.closest('[data-lvnr]');if(nrs){lvSet(nrs.dataset.lvnr,{nr:nrs.value});return}
  });
  wrap.addEventListener('click',ev=>{
    const chip=ev.target.closest&&ev.target.closest('[data-lvadd]');if(chip){lvSet(chip.dataset.lvadd,{add:chip.dataset.n,as:chip.dataset.lvk});return}
    const x=ev.target.closest&&ev.target.closest('[data-lvx]');if(x){lvSet(x.dataset.lvx,{rm:x.dataset.n,as:x.dataset.lvk});return}
    const fc=ev.target.closest&&ev.target.closest('[data-lvfromchip]');if(fc){lvSet(fc.dataset.lvfromchip,{from:fc.dataset.n});return}
    const oc=ev.target.closest&&ev.target.closest('[data-obschip]');if(oc){obsToggleChip(oc.dataset.obschip);return}
    const ox=ev.target.closest&&ev.target.closest('[data-obsx]');if(ox){wkObs=obsNorm(wkObs).filter((_,i)=>i!==+ox.dataset.obsx);lvRender();persistDraft();return}
    if(ev.target.closest&&ev.target.closest('#obsAdd')){const txt=($('#obsText')||{}).value,pl=($('#obsPlace')||{}).value;obsDraft={t:'',p:'',chip:''};obsAdd(txt,pl);return}
    if(ev.target.closest&&ev.target.closest('#lvAddTog')){const box=$('#lvAddBox');if(box){box.hidden=!box.hidden;lvAddOpen=!box.hidden;if(lvAddOpen){const inp=$('#lvAddName');if(inp)inp.focus()}}return}
    const sug=ev.target.closest&&ev.target.closest('[data-lvsug]');if(sug){const box=$('#lvAddBox');if(box)box.hidden=false;const inp=$('#lvAddName');if(inp){inp.value=sug.dataset.lvsug;inp.focus()}
      const r=sug.dataset.r;if(r){const rad=[...document.querySelectorAll('#fLeaveWrap input[name=lvAddRole]')].find(x=>x.value===r);if(rad)rad.checked=true}return}
    if(ev.target.closest&&ev.target.closest('#lvAddCrew')){const a=lvReadAdd();lvAddPerson(a.n,a.r,false);return}
    if(ev.target.closest&&ev.target.closest('#lvAddOnce')){const a=lvReadAdd();lvAddPerson(a.n,a.r,true);return}
    if(ev.target.closest&&ev.target.closest('#lvOpenCrew')){lvOpenCrewSheet();return}
  });
  wrap.addEventListener('keydown',ev=>{
    if(ev.key!=='Enter'||ev.shiftKey)return;
    const inp=ev.target.closest&&ev.target.closest('[data-lvaddin]');
    if(inp){ev.preventDefault();const n=wkCleanName(inp.value);if(n)lvSet(inp.dataset.lvaddin,{add:n,as:inp.dataset.lvk});return}
    if(ev.target&&ev.target.id==='lvAddName'){ev.preventDefault();const a=lvReadAdd();lvAddPerson(a.n,a.r,false);return}
    if(ev.target&&ev.target.id==='obsText'){ev.preventDefault();const txt=ev.target.value,pl=($('#obsPlace')||{}).value;obsDraft={t:'',p:'',chip:''};obsAdd(txt,pl)}
    const sin=ev.target.closest&&ev.target.closest('[data-lvsheetin]');if(sin){ev.preventDefault();const rec=wkCrew[+sin.dataset.lvsheetin],n=wkCleanName(sin.value);if(rec&&n){wkPinName(rec.r,n,true);sin.value='';lvPaintCrewSheet()}}
  });
  wrap.addEventListener('input',ev=>{
    if(ev.target&&ev.target.id==='obsText'){obsDraft.t=ev.target.value;if(obsDraft.chip&&obsDraft.t!==obsDraft.chip)obsDraft.chip='';
      const hit=OBS_CHIPS.find(c=>c===obsDraft.t);if(hit)obsDraft.chip=hit;obsPaintChips()}
  });
  wrap.addEventListener('focusout',ev=>{
    const addInp=ev.target&&(ev.target.id==='lvAddName'||(ev.target.name==='lvAddRole'));
    if(addInp){const box=$('#lvAddBox');const nxt=ev.relatedTarget;
      if(nxt&&(nxt.id==='lvAddOnce'||(nxt.closest&&nxt.closest('#lvAddOnce'))))return;
      if(nxt&&(nxt.id==='lvAddCrew'||(nxt.closest&&nxt.closest('#lvAddCrew'))))return;
      if(box&&nxt&&box.contains(nxt))return;
      setTimeout(()=>{const a=document.activeElement;const box2=$('#lvAddBox');if(a&&box2&&box2.contains(a))return;if(a&&(a.id==='lvAddOnce'||(a.closest&&a.closest('#lvAddOnce'))))return;lvCommitAddBox()},0)}
  },true);
  wrap.addEventListener('focusout',ev=>{
    const f=ev.target.closest&&ev.target.closest('[data-lvfrom]');

    const nt=ev.target.closest&&ev.target.closest('[data-lvnrt]');
    if(nt){const rec=lvGet(nt.dataset.lvnrt);if((rec&&rec.nrt||'')!==nt.value.trim())lvSet(nt.dataset.lvnrt,{nrt:nt.value});return}
    if(f){const rec=lvGet(f.dataset.lvfrom);if((rec&&rec.from||'')!==f.value)lvSet(f.dataset.lvfrom,{from:f.value});return}
    const tm=ev.target.closest&&ev.target.closest('[data-lvat]');
    if(tm){const rec=lvGet(tm.dataset.lvat);if((rec&&rec.at||'')!==tm.value)lvSet(tm.dataset.lvat,{at:tm.value})}
  })}
/* v95: optional reason for 'no replacement' (neutral wording). Stored on the leave record as nr (preset key) and, for a custom reason, nrt (text). Absent on old entries. */
const NR_PRESETS={same:'ഒരേ ദിവസം ഓഫീസിലെ കൂടുതൽ ജീവനക്കാർ അവധിയിലായിരുന്നതിനാൽ പകരം ക്രമീകരണം സാധ്യമായില്ല',urgent:'മറ്റ് അടിയന്തര ജോലികൾക്കായി ജീവനക്കാരെ നിയോഗിച്ചിരുന്നതിനാൽ'};
const nrText=x=>{if(!x||x.k!=='none')return '';if(x.nr==='other')return String(x.nrt||'').trim();return NR_PRESETS[x.nr]||''};
const nrNoteHTML=x=>{const t=nrText(x);return t?`<span class="lv-nrn"><i>കാരണം (Reason):</i> ${x.nr==='other'?unoteT(t):esc(t)}</span>`:''};
function lvPDFHTML(e){const L=lvNorm(e&&e.wkLeave),O=obsNorm(e&&e.wkObs);if(!L.length&&!O.length)return '';
  const secT=x=>x.scn&&x.sc!=='-'?` <i class="lv-pdf-sc">· ഭാഗം: ${esc(x.scn)}</i>`:'';
  const row=x=>{
    if(x.k==='nbr'){const who=(x.nbr||[]).join(', ')||'—';const bits=[who?`<b>${esc(who)}</b>`:'',x.from?esc(x.from):'',x.at?`~${esc(x.at)}`:''].filter(Boolean).join(' · ');
      return `<div class="lv-pdf-r"><span class="lv-pdf-who"><b>${esc(x.n)}</b> <i>${esc(wkRoleLabel(x.r))}</i>${secT(x)}</span><span class="lv-pdf-s">കവർ ചെയ്തു <i>Covered</i>: ${bits}</span></div>`}
    if(x.k==='sub'||(x.subs&&x.subs.length)||x.sub){const who=(x.subs&&x.subs.length?x.subs.join(', '):x.sub)||'—';
      return `<div class="lv-pdf-r"><span class="lv-pdf-who"><b>${esc(x.n)}</b> <i>${esc(wkRoleLabel(x.r))}</i>${secT(x)}</span><span class="lv-pdf-s">പകരം ആളെ വിട്ടു: <b>${esc(who)}</b> <i>Replacement</i></span></div>`}
    return `<div class="lv-pdf-r"><span class="lv-pdf-who"><b>${esc(x.n)}</b> <i>${esc(wkRoleLabel(x.r))}</i>${secT(x)}</span><span class="lv-pdf-s">പകരം ആരെയും വിട്ടില്ല <i>No replacement</i>${nrNoteHTML(x)}</span></div>`};
  const notes=O.length?`<div class="obs-pdf"><div class="lv-pdf-h">തടസ്സം / കുറിപ്പ് <i>Obstruction / note</i></div>${O.map(o=>`<div class="lv-pdf-r"><span>${unoteT(o.t)}</span>${o.p?`<i class="obs-pln">${esc(obsPlaceName(e,o.p))}</i>`:''}</div>`).join('')}</div>`:'';
  const head=L.length?`<div class="lv-pdf-h">ലീവ് / പകരം / കവർ <i>Leave / cover</i> · ${L.length}</div>${L.map(row).join('')}`:'';
  return `<div class="lv-pdf">${head}${notes}</div>`}


function wkMarkedCount(){return wkPrefill().reduce((n,x)=>n+x.n.length,0)}
function wkLoadLocal(){swLoadTitlesLocal();rgLoadTxtLocal();wkNames=[];wkRoles=[];wkCrew=wkEmptyCrew();wkSubs=[];wkFroms=[];wkDirty=false;try{const j=JSON.parse(localStorage.getItem(wkKey('mru'))||'null');
  if(j){wkNames=(j.names||[]).map(wkCleanName).filter(Boolean).slice(0,WK_MRU_MAX);
    wkRoles=(j.roles||[]).map(wkCleanRole).filter(Boolean).filter(r=>!WK_PRESET.includes(r)).slice(0,WK_CROLE_MAX);
    wkSubs=(j.subs||[]).map(wkCleanName).filter(Boolean).slice(0,WK_SUBS_MAX);
    wkFroms=(j.froms||[]).map(s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,80)).filter(Boolean).slice(0,WK_FROM_MAX);
    if(j.crew)wkCrew=wkNormCrew(j.crew);wkDirty=!!j.dirty}}catch(e){}}
function wkSaveLocal(){try{localStorage.setItem(wkKey('mru'),JSON.stringify({names:wkNames,roles:wkRoles,crew:wkCrew,subs:wkSubs,froms:wkFroms,dirty:wkDirty,at:Date.now()}))}catch(e){}}
async function wkLoad(){wkLoadLocal();wkLoaded=me&&me.uid||'';
  if(typeof renderWkCrew==='function')renderWkCrew();
  try{if(!me||!me.uid)return;const s=await getDoc(doc(db,'users',me.uid,'prefs','wk'));
    if(wkDirty){await wkPush();if(typeof renderWkCrew==='function')renderWkCrew();return}
    if(s.exists()){const d=s.data()||{};wkNames=(d.names||[]).map(wkCleanName).filter(Boolean).slice(0,WK_MRU_MAX);
      wkRoles=(d.roles||[]).map(wkCleanRole).filter(Boolean).filter(r=>!WK_PRESET.includes(r)).slice(0,WK_CROLE_MAX);
      if(Array.isArray(d.crew))wkCrew=wkNormCrew(d.crew);if(typeof d.rgn==='string')rgTxtN=d.rgn.slice(0,RG_TXT_MAX);if(Array.isArray(d.swh)){swTitles=d.swh.map(swCleanTitle).filter(Boolean).slice(0,SW_MRU_MAX);swSaveTitlesLocal()}rgSaveTxtLocal();wkSaveLocal()}
    if(typeof renderWkCrew==='function')renderWkCrew()}catch(e){console.warn('wkLoad',e&&e.code);if(typeof renderWkCrew==='function')renderWkCrew()}}
function wkPush(){if(!me||!me.uid)return Promise.resolve();wkDirty=true;wkSaveLocal();
  return setDoc(doc(db,'users',me.uid,'prefs','wk'),{names:wkNames.slice(0,WK_MRU_MAX),roles:wkRoles.slice(0,WK_CROLE_MAX),crew:wkNormCrew(wkCrew),...(rgTxtN?{rgn:rgTxtN}:{}),...(swTitles.length?{swh:swTitles.slice(0,SW_MRU_MAX)}:{}),updatedAt:serverTimestamp()})
    .then(()=>{wkDirty=false;wkSaveLocal()}).catch(e=>{console.warn('wkPush',e)})}
function wkRemember(list){const items=wkNorm(list);if(!items.length)return;
  items.forEach(x=>{if(!WK_PRESET.includes(x.r)){wkRoles=wkRoles.filter(r=>r!==x.r);wkRoles.unshift(x.r);wkRoles=wkRoles.slice(0,WK_CROLE_MAX)}
    x.n.forEach(n=>{wkNames=wkNames.filter(y=>y!==n);wkNames.unshift(n)})});
  wkNames=wkNames.slice(0,WK_MRU_MAX);wkDirty=true;wkSaveLocal();void wkPush()}
function wkAddName(p,role,name){const r=wkCleanRole(role),n=wkCleanName(name);if(!p||!r||!n)return false;
  const cur=wkOf(p);let rec=cur.find(x=>x.r===r);
  if(!rec){if(cur.length>=WK_ROLES_MAX)return false;rec={r,n:[]};cur.push(rec)}
  if(rec.n.includes(n))return true;if(rec.n.length>=WK_NAMES_MAX)return false;rec.n.push(n);p.wk=cur;return true}
function wkRemoveName(p,role,name){if(!p)return;p.wk=wkOf(p).map(x=>x.r!==role?x:{r:x.r,n:x.n.filter(n=>n!==name)}).filter(x=>x.n.length)}
function wkCommitPending(){let n=0;
  if(typeof lvCommitPending==='function')n+=lvCommitPending();
  document.querySelectorAll('#v-new input.wk-in, #wkSheet input.wk-in').forEach(inp=>{
    const v=inp.value&&inp.value.trim();if(!v)return;
    const id=inp.dataset.wkid,r=inp.dataset.r,p=curPhotos.find(x=>x.id===id);if(!p)return;
    const clean=wkCleanName(v);if(!clean)return;
    if(wkAddName(p,r,clean)){inp.value='';wkRemember([{r,n:[clean]}]);n++}
  });return n}
function wkPinName(role,name,on){const r=wkCleanRole(role),n=wkCleanName(name);if(!r||!n)return;
  wkCrew=wkNormCrew(wkCrew);let rec=wkCrew.find(x=>x.r===r);
  if(!rec){if(wkCrew.length>=20)return toast('⚠️ പരമാവധി ജോലികൾ (Limit reached)');rec={r,n:[]};wkCrew.push(rec)}
  let it=rec.n.find(x=>x.n===n);if(!it){if(rec.n.length>=16)return toast('⚠️ പരമാവധി പേരുകൾ (Name limit)');it={n,on:on!==false};rec.n.push(it)}
  else if(on!=null)it.on=!!on;if(!WK_PRESET.includes(r)){wkRoles=wkRoles.filter(x=>x!==r);wkRoles.unshift(r);wkRoles=wkRoles.slice(0,WK_CROLE_MAX)}
  wkRemember([{r,n:[n]}]);wkDirty=true;wkSaveLocal();void wkPush();if(typeof renderWkCrew==='function')renderWkCrew()}
function wkPinRole(role){const r=wkCleanRole(role);if(!r)return;wkCrew=wkNormCrew(wkCrew);if(!wkCrew.some(x=>x.r===r)){if(wkCrew.length>=20)return toast('⚠️ പരമാവധി ജോലികൾ (Limit reached)');wkCrew.push({r,n:[]})}
  if(!WK_PRESET.includes(r)){wkRoles=wkRoles.filter(x=>x!==r);wkRoles.unshift(r);wkRoles=wkRoles.slice(0,WK_CROLE_MAX)}
  wkDirty=true;wkSaveLocal();void wkPush();renderWkCrew();toast('⭐ സ്ഥിരമാക്കി (Saved as default)')}
function wkApplyDefaultsToEntry(){const def=wkPrefill();if(!def.length)return toast('⚠️ സ്ഥിരം പേരുകളില്ല. ക്രമീകരണത്തിൽ ടിക്ക് ചെയ്യുക. (No default names marked – tick them in Settings)');
  let n=0;wkWorkLive().forEach(p=>{def.forEach(x=>x.n.forEach(nm=>{if(wkAddName(p,x.r,nm))n++}))});
  if(n){renderFormPhotos();persistDraft();toast('✓ സ്ഥിരം പേരുകൾ ഫോട്ടോകളിൽ ചേർത്തു (Default names added to photos)')}else toast('✓ ഫോട്ടോകളിൽ സ്ഥിരം പേരുകൾ ഉണ്ട് (Photos already have the default names)')}
function wkCrewBoxHTML(list,e){const items=wkNorm(list);if(!items.length)return '';const mainC=String((e&&e.workerName)||'').trim();
  return `<div class="wk-crewbox wk-pack"><div class="wk-crew-h">ജോലി ചെയ്തവർ <i>Workers</i></div>${items.map(x=>`<div class="wk-crew-r"><b>${esc(x.r)}</b><span>${esc((e?canonNames(x.n,mainC):x.n).join(', '))}</span></div>`).join('')}</div>`}
function phFullSrc(p){return (p&&(p.url||p.data||p.inline||p.src))||''}
function wkWorkLive(){return curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind))}
function wkFlatNames(p){const ns=[];wkOf(p).forEach(x=>(x.n||[]).forEach(n=>{if(n&&!ns.includes(n))ns.push(n)}));return ns}
function wkBadgeHTML(p){if(!p||isTeamKind(p.kind)||grpPhoto(p,editing))return '';const ns=owGenPhoto(p,editing)?owNames(p):wkFlatNames(p),ok=ns.length>0;
  const t=ok?(ns.slice(0,2).join(', ')+(ns.length>2?' +'+(ns.length-2):'')):'പേര് ചേർത്തിട്ടില്ല';
  return `<button type="button" class="wk-badge ${ok?'ok':'miss'}" data-wksheet="${p.id}" aria-label="${esc(ok?'ജോലിക്കാർ: '+ns.join(', '):'പേര് ചേർത്തിട്ടില്ല')}"><span>👷 ${esc(t)}</span></button>`}
function wkPhotosOfRoute(rid){const R=rtRoutes.find(r=>r.id===rid);const ids=new Set((R&&R.places||[]).map(x=>x.id));
  const swIds=new Set(swItems.filter(it=>it.rid===rid).map(it=>it.id));
  return wkWorkLive().filter(p=>(p.rp&&ids.has(p.rp)&&!p.sw)||(p.sw&&swIds.has(p.sw)))}
function wkPhotosOfCat(cat){return wkWorkLive().filter(p=>!isRouteKind(p.kind)&&!p.sw&&((cat==='__uncat')?!phCatOf(p):phCatOf(p)===cat))}
function wkSumPill(list,key){const m=(list||[]).length;if(!m)return '';const n=list.filter(p=>wkHas(p.wk)).length;
  return `<button type="button" class="wk-sumpill${n<m?' miss':''}" data-wkmiss="${esc(key)}">👷 പേരുകൾ ചേർത്തത് <b>${n}</b> / <b>${m}</b></button>`}
function wkPlaceLabel(p){if(!p)return '';
  if(p.sw){const it=swItems.find(x=>x.id===p.sw);const pn=p.rp?(typeof rpPlaceName==='function'?rpPlaceName(p.rp):p.rp):'';
    return ((it&&it.title)||'പ്രത്യേക ജോലി')+(pn?' · '+pn:'')}
  if(p.rp&&typeof rpPlaceName==='function')return rpPlaceName(p.rp)||'';
  return ''}
let wkSheetId='',wkSheetPushed=false,wkMissCursor={};
function wkSheetHTML(p){const src=phFullSrc(p)||p.thumb||p.src||'';const place=wkPlaceLabel(p)||'ഫോട്ടോ';
  return `<div class="wk-sheet-prev">${src?`<img src="${src}" alt="">`:''}<div><b id="wkSheetTitle">${esc(place)}</b><span>${esc(wkHas(p.wk)?wkText(p.wk):'പേര് ചേർത്തിട്ടില്ല')}</span></div></div>${wkBlockHTML(p)}`}
function wkFitSheet(){const box=document.querySelector('#wkSheet .wk-sheet-box');if(!box)return;
  const vv=window.visualViewport;const kh=vv?Math.max(0,window.innerHeight-(vv.height+vv.offsetTop)):0;
  box.style.maxHeight=Math.max(240,(vv?vv.height:window.innerHeight)-12)+'px'}
function wkOpenSheet(id,fromPop){const p=curPhotos.find(x=>x.id===id&&!x.removed);if(!p)return;
  wkSheetId=id;const el=$('#wkSheet'),body=$('#wkSheetBody');if(!el||!body)return;
  body.innerHTML=wkSheetHTML(p);el.hidden=false;el.classList.add('show');document.body.classList.add('wk-sheet-on');
  wkFitSheet();
  if(!fromPop){try{if(wkSheetPushed)history.replaceState({wkSheet:id},'');else{history.pushState({wkSheet:id},'');wkSheetPushed=true}}catch(e){}}
  const inp=body.querySelector('.wk-in');if(inp){wkFocus={id,r:inp.dataset.r};/* don't auto-focus so the keyboard does not cover the sheet on open */}}
function wkCloseSheet(fromPop){if(typeof wkCommitPending==='function')wkCommitPending();
  const el=$('#wkSheet');const open=el&&el.classList.contains('show');
  if(el){el.classList.remove('show');el.hidden=true}document.body.classList.remove('wk-sheet-on');
  const pushed=wkSheetPushed;wkSheetId='';wkSheetPushed=false;
  if(open){renderFormPhotos()}
  if(!fromPop&&pushed){try{history.back()}catch(e){}}}
function wkScrollToBadge(id){const th=document.querySelector(`button.wk-badge[data-wksheet="${id}"]`)||document.querySelector(`[data-wksheet="${id}"]`);if(!th)return;
  const fix=()=>{th.scrollIntoView({block:'center',inline:'nearest'});
    const bar=document.querySelector('#v-new .savebar'),head=document.querySelector('#v-new .stepper,.appbar');
    const tr=th.getBoundingClientRect();const se=document.scrollingElement||document.documentElement;
    if(bar){const top=bar.getBoundingClientRect().top;if(tr.bottom>top-16)se.scrollTop+=(tr.bottom-(top-16))}
    if(head){const bot=head.getBoundingClientRect().bottom;const tr2=th.getBoundingClientRect();if(tr2.top<bot+8)se.scrollTop-=(bot+8-tr2.top)}}
  fix();requestAnimationFrame(fix)}
function wkCycleMissing(key){const list=key.startsWith('route:')?wkPhotosOfRoute(key.slice(6)):key.startsWith('cat:')?wkPhotosOfCat(key.slice(4)):[];
  const miss=list.filter(p=>!wkHas(p.wk));
  if(!miss.length){toast('✓ എല്ലാ ഫോട്ടോകളിലും പേരുണ്ട് (Every photo has names)');return}
  const i=(wkMissCursor[key]||0)%miss.length;wkMissCursor[key]=i+1;const p=miss[i];
  wkScrollToBadge(p.id);wkOpenSheet(p.id)}
function initWkSheetUi(){if(initWkSheetUi.ok)return;initWkSheetUi.ok=1;
  const el=$('#wkSheet');if(!el)return;
  el.addEventListener('click',ev=>{if(ev.target.closest('[data-wkclose], .wk-sheet-bd')){ev.preventDefault();wkCloseSheet();return}});
  const ok=$('#wkSheetOk');if(ok)ok.onclick=()=>wkCloseSheet();
  window.addEventListener('popstate',()=>{if(wkSheetId||($('#wkSheet')&&$('#wkSheet').classList.contains('show')))wkCloseSheet(true)});
  if(window.visualViewport){visualViewport.addEventListener('resize',wkFitSheet);visualViewport.addEventListener('scroll',wkFitSheet)}
  window.addEventListener('resize',wkFitSheet)}

function wkPrevOf(id){const a=wkWorkLive();const i=a.findIndex(p=>p.id===id);return i>0?a[i-1]:null}
function wkSamePlace(p){return p&&p.rp?wkWorkLive().filter(x=>x.id!==p.id&&x.rp===p.rp):[]}
function wkSameCat(p){const c=phCatOf(p);return c?wkWorkLive().filter(x=>x.id!==p.id&&phCatOf(x)===c):[]}
function wkRoutePlaces(p){const r=p&&p.rp&&typeof rtRouteOf==='function'?rtRouteOf(p.rp):null;return r&&Array.isArray(r.places)?r.places:[]}
function wkSameRoute(p){const ids=new Set(wkRoutePlaces(p).map(x=>x.id));if(!ids.size)return [];return wkWorkLive().filter(x=>x.id!==p.id&&!x.sw&&x.rp&&ids.has(x.rp))}
function wkShortRole(r){return r}
function wkCellText(list){return wkText(list)}
function wkDefaultRole(p){if(p&&wkFocus.id===p.id&&wkFocus.r)return wkFocus.r;
  const cur=wkOf(p||{});const open=WK_PRESET.find(r=>{const rec=cur.find(x=>x.r===r);return !rec||rec.n.length<WK_NAMES_MAX});return open||WK_PRESET[0]}
function wkAllUsed(p){return new Set(wkOf(p).flatMap(x=>x.n))}
function wkCapHTML(p,hide,e){if(grpPhoto(p,e))return '';const ow=owCapHTML(p,e);if(hide)return ow;if(owGenPhoto(p,e)){const ns=canonNames(owNames(p),String((e&&e.workerName)||'').trim());return ow+(ns.length?'<div class="wk-cap ow-wk">'+OW_ROLE+': '+esc(ns.join(', '))+'</div>':'')}const t=e?wkTextE(p&&p.wk,e):wkText(p&&p.wk);return ow+(t?`<div class="wk-cap">${esc(t)}</div>`:'')}
/* v99: auto-filled names (crew defaults / section team) are remembered per photo as p.wa (signature of what was filled in).
   A photo is 'auto' while its names still equal that fill; any manual change makes them the user's own names.
   wa is kept in the draft only – never written to the database (photo rules allow only the wk list). */
function wkAutoFill(list){const w=wkClone(list);return wkHas(w)?{wk:w,wa:wkSig(w)}:{wk:w}}
function wkIsAuto(p){return !!(p&&p.wa&&wkHas(p.wk)&&wkSig(p.wk)===p.wa)}
function wkMergeList(lists){return wkNorm([].concat(...(lists||[]).map(l=>wkNorm(l))))}
function wkSibKey(p){if(!p.sw&&owGenPhoto(p,editing))return 'ow:'+(phCatOf(p)||'');if(p.sw)return 'sw:'+p.sw;if(p.rp)return 'rp:'+p.rp;return 'c:'+(phCatOf(p)||'')}
/* names typed / picked on one photo also go to the other photos of the same place (or same category) that still carry only the automatic names */
function wkFillSiblings(only){const live=wkWorkLive().filter(p=>!grpPhoto(p,editing));const groups=new Map();
  live.forEach(p=>{const k=wkSibKey(p);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)});let n=0;
  groups.forEach(g=>{if(only&&!g.includes(only))return;const man=g.filter(p=>wkHas(p.wk)&&!wkIsAuto(p));if(!man.length)return;
    const src=only&&man.includes(only)?only:man[0];g.forEach(p=>{if(p!==src&&(wkIsAuto(p)||(p.sw&&!wkHas(p.wk)))){p.wk=wkClone(src.wk);p.wa=wkSig(p.wk);n++}})});/* v101: an empty special-job photo also takes the names picked on that job */
  return n}
/* v99: name picker right under every photo – one 'column' per role (Sweeper, Waste collected by); tap → saved-name list (crew list in Settings, same storage) */
let wkpState={id:'',r:'',edit:false};
function swRolesOfPhoto(p){const it=p&&p.sw?swItems.find(x=>x.id===p.sw):null;const base=swRolesFor(it&&it.w);wkOf(p).forEach(x=>{if(!base.includes(x.r))base.push(x.r)});return base}
function wkPickHTML(p){if(!p||isTeamKind(p.kind)||grpPhoto(p,editing))return '';if(owGenPhoto(p,editing))return owPickHTML(p);const cur=wkOf(p),auto=wkIsAuto(p);
  const rows=(p.sw?swRolesOfPhoto(p):WK_PRESET).map(r=>{const names=(cur.find(x=>x.r===r)||{n:[]}).n;
    const isCol=r==='മാലിന്യം വാരിയത്';
    const emptyLbl=isCol?'വാരിയില്ല / പേര് തിരഞ്ഞെടുക്കുക':'പേര് തിരഞ്ഞെടുക്കുക';
    const mine=wkpRoleNames(r),oth=wkpOtherNames(r).filter(n=>!mine.includes(n));
    const pool=[...new Set([...mine,...names,...oth])].slice(0,8);
    const chips=pool.map(n=>{const on=names.includes(n);return `<button type="button" class="wkp-qchip${on?' on':''}" data-wkq="${p.id}" data-r="${esc(r)}" data-n="${esc(n)}" aria-pressed="${on}">${on?'✓ ':''}${esc(n)}</button>`}).join('')
      +(isCol||names.length?`<button type="button" class="wkp-qchip none${!names.length?' on':''}" data-wkqclear="${p.id}" data-r="${esc(r)}">${isCol?'വാരിയില്ല / ആരുമില്ല':'ആരുമില്ല'}</button>`:'')
      +`<button type="button" class="wkp-qchip add" data-wkqadd="${p.id}" data-r="${esc(r)}">+ പുതിയ പേര്</button>`;
    return `<div class="wkp-r"><span class="wkp-l">${esc(r)}</span><button type="button" class="wkp-col${names.length?' on':''}${auto&&names.length?' auto':''}" data-wkpick="${p.id}" data-r="${esc(r)}" aria-label="${esc(r)} – പേര് തിരഞ്ഞെടുക്കുക"><span class="wkp-v">${names.length?esc(names.join(', ')):`<i>${emptyLbl}</i>`}</span><span class="wkp-car">▾</span></button><div class="wkp-qchips" role="group" aria-label="${esc(r)} – പെട്ടെന്ന് തിരഞ്ഞെടുക്കാൻ">${chips}</div></div>`}).join('');
  return `<div class="wkp" data-wkp="${p.id}">${rows}${auto?'<div class="wkp-auto">സ്വയം ചേർത്തത് (തൊട്ട് മാറ്റാം)</div>':''}</div>`}
function wkpRoleNames(r){const rec=wkNormCrew(wkCrew).find(x=>x.r===r);return rec?rec.n.map(i=>i.n):[]}
function wkpOtherNames(r){const own=new Set(wkpRoleNames(r)),out=[];const add=n=>{n=wkCleanName(n);if(n&&!own.has(n)&&!out.includes(n))out.push(n)};
  add(wkMeName());wkNormCrew(wkCrew).forEach(x=>{if(x.r!==r)x.n.forEach(i=>add(i.n))});(wkNames||[]).forEach(add);return out.slice(0,24)}
function wkpEl(){let s=$('#wkpSheet');if(s)return s;s=document.createElement('div');s.id='wkpSheet';s.className='wkp-sheet noprint';s.hidden=true;
  s.innerHTML='<div class="wkp-bd" data-wkpclose="1"></div><div class="wkp-box" role="dialog" aria-modal="true" aria-label="പേര് തിരഞ്ഞെടുക്കുക"><div id="wkpBody"></div></div>';document.body.appendChild(s);
  s.addEventListener('click',wkpClick);s.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target&&ev.target.id==='wkpNew'){ev.preventDefault();wkpAddName()}});return s}
function wkpOpen(id,r){if(typeof wkCommitPending==='function')wkCommitPending();wkpState={id,r:wkCleanRole(r)||WK_PRESET[0],edit:false};const s=wkpEl();wkpPaint();s.hidden=false;document.body.classList.add('wkp-open')}
function wkpClose(){const s=$('#wkpSheet');if(s)s.hidden=true;document.body.classList.remove('wkp-open');wkpState.edit=false}
function wkpPaint(){wkpEl();const b=$('#wkpBody');const p=curPhotos.find(x=>x.id===wkpState.id&&!x.removed);if(!p){wkpClose();return}const r=wkpState.r;const sel=(wkOf(p).find(x=>x.r===r)||{n:[]}).n;
  const place=wkPlaceLabel(p)||'ഫോട്ടോ';
  if(!wkpState.edit){const mine=wkpRoleNames(r),oth=wkpOtherNames(r).filter(n=>!mine.includes(n));const extra=sel.filter(n=>!mine.includes(n)&&!oth.includes(n));
    const opt=n=>`<button type="button" class="wkp-opt${sel.includes(n)?' on':''}" data-wkpn="${esc(n)}" aria-pressed="${sel.includes(n)}">${sel.includes(n)?'✓ ':''}${esc(n)}</button>`;
    b.innerHTML=`<div class="wkp-hd"><b>👷 ${esc(wkRoleLabel(r))}</b><span>${esc(place)}</span></div>
      <div class="wkp-sub">സേവ് ചെയ്ത പേരുകൾ <i>Saved names</i> – തൊട്ട് തിരഞ്ഞെടുക്കുക</div>
      <div class="wkp-list" id="wkpMine">${mine.map(opt).join('')+extra.map(opt).join('')||'<p class="hint" style="margin:4px 0">പേരുകൾ സേവ് ചെയ്തിട്ടില്ല – ✏️ അമർത്തി ചേർക്കുക <span class="en">(No saved names – tap ✏️ to add)</span></p>'}</div>
      ${oth.length?`<div class="wkp-sub">മറ്റ് പേരുകൾ <i>Other names</i></div><div class="wkp-list">${oth.map(opt).join('')}</div>`:''}
      <div class="wkp-acts"><button type="button" class="btn out sm" data-wkpedit="1">✏️ പേരുകൾ ചേർക്കുക / മാറ്റുക <small>(Edit saved names)</small></button>${sel.length||r==='മാലിന്യം വാരിയത്'?`<button type="button" class="btn out sm" data-wkpclear="1">× ${r==='മാലിന്യം വാരിയത്'?'വാരിയില്ല / ആരുമില്ല':'ഒഴിവാക്കുക'} <small>(Clear)</small></button>`:''}<button type="button" class="btn sm" data-wkpclose="1">✓ ശരി <small>(Done)</small></button></div>`}
  else{const mine=wkpRoleNames(r);
    b.innerHTML=`<div class="wkp-hd"><b>✏️ ${esc(wkRoleLabel(r))}</b><span>സേവ് ചെയ്ത പേരുകൾ <i>Saved names</i> – ചേർക്കുക, പേര് മാറ്റുക, നീക്കുക</span></div>
      <div class="wkp-ed" id="wkpEd">${mine.map(n=>`<div class="wkp-er"><input type="text" class="wkp-ren" lang="ml" maxlength="${WK_NAME_MAX}" data-old="${esc(n)}" value="${esc(n)}" aria-label="പേര് മാറ്റുക (Rename)"><button type="button" class="wkp-del" data-wkpdel="${esc(n)}" aria-label="നീക്കം ചെയ്യുക (Delete)">🗑️</button></div>`).join('')||'<p class="hint" style="margin:4px 0">ഇതുവരെ പേരുകളില്ല <span class="en">(No saved names yet)</span></p>'}</div>
      <div class="wkp-add"><input type="text" id="wkpNew" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പുതിയ പേര് (New name)" enterkeyhint="done"><button type="button" class="btn sm" data-wkpadd="1">➕ ചേർക്കുക</button></div>
      <div class="wkp-acts"><button type="button" class="btn sm" data-wkpsave="1">✓ സേവ് ചെയ്ത് തിരികെ <small>(Save &amp; back)</small></button></div>`}}
function wkpCrewRec(r){wkCrew=wkNormCrew(wkCrew);let rec=wkCrew.find(x=>x.r===r);if(!rec){if(wkCrew.length>=20){toast('⚠️ പരമാവധി ജോലികൾ (Limit reached)');return null}rec={r,n:[]};wkCrew.push(rec)}return rec}
function wkpSaveCrew(){wkDirty=true;wkSaveLocal();void wkPush();if(typeof renderWkCrew==='function')renderWkCrew()}
function wkpApplyRenames(){const r=wkpState.r;let ch=0;const rec=wkpCrewRec(r);if(!rec)return 0;
  document.querySelectorAll('#wkpEd .wkp-ren').forEach(inp=>{const old=inp.dataset.old,nw=wkCleanName(inp.value);if(!old||!nw||nw===old)return;if(rec.n.some(i=>i.n===nw))return toast('⚠️ ഈ പേര് ഇതിനകം ഉണ്ട് (Name already saved)');
    const it=rec.n.find(i=>i.n===old);if(!it)return;it.n=nw;ch++;
    curPhotos.forEach(p=>{if(p.removed)return;const w=wkOf(p);const g=w.find(x=>x.r===r);if(g&&g.n.includes(old)){const auto=wkIsAuto(p);g.n=g.n.map(n=>n===old?nw:n);p.wk=wkNorm(w);if(auto)p.wa=wkSig(p.wk)}});
    wkNames=(wkNames||[]).map(n=>n===old?nw:n)});
  if(ch){wkpSaveCrew();renderFormPhotos();persistDraft()}return ch}
function wkpAddName(){const inp=$('#wkpNew');const n=wkCleanName(inp&&inp.value);if(!n)return toast('⚠️ പേര് എഴുതുക (Enter a name)');wkpApplyRenames();const rec=wkpCrewRec(wkpState.r);if(!rec)return;
  if(rec.n.some(i=>i.n===n)){toast('⚠️ ഈ പേര് ഇതിനകം ഉണ്ട് (Name already saved)');return}if(rec.n.length>=16)return toast('⚠️ പരമാവധി പേരുകൾ (Name limit)');
  rec.n.push({n,on:false});wkpSaveCrew();wkpPaint();toast('✓ പേര് സേവ് ചെയ്തു (Name saved)');const ni=$('#wkpNew');if(ni)ni.focus()}
function wkOrd(list){const l=wkNorm(list);return [...WK_PRESET.map(r=>l.find(x=>x.r===r)).filter(Boolean),...l.filter(x=>!WK_PRESET.includes(x.r))]}
function wkpAfterChange(p){p.wk=wkOrd(p.wk);wkFillSiblings(p);renderFormPhotos();persistDraft();wkpPaint()}
function wkpClick(ev){const t=ev.target;const cl=t.closest('[data-wkpclose]'),opt=t.closest('[data-wkpn]'),ed=t.closest('[data-wkpedit]'),clr=t.closest('[data-wkpclear]'),add=t.closest('[data-wkpadd]'),sv=t.closest('[data-wkpsave]'),del=t.closest('[data-wkpdel]');
  if(cl){ev.preventDefault();if(wkpState.edit){wkpApplyRenames();wkpState.edit=false;wkpPaint();return}wkpClose();return}
  const p=curPhotos.find(x=>x.id===wkpState.id&&!x.removed);if(!p){wkpClose();return}const r=wkpState.r;
  if(opt){ev.preventDefault();const n=opt.dataset.wkpn;const g=wkOf(p).find(x=>x.r===r);
    if(g&&g.n.includes(n))wkRemoveName(p,r,n);else{if(!wkAddName(p,r,n))return toast('⚠️ പരമാവധി പേരുകൾ (Name limit)');wkRemember([{r,n:[n]}])}
    if(wkIsAuto(p))p.wa='';wkpAfterChange(p);return}
  if(clr){ev.preventDefault();p.wk=wkOf(p).filter(x=>x.r!==r);p.wa='';wkpAfterChange(p);return}
  if(ed){ev.preventDefault();wkpState.edit=true;wkpPaint();return}
  if(add){ev.preventDefault();wkpAddName();return}
  if(sv){ev.preventDefault();wkpApplyRenames();wkpState.edit=false;wkpPaint();return}
  if(del){ev.preventDefault();const n=del.dataset.wkpdel;void (async()=>{if(!await ask('"'+n+'" സേവ് ചെയ്ത പട്ടികയിൽ നിന്ന് നീക്കണോ? (Remove from the saved list? Photos keep their names)'))return;
    const rec=wkpCrewRec(r);if(!rec)return;rec.n=rec.n.filter(i=>i.n!==n);wkpSaveCrew();wkpPaint()})();return}}
/* v99: section / route-summary 'who' lines show the names actually entered on that section's photos */
/* v99: header 'who' for a section = names entered on its photos; people on leave are left out, cover / replacement names are tagged, and the leave note is kept */
function secDoneWhoHTML(dw,sec,e){const cov=lvCoverNameSet(e),sub=lvSubNameSet(e),off=lvLeaveNameSet(e);
  const parts=wkNorm(dw).map(g=>{const ns=canonNames(g.n,String((e&&e.workerName)||'').trim()).filter(n=>!off.has(nameKey(secStrip(n))));return ns.length?esc(g.r)+': '+ns.map(n=>{const k=nameKey(secStrip(n));return cov.has(k)?esc(n)+' <i>(കവർ ചെയ്തു)</i>':sub.has(k)?esc(n)+' <i>(പകരം)</i>':esc(n)}).join(', '):''}).filter(Boolean);
  let note='';if(sec){const t=secToday(sec,e&&e.wkLeave);if(t.miss.length)note=esc(t.miss.join(', '))+' ലീവ് – പകരം ആളില്ല';else if(t.off.length)note=esc(t.off.map(x=>x.n).join(', '))+' ലീവ്'}
  return [parts.join(' · '),note].filter(Boolean).join(' – ')}
function rsDoneWk(e,photos,rows){const ids=new Set((rows||[]).filter(x=>x.lv===e.date).map(rsPlaceId).filter(Boolean));if(!ids.size)return [];
  return wkMergeList(workPhotosOf(photos||[]).filter(p=>!grpPhoto(p,e)&&ids.has(String((e.phPlaces&&e.phPlaces[p.id])||p.rp||''))).map(p=>p.wk))}
function wkPackHTML(list,e){if(list&&list.some(p=>owGenPhoto(p,e)))return '';if(!list||list.length<2||!list.every(p=>wkHas(p.wk)))return '';const s=wkSig(list[0].wk);if(!s||list.some(p=>wkSig(p.wk)!==s))return '';return wkCrewBoxHTML(list[0].wk,e)}
function wkBlockHTML(p){
  const cur=wkOf(p),used=wkAllUsed(p),meN=wkMeName();
  const drafts=Array.isArray(p.wkDrafts)?p.wkDrafts.map(wkCleanRole).filter(Boolean):[];
  const roles=[];const addR=r=>{if(r&&!roles.includes(r))roles.push(r)};
  if(p.sw)swRolesOfPhoto(p).forEach(addR);wkNormCrew(wkCrew).forEach(x=>{if(!SW_ONLY_ROLES.has(x.r))addR(x.r)});WK_PRESET.forEach(addR);cur.forEach(x=>addR(x.r));drafts.forEach(addR);
  const chips=wkNames.filter(n=>!used.has(n)).slice(0,12);
  const crole=wkRoles.filter(r=>!roles.includes(r)).slice(0,6);
  const prev=wkPrevOf(p.id),sameP=wkSamePlace(p),sameC=wkSameCat(p),sameR=wkSameRoute(p);
  const chipBtns=(meN?`<button type="button" class="wk-chip me" data-wkme="${p.id}">ഞാൻ <small>(Me)</small></button>`:'')
    +lvSubNames().filter(s=>!used.has(s.n)).map(s=>`<button type="button" class="wk-chip sub" data-wkchip="${p.id}" data-n="${esc(s.n)}" data-r="${esc(s.r)}">പകരം · ${esc(s.n)}</button>`).join('')
    +chips.map(n=>`<button type="button" class="wk-chip" data-wkchip="${p.id}" data-n="${esc(n)}">${esc(n)}</button>`).join('')
    +crole.map(r=>`<button type="button" class="wk-chip role" data-wkcrole="${p.id}" data-r="${esc(r)}">➕ ${esc(r)}</button>`).join('');
  const roleRows=roles.map(r=>{const rec=cur.find(x=>x.r===r);const names=rec?rec.n:[];const custom=!wkNormCrew(wkCrew).some(x=>x.r===r)&&!WK_PRESET.includes(r);
    const defs=(wkNormCrew(wkCrew).find(x=>x.r===r)||{n:[]}).n;
    const tog=defs.map(it=>`<button type="button" class="wk-tog${names.includes(it.n)?' on':''}" data-wktog="${p.id}" data-r="${esc(r)}" data-n="${esc(it.n)}">${esc(it.n)}</button>`).join('');
    const extra=names.filter(n=>!defs.some(it=>it.n===n));
    const pills=extra.map(n=>`<span class="wk-pill">${esc(n)}<button type="button" data-wkrn="${p.id}" data-r="${esc(r)}" data-n="${esc(n)}" aria-label="remove">×</button><button type="button" class="wk-star" data-wkstarn="${p.id}" data-r="${esc(r)}" data-n="${esc(n)}" aria-label="save as default">⭐</button></span>`).join('');
    const rx=custom?`<button type="button" class="wk-rx" data-wkrr="${p.id}" data-r="${esc(r)}" aria-label="നീക്കം ചെയ്യുക">×</button>`:'';
    const star=`<button type="button" class="wk-star" data-wkstarr="${p.id}" data-r="${esc(r)}" title="സ്ഥിരമാക്കുക">⭐ സ്ഥിരമാക്കുക</button>`;
    return `<div class="wk-role" data-r="${esc(r)}"><div class="wk-rl"><span>${esc(wkRoleLabel(r))}</span>${star}${rx}</div><div class="wk-ns">${tog}${pills}<input type="text" class="wk-in" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പേര്" aria-label="പേര് (Name)" enterkeyhint="done" data-wkid="${p.id}" data-r="${esc(r)}"></div></div>`}).join('');
  const addOpen=p.wkAdding?`<div class="wk-ns" style="margin-top:6px"><input type="text" class="wk-rolein" lang="ml" maxlength="${WK_ROLE_MAX}" placeholder="ജോലിയുടെ പേര്" aria-label="ജോലിയുടെ പേര് (Job name)" enterkeyhint="done" data-wknew="${p.id}"></div>`:'';
  const acts=`<div class="wk-acts">`
    +`<button type="button" data-wkaddrole="${p.id}">➕ ജോലി ചേർക്കുക <small>(Add job)</small></button>`
    +(prev&&wkHas(prev.wk)?`<button type="button" data-wkprev="${p.id}">മുമ്പത്തെ ഫോട്ടോയിലെ പേരുകൾ <small>(Copy previous photo)</small></button>`:'')
    +(sameP.length?`<button type="button" data-wkplace="${p.id}">ഈ സ്ഥലത്തെ എല്ലാ ഫോട്ടോകളിലും <small>(Apply to same place)</small></button>`:'')
    +(sameC.length?`<button type="button" data-wkcat="${p.id}">ഈ വിഭാഗത്തിലെ എല്ലാ ഫോട്ടോകളിലും <small>(Apply to same category)</small></button>`:'')
    +(sameR.length?`<button type="button" data-wkroute="${p.id}">ഈ റൂട്ടിലെ എല്ലാ ഫോട്ടോകളിലും <small>(Apply to every attendance photo on this route)</small></button>`:'')
    +`</div>`;
  return `<div class="wk-box" data-wk="${p.id}"><div class="wk-h">👥 ജോലി ചെയ്തവർ <span class="en">(Who did this work – optional)</span></div><div class="wk-chips">${chipBtns||'<span class="wk-hint">പേര് ടൈപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ ഞാൻ അമർത്തുക (Type a name, or tap Me)</span>'}</div>${roleRows}${addOpen}${acts}</div>`}
function wkRefresh(id){persistDraft();const stay=wkSheetId||id;
  if(wkSheetId&&wkSheetId===id){const body=$('#wkSheetBody');const p=curPhotos.find(x=>x.id===id&&!x.removed);if(body&&p){const ae=document.activeElement;const ar=ae&&ae.classList&&ae.classList.contains('wk-in')?ae.dataset.r:'';const av=ae&&ae.classList&&ae.classList.contains('wk-in')?ae.value:'';body.innerHTML=wkSheetHTML(p);const t=[...body.querySelectorAll('.wk-in')].find(x=>x.dataset.r===(ar||(wkFocus.id===id?wkFocus.r:'')))||body.querySelector('.wk-in');if(t){if(av)t.value=av;t.focus()}}renderFormPhotos();return}
  renderFormPhotos();
  if(stay&&wkSheetId)wkOpenSheet(wkSheetId,true);
  if(id){const el=[...document.querySelectorAll('#wkSheet .wk-in, #v-new .wk-in')].find(x=>x.dataset.wkid===id&&x.dataset.r===(wkFocus.id===id?wkFocus.r:''));const box=document.querySelector(`.wk-box[data-wk="${id}"]`);const fallback=box&&box.querySelector('.wk-in');const t=el||fallback;if(t)t.focus()}}
async function wkCopyTo(src,targets,askMsg){const list=wkOf(src);if(!list.length){toast('⚠️ പേരുകളില്ല (No names to copy)');return}
  const clash=targets.filter(t=>wkHas(t.wk)&&wkSig(t.wk)!==wkSig(list));
  if(clash.length&&!await ask(askMsg||'ചില ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Some photos already have different names. Replace them?)'))return;
  targets.forEach(t=>{t.wk=wkClone(list);if(t.wkDrafts)t.wkDrafts=[]});wkRemember(list);renderFormPhotos();persistDraft();if(wkSheetId){const body=$("#wkSheetBody"),p=curPhotos.find(x=>x.id===wkSheetId&&!x.removed);if(body&&p)body.innerHTML=wkSheetHTML(p)}
  toast('✓ '+targets.length+' ഫോട്ടോകളിലും ചേർത്തു (Applied to '+targets.length+' photo'+(targets.length===1?'':'s')+')')}
function wkCommitIn(inp){const id=inp.dataset.wkid,r=inp.dataset.r,n=inp.value;const p=curPhotos.find(x=>x.id===id);if(!p)return;
  const clean=wkCleanName(n);if(!clean)return;wkFocus={id,r};
  if(wkAddName(p,r,clean)){inp.value='';if(p.wkDrafts)p.wkDrafts=p.wkDrafts.filter(x=>x!==r);wkRemember([{r,n:[clean]}]);wkRefresh(id)}
  else toast('⚠️ ഈ ജോലിയിൽ പേര് ചേർക്കാനായില്ല (Could not add that name)')}
function wkSyncApplyBtn(){const b=$('#wkApplyDef');if(!b)return;const show=can.work()&&wkMarkedCount()>0&&wkWorkLive().length>0;b.hidden=!show}
function renderWkCrew(){wkCrew=wkNormCrew(wkCrew);const box=$('#wkCrewList');if(!box){wkSyncApplyBtn();if(typeof lvRender==='function')lvRender();return}
  box.innerHTML=wkCrew.map((role,i)=>`<div class="wk-def" data-i="${i}">
    <div class="wk-def-h"><input type="text" class="wk-def-role" lang="ml" maxlength="${WK_ROLE_MAX}" value="${esc(role.r)}" data-crewrole="${i}" aria-label="ജോലി">
      <button type="button" class="btn out sm" data-crewdel="${i}" aria-label="നീക്കം ചെയ്യുക">🗑</button></div>
    <div class="wk-def-ns">${role.n.map((it,j)=>`<label class="wk-def-chip${it.on?' on':''}"><input type="checkbox" data-crewon="${i}" data-j="${j}" ${it.on?'checked':''}><span>${esc(it.n)}</span><button type="button" data-crewnx="${i}" data-j="${j}" aria-label="remove">×</button></label>`).join('')}
      <input type="text" class="wk-def-in" lang="ml" maxlength="${WK_NAME_MAX}" placeholder="പേര് ചേർക്കുക (Add name)" data-crewadd="${i}" enterkeyhint="done"></div>
  </div>`).join('')||'<p class="hint">ഒന്നുമില്ല</p>';
  wkSyncApplyBtn();if(typeof lvRender==='function')lvRender()}
function initWkCrewUi(){if(initWkCrewUi.ok)return;initWkCrewUi.ok=1;
  const save=()=>{wkDirty=true;wkSaveLocal();void wkPush();renderWkCrew()};
  const root=$('#wkCard');if(!root)return;
  root.addEventListener('change',ev=>{
    const on=ev.target.closest&&ev.target.closest('[data-crewon]');
    if(on){const i=+on.dataset.crewon,j=+on.dataset.j,rec=wkCrew[i]&&wkCrew[i].n[j];if(rec){rec.on=!!on.checked;save()}}
  });
  root.addEventListener('click',ev=>{
    const del=ev.target.closest('[data-crewdel]');if(del){wkCrew.splice(+del.dataset.crewdel,1);if(!wkCrew.length)wkCrew=wkEmptyCrew();save();return}
    const nx=ev.target.closest('[data-crewnx]');if(nx){const rec=wkCrew[+nx.dataset.crewnx];if(rec)rec.n.splice(+nx.dataset.j,1);save();return}
  });
  root.addEventListener('keydown',ev=>{
    if(ev.key!=='Enter')return;
    const add=ev.target.closest('[data-crewadd]');if(add){ev.preventDefault();const rec=wkCrew[+add.dataset.crewadd],n=wkCleanName(add.value);if(rec&&n){wkPinName(rec.r,n,true);add.value='';renderWkCrew()}return}
    const role=ev.target.closest('[data-crewrole]');if(role){ev.preventDefault();role.blur()}
  });
  root.addEventListener('focusout',ev=>{
    const role=ev.target.closest&&ev.target.closest('[data-crewrole]');
    if(role){const i=+role.dataset.crewrole,r=wkCleanRole(role.value);if(!wkCrew[i])return;if(!r){role.value=wkCrew[i].r;return}wkCrew[i].r=r;save()}
    const add=ev.target.closest&&ev.target.closest('[data-crewadd]');
    if(add&&add.value.trim()){const rec=wkCrew[+add.dataset.crewadd],n=wkCleanName(add.value);if(rec&&n){wkPinName(rec.r,n,true);add.value='';renderWkCrew()}}
  });
  const addB=$('#wkAddRole'),inp=$('#wkNewRole');
  if(addB)addB.onclick=()=>{const r=wkCleanRole(inp&&inp.value);if(!r)return toast('⚠️ റോളിന്റെ പേര് എഴുതുക (Enter a role name)');wkPinRole(r);if(inp)inp.value='';renderWkCrew()};
  if(inp)inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();addB&&addB.click()}});
  const ap=$('#wkApplyDef');if(ap)ap.onclick=()=>wkApplyDefaultsToEntry()}
function initWkUi(){if(initWkUi.ok||!$('#v-new'))return;initWkUi.ok=1;initWkCrewUi();initWkSheetUi();

  $('#v-new').addEventListener('click',ev=>{
    const pk=ev.target.closest('[data-wkpick]');if(pk){ev.preventDefault();ev.stopPropagation();wkpOpen(pk.dataset.wkpick,pk.dataset.r);return}
    const open=ev.target.closest('[data-wksheet]');if(open){if(ev.target.closest('[data-id],button[aria-label^="remove"],details.pc-fold'))return;/* v108: caption picker inside the route photo card */ev.preventDefault();ev.stopPropagation();wkOpenSheet(open.dataset.wksheet);return}
    const miss=ev.target.closest('[data-wkmiss]');if(miss){ev.preventDefault();wkCycleMissing(miss.dataset.wkmiss);return}
    const meB=ev.target.closest('[data-wkme]'),chip=ev.target.closest('[data-wkchip]'),rn=ev.target.closest('[data-wkrn]'),rr=ev.target.closest('[data-wkrr]');
    const addR=ev.target.closest('[data-wkaddrole]'),prev=ev.target.closest('[data-wkprev]'),pl=ev.target.closest('[data-wkplace]');
    const cat=ev.target.closest('[data-wkcat]'),rt=ev.target.closest('[data-wkroute]'),cr=ev.target.closest('[data-wkcrole]'),plus=ev.target.closest('[data-wkadd]'),tog=ev.target.closest('[data-wktog]'),stN=ev.target.closest('[data-wkstarn]'),stR=ev.target.closest('[data-wkstarr]');
    const id=(meB||chip||rn||rr||addR||prev||pl||cat||rt||cr||plus||tog||stN||stR)&&(meB||chip||rn||rr||addR||prev||pl||cat||rt||cr||plus||tog||stN||stR).dataset.wkme
      ||(chip&&chip.dataset.wkchip)||(rn&&rn.dataset.wkrn)||(rr&&rr.dataset.wkrr)||(addR&&addR.dataset.wkaddrole)
      ||(prev&&prev.dataset.wkprev)||(pl&&pl.dataset.wkplace)||(cat&&cat.dataset.wkcat)||(rt&&rt.dataset.wkroute)||(cr&&cr.dataset.wkcrole)||(plus&&plus.dataset.wkadd)||(tog&&tog.dataset.wktog)||(stN&&stN.dataset.wkstarn)||(stR&&stR.dataset.wkstarr);
    if(!id)return;const p=curPhotos.find(x=>x.id===id);if(!p)return;
    if(meB){const n=wkMeName();if(!n)return toast('⚠️ നിങ്ങളുടെ പേര് കിട്ടിയില്ല (Your name is missing)');const r=wkDefaultRole(p);if(wkAddName(p,r,n)){wkRemember([{r,n:[n]}]);wkFocus={id,r};wkRefresh(id)}else toast('⚠️ പേര് ചേർക്കാനായില്ല (Could not add the name)');return}
    if(chip){const n=chip.dataset.n,r=wkCleanRole(chip.dataset.r)||wkDefaultRole(p);if(wkAddName(p,r,n)){wkRemember([{r,n:[n]}]);wkFocus={id,r};wkRefresh(id)}else toast('⚠️ പേര് ചേർക്കാനായില്ല (Could not add the name)');return}
    if(cr){const r=wkCleanRole(cr.dataset.r);if(!r)return;p.wkDrafts=Array.from(new Set([...(p.wkDrafts||[]),r]));wkFocus={id,r};wkRefresh(id);return}
    if(rn){wkRemoveName(p,rn.dataset.r,rn.dataset.n);wkRefresh(id);return}
    if(rr){p.wk=wkOf(p).filter(x=>x.r!==rr.dataset.r);p.wkDrafts=(p.wkDrafts||[]).filter(x=>x!==rr.dataset.r);wkRefresh(id);return}
    if(addR){p.wkAdding=true;renderFormPhotos();persistDraft();const inp=document.querySelector(`.wk-rolein[data-wknew="${id}"]`);if(inp)inp.focus();return}
    if(prev){const src=wkPrevOf(id);if(!src||!wkHas(src.wk))return toast('⚠️ മുമ്പത്തെ ഫോട്ടോയിൽ പേരുകളില്ല (Previous photo has no names)');
      void (async()=>{if(wkHas(p.wk)&&wkSig(p.wk)!==wkSig(src.wk)&&!await ask('ഇപ്പോഴുള്ള പേരുകൾ മാറ്റണോ? (Replace the names already on this photo?)'))return;
        p.wk=wkClone(src.wk);wkRemember(p.wk);wkRefresh(id)})();return}
    if(pl){void wkCopyTo(p,wkSamePlace(p),'ഈ സ്ഥലത്തെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other photos of this place have different names. Replace them?)');return}
    if(cat){void wkCopyTo(p,wkSameCat(p),'ഈ വിഭാഗത്തിലെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other photos in this category have different names. Replace them?)');return}
    if(rt){void wkCopyTo(p,wkSameRoute(p),'ഈ റൂട്ടിലെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other attendance photos on this route have different names. Replace them?)');return}
    if(tog){const r=tog.dataset.r,n=tog.dataset.n;if(wkOf(p).some(x=>x.r===r&&x.n.includes(n)))wkRemoveName(p,r,n);else wkAddName(p,r,n);wkRefresh(id);return}
    if(stN){wkPinName(stN.dataset.r,stN.dataset.n,true);toast('⭐ സ്ഥിരമാക്കി (Saved as default)');return}
    if(stR){wkPinRole(stR.dataset.r);return}
  });
  $('#v-new').addEventListener('keydown',ev=>{
    if(ev.key!=='Enter')return;
    if(ev.target.classList.contains('wk-in')){ev.preventDefault();wkCommitIn(ev.target);return}
    if(ev.target.classList.contains('wk-rolein')){ev.preventDefault();const id=ev.target.dataset.wknew,r=wkCleanRole(ev.target.value);const p=curPhotos.find(x=>x.id===id);if(!p)return;
      if(!r)return toast('⚠️ റോളിന്റെ പേര് എഴുതുക (Enter a role name)');
      if(WK_PRESET.includes(r)||wkOf(p).some(x=>x.r===r)||(p.wkDrafts||[]).includes(r)){toast('⚠️ ഇത് ഇതിനകം ഉണ്ട് (Already added)');return}
      if(WK_PRESET.length+wkOf(p).length+(p.wkDrafts||[]).length>=WK_ROLES_MAX)return toast('⚠️ പരമാവധി '+WK_ROLES_MAX+' ജോലി (Maximum '+WK_ROLES_MAX+')');
      p.wkDrafts=[...(p.wkDrafts||[]),r];p.wkAdding=false;wkRoles=wkRoles.filter(x=>x!==r);wkRoles.unshift(r);wkRoles=wkRoles.slice(0,WK_CROLE_MAX);wkDirty=true;wkSaveLocal();void wkPush();
      wkFocus={id,r};wkRefresh(id)}});
  $('#v-new').addEventListener('focusin',ev=>{if(ev.target.classList&&ev.target.classList.contains('wk-in'))wkFocus={id:ev.target.dataset.wkid,r:ev.target.dataset.r}});
  const wkRootClick=ev=>{
    const meB=ev.target.closest('[data-wkme]'),chip=ev.target.closest('[data-wkchip]'),rn=ev.target.closest('[data-wkrn]'),rr=ev.target.closest('[data-wkrr]');
    const addR=ev.target.closest('[data-wkaddrole]'),prev=ev.target.closest('[data-wkprev]'),pl=ev.target.closest('[data-wkplace]');
    const cat=ev.target.closest('[data-wkcat]'),rt=ev.target.closest('[data-wkroute]'),cr=ev.target.closest('[data-wkcrole]'),plus=ev.target.closest('[data-wkadd]'),tog=ev.target.closest('[data-wktog]'),stN=ev.target.closest('[data-wkstarn]'),stR=ev.target.closest('[data-wkstarr]');
    const id=(meB||chip||rn||rr||addR||prev||pl||cat||rt||cr||plus||tog||stN||stR)&&(meB||chip||rn||rr||addR||prev||pl||cat||rt||cr||plus||tog||stN||stR).dataset.wkme
      ||(chip&&chip.dataset.wkchip)||(rn&&rn.dataset.wkrn)||(rr&&rr.dataset.wkrr)||(addR&&addR.dataset.wkaddrole)
      ||(prev&&prev.dataset.wkprev)||(pl&&pl.dataset.wkplace)||(cat&&cat.dataset.wkcat)||(rt&&rt.dataset.wkroute)||(cr&&cr.dataset.wkcrole)||(plus&&plus.dataset.wkadd)||(tog&&tog.dataset.wktog)||(stN&&stN.dataset.wkstarn)||(stR&&stR.dataset.wkstarr);
    if(!id)return;const p=curPhotos.find(x=>x.id===id);if(!p)return;
    ev.stopPropagation();
    if(meB){const n=wkMeName();if(!n)return toast('⚠️ നിങ്ങളുടെ പേര് കിട്ടിയില്ല (Your name is missing)');const r=wkDefaultRole(p);if(wkAddName(p,r,n)){wkRemember([{r,n:[n]}]);wkFocus={id,r};wkRefresh(id)}else toast('⚠️ പേര് ചേർക്കാനായില്ല (Could not add the name)');return}
    if(chip){const n=chip.dataset.n,r=wkCleanRole(chip.dataset.r)||wkDefaultRole(p);if(wkAddName(p,r,n)){wkRemember([{r,n:[n]}]);wkFocus={id,r};wkRefresh(id)}else toast('⚠️ പേര് ചേർക്കാനായില്ല (Could not add the name)');return}
    if(cr){const r=wkCleanRole(cr.dataset.r);if(!r)return;p.wkDrafts=Array.from(new Set([...(p.wkDrafts||[]),r]));wkFocus={id,r};wkRefresh(id);return}
    if(rn){wkRemoveName(p,rn.dataset.r,rn.dataset.n);wkRefresh(id);return}
    if(rr){p.wk=wkOf(p).filter(x=>x.r!==rr.dataset.r);p.wkDrafts=(p.wkDrafts||[]).filter(x=>x!==rr.dataset.r);wkRefresh(id);return}
    if(addR){p.wkAdding=true;wkRefresh(id);const inp=document.querySelector(`#wkSheet .wk-rolein[data-wknew="${id}"], .wk-rolein[data-wknew="${id}"]`);if(inp)inp.focus();return}
    if(prev){const src=wkPrevOf(id);if(!src||!wkHas(src.wk))return toast('⚠️ മുമ്പത്തെ ഫോട്ടോയിൽ പേരുകളില്ല (Previous photo has no names)');
      void (async()=>{if(wkHas(p.wk)&&wkSig(p.wk)!==wkSig(src.wk)&&!await ask('ഇപ്പോഴുള്ള പേരുകൾ മാറ്റണോ? (Replace the names already on this photo?)'))return;
        p.wk=wkClone(src.wk);wkRemember(p.wk);wkRefresh(id)})();return}
    if(pl){void wkCopyTo(p,wkSamePlace(p),'ഈ സ്ഥലത്തെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other photos of this place have different names. Replace them?)');return}
    if(cat){void wkCopyTo(p,wkSameCat(p),'ഈ വിഭാഗത്തിലെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other photos in this category have different names. Replace them?)');return}
    if(rt){void wkCopyTo(p,wkSameRoute(p),'ഈ റൂട്ടിലെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other attendance photos on this route have different names. Replace them?)');return}
    if(tog){const r=tog.dataset.r,n=tog.dataset.n;if(wkOf(p).some(x=>x.r===r&&x.n.includes(n)))wkRemoveName(p,r,n);else wkAddName(p,r,n);wkRefresh(id);return}
    if(stN){wkPinName(stN.dataset.r,stN.dataset.n,true);toast('⭐ സ്ഥിരമാക്കി (Saved as default)');return}
    if(stR){wkPinRole(stR.dataset.r);return}
    if(plus){/* reserved */}
  };
  const sheet=$('#wkSheet');if(sheet)sheet.addEventListener('click',wkRootClick);
  $('#v-new').addEventListener('focusout',ev=>{if(!(ev.target.classList&&ev.target.classList.contains('wk-in')&&ev.target.value&&ev.target.value.trim()))return;
    const id=ev.target.dataset.wkid;wkCommitPending();
    setTimeout(()=>{const a=document.activeElement;if(a&&a.classList&&a.classList.contains('wk-in')&&a.dataset.wkid===id)return;wkRefresh(id)},0)});
  if(sheet)sheet.addEventListener('focusout',ev=>{if(!(ev.target.classList&&ev.target.classList.contains('wk-in')&&ev.target.value&&ev.target.value.trim()))return;
    const id=ev.target.dataset.wkid;wkCommitPending();
    setTimeout(()=>{const a=document.activeElement;if(a&&a.classList&&a.classList.contains('wk-in')&&a.dataset.wkid===id)return;wkRefresh(id)},0)});
  if(sheet)sheet.addEventListener('keydown',ev=>{
    if(ev.key!=='Enter')return;
    if(ev.target.classList.contains('wk-in')){ev.preventDefault();wkCommitIn(ev.target);return}
    if(ev.target.classList.contains('wk-rolein')){ev.preventDefault();const id=ev.target.dataset.wknew,r=wkCleanRole(ev.target.value);const p=curPhotos.find(x=>x.id===id);if(!p)return;
      if(!r)return toast('⚠️ റോളിന്റെ പേര് എഴുതുക (Enter a role name)');
      if(WK_PRESET.includes(r)||wkOf(p).some(x=>x.r===r)||(p.wkDrafts||[]).includes(r)){toast('⚠️ ഇത് ഇതിനകം ഉണ്ട് (Already added)');return}
      p.wkDrafts=[...(p.wkDrafts||[]),r];p.wkAdding=false;wkFocus={id,r};wkRefresh(id)}
  })}

/* ===== v73 route grid (സ്ഥിരം റൂട്ട് ഗ്രിഡ്): attended places show photos, others a muted not-attended card ===== */
const RG_PLACES_MAX=1000,RG_TXT_MAX=240;
const RG_TXT_N0='ഈ ഭാഗത്ത് ഇന്ന് ശുചീകരണ പ്രവർത്തനങ്ങൾ നടന്നിട്ടില്ല';
const RG_KINDS=[['before','മുമ്പ്'],['after','ശേഷം'],['present','ഇപ്പോൾ']];
let rgOn=true,rgSel=null,rgTxtN='',rgWkOpen=new Set();
const rgTxtKey=()=>'rg.txt.'+(me&&me.uid||'x');
function rgLoadTxtLocal(){rgTxtN='';try{const j=JSON.parse(localStorage.getItem(rgTxtKey())||'null');if(j)rgTxtN=String(j.n||'').slice(0,RG_TXT_MAX)}catch(e){}}
function rgSaveTxtLocal(){try{localStorage.setItem(rgTxtKey(),JSON.stringify({n:rgTxtN}))}catch(e){}}
function rgTexts(){return {n:rgTxtN||RG_TXT_N0}}
function rgFormTags(){return new Set(curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&p.rp).map(p=>p.rp))}
function rgAutoIds(){const tg=rgFormTags();const t=rtRoutes.filter(R=>R.places.some(p=>tg.has(p.id))).map(R=>R.id);if(t.length)return t;
  const l=rtLast();const R=rtRoutes.find(r=>r.id===l&&r.places.length)||rtRoutes.find(r=>r.places.length);return R?[R.id]:[]}
function rgIds(){const all=rtRoutes.filter(r=>r.places.length).map(r=>r.id);if(!rgSel)return rgAutoIds().filter(id=>all.includes(id));return all.filter(id=>rgSel.includes(id))}
function rgNoteTag(pid){if(!rgSel)return;const r=rtRouteOf(pid);if(r&&!rgSel.includes(r.id))rgSel.push(r.id)}
function rgSnapshotFromForm(){const ids=rgIds(),R=rtRoutes.filter(r=>ids.includes(r.id));
  if(!rgOn||!R.length)return {routeGrid:{show:false}};
  let budget=RG_PLACES_MAX;const routes=[];
  for(const r of R){const p=[];for(const pl of r.places){if(budget<=0)break;budget--;p.push({i:pl.id,n:pl.n,...(pl.s?{s:pl.s}:{})})}const sc=rtSecs(r).map(s=>({i:s.id,n:s.n,w:wkClone(s.w)}));if(p.length)routes.push({id:r.id,n:r.name,p,...(sc.length?{sc}:{})})}
  const mn={};routes.forEach(r=>r.p.forEach(x=>{const v=String(rgMissNotes[x.i]||'').trim().slice(0,RG_MISS_NOTE_MAX);if(v)mn[x.i]=v}));
  return {routeGrid:{show:routes.length>0,routes,t0:rgTexts().n,...(Object.keys(mn).length?{mn}:{})}}}
/* v88: optional short note per unvisited route place (printed in the 'not visited' table) */
const RG_MISS_NOTE_MAX=80;let rgMissNotes={};
function rgMissNorm(m){const o={};if(m&&typeof m==='object')Object.keys(m).forEach(k=>{const v=String(m[k]||'').trim().slice(0,RG_MISS_NOTE_MAX);if(v)o[k]=v});return o}
let rgPendOpen=new Set();
function rgRender(){try{if(typeof pcRememberFolds==='function')pcRememberFolds();if(typeof wkCommitPending==='function')wkCommitPending();const box=$('#fRgWrap');if(!box)return;
  const has=can.work()&&rtRoutes.some(r=>r.places.length);box.hidden=!has;if(!has)return;
  const chk=$('#fRgShow');if(chk)chk.checked=rgOn;const body=$('#fRgBody');if(!body)return;body.hidden=!rgOn;if(!rgOn){body.innerHTML='';return}
  const ids=rgIds(),all=rtRoutes.filter(r=>r.places.length),tg=new Map();
  curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&p.rp&&!p.sw).forEach(p=>tg.set(p.rp,(tg.get(p.rp)||0)+1));
  swAttendedIds().forEach(id=>{if(!tg.has(id))tg.set(id,0)});
  const cat=PH_CAT_ORDER.find(formCatTicked)||'daily';
  const chips=all.map(r=>`<button type="button" class="rg-chip${ids.includes(r.id)?' on':''}" data-rgroute="${esc(r.id)}" aria-pressed="${ids.includes(r.id)}"><span class="rg-cn">${esc(r.name)}</span><small>${r.places.length} സ്ഥലം</small></button>`).join('');
  const cam=(pid,lbl)=>`<label class="rg-b">${lbl}<input type="file" accept="image/*" multiple hidden data-kind="route" data-cat="${esc(cat)}" data-rp="${esc(pid)}"></label>`;
  const src=p=>p.thumb||p.src||p.inline||p.url||p.data||'';
  const attPh=pid=>curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&!p.sw&&p.rp===pid);
  const thumbs=pid=>attPh(pid).map((p,idx)=>`<div class="rg-th wk-th" data-wksheet="${p.id}"><div class="rg-th-top"><button type="button" class="rg-th-rm" data-id="${p.id}" aria-label="remove photo">×</button><div class="rg-th-img"><img src="${src(p)}" alt="">${gpBadge(p)}</div><div class="rg-th-meta"><span class="rg-th-no">ഫോട്ടോ ${idx+1}</span>${wkBadgeHTML(p)}</div></div>${wkPickHTML(p)}${phNoteFieldHTML(p,'കുറിപ്പ് (ഓപ്ഷണൽ) – ഉദാ: Special Work ഉള്ളതിനാൽ വാരിയില്ല / TRDCL ഇന്റർലോക്ക് മാറ്റുന്നു',true)}${pcRouteFoldHTML(p)}</div>`).join('');
  let h=`<div class="rg-sub">റൂട്ട് തിരഞ്ഞെടുക്കുക <span class="en">(Routes covered by this entry)</span></div><div class="rg-chips">${chips}</div>`;
  const secHead=(sec,places)=>{const dn=places.filter(p=>tg.has(p.id)).length;const t=sec?secToday(sec,wkLeave):null;const who=sec?secWhoHTML(sec,wkLeave):'';
    const warn=t&&t.miss.length?`<div class="rg-secw" role="note">⚠️ ${esc(t.miss.join(', '))} ലീവിലാണ് – പകരം ആളെ നൽകിയിട്ടില്ല. ഫോട്ടോയിൽ പേര് ചേർക്കുക. <span class="en">(On leave, no replacement – add names on the photos.)</span></div>`:'';
    return `<div class="rg-sech" data-rgsec="${sec?esc(sec.id):'_'}"><div class="rg-sech-t"><b>📍 ${esc(sec?sec.n:'മറ്റ് സ്ഥലങ്ങൾ')}</b><span class="rg-cntp">അറ്റൻഡ് ${dn} / ${places.length}</span></div>${sec?(who?`<div class="rg-sech-w">👷 ${who}</div>`:'<div class="rg-sech-w mut">👷 ജോലിക്കാരെ നൽകിയിട്ടില്ല – പൊതുവായ സ്ഥിരം പേരുകൾ വരും</div>'):''}${warn}</div>`};
  for(const r of all.filter(r=>ids.includes(r.id))){
    const part=(places,key,sid)=>{const pend=[],done=[];places.forEach(p=>(tg.has(p.id)?done:pend).push(p));let o='';
      if(done.length){const attN=done.reduce((n,p)=>n+attPh(p.id).length,0);
        const bulk=attN>1?(sid?`<button type="button" class="rg-wkall" data-wksecall="${esc(r.id)}|${esc(sid)}">👷 ഈ ഭാഗത്തെ എല്ലാ ഫോട്ടോകളിലും <span class="en">(Apply to every attendance photo in this section)</span></button>`:`<button type="button" class="rg-wkall" data-wkrouteall="${esc(r.id)}">👷 ഈ റൂട്ടിലെ എല്ലാ ഫോട്ടോകളിലും <span class="en">(Apply to every attendance photo on this route)</span></button>`):'';
        o+=`<div class="rg-ah">അറ്റൻഡ് ചെയ്തവ <span class="en">(Attended)</span> · ${done.length}</div>`+bulk+done.map(p=>`<div class="rg-pl done" data-rpid="${esc(p.id)}"><div class="rg-pn"><b>✓ ${esc(p.n)}</b><small>${tg.get(p.id)?tg.get(p.id)+' ഫോട്ടോ':'പ്രത്യേക ജോലി'}</small></div>${attPh(p.id).length>1?`<button type="button" class="rg-pl-apply" data-wkplapply="${esc(p.id)}">👥 ഈ സ്ഥലത്തെ എല്ലാ ഫോട്ടോകളിലും ഇതേ പേരുകൾ <span class="en">(Apply to all photos here)</span></button>`:''}<div class="rg-thumbs">${thumbs(p.id)}</div><div class="rg-bt">${cam(p.id,'📷 ഫോട്ടോ ചേർക്കുക')}</div></div>`).join('')}
      if(pend.length){const pendOpen=rgPendOpen.has(key)?' open':'';
        o+=`<details class="rg-pendbox"${pendOpen} data-rgpend="${esc(key)}"><summary>ഫോട്ടോ ബാക്കി <span class="en">(Not yet attended)</span> · ${pend.length} <span class="rg-caret" aria-hidden="true">▾</span></summary><div class="rg-pendlist">`+pend.map(p=>`<div class="rg-pl rg-pendrow" data-rpid="${esc(p.id)}"><div class="rg-pn"><b>${esc(p.n)}</b>${p.t?`<small>${esc(p.t)}</small>`:''}</div><div class="rg-bt">${cam(p.id,'📷 <span class="rg-blab">ഫോട്ടോ ചേർക്കുക</span>')}</div><input type="text" class="rg-mnin" lang="ml" maxlength="${RG_MISS_NOTE_MAX}" data-rgmn="${esc(p.id)}" value="${esc(rgMissNotes[p.id]||'')}" placeholder="കുറിപ്പ് (ഐച്ഛികം)" aria-label="${esc(p.n)} – കുറിപ്പ് (Note)"></div>`).join('')+`</div></details>`}
      return o};
    h+=`<div class="rg-r" data-rgid="${esc(r.id)}"><div class="rg-rh"><b>🛣️ ${esc(r.name)}</b><span class="rg-cntp">അറ്റൻഡ് ചെയ്തത് ${r.places.filter(p=>tg.has(p.id)).length} / ആകെ ${r.places.length}</span>${wkSumPill(wkPhotosOfRoute(r.id),'route:'+r.id)}</div>`;
    const secs=rtSecs(r);
    if(secs.length){const groups=secs.map(s=>({sec:s,places:r.places.filter(p=>p.s===s.id)})).filter(g=>g.places.length);const un=r.places.filter(p=>!p.s||!rtSecById(r,p.s));if(un.length&&groups.length)groups.push({sec:null,places:un});
      if(!groups.length)h+=part(r.places,r.id);else groups.forEach(g=>{h+=`<div class="rg-sg">${secHead(g.sec,g.places)}${part(g.places,r.id+':'+(g.sec?g.sec.id:'_'),g.sec?g.sec.id:'')}</div>`})}
    else h+=part(r.places,r.id);
    h+=swRouteHTML(r)+`</div>`}
  body.innerHTML=h;wkSyncApplyBtn()}catch(e){}}

/* ===== v74 special work on a fixed route (പ്രത്യേക ജോലി: e.g. പുല്ല് വെട്ടൽ, with Before/After) ===== */
const SW_MAX=20,SW_TITLE_MAX=80,SW_MRU_MAX=20,SW_HINTS=['പുല്ല് വെട്ടൽ'];
let swItems=[],swTitles=[];
const swTitleKey=()=>'sw.titles.'+(me&&me.uid||'x');
function swCleanTitle(t){return String(t||'').replace(/\s+/g,' ').trim().slice(0,SW_TITLE_MAX)}
function swLoadTitlesLocal(){try{const j=JSON.parse(localStorage.getItem(swTitleKey())||'null');if(j&&Array.isArray(j.t))swTitles=j.t.map(swCleanTitle).filter(Boolean).slice(0,SW_MRU_MAX)}catch(e){}}
function swSaveTitlesLocal(){try{localStorage.setItem(swTitleKey(),JSON.stringify({t:swTitles}))}catch(e){}}
function swRememberTitle(t){t=swCleanTitle(t);if(!t)return;swTitles=swTitles.filter(x=>x!==t);swTitles.unshift(t);swTitles=swTitles.slice(0,SW_MRU_MAX);swSaveTitlesLocal();void wkPush()}
function swNewId(){try{return String(doc(collection(db,'x')).id).slice(0,24)}catch(e){return 'sw'+Date.now().toString(36)}}
function swPhotos(id){return curPhotos.filter(p=>!p.removed&&p.sw===id)}
function swAttendedIds(){const ids=new Set();
  swItems.forEach(it=>{const ph=swPhotos(it.id);if(!ph.length)return;
    (it.places||[]).forEach(id=>ids.add(id));
    ph.forEach(p=>{if(p.rp)ids.add(p.rp)})});
  return ids}
function swSnapshotFromForm(){return {swItems:swItems.slice(0,SW_MAX).map(it=>({i:it.id,r:it.rid,t:swCleanTitle(it.title),p:(it.places||[]).slice(0,40),d:!!it.done,...(swType(it.w)?{w:it.w}:{}),...(it.w==='other'&&swCleanTitle(it.wo)?{wo:swCleanTitle(it.wo).slice(0,SW_WO_MAX)}:{})}))}}
/* v101: names for a new special-job photo: the names already on that job's photos; untyped / sweeping jobs keep the old default crew */
function swPrefill(swId){const sib=curPhotos.find(q=>!q.removed&&q.sw===swId&&wkHas(q.wk));if(sib)return wkClone(sib.wk);const it=swItems.find(x=>x.id===swId);return (!it||!it.w||it.w==='sweep')?wkPrefill():[]}
/* v101: changing the work type moves only names that were filled in automatically to the new field; names the user chose are never touched */
function swSetType(it,k){if(!it||!swType(k))return;const old=it.w||'';it.w=k;if(k!=='other'&&(!swCleanTitle(it.title)||SW_TYPES.some(t=>t.l===swCleanTitle(it.title))))it.title=swType(k).l;
  const roles=swRolesFor(k);swPhotos(it.id).forEach(p=>{if(!wkIsAuto(p))return;const w=wkOf(p);if(w.every(x=>roles.includes(x.r)))return;const ns=[];w.forEach(x=>x.n.forEach(n=>{if(!ns.includes(n))ns.push(n)}));p.wk=ns.length?[{r:roles[0],n:ns.slice(0,WK_NAMES_MAX)}]:[];p.wa=ns.length?wkSig(p.wk):''})}
function swLoadFromEntry(e){swItems=[];const L=e&&Array.isArray(e.swItems)?e.swItems:[];
  L.slice(0,SW_MAX).forEach(x=>{if(!x||typeof x!=='object')return;swItems.push({id:String(x.i||swNewId()).slice(0,24),rid:String(x.r||''),title:swCleanTitle(x.t),places:Array.isArray(x.p)?x.p.map(String).slice(0,40):[],done:!!x.d,open:false,w:swType(x.w)?x.w:'',wo:swCleanTitle(x.wo).slice(0,SW_WO_MAX)})})}
function swAdd(rid){if(swItems.length>=SW_MAX)return toast('⚠️ പരമാവധി പ്രത്യേക ജോലികൾ (Limit reached)');
  swItems.push({id:swNewId(),rid,title:'',places:[],done:false,open:true});rgRender();persistDraft()}
async function swDelete(id){const it=swItems.find(x=>x.id===id);if(!it)return;
  if(!await ask('ഈ പ്രത്യേക ജോലി മായ്ക്കട്ടെ? ഇതിലെ ഫോട്ടോകളും മാറും. <span class="en">(Delete this special work and its photos?)</span>',{yes:'മായ്ക്കുക',danger:true}))return;
  swPhotos(id).forEach(p=>p.removed=true);swItems=swItems.filter(x=>x.id!==id);rgRender();persistDraft();toast('🗑 മായ്ച്ചു (Deleted)')}
function swItemHTML(it,route){const ph=swPhotos(it.id),cat=PH_CAT_ORDER.find(formCatTicked)||'daily';
  const cam=(kind,lbl)=>`<label class="rg-b sw-phb">${lbl}<input type="file" accept="image/*" multiple hidden data-kind="${kind}" data-cat="${esc(cat)}" data-sw="${esc(it.id)}"${it.places&&it.places.length===1?` data-rp="${esc(it.places[0])}"`:''}></label>`;
  const thumbs=kind=>ph.filter(p=>p.kind===kind).map(p=>`<div class="phitem sw-phitem">${`<div class="ph wk-th"><img src="${p.thumb||p.src||p.inline||p.url||p.data||''}" alt="">${gpBadge(p)}<button type="button" data-id="${p.id}" aria-label="remove">×</button></div>`}${wkBadgeHTML(p)}${wkPickHTML(p)}${pcPhotoPickHTML(p)}${phNoteFieldHTML(p,'കുറിപ്പ് (ഓപ്ഷണൽ) – ഫോട്ടോയെക്കുറിച്ച് എഴുതുക',true)}</div>`).join('');
  const placeChips=(route.places||[]).map(p=>`<button type="button" class="sw-pc${(it.places||[]).includes(p.id)?' on':''}" data-swplace="${esc(it.id)}" data-pid="${esc(p.id)}">${esc(p.n)}</button>`).join('');
  const hints=(swTitles.length?swTitles:SW_HINTS).map(t=>`<button type="button" class="sw-hc" data-swhint="${esc(it.id)}">${esc(t)}</button>`).join('');
  if(!it.open){const pn=(it.places||[]).map(id=>{const p=(route.places||[]).find(x=>x.id===id);return p?p.n:id}).filter(Boolean).join(', ');
    return `<div class="sw-item saved${it.done?' is-done':''}" data-sw="${esc(it.id)}"><div class="sw-top"><b>${esc(it.title||'പ്രത്യേക ജോലി')}</b>${it.done?'<span class="sw-done">✓ ചെയ്തു</span>':''}</div>${swType(it.w)?`<div class="sw-wt">🛠️ ജോലിയുടെ തരം <span class="en">(Work type)</span>: <b>${esc(swTypeText(it.w,it.wo))}</b></div>`:''}${pn?`<div class="sw-pn">${esc(pn)}</div>`:''}<div class="sw-meta">${ph.length} ഫോട്ടോ</div><div class="sw-acts"><button type="button" class="btn out sm" data-swedit="${esc(it.id)}">✏️ തിരുത്തുക <span class="en">(Edit)</span></button><button type="button" class="btn out sm" data-swdone="${esc(it.id)}">${it.done?'↺ തിരിച്ചെടുക്കുക':'✓ ചെയ്തതായി അടയാളപ്പെടുത്തുക'}</button><button type="button" class="btn out sm del" data-swdel="${esc(it.id)}">🗑 മായ്ക്കുക</button></div></div>`}
  return `<div class="sw-item open${it.done?' is-done':''}" data-sw="${esc(it.id)}">
    <label class="f" for="swT-${esc(it.id)}">തലക്കെട്ട് <span class="en">(Heading – e.g. grass cutting)</span></label>
    <input type="text" class="sw-title" id="swT-${esc(it.id)}" lang="ml" maxlength="${SW_TITLE_MAX}" placeholder="ഉദാ: പുല്ല് വെട്ടൽ" value="${esc(it.title)}" data-swtitle="${esc(it.id)}">
    <div class="sw-hch">${hints}</div>
    <div class="sw-sub">ജോലിയുടെ തരം <span class="en">(Work type – the name fields under the photos follow it)</span></div>
    <div class="sw-tps" role="group" aria-label="ജോലിയുടെ തരം">${SW_TYPES.map(t=>`<button type="button" class="sw-tp${it.w===t.k?' on':''}" data-swtype="${esc(it.id)}" data-k="${t.k}" aria-pressed="${it.w===t.k}">${esc(t.l)}</button>`).join('')}</div>
    ${it.w==='other'?`<input type="text" class="sw-wo" lang="ml" maxlength="${SW_WO_MAX}" placeholder="ജോലി എഴുതുക (Type the work)" aria-label="മറ്റ് ജോലി (Other work)" value="${esc(it.wo||'')}" data-swwo="${esc(it.id)}">`:''}
    <div class="sw-sub">സ്ഥലം (ഐച്ഛികം) <span class="en">(Places on this route, optional)</span></div>
    <div class="sw-pcs">${placeChips||'<span class="hint">സ്ഥലങ്ങളില്ല</span>'}</div>
    <div class="sw-cols sw-cols-one"><div><div class="sw-kl">📷 ഫോട്ടോ <span class="en">(Photos)</span></div>${thumbs('present')}<div class="rg-bt">${cam('present','📷 ഫോട്ടോ ചേർക്കുക')}</div></div>
    ${ph.some(p=>p.kind==='before')?`<div class="pc-legacy"><div class="sw-kl">📷 മുമ്പ് <span class="en">(Before – saved earlier)</span></div>${thumbs('before')}</div>`:''}${ph.some(p=>p.kind==='after')?`<div class="pc-legacy"><div class="sw-kl">📷 ശേഷം <span class="en">(After – saved earlier)</span></div>${thumbs('after')}</div>`:''}</div>
    <div class="sw-acts"><button type="button" class="btn block sm" data-swsave="${esc(it.id)}">✔ സേവ് <span class="en">(Save)</span></button>
    <button type="button" class="btn out sm" data-swdone="${esc(it.id)}">${it.done?'↺ തിരിച്ചെടുക്കുക':'✓ ചെയ്തതായി അടയാളപ്പെടുത്തുക'}</button>
    <button type="button" class="btn out sm del" data-swdel="${esc(it.id)}">🗑 മായ്ക്കുക</button></div>
  </div>`}
function swRouteHTML(route){const items=swItems.filter(x=>x.rid===route.id);
  return `<div class="sw-box"><div class="sw-list">${items.map(it=>swItemHTML(it,route)).join('')}</div>
    <button type="button" class="sw-add" data-swadd="${esc(route.id)}">➕ പ്രത്യേക ജോലി ചേർക്കുക <span class="en">(Add special work)</span></button></div>`}
function swBind(){const w=$('#fRgWrap');if(!w||swBind.ok)return;swBind.ok=1;
  w.addEventListener('click',ev=>{
    const add=ev.target.closest('[data-swadd]');if(add){ev.preventDefault();swAdd(add.dataset.swadd);return}
    const hint=ev.target.closest('[data-swhint]');if(hint){const it=swItems.find(x=>x.id===hint.dataset.swhint);if(it){it.title=swCleanTitle(hint.textContent);it.open=true;rgRender();persistDraft()}return}
    const tp=ev.target.closest('[data-swtype]');if(tp){const it=swItems.find(x=>x.id===tp.dataset.swtype);if(it){swSetType(it,tp.dataset.k);it.open=true;rgRender();persistDraft();if(it.w==='other')setTimeout(()=>{const i=document.querySelector('[data-swwo="'+it.id+'"]');if(i&&!i.value)i.focus()},0)}return}
    const pc=ev.target.closest('[data-swplace]');if(pc){const it=swItems.find(x=>x.id===pc.dataset.swplace);if(!it)return;const id=pc.dataset.pid;it.places=it.places||[];it.places=it.places.includes(id)?it.places.filter(x=>x!==id):[...it.places,id];
      if(it.places.length===1)swPhotos(it.id).forEach(p=>{if(!p.rp)p.rp=it.places[0]});rgRender();persistDraft();return}
    const sv=ev.target.closest('[data-swsave]');if(sv){const it=swItems.find(x=>x.id===sv.dataset.swsave);if(!it)return;it.title=swCleanTitle(it.title||($('#swT-'+it.id)||{}).value);if(!it.title)return toast('⚠️ തലക്കെട്ട് എഴുതുക (Enter a heading)');it.open=false;swRememberTitle(it.title);rgRender();persistDraft();toast('✅ സേവ് ചെയ്തു (Saved)');return}
    const ed=ev.target.closest('[data-swedit]');if(ed){const it=swItems.find(x=>x.id===ed.dataset.swedit);if(it){it.open=true;rgRender();persistDraft()}return}
    const dn=ev.target.closest('[data-swdone]');if(dn){const it=swItems.find(x=>x.id===dn.dataset.swdone);if(!it)return;it.done=!it.done;if(it.done){it.title=swCleanTitle(it.title);if(it.title){it.open=false;swRememberTitle(it.title)}}rgRender();persistDraft();return}
    const del=ev.target.closest('[data-swdel]');if(del){ev.preventDefault();void swDelete(del.dataset.swdel);return}
    const rm=ev.target.closest('.rg-th button, .sw-phitem .ph button');if(rm&&rm.dataset.id){const p=curPhotos.find(x=>x.id===rm.dataset.id);if(p){p.removed=true;rgRender();bindFormPhotoUi();persistDraft()}}
  });
  w.addEventListener('input',ev=>{const o=ev.target.closest&&ev.target.closest('[data-swwo]');if(o){const it=swItems.find(x=>x.id===o.dataset.swwo);if(it){it.wo=o.value.slice(0,SW_WO_MAX);persistDraft()}return}
    const t=ev.target.closest&&ev.target.closest('[data-swtitle]');if(!t)return;const it=swItems.find(x=>x.id===t.dataset.swtitle);if(it)it.title=t.value.slice(0,SW_TITLE_MAX)})}
const SW_CAP={noCnt:true};/* v109 (t407u) */
/* v101 (t375u/t376u): one special job – its own heading, work type, route / place, names and Before / After pairs */
function swBlockHTML(e,ph,item,routeName,placeNames,no,total){
  const kOrd=p=>p.kind==='before'?0:p.kind==='after'?1:2;ph=ph.slice().sort((a,b)=>kOrd(a)-kOrd(b)||((+a.ts||0)-(+b.ts||0)));
  const be=ph.filter(p=>p.kind==='before'),af=ph.filter(p=>p.kind==='after'),ot=ph.filter(p=>p.kind!=='before'&&p.kind!=='after');
  const pk=ph.filter(p=>!grpPhoto(p,e)),shared=pk.length>0&&pk.every(p=>wkHas(p.wk)&&wkSig(p.wk)===wkSig(pk[0].wk));
  const n=Math.max(be.length,af.length);let rows='';
  for(let i=0;i<n;i++)rows+=`<div class="ba-row pair sw-pair">${baFrame(be[i]||null,e,'മുമ്പ്','Before',shared,SW_CAP)}${baFrame(af[i]||null,e,'ശേഷം','After',shared,SW_CAP)}</div>`;
  for(let i=0;i<ot.length;i+=2){const a=ot[i],b=ot[i+1];const lb=p=>{const t=PH_KIND[p.kind];if(p.kind==='present'){const c=pcPairFor(p,e,PC_DEF);return [c.ml,c.en]}return [(t&&t[1])||'ഫോട്ടോ',(t&&t[2])||'Photo']};
    rows+=`<div class="ba-row pair sw-pair">${baFrame(a,e,...lb(a),shared,SW_CAP)}${b?baFrame(b,e,...lb(b),shared,SW_CAP):''}</div>`}
  if(!rows)return '';
  const pids=[];(item.p||[]).forEach(id=>{if(!pids.includes(id))pids.push(id)});ph.forEach(p=>{const id=(e.phPlaces||{})[p.id];if(id&&!pids.includes(id))pids.push(id)});
  const pn=pids.map(id=>placeNames[id]||((e.rpStats&&e.rpStats[id]&&e.rpStats[id].n)||'')).filter(Boolean).join(', ');
  const ty=swTypeText(item.w,item.wo),tyEn=swTypeEn(item.w);
  const title=swCleanTitle(item.t)||ty||'പ്രത്യേക ജോലി';
  const who=wkMergeList(pk.map(p=>p.wk));
  const meta=[ty?`<span>ജോലിയുടെ തരം <i>Work type</i>: <b>${esc(ty)}</b>${tyEn&&item.w!=='other'?` <i>(${esc(tyEn)})</i>`:''}</span>`:'',
    routeName?`<span>റൂട്ട് <i>Route</i>: <b>${esc(routeName)}</b></span>`:'',pn?`<span>സ്ഥലം <i>Place</i>: <b>${esc(pn)}</b></span>`:'',
    item.d?'<span>നില <i>Status</i>: <b>✓ ചെയ്തു</b> <i>(Done)</i></span>':''].filter(Boolean).join('');
  const whoH=wkHas(who)?`<div class="sw-who">${wkNorm(who).map(g=>`<span>👥 ${esc(wkRoleLabel(g.r))}: <b>${esc(canonNames(g.n,String(e.workerName||'').trim()).join(', '))}</b></span>`).join('')}</div>`:'';
  return `<div class="sw-sec" data-swi="${esc(item.i||'')}"><div class="sw-head">⭐ ${total>1?no+'. ':''}${esc(title)}</div>${meta?`<div class="sw-pln sw-meta2">${meta}</div>`:''}${whoH}<div class="ba-pack sw-pack">${rows}</div></div>`}
/* v101: every special job of the entry, in its own section after all other photos (t376u: it stays at the end, never inside the route attendance) */
function swSectionHTML(e,work){const sw=(work||[]).filter(p=>p&&p.sw&&!isTeamKind(p.kind));if(!sw.length)return '';
  const L=(Array.isArray(e&&e.swItems)?e.swItems:[]).filter(x=>x&&x.i);
  const routes=(e&&e.routeGrid&&Array.isArray(e.routeGrid.routes))?e.routeGrid.routes:[];const rn={},pn={};
  routes.forEach(R=>{rn[R.id]=R.n||'';(R.p||[]).forEach(pl=>{pn[pl.i]=pl.n})});
  if(typeof rtRoutes!=='undefined')(rtRoutes||[]).forEach(R=>{if(!rn[R.id])rn[R.id]=R.name||'';(R.places||[]).forEach(pl=>{if(!pn[pl.id])pn[pl.id]=pl.n})});
  const items=L.filter(it=>sw.some(p=>p.sw===it.i)).map(it=>({it,ph:sw.filter(p=>p.sw===it.i)}));
  const orphan=sw.filter(p=>!L.some(it=>it.i===p.sw));if(orphan.length)items.push({it:{i:'',t:''},ph:orphan});
  const blocks=items.map((x,k)=>swBlockHTML(e,x.ph,x.it,rn[x.it.r]||'',pn,k+1,items.length)).join('');if(!blocks)return '';
  return `<section class="sw-dsec"><div class="sw-dh"><b>⭐ പ്രത്യേക ജോലി <i>Special work</i></b><span>ദൈനംദിന ശുചീകരണ പ്രവർത്തനങ്ങൾ – പതിവ് റൂട്ട് ഹാജരിൽ നിന്ന് വേറിട്ട് <i>(Daily cleaning – separate from the regular route attendance)</i></span></div>${blocks}</section>`}
/* v101: app detail view – special jobs listed on their own, not among the ordinary Before / After photos */
function swViewHTML(e,photos){const sw=(photos||[]).filter(p=>p&&p.sw&&!isTeamKind(p.kind));if(!sw.length)return '';
  const L=(Array.isArray(e&&e.swItems)?e.swItems:[]).filter(x=>x&&x.i);const items=L.filter(it=>sw.some(p=>p.sw===it.i)).map(it=>({it,ph:sw.filter(p=>p.sw===it.i)}));
  const orphan=sw.filter(p=>!L.some(it=>it.i===p.sw));if(orphan.length)items.push({it:{i:'',t:''},ph:orphan});
  return `<div class="sw-view"><div class="rp-sub">⭐ പ്രത്യേക ജോലി <span class="en">(Special work)</span></div>${items.map(x=>{const ty=swTypeText(x.it.w,x.it.wo),t=swCleanTitle(x.it.t)||ty||'പ്രത്യേക ജോലി';const who=wkMergeList(x.ph.map(p=>p.wk));
    return `<div class="sw-vi"><div class="sw-vh"><b>${esc(t)}</b>${ty&&ty!==t?` · 🛠️ ${esc(ty)}`:''}${x.it.d?' <span class="sw-done">✓ ചെയ്തു</span>':''}</div>${wkHas(who)?`<div class="sw-who">${esc(wkTextE(who,e))}</div>`:''}<div class="rp-ph">${x.ph.map(p=>`<figure><img data-ph="${esc(p.id||'')}" alt="" decoding="async" data-cap="${esc(p.kind==='before'?'മുമ്പ്':p.kind==='after'?'ശേഷം':'ഫോട്ടോ')}"><figcaption>${p.kind==='before'?'മുമ്പ് (Before)':p.kind==='after'?'ശേഷം (After)':''}</figcaption>${rpCapHTML(p,e,SW_CAP)}${phNoteHTML(p)}</figure>`).join('')}</div></div>`}).join('')}</div>`}
function swStatusHTML(e,photos){const L=e&&Array.isArray(e.swItems)?e.swItems:[];if(!L.length)return '';
  const pp=e.phPlaces||{};
  return `<div class="sw-stat"><div class="rp-sub">➕ പ്രത്യേക ജോലി <i>Special work</i></div>`+L.map(it=>{
    const n=(photos||[]).filter(p=>p.sw===it.i).length;
    const pn=(it.p||[]).map(id=>{const ph=(photos||[]).find(p=>pp[p.id]===id);return id}).length;
    const names=(it.p||[]).map(id=>{const s=e.rpStats&&e.rpStats[id];return (s&&s.n)||id}).filter(Boolean).join(', ');
    return `<div class="sw-sline"><b>${esc(it.t||'')}</b>${it.d?' · ✓ ചെയ്തു':''}${names?' · '+esc(names):''} · ${n} ഫോട്ടോ</div>`}).join('')+'</div>'}

function rgWkApplyRoute(rid){const R=rtRoutes.find(r=>r.id===rid);if(!R)return;
  const ids=new Set((R.places||[]).map(p=>p.id));
  const ph=wkWorkLive().filter(p=>!p.sw&&p.rp&&ids.has(p.rp));
  const src=ph.find(p=>wkHas(p.wk));if(!src)return toast('⚠️ പേരുകളില്ല (No names to copy)');
  return wkCopyTo(src,ph.filter(p=>p.id!==src.id),'ഈ റൂട്ടിലെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other attendance photos on this route have different names. Replace them?)')}
function rgWkApplySection(rid,sid){const R=rtRoutes.find(r=>r.id===rid);if(!R)return;
  const ids=new Set((R.places||[]).filter(p=>p.s===sid).map(p=>p.id));
  const ph=wkWorkLive().filter(p=>!p.sw&&p.rp&&ids.has(p.rp));
  const src=ph.find(p=>wkHas(p.wk));if(!src)return toast('⚠️ പേരുകളില്ല (No names to copy)');
  return wkCopyTo(src,ph.filter(p=>p.id!==src.id),'ഈ ഭാഗത്തെ മറ്റ് ഫോട്ടോകളിൽ മറ്റ് പേരുകളുണ്ട്. മാറ്റണോ? (Other attendance photos in this section have different names. Replace them?)')}
function initRgUi(){if(initRgUi.ok)return;initRgUi.ok=1;initLvUi();const w=$('#fRgWrap');
  if(w){w.addEventListener('toggle',ev=>{const d=ev.target.closest&&ev.target.closest('details.rg-pendbox');if(!d)return;const id=d.dataset.rgpend;if(!id)return;if(d.open)rgPendOpen.add(id);else rgPendOpen.delete(id)},true);
    w.addEventListener('input',ev=>{const t=ev.target.closest&&ev.target.closest('[data-rgmn]');if(!t)return;const v=t.value.slice(0,RG_MISS_NOTE_MAX);if(v.trim())rgMissNotes[t.dataset.rgmn]=v;else delete rgMissNotes[t.dataset.rgmn];persistDraft()});
    w.addEventListener('change',ev=>{if(ev.target.id==='fRgShow'){rgOn=ev.target.checked;rgRender();persistDraft()}});
    w.addEventListener('click',ev=>{
      const c=ev.target.closest('[data-rgroute]');
      if(c){const id=c.dataset.rgroute;if(!rgSel)rgSel=rgAutoIds();rgSel=rgSel.includes(id)?rgSel.filter(x=>x!==id):[...rgSel,id];rgRender();persistDraft();return}
      const t=ev.target.closest('[data-rgwk]');
      if(t){ev.preventDefault();const id=t.dataset.rgwk;if(rgWkOpen.has(id))rgWkOpen.delete(id);else rgWkOpen.add(id);rgRender();return}
      const sa=ev.target.closest('[data-wksecall]');
      if(sa){ev.preventDefault();const [a,b]=String(sa.dataset.wksecall).split('|');void rgWkApplySection(a,b);return}
      const all=ev.target.closest('[data-wkrouteall]');
      if(all){ev.preventDefault();void rgWkApplyRoute(all.dataset.wkrouteall)}})}
  const tn=$('#rgTxtN');
  if(tn){const fill=()=>{tn.value=rgTexts().n};fill();const rs=$('#rgTxtSave'),rr=$('#rgTxtReset');
    if(rs)rs.onclick=()=>{rgTxtN=tn.value.trim().slice(0,RG_TXT_MAX);if(rgTxtN===RG_TXT_N0)rgTxtN='';rgSaveTxtLocal();void wkPush();fill();toast('✅ എഴുത്ത് സേവ് ചെയ്തു (Saved)')};
    if(rr)rr.onclick=()=>{rgTxtN='';rgSaveTxtLocal();void wkPush();fill();toast('↩️ ഡിഫോൾട്ട് എഴുത്ത് (Default text restored)')};
    const d=$('#rgTxtBox');if(d)d.addEventListener('toggle',()=>{if(d.open)fill()})}
  swBind();swLoadTitlesLocal()}
/* ---- PDF / print / jsPDF route section (vector cards, no external images) ---- */
const RG_SVG_NO='<svg class="rg-ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" aria-hidden="true"><circle cx="60" cy="42" r="31" fill="#eceee9" stroke="#b4bfb8" stroke-width="2.5"/><path d="M60 66c-9.5-10.5-14-18-14-25.5a14 14 0 0 1 28 0C74 48 69.500 55.500 60 66z" fill="none" stroke="#98a79e" stroke-width="3.2" stroke-linejoin="round"/><circle cx="60" cy="40.500" r="5" fill="none" stroke="#98a79e" stroke-width="3.2"/><path d="M38 88h44" stroke="#c9d1cb" stroke-width="2.5" stroke-linecap="round"/></svg>';
const RG_STAR='<svg class="rg-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.500 6 20.900l1.300-6.700-5-4.700 6.800-.8z" fill="#a82222"/></svg>';
/* v89: the route grid crops every photo to 4:3 (cover), which cut off the v85 location-stamp strip burned under the picture.
   For stamped photos: crop only the PICTURE part to 4:3 as before, then add the stamp strip full width under it (uniform scale, no stretch). */
async function rgFitStamped(p){try{if(!p||p.__fit)return;const src=phFullSrc(p);if(!src)return;const im=await loadImage(src);const w=im.naturalWidth,h=im.naturalHeight;if(!w||!h||w<80)return;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const col=x.getImageData(1,0,1,h).data;let bh=0;
  for(let y=h-1;y>=0;y--){const i=y*4;if(Math.abs(col[i]-16)<=16&&Math.abs(col[i+1]-32)<=16&&Math.abs(col[i+2]-26)<=16)bh++;else break}
  if(bh<10||bh>h*0.4)bh=0;
  if(bh){const bd=x.getImageData(0,h-bh,w,bh).data;let br=0;for(let i=0;i<bd.length;i+=16)if(bd[i]>200&&bd[i+1]>200&&bd[i+2]>200)br++;if(br<12)bh=0}
  /* v90: the WHOLE photo is kept (a camera app burns its own time stamp into the bottom of portrait photos, which a 4:3 crop removed).
     Only the band colour is filled at the sides when the photo is portrait, so the cell looks tidy; nothing is cropped or stretched. */
  /* v98 (t367u): no band -> the stored photo itself is used (no 0.9 re-encode, no width cap, no 4:3 side padding); portrait photos sit in 3:4 cells */
  if(!bh){p.__fit={src,ar:w+'/'+h,bh:0,ph:h,por:h>w*1.1};c.width=c.height=0;return}
  const h0=h-bh,W0=Math.min(w,1600),SH=Math.round(h0*W0/w),BH=Math.max(0,Math.round(bh*W0/w));
  const por=SH+BH>W0*1.1,OW=por?W0:Math.max(W0,Math.round(SH*4/3));
  const o=document.createElement('canvas');o.width=OW;o.height=SH+BH;const ox=o.getContext('2d');
  ox.fillStyle='#faf8f1';ox.fillRect(0,0,OW,SH+BH);/* v93: light, print-friendly side fill (was dark) */
  ox.drawImage(im,0,0,w,h0,(OW-W0)/2,0,W0,SH);if(bh)ox.drawImage(im,0,h0,w,bh,(OW-W0)/2,SH,W0,BH);/* stamp band keeps its natural width, never stretched */
  p.__fit={src:o.toDataURL('image/jpeg',0.92),ar:OW+'/'+(SH+BH),bh:BH,ph:SH,por};c.width=c.height=0;o.width=o.height=0}catch(err){}}
async function rgFitStampedAll(photos,e){const ids=new Set(Object.keys((e&&e.phPlaces)||{}));await Promise.all((photos||[]).filter(p=>p&&(p.rp||ids.has(p.id))&&!p.sw).map(rgFitStamped))}
function rgGridHTML(e,work){const g=e&&e.routeGrid;const none={html:'',used:new Set()};if(!g||!g.show||!Array.isArray(g.routes)||!g.routes.length)return none;
  const pp=e.phPlaces||{},used=new Set();const tN=String(g.t0||RG_TXT_N0);
  const cats=new Set(work.map(p=>workPhotoCat(p,e)).filter(Boolean)),multiCat=cats.size>1;
  const kindIdx=k=>{const i=RG_KINDS.findIndex(x=>x[0]===k);return i<0?9:i};
  const circle=jdEntryCircle(e)||JD_CIRCLE_DEFAULT;/* v93: same circle as the jurisdiction row */
  const names=[];const nk0=x=>String(x).split(' — ')[0].trim().toLowerCase();const addN=n=>{n=String(n||'').trim();const main=nk0(e.workerName||'');if(n&&!names.some(x=>nk0(x)===nk0(n)||nameAliasOf(nk0(x),nk0(n)))&&!(main&&nameAliasOf(nk0(n),main)))names.push(n)};/* v93: alias (രാഹുൽ = Rahul Krishnan) not repeated */
  addN(workerLabel(ofWN(e))||ofWN(e));
  {const onLv=lvLeaveNameSet(e);crewOf(e).forEach(n=>{if(!onLv.has(nameKey(n)))addN(n)})}
  const secs=[];
  g.routes.forEach(R=>{const places=Array.isArray(R.p)?R.p:[];const ids=new Set(places.map(x=>x.i));
    const swHere=(Array.isArray(e.swItems)?e.swItems:[]).filter(it=>it&&it.r===R.id);
    const swPlaceIds=new Set();swHere.forEach(it=>{const has=work.some(p=>p.sw===it.i);if(has)(it.p||[]).forEach(id=>swPlaceIds.add(id))});
    /* v101 (t375u/t376u): special-job photos are NOT route attendance photos, even when the job's place is a regular-route place (they carry that place in phPlaces).
       They are left out of the grid and printed only in the separate special-work section at the end. */
    const mine=work.filter(p=>!p.sw&&ids.has(pp[p.id]));mine.forEach(p=>{used.add(p);wkOf(p).forEach(x=>x.n.forEach(addN))});
    const swOn=pl=>swHere.filter(it=>work.some(p=>p.sw===it.i)&&((it.p||[]).includes(pl.i)||work.some(p=>p.sw===it.i&&pp[p.id]===pl.i)));
    const pick=ph=>{const att=ph.filter(p=>!p.sw);
      const rnk=p=>p.kind==='after'?0:p.kind==='present'?1:isRouteKind(p.kind)?2:p.kind==='before'?3:4;
      if(att.length)return att.slice().sort((a,b)=>rnk(a)-rnk(b)||((b.ts||0)-(a.ts||0)))[0];
      const swb=ph.filter(p=>p.sw&&p.kind==='before');
      if(swb.length)return swb.slice().sort((a,b)=>((b.ts||0)-(a.ts||0)))[0];
      const swa=ph.filter(p=>p.sw&&p.kind==='after');
      if(swa.length)return swa.slice().sort((a,b)=>((b.ts||0)-(a.ts||0)))[0];
      return ph.slice().sort((a,b)=>((b.ts||0)-(a.ts||0)))[0]};
    let done=0;
    const built=places.map(pl=>{
      const tagged=mine.filter(p=>pp[p.id]===pl.i);
      const ph=tagged;
      if(!ph.length){const sl=swOn(pl);if(sl.length){done++;return {pl,p:null,swRef:sl.map(it=>swCleanTitle(it.t)||swTypeText(it.w,it.wo)||'പ്രത്യേക ജോലി')}}}
      if(ph.length){done++;const p=pick(ph);ph.forEach(x=>used.add(x));
        /* v96: every photo taken for a place is shown (v74 had cut this to one photo + a '+N' badge, so extra photos were saved but never printed) */
        const extra=tagged.length>1?tagged.filter(x=>x!==p).sort((a,b)=>((+a.ts||0)-(+b.ts||0))||String(a.id).localeCompare(String(b.id))):[];
        return {pl,p,extra,tagged,badgeN:tagged.length,nt:phNoteOf(p),st:tagged.length?rpCapHTML(p,e):'',cat:multiCat?((KIND[workPhotoCat(p,e)]||[])[1]||''):''}}
      return {pl,p:null}});
    const phCells=built.filter(x=>x.p);
    const allPh=phCells.flatMap(x=>[x.p,...(x.extra||[])]);
    const shared=!!(phCells.length&&allPh.every(q=>wkHas(q.wk)&&wkSig(q.wk)===wkSig(phCells[0].p.wk)));
    const sharedWk=shared?phCells[0].p.wk:null;
    const cells=built.map(x=>{const lst=[];
      if(!x.p&&x.swRef)return [`<figure class="rg-cell rg-swref"><div class="rg-box rg-card"><span class="rg-swst">⭐</span><p>പ്രത്യേക ജോലി മാത്രം<br><i>Special work only</i></p></div><figcaption><b>${esc(x.pl.n)}</b><span class="rg-k">${esc(x.swRef.join(', '))} – പ്രത്യേക ജോലി ഭാഗത്ത് <i>(see Special work)</i></span></figcaption></figure>`];
      if(!x.p)return [`<figure class="rg-cell rg-no"><div class="rg-box rg-card">${RG_SVG_NO}<p>${esc(tN)}</p></div><figcaption><b>${esc(x.pl.n)}</b><span class="rg-miss">ഹാജരായില്ല</span>${obsCaption(e,x.pl.i)}</figcaption></figure>`];
      const more=x.badgeN>1?`<span class="rg-badge">1/${x.badgeN}</span>`:'';
      const xw=wkHas(x.p.wk)?x.p.wk:((x.tagged||[]).find(q=>wkHas(q.wk))||{}).wk;const wt=!shared&&wkHas(xw)?wkTextE(xw,e):'';
      const when=(()=>{const t=+(x.p.ts||0);if(!t)return '';const d=new Date(t);if(isNaN(d))return '';const p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`})();
      const fit=x.p.__fit;const src=fit?fit.src:phFullSrc(x.p);
      lst.push(`<figure class="rg-cell rg-ph"${fit&&fit.por?' data-por="1"':''}>${rgCapHTML(x.p,e)}<div class="rg-box"><img src="${src}" alt=""><span class="rg-ok">✓ അറ്റൻഡ്</span>${''}${more}</div><figcaption>${x.st||`<b>${esc(x.pl.n)}</b>`}${x.cat?`<span class="rg-k">${esc(x.cat)}</span>`:''}${wt?`<span class="rg-w">${esc(wt)}</span>`:''}${x.nt?`<span class="rg-n">കുറിപ്പ്: ${unoteT(x.nt)}</span>`:''}${obsCaption(e,x.pl.i)}</figcaption></figure>`);
      (x.extra||[]).forEach((q,qi)=>{const qf=q.__fit,qs=qf?qf.src:phFullSrc(q),qn=phNoteOf(q),qw=!shared&&wkHas(q.wk)?wkTextE(q.wk,e):'';
        lst.push(`<figure class="rg-cell rg-ph rg-more"${qf&&qf.por?' data-por="1"':''}>${rgCapHTML(q,e)}<div class="rg-box"><img src="${qs}" alt=""><span class="rg-ok">✓ ${qi+2}/${x.badgeN}</span></div><figcaption><b>${esc(x.pl.n)}</b>${qw?`<span class="rg-w">${esc(qw)}</span>`:''}${qn?`<span class="rg-n">കുറിപ്പ്: ${unoteT(qn)}</span>`:''}</figcaption></figure>`)});
      return lst});
    const swH='';/* v101: special work moved to its own section (swSectionHTML) */
    secs.push({R,places,done,cells,swH,sharedWk,phs:built.map(x=>x.p?[x.p,...(x.extra||[])]:[]),cs:built.map(x=>x.pl.s||''),hp:built.map(x=>!!(x.p||x.swRef)),pls:built.map(x=>x.pl)})});
  const wn=names.slice(0,16).join(', ');
  const html=secs.map((S,i)=>{const col=S.cells.some(c=>c.some(h=>h.includes('rg-ph')))?3:4;
    const rowsOf=cl=>{const o=[];for(let k=0;k<cl.length;k+=col){const rw=cl.slice(k,k+col);const por=rw.filter(h=>h.includes('data-por="1"')).length*2>rw.length;o.push(`<div class="rg-row rg-c${col}${por?' rg-por':''}">${rw.join('')}</div>`)}return o};/* v98: a row of mostly portrait photos gets 3:4 cells (photo about 2x wider than in a 4:3 cell) */
    let rows;const scl=Array.isArray(S.R.sc)?S.R.sc:[];
    const hasSec=!!(scl.length&&S.cs.some(s=>s&&scl.some(x=>x.i===s)));
    const secNameOf=ix=>{const s=S.cs[ix];const sc=s&&scl.find(x=>x.i===s);return sc?sc.n:''};
    if(hasSec){rows=[];
      const parts=scl.map(sc=>({sc,ix:S.cs.map((s,ix)=>s===sc.i?ix:-1).filter(ix=>ix>=0)})).filter(p=>p.ix.length);
      const un=S.cs.map((s,ix)=>(!s||!scl.some(x=>x.i===s))?ix:-1).filter(ix=>ix>=0);if(un.length)parts.push({sc:null,ix:un});
      parts.forEach(p=>{const cl0=p.ix.filter(ix=>S.hp[ix]);const cl=cl0.flatMap(ix=>S.cells[ix]);const a=cl0.length,tot=p.ix.length;if(!cl.length)return;
        const dw=wkMergeList(cl0.flatMap(ix=>S.phs[ix]||[]).filter(q=>!grpPhoto(q,e)).map(q=>q.wk));const who=wkHas(dw)?secDoneWhoHTML(dw,p.sc?{id:p.sc.i,n:p.sc.n,w:p.sc.w}:null,e):p.sc?secWhoHTML({id:p.sc.i,n:p.sc.n,w:p.sc.w},e.wkLeave):'';
        rows.push(`<div class="rg-sh"><b>${esc(p.sc?p.sc.n:'മറ്റ് സ്ഥലങ്ങൾ')}</b>${who?` · <span class="rg-sw">${who}</span>`:''} · <span class="rg-sc">അറ്റൻഡ് ${a}/${tot}</span></div>`);
        rowsOf(cl).forEach(r=>rows.push(r))})}
    else rows=rowsOf(S.cells.filter((c,ix)=>S.hp[ix]).flat());
    /* v88: places not visited today → compact table (serial, place [+ section], note column) */
    const miss=S.pls.map((pl,ix)=>({pl,ix})).filter(x=>!S.hp[x.ix]);
    const mn=(e.routeGrid&&e.routeGrid.mn)||{};
    const missH=miss.length?`<div class="rg-miss-wrap"><div class="rg-miss-h">അറ്റൻഡ് ചെയ്യാത്ത സ്ഥലങ്ങൾ <i>Places not visited</i> · ${miss.length}</div><table class="rg-mtbl"><colgroup><col class="c1"><col class="c2"><col class="c3"></colgroup><thead><tr><th>#</th><th>സ്ഥലം <i>Place</i></th><th>കുറിപ്പ് <i>Note</i></th></tr></thead><tbody>${miss.map((x,k)=>`<tr><td class="rg-msn">${k+1}</td><td class="rg-mpn"><b>${esc(x.pl.n)}</b>${hasSec&&secNameOf(x.ix)?`<span class="rg-msec">${esc(secNameOf(x.ix))}</span>`:''}${obsCaption(e,x.pl.i)}</td><td class="rg-mnote">${mn[x.pl.i]?unoteT(mn[x.pl.i]):''}</td></tr>`).join('')}</tbody></table></div>`:'';
    const last=i===secs.length-1;const pct=S.places.length?Math.round(S.done/S.places.length*100):0;
    const pill=`<div class="rg-official"><span>For Official Use Only</span></div>`;
    const swH=S.swH||'';
    const endPill=last&&!swH&&!missH;
    let tail=swH+missH+(last?pill:'');
    if(rows.length&&endPill)rows[rows.length-1]=`<div class="rg-endwrap">${rows[rows.length-1]}${pill}</div>`,tail=swH;else if(!rows.length&&endPill)rows.push(pill),tail='';
    const wkL=S.sharedWk?wkCrewBoxHTML(S.sharedWk,e):'';
    return `<section class="rg-sec"><div class="rg-head"><div class="rg-pill">${esc(jdCorp())} / ${esc(circle)}</div><div class="rg-title">റൂട്ട് ഹാജർ <i>Route Attendance</i></div><div class="rg-route">റൂട്ട് <i>Route</i>: <u>${esc(S.R.n||'')}</u></div><div class="rg-by">ശുചീകരണ ജോലിക്കാർ <i>Name of sanitation Worker</i>: <b>${esc(wn)}</b></div><div class="rg-banner"><div class="rg-bn"><span>അറ്റൻഡ് ചെയ്തത്</span><b>${S.done}</b><i>/</i><span>ആകെ</span><b>${S.places.length}</b></div><div class="rg-bar"><i style="width:${pct}%"></i></div></div>${wkL}</div>${rows.join('')}${tail}</section>`}).join('');
  return {html,used}}
/* v88: daily report – the same 'places not visited' table without the route grid */
function rgMissOnlyHTML(e,photos){const g=e&&e.routeGrid;if(!g||!g.show||!Array.isArray(g.routes)||!g.routes.length)return '';
  const pp=e.phPlaces||{},work=(photos||[]).filter(p=>!isTeamKind(p.kind)),mn=g.mn||{};
  return g.routes.map(R=>{const places=Array.isArray(R.p)?R.p:[];const ids=new Set(places.map(x=>x.i));
    const swHere=(Array.isArray(e.swItems)?e.swItems:[]).filter(it=>it&&it.r===R.id);
    const mine=work.filter(p=>ids.has(pp[p.id])||(p.sw&&swHere.some(it=>it.i===p.sw)));
    const visited=pl=>{if(mine.some(p=>pp[p.id]===pl.i))return true;return mine.some(p=>p.sw&&swHere.some(it=>it.i===p.sw&&(it.p||[]).includes(pl.i)))};
    const scl=Array.isArray(R.sc)?R.sc:[];const hasSec=scl.length&&places.some(x=>x.s&&scl.some(y=>y.i===x.s));
    const miss=places.filter(pl=>!visited(pl));if(!miss.length)return '';
    const sn=pl=>{const sc=pl.s&&scl.find(y=>y.i===pl.s);return sc?sc.n:''};
    return `<div class="rg-miss-wrap"><div class="rg-miss-h">അറ്റൻഡ് ചെയ്യാത്ത സ്ഥലങ്ങൾ <i>Places not visited</i> · ${esc(R.n||'')} · ${miss.length}</div><table class="rg-mtbl"><colgroup><col class="c1"><col class="c2"><col class="c3"></colgroup><thead><tr><th>#</th><th>സ്ഥലം <i>Place</i></th><th>കുറിപ്പ് <i>Note</i></th></tr></thead><tbody>${miss.map((pl,k)=>`<tr><td class="rg-msn">${k+1}</td><td class="rg-mpn"><b>${esc(pl.n)}</b>${hasSec&&sn(pl)?`<span class="rg-msec">${esc(sn(pl))}</span>`:''}${obsCaption(e,pl.i)}</td><td class="rg-mnote">${mn[pl.i]?unoteT(mn[pl.i]):''}</td></tr>`).join('')}</tbody></table></div>`}).join('')}
function rgStatusHTML(e,photos){const g=e&&e.routeGrid;if(!g||!g.show||!Array.isArray(g.routes))return '';
  const pp=e.phPlaces||{};const have=new Set((photos||[]).map(p=>pp[p.id]).filter(Boolean));
  (Array.isArray(e.swItems)?e.swItems:[]).forEach(it=>{const ph=(photos||[]).filter(p=>p.sw===it.i);if(!ph.length)return;(it.p||[]).forEach(id=>have.add(id));ph.forEach(p=>{const id=pp[p.id];if(id)have.add(id)})});
  const lines=g.routes.map(R=>{const pl=R.p||[];const dn=pl.filter(x=>have.has(x.i));const pend=pl.filter(x=>!have.has(x.i));
    const pn=pend.map(x=>esc(x.n)).join(', ');
    const st=Array.isArray(R.sc)&&R.sc.length?R.sc.map(s=>{const m=pl.filter(x=>x.s===s.i);return m.length?`${esc(s.n)} ${m.filter(x=>have.has(x.i)).length}/${m.length}`:''}).filter(Boolean).join(' · '):'';
    return `<div class="rg-sline"><b>🛣️ ${esc(R.n||'')}</b> · അറ്റൻഡ് ചെയ്തത് ${dn.length} / ആകെ ${pl.length}${st?` <span class="rg-ssec">(${st})</span>`:''}${pend.length?`<div class="rg-pend">ഫോട്ടോ ഇല്ലാത്തവ: ${pn}</div>`:''}</div>`}).join('');
  return `<div class="rg-stat"><div class="rp-sub">🛣️ റൂട്ട് ഗ്രിഡ് <i>Route grid</i></div>${lines}</div>`}
function phNoteFieldHTML(p,ph,compact){const n=String(p&&p.note||''),len=Math.min(n.length,PH_NOTE_MAX),rows=compact?2:4;
  const qChips=PH_NOTE_CHIPS.map(c=>`<button type="button" class="phq-chip${n.trim()===c?' on':''}" data-phqchip="${p.id}" data-phqv="${esc(c)}">${esc(c)}</button>`).join('');
  return `<div class="phnote-w${compact?' cmp':''}"><label class="phnote-lbl">📝 കുറിപ്പ് <span class="en">(Note – optional)</span></label><textarea class="phnote" lang="ml" rows="${rows}" maxlength="${PH_NOTE_MAX}" placeholder="${ph}" data-id="${p.id}" aria-describedby="phn-${p.id}">${esc(n)}</textarea><div class="phq-chips" role="group" aria-label="പെട്ടെന്ന് ചേർക്കാവുന്ന കുറിപ്പുകൾ">${qChips}</div><div class="phnote-cnt" id="phn-${p.id}" aria-live="polite"><span class="phnote-n">${len}</span> / ${PH_NOTE_MAX}</div></div>`}
function fitPhNote(t){if(!t)return;t.style.height='auto';const base=t.closest&&t.closest('.phnote-w.cmp')?56:96;const min=Math.max(base,t.scrollHeight);const max=Math.max(min,Math.round(Math.min(240,window.innerHeight*0.42)));const h=Math.min(max,min)+'px';if(t.style.height!==h)t.style.height=h}
function bindFormPhotoUi(){
  $$('#v-new .ph button[data-id], #v-new .rg-th button[data-id]').forEach(b=>b.onclick=()=>{const p=curPhotos.find(x=>x.id===b.dataset.id);if(p)p.removed=true;renderFormPhotos();persistDraft()});
  $$('#v-new textarea.phnote').forEach(t=>{const upd=()=>{const p=curPhotos.find(x=>x.id===t.dataset.id);let v=t.value;if(v.length>PH_NOTE_MAX){v=v.slice(0,PH_NOTE_MAX);t.value=v}if(p)p.note=v;const c=t.parentElement&&t.parentElement.querySelector('.phnote-n');if(c)c.textContent=String(v.length);fitPhNote(t);persistDraft()};t.addEventListener('input',upd);fitPhNote(t)});
  $$('#v-new input.phname').forEach(t=>t.addEventListener('input',()=>{const p=curPhotos.find(x=>x.id===t.dataset.id);if(p)p.name=t.value.slice(0,TEAM_NAME_MAX);persistDraft()}));
  $$('#v-new input.phts').forEach(t=>t.addEventListener('change',()=>{const p=curPhotos.find(x=>x.id===t.dataset.id);if(!p)return;const v=localInputToTs(t.value);if(v)p.ts=v;persistDraft()}))}
function formPhotoSrc(p){return p.thumb||(p.isNew?(p.src||p.inline):'')||''}
function teamGroupItemHTML(p){return `<div class="phitem"><div class="ph"><img src="${formPhotoSrc(p)}" alt=""><button type="button" data-id="${p.id}" aria-label="remove">×</button></div><label class="phts-w"><span>സമയം <span class="en">(Time – photo or capture, editable)</span></span><input type="datetime-local" class="phts" data-id="${p.id}" value="${esc(tsToLocalInput(p.ts))}"></label>${phNoteFieldHTML(p,'പേരുകൾ / കുറിപ്പ് (Names / caption – optional)')}</div>`}
function formCatTicked(k){const id=({daily:'#fDaily',special:'#fSpecial',mass:'#fMass',night:'#fNight',aft:'#fAft',wst:'#fWst',oth:'#fOth'})[k]||'';return !!(id&&$(id)&&$(id).checked)}
function formPhSlotHTML(cat,kind){if(kind!=='present')return pcHasLegacy(cat,kind,inferredPhotoCat(editing))?pcLegacySlotHTML(cat,kind,false):'';const t=['📷','ഫോട്ടോ ചേർക്കുക','Add photo'];const cap=kind==='before'||kind==='after'||kind==='present'?' capture="environment"':'';
  return `<div class="phgroup"><div class="phlabel"><span class="dot ${esc(kind)}"></span><span class="phtxt">${esc(t[1])} <span class="en">(${esc(t[2])})</span></span></div>
    <div class="phbtns"><label class="tile"><svg class="ic lg"><use href="#i-camera"/></svg><span>ക്യാമറ<small>Camera</small></span><input type="file" accept="image/*"${cap} hidden data-kind="${esc(kind)}" data-cat="${esc(cat)}"></label><label class="tile alt"><svg class="ic lg"><use href="#i-image"/></svg><span>ഗാലറി<small>Gallery</small></span><input type="file" accept="image/*" multiple hidden data-kind="${esc(kind)}" data-cat="${esc(cat)}"></label></div>
    <div class="photos" id="ph-${esc(cat)}-${esc(kind)}"></div></div>`}
function renderWorkPhSections(){const box=$('#fWorkPh');if(!box)return;
  const have=new Set(curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)).map(phCatOf).filter(Boolean));
  const infer=inferredPhotoCat(editing);
  const uncatN=curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&!isRouteKind(p.kind)&&!p.sw&&!phCatOf(p)).length;
  const cats=PH_CAT_ORDER.filter(k=>formCatTicked(k)||have.has(k)||(infer===k&&uncatN));
  let html=cats.map(k=>{const v=KIND[k];return `<div class="phcat" data-cat="${esc(k)}"><div class="phlabel phcat-h"><span class="phtxt">${v?esc(v[0])+' ':''}${v?esc(v[1]):esc(k)} <span class="en">(${v?esc(v[2]):''})</span></span>${isGroupCat(k)?'':wkSumPill(wkPhotosOfCat(k),'cat:'+k)}</div>${PH_ORDER.map(kind=>formPhSlotHTML(k,kind)).join('')}</div>`}).join('');
  if(uncatN&&!infer)html+=`<div class="phcat phcat-uncat"><div class="phlabel phcat-h"><span class="phtxt">ഫോട്ടോകൾ <span class="en">(Photos – no category recorded)</span></span></div>${PH_ORDER.map(k=>{if(k!=='present')return pcLegacySlotHTML('',k,true);const t=['📷','ഫോട്ടോ','Photo'];return `<div class="phgroup"><div class="phlabel"><span class="dot ${esc(k)}"></span><span class="phtxt">${esc(t[1])} <span class="en">(${esc(t[2])})</span></span></div><div class="photos" id="ph-uncat-${esc(k)}"></div></div>`}).join('')}</div>`;
  box.innerHTML=html}
function phItemHTML(p){return `<div class="phitem" data-phid="${p.id}"><div class="ph"><img src="${formPhotoSrc(p)}" alt="">${gpBadge(p)}<button type="button" data-id="${p.id}" aria-label="remove">×</button></div>${wkBadgeHTML(p)}${owTypeHTML(p)}${wkPickHTML(p)}${rpRowHTML(p)}${pcPhotoPickHTML(p)}${npPhotoHTML(p)}${phNoteFieldHTML(p,'ഫോട്ടോയെക്കുറിച്ച് എഴുതുക (വേണമെങ്കിൽ)')}</div>`}
function renderFormPhotos(){renderWorkPhSections();
  for(const cat of PH_CAT_ORDER){for(const k of PH_ORDER){const box=$(`#ph-${cat}-${k}`);if(!box)continue;
    box.innerHTML=curPhotos.filter(p=>p.kind===k&&!p.removed&&phCatOf(p)===cat&&!isRouteKind(p.kind)&&!p.sw).map(phItemHTML).join('')}}
  const uncat=curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&!isRouteKind(p.kind)&&!p.sw&&!phCatOf(p));
  if(uncat.length){const fallback=inferredPhotoCat(editing)||'';
    for(const k of PH_ORDER){const box=$(fallback?`#ph-${fallback}-${k}`:`#ph-uncat-${k}`);if(!box)continue;
      box.insertAdjacentHTML('beforeend',uncat.filter(p=>p.kind===k).map(phItemHTML).join(''))}}
  const gStart=$('#phTeamGroupStart')||$('#phTeamGroup');if(gStart)gStart.innerHTML=curPhotos.filter(p=>isTeamGroupKind(p.kind)&&!isGroupEnd(p.kind)&&!p.removed).map(teamGroupItemHTML).join('');
  const gEnd=$('#phTeamGroupEnd');if(gEnd)gEnd.innerHTML=curPhotos.filter(p=>isGroupEnd(p.kind)&&!p.removed).map(teamGroupItemHTML).join('');
  const sBox=$('#phTeamSingle');if(sBox)sBox.innerHTML=curPhotos.filter(p=>p.kind==='team_single'&&!p.removed).map(p=>`<div class="phitem"><div class="ph"><img src="${formPhotoSrc(p)}" alt=""><button type="button" data-id="${p.id}" aria-label="remove">×</button></div><input type="text" class="phname" lang="ml" maxlength="${TEAM_NAME_MAX}" placeholder="പേര് (Name)" data-id="${p.id}" value="${esc(p.name||'')}">`).join('');
  document.querySelectorAll("#fWorkPh .phgroup.pc-legacy").forEach(g=>{if(!g.querySelector(".phitem"))g.remove()});
  rgRender();bindFormPhotoUi()}
if($('#fTeamMode'))$('#fTeamMode').addEventListener('click',e=>{const b=e.target.closest('[data-tm]');if(!b)return;e.preventDefault();setTeamMode(b.dataset.tm)});

/* ---------- form ---------- */
function renderDailyChips(){const box=$('#fWork');if(!box)return;let cur=new Set($$('#fWork input:checked').map(i=>i.value));
  const keep=new Set(editing?.works||[]);if(!cur.size&&keep.size)cur=new Set(keep);
  const list=dailyTypes.filter(t=>t.active!==false||keep.has(t.id)||cur.has(t.id));
  box.innerHTML=list.map(t=>`<label class="chip${cur.has(t.id)?' on':''}"><input type="checkbox" value="${esc(t.id)}"${cur.has(t.id)?' checked':''}><span>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}<br><span class="en">${esc(t.en||'')}</span></span></label>`).join('')+`<label class="chip${cur.has('other')?' on':''}"><input type="checkbox" value="other"${cur.has('other')?' checked':''}><span>➕ മറ്റുള്ളവ<br><span class="en">Other</span></span></label>`;
  $('#fWorkOther').style.display=cur.has('other')?'block':'none'}
renderDailyChips();
$('#fWork').addEventListener('change',e=>{const l=e.target.closest('.chip');if(l)l.classList.toggle('on',e.target.checked);if(e.target.value==='other')$('#fWorkOther').style.display=e.target.checked?'block':'none'});
function renderNightChips(){const box=$('#fNightWork');if(!box)return;let cur=new Set($$('#fNightWork input:checked').map(i=>i.value));
  const keep=new Set(editing?.nightWorks||[]);if(!cur.size&&keep.size)cur=new Set(keep);
  const list=nightTypes.filter(t=>t.active!==false||keep.has(t.id)||cur.has(t.id));
  box.innerHTML=list.map(t=>`<label class="chip${cur.has(t.id)?' on':''}"><input type="checkbox" value="${esc(t.id)}"${cur.has(t.id)?' checked':''}><span>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}<br><span class="en">${esc(t.en||'')}</span></span></label>`).join('')+`<label class="chip${cur.has('other')?' on':''}"><input type="checkbox" value="other"${cur.has('other')?' checked':''}><span>➕ മറ്റുള്ളവ<br><span class="en">Other</span></span></label>`;
  if($('#fNightOther'))$('#fNightOther').style.display=cur.has('other')?'block':'none'}
renderNightChips();
const XC_UI={aft:{on:'#fAft',wrap:'#fAftWrap',work:'#fAftWork',other:'#fAftOther'},wst:{on:'#fWst',wrap:'#fWstWrap',work:'#fWstWork',other:'#fWstOther'},oth:{on:'#fOth',wrap:'#fOthWrap',work:'#fOthWork',other:'#fOthOther'}};
const xcOn=k=>!!($(XC_UI[k].on)&&$(XC_UI[k].on).checked);const xcAnyOn=()=>XC_KEYS.some(xcOn);
function renderXcChips(k){const u=XC_UI[k],box=$(u.work);if(!box)return;let cur=new Set($$(u.work+' input:checked').map(i=>i.value));
  const keep=new Set(editing&&editing.xcWorks&&editing.xcWorks[k]||[]);if(!cur.size&&keep.size)cur=new Set(keep);
  const list=(xcTypes[k]||[]).filter(t=>t.active!==false||keep.has(t.id)||cur.has(t.id));
  box.innerHTML=list.map(t=>`<label class="chip${cur.has(t.id)?' on':''}"><input type="checkbox" value="${esc(t.id)}"${cur.has(t.id)?' checked':''}><span>${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}<br><span class="en">${esc(t.en||'')}</span></span></label>`).join('')+`<label class="chip${cur.has('other')?' on':''}"><input type="checkbox" value="other"${cur.has('other')?' checked':''}><span>➕ മറ്റുള്ളവ<br><span class="en">Other</span></span></label>`;
  if($(u.other))$(u.other).style.display=cur.has('other')?'block':'none'}
function renderXcAll(){XC_KEYS.forEach(renderXcChips)}
function xcSyncWraps(){XC_KEYS.forEach(k=>{const w=$(XC_UI[k].wrap);if(w)w.style.display=xcOn(k)?'block':'none'})}
XC_KEYS.forEach(k=>{const u=XC_UI[k];if($(u.work))$(u.work).addEventListener('change',e=>{const l=e.target.closest('.chip');if(l)l.classList.toggle('on',e.target.checked);if(e.target.value==='other')$(u.other).style.display=e.target.checked?'block':'none'})});
renderXcAll();
$('#fNightWork').addEventListener('change',e=>{const l=e.target.closest('.chip');if(l)l.classList.toggle('on',e.target.checked);if(e.target.value==='other')$('#fNightOther').style.display=e.target.checked?'block':'none'});
function renderGPS(){$('#gpsTxt').innerHTML=gps?`✅ ${gps.lat.toFixed(6)}, ${gps.lng.toFixed(6)} (±${Math.round(gps.acc)} m)`:'';$('#gpsClr').style.display=gps?'block':'none'}
$('#gpsBtn').onclick=()=>{if(!navigator.geolocation)return toast('⚠️ GPS ലഭ്യമല്ല');$('#gpsTxt').textContent='⏳ ലൊക്കേഷൻ എടുക്കുന്നു...';
  navigator.geolocation.getCurrentPosition(p=>{gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};renderGPS()},e=>{$('#gpsTxt').textContent='⚠️ ലൊക്കേഷൻ കിട്ടിയില്ല ('+e.message+')'},{enableHighAccuracy:true,timeout:20000})};
$('#gpsClr').onclick=()=>{gps=null;renderGPS()};
const massOn=()=>$('#fMass').checked||$('#fSpecial').checked;const dailyOn=()=>$('#fDaily').checked;const nightOn=()=>!!($('#fNight')&&$('#fNight').checked);
/* Squad alerts on an entry (optional PDF block). Snapshot is stored on the entry; the live log stays on this phone. */
const SA_MAX=24;
function saMaskNum(n){if(window.__sa&&__sa.maskNum)return __sa.maskNum(n);const d=String(n||'').replace(/\D/g,'');const ten=d.length===12&&d.startsWith('91')?d.slice(2):d.length===11&&d[0]==='0'?d.slice(1):d;return /^[6-9]\d{9}$/.test(ten)?ten.slice(0,2)+'XXXXXX'+ten.slice(-2):''}
function saCleanName(s){s=String(s||'').trim().slice(0,40);if(!s)return '';const digits=s.replace(/\D/g,'');if(digits.length>=10&&saMaskNum(s))return saMaskNum(s);return s.replace(/(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g,z=>saMaskNum(z)||'••••')}
function saBodyOf(x){let m=String((x&&x.m)||'').trim().replace(/^🚨\s*/,'');m=m.split(/\n(?:🕐|📍|👤)/)[0].trim();return m.slice(0,120)}
function saIstMs(ymd,hm){return Date.parse(ymd+'T'+hm+':00+05:30')}
function saWindow(date,night){const d=date||today();if(night)return {from:saIstMs(d,'16:00'),to:saIstMs(addDays(d,1),'10:00')};return {from:saIstMs(d,'00:00'),to:saIstMs(addDays(d,1),'00:00')}}
function saLocalLog(){try{if(window.__sa&&typeof __sa.getLog==='function'){const l=__sa.getLog();return Array.isArray(l)?l:[]}}catch(e){}return []}
function saTimeTxt(ms){try{return new Date(ms).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).replace(/\s+(am|pm)/i,m=>' '+m.trim().toUpperCase())}catch(e){return ''}}
function saMaskTxt(s){return String(s||'').replace(/(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g,z=>saMaskNum(z)||'••••')}
function saItemSnap(x){x=x||{};const to=(Array.isArray(x.to)?x.to:[]).map(saCleanName).filter(Boolean).slice(0,20);const o={t:+x.t||0,m:saBodyOf(x),n:Math.max(0,Math.min(60,Number(x.n)||to.length||0)),to};
  /* v99: work category (c), place (p), squad / officer (o), remarks (r), manual entry (k:'m') */
  const c=String(x.c||'');if(c&&KIND[c])o.c=c;[['p',100],['o',80],['r',200]].forEach(([f,mx])=>{const v=saMaskTxt(String(x[f]||'').replace(/\s+/g,' ').trim()).slice(0,mx);if(v)o[f]=v});if(x.k==='m')o.k='m';return o}
function saHasPhone(s){const c=String(s||'').replace(/[\s-]/g,'');return /(?:\+?91)?[6-9]\d{9}\b/.test(c)}
/* v99: squad alerts for every main work category. Alerts sent from this phone (alert.js log) in the duty window are listed under the category
   they were sent from (or moved to); details can also be typed in by hand (time, place, squad / officer, message, remarks). Saved in entry.squadAlerts.items[].c */
const SA_CATMAP='sa.catmap',SA_CATP='sa.catp';
let saManual=[],saNotes={},saCats={},saAddOpen='',saAddDraft={};
function saCatMap(){try{const m=JSON.parse(localStorage.getItem(SA_CATMAP)||'{}');return m&&typeof m==='object'?m:{}}catch(e){return {}}}
function saSetCat(t,c){const m=saCatMap();m[String(+t)]=c;const ks=Object.keys(m);if(ks.length>200)ks.sort((a,b)=>a-b).slice(0,ks.length-200).forEach(k=>delete m[k]);try{localStorage.setItem(SA_CATMAP,JSON.stringify(m))}catch(e){}}
function saTickedCats(){return PH_CAT_ORDER.filter(k=>formCatTicked(k))}
function saCatOf(t,fb){const k=String(+t);if(saCats[k])return saCats[k];const m=saCatMap();if(m[k])return m[k];
  try{const p=JSON.parse(localStorage.getItem(SA_CATP)||'null');if(p&&p.cat&&+t>=+p.at-5000&&+t<=+p.at+6*3600e3){saSetCat(k,p.cat);return p.cat}}catch(e){}return fb||''}
function saCatShort(k){const v=KIND[k];if(!v)return 'പൊതുവായത്';const m=/\(([^)]+)\)/.exec(v[1]);return v[0]+' '+(m?m[1]:v[1])}
function saLoadFromEntry(e){saManual=[];saNotes={};saCats={};saAddOpen='';saAddDraft={};const it=(e&&e.squadAlerts&&Array.isArray(e.squadAlerts.items))?e.squadAlerts.items:[];
  it.forEach(x=>{if(!x||!x.t)return;const s=saItemSnap(x);if(s.k==='m')saManual.push(s);if(s.r)saNotes[String(s.t)]=s.r;if(s.c)saCats[String(s.t)]=s.c})}
function saFormItems(){const date=$('#fDate')&&$('#fDate').value||today();const w=saWindow(date,nightOn());
  const saved=(editing&&editing.squadAlerts&&Array.isArray(editing.squadAlerts.items))?editing.squadAlerts.items:[];
  const map=new Map();saLocalLog().filter(x=>x&&x.t>=w.from&&x.t<w.to).forEach(x=>map.set(+x.t,saItemSnap(x)));
  saved.forEach(x=>{if(!x||x.t==null)return;const s=saItemSnap(x);if(s.k==='m')return;const o=map.get(+x.t);if(o)map.set(+x.t,{...o,...(s.p?{p:s.p}:{}),...(s.o?{o:s.o}:{})});else map.set(+x.t,s)});
  saManual.forEach(x=>{const s=saItemSnap(x);if(s.t)map.set(+s.t,{...s,k:'m'})});
  return [...map.values()].filter(x=>x.t&&x.m).sort((a,b)=>a.t-b.t).slice(0,SA_MAX)}
function saHm(ms){try{return new Date(ms).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false})}catch(e){return ''}}
function renderFormSa(){const box=$('#fSaList'),tog=$('#fSaShow');if(!box||!tog)return;
  const items=saFormItems();
  const saved=(editing&&editing.squadAlerts&&Array.isArray(editing.squadAlerts.items))?editing.squadAlerts.items:[];
  const savedOn=!!(editing&&editing.squadAlerts&&editing.squadAlerts.show&&saved.length);
  if(tog.dataset.ready!=='1'){tog.checked=savedOn||saManual.length>0;tog.dataset.ready='1'}
  const date=$('#fDate')&&$('#fDate').value||today();const w=saWindow(date,nightOn());
  const checked=new Set(savedOn?saved.map(x=>+x.t):items.map(x=>x.t));saManual.forEach(x=>checked.add(+x.t));
  if(savedOn)saLocalLog().filter(x=>x&&x.t>=w.from&&x.t<w.to&&!saved.some(s=>+s.t===+x.t)).forEach(x=>checked.add(+x.t));
  const prev=new Map([...box.querySelectorAll('input[data-sa-t]')].map(i=>[+i.dataset.saT,i.checked]));if(box.dataset.v99==='1')prev.forEach((v,k)=>{if(v)checked.add(k);else checked.delete(k)});
  const cats=saTickedCats();const fb=cats[0]||'';const catOf=x=>x.c||saCats[String(x.t)]||saCatOf(x.t,fb);
  const panels=[...cats];items.forEach(x=>{const c=catOf(x);if(!panels.includes(c))panels.push(c)});if(!panels.length)panels.push('');
  const who=x=>(x.to&&x.to.length)?esc(x.to.join(', '))+(x.n>x.to.length?' +'+(x.n-x.to.length):''):(x.n?esc(x.n+' പേർ'):'');
  const row=x=>{const t=String(x.t),c=catOf(x),wh=who(x);
    const mv=cats.length>1||(c&&!cats.includes(c))?`<select class="sa-mv" data-samove="${t}" aria-label="വിഭാഗം മാറ്റുക (Move to category)">${[...new Set([...cats,c])].map(k=>`<option value="${esc(k)}"${k===c?' selected':''}>${esc(saCatShort(k))}</option>`).join('')}</select>`:'';
    const det=[x.p?'📍 '+esc(x.p):'',x.o?'👮 '+esc(x.o):''].filter(Boolean).join(' · ');
    return `<div class="sa-it${x.k==='m'?' man':''}" data-sait="${t}"><label class="sa-fl"><input type="checkbox" data-sa-t="${t}" ${checked.has(+x.t)?'checked':''} ${tog.checked?'':'disabled'}><span class="sa-ft">${esc(saTimeTxt(x.t))}</span><span class="sa-fm">${esc(x.m)}</span>${wh?`<span class="sa-ff">${wh}</span>`:''}</label>
      <div class="sa-fx">${det?`<div class="sa-fd">${det}</div>`:''}<input type="text" class="sa-rem" data-sarem="${t}" lang="ml" maxlength="200" placeholder="കുറിപ്പ് / നടപടി (Remarks – optional)" value="${esc(saNotes[t]||x.r||'')}">${mv}${x.k==='m'?`<button type="button" class="sa-del" data-sadel="${t}" aria-label="നീക്കം ചെയ്യുക (Delete)">🗑️</button>`:''}</div></div>`};
  const addForm=k=>{const d=saAddDraft[k]||{};return `<div class="sa-addf" data-saaddf="${esc(k)}">
      <div class="sa-ag"><label>സമയം <i>Time</i><input type="time" data-saf="tm" value="${esc(d.tm||nowTime())}"></label><label>സ്ഥലം <i>Place</i><input type="text" data-saf="p" lang="ml" maxlength="100" value="${esc(d.p||'')}" placeholder="ഉദാ: കോടതി മുൻവശം"></label></div>
      <label>തിരുവനന്തപുരം നഗരസഭ/ സർക്കിൾ / സ്ക്വാഡ് തല അധികാരികൾ / ഓഫീസർ <i>Squad / officer</i><input type="text" data-saf="o" lang="ml" maxlength="80" value="${esc(d.o||'')}" placeholder="ഉദാ: ജെ.എച്ച്.ഐ – നൈറ്റ് സ്ക്വാഡ്"></label>
      <label>സന്ദേശം <i>Alert / finding</i><input type="text" data-saf="m" lang="ml" maxlength="120" value="${esc(d.m||'')}" placeholder="ഉദാ: മാലിന്യം തള്ളൽ കണ്ടെത്തി"></label>
      <label>കുറിപ്പ് / നടപടി <i>Remarks / action</i><input type="text" data-saf="r" lang="ml" maxlength="200" value="${esc(d.r||'')}"></label>
      <div class="sa-aact"><button type="button" class="btn sm" data-saaddok="${esc(k)}">✓ ചേർക്കുക <small>(Add)</small></button><button type="button" class="btn out sm" data-saaddx="1">റദ്ദാക്കുക</button></div></div>`};
  box.innerHTML=panels.map(k=>{const mine=items.filter(x=>catOf(x)===k);
    return `<div class="sa-cat" data-sacat="${esc(k)}"><div class="sa-cat-h">🚨 ${esc(saCatShort(k))} – തിരുവനന്തപുരം നഗരസഭ/ സർക്കിൾ / സ്ക്വാഡ് തല അധികാരികൾ – അലർട്ട് <span class="sa-cn">${mine.length}</span></div>
      ${mine.length?mine.map(row).join(''):'<p class="hint" style="margin:6px 0 0">ഈ സമയത്ത് അലർട്ടുകൾ ഇല്ല <span class="en">(No alerts in this duty window on this phone)</span></p>'}
      ${saAddOpen===k?addForm(k):''}
      <div class="sa-cact"><button type="button" class="btn out sm" data-sa-open data-sacat="${esc(k)}">📲 അലർട്ട് അയയ്ക്കുക <small>(Send)</small></button><button type="button" class="btn out sm" data-saadd="${esc(k)}">➕ വിവരം ചേർക്കുക <small>(Add details)</small></button></div></div>`}).join('');
  box.dataset.v99='1';box.classList.toggle('off',!tog.checked)}
function saListClick(ev){const t=ev.target;const op=t.closest('[data-sa-open][data-sacat]');if(op){try{localStorage.setItem(SA_CATP,JSON.stringify({cat:op.dataset.sacat,at:Date.now()}))}catch(e){}return}
  const ad=t.closest('[data-saadd]');if(ad){ev.preventDefault();saAddOpen=ad.dataset.saadd;renderFormSa();const f=document.querySelector('#fSaList [data-saaddf] [data-saf="m"]');if(f)f.focus();return}
  if(t.closest('[data-saaddx]')){ev.preventDefault();saAddOpen='';renderFormSa();return}
  const ok=t.closest('[data-saaddok]');if(ok){ev.preventDefault();const k=ok.dataset.saaddok,f=ok.closest('[data-saaddf]');const v=n=>String((f.querySelector('[data-saf="'+n+'"]')||{}).value||'').trim();
    const m=v('m')||(v('p')||v('o')?'സ്ക്വാഡ് പരിശോധന':'');if(!m)return toast('⚠️ സന്ദേശം അല്ലെങ്കിൽ സ്ഥലം എഴുതുക (Type the alert or the place)');
    const date=$('#fDate')&&$('#fDate').value||today();let tm=v('tm')||nowTime();let ms=saIstMs(date,tm);if(nightOn()&&tm<'10:00')ms=saIstMs(addDays(date,1),tm);if(!isFinite(ms))ms=Date.now();
    const used=new Set(saFormItems().map(x=>+x.t));while(used.has(ms))ms++;
    saManual.push(saItemSnap({t:ms,m,p:v('p'),o:v('o'),r:v('r'),c:k,k:'m',n:0,to:[]}));saCats[String(ms)]=k;if(v('r'))saNotes[String(ms)]=v('r');
    saAddOpen='';delete saAddDraft[k];const tog=$('#fSaShow');if(tog&&!tog.checked){tog.checked=true;tog.dataset.ready='1'}renderFormSa();persistDraft();toast('✓ തിരുവനന്തപുരം നഗരസഭ/ സർക്കിൾ / സ്ക്വാഡ് തല അധികാരികൾ – അലർട്ട് ചേർത്തു (Squad alert added)');return}
  const dl=t.closest('[data-sadel]');if(dl){ev.preventDefault();const k=String(dl.dataset.sadel);saManual=saManual.filter(x=>String(+x.t)!==k);delete saNotes[k];delete saCats[k];renderFormSa();persistDraft();return}}
function saListChange(ev){const t=ev.target;if(t.dataset&&t.dataset.samove){const k=String(t.dataset.samove);saCats[k]=t.value;saSetCat(k,t.value);saManual.forEach(x=>{if(String(+x.t)===k)x.c=t.value});renderFormSa();persistDraft();return}
  if(t.dataset&&t.dataset.saT)persistDraft()}
function saListInput(ev){const t=ev.target;if(t.dataset&&t.dataset.sarem!=null){saNotes[String(t.dataset.sarem)]=String(t.value||'').slice(0,200);persistDraft();return}
  if(t.dataset&&t.dataset.saf){const f=t.closest('[data-saaddf]');if(f){const k=f.dataset.saaddf;saAddDraft[k]={...(saAddDraft[k]||{}),[t.dataset.saf]:t.value}}}}
function saSnapshotFromForm(){const tog=$('#fSaShow');if(!tog||!tog.checked)return {show:false,items:[]};
  const all=saFormItems();const boxIn=$$('#fSaList input[data-sa-t]');const picked=new Set(boxIn.filter(i=>i.checked).map(i=>+i.dataset.saT));const shown=new Set(boxIn.map(i=>+i.dataset.saT));
  const cats=saTickedCats();const fb=cats[0]||'';
  const items=all.filter(x=>(picked.has(+x.t)||(x.k==='m'&&!shown.has(+x.t)))&&x.m).sort((a,b)=>a.t-b.t).slice(0,SA_MAX)
    .map(x=>{const s=saItemSnap(x);const c=x.c||saCats[String(x.t)]||saCatOf(x.t,fb);if(c&&KIND[c])s.c=c;const r=saMaskTxt(String(saNotes[String(x.t)]??x.r??'').trim()).slice(0,200);if(r)s.r=r;else delete s.r;
      if(saHasPhone(s.m)||s.to.some(saHasPhone)){s.m=saMaskTxt(s.m);s.to=s.to.map(saCleanName)}return s});
  return {show:items.length>0,items}}
function squadAlertsHTML(e){const s=e&&e.squadAlerts;if(!s||!s.show||!Array.isArray(s.items)||!s.items.length)return '';
  const who=x=>(x.to&&x.to.length)?esc(x.to.map(saCleanName).join(', '))+(x.n>x.to.length?` · ${x.n} പേർ`:''):(x.n?esc(x.n+' പേർ'):'–');
  const head='<div class="sa-pdf-h">തിരുവനന്തപുരം നഗരസഭ/ സർക്കിൾ / സ്ക്വാഡ് തല അധികാരികൾക്കുള്ള അലർട്ടുകൾ <i>Squad alerts</i></div>';
  if(!s.items.some(x=>x&&(x.c||x.p||x.o||x.r))){const rows=s.items.map(x=>`<tr><td>${esc(saTimeTxt(x.t))}</td><td>${esc(saBodyOf(x))}</td><td>${who(x)||'–'}</td></tr>`).join('');
    return `<div class="sa-pdf">${head}<table class="sa-pdf-tbl"><thead><tr><th>സമയം <i>Time</i></th><th>സന്ദേശം <i>Message</i></th><th>അയച്ചത് <i>Sent to</i></th></tr></thead><tbody>${rows}</tbody></table></div>`}
  /* v99: one small table per work category, in the fixed category order */
  const order=[...PH_CAT_ORDER,''];const groups=order.map(k=>({k,l:s.items.filter(x=>x&&((x.c&&KIND[x.c])?x.c:'')===k)})).filter(g=>g.l.length);
  const tbl=g=>{const P=g.l.some(x=>x.p),O=g.l.some(x=>x.o),R=g.l.some(x=>x.r),W=g.l.some(x=>(x.to&&x.to.length)||x.n);
    const th=`<tr><th class="sa-c-t">സമയം <i>Time</i></th>${P?'<th>സ്ഥലം <i>Place</i></th>':''}${O?'<th>തിരുവനന്തപുരം നഗരസഭ/ സർക്കിൾ / സ്ക്വാഡ് തല അധികാരികൾ / ഓഫീസർ <i>Squad / officer</i></th>':''}<th>സന്ദേശം <i>Message</i></th>${R?'<th>കുറിപ്പ് / നടപടി <i>Remarks</i></th>':''}${W?'<th>അയച്ചത് <i>Sent to</i></th>':''}</tr>`;
    const rows=g.l.map(x=>`<tr><td class="sa-c-t">${esc(saTimeTxt(x.t))}</td>${P?`<td>${esc(x.p||'–')}</td>`:''}${O?`<td>${esc(x.o||'–')}</td>`:''}<td>${esc(saBodyOf(x))}</td>${R?`<td>${x.r?unoteT(x.r):'–'}</td>`:''}${W?`<td>${who(x)}</td>`:''}</tr>`).join('');
    return `<div class="sa-pdf-g"><div class="sa-pdf-c">${g.k?catHeadingHTML(g.k):'പൊതുവായത് <i>General</i>'} · ${g.l.length}</div><table class="sa-pdf-tbl"><thead>${th}</thead><tbody>${rows}</tbody></table></div>`};
  return `<div class="sa-pdf sa-pdf-cats">${head}${groups.map(tbl).join('')}</div>`}
/* Night squad officers: per-entry list, optional on the PDF. Full mobile numbers are stored and printed when shown. */
const NO_MAX=20,NO_REC_KEY='no.recent';
function noNormMob(s){const d=String(s||'').replace(/\D/g,'');const ten=d.length===12&&d.startsWith('91')?d.slice(2):d.length===13&&d.startsWith('091')?d.slice(3):d.length===11&&d[0]==='0'?d.slice(1):d;return /^[6-9]\d{9}$/.test(ten)?ten:''}
function noPretty(n){n=noNormMob(n);return n?n.slice(0,5)+' '+n.slice(5):''}
function noCleanName(s){return String(s||'').trim().replace(/\s+/g,' ').slice(0,40)}
function noCleanDesig(s){return String(s||'').trim().replace(/\s+/g,' ').slice(0,30)}
function noItem(o){const name=noCleanName(o&&o.name),mob=noNormMob(o&&o.mob),desig=noCleanDesig(o&&o.desig);return (name&&mob)?{name,desig,mob}:null}
function noRecent(){try{const l=JSON.parse(localStorage.getItem(NO_REC_KEY)||'[]');return Array.isArray(l)?l.map(noItem).filter(Boolean):[]}catch(e){return []}}
function noRemember(items){if(!items||!items.length)return;let r=noRecent();items.slice().reverse().forEach(o=>{const x=noItem(o);if(!x)return;r=r.filter(y=>y.mob!==x.mob);r.unshift(x)});try{localStorage.setItem(NO_REC_KEY,JSON.stringify(r.slice(0,12)))}catch(e){}}
function noRowHTML(o){o=o||{};return `<div class="no-row" data-no-row><input class="no-name" type="text" maxlength="40" placeholder="പേര് (Name)" value="${esc(o.name||'')}" autocomplete="name"><div class="no-fields"><input class="no-desig" type="text" maxlength="30" list="noDesigList" placeholder="സ്ഥാനം (optional)" value="${esc(o.desig||'')}" autocomplete="off"><input class="no-mob" type="tel" inputmode="numeric" maxlength="13" placeholder="10 അക്ക മൊബൈൽ" value="${esc(o.mob||'')}" autocomplete="tel"></div><button type="button" class="no-del" data-no-del>✕ നീക്കുക</button></div>`}
function noRowsFromForm(){return $$('#fNoRows [data-no-row]').map(r=>noItem({name:r.querySelector('.no-name')&&r.querySelector('.no-name').value,desig:r.querySelector('.no-desig')&&r.querySelector('.no-desig').value,mob:r.querySelector('.no-mob')&&r.querySelector('.no-mob').value})).filter(Boolean).filter((x,i,a)=>a.findIndex(y=>y.mob===x.mob)===i).slice(0,NO_MAX)}
function noSnapshotFromForm(){if(!nightOn())return {nightOfficers:[],nightOfficersShow:false};const items=noRowsFromForm();const show=!!($('#fNoShow')&&$('#fNoShow').checked&&items.length);return {nightOfficers:items,nightOfficersShow:show}}
function noAddRow(o){const box=$('#fNoRows');if(!box)return;if($$('#fNoRows [data-no-row]').length>=NO_MAX){toast('⚠️ പരമാവധി '+NO_MAX+' പേർ');return}
  const empty=[...$$('#fNoRows [data-no-row]')].find(r=>{const n=(r.querySelector('.no-name')?.value||'').trim(),m=(r.querySelector('.no-mob')?.value||'').trim();return !n&&!m});
  if(o&&o.mob&&empty){const x=noItem(o)||o;empty.querySelector('.no-name').value=x.name||'';empty.querySelector('.no-desig').value=x.desig||'';empty.querySelector('.no-mob').value=x.mob||'';empty.querySelector('.no-mob').classList.remove('bad')}
  else box.insertAdjacentHTML('beforeend',noRowHTML(o&&o.mob?noItem(o)||o:o));refreshNoChrome()}
function noImportFromAlert(){const list=(window.__sa&&Array.isArray(__sa.squad)?__sa.squad:[]);const have=new Set(noRowsFromForm().map(x=>x.mob));let n=0;
  list.forEach(m=>{const it=noItem({name:m.name||'ഉദ്യോഗസ്ഥൻ',mob:m.num});if(!it||have.has(it.mob))return;if($$('#fNoRows [data-no-row]').length>=NO_MAX&&![...$$('#fNoRows [data-no-row]')].some(r=>!(r.querySelector('.no-name')?.value||'').trim()&&!(r.querySelector('.no-mob')?.value||'').trim()))return;noAddRow(it);have.add(it.mob);n++});
  toast(n?'✓ '+n+' പേരെ ചേർത്തു (Added from the alert list)':'⚠️ പുതിയ നമ്പറുകൾ ഇല്ല (Nothing new to import)')}
function refreshNoChrome(){const rec=$('#fNoRecent'),imp=$('#fNoImport');const have=new Set(noRowsFromForm().map(x=>x.mob));const chips=noRecent().filter(x=>!have.has(x.mob));
  if(rec){rec.hidden=!chips.length;rec.innerHTML=chips.length?`<span class="hint">ഈ ഫോണിൽ മുമ്പ് ചേർത്തവർ <span class="en">(Recently used on this phone – tap to add)</span></span>`+chips.map(x=>`<button type="button" class="no-chip" data-no-mob="${esc(x.mob)}">${esc(x.name)}${x.desig?' · '+esc(x.desig):''}</button>`).join(''):''}
  if(imp){imp.disabled=false;imp.style.display=''}}
function fillNoForm(e){const box=$('#fNoRows');if(!box)return;const items=(e&&Array.isArray(e.nightOfficers)?e.nightOfficers:[]).map(noItem).filter(Boolean).slice(0,NO_MAX);
  box.innerHTML=items.map(noRowHTML).join('');if($('#fNoShow'))$('#fNoShow').checked=!!(e&&e.nightOfficersShow&&items.length);refreshNoChrome()}
function clearNoForm(){if($('#fNoRows'))$('#fNoRows').innerHTML='';if($('#fNoShow'))$('#fNoShow').checked=false;refreshNoChrome()}
function nightOfficersHTML(e){if(!e||!e.nightOfficersShow||!Array.isArray(e.nightOfficers))return '';
  const items=e.nightOfficers.map(noItem).filter(Boolean).slice(0,NO_MAX);if(!items.length)return '';
  const rows=items.map((o,i)=>`<tr><td>${i+1}</td><td>${esc(o.name)}</td><td>${esc(o.desig||'–')}</td><td>${esc(noPretty(o.mob))}</td></tr>`).join('');
  return `<div class="no-pdf"><div class="no-pdf-h">നൈറ്റ് സ്ക്വാഡ് ഉദ്യോഗസ്ഥർ <i>Night squad officers</i></div><table class="no-pdf-tbl"><thead><tr><th>ക്രമ നം <i>No.</i></th><th>പേര് <i>Name</i></th><th>സ്ഥാനം <i>Designation</i></th><th>മൊബൈൽ <i>Mobile</i></th></tr></thead><tbody>${rows}</tbody></table></div>`}
{
  const wrap=$('#fNoWrap');
  if(wrap){wrap.addEventListener('click',e=>{if(e.target.closest('#fNoAdd')){noAddRow({});return}
    const del=e.target.closest('[data-no-del]');if(del){const r=del.closest('[data-no-row]');if(r)r.remove();refreshNoChrome();return}
    const chip=e.target.closest('[data-no-mob]');if(chip){const rec=noRecent().find(x=>x.mob===chip.dataset.noMob);noAddRow(rec||{mob:chip.dataset.noMob,name:chip.textContent});return}
    if(e.target.closest('#fNoImport'))noImportFromAlert()});
    wrap.addEventListener('blur',e=>{if(!e.target.classList||!e.target.classList.contains('no-mob'))return;const n=noNormMob(e.target.value);if(n){e.target.value=n;e.target.classList.remove('bad')}else if((e.target.value||'').trim())e.target.classList.add('bad');else e.target.classList.remove('bad');refreshNoChrome()},true);
    wrap.addEventListener('input',e=>{if(e.target.classList&&(e.target.classList.contains('no-name')||e.target.classList.contains('no-mob')))refreshNoChrome()})}
}


function syncMassForm(){const m=$('#fMass');if(!m)return;const on=massOn();$$('#fKind .mwc').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked));const sel=$('#fPlace');let o=sel.querySelector('option[value="__oneoff"]');
  if(on&&!o)sel.insertAdjacentHTML('beforeend','<option value="__oneoff">✍️ പട്ടികയിൽ ഇല്ലാത്ത സ്ഥലം എഴുതുക (Type a one-off place)</option>');
  if(!on&&o){if(sel.value==='__oneoff')sel.value='';o.remove()}
  $('#fMassWrap').style.display=on?'block':'none';if($('#fSpWrap')){const sp=!!($('#fSpecial')&&$('#fSpecial').checked);$('#fSpWrap').style.display=sp?'block':'none';if(sp){renderSpCrewChips();refreshSpOrd()}}$('#fRegWrap').style.display=dailyOn()?'block':'none';if($('#fNightWrap'))$('#fNightWrap').style.display=nightOn()?'block':'none';
  xcSyncWraps();$('#fCatHint').style.display=on||dailyOn()||nightOn()||xcAnyOn()?'none':'block';$('#fOneOffWrap').style.display=on&&sel.value==='__oneoff'?'flex':'none';
  if($('#fType'))$('#fType').style.display='none';
  m.closest('.card').classList.toggle('massmode',on);refreshNoChrome();if($('#fWorkPh'))renderFormPhotos()}
function renderMassChips(){const box=$('#fMassWork');if(!box)return;const cur=new Set($$('#fMassWork input:checked').map(i=>i.value));const keep=new Set(editing?.massWorks||[]);
  const list=massTypes.filter(t=>t.active!==false||keep.has(t.id)||cur.has(t.id));
  box.innerHTML=list.map(t=>`<label class="mwc${cur.has(t.id)?' on':''}"><input type="checkbox" value="${esc(t.id)}"${cur.has(t.id)?' checked':''}><span class="mwbx"></span><span class="mwt">${t.icon?esc(t.icon)+' ':''}${esc(t.ml)}${t.en?`<span class="en">${esc(t.en)}</span>`:''}</span></label>`).join('')}
$('#fMassWork').addEventListener('change',e=>{const l=e.target.closest('.mwc');if(l)l.classList.toggle('on',e.target.checked)});
/* v95: workers of the special work (same saved name list as the main crew; stored on the entry as spCrew / spCrewNames / spCrewOther) */
function renderSpCrewChips(){const box=$('#fSpCrew');if(!box)return;const cur=new Set($$('#fSpCrew input:checked').map(i=>i.value));const keep=new Set(editing?.spCrew||[]);
  const list=crewNames.filter(c=>c.active!==false||keep.has(c.id)||cur.has(c.id));
  box.innerHTML=list.map(c=>`<label class="mwc crc${cur.has(c.id)?' on':''}"><input type="checkbox" value="${esc(c.id)}"${cur.has(c.id)?' checked':''}><span class="mwbx"></span><span class="mwt">${esc(c.name)}${c.active===false?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}</span></label>`).join('')}
if($('#fSpCrew'))$('#fSpCrew').addEventListener('change',e=>{const l=e.target.closest('.mwc');if(l)l.classList.toggle('on',e.target.checked)});
function formSpEntry(){const c=editing&&editing.createdAt;return {id:editing&&editing.id||'',date:formDate(),workerUid:(editing&&editing.workerUid)||(me&&me.uid)||'',cats:['special'],time:($('#fTime')&&$('#fTime').value)||'',spFrom:($('#fSpFrom')&&$('#fSpFrom').value)||'',createdAt:c||0}}
function refreshSpOrd(){const el=$('#fSpOrd');if(!el)return;const on=!!($('#fSpecial')&&$('#fSpecial').checked);el.hidden=!on;if(on){const n=((typeof omOrd==='function'&&omOrd(formOrdEntry('special'),'special'))||{}).m||spSerial(formSpEntry());el.innerHTML=n?`<span>${esc(spSerialMl(n))} (${esc(spSerialEn(n))})</span> <button type="button" class="kord-edit" data-fordedit="special" title="എണ്ണം തിരുത്തുക">✏️ എണ്ണം തിരുത്തുക</button>`:''}}
['#fDaily','#fMass','#fSpecial','#fNight','#fAft','#fWst','#fOth'].forEach(s=>$(s)&&$(s).addEventListener('change',()=>{if(!massOn()&&$('#fType').value){$('#fType').value='';renderPlaces()}syncMassForm();renderMassChips();renderNightChips();renderXcAll();renderFormSa();if(typeof refreshFormOrd==='function')refreshFormOrd()}));
$('#fPlace').addEventListener('change',syncMassForm);
const DRAFT_DB='bhadram-ee-bhoomi',DRAFT_STORE='kv',DRAFT_KEY='entry-draft';
function idbReq(fn){return new Promise((res,rej)=>{try{const r=indexedDB.open(DRAFT_DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(DRAFT_STORE))r.result.createObjectStore(DRAFT_STORE)};r.onsuccess=()=>{try{const s=r.result.transaction(DRAFT_STORE,'readwrite').objectStore(DRAFT_STORE);fn(s,res,rej)}catch(e){rej(e)}};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
function draftPut(v){return idbReq((s,res,rej)=>{const q=s.put(v,DRAFT_KEY);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)}).catch(()=>{})}
function draftGet(){return idbReq((s,res,rej)=>{const q=s.get(DRAFT_KEY);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)}).catch(()=>null)}
function draftClear(){draftPhotoSig='';return idbReq((s,res,rej)=>{const q=s.delete(DRAFT_KEY);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)}).catch(()=>{})}
let draftTimer=0,draftPhotoSig='';
/* ===== v70 fixed route places (സ്ഥിരം റൂട്ട്) ===== */
const RT_MAX=200,RT_NAME_MAX=80,RT_TYPE_MAX=40;
const RT_TYPES=['മെയിൻ റോഡ്','സ്ഥാപനങ്ങളുടെ മുന്നിൽ','റെസിഡൻസ് ലൈൻ'];
const RT_TYPE_EN={'മെയിൻ റോഡ്':'Main road','സ്ഥാപനങ്ങളുടെ മുന്നിൽ':'In front of institutions','റെസിഡൻസ് ലൈൻ':'Residence lane'};
const RT_DAYS=[['തിങ്കൾ','Mon'],['ചൊവ്വ','Tue'],['ബുധൻ','Wed'],['വ്യാഴം','Thu'],['വെള്ളി','Fri'],['ശനി','Sat'],['ഞായർ','Sun']];
let route=[],rtRoutes=[],rtRidMap=new Map(),rtCurId='',rtDirty=false,rtEditId='',rtReturn='v-set',rtDirect=false,rtRnEdit='',rvIdx=null,rvMonths=null,rtLoaded=false;
const RT_ROUTES_MAX=10,RT_RNAME_MAX=60,RT_TOTAL_MAX=1000;
const rtKey=k=>'rt.'+k+'.'+(me&&me.uid||'x');
/* v87: dates of visits that were later deleted with their entry (kept so 'ഈ ആഴ്ച / ഈ മാസം എത്ര തവണ' does not drop). Only the last ~45 days matter. */
const RV_VD_DAYS=45;
function vdn(l){if(!Array.isArray(l))return [];const cut=addDays(today(),-RV_VD_DAYS);return [...new Set(l.filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>=cut))].sort().slice(-(RV_VD_DAYS+1))}
function rtNorm(p){if(!p||typeof p!=='object')return null;const n=String(p.n||'').trim().slice(0,RT_NAME_MAX);if(!n)return null;
  const lv=/^\d{4}-\d{2}-\d{2}$/.test(p.lv||'')?p.lv:'';const s=String(p.s||'').slice(0,24);const pw=rtPwNorm(p.pw);return {id:String(p.id||rtNewId()).slice(0,24),n,t:String(p.t||'').trim().slice(0,RT_TYPE_MAX)||RT_TYPES[0],...(lv?{lv}:{}),...(s?{s}:{}),...(pw.length?{pw}:{}),...(vdn(p.vd).length?{vd:vdn(p.vd)}:{})}}
/* v112 (t416u): permanently posted sweeper / collector of ONE fixed-route place. Stored on the place as pw:[{r,n:[…]}] (roles സ്വീപ്പർ / മാലിന്യം വാരിയത്). */
const RT_PW_ROLES=['സ്വീപ്പർ','മാലിന്യം വാരിയത്'];
function rtPwNorm(pw){return wkNorm(pw).filter(x=>RT_PW_ROLES.includes(x.r)).map(x=>({r:x.r,n:x.n.slice()}))}
function rtPwNames(pw,r){const x=rtPwNorm(pw).find(y=>y.r===r);return x?x.n.slice():[]}
function rtPwSplit(v){const out=[];String(v||'').split(/[,،\n\r;]+/).map(wkCleanName).filter(Boolean).forEach(n=>{if(!out.some(x=>nameKey(x)===nameKey(n))&&out.length<WK_NAMES_MAX)out.push(n)});return out}
function rtPwFromForm(){const g=id=>{const el=$('#'+id);return el?rtPwSplit(el.value):[]};const sw=g('rtPwSw'),co=g('rtPwCo');const out=[];if(sw.length)out.push({r:RT_PW_ROLES[0],n:sw});if(co.length)out.push({r:RT_PW_ROLES[1],n:co});return out}
function rtPwFillForm(pw){const a=$('#rtPwSw'),b=$('#rtPwCo');if(a)a.value=rtPwNames(pw,RT_PW_ROLES[0]).join(', ');if(b)b.value=rtPwNames(pw,RT_PW_ROLES[1]).join(', ')}
function rtPwText(pw){const sw=rtPwNames(pw,RT_PW_ROLES[0]),co=rtPwNames(pw,RT_PW_ROLES[1]);const b=[];if(sw.length)b.push('സ്ഥിര സ്വീപ്പർ: '+sw.join(', '));if(co.length)b.push('സ്ഥിര വാരിയവർ: '+co.join(', '));return b.join(' · ')}
function rtNewId(){return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function rtDow(s){const d=new Date((s||today())+'T12:00:00').getDay();return d===0?7:d}
function rtWeekStart(s){return addDays(s,1-rtDow(s))}
function rtNewRid(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function rtDefName(i){return 'സ്ഥിരം റൂട്ട് '+i}
/* v70 doc = {places:[…]} → one route; v71 doc = {routes:[{id,name,places}],last}. Place ids stay unique across routes. */
function rtNormRoutes(d){let rs=[];
  if(d&&Array.isArray(d.routes))rs=d.routes.map((r,i)=>r&&typeof r==='object'?{id:String(r.id||rtNewRid()).slice(0,24),name:String(r.name||'').trim().slice(0,RT_RNAME_MAX)||rtDefName(i+1),places:(Array.isArray(r.places)?r.places:[]).map(rtNorm).filter(Boolean),...rtSecField(r.secs)}:null).filter(Boolean);
  else if(d&&Array.isArray(d.places))rs=[{id:'rt1',name:rtDefName(1),places:d.places.map(rtNorm).filter(Boolean)}];
  const seenR=new Set(),seenP=new Set();rs=rs.slice(0,RT_ROUTES_MAX);
  rs.forEach(r=>{if(seenR.has(r.id))r.id=rtNewRid();seenR.add(r.id);r.places=r.places.slice(0,RT_MAX).filter(p=>{if(seenP.has(p.id))p.id=rtNewId();seenP.add(p.id);return true});const sid=new Set((r.secs||[]).map(s=>s.id));r.places.forEach(p=>{if(p.s&&!sid.has(p.s))delete p.s})});
  return rs}
function rtRebuild(){route=rtRoutes.flatMap(r=>r.places);rtRidMap=new Map();rtRoutes.forEach(r=>r.places.forEach(p=>rtRidMap.set(p.id,r)));if(!rtRoutes.some(r=>r.id===rtCurId))rtCurId=(rtRoutes[0]||{}).id||''}
function rtRouteOf(pid){return rtRidMap.get(pid)||null}
/* v124 (t457u/t458u): temporary / relief duty routes – visit counts hidden. Local-only flag map {routeId:1} under rt.tmpRoutes.<uid> (inside the rt. backup prefix, never synced); read live so old entries follow the current flag. */
function rtTmpMap(){try{const j=JSON.parse(localStorage.getItem(rtKey('tmpRoutes'))||'{}');return j&&typeof j==='object'&&!Array.isArray(j)?j:{}}catch(_){return {}}}
function rtIsTmp(id){return !!(id&&rtTmpMap()[id])}
function rtTmpSet(id,on){if(!id)return;const m=rtTmpMap();if(on)m[id]=1;else delete m[id];try{localStorage.setItem(rtKey('tmpRoutes'),JSON.stringify(m))}catch(_){}}
function rtTmpPlace(pid,rname){const R=pid&&rtRouteOf(pid);if(R)return rtIsTmp(R.id);if(rname){const R2=rtRoutes.find(x=>x.name===rname);return !!(R2&&rtIsTmp(R2.id))}return false}
const RT_TMP_BADGE='<span class="rt-tmpb">താൽക്കാലിക ഡ്യൂട്ടി</span>';
function rtCur(){return rtRoutes.find(r=>r.id===rtCurId)||rtRoutes[0]||null}
function rtLast(){try{return localStorage.getItem(rtKey('last'))||''}catch(e){return ''}}
function rtSetLast(id){try{localStorage.setItem(rtKey('last'),id||'')}catch(e){}}
function rtTypeOrder(list){const seen=[...RT_TYPES];(list||[]).forEach(p=>{if(p&&p.t&&!seen.includes(p.t))seen.push(p.t)});return seen}
function rtTypeLabel(t){return RT_TYPE_EN[t]?`${t} (${RT_TYPE_EN[t]})`:t}
function rtById(id){return rtRidMap.has(id)?rtRidMap.get(id).places.find(p=>p.id===id)||null:null}
function rtLoadLocal(){rtRoutes=[];rtDirty=false;try{let j=JSON.parse(localStorage.getItem(rtKey('routes'))||'null');
    if(j&&Array.isArray(j.routes)){rtRoutes=rtNormRoutes(j);rtDirty=!!j.dirty}
    else{j=JSON.parse(localStorage.getItem(rtKey('places'))||'null');if(j&&Array.isArray(j.places)){rtRoutes=rtNormRoutes({places:j.places});rtDirty=!!j.dirty}}}catch(e){}rtRebuild()}
function rtSaveLocal(){try{localStorage.setItem(rtKey('routes'),JSON.stringify({routes:rtRoutes,dirty:rtDirty,at:Date.now()}))}catch(e){}}
async function routeLoad(){rtLoadLocal();rvLoadIdx();rtLoaded=me.uid;refreshRtChrome();
  try{const s=await getDoc(doc(db,'users',me.uid,'prefs','route'));
    if(rtDirty){if(s.exists())rtMergeVd(rtNormRoutes(s.data()));await rtPush();return}
    if(s.exists()){rtRoutes=rtNormRoutes(s.data());rtRebuild();rtSaveLocal();refreshRtChrome()}}catch(e){console.warn('routeLoad',e&&e.code)}}
/* never overwrite blindly: union the deleted-visit dates another device already stored into my local places */
function rtMergeVd(srv){const m=new Map();srv.forEach(r=>r.places.forEach(p=>{if(p.vd&&p.vd.length)m.set(p.id,p.vd)}));let ch=false;
  rtRoutes.forEach(r=>r.places.forEach(p=>{const o=m.get(p.id);if(!o)return;const u=vdn([...(p.vd||[]),...o]);if(JSON.stringify(u)!==JSON.stringify(p.vd||[])){p.vd=u;ch=true}}));return ch}
/* the visits of an entry that is being deleted stay in the counts: write its date on each place it visited */
function rvKeepVisits(e){if(!e||e.workerUid!==me.uid||!can.work())return false;const r=rvRec(e);if(!r||!r.p.length)return false;let ch=false;
  r.p.forEach(pid=>{const pl=rtById(pid);if(!pl)return;const u=vdn([...(pl.vd||[]),r.d]);if(JSON.stringify(u)!==JSON.stringify(pl.vd||[])){pl.vd=u;ch=true}});
  if(ch){rtSaveLocal();void rtPush()}return ch}
function rtPush(){rtDirty=true;rtRebuild();rtSaveLocal();refreshRtChrome();
  const p=setDoc(doc(db,'users',me.uid,'prefs','route'),{v:2,routes:rtRoutes.slice(0,RT_ROUTES_MAX).map(r=>({id:r.id,name:r.name,places:r.places.slice(0,RT_MAX),...((r.secs&&r.secs.length)?{secs:r.secs}:{})})),last:rtLast(),updatedAt:serverTimestamp()});
  return p.then(()=>{rtDirty=false;rtSaveLocal();refreshRtChrome()}).catch(e=>{console.warn('rtPush',e);toast('⚠️ റൂട്ട് ക്ലൗഡിൽ സേവ് ആയില്ല (Route not saved to cloud): '+(e.code||e.message),5000)})}
function refreshRtChrome(){const n=route.length,k=rtRoutes.length;const ci=$('#rtCardInfo');if(ci)ci.textContent=n||k?`${k} റൂട്ട് (routes) · ${n} സ്ഥലങ്ങൾ (places) ${rtDirty?'· ⏳ സിങ്ക് ബാക്കി (sync pending)':'· ☁️ സേവ് ആയി (saved)'}`:'ഇതുവരെ റൂട്ടുകൾ ഇല്ല (No routes yet) – കോടതി പരിസരം പോലെ ഓരോ റൂട്ടും പേരിട്ട് ഇവിടെ ചേർക്കുക.';
  const sy=$('#rtSync');if(sy)sy.textContent=rtDirty?'⏳ ഓഫ്‌ലൈൻ – നെറ്റ് വരുമ്പോൾ സിങ്ക് ആകും (Offline – will sync)':'☁️ സേവ് ആയി (Saved)';
  const w=$('#fRsWrap');if(w)w.hidden=!n;if($('#v-route')&&$('#v-route').classList.contains('active'))renderRtScreen()}

/* ===== v84 route sections (ഭാഗങ്ങൾ): optional sub-areas of a route, each with its regular worker(s) ===== */
const RT_SEC_MAX=30,RT_SEC_NAME_MAX=40,RT_SEC_SUGG=['കോടതിയുടെ മുൻ ഭാഗങ്ങൾ','കോടതിയുടെ പിൻ ഭാഗങ്ങൾ'];
function rtSecNewId(){return 's'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function rtSecNorm(list){const out=[],seen=new Set();
  (Array.isArray(list)?list:[]).forEach(x=>{if(!x||typeof x!=='object'||out.length>=RT_SEC_MAX)return;
    const n=String(x.n||x.name||'').replace(/\s+/g,' ').trim().slice(0,RT_SEC_NAME_MAX);if(!n)return;
    let id=String(x.id||'').slice(0,24)||rtSecNewId();if(seen.has(id))id=rtSecNewId();seen.add(id);
    out.push({id,n,w:wkNorm(x.w)})});
  return out}
function rtSecField(l){const s=rtSecNorm(l);return s.length?{secs:s}:{}}
function rtSecs(R){return (R&&R.secs)||[]}
function rtSecById(R,sid){return sid?(rtSecs(R).find(s=>s.id===sid)||null):null}
function rtSecOfPlace(pid){const R=rtRouteOf(pid);if(!R)return null;const p=R.places.find(x=>x.id===pid);const sec=p&&p.s?rtSecById(R,p.s):null;return sec?{R,sec}:null}
function rtAllSecs(){return rtRoutes.flatMap(R=>rtSecs(R).map(sec=>({R,sec})))}
function rtSecLabel(R,sec){return rtRoutes.filter(r=>rtSecs(r).length).length>1?`${R.name} › ${sec.n}`:sec.n}
function rtSecWhoText(sec){return wkNorm(sec&&sec.w).map(x=>x.n.join(', ')).join(', ')}
/* who is on duty in a section today: regular workers minus those on leave, plus their replacement / neighbour-cover names */
function secToday(sec,leave){const L=lvNorm(leave),out={wk:[],names:[],tags:{},off:[],miss:[]};if(!sec)return out;
  const w=wkNorm(sec.w),inSec=new Set();w.forEach(x=>x.n.forEach(n=>inSec.add(nameKey(n))));
  const recOf=n=>L.find(l=>nameKey(l.n)===nameKey(n));
  const linked=L.filter(l=>l.sc===sec.id&&!inSec.has(nameKey(l.n)));
  const roles=w.map(x=>({r:x.r,n:x.n.slice()}));
  linked.forEach(l=>{const g=roles.find(x=>x.r===l.r);if(g)g.n.push(l.n);else roles.push({r:l.r,n:[l.n]})});
  const have=new Set();roles.forEach(x=>x.n.forEach(n=>{if(!recOf(n))have.add(nameKey(n))}));
  roles.forEach(x=>{const keep=[];
    x.n.forEach(n=>{const rec=recOf(n);
      if(!rec){keep.push(n);return}
      out.off.push({n,k:rec.k||''});
      const rep=rec.k==='sub'?rec.subs:rec.k==='nbr'?rec.nbr:[];const tag=rec.k==='sub'?'sub':'nbr';
      if(!rep.length){out.miss.push(n);return}
      rep.forEach(m=>{const key=nameKey(m);if(have.has(key))return;have.add(key);keep.push(m);out.tags[key]=tag})});
    if(keep.length)out.wk.push({r:x.r,n:keep})});
  out.wk=wkNorm(out.wk);out.wk.forEach(x=>x.n.forEach(n=>out.names.push({n,tag:out.tags[nameKey(n)]||''})));
  return out}
function secTagHTML(t,tag){return tag==='sub'?esc(t)+' <i>(പകരം)</i>':tag==='nbr'?esc(t)+' <i>(കവർ ചെയ്തു)</i>':esc(t)}
function secWhoHTML(sec,leave){const t=secToday(sec,leave),bits=[];
  if(t.names.length)bits.push(t.names.map(x=>secTagHTML(x.n,x.tag)).join(', '));
  if(t.miss.length)bits.push(esc(t.miss.join(', '))+' ലീവ് – പകരം ആളില്ല');
  else if(t.off.length&&t.names.length)bits.push(esc(t.off.map(x=>x.n).join(', '))+' ലീവ്');
  return bits.join(' – ')}
function wkPrefillFor(pid){const pp=pid&&rtById(pid);if(pp&&rtPwNorm(pp.pw).length)return secToday({id:'pw:'+pid,w:rtPwNorm(pp.pw)},wkLeave).wk;/* v112: the place's own permanently posted workers */const h=pid&&rtSecOfPlace(pid);if(h&&wkNorm(h.sec.w).length)return secToday(h.sec,wkLeave).wk;return wkPrefill()}
function rtAssign(pids,sid){const R=rtCur();if(!R)return 0;const set=new Set(pids||[]);if(sid&&!rtSecById(R,sid))return 0;let n=0;
  R.places.forEach(p=>{if(!set.has(p.id))return;if(sid){if(p.s!==sid){p.s=sid;n++}}else if(p.s){delete p.s;n++}});
  if(n)rtPush();return n}
let rtSecEditId='',rtSecDraft={n:'',w:[]},rtSelMode=false,rtSel=new Set();
function rtSecReset(){rtSecEditId='';rtSecDraft={n:'',w:[]};rtSelMode=false;rtSel=new Set();const d=$('#rtSecForm');if(d)d.open=false;if($('#rtSecName'))$('#rtSecName').value='';if($('#rtSecWName'))$('#rtSecWName').value=''}
function rtSecRoleList(){const out=[...WK_PRESET];wkNormCrew(wkCrew).forEach(x=>{if(!out.includes(x.r))out.push(x.r)});(wkRoles||[]).forEach(r=>{r=wkCleanRole(r);if(r&&!out.includes(r))out.push(r)});return out.slice(0,12)}
function rtSecOwnName(){return wkCleanName((meDoc&&meDoc.name)||(me&&me.displayName)||'')}
function rtSecNameChips(){const out=[];const add=n=>{n=wkCleanName(n);if(n&&!out.includes(n))out.push(n)};add(rtSecOwnName());
  wkNormCrew(wkCrew).forEach(x=>x.n.forEach(i=>add(i.n)));(wkNames||[]).forEach(add);return out.slice(0,12)}
/* regular duty suggested for the two court sections (editable before saving): front = sweeper ഡോളി; back = sweeper ഷീല + me; waste collector (മാലിന്യം വാരിയത്) = me in both. Only names that exist in my crew list / profile are filled. */
function rtSecTemplate(name){const me0=rtSecOwnName(),known=new Set([...wkNormCrew(wkCrew).flatMap(x=>x.n.map(i=>nameKey(i.n))),...(wkNames||[]).map(nameKey)]);const has=n=>n&&known.has(nameKey(n));
  const sw=name===RT_SEC_SUGG[0]?['ഡോളി']:name===RT_SEC_SUGG[1]?['ഷീല',me0]:null;if(!sw)return [];const out=[];const a=sw.filter((n,i,l)=>n&&(n===me0||has(n))&&l.indexOf(n)===i);if(a.length)out.push({r:'സ്വീപ്പർ',n:a});if(me0)out.push({r:'മാലിന്യം വാരിയത്',n:[me0]});return wkNorm(out)}
function rtSecRenderForm(){if(!$('#rtSecForm'))return;
  const R=rtCur();const used=new Set(rtSecs(R).map(s=>s.n));
  $('#rtSecSug').innerHTML=RT_SEC_SUGG.filter(s=>!used.has(s)).map(s=>`<button type="button" class="lv-chip" data-rtsecsug="${esc(s)}">${esc(s)}</button>`).join('');
  $('#rtSecSugWrap').hidden=!$('#rtSecSug').innerHTML;
  const sel=$('#rtSecRole'),cur=sel.value;sel.innerHTML=rtSecRoleList().map(r=>`<option value="${esc(r)}">${esc(wkRoleLabel(r))}</option>`).join('')+'<option value="__other">➕ മറ്റ് ജോലി – ടൈപ്പ് ചെയ്യുക (Other – type)</option>';
  if(cur&&[...sel.options].some(o=>o.value===cur))sel.value=cur;$('#rtSecRoleOther').hidden=sel.value!=='__other';
  $('#rtSecChips').innerHTML=rtSecNameChips().map(n=>`<button type="button" class="lv-chip" data-rtsecchip="${esc(n)}">${esc(n)}</button>`).join('');
  $('#rtSecWorkers').innerHTML=wkNorm(rtSecDraft.w).map(x=>`<div class="rt-sw"><b>${esc(x.r)}</b>${x.n.map(n=>`<span class="lv-pill">${esc(n)}<button type="button" data-rtsecwx="${esc(x.r)}" data-n="${esc(n)}" aria-label="നീക്കം ചെയ്യുക (Remove)">×</button></span>`).join('')}</div>`).join('')||'<p class="hint" style="margin:4px 0">ജോലിക്കാരെ ചേർത്തിട്ടില്ല (No workers added)</p>';
  $('#rtSecSave').innerHTML=rtSecEditId?'💾 ഭാഗം സേവ് ചെയ്യുക <span class="en">(Save section)</span>':'➕ ഭാഗം ചേർക്കുക <span class="en">(Add section)</span>';
  $('#rtSecCancel').hidden=!rtSecEditId;$('#rtSecSum').innerHTML=rtSecEditId?'✏️ ഭാഗം തിരുത്തുന്നു <span class="en">(Editing section)</span>':'➕ പുതിയ ഭാഗം <span class="en">(New section)</span>'}
function rtSecWAdd(){const sel=$('#rtSecRole');const r=wkCleanRole(sel.value==='__other'?$('#rtSecRoleOther').value:sel.value);const n=wkCleanName($('#rtSecWName').value);
  if(!r){toast('ജോലിയുടെ പേര് നൽകുക (Enter the job name)');return}if(!n){toast('ജോലിക്കാരുടെ പേര് നൽകുക (Enter a worker name)');$('#rtSecWName').focus();return}
  rtSecDraft.w=wkNorm([...wkNorm(rtSecDraft.w),{r,n:[n]}]);$('#rtSecWName').value='';rtSecRenderForm();$('#rtSecWName').focus()}
function rtSecSave(){const R=rtCur();if(!R)return;const n=String($('#rtSecName').value||'').replace(/\s+/g,' ').trim().slice(0,RT_SEC_NAME_MAX);
  if(!n){toast('ഭാഗത്തിന്റെ പേര് നൽകുക (Enter a section name)');$('#rtSecName').focus();return}
  if($('#rtSecWName').value.trim())rtSecWAdd();
  const list=rtSecs(R);if(list.some(s=>s.id!==rtSecEditId&&s.n.toLowerCase()===n.toLowerCase())){toast('ഈ പേരിൽ ഭാഗം ഉണ്ട് (A section with this name exists)');return}
  const w=wkNorm(rtSecDraft.w);
  if(rtSecEditId){const s=list.find(x=>x.id===rtSecEditId);if(s){s.n=n;s.w=w}}
  else{if(list.length>=RT_SEC_MAX){toast(`പരമാവധി ${RT_SEC_MAX} ഭാഗങ്ങൾ (Max ${RT_SEC_MAX} sections)`);return}
    R.secs=list.concat([{id:rtSecNewId(),n,w}])}
  const was=!!rtSecEditId;rtSecReset();rtPush();renderRouteList();toast(was?'✅ ഭാഗം തിരുത്തി (Section updated)':'✅ ഭാഗം ചേർത്തു – ഇനി സ്ഥലങ്ങൾ ഈ ഭാഗത്തേക്ക് മാറ്റുക (Section added – now assign places)',3500)}
function rtSecStart(id){const R=rtCur(),s=rtSecById(R,id);if(!s)return;rtSecEditId=id;rtSecDraft={n:s.n,w:wkClone(s.w)};$('#rtSecName').value=s.n;$('#rtSecForm').open=true;rtSecRenderForm();$('#rtSecForm').scrollIntoView({block:'center'});$('#rtSecName').focus()}
async function rtSecDelete(id){const R=rtCur(),s=rtSecById(R,id);if(!R||!s)return;const k=R.places.filter(p=>p.s===id).length;
  if(!await ask(`🗑️ «${s.n}» ഭാഗം നീക്കണോ? ഇതിലെ ${k} സ്ഥലങ്ങൾ റൂട്ടിൽ തന്നെ ഉണ്ടാകും (ഭാഗം ഇല്ലാതെ). (Delete this section? Its ${k} places stay in the route, unassigned.)`,{yes:'നീക്കുക',danger:true}))return;
  R.places.forEach(p=>{if(p.s===id)delete p.s});R.secs=rtSecs(R).filter(x=>x.id!==id);if(!R.secs.length)delete R.secs;if(rtSecEditId===id)rtSecReset();rtPush();renderRouteList()}
function rtSecMove(id,dir){const R=rtCur();if(!R)return;const a=rtSecs(R),i=a.findIndex(s=>s.id===id),j=i+dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];rtPush();renderRouteList();const b=$(`#rtSecList [data-secmv="${dir}"][data-id="${id}"]`);if(b)b.focus()}
function rtSecOptionsHTML(R,cur,none){return `<option value="">${none||'— ഭാഗമില്ല (No section) —'}</option>`+rtSecs(R).map(s=>`<option value="${esc(s.id)}"${s.id===cur?' selected':''}>${esc(s.n)}</option>`).join('')}
function rtSecRenderList(){const R=rtCur();if(!$('#rtSecList'))return;const L=rtSecs(R);
  $('#rtSecList').innerHTML=L.length?L.map((s,i)=>{const k=R.places.filter(p=>p.s===s.id).length,who=rtSecWhoText(s);
    return `<div class="rt-row rt-secrow" data-sec="${esc(s.id)}"><div class="rt-main"><b>📍 ${esc(s.n)}</b><small>${k} സ്ഥലങ്ങൾ (places)${who?' · 👷 '+esc(who):' · ജോലിക്കാരെ നൽകിയിട്ടില്ല'}</small></div><div class="rt-acts"><button type="button" class="rt-ib" data-secmv="-1" data-id="${esc(s.id)}" aria-label="Move section up"${i?'':' disabled'}>▲</button><button type="button" class="rt-ib" data-secmv="1" data-id="${esc(s.id)}" aria-label="Move section down"${i<L.length-1?'':' disabled'}>▼</button><button type="button" class="rt-ib" data-secedit="${esc(s.id)}" aria-label="Edit section">✏️</button><button type="button" class="rt-ib del" data-secdel="${esc(s.id)}" aria-label="Delete section">🗑</button></div></div>`}).join('')
    +(R.places.some(p=>!p.s)?`<p class="hint" style="margin:4px 0 0">ഭാഗം ഇല്ലാത്ത ${R.places.filter(p=>!p.s).length} സ്ഥലങ്ങൾ ഉണ്ട് (unassigned – allowed)</p>`:''):'<p class="hint" style="margin:2px 0 6px">ഭാഗങ്ങൾ ഇല്ല – റൂട്ട് പഴയതുപോലെ ഒറ്റ പട്ടികയായി കാണും. (No sections – the route works as one list.)</p>'}
function rtSecRefreshBar(){const R=rtCur(),L=rtSecs(R),bar=$('#rtSelBar'),tg=$('#rtSelToggle');if(!bar||!tg)return;
  tg.hidden=!L.length;tg.setAttribute('aria-pressed',String(rtSelMode&&!!L.length));bar.hidden=!(rtSelMode&&L.length);
  const t=$('#rtSelTarget');if(t){const v=t.value;t.innerHTML=rtSecOptionsHTML(R,'','— ഭാഗമില്ല (Unassigned) —');if(v&&[...t.options].some(o=>o.value===v))t.value=v}
  $('#rtSelCount').textContent=`${rtSel.size} തിരഞ്ഞെടുത്തു (selected)`}
function rtSecRefreshPlaceSelects(){const R=rtCur(),has=rtSecs(R).length>0;
  ['rtPlaceSec','rtBulkSec'].forEach(id=>{const s=$('#'+id);if(!s)return;const v=s.value;s.innerHTML=rtSecOptionsHTML(R,'');if(v&&[...s.options].some(o=>o.value===v))s.value=v;const w=$('#'+id+'Wrap');if(w)w.hidden=!has})}
function rtSecInitUi(){if(!$('#rtSecForm')||rtSecInitUi.ok)return;rtSecInitUi.ok=1;
  $('#rtSecName').oninput=()=>{rtSecDraft.n=$('#rtSecName').value};
  $('#rtSecRole').onchange=()=>{$('#rtSecRoleOther').hidden=$('#rtSecRole').value!=='__other';if(!$('#rtSecRoleOther').hidden)$('#rtSecRoleOther').focus()};
  $('#rtSecWAdd').onclick=rtSecWAdd;$('#rtSecSave').onclick=rtSecSave;$('#rtSecCancel').onclick=()=>{rtSecReset();rtSecRenderForm()};
  $('#rtSecWName').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();rtSecWAdd()}};$('#rtSecName').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();$('#rtSecWName').focus()}};
  $('#rtSecForm').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.rtsecsug){$('#rtSecName').value=b.dataset.rtsecsug;rtSecDraft.n=b.dataset.rtsecsug;if(!rtSecEditId&&!wkNorm(rtSecDraft.w).length){rtSecDraft.w=rtSecTemplate(b.dataset.rtsecsug);rtSecRenderForm()}return}
    if(b.dataset.rtsecchip){$('#rtSecWName').value=b.dataset.rtsecchip;rtSecWAdd();return}
    if(b.dataset.rtsecwx){rtSecDraft.w=wkNorm(rtSecDraft.w).map(x=>x.r!==b.dataset.rtsecwx?x:{r:x.r,n:x.n.filter(n=>n!==b.dataset.n)}).filter(x=>x.n.length);rtSecRenderForm()}});
  $('#rtSecList').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;if(d.secedit)rtSecStart(d.secedit);else if(d.secdel)void rtSecDelete(d.secdel);else if(d.secmv)rtSecMove(d.id,+d.secmv)};
  $('#rtSelToggle').onclick=()=>{rtSelMode=!rtSelMode;if(!rtSelMode)rtSel=new Set();renderRouteList()};
  $('#rtSelAll').onclick=()=>{$$('#rtList [data-rtpick]').forEach(c=>{rtSel.add(c.dataset.rtpick);c.checked=true});rtSecRefreshBar()};
  $('#rtSelNone').onclick=()=>{rtSel=new Set();$$('#rtList [data-rtpick]').forEach(c=>{c.checked=false});rtSecRefreshBar()};
  $('#rtSelApply').onclick=()=>{const R=rtCur();if(!R)return;if(!rtSel.size){toast('ആദ്യം സ്ഥലങ്ങൾ തിരഞ്ഞെടുക്കുക (Select places first)');return}
    const sid=$('#rtSelTarget').value,s=rtSecById(R,sid),k=rtSel.size;rtAssign([...rtSel],sid);rtSel=new Set();renderRouteList();
    toast(`✅ ${k} സ്ഥലങ്ങൾ ${s?'«'+s.n+'» ഭാഗത്തേക്ക് മാറ്റി':'ഭാഗമില്ലാതെ ആക്കി'} (assigned)`,3500)};
  $('#rtList').addEventListener('change',ev=>{const sl=ev.target.closest('[data-rtsec]');if(sl){const R=rtCur();const s=rtSecById(R,sl.value);rtAssign([sl.dataset.rtsec],sl.value);renderRouteList();toast(s?`📍 «${s.n}»`:'📍 ഭാഗമില്ല (No section)',1800);return}
    const pk=ev.target.closest('[data-rtpick]');if(pk){if(pk.checked)rtSel.add(pk.dataset.rtpick);else rtSel.delete(pk.dataset.rtpick);rtSecRefreshBar()}})}
/* ---- settings screen ---- */
function rtTypeOptions(sel){const ts=rtTypeOrder(route);const s=$(sel);if(!s)return;const v=s.value;s.innerHTML=ts.map(t=>`<option value="${esc(t)}">${esc(rtTypeLabel(t))}</option>`).join('')+`<option value="__other">➕ മറ്റുള്ളവ – ടൈപ്പ് ചെയ്യുക (Other – type)</option>`;if(v&&[...s.options].some(o=>o.value===v))s.value=v}
function rtTypeFrom(sel,other){const v=$(sel).value;return v==='__other'?$(other).value.trim().slice(0,RT_TYPE_MAX):v}
function rtMode(){return $('#rtEditPanel').hidden?'list':'edit'}
function openRoute(from,rid){rtReturn=from||'v-set';rtDirect=!!rid;if(rid&&rtRoutes.some(r=>r.id===rid)){rtCurId=rid;showRtEdit()}else showRtList();show('v-route')}
function showRtList(){$('#rtRoutesPanel').hidden=false;$('#rtEditPanel').hidden=true;rtRnCancel();renderRtScreen();window.scrollTo(0,0)}
function showRtEdit(){if(!rtCur())return showRtList();$('#rtRoutesPanel').hidden=true;$('#rtEditPanel').hidden=false;rtTypeOptions('#rtType');rtTypeOptions('#rtBulkType');rtCancelEdit();rtSecReset();renderRtScreen();window.scrollTo(0,0)}
function renderRtScreen(){if(!$('#rtRoutesPanel'))return;if(rtMode()==='list')renderRoutesPanel();else renderRouteList()}
/* routes list */
function renderRoutesPanel(){const box=$('#rtRoutesList');$('#rtrCount').textContent=`${rtRoutes.length} / ${RT_ROUTES_MAX}`;$('#rtTitleSub').textContent='';
  if(!rtRoutes.length){box.innerHTML='<p class="hint">ഇതുവരെ റൂട്ടുകൾ ഇല്ല. മുകളിൽ ഒരു പേര് നൽകി ചേർക്കുക. (No routes yet – name one above and add it.)</p>';return}
  box.innerHTML=rtRoutes.map((r,i)=>`<div class="rt-row rt-rrow" data-rid="${r.id}"><button type="button" class="rt-main rt-open" data-rtopen="${r.id}"><b>🛣️ ${esc(r.name)}</b>${rtIsTmp(r.id)?RT_TMP_BADGE:''}<small>${r.places.length} സ്ഥലങ്ങൾ (places) · തുറക്കാൻ തൊടുക (tap to open) ›</small></button><div class="rt-acts"><button type="button" class="rt-ib" data-rrmv="-1" data-id="${r.id}" aria-label="Move route up"${i?'':' disabled'}>▲</button><button type="button" class="rt-ib" data-rrmv="1" data-id="${r.id}" aria-label="Move route down"${i<rtRoutes.length-1?'':' disabled'}>▼</button><button type="button" class="rt-ib" data-rrren="${r.id}" aria-label="Rename route">✏️</button><button type="button" class="rt-ib del" data-rrdel="${r.id}" aria-label="Delete route">🗑</button></div></div>`).join('')}
function rtRnCancel(){rtRnEdit='';if(!$('#rtrName'))return;$('#rtrName').value='';if($('#rtrTmp'))$('#rtrTmp').checked=false;$('#rtrSave').innerHTML='➕ റൂട്ട് ചേർക്കുക <span class="en">(Add route)</span>';$('#rtrCancel').hidden=true;$('#rtrH').innerHTML='➕ പുതിയ റൂട്ട് <span class="en">(New route)</span>'}
function rtRnStart(id){const r=rtRoutes.find(x=>x.id===id);if(!r)return;showRtList();rtRnEdit=id;$('#rtrName').value=r.name;if($('#rtrTmp'))$('#rtrTmp').checked=rtIsTmp(id);$('#rtrSave').innerHTML='💾 പേര് സേവ് ചെയ്യുക <span class="en">(Save name)</span>';$('#rtrCancel').hidden=false;$('#rtrH').innerHTML='✏️ റൂട്ടിന്റെ പേര് മാറ്റുക <span class="en">(Rename route)</span>';$('#rtrName').scrollIntoView({block:'center'});$('#rtrName').focus()}
function rtRnSave(){const n=$('#rtrName').value.trim().slice(0,RT_RNAME_MAX);if(!n){toast('റൂട്ടിന്റെ പേര് നൽകുക (Enter a route name)');$('#rtrName').focus();return}
  if(rtRoutes.some(r=>r.id!==rtRnEdit&&r.name.toLowerCase()===n.toLowerCase())){toast('ഈ പേരിൽ റൂട്ട് ഉണ്ട് (A route with this name exists)');return}
  const tmpOn=!!($('#rtrTmp')&&$('#rtrTmp').checked);
  if(rtRnEdit){const r=rtRoutes.find(x=>x.id===rtRnEdit);if(r){r.name=n;rtTmpSet(r.id,tmpOn)}rtRnCancel();rtPush();renderRoutesPanel();toast('✅ പേര് മാറ്റി (Renamed)');return}
  if(rtRoutes.length>=RT_ROUTES_MAX){toast(`പരമാവധി ${RT_ROUTES_MAX} റൂട്ടുകൾ (Max ${RT_ROUTES_MAX} routes)`);return}
  const r={id:rtNewRid(),name:n,places:[]};rtRoutes.push(r);rtTmpSet(r.id,tmpOn);rtCurId=r.id;rtRnCancel();rtPush();toast('✅ റൂട്ട് ചേർത്തു – ഇനി സ്ഥലങ്ങൾ ചേർക്കുക (Route added – now add places)',3500);showRtEdit()}
function rtRouteMove(id,dir){const i=rtRoutes.findIndex(r=>r.id===id),j=i+dir;if(i<0||j<0||j>=rtRoutes.length)return;[rtRoutes[i],rtRoutes[j]]=[rtRoutes[j],rtRoutes[i]];rtPush();renderRoutesPanel();const b=$(`#rtRoutesList [data-rrmv="${dir}"][data-id="${id}"]`);if(b)b.focus()}
async function rtRouteDelete(id){const r=rtRoutes.find(x=>x.id===id);if(!r)return;
  if(!await ask(`🗑️ «${r.name}» റൂട്ടും അതിലെ ${r.places.length} സ്ഥലങ്ങളും നീക്കണോ? (Delete this route and its places?)\nപഴയ എൻട്രികളിലെ ഫോട്ടോ ടാഗുകൾ മാറില്ല (Old entries keep their place names).`,{yes:'നീക്കുക',danger:true}))return;
  rtRoutes=rtRoutes.filter(x=>x.id!==id);if(rtLast()===id)rtSetLast('');if(rtRnEdit===id)rtRnCancel();rtPush();renderRoutesPanel()}
/* place editor (current route) */
function rtCancelEdit(){const wasEd=!!rtEditId;rtEditId='';if(!$('#rtName'))return;if(wasEd&&$('#rtPlaceSec'))$('#rtPlaceSec').value='';$('#rtName').value='';$('#rtType').selectedIndex=0;$('#rtTypeOther').value='';$('#rtTypeOther').hidden=true;rtPwFillForm([]);$('#rtSave').innerHTML='➕ ചേർക്കുക <span class="en">(Add place)</span>';$('#rtCancel').hidden=true;$('#rtFormH').innerHTML='➕ സ്ഥലം ചേർക്കുക <span class="en">(Add a place)</span>'}
function rtStartEdit(id){const p=rtById(id);if(!p)return;rtEditId=id;rtTypeOptions('#rtType');$('#rtName').value=p.n;if([...$('#rtType').options].some(o=>o.value===p.t))$('#rtType').value=p.t;else{$('#rtType').value='__other';$('#rtTypeOther').value=p.t}$('#rtTypeOther').hidden=$('#rtType').value!=='__other';rtSecRefreshPlaceSelects();if($('#rtPlaceSec'))$('#rtPlaceSec').value=p.s&&[...$('#rtPlaceSec').options].some(o=>o.value===p.s)?p.s:'';$('#rtSave').innerHTML='💾 മാറ്റം സേവ് ചെയ്യുക <span class="en">(Save change)</span>';$('#rtCancel').hidden=false;rtPwFillForm(p.pw);$('#rtFormH').innerHTML='✏️ തിരുത്തുന്നു <span class="en">(Editing)</span>';$('#rtName').scrollIntoView({block:'center'});$('#rtName').focus()}
function rtSaveOne(){const R=rtCur();if(!R)return;const n=$('#rtName').value.trim().slice(0,RT_NAME_MAX);if(!n){toast('സ്ഥലത്തിന്റെ പേര് നൽകുക (Enter a place name)');$('#rtName').focus();return}
  const t=rtTypeFrom('#rtType','#rtTypeOther');if(!t){toast('തരം ടൈപ്പ് ചെയ്യുക (Type the group name)');$('#rtTypeOther').focus();return}
  const sv=($('#rtPlaceSec')&&$('#rtPlaceSec').value)||'';const svOk=rtSecById(R,sv)?sv:'';const pw=rtPwFromForm();
  if(rtEditId){const p=rtById(rtEditId);if(p){p.n=n;p.t=t;if(svOk)p.s=svOk;else delete p.s;if(pw.length)p.pw=pw;else delete p.pw}}
  else{if(R.places.length>=RT_MAX||route.length>=RT_TOTAL_MAX){toast(`പരമാവധി ${RT_MAX} സ്ഥലങ്ങൾ ഒരു റൂട്ടിൽ (Max ${RT_MAX} places per route)`);return}
    if(R.places.some(p=>p.n.toLowerCase()===n.toLowerCase()&&p.t===t)){toast('ഈ സ്ഥലം ഇതിനകം ഈ റൂട്ടിലുണ്ട് (Already in this route)');return}
    R.places.push(rtNorm({id:rtNewId(),n,t,s:svOk,pw}))}
  const wasEdit=!!rtEditId;rtCancelEdit();rtPush();rtTypeOptions('#rtType');rtTypeOptions('#rtBulkType');$('#rtType').value=t;renderRouteList();toast(wasEdit?'✅ തിരുത്തി (Updated)':'✅ ചേർത്തു (Added)')}
function rtBulkAdd(){const R=rtCur();if(!R)return;const lines=$('#rtBulk').value.split(/\r?\n/).map(s=>s.trim().slice(0,RT_NAME_MAX)).filter(Boolean);if(!lines.length){toast('ഓരോ വരിയിലും ഒരു സ്ഥലം (One place per line)');return}
  const t=rtTypeFrom('#rtBulkType','#rtBulkTypeOther');if(!t){toast('തരം ടൈപ്പ് ചെയ്യുക (Type the group name)');return}
  const have=new Set(R.places.map(p=>p.t+'|'+p.n.toLowerCase()));let add=0,skip=0;const bsv=($('#rtBulkSec')&&$('#rtBulkSec').value)||'',bs=rtSecById(R,bsv)?bsv:'';
  for(const n of lines){const k=t+'|'+n.toLowerCase();if(have.has(k)||R.places.length>=RT_MAX||route.length+add>=RT_TOTAL_MAX){skip++;continue}have.add(k);R.places.push(rtNorm({id:rtNewId(),n,t,s:bs}));add++}
  $('#rtBulk').value='';rtPush();rtTypeOptions('#rtType');rtTypeOptions('#rtBulkType');renderRouteList();toast(`✅ ${add} സ്ഥലങ്ങൾ ചേർത്തു (added)${skip?` · ${skip} ഒഴിവാക്കി (skipped – duplicate/limit)`:''}`,4000)}
function rtMove(id,dir){const R=rtCur();if(!R)return;const a=R.places,i=a.findIndex(p=>p.id===id),j=i+dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];rtPush();renderRouteList();const b=$(`#rtList [data-rtmv="${dir}"][data-id="${id}"]`);if(b)b.focus()}
async function rtDelete(id){const R=rtCur(),p=rtById(id);if(!R||!p)return;if(!await ask(`🗑️ «${p.n}» റൂട്ടിൽ നിന്ന് നീക്കണോ? (Remove from route?)\nപഴയ എൻട്രികളിൽ പേര് നിലനിൽക്കും (Old entries keep the name).`,{yes:'നീക്കുക',danger:true}))return;R.places=R.places.filter(x=>x.id!==id);if(rtEditId===id)rtCancelEdit();rtPush();renderRouteList()}
function renderRouteList(){const box=$('#rtList');if(!box)return;const R=rtCur();if(!R){showRtList();return}const L=R.places;const q=($('#rtFilter')&&$('#rtFilter').value||'').trim().toLowerCase();
  $('#rtCount').textContent=`${L.length} / ${RT_MAX}`;$('#rtEditName').textContent=R.name;rtSecRenderList();rtSecRenderForm();rtSecRefreshPlaceSelects();rtSecRefreshBar();
  if(!L.length){box.innerHTML='<p class="hint">ഇതുവരെ സ്ഥലങ്ങൾ ഇല്ല. മുകളിൽ ചേർക്കുക അല്ലെങ്കിൽ ഒരുമിച്ച് പേസ്റ്റ് ചെയ്യുക. (No places yet – add above or bulk paste.)</p>';return}
  box.innerHTML=L.map((p,i)=>{if(q&&!(p.n.toLowerCase().includes(q)||p.t.toLowerCase().includes(q)))return '';const hasS=rtSecs(R).length>0;return `<div class="rt-row">${hasS&&rtSelMode?`<label class="rt-pk"><input type="checkbox" data-rtpick="${p.id}"${rtSel.has(p.id)?' checked':''} aria-label="തിരഞ്ഞെടുക്കുക (Select)"></label>`:''}<div class="rt-main"><b>${i+1}. ${esc(p.n)}</b><small>${esc(p.t)} · ${esc(rvLastText(p.id,today(),''))}</small>${rtPwText(p.pw)?`<small class="rt-pw">👷 ${esc(rtPwText(p.pw))}</small>`:''}${hasS?`<label class="rt-sl"><span aria-hidden="true">📍</span><select class="rt-sel" data-rtsec="${p.id}" aria-label="ഭാഗം (Section)">${rtSecOptionsHTML(R,p.s||'')}</select></label>`:''}</div><div class="rt-acts"><button type="button" class="rt-ib" data-rtmv="-1" data-id="${p.id}" aria-label="Move up"${i?'':' disabled'}>▲</button><button type="button" class="rt-ib" data-rtmv="1" data-id="${p.id}" aria-label="Move down"${i<L.length-1?'':' disabled'}>▼</button><button type="button" class="rt-ib" data-rted="${p.id}" aria-label="Edit">✏️</button><button type="button" class="rt-ib del" data-rtdel="${p.id}" aria-label="Delete">🗑</button></div></div>`}).join('')||'<p class="hint">ഒന്നും കണ്ടില്ല (No match)</p>'}
function rtBack(){if(rtMode()==='edit'&&!rtDirect){showRtList();return}show(rtReturn||'v-set')}
function initRouteUi(){if(!$('#v-route'))return;
  $('#rtOpen').onclick=()=>openRoute('v-set');$('#rtBack').onclick=rtBack;$('#rtSave').onclick=rtSaveOne;$('#rtCancel').onclick=rtCancelEdit;$('#rtBulkAdd').onclick=rtBulkAdd;
  $('#rtrSave').onclick=rtRnSave;$('#rtrCancel').onclick=rtRnCancel;$('#rtrName').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();rtRnSave()}};
  $('#rtRename').onclick=()=>{const R=rtCur();if(R)rtRnStart(R.id)};$('#rtToRoutes').onclick=()=>{rtDirect=false;showRtList()};
  $('#rtRoutesList').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;if(d.rtopen){rtCurId=d.rtopen;rtDirect=false;showRtEdit()}else if(d.rrmv)rtRouteMove(d.id,+d.rrmv);else if(d.rrren)rtRnStart(d.rrren);else if(d.rrdel)rtRouteDelete(d.rrdel)};
  $('#rtType').onchange=()=>{$('#rtTypeOther').hidden=$('#rtType').value!=='__other';if(!$('#rtTypeOther').hidden)$('#rtTypeOther').focus()};
  $('#rtBulkType').onchange=()=>{$('#rtBulkTypeOther').hidden=$('#rtBulkType').value!=='__other';if(!$('#rtBulkTypeOther').hidden)$('#rtBulkTypeOther').focus()};
  $('#rtFilter').oninput=renderRouteList;
  $('#rtList').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.rtmv)rtMove(b.dataset.id,+b.dataset.rtmv);else if(b.dataset.rted)rtStartEdit(b.dataset.rted);else if(b.dataset.rtdel)rtDelete(b.dataset.rtdel)};
  if($('#fRsShow'))$('#fRsShow').addEventListener('change',persistDraft);
  $('#rtName').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();rtSaveOne()}};
  rtSecInitUi();initRpSheet();initWkUi();initWkCrewUi();initRgUi()}
/* ---- visit index: entryId -> {d:date, p:[placeIds]} for MY entries only (local cache, no extra reads) ---- */
function rvLoadIdx(){try{rvIdx=JSON.parse(localStorage.getItem(rtKey('idx'))||'{}')||{}}catch(e){rvIdx={}}try{rvMonths=JSON.parse(localStorage.getItem(rtKey('mon'))||'{}')||{}}catch(e){rvMonths={}}}
let rvSaveT=0;function rvSaveIdx(){clearTimeout(rvSaveT);rvSaveT=setTimeout(()=>{try{const cut=addDays(today(),-400);for(const k in rvIdx)if(rvIdx[k].d<cut)delete rvIdx[k];localStorage.setItem(rtKey('idx'),JSON.stringify(rvIdx));localStorage.setItem(rtKey('mon'),JSON.stringify(rvMonths))}catch(e){}},300)}
const RV_K=['special','mass'];
function rvRec(e){const p=Array.isArray(e.rpv)?e.rpv.slice(0,RT_MAX):[];const k=kindsOf(e).filter(x=>RV_K.includes(x));if(!p.length&&!k.length)return null;const c=e.createdAt&&typeof e.createdAt.toMillis==='function'?e.createdAt.toMillis():(+e.createdAt||+e._c||0);return {d:e.date,p,k,c}}
function rvPut(id,rec){if(!rvIdx)rvLoadIdx();if(rec)rvIdx[id]=rec;else delete rvIdx[id]}
function rvIngest(list,from,to){if(!me||!can.work())return;if(!rvIdx)rvLoadIdx();let ch=false;const seen=new Set();
  for(const e of list){if(e.workerUid!==me.uid)continue;seen.add(e.id);const r=rvRec(e),o=rvIdx[e.id];if(r){if(o&&!r.c&&o.c)r.c=o.c;if(!o||JSON.stringify(o)!==JSON.stringify(r)){rvIdx[e.id]=r;ch=true}}else if(o){delete rvIdx[e.id];ch=true}}
  if(from&&to)for(const k in rvIdx){const o=rvIdx[k];if(o.d>=from&&o.d<=to&&!seen.has(k)){delete rvIdx[k];ch=true}}
  if(ch){rvSaveIdx();rpRefreshCounts();refreshFormOrd()}}
const rvInflight={};
async function rvEnsureMonth(ym){if(!rvIdx)rvLoadIdx();const at=rvMonths[ym]||0;if(Date.now()-at<6*36e5)return false;if(rvInflight[ym])return rvInflight[ym];
  return rvInflight[ym]=(async()=>{try{const from=ym+'-01',to=addDays(addDays(from,32).slice(0,8)+'01',-1);
    const s=await getDocs(query(collection(db,'entries'),where('date','>=',from),where('date','<=',to),orderBy('date')));
    rvIngest(s.docs.map(d=>({id:d.id,...d.data()})),from,to);rvMonths[ym]=Date.now();rvSaveIdx();return true}catch(e){console.warn('rvEnsure',e&&e.code);return false}finally{delete rvInflight[ym]}})()}
async function rvEnsureFor(date){const a=date.slice(0,7),b=rtWeekStart(date).slice(0,7);await omEnsure([date]);const r=await Promise.all([...new Set([a,b])].map(rvEnsureMonth));if(OM[a])r.push(true);if(r.some(Boolean)){rpRefreshCounts();refreshFormOrd()}}
function formRpIds(){return [...new Set(curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&p.rp).map(p=>p.rp))]}
function rvDates(pid,date,excludeId,extra){const ws=rtWeekStart(date),ms=date.slice(0,8)+'01',from=ws<ms?ws:ms;const S=new Set();
  if(rvIdx)for(const k in rvIdx){if(k===excludeId)continue;const o=rvIdx[k];if(o.d>=from&&o.d<=date&&o.p&&o.p.includes(pid))S.add(o.d)}
  {const pl=rtById(pid);if(pl&&pl.vd)pl.vd.forEach(d=>{if(d>=from&&d<=date)S.add(d)})}
  {const M=OM[omYm(date)];if(M)M.L.forEach(x=>{if(x.id!==excludeId&&x.d>=from&&x.d<=date&&x.p.includes(pid))S.add(x.d)})}/* v97: whole team, fresh */
  if(extra)S.add(date);return {S,ws,ms}}
function rvCounts(pid,date,excludeId,extra){const {S,ws,ms}=rvDates(pid,date,excludeId,extra);let w=0,m=0;S.forEach(d=>{if(d>=ws)w++;if(d>=ms)m++});return {w,m,td:S.has(date)}}
/* last visit on or before `date` (other entries + the route doc's lv); `extra` = tagged in this entry */
function rvLast(pid,date,excludeId,extra){if(extra)return date;let best='';if(rvIdx)for(const k in rvIdx){if(k===excludeId)continue;const o=rvIdx[k];if(o.d<=date&&o.d>best&&o.p&&o.p.includes(pid))best=o.d}
  {const pv=rtById(pid);if(pv&&pv.vd)pv.vd.forEach(d=>{if(d<=date&&d>best)best=d})}
  const pl=rtById(pid);if(pl&&pl.lv&&pl.lv<=date&&pl.lv>best&&!(excludeId&&editing&&editing.id===excludeId&&pl.lv===editing.date&&!(rvIdx&&Object.keys(rvIdx).some(k=>k!==excludeId&&rvIdx[k].d===pl.lv&&rvIdx[k].p.includes(pid)))))best=pl.lv;return best}
function rtDaysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function lastVisitText(lv,date){if(!lv)return 'ഇതുവരെ പോയിട്ടില്ല (never visited)';const n=rtDaysBetween(lv,date);return n<=0?'അവസാനം പോയത് ഇന്ന് (today)':`അവസാനം പോയത് ${n} ദിവസം മുമ്പ് (${n} day${n>1?'s':''} ago)`}
function rvLastText(pid,date,excludeId){return lastVisitText(rvLast(pid,date,excludeId,false),date)}
/* ordinal of special / mass work: my entries with that category, ordered by date then creation time */
function rvOrd(cat,date,selfId,selfC){if(OM[omYm(date)]&&typeof formSpEntry==='function'&&$('#fDate')){const r=omOrd({...formOrdEntry(cat),date,id:selfId||'',createdAt:selfC||Date.now()+1e7},cat);if(r)return r}
  const ws=rtWeekStart(date),ms=date.slice(0,8)+'01';let w=1,m=1;const seenIds=new Set();
  if(rvIdx)for(const k in rvIdx){if(k===selfId)continue;seenIds.add(k);const o=rvIdx[k];if(!o.k||!o.k.includes(cat))continue;
    const before=o.d<date||(o.d===date&&(!selfC||(o.c||0)<selfC));if(!before)continue;if(o.d>=ws)w++;if(o.d>=ms)m++}
  if(typeof wclOmRecsInRange==='function'){const from=ws<ms?ws:ms;for(const o of wclOmRecsInRange(from,date)){if(o.id===selfId||seenIds.has(o.id)||!o.k||!o.k.includes(cat))continue;const before=o.d<date||(o.d===date&&(!selfC||(o.c||0)<selfC));if(!before)continue;if(o.d>=ws)w++;if(o.d>=ms)m++}}
  return typeof wcoAdjustOrd==='function'?wcoAdjustOrd(cat,date,{w,m},!selfId):{w,m}}
/* v97: the 'n-th special / mass work of this month (week)' and the place-visit counts are counted when shown, from ALL entries of the team
   in that calendar month (one query per month, cached 2 min), in order date → time → creation time. Before v97 they came from a per-phone cache of
   the signed-in worker's own entries (refreshed at most every 6 h and empty for officers / other phones) or from numbers frozen at save time, so a
   3rd special work of the month could still read 'ഒന്നാമത്തെ'. The same work logged by two workers (same date + same place) counts once. */
const OM={},OM_TTL=12e4,omInfl={};
const omYm=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?d.slice(0,7):'';
function omRec(x){const ph=x&&x.phPlaces&&typeof x.phPlaces==='object'?Object.values(x.phPlaces):[];
  return {id:x.id||'',d:x.date||'',t:x.spFrom||x.time||'',c:tsMs(x.createdAt)||+x._c||0,u:x.workerUid||'',k:kindsOf(x),pk:nameKey(String(x.massPlace||(x.mass&&!x.placeId?x.placeName:'')||'')),p:[...new Set([...(Array.isArray(x.rpv)?x.rpv:[]),...ph].filter(Boolean))]}}
function omEnsure(dates,force){const yms=[...new Set((dates||[]).map(omYm).filter(Boolean))];if(!db)return Promise.resolve();
  return Promise.all(yms.map(ym=>{const o=OM[ym];if(!force&&o&&Date.now()-o.at<OM_TTL)return null;if(omInfl[ym])return omInfl[ym];
    const ms=ym+'-01',ws=rtWeekStart(ms),from=ws<ms?ws:ms,to=addDays(addDays(ms,32).slice(0,8)+'01',-1);
    return omInfl[ym]=(async()=>{try{const s=await getDocs(query(collection(db,'entries'),where('date','>=',from),where('date','<=',to),orderBy('date')));
      OM[ym]={at:Date.now(),from,to,L:s.docs.map(d=>omRec({id:d.id,...d.data({serverTimestamps:'estimate'})}))}}catch(e){console.warn('omEnsure',e&&e.code)}finally{delete omInfl[ym]}})()})).then(()=>{})}
function omCmp(a,b){return a.d!==b.d?(a.d<b.d?-1:1):(a.t&&b.t&&a.t!==b.t)?(a.t<b.t?-1:1):a.c!==b.c?(a.c<b.c?-1:1):(a.id<b.id?-1:a.id>b.id?1:0)}
/* {w,m} of entry e within category cat, or null when that month is not loaded */
function omOrd(e,cat){const M=e&&OM[omYm(e.date)];if(!M)return null;const self=omRec(e);
  const seen=new Set([self.id]);const L=[];
  for(const x of M.L){if(x.id===self.id||!x.k.includes(cat)||x.d>e.date)continue;seen.add(x.id);L.push(x)}
  if(typeof wclOmRecsInRange==='function'){for(const x of wclOmRecsInRange(M.from,e.date)){if(seen.has(x.id)||!x.k.includes(cat)||x.d>e.date)continue;seen.add(x.id);L.push(x)}}
  L.push(self);L.sort(omCmp);
  const run=from=>{let n=0;const seen=new Map();for(const x of L){if(x.d<from)continue;const key=x.pk?x.d+'|'+x.pk:'';const sn=key&&seen.get(key);let v;
      if(sn&&!sn.u.has(x.u)){v=sn.n;sn.u.add(x.u)}else{v=++n;if(key)seen.set(key,{n:v,u:new Set([x.u])})}if(x===self)return v}return n||1};
  const res={w:run(rtWeekStart(e.date)),m:run(e.date.slice(0,8)+'01')};
  return typeof wcoAdjustOrd==='function'?wcoAdjustOrd(cat,e.date,res,!(e&&e.id)):res}
/* visits of place pid this week / month up to e.date (distinct dates; any worker; deleted visits kept via the route doc's vd) */
function omPlace(e,pid){const M=e&&pid&&OM[omYm(e.date)];if(!M)return null;const ms=e.date.slice(0,8)+'01',ws=rtWeekStart(e.date),from=ws<ms?ws:ms;const S=new Set();
  M.L.forEach(x=>{if(x.id!==e.id&&x.d>=from&&x.d<=e.date&&x.p.includes(pid))S.add(x.d)});if(omRec(e).p.includes(pid))S.add(e.date);
  if(typeof wclOmRecsInRange==='function'){wclOmRecsInRange(from,e.date).forEach(x=>{if(x.id!==e.id&&x.p.includes(pid))S.add(x.d)})}
  {const pl=rtById(pid);if(pl&&pl.vd)pl.vd.forEach(d=>{if(d>=from&&d<=e.date)S.add(d)})}
  let w=0,m=0;S.forEach(d=>{if(d>=ws)w++;if(d>=ms)m++});return {w,m}}
function formOrdEntry(cat){const f=formSpEntry();return {...f,cats:[cat],mass:true,massPlace:($('#fMassPlace')&&$('#fMassPlace').value.trim())||'',createdAt:f.createdAt||Date.now()+1e7}}
const ORD_LBL={special:'സ്പെഷ്യൽ വർക്ക്',mass:'മാസ് വർക്ക്'};
function ordText(o){return `ഈ ആഴ്ചയിലെ ${o.w}-ാമത്തേത് · ഈ മാസത്തെ ${o.m}-ാമത്തേത്`}
function ordEn(o){const sfx=n=>n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th';return `${o.w}${sfx(o.w)} this week · ${o.m}${sfx(o.m)} this month`}
function formSelfC(){const c=editing&&editing.createdAt;return c&&typeof c.toMillis==='function'?c.toMillis():(+c||0)}
function formOrd(cat){return rvOrd(cat,formDate(),editing&&editing.id,formSelfC())}
const FORM_ORD_CATS=['special','mass','night','aft','wst','oth'];
function refreshFormOrd(){for(const k of FORM_ORD_CATS){const el=$('#fOrd-'+k);if(!el)continue;const on=formCatTicked(k)&&can.work();el.hidden=!on;if(on){const o=formOrd(k);el.innerHTML=`<span class="kord-txt">${esc(ordText(o))}</span><button type="button" class="kord-edit" data-fordedit="${esc(k)}" title="എണ്ണം തിരുത്തുക (Edit count)">✏️ എണ്ണം തിരുത്തുക</button>`}}if(typeof refreshSpOrd==='function')refreshSpOrd()}
function ordSnapshotFromForm(entryDate,cats){const ord={};for(const k of RV_K)if(cats.includes(k))ord[k]=rvOrd(k,entryDate,editing&&editing.id,formSelfC());return {ord}}
/* v95: special work as its own section. Optional fields on the entry (all absent on old entries): spCrew[] / spCrewNames[] / spCrewOther (workers of the special work),
   spFrom / spTo (its own time). Its place is the existing massPlace / massWard / massArea. The monthly serial is computed from existing entries (nothing stored). */
const tsMs=c=>c&&typeof c.toMillis==='function'?c.toMillis():(+c||0);
const hasSpecial=e=>!!e&&kindsOf(e).includes('special');
function spWorkersOf(e){if(!e)return [];const snap=e.spCrewNames||[];const L=(e.spCrew||[]).map((id,i)=>crewById(id)?.name||snap[i]||id);return L.concat(splitNames(e.spCrewOther))}
function spTimeOf(e){if(!e)return '';const a=e.spFrom||'',b=e.spTo||'';return a&&b?`${a} – ${b}`:(a||b||'')}
/* n-th special-work entry of the same worker in the same calendar month, in chronological order (date, then time, then creation time). Uses the loaded entries + the month index; falls back to the number stored with the entry when no other entry of that month is known. */
function spSerial(e){if(!hasSpecial(e)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))return 0;
  {const r=omOrd(e,'special');if(r)return r.m}
  const ym=e.date.slice(0,7),wu=e.workerUid;const rec=x=>({d:x.date||'',t:x.spFrom||x.time||'',c:tsMs(x.createdAt)||+x._c||0,id:x.id||''});const set=new Map();
  try{for(const x of (entries||[])){if(x&&x.id&&x.workerUid===wu&&String(x.date||'').startsWith(ym)&&hasSpecial(x))set.set(x.id,rec(x))}}catch(_){}
  try{if(rvIdx&&me&&me.uid===wu)for(const k in rvIdx){const o=rvIdx[k];if(!o||set.has(k)||!String(o.d||'').startsWith(ym)||!(o.k||[]).includes('special'))continue;set.set(k,{d:o.d,t:'',c:o.c||0,id:k})}}catch(_){}
  const self=rec(e);const cmp=(a,b)=>a.d!==b.d?(a.d<b.d?-1:1):(a.t&&b.t&&a.t!==b.t)?(a.t<b.t?-1:1):a.c!==b.c?(a.c<b.c?-1:1):(a.id<b.id?-1:a.id>b.id?1:0);
  let n=1,others=0;set.forEach((o,k)=>{if(k===e.id)return;others++;if(cmp(o,self)<0)n++});
  if(!others&&e.ord&&e.ord.special&&e.ord.special.m)return e.ord.special.m;return n}
const spSerialMl=n=>`ഈ മാസത്തെ ${n}-ാമത്തെ സ്പെഷ്യൽ വർക്ക്`;
const spSerialEn=n=>{const x=n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th';return `${n}${x} special work this month`};
function ordHTML(e,cat){const o=e&&e.ord&&e.ord[cat];if(!o||!o.w)return '';const oo=omOrd(e,cat)||(cat==='special'?{w:o.w,m:spSerial(e)||o.m}:o);return ` <span class="ord-t">· ${esc(ordText(oo))} <i>(${esc(ordEn(oo))})</i></span>`}
function formDate(){return ($('#fDate')&&$('#fDate').value)||today()}
function formRvCounts(pid){return rvCounts(pid,formDate(),editing&&editing.id,formRpIds().includes(pid))}
function rpCountText(c){return `ഈ ആഴ്ച ${c.w} തവണ · ഈ മാസം ${c.m} തവണ`}
function rpPlaceName(pid){const p=rtById(pid);if(p)return p.n;const s=editing&&editing.rpStats&&editing.rpStats[pid];return s?s.n:''}
/* ---- form: picker row under each work photo ---- */
function rpRowHTML(p){const nm=p.rp?rpPlaceName(p.rp):'';const c=p.rp?formRvCounts(p.rp):null;
  return `<div class="rp-row"><button type="button" class="rp-btn${nm?' on':''}" data-rp="${p.id}"><span class="rp-pin">📍</span><span class="rp-nm">${nm?esc(nm):'സ്ഥലം തിരഞ്ഞെടുക്കുക <small>(Pick place)</small>'}</span><span class="rp-car">▾</span></button>${nm?`${rtTmpPlace(p.rp)?'':`<div class="rp-cnt" data-rpc="${p.id}">${esc(rpCountText(c))}</div>`}<div class="rp-sxl" data-rpx="${p.id}">${secCapHTML(secSnapFor(p.rp,lvResolveSec(wkLeave),editing&&editing.rpStats&&editing.rpStats[p.rp]))}</div>`:''}</div>`}
function rpRefreshCounts(){if(!$('#v-new'))return;$$('#v-new .rp-cnt').forEach(el=>{const p=curPhotos.find(x=>x.id===el.dataset.rpc);if(p&&p.rp)el.textContent=rpCountText(formRvCounts(p.rp))});$$('#v-new .rp-sxl').forEach(el=>{const p=curPhotos.find(x=>x.id===el.dataset.rpx);if(p&&p.rp)el.innerHTML=secCapHTML(secSnapFor(p.rp,lvResolveSec(wkLeave),editing&&editing.rpStats&&editing.rpStats[p.rp]))});const sh=$('#rpSheet');if(sh&&!sh.hidden)renderRpList()}
let rpFor='',rpRoute='*';
function rpInitRoute(photoId){const p=curPhotos.find(x=>x.id===photoId);const r0=p&&p.rp&&rtRouteOf(p.rp);if(r0)return r0.id;const l=rtLast();if(l&&rtRoutes.some(r=>r.id===l))return l;return rtRoutes.length===1?rtRoutes[0].id:'*'}
function renderRpChips(){const box=$('#rpRoutes');if(!box)return;if(rtRoutes.length<2){box.hidden=true;box.innerHTML='';return}box.hidden=false;
  box.innerHTML=`<button type="button" class="rp-chip${rpRoute==='*'?' on':''}" data-rrid="*" aria-pressed="${rpRoute==='*'}">എല്ലാ റൂട്ടുകളും <small>All · ${route.length}</small></button>`+rtRoutes.map(r=>`<button type="button" class="rp-chip${rpRoute===r.id?' on':''}" data-rrid="${r.id}" aria-pressed="${rpRoute===r.id}"><span class="rp-cn">${esc(r.name)}</span>${rtIsTmp(r.id)?RT_TMP_BADGE:''}<small>${r.places.length}</small></button>`).join('')}
function openRpSheet(photoId){rpFor=photoId;rpRoute=rpInitRoute(photoId);const sh=$('#rpSheet');$('#rpSearch').value='';const d=formDate();$('#rpSub').textContent=`${fmtDate(d)} · ${RT_DAYS[rtDow(d)-1][0]} (${RT_DAYS[rtDow(d)-1][1]})`;renderRpChips();renderRpList();sh.hidden=false;document.body.classList.add('rp-open');void rvEnsureFor(d);setTimeout(()=>{if(route.length>8)$('#rpSearch').focus({preventScroll:true})},60);const on=$('#rpRoutes .rp-chip.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'})}
function closeRpSheet(){$('#rpSheet').hidden=true;document.body.classList.remove('rp-open');rpFor=''}
function renderRpList(){const box=$('#rpList');const q=$('#rpSearch').value.trim().toLowerCase();const d=formDate();const cur=(curPhotos.find(x=>x.id===rpFor)||{}).rp||'';
  if(!route.length){box.innerHTML=`<div class="rp-empty"><p>നിങ്ങളുടെ സ്ഥിരം റൂട്ടുകളിൽ ഇതുവരെ സ്ഥലങ്ങൾ ഇല്ല.<br><small>(Your fixed routes have no places yet.)</small></p><button type="button" class="btn" data-rpgo="1">⚙️ റൂട്ടുകൾ ഉണ്ടാക്കുക <span class="en">(Create routes)</span></button></div>`;$('#rpClear').hidden=!cur;return}
  if(rpRoute!=='*'&&!rtRoutes.some(r=>r.id===rpRoute))rpRoute='*';const all=rpRoute==='*';
  const match=p=>{if(!q)return true;const r=rtRouteOf(p.id);return p.n.toLowerCase().includes(q)||p.t.toLowerCase().includes(q)||!!(r&&r.name.toLowerCase().includes(q))};
  const row=(p,lv)=>{const c=formRvCounts(p.id),rn=all&&rtRoutes.length>1&&rtRouteOf(p.id);return `<button type="button" class="rp-opt${p.id===cur?' sel':''}" data-pid="${p.id}"><span class="rp-o-n">${p.id===cur?'✓ ':''}${esc(p.n)}</span><span class="rp-o-l${lv?'':' nv'}">${esc(lastVisitText(lv,d))}</span><span class="rp-o-s">${rn?`<b class="rp-o-r">🛣️ ${esc(rn.name)}</b> · `:''}${rtTmpPlace(p.id)?RT_TMP_BADGE+' · ':''}${esc(p.t)}${rtTmpPlace(p.id)?'':' · '+esc(rpCountText(c))}</span></button>`};
  const ex=editing&&editing.id,others=curPhotos.filter(x=>x.id!==rpFor&&!x.removed&&!isTeamKind(x.kind)&&x.rp).map(x=>x.rp);
  const base=all?route:(rtRoutes.find(r=>r.id===rpRoute)||{places:[]}).places;
  const L=base.filter(match).map((p,i)=>({p,i,lv:rvLast(p.id,d,ex,others.includes(p.id))}));const mode=rpSortMode();
  $$('#rpSort button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sort===mode)));
  let h='';
  if(mode==='az'){L.sort((a,b)=>a.p.n.localeCompare(b.p.n,'ml'));h=L.map(x=>row(x.p,x.lv)).join('')}
  else if(mode==='type'){const groups=all&&rtRoutes.length>1?rtRoutes:[{name:'',places:base}];
    for(const R of groups){const RL=L.filter(x=>R.places.includes(x.p));for(const t of rtTypeOrder(RL.map(x=>x.p))){const g=RL.filter(x=>x.p.t===t);if(g.length)h+=`<div class="rp-gh">${R.name?'🛣️ '+esc(R.name)+' · ':''}${esc(rtTypeLabel(t))} · ${g.length}</div>`+g.map(x=>row(x.p,x.lv)).join('')}}}
  else{const stale=(a,b)=>(a.lv||'')<(b.lv||'')?-1:(a.lv||'')>(b.lv||'')?1:a.i-b.i;const nv=L.filter(x=>!x.lv),vv=L.filter(x=>x.lv).sort(stale);
    if(nv.length)h+=`<div class="rp-gh today">🆕 ഇതുവരെ പോയിട്ടില്ല <span class="en">(Never visited)</span> · ${nv.length}</div>`+nv.map(x=>row(x.p,x.lv)).join('');
    if(vv.length)h+=`<div class="rp-gh">⏳ ഏറ്റവും പഴയ സന്ദർശനം ആദ്യം <span class="en">(Longest since last visit first)</span> · ${vv.length}</div>`+vv.map(x=>row(x.p,x.lv)).join('')}
  if(q&&!all){const n=route.filter(p=>match(p)&&!base.includes(p)).length;if(n)h+=`<button type="button" class="rp-more" data-rpall="1">🔎 മറ്റ് റൂട്ടുകളിൽ ${n} ഫലം കൂടി – എല്ലാ റൂട്ടുകളിലും തിരയുക <small>(${n} more in other routes – search all routes)</small></button>`}
  box.innerHTML=h||'<p class="hint" style="padding:10px">ഒന്നും കണ്ടില്ല (No match) – ഫ്രീ ടെക്സ്റ്റ് ആയി എഴുതാം.</p>';$('#rpClear').hidden=!cur}
function rpSortMode(){const m=localStorage.getItem('rt.sort')||'stale';return ['stale','az','type'].includes(m)?m:'stale'}
function rpPick(pid){const p=curPhotos.find(x=>x.id===rpFor);if(!p)return closeRpSheet();p.rp=pid||'';
  if(pid&&!p.sw&&!isTeamKind(p.kind)&&(rtSecOfPlace(pid)||wkIsAuto(p)||rtPwNorm((rtById(pid)||{}).pw).length)&&(!wkHas(p.wk)||wkIsAuto(p)||(!p.wa&&wkSig(p.wk)===wkSig(wkPrefill())))){/* v99: names filled in automatically follow the new place's section; names the user chose are never replaced */const sw=wkPrefillFor(pid);if(wkHas(sw)){p.wk=wkClone(sw);p.wa=wkSig(p.wk)}else if(wkIsAuto(p)){p.wk=[];p.wa=''}}
 if(pid)rgNoteTag(pid);{const r=pid&&rtRouteOf(pid);if(r)rtSetLast(r.id)}closeRpSheet();renderFormPhotos();persistDraft();void rvEnsureFor(formDate())}
function initRpSheet(){const sh=$('#rpSheet');if(!sh)return;
  $('#rpSearch').oninput=renderRpList;$('#rpSort').onclick=ev=>{const b=ev.target.closest('button[data-sort]');if(!b)return;try{localStorage.setItem('rt.sort',b.dataset.sort)}catch(e){}renderRpList()};$('#rpClose').onclick=closeRpSheet;sh.onclick=ev=>{if(ev.target===sh)closeRpSheet()};
  $('#rpList').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.pid)rpPick(b.dataset.pid);else if(b.dataset.rpall){rpRoute='*';renderRpChips();renderRpList()}else if(b.dataset.rpgo){closeRpSheet();openRoute('v-new')}};
  $('#rpRoutes').onclick=ev=>{const b=ev.target.closest('button[data-rrid]');if(!b)return;rpRoute=b.dataset.rrid;if(rpRoute!=='*')rtSetLast(rpRoute);renderRpChips();renderRpList();$('#rpList').scrollTop=0};
  $('#rpClear').onclick=()=>rpPick('');$('#rpEdit').onclick=()=>{const rid=rpRoute!=='*'?rpRoute:'';closeRpSheet();openRoute('v-new',rid)};
  $('#rpFree').onclick=()=>{const id=rpFor;closeRpSheet();const t=$(`#v-new textarea.phnote[data-id="${id}"]`);if(t){t.scrollIntoView({block:'center'});t.focus()}};
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!sh.hidden)closeRpSheet()});
  $('#v-new').addEventListener('click',ev=>{const b=ev.target.closest('.rp-btn');if(b)openRpSheet(b.dataset.rp)});
  $('#fDate')&&$('#fDate').addEventListener('change',()=>{rpRefreshCounts();refreshFormOrd();void rvEnsureFor(formDate())});
  RV_K.forEach(k=>{const c=$(k==='mass'?'#fMass':'#fSpecial');if(c)c.addEventListener('change',()=>{refreshFormOrd();if(c.checked)void rvEnsureFor(formDate())})})}
/* ---- save snapshot ---- */
/* v87: who works a place's section today = regular workers per role, minus people on leave, plus replacement (പകരം) / neighbour cover (കവർ). Stored in rpStats[pid].sx so edits and later renames never change an old entry. */
function secSnapFor(pid,leave,old){const h=pid&&rtSecOfPlace(pid);if(!h)return (old&&old.sx)||null;const L=lvNorm(leave);const sig=JSON.stringify(L.map(x=>[x.r,x.n,x.k,x.subs,x.nbr,x.from]));
  if(old&&old.sx&&old.sx.id===h.sec.id&&old.sx.sig===sig)return old.sx;
  const t=secToday(h.sec,L),from={};L.forEach(l=>(l.nbr||[]).forEach(n=>{from[nameKey(n)]=l.from||''}));
  const w=t.wk.map(g=>({r:g.r,n:g.n.map(n=>{const tg=t.tags[nameKey(n)]||'';const f=tg==='nbr'?from[nameKey(n)]:'';return {n,...(tg?{t:tg}:{}),...(f?{f}:{})}})}));
  return {id:h.sec.id,n:h.sec.n,sig,w,...(t.off.length?{off:t.off.map(x=>x.n)}:{}),...(t.miss.length?{miss:t.miss}:{})}}
function secCapHTML(x,own){if(!x||!x.n)return '';
  /* v99: when the photo carries the names the user entered, only replacement / cover names of the section are repeated, not the regular team (it could differ from who actually worked) */
  const roles=(x.w||[]).map(g=>own?{...g,n:(g.n||[]).filter(m=>m.t)}:g).filter(g=>(g.n||[]).length).map(g=>`<span class="nw">${esc(g.r)} ${(g.n||[]).map(m=>esc(secStrip(m.n))+(m.t==='sub'?' <i>(പകരം)</i>':m.t==='nbr'?' <i>(കവർ ചെയ്തു)</i>':'')).join(', ')}</span>`).join(' · ');
  const notes=(x.w||[]).flatMap(g=>(g.n||[]).filter(m=>m.t==='nbr')).map(m=>`<div class="rp-sn"><b>${esc(m.n)}</b>: സ്വന്തം റൂട്ട് തീർത്ത ശേഷം ഈ ഭാഗത്ത് ജോലി ചെയ്തു${m.f?' ('+esc(m.f)+')':''}</div>`).join('');
  const off=(x.miss&&x.miss.length)?`<div class="rp-sn">${esc(x.miss.join(', '))} ലീവ് – പകരം ആളില്ല</div>`:(x.off&&x.off.length?`<div class="rp-sn">${esc(x.off.join(', '))} ലീവ്</div>`:'');
  return `<div class="rp-sx"><b>🧭 ${esc(x.n)}</b>${roles?`<div>${roles}</div>`:''}${notes}${off}</div>`}
function rpSnapshotFromForm(entryDate){const live=curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&p.rp);const phPlaces={};live.forEach(p=>{phPlaces[p.id]=p.rp});
  const rpv=[...new Set(live.map(p=>p.rp))];const ex=editing&&editing.id;const rpStats={};
  rpv.forEach(pid=>{const pl=rtById(pid);const old=editing&&editing.rpStats&&editing.rpStats[pid];const c=rvCounts(pid,entryDate,ex,true);const rr=rtRouteOf(pid);{const sx=secSnapFor(pid,lvResolveSec(wkLeave),old);rpStats[pid]={n:pl?pl.n:(old&&old.n||''),t:pl?pl.t:(old&&old.t||''),r:rr?rr.name:(old&&old.r||''),w:c.w,m:c.m,...(sx?{sx}:{})}}});
  const show=!!($('#fRsShow')&&$('#fRsShow').checked&&route.length);
  /* v71: only routes that have a tagged photo in this entry (all routes if none is tagged); rows capped to keep the entry doc small */
  const tagged=rtRoutes.filter(R=>R.places.some(p=>rpv.includes(p.id)));const use=tagged.length?tagged:rtRoutes;let budget=1000;const groups=[];
  if(show)for(const R of use){const rows=[];for(const pl of R.places){if(budget<=0)break;budget--;const on=rpv.includes(pl.id),c=rvCounts(pl.id,entryDate,ex,on);rows.push({i:pl.id,n:pl.n,t:pl.t,lv:rvLast(pl.id,entryDate,ex,on),w:c.w,m:c.m,...(pl.s?{s:pl.s}:{})})}const sc=rtSecs(R).map(s=>({i:s.id,n:s.n,w:wkClone(s.w)}));if(rows.length)groups.push({n:R.name,rows,...(sc.length?{sc}:{})})}
  const routeSum=show?{show:true,routes:groups}:{show:false};
  return {phPlaces,rpv,rpStats,routeSum}}
/* ---- PDF / report ---- */
function rpCapHTML(p,e,opts){const pid=p&&p.id&&e&&e.phPlaces&&e.phPlaces[p.id];const s0=pid&&e.rpStats&&e.rpStats[pid];if(!s0||!s0.n)return '';const s={...s0,...(omPlace(e,pid)||{})};
  const rn=s.r&&String(s.r).length<=40?`<div class="rp-rn">🛣️ ${esc(s.r)}</div>`:'';
  const nm=opts&&opts.noName?'':`<b>📍 ${esc(s.n)}</b>`;
  const c2=(opts&&opts.noCnt)||rtTmpPlace(pid,s.r)?'':`<div class="rp-c2"><span class="nw">ഈ ആഴ്ച ${+s.w||0} തവണ</span> · <span class="nw">ഈ മാസം ${+s.m||0} തവണ</span></div>`;/* v109 (t407u): special-work photos keep place / route / section, not the week / month visit count */
  return `<div class="rp-cap">${nm}${rn}${c2}${secCapHTML(s.sx,wkHas(p&&p.wk))}</div>`}
function lvCoverNameSet(e){const s=new Set();lvNorm(e&&e.wkLeave).forEach(x=>(x.nbr||[]).forEach(n=>{const t=String(n||'').trim();if(t)s.add(nameKey(t))}));return s}
function lvSubNameSet(e){const s=new Set();lvNorm(e&&e.wkLeave).forEach(x=>(x.subs||[]).forEach(n=>{const t=String(n||'').trim();if(t)s.add(nameKey(t))}));return s}
function lvLeaveNameSet(e){const s=new Set();lvNorm(e&&e.wkLeave).forEach(x=>{const t=String(x.n||'').trim();if(t)s.add(nameKey(t))});return s}
function entryWorkerNames(e,photos){const cover=lvCoverNameSet(e),onLv=lvLeaveNameSet(e),out=[],seen=new Set();
  const mainN=String((e&&e.workerName)||'').trim(),mainK=nameKey(mainN);const add=(n,asCover)=>{const t=secStrip(String(n||'').trim()).trim();if(!t)return;let k=nameKey(t);if(mainK&&k!==mainK&&nameAliasOf(t,mainN))k=mainK;if(seen.has(k))return;if(onLv.has(k))return;if(cover.has(k)&&!asCover)return;seen.add(k);out.push({n:t,cover:!!(asCover||cover.has(k))})};
  add(e&&e.workerName);crewOf(e).forEach(n=>add(n));
  workPhotosOf(photos||[]).forEach(p=>wkOf(p).forEach(x=>(x.n||[]).forEach(n=>add(n))));
  return out}
function rsPlaceId(row){return String(row&&(row.i||row.id||row.p)||'')}
function rsCleanedByHTML(e,row,photos){if(!e||!row||row.lv!==e.date)return '–';
  const pid=rsPlaceId(row),pname=nameKey(row.n),cover=lvCoverNameSet(e),subs=lvSubNameSet(e),ph=workPhotosOf(photos||[]);
  const swIds=new Set();(e.swItems||[]).forEach(it=>{const ids=(it.p||it.places||[]).map(String);if((pid&&ids.includes(pid))||(!pid&&pname&&ids.some(id=>nameKey(typeof rpPlaceName==='function'?rpPlaceName(id):'')===pname)))swIds.add(String(it.i||it.id||''))});
  const hit=p=>{if(p.sw)return swIds.has(String(p.sw));
    const prp=String((e.phPlaces&&e.phPlaces[p.id])||p.rp||'');
    if(pid&&prp===pid)return true;
    if(!pid&&pname&&prp&&typeof rpPlaceName==='function')return nameKey(rpPlaceName(prp)||'')===pname;
    return false};
  const names=[],seen=new Set();
  ph.filter(hit).forEach(p=>wkOf(p).forEach(x=>(x.n||[]).forEach(n=>{const t=secStrip(String(n||'').trim()).trim();if(!t)return;let k=nameKey(t);const mw=String(e.workerName||'').trim();if(mw&&k!==nameKey(mw)&&nameAliasOf(t,mw))k=nameKey(mw);if(seen.has(k))return;seen.add(k);names.push(cover.has(k)?esc(t)+' <i>(കവർ ചെയ്തു)</i>':subs.has(k)?esc(t)+' <i>(പകരം)</i>':esc(t))})));
  return names.length?names.join(', '):'–'}
function routeSummaryHTML(e,photos){const r=e&&e.routeSum;if(!r||!r.show)return '';
  const groups=(Array.isArray(r.routes)?r.routes:(Array.isArray(r.rows)?[{n:'',rows:r.rows}]:[])).filter(g=>g&&Array.isArray(g.rows)&&g.rows.length).map(g=>({...g,rows:g.rows.map(x=>({...x,...(omPlace(e,x.i)||{}),_tmp:rtTmpPlace(x.i,g.n)}))}));if(!groups.length)return '';
  const all=groups.flatMap(g=>g.rows),done=all.filter(x=>x.lv===e.date).length;
  const lvCell=lv=>{if(!lv)return '<span class="rs-nv">ഇതുവരെ ഇല്ല</span>';const n=rtDaysBetween(lv,e.date);return n<=0?'<b>ഇന്ന് ✓</b>':`${esc(fmtDate(lv))} <i>(${n} ദിവസം മുമ്പ്)</i>`};
  const head='<thead><tr><th class="rs-ty">തരം <i>Type</i></th><th>സ്ഥലം <i>Place</i></th><th class="rs-by">ഇന്ന് ശുചീകരിച്ചവർ <i>Cleaned today by</i></th><th>അവസാനം പോയത് <i>Last visit</i></th><th>ഈ ആഴ്ച <i>Week</i></th><th>ഈ മാസം <i>Month</i></th></tr></thead>';
  const tbl=rows=>{const body=rtTypeOrder(rows).map(t=>rows.filter(x=>x.t===t).map(x=>`<tr class="${x.lv===e.date?'done':''}"><td class="rs-ty">${esc(t)}</td><td>${esc(x.n)}</td><td class="rs-by">${rsCleanedByHTML(e,x,photos)}</td><td>${lvCell(x.lv)}</td><td class="c">${x._tmp?'—':+x.w||0}</td><td class="c">${x._tmp?'—':+x.m||0}</td></tr>`).join('')).join('');
    return `<table class="rs-tbl">${head}<tbody>${body}</tbody></table>`};
  const blocks=groups.map(g=>{const sc=Array.isArray(g.sc)?g.sc:[];
    if(sc.length&&g.rows.some(x=>x.s&&sc.some(s=>s.i===x.s))){
      const parts=sc.map(s=>({s,rows:g.rows.filter(x=>x.s===s.i)})).filter(p=>p.rows.length);const un=g.rows.filter(x=>!x.s||!sc.some(s=>s.i===x.s));if(un.length)parts.push({s:null,rows:un});
      return parts.map(p=>{const dn=p.rows.filter(x=>x.lv===e.date).length;const dw=rsDoneWk(e,photos,p.rows);const who=wkHas(dw)?secDoneWhoHTML(dw,p.s?{id:p.s.i,n:p.s.n,w:p.s.w}:null,e):p.s?secWhoHTML({id:p.s.i,n:p.s.n,w:p.s.w},e.wkLeave):'';
        return `<div class="rp-sub rs-h rs-sh">🛣️ ${esc(g.n||'')} › <b>${esc(p.s?p.s.n:'മറ്റ് സ്ഥലങ്ങൾ')}</b>${who?' · '+who:''} · അറ്റൻഡ് ${dn}/${p.rows.length}</div>`+tbl(p.rows)}).join('')}
    return (g.n?`<div class="rp-sub rs-h">🛣️ ${esc(g.n)} · ${g.rows.length}</div>`:'')+tbl(g.rows)}).join('');
  return `<div class="rs-pdf"><div class="rp-sub rs-title">🛣️ റൂട്ട് സംഗ്രഹം <i>Route summary</i> – ${esc(fmtDate(e.date))}</div><p class="rs-note">ഇന്ന് പോയത് (Visited today): <b>${done}</b> / ${all.length} · ആഴ്ച = തിങ്കൾ–ഞായർ (Mon–Sun) · മാസം = ഈ തീയതി വരെ (month to date)</p>${blocks}</div>`}

function rsEvenSizes(n,pages){n=+n||0;pages=Math.max(1,+pages||1);if(n<=0)return [];
  if(n<pages)pages=n;const base=Math.floor(n/pages),extra=n%pages,out=Array(pages).fill(base);
  for(let i=0;i<extra;i++)out[i]++;return out.filter(x=>x>0)}
function rsPrintMetrics(orient){const mm=96/25.4;return orient==='landscape'?{w:Math.round(277*mm),h:Math.round(184*mm)}:{w:Math.round(190*mm),h:Math.round(271*mm)}}
function hoistRsPdf(root){if(!root)return;const list=[...root.querySelectorAll('.rs-pdf')].filter(el=>!el.closest('.rs-print'));if(!list.length)return;
  let last=null;list.forEach(el=>{if(el.parentElement===root){last=el;return}
    let a=el,p=el.parentElement;while(p&&p!==root){a=p;p=p.parentElement}if(p!==root)return;(last||a).after(el);last=el})}
function balanceRouteSummary(root,pageH,widthPx){if(!root||!pageH)return;
  const boxes=[...root.querySelectorAll('.rs-pdf')].filter(b=>!b.dataset.rsBalanced&&!b.closest('.rs-print'));if(!boxes.length)return;
  const w=widthPx||Math.round(root.getBoundingClientRect().width)||794;
  const outerH=el=>{if(!el)return 0;const cs=getComputedStyle(el);return el.getBoundingClientRect().height+(parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0)};
  const collect=box=>{
    const title=box.querySelector(':scope > .rs-title');
    const note=box.querySelector(':scope > .rs-note');
    const groups=[];let curH=null;
    [...box.children].forEach(k=>{
      if(k.classList.contains('rs-title')||k.classList.contains('rs-note'))return;
      if(k.classList.contains('rs-h')){curH=k;return}
      if(k.tagName==='TABLE'&&k.classList.contains('rs-tbl')){
        const headRows=k.tHead?[...k.tHead.rows]:[...k.rows].filter(r=>[...r.cells].every(c=>c.tagName==='TH'));
        const bodyRows=k.tBodies&&k.tBodies[0]?[...k.tBodies[0].rows]:[...k.rows].filter(r=>!headRows.includes(r));
        groups.push({h:curH,table:k,head:headRows,body:bodyRows});curH=null}});
    return {title,note,groups,stream:groups.flatMap((g,gi)=>g.body.map((row,ix)=>({gi,row,ix})))};
  };
  const planFor=box=>{
    const host=document.createElement('div');host.className=((root.className||'')+' fsheet').trim();
    host.style.cssText=`position:absolute;left:-14000px;top:0;width:${w}px;background:#fff;box-sizing:border-box;`;
    const clone=box.cloneNode(true);host.appendChild(clone);document.body.appendChild(host);
    try{
      const c=collect(clone);if(!c.stream.length)return {sizes:[c.stream.length]};
      const titleH=c.title?outerH(c.title):0,noteH=c.note?outerH(c.note):0;
      const padCs=getComputedStyle(clone);const pad=(parseFloat(padCs.paddingTop)||0)+(parseFloat(padCs.paddingBottom)||0)+(parseFloat(padCs.marginTop)||0)+(parseFloat(padCs.marginBottom)||0);
      const rowHs=c.stream.map(x=>Math.max(1,outerH(x.row)));
      const slack=10,N=c.stream.length;
      /* every page repeats the group heading + table head of each group it shows, so cost is measured per page (sections add several small groups) */
      const gCost=c.groups.map(g=>(g.h?outerH(g.h)+16:0)+g.head.reduce((n,r)=>n+outerH(r),0)+Math.max(0,outerH(g.table)-g.head.reduce((n,r)=>n+outerH(r),0)-g.body.reduce((n,r)=>n+outerH(r),0)));
      const cost=(a,b,first)=>{let s=pad+titleH+(first?noteH:0)+slack;const seen=new Set();for(let i=a;i<b;i++){s+=rowHs[i];const gi=c.stream[i].gi;if(!seen.has(gi)){seen.add(gi);s+=gCost[gi]}}return s};
      const fits=sizes=>{let i=0;for(let p=0;p<sizes.length;p++){if(sizes[p]<1)return false;if(cost(i,i+sizes[p],p===0)>pageH+1&&sizes[p]>1)return false;i+=sizes[p]}return true};
      const needed=(()=>{let pages=1,a=0;for(let i=0;i<N;i++){if(i>a&&cost(a,i+1,pages===1)>pageH){pages++;a=i}}return pages})();
      let pages=Math.max(1,needed),sizes=rsEvenSizes(N,pages);
      while(!fits(sizes)&&pages<N){pages++;sizes=rsEvenSizes(N,pages)}
      /* a section heading must not be left alone with one row at the bottom of a page when a neighbouring row can move without breaking the even split */
      const evenOk=z=>Math.max(...z)-Math.min(...z)<=1;
      for(let p=0,start=0;p<sizes.length-1;p++){const end=start+sizes[p],last=c.stream[end-1],g=c.groups[last.gi];
        if(last.ix===0&&g.body.length>1&&sizes[p]>1){let z=sizes.slice();z[p]--;z[p+1]++;
          if(evenOk(z)&&fits(z))sizes=z;else if(c.stream[end]&&c.stream[end].gi===last.gi){z=sizes.slice();z[p]++;z[p+1]--;if(z[p+1]>0&&evenOk(z)&&fits(z))sizes=z}}
        start+=sizes[p]}
      return {sizes,rowHs};
    }finally{host.remove()}
  };
  boxes.forEach(box=>{
    const plan=planFor(box);
    const src=collect(box);
    if(!src.stream.length||!plan.sizes||plan.sizes.length<=1){box.dataset.rsBalanced='1';return}
    const mkTitle=cont=>{const t=src.title?src.title.cloneNode(true):document.createElement('div');if(!src.title)t.className='rp-sub rs-title';if(cont){t.classList.add('rs-cont');if(!/തുടരുന്നു|\(continued\)/i.test(t.textContent||''))t.insertAdjacentHTML('beforeend',' · തുടരുന്നു <i>(continued)</i>')}return t};
    const chunks=[];let idx=0;
    for(let pi=0;pi<plan.sizes.length;pi++){
      const part=src.stream.slice(idx,idx+plan.sizes[pi]);idx+=plan.sizes[pi];
      const wrap=box.cloneNode(false);wrap.classList.add('rs-chunk');wrap.dataset.rsBalanced='1';
      wrap.appendChild(mkTitle(pi>0));if(pi===0&&src.note)wrap.appendChild(src.note.cloneNode(true));
      let lastGi=-1,tb=null;
      for(const item of part){
        const g=src.groups[item.gi];
        if(item.gi!==lastGi){lastGi=item.gi;
          if(g.h){const hh=g.h.cloneNode(true);if(item.ix>0&&!/തുടരുന്നു/.test(hh.textContent||''))hh.insertAdjacentHTML('beforeend',' · തുടരുന്നു <i>(continued)</i>');wrap.appendChild(hh)}
          const tbl=g.table.cloneNode(false);
          if(g.head.length){const hd=document.createElement('thead');g.head.forEach(r=>hd.appendChild(r.cloneNode(true)));tbl.appendChild(hd)}
          tb=document.createElement('tbody');tbl.appendChild(tb);wrap.appendChild(tbl)}
        tb.appendChild(item.row)}
      chunks.push(wrap)}
    box.replaceWith(...chunks)});
}
function wrapRsPrint(root,cls){const nodes=[...root.querySelectorAll('.rs-pdf')].filter(n=>!n.closest('.rs-print'));if(!nodes.length)return null;
  const w=document.createElement('div');w.className='rs-print '+cls;nodes[0].before(w);nodes.forEach(n=>w.appendChild(n));return w}
function layoutPrintRouteSummary(root,orient){if(!root)return;
  root.querySelectorAll('.rs-print').forEach(w=>{while(w.firstChild)w.parentNode.insertBefore(w.firstChild,w);w.remove()});
  if(!root._rsStash)root._rsStash=[...root.querySelectorAll('.rs-pdf')].map(n=>n.cloneNode(true));
  else{const cur=[...root.querySelectorAll('.rs-pdf')];if(cur.length){const frag=document.createDocumentFragment();root._rsStash.forEach(n=>frag.appendChild(n.cloneNode(true)));cur[0].replaceWith(frag);cur.slice(1).forEach(n=>n.remove())}}
  const apply=o=>{hoistRsPdf(root);const m=rsPrintMetrics(o);balanceRouteSummary(root,m.h,m.w)};
  if(orient==='portrait'||orient==='landscape'){apply(orient);return}
  apply('portrait');const port=wrapRsPrint(root,'rs-print-port');
  if(root._rsStash&&root._rsStash.length){let last=port;root._rsStash.forEach(n=>{const c=n.cloneNode(true);(last||root).after(c);last=c})}
  apply('landscape');wrapRsPrint(root,'rs-print-land')}


function formSnapshot(){return{at:Date.now(),date:$('#fDate')&&$('#fDate').value,time:$('#fTime')&&$('#fTime').value,place:$('#fPlace')&&$('#fPlace').value,notes:$('#fNotes')&&$('#fNotes').value,circle:$('#fCircle')&&$('#fCircle').value,teamMode,
  photos:curPhotos.filter(p=>!p.removed).map(p=>({id:p.id,kind:p.kind,cat:phCatOf(p)||'',inline:p.inline||p.src,thumb:p.thumb||'',note:p.note||'',name:p.name||'',ts:p.ts,rp:p.rp||'',sw:p.sw||'',g:p.g||null,wk:wkClone(p.wk),...(p.wa?{wa:p.wa}:{}),...(owKey(p.ow)?{ow:p.ow,...(p.owo?{owo:p.owo}:{})}:{}),isNew:p.isNew!==false})),rsShow:!!($('#fRsShow')&&$('#fRsShow').checked),rgOn,rgSel,swItems:swSnapshotFromForm().swItems,wkLeave:lvNorm(wkLeave),wkObs:obsNorm(wkObs),rgMn:rgMissNorm(rgMissNotes),saM:saManual,saN:saNotes,saC:saCats,pcSel:{...pcSel},npS:{...npSel},ndS:{...ndSel},pmS:{...pmSel},pmP:{...pmPrn}}}
function photoDraftSig(live){return live.map(p=>p.id+':'+(p.inline||p.src||'').length+':'+(p.thumb||'').length+':'+(p.isNew?1:0)).join('|')}
function persistDraft(){clearTimeout(draftTimer);draftTimer=setTimeout(()=>{void persistDraftNow()},700)}
async function persistDraftNow(){if(typeof wkCommitPending==='function')wkCommitPending();const live=curPhotos.filter(p=>!p.removed);if(!live.length)return;const snap=formSnapshot();const sig=photoDraftSig(live);
  if(sig===draftPhotoSig){try{const prev=await draftGet();if(prev&&Array.isArray(prev.photos)&&prev.photos.length){const byId=Object.fromEntries(prev.photos.map(p=>[p.id,p]));
    snap.photos=snap.photos.map(p=>{const old=byId[p.id];if(old&&(old.inline||old.src))return {...p,inline:old.inline||old.src,thumb:p.thumb||old.thumb||''};return p})}}catch(e){}}
  else draftPhotoSig=sig;
  return draftPut(snap)}
async function restoreDraft(){try{const d=await draftGet();if(!d||!Array.isArray(d.photos)||!d.photos.length)return false;if(Date.now()-(d.at||0)>3*864e5){await draftClear();return false}if(curPhotos.some(p=>!p.removed))return false;
  if(d.pcSel&&typeof d.pcSel==='object')pcSel=pcNormMap(d.pcSel);npRestore(d);if(d.date)$('#fDate').value=d.date;if(d.time)$('#fTime').value=d.time;if(d.place&&$('#fPlace'))$('#fPlace').value=d.place;if(d.notes)$('#fNotes').value=d.notes;if(d.circle&&$('#fCircle'))$('#fCircle').value=d.circle;if($('#fRsShow'))$('#fRsShow').checked=!!d.rsShow;rgOn=d.rgOn!==false;rgSel=Array.isArray(d.rgSel)?d.rgSel:null;if(Array.isArray(d.swItems))swLoadFromEntry({swItems:d.swItems});wkLeave=lvNorm(d.wkLeave);wkObs=obsNorm(d.wkObs);rgMissNotes=rgMissNorm(d.rgMn);saManual=Array.isArray(d.saM)?d.saM.map(saItemSnap).filter(x=>x.t&&x.m):[];saNotes=d.saN&&typeof d.saN==='object'?d.saN:{};saCats=d.saC&&typeof d.saC==='object'?d.saC:{};if($('#fSaList'))$('#fSaList').dataset.v99='';if(saManual.length&&$('#fSaShow')){$('#fSaShow').checked=true;$('#fSaShow').dataset.ready='1'}renderFormSa();if(typeof lvRender==='function')lvRender();
  curPhotos=d.photos.map(p=>{const inline=p.inline||p.src;return {...p,inline,thumb:p.thumb||'',src:p.thumb||inline,isNew:p.isNew!==false,removed:false,blob:undefined}});setTeamMode(d.teamMode||inferTeamMode(curPhotos));draftPhotoSig=photoDraftSig(curPhotos.filter(p=>!p.removed));renderFormPhotos();toast('💾 സേവ് ആകാത്ത ഫോട്ടോകൾ തിരിച്ചുവെച്ചു (Restored unsaved photos)',5000);return true}catch(e){console.warn('restoreDraft',e);return false}}
function photoWriteData(p){const n=phNoteOf(p),nm=teamNameOf(p),w=wkNorm(p.wk);if(!p.url&&!p.inline)throw Object.assign(new Error('photo has no data'),{code:'failed-precondition'});
  return {kind:p.kind,ts:p.ts||Date.now(),by:me.uid,...(p.url?{url:p.url,path:p.path}:{data:p.inline}),...(n?{note:n}:{}),...(nm?{name:nm}:{}),...(w.length?{wk:w}:{}),...(phCatOf(p)?{cat:phCatOf(p)}:{}),...(p.sw?{sw:String(p.sw).slice(0,24)}:{}),...(p.g&&p.g.la!=null?{g:{la:+p.g.la,lo:+p.g.lo,...(p.g.ac?{ac:+p.g.ac}:{})}}:{})}}

/* v90: auto-tick the fixed-routes sub-option while the route grid is on, unless the user changed it by hand */
function syncFixedRoute(){const f=$('#fFixedRoute');if(!f)return;const w=$('#fFixedWrap');if(w)w.style.display=($('#fDaily')&&!$('#fDaily').checked)?'none':'';if(f.dataset.manual==='1')return;f.checked=!!rgOn&&!($('#fDaily')&&!$('#fDaily').checked)}
document.addEventListener('change',ev=>{const t=ev.target;if(!t)return;if(t.id==='fFixedRoute'){t.dataset.manual='1';return}if(t.id==='fRgShow'||t.id==='fDaily')syncFixedRoute()});
function resetForm(){pcSel={};npReset();if($('#fFixedRoute')){$('#fFixedRoute').checked=true;$('#fFixedRoute').dataset.manual=''}editing=null;curPhotos=[];saManual=[];saNotes={};saCats={};saAddOpen='';saAddDraft={};if($('#fSaList'))$('#fSaList').dataset.v99='';rgOn=true;rgSel=null;rgMissNotes={};swItems=[];wkLeave=[];wkObs=[];if(typeof lvRender==='function')lvRender();draftPhotoSig='';gps=null;if($('#fRsShow'))$('#fRsShow').checked=false;if($('#fSaShow')){$('#fSaShow').checked=false;$('#fSaShow').dataset.ready=''}$('#fDate').value=today();$('#fTime').value=nowTime();if($('#fCircle'))$('#fCircle').value=JDC.circle;XC_KEYS.forEach(k=>{const u=XC_UI[k];if($(u.on))$(u.on).checked=false;if($(u.other)){$(u.other).value='';$(u.other).style.display='none'}$$(u.work+' input').forEach(i=>{i.checked=false;const l=i.closest('.chip');if(l)l.classList.remove('on')})});['#fWstVehicle','#fWstSacks','#fOthCircle','#fOthPlace'].forEach(x=>{if($(x))$(x).value=''});renderXcAll();{const ap=activePlaces();$('#fPlace').value=ap.length===1?ap[0].id:''}
  $$('#fWork input').forEach(i=>{i.checked=false;i.closest('.chip').classList.remove('on')});$('#fWorkOther').value='';$('#fWorkOther').style.display='none';renderDailyChips();
  ['#fWorkers','#fWaste','#fNotes','#fMassOther','#fMassPlace','#fMassWard','#fMassArea','#fCrewOther','#fSpFrom','#fSpTo','#fSpCrewOther'].forEach(s=>{if($(s))$(s).value=''});$$('#fSpCrew input').forEach(i=>i.checked=false);$('#fWorkers').dataset.manual='';$$('#fCrew input').forEach(i=>i.checked=false);renderCrewChips();$('#fDaily').checked=true;$('#fMass').checked=false;$('#fSpecial').checked=false;if($('#fNight'))$('#fNight').checked=false;if($('#fNightOther')){$('#fNightOther').value='';$('#fNightOther').style.display='none'}if($('#fNightWork')){$$('#fNightWork input').forEach(i=>{i.checked=false;const l=i.closest('.chip');if(l)l.classList.remove('on')});renderNightChips();}$('#fType').value='';$$('#fMassWork input').forEach(i=>i.checked=false);renderMassChips();syncMassForm();$('#fWasteUnit').selectedIndex=0;setTeamMode('group');renderFormPhotos();renderGPS();clearNoForm();renderFormSa();refreshFormOrd();
  $('#formTitle').innerHTML='📝 പുതിയ ജോലി <span class="en">(New Work Entry)</span>';$('#cancelEdit').style.display='none';resetFormReview();renderCirclePickers()}
$('#cancelEdit').onclick=()=>{resetForm();show('v-dash')};
async function editEntry(e){resetForm();editing=e;pcSel=pcNormMap(e.phCap);npLoad(e);if(e.placeId&&!isActivePlace(places.find(p=>p.id===e.placeId)))renderPlaces();$('#fDate').value=e.date;resetFormReview();$('#fTime').value=e.time||'';if($('#fCircle'))$('#fCircle').value=circleName(e.circle);$('#fPlace').value=e.placeId||'';
  renderDailyChips();$$('#fWork input').forEach(i=>{i.checked=(e.works||[]).includes(i.value);i.closest('.chip').classList.toggle('on',i.checked)});$('#fWorkOther').value=e.workOther||'';$('#fWorkOther').style.display=(e.works||[]).includes('other')?'block':'none';
  $('#fWorkers').value=e.workers??'';$('#fWaste').value=e.waste??'';if(e.wasteUnit)$('#fWasteUnit').value=e.wasteUnit;$('#fNotes').value=e.notes||'';gps=e.gps||null;renderGPS();
  {const g=e.routeGrid;rgOn=g?!!g.show:true;rgSel=g&&g.show&&Array.isArray(g.routes)?g.routes.map(r=>r.id):null;rgMissNotes=rgMissNorm(e.routeGrid&&e.routeGrid.mn);if($('#fFixedRoute')){$('#fFixedRoute').checked=fixedRouteOf(e);$('#fFixedRoute').dataset.manual=''}swLoadFromEntry(e);wkLeave=lvNorm(e.wkLeave);wkObs=obsNorm(e.wkObs);if(typeof lvRender==='function')lvRender()}
  const ps=await getDocs(collection(db,'entries',e.id,'photos'));curPhotos=ps.docs.map(d=>{const x=d.data();return {id:d.id,...x,isNew:false,inline:x.data,src:x.url||x.data,note:x.note||'',note0:phNoteOf(x),name:x.name||'',name0:teamNameOf(x),ts:+x.ts||x.ts,ts0:+x.ts||0,rp:(e.phPlaces&&e.phPlaces[d.id])||'',sw:x.sw||'',wk:wkNorm(x.wk),wk0:wkNorm(x.wk),...(e.phOth&&owKey(e.phOth[d.id])?{ow:e.phOth[d.id],owo:String((e.phOthO&&e.phOthO[d.id])||'')}:{})}});setTeamMode(inferTeamMode(curPhotos,e));renderFormPhotos();
  void (async()=>{for(const p of curPhotos){if(p.thumb||!(p.src||p.inline))continue;try{const im=await loadImage(p.src||p.inline);const c=scaleCanvas(im,240);p.thumb=c.toDataURL('image/jpeg',0.6);c.width=c.height=0;p.src=p.thumb}catch(e){}}renderFormPhotos()})();
  renderCrewChips();$$('#fCrew input').forEach(i=>{i.checked=(e.crew||[]).includes(i.value);i.closest('.mwc').classList.toggle('on',i.checked)});$('#fCrewOther').value=e.crewOther||'';if($('#fSpFrom')){$('#fSpFrom').value=e.spFrom||'';$('#fSpTo').value=e.spTo||'';$('#fSpCrewOther').value=e.spCrewOther||'';renderSpCrewChips();$$('#fSpCrew input').forEach(i=>{i.checked=(e.spCrew||[]).includes(i.value);i.closest('.mwc').classList.toggle('on',i.checked)})}{const n=crewCount(),namesOnly=formCrewNames().length,stored=e.workers,manual=stored!=null&&stored!==namesOnly&&stored!==n;$('#fWorkers').dataset.manual=manual?'1':'';$('#fWorkers').value=manual?stored:(n||'');$('#fCrewN').textContent=n?`✓ ${n} പേര് (names)`:''}
  {const ks=kindsOf(e);XC_KEYS.forEach(k=>{const u=XC_UI[k];if($(u.on))$(u.on).checked=ks.includes(k)});renderXcAll();XC_KEYS.forEach(k=>{const u=XC_UI[k];$$(u.work+' input').forEach(i=>{i.checked=((e.xcWorks&&e.xcWorks[k])||[]).includes(i.value);const l=i.closest('.chip');if(l)l.classList.toggle('on',i.checked)});if($(u.other)){$(u.other).value=(e.xcOther&&e.xcOther[k])||'';$(u.other).style.display=xcHasOther(e,k)?'block':'none'}});if($('#fWstVehicle'))$('#fWstVehicle').value=e.wstVehicle||'';if($('#fWstSacks'))$('#fWstSacks').value=e.wstSacks==null?'':e.wstSacks;if($('#fOthCircle'))$('#fOthCircle').value=e.othCircle||'';if(typeof renderCirclePickers==='function')renderCirclePickers();if($('#fOthPlace'))$('#fOthPlace').value=e.othPlace||'';$('#fDaily').checked=ks.includes('daily');$('#fMass').checked=ks.includes('mass');$('#fSpecial').checked=ks.includes('special');if($('#fNight'))$('#fNight').checked=ks.includes('night');renderNightChips();if($('#fNightWork'))$$('#fNightWork input').forEach(i=>{i.checked=(e.nightWorks||[]).includes(i.value);const l=i.closest('.chip');if(l)l.classList.toggle('on',i.checked)});if($('#fNightOther')){$('#fNightOther').value=e.nightOther||'';$('#fNightOther').style.display=(e.nightWorks||[]).includes('other')||e.nightOther?'block':'none'}}$('#fMassPlace').value=massPlaceOf(e);$('#fMassWard').value=massWardOf(e);$('#fMassArea').value=massAreaOf(e);renderMassChips();$$('#fMassWork input').forEach(i=>{i.checked=(e.massWorks||[]).includes(i.value);i.closest('.mwc').classList.toggle('on',i.checked)});$('#fMassOther').value=e.massOther||'';syncMassForm();
  if(e.mass&&!e.placeId){$('#fPlace').value='__oneoff';syncMassForm()}
  $('#formTitle').innerHTML='✏️ തിരുത്തുന്നു <span class="en">(Editing entry)</span>';$('#cancelEdit').style.display='inline-flex';if($('#fSaShow')){$('#fSaShow').dataset.ready='';}fillNoForm(e);saLoadFromEntry(e);if($('#fSaList'))$('#fSaList').dataset.v99='';renderFormSa();if($('#fRsShow'))$('#fRsShow').checked=!!(e.routeSum&&e.routeSum.show);show('v-new')}
const xcExtraForm=k=>k==='wst'?!!($('#fWstVehicle').value.trim()||$('#fWstSacks').value!==''):k==='oth'?!!($('#fOthCircle').value.trim()||$('#fOthPlace').value.trim()):false;
let saveBusy=false;$('#saveBtn').onclick=async()=>{if(saveBusy)return;if(typeof wkCommitPending==='function')wkCommitPending();wkFillSiblings();const mass=massOn(),mKind=mass?['mass','special'].filter(k=>$(k==='mass'?'#fMass':'#fSpecial').checked):[],mPlace=mass?$('#fMassPlace').value.trim().slice(0,160):'',mWard=mass?$('#fMassWard').value.trim().slice(0,80):'',mArea=mass?$('#fMassArea').value.trim().slice(0,80):'',oneOff=mass&&$('#fPlace').value==='__oneoff',daily=dailyOn(),night=nightOn();const works=daily?$$('#fWork input:checked').map(i=>i.value):[];
  const nWorks=night?$$('#fNightWork input:checked').map(i=>i.value):[],nOther=night?($('#fNightOther')?$('#fNightOther').value.trim():''):'';
  const xcSel=XC_KEYS.filter(xcOn),xcW={},xcO={},xcL={};xcSel.forEach(k=>{const u=XC_UI[k];xcW[k]=$$(u.work+' input:checked').map(i=>i.value);xcL[k]=xcW[k].filter(w=>w!=='other').map(id=>xcById(k,id)?.ml||(editing&&editing.xcLabels&&editing.xcLabels[k]||[])[((editing&&editing.xcWorks&&editing.xcWorks[k])||[]).filter(w=>w!=='other').indexOf(id)]||id);xcO[k]=xcW[k].includes('other')||$(u.other).value.trim()?$(u.other).value.trim():''});
  if(!daily&&!mass&&!night&&!xcSel.length)return toast('⚠️ ജോലി വിഭാഗം ടിക്ക് ചെയ്യുക (Tick a work category)');
  for(const k of xcSel){const x=xcExtraForm(k);if(!xcW[k].length&&!xcO[k]&&!x)return toast('⚠️ '+KIND[k][1].slice(0,60)+' – ചെയ്ത ജോലികൾ ടിക്ക് ചെയ്യുക (Tick the works done)')}
  const pl=oneOff?{id:'',name:mPlace,area:mArea,ward:mWard,type:'other',typeOther:''}:places.find(p=>p.id===$('#fPlace').value);
  if(oneOff&&!pl.name){$('#fMassPlace').focus();return toast('⚠️ ചെയ്ത സ്ഥലം എഴുതുക (Type the place where the work was done)')}
  if(!pl)return toast('⚠️ സ്ഥലം തിരഞ്ഞെടുക്കുക (Select a place)');
  const cIds=$$('#fCrew input:checked').map(i=>i.value);const spOn=!!($('#fSpecial')&&$('#fSpecial').checked),spIds=spOn?$$('#fSpCrew input:checked').map(i=>i.value):[];const mIds=mass?$$('#fMassWork input:checked').map(i=>i.value):[],mOther=mass?$('#fMassOther').value.trim():'';
  if(mass&&!mIds.length&&!mOther)return toast('⚠️ ശുചീകരണ പ്രവർത്തനങ്ങൾ (മാസ് / സ്പെഷ്യൽ വർക്ക്) – ചെയ്ത ജോലികൾ ടിക്ക് ചെയ്യുക (Tick the mass / special works done)');
  if(night&&!nWorks.length&&!nOther)return toast('⚠️ ശുചീകരണ പ്രവർത്തനങ്ങൾ (നൈറ്റ് ഡ്യൂട്ടി) – ചെയ്ത ജോലികൾ ടിക്ക് ചെയ്യുക (Tick the night-duty works done)');
  if(daily&&!works.length&&!$('#fNotes').value.trim())return toast('⚠️ ചെയ്ത ജോലി തിരഞ്ഞെടുക്കുക (Select work done)');
  const entryDate=$('#fDate').value||today();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(entryDate))return toast('⚠️ തീയതി തെറ്റാണ് (Invalid date)');
  if(entryDate>dateHorizon())return toast(`⚠️ തീയതി ${DATE_AHEAD_MAX} ദിവസത്തിനുള്ളിൽ ആയിരിക്കണം (Date can be up to ${DATE_AHEAD_MAX} days ahead)`);
  const btn=$('#saveBtn');saveBusy=true;btn.disabled=true;
  try{const ref=editing?doc(db,'entries',editing.id):doc(collection(db,'entries'));
    for(const p of curPhotos){if((teamMode==='group'&&p.kind==='team_single')||(teamMode==='single'&&isTeamGroupKind(p.kind)))p.removed=true}
    const live=curPhotos.filter(p=>!p.removed),workLive=workPhotosOf(live);
    if(navigator.onLine)await Promise.race([omEnsure([entryDate],true),new Promise(r=>setTimeout(r,2500))]);/* v97: saved ordinal / visit snapshot from the whole month */
    const missing=live.filter(p=>p.isNew&&!p.url&&!p.inline);
    if(missing.length){persistDraft();toast('⚠️ ചില ഫോട്ടോകൾ തയ്യാറല്ല. വീണ്ടും എടുത്ത് ശ്രമിക്കുക. (Some photos are not ready – kept on the form)',6000);return}
    const useStorage=storage&&navigator.onLine;const newPh=live.filter(p=>p.isNew);
    if(useStorage){toast('⏫ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുന്നു...');for(const p of newPh){try{const sr=S.ref(storage,`photos/${ref.id}/${p.id}.jpg`);await S.uploadBytes(sr,p.blob,{contentType:'image/jpeg'});p.url=await S.getDownloadURL(sr);p.path=sr.fullPath}catch(e){console.warn('storage upload failed, inline fallback',e)}}}
    const thumbP=workLive.find(p=>p.kind==='after')||workLive.find(p=>p.kind==='present')||workLive[0];let thumb=editing?.thumb||'';if(thumbP&&thumbP.thumb)thumb=thumbP.thumb;else if(!workLive.length)thumb='';
    else if(thumbP&&thumbP.id!==editing?.thumbId){try{thumb=(await toCanvasBlob(await loadImage(thumbP.src),240,0.6)).c.toDataURL('image/jpeg',0.6)}catch(e){}}
    const data={date:$('#fDate').value||today(),time:$('#fTime').value,placeId:pl.id,placeName:pl.name,area:pl.area||'',ward:pl.ward||'',circle:circleName($('#fCircle')&&$('#fCircle').value),works,workLabels:works.filter(w=>w!=='other').map(id=>dailyById(id)?.ml||id),workOther:daily?$('#fWorkOther').value.trim():'',fixedRoute:!!($('#fFixedRoute')&&$('#fFixedRoute').checked),cats:[...(daily?['daily']:[]),...(night?['night']:[]),...mKind,...xcSel],xcWorks:xcW,xcLabels:xcL,xcOther:xcO,wstVehicle:xcOn('wst')?$('#fWstVehicle').value.trim().slice(0,30):'',wstSacks:xcOn('wst')&&$('#fWstSacks').value!==''?+$('#fWstSacks').value:null,othCircle:xcOn('oth')?circleName($('#fOthCircle').value)===JDC.circle&&!$('#fOthCircle').value.trim()?'':$('#fOthCircle').value.trim().slice(0,80):'',othPlace:xcOn('oth')?$('#fOthPlace').value.trim().slice(0,160):'',...(spOn?{spFrom:$('#fSpFrom').value||'',spTo:$('#fSpTo').value||'',spCrew:spIds,spCrewNames:spIds.map(id=>crewById(id)?.name||id),spCrewOther:$('#fSpCrewOther').value.trim().slice(0,500)}:{}),mass,massWorks:mIds,massLabels:mIds.map(id=>massById(id)?.ml||id),massOther:mOther,oneOff,massKind:mKind,massPlace:mPlace,massWard:mWard,massArea:mArea,nightWorks:nWorks,nightLabels:nWorks.filter(w=>w!=='other').map(id=>nightById(id)?.ml||id),nightOther:nWorks.includes('other')||nOther?nOther:'',crew:cIds,crewNames:cIds.map((id,i)=>crewById(id)?.name||(editing?.crewNames||[])[(editing?.crew||[]).indexOf(id)]||id),crewOther:$('#fCrewOther').value.trim().slice(0,500),
      workers:$('#fWorkers').value===''?null:+$('#fWorkers').value,waste:$('#fWaste').value===''?null:+$('#fWaste').value,wasteUnit:$('#fWasteUnit').value,notes:$('#fNotes').value.trim(),gps:gps||null,
      photoCount:workLive.length,hasBefore:workLive.some(p=>p.kind==='before'),hasAfter:workLive.some(p=>p.kind==='after'),hasPresent:workLive.some(p=>p.kind==='present'),hasRoute:workLive.some(p=>isRoutePhoto(p)&&!p.sw),hasSwPhoto:workLive.some(p=>!!p.sw),teamMode,teamPhotoCount:teamPhotosOf(live).length,thumb,thumbId:thumbP?.id||'',updatedAt:serverTimestamp(),date:entryDate,squadAlerts:saSnapshotFromForm(),...noSnapshotFromForm(),...rpSnapshotFromForm(entryDate) ,...rgSnapshotFromForm(),...swSnapshotFromForm(),...lvSnapshotFromForm(),...owSnapshotFromForm(),...pcSnapshotFromForm(),...npSnapshotFromForm()};Object.assign(data,ordSnapshotFromForm(entryDate,data.cats||[]));
    if(editing&&hasStoredType(editing)){data.placeType=editing.placeType||'';data.placeTypeOther=editing.placeTypeOther||''}
    ensureCircleInList(data.circle);if(data.othCircle)ensureCircleInList(data.othCircle);
    persistDraft();
    const wasEdit=!!editing;
    toast('⏳ സേവ് ചെയ്യുന്നു… (Saving)');
    /* Entry first (small write). Then photos in small batches so a large inline payload is not one 20s "network" failure. */
    if(editing)await updateDoc(ref,data);
    else{await setDoc(ref,{...data,workerUid:me.uid,workerName:meDoc.name||me.displayName||'',remarkCount:0,score:null,lastRating:'',createdAt:serverTimestamp()});
      editing={id:ref.id,...data,workerUid:me.uid,workerName:meDoc.name||me.displayName||''}}
    noRemember(data.nightOfficers||[]);rvPut(ref.id,rvRec({...data,createdAt:editing&&editing.createdAt,_c:formSelfC()||Date.now()}));rvSaveIdx();{let ch=false;(data.rpv||[]).forEach(pid=>{const pl=rtById(pid);if(pl&&(!pl.lv||pl.lv<data.date)){pl.lv=data.date;ch=true}});if(ch)void rtPush()}
    const toDel=curPhotos.filter(p=>p.removed&&!p.isNew),toPatch=[],toAdd=curPhotos.filter(p=>!p.removed&&p.isNew);
    for(const p of curPhotos){if(p.removed||p.isNew)continue;const patch={},n=phNoteOf(p),was=p.note0||'',nm=teamNameOf(p),wasN=p.name0||'',ts=+p.ts||0,wasT=+p.ts0||0,w=wkNorm(p.wk),wasW=wkNorm(p.wk0);if(n!==was)patch.note=n;if(nm!==wasN)patch.name=nm;if(ts&&ts!==wasT)patch.ts=ts;if(wkSig(w)!==wkSig(wasW))patch.wk=w;if(Object.keys(patch).length)toPatch.push({p,patch})}
    const metaOps=toDel.length+toPatch.length;
    if(metaOps){const b=writeBatch(db);toDel.forEach(p=>b.delete(doc(db,'entries',ref.id,'photos',p.id)));toPatch.forEach(x=>b.update(doc(db,'entries',ref.id,'photos',x.p.id),x.patch));await b.commit()}
    for(let i=0;i<toAdd.length;i+=PHOTO_CHUNK){const chunk=toAdd.slice(i,i+PHOTO_CHUNK);
      if(window.__testFailPhotoAfter!=null&&i>=window.__testFailPhotoAfter){window.__testFailPhotoAfter=null;throw Object.assign(new Error('test mid-save stop'),{code:'unavailable'})}
      toast(`⏳ ഫോട്ടോ ${Math.min(i+PHOTO_CHUNK,toAdd.length)} / ${toAdd.length} അപ്‌ലോഡ് ചെയ്യുന്നു (Uploading photos)`,4000);
      const b=writeBatch(db);for(const p of chunk)b.set(doc(db,'entries',ref.id,'photos',p.id),photoWriteData(p));await b.commit();
      for(const p of chunk)p.isNew=false;persistDraft()}
    const rvV=(fRv.touched&&fRv.loaded&&can.sup()&&$('#fRvBody .rvRows'))?collectRv($('#fRvBody')):null,rvD=data.date;
    if(rvV&&!rvV.empty){if(rvD!==fRv.d)toast('⚠️ തീയതി മാറി – വിലയിരുത്തൽ സേവ് ചെയ്തില്ല (date changed – evaluation not saved)');else saveRv(rvD,rvV).then(()=>{toast('✅ വിലയിരുത്തലും സേവ് ചെയ്തു (Evaluation saved too)');resetPdfBtn()}).catch(e=>toast('⚠️ വിലയിരുത്തൽ: '+(e.code||e.message),5000))}
    includeDateInRange(entryDate);
    upsertReportDoc(null,null,{id:ref.id,...data});
    if(typeof wclUpsert==='function')wclUpsert({id:ref.id,...data});
    if(!wasEdit&&typeof wcoSyncNewEntry==='function')wcoSyncNewEntry({id:ref.id,...data});
    curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&wkHas(p.wk)).forEach(p=>{wkRemember(p.wk);p.wk0=wkClone(p.wk)});await draftClear();
    toast(wasEdit?'✅ മാറ്റങ്ങൾ സേവ് ചെയ്തു (Updated)':'✅ സേവ് ചെയ്തു (Saved)',4000);
    resetForm();openDetail(ref.id)}
  catch(e){console.error(e);persistDraft();toast(saveErrorMsg(e),8000)}finally{btn.disabled=false;saveBusy=false}};

/* ---------- detail ---------- */
let detPhotos=[],detRemarks=[],detFieldRemarks=[];
function openDetail(id){detailId=id;detailUnsubs.forEach(u=>u());detPhotos=[];detRemarks=[];detFieldRemarks=[];
  detailUnsubs=[onSnapshot(collection(db,'entries',id,'photos'),s=>{detPhotos=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.ts-b.ts);renderDetail()},e=>console.error(e)),
    onSnapshot(collection(db,'entries',id,'remarks'),s=>{detRemarks=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).sort((a,b)=>(a.createdAt?.seconds||0)-(b.createdAt?.seconds||0));renderDetail()},e=>console.error(e))];
  getDoc(doc(db,'entries',id)).then(async s=>{if(s.exists()&&!entries.find(e=>e.id===id))entries.push({id,...s.data({serverTimestamps:'estimate'})});const e=entries.find(x=>x.id===id);if(e)await omEnsure([e.date]);if(e&&can.remark())detFieldRemarks=await loadFieldRemarks({entryId:id,date:e.date,placeId:e.placeId});renderDetail()});
  $('#remarkForm').style.display=can.remark()?'block':'none';resetRemark();show('v-detail');setTimeout(()=>sig.size(),50)}
function entryHTML(e,photos,remarks,withPhotos=true,pairPhotos=false){const rows=[['👷 തൊഴിലാളി (Worker)',workerLabel(ofWN(e))||ofWN(e)],['🕐 സമയം (Time)',e.time],['🏛️ അധികാര പരിധി (Jurisdiction)',jdLineE(e)],['📍 സ്ഥലം (Place)',placeDetailE(e)],['🏷️ തരം (Type)',''],['🗂️ വിഭാഗം (Category)',catMarks(e)],['🧹 ദൈനംദിന ജോലി (Daily work)',regWorksText(e)],['🌙 ശുചീകരണ പ്രവർത്തനങ്ങൾ (നൈറ്റ് ഡ്യൂട്ടി)',nightWorksText(e)],['👥 തൊഴിലാളികൾ (Workers)',workersOf(e)],['📝 തൊഴിലാളികളുടെ പേരുകൾ (Names)',crewOf(e).map(n=>workerLabel(ofDN(n,e))).join(', ')],['🗑️ മാലിന്യം (Waste)',e.waste!=null?e.waste+' '+(e.wasteUnit||''):''],['📋 നില (Status)',photoStatus(e,photos)],['📝 കുറിപ്പ് (Notes)',e.notes]].filter(x=>x[1]!==''&&x[1]!=null);
  const gpsRow=e.gps?`<tr><td>🛰️ GPS</td><td><a href="https://maps.google.com/?q=${e.gps.lat},${e.gps.lng}" target="_blank" rel="noopener">${e.gps.lat.toFixed(5)}, ${e.gps.lng.toFixed(5)}</a></td></tr>`:'';
  const grid=k=>{const a=photos.filter(p=>p.kind===k&&!p.sw);const anyG=a.some(p=>grpPhoto(p,e)),pk=anyG?'':wkPackHTML(a,e);return a.length?`<div class="rp-sub">${phCap(k)}</div>${pk}<div class="rp-ph">${a.map(p=>`<figure><img data-ph="${esc(p.id||'')}" alt="" decoding="async" data-cap="${phCap(k)}">${rpCapHTML(p,e)}${npCapHTML(p,e)}${pk?'':wkCapHTML(p,false,e)}${phNoteHTML(p)}</figure>`).join('')}</div>`:''};
  return `<div class="rp-e card"><div class="rp-sub" style="font-size:16px">📅 ${fmtDate(e.date)} · ${esc(massTitleOf(e))} ${kindBadge(e)} ${e.score!=null?`<span class="badge" style="background:${scoreColor(e.score)};color:#fff">സ്കോർ ${e.score}</span>`:''}</div><table>${rows.map(x=>`<tr><td>${x[0]}</td><td>${x[0].startsWith('📝 കുറിപ്പ്')?unoteT(x[1]):x[0]==='👷 തൊഴിലാളി (Worker)'?wphWho(ofWN(e),esc(x[1]),e):esc(x[1])}</td></tr>`).join('')}${gpsRow}</table>${e.mass?massBlockHTML(e):''}
    ${nightOfficersHTML(e)}${lvPDFHTML(e)}${withPhotos?(pairPhotos?photoFramesHTML(e,photos):teamBlockHTML(e,photos)+(photos.some(p=>!isTeamKind(p.kind)&&grpPhoto(p,e))?`<div class="rp-sub">${grpCapHTML(e)}</div>`:'')+PH_ORDER.map(grid).join('')+swViewHTML(e,photos)):''}${pairPhotos?'':rgStatusHTML(e,photos)+swStatusHTML(e,photos)}${routeSummaryHTML(e,photos)}${pmHTML(e)}${squadAlertsHTML(e)}${remarks?remarksHTML(remarks):''}</div>`}
async function loadFieldRemarks(opts={}){if(!can.remark())return [];
  try{const col=collection(db,'officerField');const jobs=[];
    if(opts.entryId)jobs.push(getDocs(query(col,where('entryId','==',opts.entryId))));
    if(opts.date)jobs.push(getDocs(query(col,where('date','==',opts.date))));
    if(opts.month&&!opts.date)jobs.push(getDocs(query(col,where('month','==',opts.month))));
    if(!jobs.length)return [];
    const map=new Map();(await Promise.all(jobs)).forEach(s=>s.docs.forEach(d=>map.set(d.id,{id:d.id,...d.data({serverTimestamps:'estimate'})})));
    let list=[...map.values()].filter(r=>r.status!=='hidden');
    if(opts.entryId)list=list.filter(r=>r.entryId===opts.entryId||(!r.entryId&&(!r.placeId||r.placeId===opts.placeId)));
    return list.sort((a,b)=>(a.createdAt?.seconds||0)-(b.createdAt?.seconds||0))}catch(e){console.warn('officerField',e.code||e);return []}}
function fieldStars(n){n=Math.max(0,Math.min(5,+n||0));return '★'.repeat(n)+'☆'.repeat(5-n)}
function fieldRemarksHTML(list){if(!list||!list.length)return '';
  return `<div class="rp-sub">ഫീൽഡ് പരിശോധന അഭിപ്രായം <i>Field inspection remarks</i></div>`+list.map(r=>{
    const when=r.createdAt?.seconds?new Date(r.createdAt.seconds*1000).toLocaleString('en-IN'):'';
    const badge=r.verified?`<span class="of-badge ok">സ്ഥിരീകരിച്ചത് / Verified</span>`:`<span class="of-badge no">ലോഗിൻ ചെയ്യാതെ / Not verified</span>`;
    const vis=r.visited?'<div class="hint">സ്ഥലത്ത് നേരിട്ട് പരിശോധിച്ചു <i>Visited the site in person</i></div>':'';
    const sug=r.suggestions?`<div class="rm-tx"><b>നിർദേശം</b> <i>Suggestion</i>: ${esc(r.suggestions)}</div>`:'';
    const pl=r.placeName?`<span class="hint"> · ${esc(r.placeName)}</span>`:'';
    return `<div class="remark neat ofield"><div class="rm-hd"><b>${esc(r.name||'')}</b>${r.desig?', '+esc(r.desig):''}${pl}<span class="rm-rate">${fieldStars(r.rating)} <b>${esc(String(r.rating||''))}/5</b></span></div>${badge}<div class="rm-tx">${esc(r.remarks||'')}</div>${sug}${vis}<div class="hint">${when}</div></div>`}).join('')}
function remarksHTML(rs){if(!rs.length)return '';return `<div class="rm-block"><div class="rp-sub">ഉദ്യോഗസ്ഥരുടെ അഭിപ്രായം <i>Officer remarks</i></div>`+rs.map(r=>{const t=RATE[r.rating];return `<div class="remark neat"><div class="rm-hd"><b>${esc(r.officerName)}</b>${r.desig?', '+esc(r.desig):''}${t?`<span class="rm-rate">${rateStars(r.rating)} <b>${esc(t[0].replace(/^[^\s]+\s/,''))}</b> <i>(${t[1]})</i></span>`:''}</div><div class="rm-tx">${esc(r.text)}</div>${r.signature?`<img src="${r.signature}" alt="signature">`:''}<div class="hint">${r.createdAt?new Date(r.createdAt.seconds*1000).toLocaleString('en-IN'):''}</div></div>`}).join('')+'</div>'}
function renderDetail(){const e=entries.find(x=>x.id===detailId);if(!e){$('#detOut').innerHTML=skelHTML(1);return}
  $('#jdLines').innerHTML=jdHTMLE(e);
  $('#detOut').innerHTML=entryHTML(e,detPhotos,null);bindDetailPhotos($('#detOut'),detPhotos,2);{const b=$('#detPdf');if(!b.classList.contains('ready')||b.dataset.id!==e.id){b.classList.remove('ready');b.dataset.id=e.id;b.innerHTML=EPDF_LABEL;b.onclick=()=>entryPdfAction(e.id,'share',b)}$('#detSave').onclick=()=>entryPdfAction(e.id,'save',$('#detSave'));if($('#detImg')&&!$('#detImg').classList.contains('ready'))$('#detImg').onclick=()=>entryPdfAction(e.id,'img',$('#detImg'));$('#detPrint').onclick=()=>entryPdfAction(e.id,'print',$('#detPrint'))}
  $('#detRemarks').innerHTML=`<h2>${hic('badge','earth')}അഭിപ്രായങ്ങൾ <span class="en">(Remarks – live)</span></h2>`+(detRemarks.length?remarksHTML(detRemarks).replace(/^<div class="rp-sub">.*?<\/div>/,''):(detFieldRemarks.length?'':'<p class="hint">ഇതുവരെ അഭിപ്രായം ഇല്ല (No remarks yet)</p>'))+(can.remark()?fieldRemarksHTML(detFieldRemarks):'');
  const own=e.workerUid===me.uid;$('#detEdit').style.display=(own&&can.work())||can.sup()?'flex':'none';$('#detDelWrap').style.display=canDelEntry(e)?'block':'none'}
$('#detEdit').onclick=()=>{const e=entries.find(x=>x.id===detailId);if(e)editEntry(e)};
const canDelEntry=e=>!!e&&((e.workerUid===me.uid&&can.work())||can.sup());
/* permanent delete of one entry with its photos and remarks (confirmation first) */
async function deleteEntry(id){const e=entries.find(x=>x.id===id);if(!e||!canDelEntry(e))return false;
  const keepV=e.workerUid===me.uid&&can.work()&&!!rvRec(e)&&rvRec(e).p.length>0;
  let ps,rs;try{[ps,rs]=await Promise.all([getDocs(collection(db,'entries',id,'photos')),getDocs(collection(db,'entries',id,'remarks'))])}catch(err){toast('⚠️ '+(err.code||err.message));return false}
  if(!await ask(`🗑️ ഈ ജോലി സ്ഥിരമായി നീക്കം ചെയ്യണോ? (Permanently delete this entry?)\n📍 ${e.placeName||''} – ${fmtDate(e.date)}${e.time?' · '+e.time:''}\n👷 ${ofWN(e)||''}\n📷 ഫോട്ടോ (Photos): ${ps.size} · 👮 അഭിപ്രായം (Remarks): ${rs.size}\nഫോട്ടോകളും ഒരുമിച്ച് നീക്കും. ഇത് തിരിച്ചെടുക്കാൻ കഴിയില്ല. (Photos are deleted too. This cannot be undone.)\n📊 ആഴ്ച / മാസ വർക്ക് കണക്കുകളും തീയതികളും നിലനിൽക്കും. (Weekly & monthly work counts and dates stay preserved.)${keepV?'\n📍 സ്ഥലങ്ങളുടെ "ഈ ആഴ്ച / ഈ മാസം എത്ര തവണ" എണ്ണം നിലനിൽക്കും. (The visit count of these places stays.)':''}`,{danger:true,yes:'നീക്കുക (Delete)'}))return false;
  if(!await wclEnsureDurable(e)){toast('⚠️ ജോലിയുടെ കണക്ക് സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല. അതിനാൽ ഈ ജോലിയും ഫോട്ടോകളും നീക്കം ചെയ്തിട്ടില്ല. ബാക്കപ്പ് എടുക്കുക (Work count not saved; entry and photos were not deleted)',9000);return false}
  try{
    if(storage)ps.docs.map(d=>d.data()).filter(p=>p.path).forEach(p=>S.deleteObject(S.ref(storage,p.path)).catch(()=>{}));
    /* Firestore does not cascade subcollections. Delete photo + remark docs first (rules use get(entry)), in batches of DEL_CHUNK, then the entry. */
    const refs=[...ps.docs.map(d=>d.ref),...rs.docs.map(d=>d.ref)];
    for(let i=0;i<refs.length;i+=DEL_CHUNK){toast(`⏳ ഫോട്ടോകൾ നീക്കുന്നു… ${Math.min(i+DEL_CHUNK,refs.length)}/${refs.length} (Deleting photos)`,4000);
      const b=writeBatch(db);refs.slice(i,i+DEL_CHUNK).forEach(r=>b.delete(r));await b.commit()}
    if(typeof wclMarkDeleted==='function')wclMarkDeleted(e);
    await deleteDoc(doc(db,'entries',id));
    if(keepV){try{if(rtLoaded!==me.uid)await routeLoad();rvKeepVisits(e)}catch(er){console.warn('keepVisits',er)}}
    if(detailId===id){detailUnsubs.forEach(u=>u());detailUnsubs=[]}
    toast('🗑️ നീക്കം ചെയ്തു – ഫോട്ടോകളും മാറ്റി (Deleted, including photos)',5000);return true
  }catch(err){toast('⚠️ '+(err.code||err.message),8000);return false}}
$('#detDel').onclick=async()=>{const b=$('#detDel');b.disabled=true;try{if(await deleteEntry(detailId))show('v-dash')}finally{b.disabled=false}};

/* ---------- signature pad ---------- */
function SigPad(canvas,ph){const ctx=canvas.getContext('2d');let drawing=false,last=null,dirty=false;
  const size=()=>{const r=canvas.getBoundingClientRect();if(!r.width)return;const d=devicePixelRatio||1;const W=Math.round(r.width*d),H=Math.round(r.height*d);if(canvas.width===W&&canvas.height===H)return;canvas.width=W;canvas.height=H;ctx.setTransform(d,0,0,d,0,0);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=2.6;ctx.strokeStyle='#0b2f4a';ctx.fillStyle='#0b2f4a'};
  const pos=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();size();drawing=true;last=pos(e);canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.arc(last.x,last.y,1.2,0,7);ctx.fill();dirty=true;ph.style.display='none'});
  canvas.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const p=pos(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p});
  ['pointerup','pointercancel'].forEach(v=>canvas.addEventListener(v,()=>drawing=false));
  return{size,clear(){ctx.clearRect(0,0,canvas.width,canvas.height);dirty=false;if(ph)ph.style.display='flex'},get dirty(){return dirty},
    data(){const c=document.createElement('canvas');const s=Math.min(1,500/canvas.width||1);c.width=Math.max(1,canvas.width*s);c.height=Math.max(1,canvas.height*s);c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);return c.toDataURL('image/png')},
    load(src){return new Promise((res,rej)=>{if(!src){this.clear();return res()};const i=new Image();i.onload=()=>{size();const r=canvas.getBoundingClientRect();const wr=Math.max(8,r.width-8),hr=Math.max(8,r.height-8);
      const sc=Math.min(wr/(i.naturalWidth||i.width||1),hr/(i.naturalHeight||i.height||1),1);const dw=(i.naturalWidth||i.width)*sc,dh=(i.naturalHeight||i.height)*sc;
      ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(i,(r.width-dw)/2,(r.height-dh)/2,dw,dh);if(ph)ph.style.display='none';dirty=false;res()};i.onerror=()=>rej(new Error('bad signature'));i.src=src})}}}
const sig=SigPad($('#rmSig'),$('#rmSigPh'));$('#rmSigClr').onclick=()=>sig.clear();addEventListener('resize',()=>{if(!sig.dirty)sig.size()});
/* Settings: draw or upload a compact signature stored on the user doc */
let sSigHold=null,sSigPad=null,sSigLoading=false,sSigTouched=false;
function loadProfileSig(){if(!sSigPad||sSigLoading||sSigTouched||sSigPad.dirty)return;const src=profileSig(meDoc);
  if((sSigHold||'')===src)return;
  sSigHold=src||'';sSigLoading=true;Promise.resolve(src?sSigPad.load(src):sSigPad.clear()).finally(()=>{sSigLoading=false})}
if($('#sSig')){
  sSigPad=SigPad($('#sSig'),$('#sSigPh'));
  addEventListener('resize',()=>{if(!sSigPad.dirty){sSigPad.size();if(sSigHold)sSigPad.load(sSigHold)}});
  $('#sSigClr').onclick=()=>{sSigPad.clear();sSigHold='';sSigTouched=true};
  $('#sSigUp').onclick=()=>$('#sSigFile').click();
  $('#sSigFile').addEventListener('change',async ev=>{const f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f)return;
    const blobUrl=URL.createObjectURL(f);
    try{const url=await compactSig(blobUrl);sSigHold=url;sSigTouched=true;await sSigPad.load(url);toast('✅ ഒപ്പ് ചേർത്തു (Signature added)')}
    catch(e){toast('⚠️ ഒപ്പ് ചേർക്കാൻ കഴിഞ്ഞില്ല (Could not add signature)')}
    finally{URL.revokeObjectURL(blobUrl)}});
  if($('#sOfName'))$('#sOfName').addEventListener('change',()=>ofnSave(false));
  $('#sSave').onclick=async()=>{ofnSave(true);
    const payload={name:$('#sName').value.trim()||me.displayName,phone:$('#sPhone').value.trim(),desig:$('#sDesig').value.trim().slice(0,80)};
    try{if(sSigPad&&sSigPad.dirty){sSigHold=await compactSig(sSigPad.data());sSigTouched=true}
      if(sSigHold!=null&&sSigHold!==profileSig(meDoc))payload.sigImage=sSigHold||'';
      await updateDoc(doc(db,'users',me.uid),payload);
      if(meDoc&&payload.sigImage!=null)meDoc.sigImage=payload.sigImage;
      sSigTouched=false;toast('✅ സേവ് ചെയ്തു (Saved)')}
    catch(e){toast('⚠️ '+(e.code||e.message||'save failed'))}}
}

$('#rmRating').addEventListener('change',()=>$$('#rmRating label').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked)));
function resetRemark(){$('#rmText').value='';$$('#rmRating input').forEach(i=>i.checked=false);$$('#rmRating label').forEach(l=>l.classList.remove('on'));sig.clear();$('#rmDesig').value=localStorage.getItem('desig')||meDoc?.desig||''}
$('#rmSave').onclick=async()=>{const e=entries.find(x=>x.id===detailId);if(!e)return;const rating=($('#rmRating input:checked')||{}).value;const text=$('#rmText').value.trim();
  if(!rating)return toast('⚠️ വിലയിരുത്തൽ തിരഞ്ഞെടുക്കുക (Choose a rating)');
  const desig=$('#rmDesig').value.trim();localStorage.setItem('desig',desig);
  const all=[...detRemarks.map(r=>r.rating),rating].filter(r=>RATE[r]);const score=Math.round(all.reduce((s,r)=>s+RATE[r][3],0)/all.length);
  const b=writeBatch(db);const rr=doc(collection(db,'entries',e.id,'remarks'));
  b.set(rr,{officerUid:me.uid,officerName:meDoc.name||me.displayName||'',desig,text,rating,signature:sig.dirty?sig.data():null,createdAt:serverTimestamp()});
  b.update(doc(db,'entries',e.id),{remarkCount:(detRemarks.length+1),score,lastRating:rating,lastRemarkAt:serverTimestamp()});
  if(e.workerUid&&e.workerUid!==me.uid)b.set(doc(collection(db,'users',e.workerUid,'notifications')),{fromUid:me.uid,entryId:e.id,read:false,createdAt:serverTimestamp(),
    text:`${meDoc.name||'ഉദ്യോഗസ്ഥൻ'}: ${RATE[rating][0]} – ${e.placeName} (${fmtDate(e.date)})${text?' – "'+text.slice(0,80)+'"':''}`});
  b.commit().catch(err=>toast('⚠️ '+err.code,5000));resetRemark();toast('✅ അഭിപ്രായം ചേർത്തു (Remark added)')};

/* ---------- notifications ---------- */
function renderNotifs(){const un=notifs.filter(n=>!n.read).length;$('#nBadge').textContent=un;$('#nBadge').style.display=un?'block':'none';
  $('#nList').innerHTML=notifs.length?notifs.map(n=>`<div class="card notif ${n.read?'':'unread'}" data-id="${n.id}" data-e="${n.entryId}"><div class="nic">${ico('bell')}</div><div><div>${esc(n.text)}</div><div class="hint">${n.createdAt?new Date(n.createdAt.seconds*1000).toLocaleString('en-IN'):''}</div></div></div>`).join(''):emptyHTML('bell','അറിയിപ്പുകൾ ഇല്ല','No notifications yet');
  $$('#nList .notif').forEach(el=>el.onclick=()=>{updateDoc(doc(db,'users',me.uid,'notifications',el.dataset.id),{read:true}).catch(()=>{});openDetail(el.dataset.e)})}
$('#nAllRead').onclick=()=>{const b=writeBatch(db);notifs.filter(n=>!n.read).forEach(n=>b.update(doc(db,'users',me.uid,'notifications',n.id),{read:true}));b.commit().catch(()=>{})};

/* ---------- monthly report ---------- */
['#rMonth','#rDate','#rArea','#rWard','#rPlace','#rWorker','#rType','#rPhotos'].forEach(s=>$(s).addEventListener('change',()=>{if(s==='#rArea'||s==='#rWard')fillFilters();makeReport()}));
$('#rMake').onclick=()=>makeReport();
let reportToken=0,rMode='day',shareText='';
$$('#rMode button').forEach(b=>b.onclick=()=>{rMode=b.dataset.m;$$('#rMode button').forEach(x=>x.classList.toggle('on',x===b));$('#rDayRow').style.display=rMode==='day'?'flex':'none';if($('#rRangeRow'))$('#rRangeRow').style.display=rMode==='range'?'':'none';$('#rMonth').style.display=rMode==='month'?'':'none';if($('#rMonthCardBtn'))$('#rMonthCardBtn').style.display=rMode==='month'?'':'none';if(rMode==='range'&&$('#rFrom')&&!$('#rFrom').value){$('#rFrom').value=rtWeekStart(today());$('#rTo').value=today()}makeReport()});
const shiftDay=n=>{const d=new Date(($('#rDate').value||today())+'T12:00:00');d.setDate(d.getDate()+n);$('#rDate').value=ymd(d);makeReport()};
$('#rPrev').onclick=()=>shiftDay(-1);$('#rNext').onclick=()=>shiftDay(1);$('#rToday').onclick=()=>{$('#rDate').value=today();makeReport()};
let lastReportKey='',lastReportList=[];
function makeReport(){lastReportKey=reportKey();resetPdfBtn();renderReviewCard();if($('#rMonthCardBtn'))$('#rMonthCardBtn').style.display=rMode==='month'?'':'none';return rMode==='day'?makeDaily():rMode==='range'?makeRange():makeMonthly()}
const placeKey=e=>e.placeId||e.placeName;
async function rangeFeedback(from,to,a,w,ty,pl){try{const s=await getDocs(query(collection(db,'feedback'),where('createdAt','>=',from),where('createdAt','<=',to),orderBy('createdAt')));
  return s.docs.map(d=>({id:d.id,...d.data()})).filter(f=>f.status!=='hidden'&&(!a||f.area===a)&&(!w||f.ward===w)&&(!ty||placeTypeOf(f)===ty)&&(!pl||f.placeId===pl))}catch(e){console.error(e);return []}}
const REPORT_HEAD=(t,list)=>`<div class="rp-h"><div class="rp-brand"><span class="mark">${MARK_SVG}</span><b>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം</b></div><div class="en">Bhadram Ee Bhoomi – Daily Cleaning</div><h2>${t}</h2>${jdReportHTML(list)}`;
const CREDIT=()=>`<p class="hint center">തയ്യാറാക്കിയത് (Generated): ${new Date().toLocaleString('en-IN')} · ${esc(ofName()||meDoc?.name||'')} · ഭദ്രം ഈ ഭൂമി (Bhadram Ee Bhoomi)<br>ആപ്പ് ഡെവലപ്പർ: രാഹുൽ കെ.ടി. (Grok സഹായത്തോടെ) · Developed by Rahul K T with Grok</p>`;
function dailyEntryHTML(e,photos,rs,withPh){const sc=e.score!=null?`<span class="badge" style="background:${scoreColor(e.score)};color:#fff">സ്കോർ ${e.score}</span>`:`<span class="badge pend">⏳ അഭിപ്രായം ബാക്കി (Awaiting remark)</span>`;
  const ph=(photos||[]).slice().sort(phSort);
  const proof=photoStatus(e,ph);
  return `<div class="dr-e"><div class="dr-top"><div class="hd"><span>📍 ${esc(placeDetailE(e))}</span><span>🕐 ${esc(e.time||'')}</span></div>
  <div>${kindBadge(e)}${entryTypeBadge(e)} ${sc}</div>
  <table class="rp-tbl" style="margin:6px 0"><tr><td style="width:34%">🏛️ അധികാര പരിധി (Jurisdiction)</td><td>${jdHTMLE(e)}</td></tr><tr><td>👷 തൊഴിലാളി (Worker)</td><td>${wphWho(ofWN(e),esc(workerLabel(ofWN(e))||ofWN(e)||''),e)}${workersOf(e)?` · 👥 ${workersOf(e)}`:''}</td></tr>${namesRowHTML(e,ph)}
  <tr><td>🗂️ വിഭാഗം (Category)</td><td class="catm">${catMarksHTML(e)}</td></tr>${hasSpecial(e)?spDailyRowHTML(e):''}
  <tr><td>🧹 ജോലി (Work done)</td><td>${(e.works||[]).length?esc(regWorksText(e)):''}${e.mass?massBlockHTML(e,true):''}${e.waste!=null?` · 🗑️ ${e.waste} ${esc(e.wasteUnit||'')}`:''}</td></tr>
  <tr><td>📋 നില (Status)</td><td>${proof}${e.remarkCount?` · 💬 ${e.remarkCount}`:''}</td></tr>${e.notes?`<tr><td>📝 കുറിപ്പ് (Notes)</td><td>${unoteT(e.notes)}</td></tr>`:''}</table></div>
  ${nightOfficersHTML(e)}
  ${withPh?photoFramesHTML(e,ph):''}
  ${withPh?rgMissOnlyHTML(e,ph):''}
  ${routeSummaryHTML(e,photos)}
  ${pmHTML(e)}${squadAlertsHTML(e)}
  ${remarksHTML(rs)}</div>`}
function dayFbHTML(list){if(!list.length)return '<p class="hint">ഈ ദിവസം സ്ഥലവാസികളുടെ അഭിപ്രായം ഇല്ല (No resident feedback this day)</p>';
  return list.map(f=>`<div class="dr-fb">${starsHTML(f.rating)} <b>${f.rating}/5</b> · <b>${esc(f.placeName||'')}</b>${f.ward?' · '+esc(f.ward):''} <span class="hint">${fbDate(f)?fbDate(f).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):''}${f.name?' · '+esc(f.name):''}</span>
    ${f.comment?`<div>💬 ${esc(f.comment)}</div>`:''}${f.suggestion?`<div>💡 <b>നിർദ്ദേശം (Suggestion):</b> ${esc(f.suggestion)}</div>`:''}${f.photo?`<img class="fbph" src="${f.photo}" alt="">`:''}</div>`).join('')}
function massBlockHTML(e,compact){const ks=kindsOf(e),pl=massPlaceOf(e),it=massItems(e).filter(x=>x.on),other=!!(e.mass&&e.massOther);
  if(!ks.length&&!it.length&&!other&&!pl&&!massWardOf(e)&&!massAreaOf(e))return '';
  const bx=()=>`<span class="pcb on">✓</span>`;
  const cats=ks.map(k=>{const v=KIND[k];return `<span class="mwki on">${bx()}${v[0]} <b>${v[1]}</b> <span class="en">(${v[2]})</span></span>`}).join('');
  const works=(it.length||other)?`<div class="mwh2">ചെയ്ത ജോലികൾ <span class="en">(Works done: ${it.length+(other?1:0)})</span></div>
  <div class="mwl">${it.map(x=>`<div class="mwi on">${bx()}<span>${esc(x.label)}${x.removed?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}</span></div>`).join('')}${other?`<div class="mwi on">${bx()}<span>➕ മറ്റുള്ളവ <span class="en">(Other)</span>: <b>${esc(e.massOther)}</b></span></div>`:''}</div>`:'';
  return `<div class="mwbox${compact?' c':''}">${cats?`<div class="mwk">${cats}</div>`:''}${pl||massWardOf(e)||massAreaOf(e)?`<div class="mwp">📍 ചെയ്ത സ്ഥലം <span class="en">(Place where done)</span>: <b>${esc(pl||'–')}</b>${massWardOf(e)?` · വാർഡ് <span class="en">(Ward)</span>: <b>${esc(massWardOf(e))}</b>`:''}${massAreaOf(e)?` · ഏരിയ <span class="en">(Area)</span>: <b>${esc(massAreaOf(e))}</b>`:''}</div>`:''}${works}</div>`}
function massReportHTML(list,monthly){const m=list.filter(e=>e.mass);if(!m.length)return '';
  const nk=k=>m.filter(e=>kindsOf(e).includes(k)).length;return `<div class="rp-sub" style="font-size:15px">💪 ${KIND.mass[1]} / ⭐ ${KIND.special[1]} <span class="en">(Mass / special work)</span>: ${m.length} <span class="en">(മാസ് ${nk('mass')} · സ്പെഷ്യൽ ${nk('special')})</span></div>`+m.map(e=>`<div class="mwrep"><div class="mwrh"><b>📍 ${esc(e.placeName)}</b>${e.ward?` <span class="en">– ${esc(e.ward)}</span>`:''}${e.placeId?'':' <span class="badge">✍️ പ്രത്യേക സ്ഥലം (one-off)</span>'} ${kindBadge(e)}<div class="en">${monthly?'📅 '+fmtDate(e.date)+' · ':''}🕐 ${esc(e.time||'')} · 👷 ${esc(workerLabel(ofWN(e))||ofWN(e)||'')}${workersOf(e)?' · 👥 '+workersOf(e):''}${crewOf(e).length?' · '+esc(crewOf(e).map(n=>workerLabel(ofDN(n,e))).join(', ')):''}</div></div>${massBlockHTML(e,true)}</div>`).join('')}
const catCount=(list,k)=>list.filter(e=>kindsOf(e).includes(k)).length;
const catSumHTML=list=>{const nFix=list.filter(e=>fixedRouteOf(e)).length;
  const row=(k,v)=>{const n=catCount(list,k);let r=`<div class="cs-r"><span class="cs-b">${n?'☑':'☐'}</span> ${v[0]} ${v[1]} <b>${n}</b></div>`;
    if(k==='daily')r+=`<div class="cs-r sub"><span class="cs-b">${nFix?'☑':'☐'}</span> ↳ സ്ഥിര റൂട്ടുകൾ <span class="en">(Fixed routes)</span> <b>${nFix}</b></div>`;return r};
  return `<div class="catsum"><div class="cs-h">🗂️ വിഭാഗം <span class="en">(Category)</span></div>${Object.entries(KIND).map(([k,v])=>row(k,v)).join('')}</div>`};
const catSumText=list=>'🗂️ വിഭാഗം (Category):\n'+Object.entries(KIND).map(([k,v])=>{const n=catCount(list,k);const f=list.filter(e=>fixedRouteOf(e)).length;return `${n?'☑':'☐'} ${v[1]}: ${n}`+(k==='daily'?`\n    ↳ ${f?'☑':'☐'} സ്ഥിര റൂട്ടുകൾ: ${f}`:'')}).join('\n');
const massShare=(list,monthly)=>{const m=list.filter(e=>e.mass);return m.length?`💪 ${KIND.mass[1]} / ⭐ ${KIND.special[1]} (Mass / special work): ${m.length}\n`+m.map(e=>{const ks=kindsOf(e),pl=massPlaceOf(e);return `📍 ${monthly?fmtDate(e.date)+' · ':''}${e.placeName}${e.ward?' – '+e.ward:''}\n   ${catMarks(e)}${massLocText(e)?`\n   📍 ചെയ്ത സ്ഥലം: ${massLocText(e)}`:''}\n${massLabels(e,false,false).map(x=>'   ✓ '+x).join('\n')}`}).join('\n'):''};
/* places/roads checklist for reports: every place in scope with a ✓ box when it had work in the period */
function reportPlaces(list,{a,w,rty,pl}){const keys=new Set(list.map(placeKey));
  return places.filter(p=>(!rty||placeTypeOf(p)===rty)&&(!a||p.area===a)&&(!w||p.ward===w)&&(!pl||p.id===pl)&&(isActivePlace(p)||keys.has(p.id)))}
function placeDone(p,list){return list.filter(e=>e.placeId?e.placeId===p.id:e.placeName===p.name)}
function placeChecklistHTML(pls,list,monthly,wk){if(!pls.length)return '';
  const rows=pls.map(p=>{const es=placeDone(p,list),on=es.length>0,n=monthly?new Set(es.map(e=>e.date)).size:es.length;
    return {p,on,n}});const dn=rows.filter(r=>r.on).length;
  return `<div class="rp-sub" style="font-size:15px">📍 സ്ഥലങ്ങൾ / റോഡുകൾ <span class="en">(Places / roads)</span> – ✓ ${dn}/${rows.length}${rows.length-dn?` · ബാക്കി <span class="en">(not done)</span> ${rows.length-dn}`:''}</div>
  <div class="pcl-legend">${wk?`👤 ${esc(wk)} · `:''}<span class="pcb on">✓</span> ജോലി ചെയ്തു <span class="en">(work done${monthly?', days':''})</span> &nbsp; <span class="pcb"></span> ${monthly?'ഈ മാസം ജോലി ഇല്ല':'ബാക്കി'} <span class="en">(${monthly?'no work this month':'not done'})</span></div>
  <div class="pcl">${rows.map(({p,on,n})=>`<div class="pci${on?' on':' pend'}"><span class="pcb${on?' on':''}">${on?'✓':''}</span><span class="pcn"><b>${esc(p.name)}</b>${p.ward?` <span class="en">– ${esc(p.ward)}</span>`:''}${isActivePlace(p)?'':' <span class="en">(ഒഴിവാക്കി · removed)</span>'}</span>${on?`<span class="pcc">${n}${monthly?' ദിവസം':''}</span>`:''}</div>`).join('')}</div>`}
async function makeDaily(){const tok=++reportToken;const d=$('#rDate').value||($('#rDate').value=today());
  $('#reportOut').innerHTML=skelHTML(3);
  const a=$('#rArea').value,w=$('#rWard').value,k=$('#rWorker').value,rty=$('#rType').value,pl=$('#rPlace').value;
  const s=await getDocs(query(collection(db,'entries'),where('date','==',d)));if(tok!==reportToken)return;
  const list=s.docs.map(x=>({id:x.id,...x.data({serverTimestamps:'estimate'})})).filter(e=>(!rty||placeTypeOf(e)===rty)&&(!a||e.area===a)&&(!w||e.ward===w)&&(!k||e.workerUid===k)&&(!pl||e.placeId===pl)).sort((x,z)=>(x.time||'').localeCompare(z.time||''));lastReportList=list;
  await omEnsure([d],true);if(tok!==reportToken)return;
  const [fbList,sqList]=can.staff()?await Promise.all([rangeFeedback(new Date(d+'T00:00:00'),new Date(d+'T23:59:59.999'),a,w,rty,pl),rangeSquad(new Date(d+'T00:00:00'),new Date(d+'T23:59:59.999'),a,w,rty,pl)]):[[],[]];
  const ofList=can.remark()?await loadFieldRemarks({date:d}):[];if(tok!==reportToken)return;
  const pls=reportPlaces(list,{a,w,rty,pl});
  const pending=k?[]:pls.filter(p=>isActivePlace(p)&&!placeDone(p,list).length);const doneN=k?new Set(list.map(placeKey)).size:pls.filter(p=>placeDone(p,list).length).length;
  const st=stats(list);const rcount=list.reduce((n,e)=>n+(e.remarkCount||0),0);const fbAvg=fbList.length?fbList.reduce((n,f)=>n+f.rating,0)/fbList.length:null;
  const wk=k?users.find(u=>u.uid===k)?.name:'',pn=pl?places.find(p=>p.id===pl)?.name:'';
  const filt=[a,w,pn,wk,rty?typeInfo(rty).icon+' '+typeInfo(rty).ml:''].filter(Boolean).map(esc).join(' · ');
  const withPh=$('#rPhotos').checked;
  const dataE=await Promise.all(list.map(async e=>{const [ps,rs]=await Promise.all([withPh?getDocs(collection(db,'entries',e.id,'photos')):null,getDocs(collection(db,'entries',e.id,'remarks'))]);
    return {e,ph:ps?ps.docs.map(x=>({id:x.id,...x.data()})):[],rs:rs.docs.map(x=>x.data({serverTimestamps:'estimate'})).sort((x,z)=>(x.createdAt?.seconds||0)-(z.createdAt?.seconds||0))}}));if(tok!==reportToken)return;
  const phOf=new Map(dataE.map(x=>[x.e.id,x.ph]));
  const rc=routeCoverage(list),allRoute=!!(rc&&list.length&&list.every(entryIsRoute));
  let h=REPORT_HEAD(`📅 ദിവസ റിപ്പോർട്ട് (Daily Report) – ${fmtDate(d)}`,list)+(filt?`<div class="rp-filt">🔎 ${filt}</div>`:'')+`</div>`;
  h+=`<div class="rp-sum"><div class="dr-kpi"><div><b>${list.length}</b>ജോലി<br>(Entries)</div><div><b>${rc?rc.done+'/'+rc.total:(k?doneN:doneN+'/'+pls.length)}</b>${rc?'റൂട്ട് സ്ഥലം ഇന്ന്<br>(Route places visited)':'സ്ഥലം പൂർത്തി<br>(Places done)'}</div><div><b style="color:${scoreColor(st.avg)}">${st.avg??'–'}</b>സ്കോർ<br>(Avg score)</div>
    <div><b>${rcount}</b>അഭിപ്രായം<br>(Remarks)</div><div><b>${st.awaiting}</b>അഭിപ്രായം ബാക്കി<br>(Awaiting)</div><div><b>${can.staff()?fbList.length+(fbAvg!=null?' · '+fbAvg.toFixed(1)+'★':''):'–'}</b>സ്ഥലവാസി അഭിപ്രായം<br>(Resident fb)</div></div>${can.staff()?`<div class="sq-line">🏛️ SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ &amp; സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന <span class="en">(Inspections)</span>: <b>${sqList.length}</b>${sqList.length?` · ✅ ${sqList.filter(f=>f.overall==='good').length} · ⚠️ ${sqList.filter(f=>f.overall==='partial').length} · ❌ ${sqList.filter(f=>f.overall==='poor').length} · ${(sqList.reduce((n,f)=>n+f.rating,0)/sqList.length).toFixed(1)}★`:''}</div>`:''}
    👥 ${st.workers} തൊഴിൽ (worker-days) · 📷 ${st.photos} · ഫോട്ടോ തെളിവ് (photo proof) ${st.proof}%${Object.keys(st.waste).length?' · 🗑️ '+Object.entries(st.waste).map(([u,v])=>`${+v.toFixed(2)} ${esc(u)}`).join(', '):''}</div>`;
  h+=catSumHTML(list)+(allRoute?'':placeChecklistHTML(pls,list,false,wk));
  h+=crewReportHTML(list,false,phOf);
  h+=massReportHTML(list,false);
  h+=typeReportHTML(list,fbList);
  if(list.length){h+=`<div class="rp-sub" style="font-size:15px">🧹 ജോലി വിവരങ്ങൾ (Work entries)</div>`;h+=dataE.map(x=>dailyEntryHTML(x.e,x.ph,x.rs,withPh)).join('')}
  else h+=emptyHTML('inbox','ഈ ദിവസം ജോലി എൻട്രികൾ ഇല്ല','No work entries this day');
  if(can.remark())h+=fieldRemarksHTML(ofList);
  if(can.staff())h+=`<div class="rp-sub" style="font-size:15px">🗣️ സ്ഥലവാസികളുടെ അഭിപ്രായം / നിർദ്ദേശങ്ങൾ (Resident feedback & suggestions)</div>`+dayFbHTML(fbList)+sqDayHTML(sqList);
  h+=CREDIT();$('#reportOut').innerHTML=h;layoutReportPhotos($('#reportOut'));
  const L=[`🧹 ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം`,`🏛️ ${jdLineL(list)}`,`📅 ദിവസ റിപ്പോർട്ട് (Daily report): ${fmtDate(d)}`,filt?`🔎 ${[a,w,pn,wk,rty?typeInfo(rty).ml:''].filter(Boolean).join(' · ')}`:'',
    `✅ സ്ഥലം പൂർത്തി (Places done): ${k?doneN:doneN+'/'+pls.length}`,`🧹 ജോലി (Entries): ${list.length}`,catSumText(list),`⭐ സ്കോർ (Avg score): ${st.avg??'–'}`,`💬 അഭിപ്രായം (Remarks): ${rcount} · ബാക്കി (awaiting) ${st.awaiting}`,
    can.staff()?`🗣️ സ്ഥലവാസി അഭിപ്രായം (Resident feedback): ${fbList.length}${fbAvg!=null?' · ശരാശരി '+fbAvg.toFixed(1)+'★':''}`:'',
    can.staff()&&sqList.length?`🏛️ SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ & സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന (Inspections): ${sqList.length} · ${sqList.map(f=>`${f.officialName} (${f.designation}) – ${(SQ_OVR[f.overall]||[''])[0]} ${f.rating}★`).join('; ')}`:'',
    pls.length?`📍 സ്ഥലങ്ങൾ / റോഡുകൾ (Places):\n${pls.map(p=>`${placeDone(p,list).length?'✅':'⬜'} ${p.name}${p.ward?' – '+p.ward:''}`).join('\n')}`:'',crewShare(list,false),massShare(list,false)].filter(Boolean);
  const E=list.map(e=>`• ${e.time||''} ${e.placeName} – ${ofWN(e)||''}${crewOf(e).length?' (👥 '+crewOf(e).map(n=>ofDN(n,e)).join(', ')+')':''} – ${worksText(e)}\n   ${catMarks(e)}${e.score!=null?' – സ്കോർ '+e.score:''}`);
  shareText=L.join('\n')+(E.length?'\n\n'+E.join('\n'):'')+'\n\n— ഭദ്രം ഈ ഭൂമി app'}
async function makeMonthly(){const tok=++reportToken;const m=$('#rMonth').value||today().slice(0,7);const [y,mo]=m.split('-').map(Number);const last=ymd(new Date(y,mo,0));
  $('#reportOut').innerHTML=skelHTML(3);shareText='';
  const pl=$('#rPlace').value;
  const s=await getDocs(query(collection(db,'entries'),where('date','>=',m+'-01'),where('date','<=',last),orderBy('date')));await omEnsure([m+'-01'],true);if(tok!==reportToken)return;
  const a=$('#rArea').value,w=$('#rWard').value,k=$('#rWorker').value,rty=$('#rType').value;
  const list=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).filter(e=>(!rty||placeTypeOf(e)===rty)&&(!a||e.area===a)&&(!w||e.ward===w)&&(!k||e.workerUid===k)&&(!pl||e.placeId===pl)).sort((x,z)=>(x.date+(x.time||'')).localeCompare(z.date+(z.time||'')));lastReportList=list;
  const st=stats(list);const wk=k?users.find(u=>u.uid===k)?.name:'',pn=pl?places.find(p=>p.id===pl)?.name:'';const pls=reportPlaces(list,{a,w,rty,pl});
  const mfilt=[a,w,pn,wk,rty?typeInfo(rty).icon+' '+typeInfo(rty).ml:''].filter(Boolean).map(esc).join(' · ');
  let h=`<div class="rp-h"><div class="rp-brand"><span class="mark">${MARK_SVG}</span><b>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം</b></div><div class="en">Bhadram Ee Bhoomi – Daily Cleaning</div><h2>🧹 മാസ റിപ്പോർട്ട് (Monthly Report) – ${fmtMonth(m)}</h2>${jdReportHTML(list)}${mfilt?`<div class="rp-filt">🔎 ${mfilt}</div>`:''}</div>`;
  const fbList=can.staff()?(await monthFeedback(m,last,a,w,rty)).filter(f=>!pl||f.placeId===pl):[];const sqList=can.staff()?await rangeSquad(new Date(m+'-01T00:00:00'),new Date(last+'T23:59:59.999'),a,w,rty,pl):[];const ofList=can.remark()?await loadFieldRemarks({month:m}):[];if(tok!==reportToken)return;
  if(!list.length){const fb=can.staff()?typeReportHTML([],fbList)+fbReportHTML(fbList)+sqMonthHTML(sqList):'';$('#reportOut').innerHTML=h+placeChecklistHTML(pls,list,true,wk)+emptyHTML('inbox','ജോലി എൻട്രികൾ ഇല്ല','No work entries')+(can.remark()?fieldRemarksHTML(ofList):'')+fb+CREDIT();return}
  h+=`<div class="rp-sum"><b>ആകെ (Summary):</b> ${list.length} ജോലി (entries) · ${st.days} ദിവസം (days) · ${st.places} സ്ഥലം (places) · ${st.workers} തൊഴിൽ (worker-days) · 📷 ${st.photos}${Object.keys(st.waste).length?' · 🗑️ '+Object.entries(st.waste).map(([u,v])=>`${+v.toFixed(2)} ${esc(u)}`).join(', '):''}<br>
    <b>ശുചിത്വ സ്കോർ (Cleanliness score): <span style="color:${scoreColor(st.avg)}">${st.avg??'–'}/100</span></b> · ഫോട്ടോ തെളിവ് (photo proof) ${st.proof}% · അഭിപ്രായം ബാക്കി (awaiting remark) ${st.awaiting}</div>`;
  h+=(typeof wcReportTableHTML==='function'?wcReportTableHTML('month',m,list):'')+catSumHTML(list)+placeChecklistHTML(pls,list,true,wk)+crewReportHTML(list,true)+massReportHTML(list,true);
  const byW={};list.forEach(e=>{const key=e.ward||e.placeName;(byW[key]=byW[key]||[]).push(e)});
  h+=`<table class="rp-tbl"><tr><th>വാർഡ് (Ward)</th><th>ജോലി (Entries)</th><th>സ്കോർ (Score)</th></tr>${Object.entries(byW).map(([k2,v])=>`<tr><td>${esc(k2)}</td><td>${v.length}</td><td>${stats(v).avg??'–'}</td></tr>`).join('')}</table>`;
  h+=typeReportHTML(list,fbList);if(can.staff())h+=fbReportHTML(fbList)+sqMonthHTML(sqList);
  const withPh=$('#rPhotos').checked;
  for(const e of list){const [ps,rs]=await Promise.all([withPh?getDocs(collection(db,'entries',e.id,'photos')):null,getDocs(collection(db,'entries',e.id,'remarks'))]);if(tok!==reportToken)return;
    h+=entryHTML(e,ps?ps.docs.map(d=>({id:d.id,...d.data()})).sort((x,z)=>x.ts-z.ts):[],rs.docs.map(d=>d.data({serverTimestamps:'estimate'})).sort((x,z)=>(x.createdAt?.seconds||0)-(z.createdAt?.seconds||0)),withPh,true)}
  if(can.remark())h+=fieldRemarksHTML(ofList);
  h+=`<p class="hint center">തയ്യാറാക്കിയത് (Generated): ${new Date().toLocaleString('en-IN')} · ${esc(ofName()||meDoc?.name||'')} · ഭദ്രം ഈ ഭൂമി (Bhadram Ee Bhoomi)<br>ആപ്പ് ഡെവലപ്പർ: രാഹുൽ കെ.ടി. (Grok സഹായത്തോടെ) · Developed by Rahul K T with Grok</p>`;$('#reportOut').innerHTML=h;layoutReportPhotos($('#reportOut'));
  shareText=[`🧹 ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം`,`🏛️ ${jdLineL(list)}`,`🗓️ മാസ റിപ്പോർട്ട് (Monthly report): ${fmtMonth(m)}`,`🧹 ജോലി (Entries): ${list.length} · ${st.days} ദിവസം · ${st.places} സ്ഥലം`,catSumText(list),`⭐ സ്കോർ (Score): ${st.avg??'–'}/100 · ഫോട്ടോ തെളിവ് ${st.proof}%`,`💬 അഭിപ്രായം ബാക്കി (Awaiting): ${st.awaiting}`,can.staff()&&fbList.length?`🗣️ സ്ഥലവാസി അഭിപ്രായം: ${fbList.length} · ശരാശരി ${(fbList.reduce((n,f)=>n+f.rating,0)/fbList.length).toFixed(1)}★`:'',pls.length?`📍 സ്ഥലങ്ങൾ / റോഡുകൾ (Places):\n${pls.map(p=>{const n=new Set(placeDone(p,list).map(e=>e.date)).size;return `${n?'✅':'⬜'} ${p.name}${p.ward?' – '+p.ward:''}${n?` (${n} ദിവസം)`:''}`}).join('\n')}`:'',crewShare(list,true),massShare(list,true),'— ഭദ്രം ഈ ഭൂമി app'].filter(Boolean).join('\n')}
async function ensureShare(){if(!shareText||!$('#reportOut .rp-h'))await makeReport();return shareText||$('#reportOut').innerText.slice(0,1500)}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('📋 കോപ്പി ചെയ്തു (Copied)')}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('📋 കോപ്പി ചെയ്തു (Copied)')}catch(_){toast('⚠️ copy failed')}ta.remove()}}
$('#rShare').onclick=async()=>{const t=await ensureShare();if(navigator.share){try{await navigator.share({title:'ഭദ്രം ഈ ഭൂമി – റിപ്പോർട്ട്',text:t});return}catch(e){if(e.name==='AbortError')return}}copyText(t)};
$('#rWa').onclick=async()=>{const t=await ensureShare();window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')};
$('#rCopy').onclick=async()=>copyText(await ensureShare());
async function fullReportMeta(){const meta={...reportMeta(),review:rMode==='range'?'':await reportReviewHTML(),gen:new Date()};attachReportLinks(meta,lastReportList||[]);if(rMode!=='range')upsertReportDoc(meta,lastReportList||[]);
  const st=stats(lastReportList||[]);meta.cover=reportCoverHTML(lastReportList||[],st,meta,rMode==='month'?($('#rMonth').value||today().slice(0,7)):null);return meta}
$('#rPrint').onclick=async()=>{if(!$('#reportOut .rp-h')||reportKey()!==lastReportKey)await makeReport();await printFormal($('#reportOut').innerHTML,await fullReportMeta())};
/* ---------- on-device PDF (html2canvas + jsPDF, vendored for offline) ---------- */
let pdfReady=null,pdfBusy=false;
const loadScript=src=>new Promise((res,rej)=>{if(document.querySelector(`script[data-src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.dataset.src=src;s.onload=res;s.onerror=()=>rej(new Error('load '+src));document.head.appendChild(s)});
const reportKey=()=>[rMode,rMode==='day'?$('#rDate').value:rMode==='range'?($('#rFrom')?.value+'..'+$('#rTo')?.value):$('#rMonth').value,$('#rArea').value,$('#rWard').value,$('#rPlace').value,$('#rWorker').value,$('#rType').value,$('#rPhotos').checked].join('|');
const PDF_LABEL='<svg class="ic"><use href="#i-share"/></svg><span>PDF ഷെയർ / WhatsApp <small class="en">(Share PDF)</small></span>';
function resetPdfBtn(){pdfReady=null;const b=$('#rPdf');if(b&&!pdfBusy){b.classList.remove('ready');b.innerHTML=PDF_LABEL}}
function pdfProg(on,msg,frac){$('#rPdfProg').hidden=!on;if(msg!=null)$('#rPdfMsg').textContent=msg;if(frac!=null)$('#rPdfProg .bar i').style.width=Math.round(frac*100)+'%'}
const CSS_COLOR_PROPS=['color','background-color','background-image','border-top-color','border-right-color','border-bottom-color','border-left-color','outline-color','text-decoration-color','box-shadow','fill','stroke','caret-color','column-rule-color'];
const toRGBA=v=>v.replace(/color\(srgb\s+([\d.e+-]+)\s+([\d.e+-]+)\s+([\d.e+-]+)(?:\s*\/\s*([\d.e+-]+))?\)/g,(m,r,g,b,a)=>`rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${a==null?1:+a})`).replace(/(?:oklab|oklch|lab|lch|color)\([^()]*\)/g,'rgba(0,0,0,0)');
function fixCloneColors(doc){const win=doc.defaultView;for(const el of doc.querySelectorAll('.pdfpage, .pdfpage *')){const cs=win.getComputedStyle(el);
  for(const pr of CSS_COLOR_PROPS){const v=cs.getPropertyValue(pr);if(v&&/(color|oklab|oklch|lab|lch)\(/.test(v))el.style.setProperty(pr,toRGBA(v),'important')}}}
async function reportReviewHTML(){const cs=uniqCircles(lastReportList||[]);if(rMode==='day'){const d=$('#rDate').value||today();return reviewPdfHTML(await getReview(d),d,cs.join(', '),lastReportList)}const m=$('#rMonth').value||today().slice(0,7);return reviewMonthHTML(await getMonthReviews(m),m,cs.join(', '))}
async function buildReportPdf(){
  await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  if(!$('#reportOut .rp-h')||reportKey()!==lastReportKey)await makeReport();
  const title=rMode==='day'?`Daily report ${($('#rDate').value||'').split('-').reverse().join('/')}`:rMode==='range'?('Range report '+($('#rFrom')?.value||'')+' to '+($('#rTo')?.value||'')):`Monthly report ${$('#rMonth').value}`;
  const meta=await fullReportMeta();
  const pdf=await htmlToPdf($('#reportOut').innerHTML,title,pdfProg,meta);
  pdfProg(true,'✅ PDF തയ്യാർ (Ready)',1);
  const name='Bhadram-Ee-Bhoomi-'+(rMode==='day'?'Daily-Report-'+$('#rDate').value:rMode==='range'?'Range-Report-'+($('#rFrom')?.value||'')+'-to-'+($('#rTo')?.value||''):'Monthly-Report-'+$('#rMonth').value)+'.pdf';
  const blob=pdf.output('blob');return {file:new File([blob],name,{type:'application/pdf'}),blob,name,title,key:reportKey(),pages:pdf.getNumberOfPages()}}
/* ---------- single work-entry PDF ---------- */
const boxItem=(on,label,extra)=>`<div class="pci${on?' on':''}"><span class="pcb${on?' on':''}">${on?'✓':''}</span><span class="pcn">${label}</span>${extra||''}</div>`;
/* v95: heading block of the special work inside a combined entry: serial in the month, its own time, place heading and workers */
function spDailyRowHTML(e){const n=spSerial(e),t=spTimeOf(e),pl=[massPlaceOf(e),massWardOf(e),massAreaOf(e)].filter(Boolean).join(', '),wk=spWorkersOf(e);
  const parts=[n?`<b>${spSerialMl(n)}</b> <span class="en">(${esc(spSerialEn(n))})</span>`:'',t?`സമയം <span class="en">(Time)</span>: ${esc(t)}`:'',pl?`സ്ഥലം <span class="en">(Place)</span>: ${esc(pl)}`:'',wk.length?`തൊഴിലാളികൾ <span class="en">(Workers)</span>: ${wk.map(x=>esc(workerLabel(x)||x)).join(', ')}`:''].filter(Boolean);
  return parts.length?`<tr class="sp-row"><td>⭐ സ്പെഷ്യൽ വർക്ക് (Special work)</td><td>${parts.join('<br>')}</td></tr>`:''}
function spHeadHTML(e){const n=spSerial(e),t=spTimeOf(e),pl=massPlaceOf(e)||(isCityPlaceName(e.placeName)?'':e.placeName),wd=massWardOf(e),ar=massAreaOf(e),wk=spWorkersOf(e);
  const row=(k,v)=>`<tr><th>${k}</th><td>${v}</td></tr>`;
  const plc=[pl?`<b>${esc(pl)}</b>`:'',wd?`വാർഡ് <span class="en">(Ward)</span>: ${esc(wd)}`:'',ar?`ഏരിയ <span class="en">(Area)</span>: ${esc(ar)}`:''].filter(Boolean).join(' · ');
  const rowsH=(t?row('സമയം <span class="en">(Time)</span>',esc(t)):'')+(plc?row('സ്ഥലം <span class="en">(Place)</span>',plc):'')+(wk.length?row('തൊഴിലാളികൾ <span class="en">(Workers)</span>',wk.map(x=>esc(workerLabel(x)||x)).join(', ')):'');
  return `<div class="ewt-block sp-head"><div class="sp-h">⭐ ശുചീകരണ പ്രവർത്തനങ്ങൾ (സ്പെഷ്യൽ വർക്ക്)${n?` – <span class="sp-n">${spSerialMl(n).replace(' സ്പെഷ്യൽ വർക്ക്','')}</span> <span class="en">(${esc(spSerialEn(n))})</span>`:''}</div>
  ${rowsH?`<table class="sp-kv"><tbody>${rowsH}</tbody></table>`:''}</div>`}
function entryWorkTypesHTML(e){const works=e.works||[],ks=kindsOf(e),pl=massPlaceOf(e);
  const dailyOn=dailyItems(e).filter(t=>t.on),dailyOther=works.includes('other')||!!e.workOther;
  const nightOn=nightItems(e).filter(t=>t.on),nightOther=(e.nightWorks||[]).includes('other')||!!e.nightOther;
  const massOn=massItems(e).filter(t=>t.on),massOther=!!(e.mass&&e.massOther);
  const cat=ks.map(k=>{const v=KIND[k];return boxItem(true,`${v[0]} <b>${v[1]}</b> <span class="en">(${v[2]})</span>`)+(k==='daily'?`<div class="pci sub${fixedRouteOf(e)?' on':''}" style="grid-column:1/-1"><span class="pcb${fixedRouteOf(e)?' on':''}">${fixedRouteOf(e)?'✓':''}</span><span class="pcn">↳ <b>സ്ഥിര റൂട്ടുകൾ</b> <span class="en">(Fixed routes)</span></span></div>`:'')}).join('');
  const daily=dailyOn.map(t=>boxItem(true,`${esc(t.label)}${t.removed?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}`)).join('')
    +(dailyOther?boxItem(true,`➕ മറ്റുള്ളവ <span class="en">(Other)</span>${e.workOther?`: <b>${esc(e.workOther)}</b>`:''}`):'');
  const night=nightOn.map(t=>boxItem(true,`${esc(t.label)}${t.removed?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}`)).join('')
    +(nightOther?boxItem(true,`➕ മറ്റുള്ളവ <span class="en">(Other)</span>${e.nightOther?`: <b>${esc(e.nightOther)}</b>`:''}`):'');
  const mass=massOn.map(t=>boxItem(true,`${esc(t.label)}${t.removed?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}`)).join('')
    +(massOther?boxItem(true,`➕ മറ്റുള്ളവ <span class="en">(Other)</span>${e.massOther?`: <b>${esc(e.massOther)}</b>`:''}`):'');
  let h=`<div class="ewt-wrap"><div class="rp-sub" style="font-size:16px">🧹 തൊഴിൽ തരം <span class="en">(Type of work)</span></div>`;
  if(cat)h+=`<div class="ewt-block"><div class="ewt-h">ജോലി വിഭാഗം <span class="en">(Work category)</span></div><div class="pcl ewt cat3">${cat}</div></div>`;
  if(daily)h+=`<div class="ewt-block"><div class="ewt-h">ശുചീകരണ പ്രവർത്തനങ്ങൾ (ദൈനം ദിനം) – ജോലികൾ <span class="en">(Cleaning activities (Daily) – works)</span></div><div class="pcl ewt">${daily}</div></div>`;
  if(night)h+=`<div class="ewt-block"><div class="ewt-h">ശുചീകരണ പ്രവർത്തനങ്ങൾ (നൈറ്റ് ഡ്യൂട്ടി) – ജോലികൾ <span class="en">(Cleaning activities (Night duty) – works)</span></div><div class="pcl ewt">${night}</div></div>`;
  const loc=[];
  if(pl)loc.push(boxItem(true,`📍 ചെയ്ത സ്ഥലം <span class="en">(Place where done)</span>: <b>${esc(pl)}</b>${e.mass&&!e.placeId?' <span class="en">(one-off)</span>':''}`));
  if(massWardOf(e)||massAreaOf(e))loc.push((massWardOf(e)?boxItem(true,`വാർഡ് <span class="en">(Ward)</span>: <b>${esc(massWardOf(e))}</b>`):'')+(massAreaOf(e)?boxItem(true,`ഏരിയ <span class="en">(Area)</span>: <b>${esc(massAreaOf(e))}</b>`):''));
  const spCombo=ks.includes('special')&&ks.length>1;
  if(spCombo)h+=spHeadHTML(e);
  else if(loc.length)h+=`<div class="ewt-block loc"><div class="pcl ewt${pl&&loc.length===1?' one':''}">${loc.join('')}</div></div>`;
  if(mass)h+=`<div class="ewt-block"><div class="ewt-h">ശുചീകരണ പ്രവർത്തനങ്ങൾ (മാസ് / സ്പെഷ്യൽ വർക്ക്) – ജോലികൾ <span class="en">(Mass / special work types)</span></div><div class="pcl ewt">${mass}</div></div>`;
  /* v92: afternoon / waste dispatch / other circle – each its own block with its ticked items (+ vehicle, sacks, circle, place) */
  XC_KEYS.forEach(k=>{if(!ks.includes(k))return;const v=KIND[k];
    const it=xcTicked(e,k).map(t=>boxItem(true,`${t.icon?esc(t.icon)+' ':''}${esc(t.label)}${t.en?` <span class="en">(${esc(t.en)})</span>`:''}${t.removed?' <span class="en">(ഒഴിവാക്കി · removed)</span>':''}`)).join('')
      +(xcHasOther(e,k)?boxItem(true,`➕ മറ്റുള്ളവ <span class="en">(Other)</span>${e.xcOther&&e.xcOther[k]?`: <b>${esc(e.xcOther[k])}</b>`:''}`):'');
    let ex='';if(k==='wst'){if(e.wstVehicle)ex+=boxItem(true,`🚛 വണ്ടി നമ്പർ <span class="en">(Vehicle no.)</span>: <b>${esc(e.wstVehicle)}</b>`);if(e.wstSacks!=null&&e.wstSacks!=='')ex+=boxItem(true,`🛍️ അയച്ച ചാക്കുകൾ <span class="en">(Sacks sent)</span>: <b>${esc(String(e.wstSacks))}</b>`)}
    if(k==='oth'){if(e.othCircle)ex+=boxItem(true,`🏘️ സർക്കിൾ <span class="en">(Circle)</span>: <b>${esc(e.othCircle)}</b>`);if(e.othPlace)ex+=boxItem(true,`📍 സ്ഥലം <span class="en">(Place)</span>: <b>${esc(e.othPlace)}</b>`)}
    if(it||ex)h+=`<div class="ewt-block"><div class="ewt-h">${esc(v[1])} – ജോലികൾ <span class="en">(${esc(v[2])} – works)</span></div><div class="pcl ewt">${ex}${it}</div></div>`});
  return h+'</div>'}
function entryPdfHTML(e,photos,remarks,fieldRs){
  const ph=(photos||[]).slice().sort(phSort);
  const proof=photoStatus(e,ph);
  const t=typeInfo(placeTypeOf(e),e);
  const ks0=kindsOf(e),spOn=ks0.includes('special'),spOnly=spOn&&ks0.length===1,spCombo=spOn&&ks0.length>1,spWk=spWorkersOf(e);
  const named=entryWorkerNames(e,ph),regular=(spOnly&&spWk.length)?spWk.map(n=>({n})):named.filter(x=>!x.cover);
  const who0=e.workerName?esc(workerLabel(ofWN(e))||ofWN(e))+(lvCoverNameSet(e).has(nameKey(e.workerName))?' <i>(കവർ ചെയ്തു)</i>':''):'';const who=e.workerName?wphWho(ofWN(e),who0,e):who0;/* v119 photo */
  const mainK=nameKey(e.workerName),others=regular.filter(x=>nameKey(x.n)!==mainK);/* v89: main worker is in the Worker row; list only the others (no repeat) */
  const nameItems=others.map((x,i)=>({n:ofDN(x.n,e),h:`${i+1}. ${esc(workerLabel(ofDN(x.n,e))||ofDN(x.n,e))}`})),nameLines=wphList(nameItems,e)??nameItems.map(x=>x.h).join('<br>');/* v119 */
  const rows=[['📅 തീയതി (Date)',esc(fmtDate(e.date))],['🕐 സമയം (Time)',esc((spOnly&&spTimeOf(e))||e.time||'')],...(spOnly&&spSerial(e)?[['⭐ ഈ മാസത്തെ സ്പെഷ്യൽ വർക്ക് (This month)',`<b>${spSerial(e)}-ാമത്തെ</b> <span class="en">(${esc(spSerialEn(spSerial(e)))})</span>`]]:[]),['📍 സ്ഥലം / വാർഡ് (Place / ward)',esc(placeDetailE(e))+(e.mass&&!e.placeId?' <span class="en">(one-off)</span>':'')],
    ['🏛️ അധികാര പരിധി (Jurisdiction)',jdHTMLE(e)],['🏷️ സ്ഥല തരം (Place type)',''],['👷 തൊഴിലാളി (Worker)',who],['👥 തൊഴിലാളികളുടെ എണ്ണം (Workers)',regular.length?esc(String(regular.length)):''],[others.length?'📝 കൂടെയുള്ളവർ (Other workers)':'📝 തൊഴിലാളികളുടെ പേരുകൾ (Workers\' names)',nameLines],
    ['🗑️ മാലിന്യം (Waste)',e.waste!=null?esc(e.waste+' '+(e.wasteUnit||'')):''],['📋 നില (Status)',proof+(e.score!=null?` · സ്കോർ (Score) <b>${e.score}</b>`:'')],
    ['🛰️ ലൊക്കേഷൻ (Location)',e.gps?`${e.gps.lat.toFixed(5)}, ${e.gps.lng.toFixed(5)}${e.gps.acc?` (±${Math.round(e.gps.acc)} m)`:''}<br><span class="en">maps.google.com/?q=${e.gps.lat.toFixed(5)},${e.gps.lng.toFixed(5)}</span>`:'<span class="en">– (GPS ഇല്ല / not recorded)</span>'],
    ['📝 കുറിപ്പ് (Remarks / notes)',unoteT(e.notes||'')]].filter(x=>x[1]!=='');
  const short=r=>!/<br/i.test(r[1])&&String(r[1]).replace(/<[^>]+>/g,'').length<=28&&!/പേരുകൾ|സ്ഥലം|നില|കുറിപ്പ്/.test(r[0]);
  let body='';for(let i=0;i<rows.length;i++){if(short(rows[i])&&i+1<rows.length&&short(rows[i+1])){body+=`<tr class="kv2"><th>${rows[i][0]}</th><td>${rows[i][1]}</td><th>${rows[i+1][0]}</th><td>${rows[i+1][1]}</td></tr>`;i++}else body+=`<tr><th>${rows[i][0]}</th><td colspan="3">${rows[i][1]}</td></tr>`}
  if(spCombo){const nm=ks0.filter(k=>k!=='special').map(k=>KIND[k][1]).join(' / ');body=`<tr class="sp-cap"><th colspan="4">${esc(nm)} – വിവരങ്ങൾ <span class="en">(details)</span></th></tr>`+body}
  return REPORT_HEAD(`🧾 ജോലി റിപ്പോർട്ട് (Work entry) – ${fmtDate(e.date)}${e.time&&!spCombo?' · '+esc(e.time):''}`,[e])+`</div>
  ${e.mass?`<div style="margin:6px 0">${kindBadge(e)}</div>`:''}
  <table class="rp-tbl rp-kv" style="margin:6px 0"><colgroup><col class="k"><col class="v"><col class="k"><col class="v"></colgroup><tbody>${body}</tbody></table>
  ${lvPDFHTML(e)}
  ${entryWorkTypesHTML(e)}
  ${nightOfficersHTML(e)}
  ${photoFramesHTML(e,ph,{rg:true})}
  ${routeSummaryHTML(e,photos)}
  ${pmHTML(e)}${squadAlertsHTML(e)}
  ${remarks&&remarks.length?remarksHTML(remarks):'<div class="rm-block"><div class="rp-sub">👮 ഉദ്യോഗസ്ഥരുടെ അഭിപ്രായം (Officer remarks)</div><p class="hint">ഇതുവരെ ഇല്ല (None yet)</p></div>'}${fieldRemarksHTML(fieldRs||[])}`+CREDIT()}
let entryPdfBusy=false;const EPDF_LABEL='<svg class="ic"><use href="#i-share"/></svg><span>PDF അയയ്ക്കുക / WhatsApp <small class="en">(Share)</small></span>';
function detProg(on,msg,frac){const w=$('#detPdfProg');if(!w)return;w.hidden=!on;if(msg!=null)$('#detPdfMsg').textContent=msg;if(frac!=null)w.querySelector('.bar i').style.width=Math.round(frac*100)+'%'}
async function entryData(id){let e=entries.find(x=>x.id===id);if(!e){const d=await getDoc(doc(db,'entries',id));if(!d.exists())throw new Error('entry not found');e={id,...d.data({serverTimestamps:'estimate'})}}
  try{await omEnsure([e.date],true)}catch(_){}/* v97: ordinals + visit counts from the whole month, fresh */
  const [ps,rs]=await Promise.all([getDocs(collection(db,'entries',id,'photos')),getDocs(collection(db,'entries',id,'remarks'))]);
  const photos=ps.docs.map(d=>({id:d.id,...d.data()})),remarks=rs.docs.map(d=>d.data({serverTimestamps:'estimate'})).sort((x,z)=>(x.createdAt?.seconds||0)-(z.createdAt?.seconds||0));
  const fieldRs=await loadFieldRemarks({entryId:id,date:e.date,placeId:e.placeId});
  await rgFitStampedAll(photos,e);
  const dd=(e.date||'').split('-').reverse().join('/');const rv=await getReview(e.date);
  /* v95: a clean title – with two or more categories the title is only the date (each category has its own section with its own time, place and workers); special-work-only uses its own time */
  const _ks=kindsOf(e),tmK=!!e.mass&&_ks.length<2,tmT=(_ks.includes('special')&&_ks.length>1)?'':((_ks.length===1&&_ks[0]==='special'&&spTimeOf(e).split(' – ')[0])||e.time||'');
  const meta={review:reviewPdfHTML(rv,e.date,e.circle),titleMl:`ജോലി റിപ്പോർട്ട് – ${fmtDate(e.date)}${tmT?' · '+tmT:''}${tmK?' ('+kindTitle(e,false)+')':''}`,titleEn:`Work Entry Report – ${dd}${tmT?' '+tmT:''}${tmK?' ('+kindTitle(e,true)+')':''}`,id:`WE-${(e.date||'').replace(/-/g,'')}-${(e.time||'').replace(':','')}-${id.slice(0,6).toUpperCase()}`,jdLines:[lhLineE(e)],place:placeDetailE(e),when:[e.date,e.time].filter(Boolean).join(' '),worker:e.workerName||''};attachReportLinks(meta,null,e);
  upsertReportDoc(meta,null,e);return {e,html:entryPdfHTML(e,photos,remarks,fieldRs),meta,title:`Work entry ${dd} ${e.time||''}`,sig:JSON.stringify([e.updatedAt||e.createdAt||null,JSON.stringify([e.wkLeave||null,e.wkObs||null,e.rpStats||null,e.crew||null,e.workerName||'']),photos.length,remarks.length,remarks.map(r=>r.text||'').join('|').length,fieldRs.length,fieldRs.map(r=>(r.remarks||'')+(r.rating||'')).join('|').length,rv?JSON.stringify(rv):''])}}
let entryPdfCache=null;
async function buildEntryPdf(id){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const d=await entryData(id);if(entryPdfCache&&entryPdfCache.id===id&&entryPdfCache.sig===d.sig){detProg(true,'✅ PDF തയ്യാർ (Ready)',1);return entryPdfCache.r}
  const pdf=await htmlToPdf(d.html,d.title,detProg,d.meta);detProg(true,'✅ PDF തയ്യാർ (Ready)',1);
  const name=`Bhadram-Ee-Bhoomi-Entry-${d.meta.id}.pdf`;const blob=pdf.output('blob');
  const r={file:new File([blob],name,{type:'application/pdf'}),blob,name,title:d.title,id:d.meta.id,pages:pdf.getNumberOfPages()};window.__lastEntryPdf=r;entryPdfCache={id,sig:d.sig,r};return r}
/* action: 'share' | 'save' | 'print' */
async function entryPdfAction(id,act,btn){if(entryPdfBusy)return;entryPdfBusy=true;const b=btn||null;if(b)b.disabled=true;
  detProg(true,act==='print'?'പ്രിൻ്റ് തയ്യാറാക്കുന്നു… (Preparing print)':'PDF തയ്യാറാക്കുന്നു… (Creating PDF)',0.05);if(b&&!b.closest('.detpdf'))toast(act==='print'?'🖨️ പ്രിൻ്റ് തയ്യാറാക്കുന്നു… (Preparing print)':'📄 PDF തയ്യാറാക്കുന്നു… (Creating PDF)',3500);
  try{if(act==='print'){const d=await entryData(id);entryPdfBusy=false;if(b)b.disabled=false;detProg(false);await printFormal(d.html,d.meta);return}
    if(act==='img'){const files=await buildEntryImages(id);entryPdfBusy=false;if(b)b.disabled=false;await shareImages(files,b&&b.id==='detImg'?b:null,'ജോലി റിപ്പോർട്ട്');return}
    const r=await buildEntryPdf(id);if(b)b.disabled=false;entryPdfBusy=false;
    if(act==='save'){downloadPdf(r);return}
    const sb=b&&b.id==='detPdf'?b:null;const res=await sharePdf(r,sb?'#detPdf':'#__none','ജോലി റിപ്പോർട്ട്');
    if(res==='needtap'&&sb){sb.onclick=async()=>{await sharePdf(r,'#detPdf','ജോലി റിപ്പോർട്ട്');sb.classList.remove('ready');sb.innerHTML=EPDF_LABEL;sb.onclick=()=>entryPdfAction(id,'share',sb)}}}
  catch(err){console.error(err);$$('.pdfpage').forEach(x=>x.remove());toast('⚠️ PDF ഉണ്ടാക്കാനായില്ല (PDF failed): '+(err.message||err),5000);detProg(false)}
  finally{entryPdfBusy=false;if(b)b.disabled=false;setTimeout(()=>{if(!entryPdfBusy)detProg(false)},4000)}}
const shareEntryPdf=(id,btn)=>entryPdfAction(id,'share',btn);
/* small menu on list cards: Share / Save / Print */
function entryPdfMenu(id,btn){let m=$('#epMenu');if(m){const same=m.dataset.id===id;m.remove();if(same)return}
  m=document.createElement('div');m.id='epMenu';m.className='epmenu noprint';m.dataset.id=id;m.setAttribute('role','menu');
  m.innerHTML=`<button data-a="share" role="menuitem">${ico('share','sm')}<span>PDF അയയ്ക്കുക / WhatsApp <small class="en">(Share)</small></span></button><button data-a="save" role="menuitem">${ico('download','sm')}<span>PDF സേവ് <small class="en">(Save)</small></span></button><button data-a="print" role="menuitem">${ico('print','sm')}<span>പ്രിൻ്റ് <small class="en">(Print)</small></span></button><button data-a="img" role="menuitem">${ico('image','sm')}<span>A4 ചിത്രങ്ങൾ <small class="en">(Save as images)</small></span></button>${canDelEntry(entries.find(x=>x.id===id))?`<hr><button data-a="delete" role="menuitem" class="mdel">${ico('trash','sm')}<span>നീക്കുക <small class="en">(Delete)</small></span></button>`:''}`;
  document.body.appendChild(m);const rc=btn.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight;
  let top=rc.bottom+6;if(top+mh>innerHeight-8)top=Math.max(8,rc.top-mh-6);m.style.top=(top+scrollY)+'px';m.style.left=Math.max(8,Math.min(innerWidth-mw-8,rc.right-mw))+'px';
  m.querySelectorAll('button').forEach(x=>x.onclick=ev=>{ev.stopPropagation();m.remove();if(x.dataset.a==='delete')deleteEntry(id);else entryPdfAction(id,x.dataset.a,btn)});
  setTimeout(()=>{const close=ev=>{if(!m.contains(ev.target)){m.remove();document.removeEventListener('click',close,true)}};document.addEventListener('click',close,true)},0)}
/* formal print view (reports and single entries) */
async function openPdfForPrint(r){
  /* Kept for Share/Save helpers. Print buttons use printFormal() -> window.print() so the phone's native Print dialog opens. */
  if(!r||!r.blob)return r;
  window.__lastPrintPdf=r;
  if(window.__pdfSilent)return r;
  const url=URL.createObjectURL(r.blob);
  try{const a=document.createElement('a');a.href=url;a.download=r.name;document.body.appendChild(a);a.click();a.remove()}catch(e){}
  setTimeout(()=>URL.revokeObjectURL(url),180000);return r}
async function preparePrintSheet(html,meta,orient){
  let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}
  ps.className='fsheet';ps.innerHTML=formalHTML(html,meta);
  {const rv=ps.querySelector(':scope>.rvwrap'),end=ps.querySelector(':scope>.endwrap'),sg=ps.querySelector(':scope>.sigblk');if(rv&&end)end.before(rv);else if(rv&&sg)sg.before(rv)}
  ps.querySelectorAll('.rg-sec').forEach(sec=>{
    const cells=[...sec.querySelectorAll(':scope > .rg-row .rg-cell, :scope > .rg-endwrap .rg-cell')];
    if(!cells.length)return;
    if(sec.querySelector(':scope > .rg-sh')){const hasPh=!!sec.querySelector('.rg-ph, .rg-c3');const endw=sec.querySelector(':scope > .rg-endwrap');const pill=endw&&endw.querySelector('.rg-official');let grid=null;
      [...sec.children].forEach(k=>{if(k.classList.contains('rg-sh')){grid=null;return}
        if(k.classList.contains('rg-row')||k.classList.contains('rg-endwrap')){if(!grid){grid=document.createElement('div');grid.className='rg-grid'+(hasPh?' rg-hasph':'');k.before(grid)}
          [...k.querySelectorAll('.rg-cell')].forEach(c=>grid.appendChild(c));k.remove()}});
      if(pill){const gs=sec.querySelectorAll(':scope > .rg-grid');const lg=gs[gs.length-1];if(lg)lg.after(pill)}
      return}
    const grid=document.createElement('div');grid.className='rg-grid'+(sec.querySelector('.rg-ph, .rg-c3')?' rg-hasph':'');
    const head=sec.querySelector(':scope > .rg-head');
    const endw=sec.querySelector(':scope > .rg-endwrap');
    const pill=endw&&endw.querySelector('.rg-official');
    cells.forEach(c=>grid.appendChild(c));
    sec.querySelectorAll(':scope > .rg-row, :scope > .rg-endwrap').forEach(r=>r.remove());
    if(head)head.after(grid);else sec.prepend(grid);
    if(pill)grid.after(pill)});
  await Promise.all([...ps.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
  packPhotoRows(ps);
  diaryPrintSections(ps,meta);
  document.body.classList.add('pf');
  fitWrappedPhotoLabels(ps);
  layoutPrintRouteSummary(ps,(typeof orient==='string'&&orient)||(meta&&meta.printOrient)||undefined);/* v88: build both portrait- and landscape-balanced route summaries; print CSS shows the one matching the page orientation */
  return ps}
async function printFormal(html,meta){
  await preparePrintSheet(html,meta);
  /* Tests set __pdfSilent and then capture the print stylesheet with page.pdf(). */
  if(window.__pdfSilent)return;
  const done=()=>{document.body.classList.remove('pf');window.removeEventListener('afterprint',done)};
  window.addEventListener('afterprint',done);print()}
/* ---------- formal (letterhead) layout shared by all PDFs and the print view ---------- */
const EMOJI_RE=/(?![\u2610\u2611\u2612])(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|[\u{1F3FB}-\u{1F3FF}])*\uFE0F?[ \u00A0]?/gu;
const noEmoji=t=>String(t||'').replace(/[\u00A9\u00AE\u2122]/g,m=>m).replace(EMOJI_RE,'').replace(/\uFE0F/g,'').replace(/\s{2,}/g,' ').trim();
function stripEmojiDom(root){const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const L=[];let n;while((n=tw.nextNode()))L.push(n);
  for(const t of L){if(t.parentElement?.closest('.pcb'))continue;const v=t.nodeValue.replace(EMOJI_RE,'').replace(/\uFE0F/g,'');if(v!==t.nodeValue)t.nodeValue=v}}
const fmtGen=d=>`${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

/* ---- v33: dignified formal PDFs + two real feedback QR links ---- */
function qrImgHTML(text,px=92){try{if(!text||!window.qrcode)return '';const q=window.qrcode(0,'M');q.addData(String(text));q.make();const src=q.createDataURL(3,1);return `<img class="doc-qr" src="${src}" width="${px}" height="${px}" alt="QR">`}catch(e){return ''}}
const PUBLIC_BASE='https://ktrahul0757dotcom.github.io/cleaning-diary/';
function publicBase(){if(EMU||location.hostname==='localhost'||location.hostname==='127.0.0.1')return PUBLIC_BASE;
  const dir=location.pathname.replace(/\/[^/]*$/,'/');return location.origin+dir}
function isAscii(s){return typeof s==='string'&&[...s].every(ch=>ch.charCodeAt(0)<128)}
function compactDate(d){return (d||'').replace(/-/g,'')}
function asciiQuery(parts){return parts.filter(([k,v])=>v!=null&&String(v)!==''&&isAscii(String(v))).map(([k,v])=>k+'='+String(v).replace(/[^A-Za-z0-9._~,-]/g,encodeURIComponent)).join('&')}
function shortUrl(file,parts){const u=new URL(file,publicBase());u.search=asciiQuery(parts);return u.toString()}
function parseReportId(r){r=String(r||'').trim();let m;
  if((m=/^DR-(\d{4})(\d{2})(\d{2})$/.exec(r)))return {kind:'day',report:r,date:`${m[1]}-${m[2]}-${m[3]}`};
  if((m=/^MR-(\d{4})(\d{2})$/.exec(r)))return {kind:'month',report:r,month:`${m[1]}-${m[2]}`};
  if((m=/^WE-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})-([A-Za-z0-9]{4,8})$/.exec(r)))return {kind:'entry',report:r,date:`${m[1]}-${m[2]}-${m[3]}`,time:`${m[4]}:${m[5]}`,entryKey:m[6]};
  return null}
function entryReportId(e){const id=String(e&&e.id||'');return `WE-${(e.date||'').replace(/-/g,'')}-${(e.time||'').replace(':','')}-${id.slice(0,6).toUpperCase()}`}
async function upsertReportDoc(meta,list,e){
  try{const rid=(meta&&meta.id)||(e&&e.id?entryReportId(e):'');
    if(!rid||!isAscii(rid)||rid.length<8||rid.length>40)return;
    const cs=e?[circleName(e.circle)]:uniqCircles(list||[]);
    const data={id:rid,circle:cs[0]||JDC.circle||JD_CIRCLE_DEFAULT,circles:cs.filter(Boolean).length?cs.filter(Boolean):[JD_CIRCLE_DEFAULT],updatedAt:serverTimestamp()};
    if(me&&me.uid)data.updatedBy=me.uid;
    if(e){data.kind='entry';if(e.id)data.entryId=e.id;if(e.date)data.date=e.date;if(e.time)data.time=e.time;
      if(e.placeName)data.placeName=String(e.placeName).slice(0,150);
      if(e.placeId&&isAscii(String(e.placeId)))data.placeId=e.placeId}
    else if(rid.startsWith('MR-')){data.kind='month';const raw=rid.slice(3).split('-')[0];data.month=raw.length>=6?raw.slice(0,4)+'-'+raw.slice(4,6):(($('#rMonth')&&$('#rMonth').value)||today().slice(0,7))}
    else{data.kind='day';data.date=($('#rDate')&&$('#rDate').value)||today()}
    await setDoc(doc(db,'reports',rid),data,{merge:true})}
  catch(err){console.warn('report doc',err.code||err.message)}}
function officerRemarkUrl(o){const q=[];
  if(o.report&&isAscii(o.report))q.push(['r',o.report]);
  else if(o.date&&isAscii(compactDate(o.date)))q.push(['d',compactDate(o.date)]);
  else if(o.month&&isAscii(compactDate(o.month)))q.push(['m',compactDate(o.month)]);
  return shortUrl('o.html',q)}
function publicFeedbackUrl(o){const q=[];
  if(o.report&&isAscii(o.report))q.push(['r',o.report]);
  else if(o.date&&isAscii(compactDate(o.date)))q.push(['d',compactDate(o.date)]);
  else if(o.month&&isAscii(compactDate(o.month)))q.push(['m',compactDate(o.month)]);
  const ids=o.place?[o.place]:(o.places||[]);
  if(ids.length&&ids.every(id=>isAscii(String(id))))q.push(['p',ids.join(',')]);
  return shortUrl('f.html',q)}
function reportLinkOpts(list,meta,e){const o={report:meta&&meta.id||''};
  if(e){if(e.id)o.entry=e.id;if(e.date)o.date=e.date;if(e.placeId)o.place=e.placeId;if(e.circle)o.circle=circleName(e.circle)}
  else{
    const dates=[...new Set((list||[]).map(x=>x.date).filter(Boolean))].sort();
    const places=[...new Set((list||[]).map(x=>x.placeId).filter(Boolean))];
    const circles=uniqCircles(list||[]);
    if(rMode==='day')o.date=$('#rDate')?.value||dates[0]||today();
    if(rMode==='month')o.month=$('#rMonth')?.value||((dates[0]||today()).slice(0,7));
    if(places.length===1)o.place=places[0];else if(places.length)o.places=places;
    if(circles.length===1)o.circle=circles[0];
    const pl=$('#rPlace')?.value;if(pl)o.place=pl}
  return o}
function attachReportLinks(meta,list,e){const o=reportLinkOpts(list,meta,e);meta.officerUrl=officerRemarkUrl(o);meta.publicUrl=publicFeedbackUrl(o);meta.linkOpts=o;return meta}
function prettyLink(url){try{return String(url||'').replace(/^https:\/\//,'')}catch(e){return url}}
function qrPairHTML(officerUrl,publicUrl,size){if(!officerUrl&&!publicUrl)return '';
  const px=size==='sm'?72:size==='lg'?118:96;
  const card=(url,ttl,en,cls)=>!url?'':`<div class="qr-card ${cls||''}">${qrImgHTML(url,px)}<div class="qr-ttl">${ttl}</div><div class="qr-en">${en}</div></div>`;
  const row=(url,lbl,cls)=>!url?'':`<div class="qr-linkrow ${cls}"><div class="qr-linklbl">${lbl}</div><div class="qr-url">${esc(prettyLink(url))}</div></div>`;
  return `<div class="qr-pair ${size||''}">
    ${card(officerUrl,'ഉദ്യോഗസ്ഥർക്ക് അഭിപ്രായം രേഖപ്പെടുത്താൻ','Officers: record field remarks (login optional)','qr-off')}
    ${card(publicUrl,'സ്ഥലവാസികൾക്കും പൊതുജനങ്ങൾക്കും അഭിപ്രായം അറിയിക്കാം','Residents and the public: share feedback (no staff login)','qr-pub')}
    <div class="qr-links">
      ${row(officerUrl,'ഉദ്യോഗസ്ഥർ / Officers','qr-off')}
      ${row(publicUrl,'പൊതുജനം / Public','qr-pub')}
    </div></div>`}

function rateStars(rating){const n=rating==='good'?3:rating==='ok'?2:rating==='bad'?1:0;if(!n&&rating)return '';return `<span class="rtstars">${'★'.repeat(n)}${'☆'.repeat(Math.max(0,3-n))}</span>`}
function stampLine(e){const bits=[];if(e.date)bits.push(fmtDate(e.date));if(e.time)bits.push(e.time);if(e.placeName)bits.push(e.placeName);
  if(e.gps&&e.gps.lat!=null)bits.push(`${(+e.gps.lat).toFixed(5)}, ${(+e.gps.lng).toFixed(5)}${e.gps.acc?` ±${Math.round(e.gps.acc)} m`:''}`);return bits.join(' · ')}
function baFrame(p,e,ml,en,hideWk,capOpts){if(!p)return `<figure class="ba-ph empty"><div class="ba-lbl">${esc(ml)}${en?` <i>${esc(en)}</i>`:''}</div><div class="ba-miss">ഫോട്ടോ ഇല്ല<br><i>No photo recorded</i></div></figure>`;
  const when=photoTakenLine(p)||[e.date?fmtDate(e.date):'',e.time].filter(Boolean).join(' · ');
  return `<figure class="ba-ph"><div class="ba-lbl">${esc(ml)}${en?` <i>${esc(en)}</i>`:''}</div><img src="${p.url||p.data||p.src||''}" alt="${esc(ml)}"><figcaption>${esc(when)}${rpCapHTML(p,e,capOpts)}${npCapHTML(p,e)}${wkCapHTML(p,hideWk,e)}${phNoteHTML(p)}</figcaption></figure>`}
function teamBlockHTML(e,photos){const tp=teamPhotosOf(photos);if(!tp.length)return '';
  const group=tp.filter(p=>isTeamGroupKind(p.kind)),singles=tp.filter(p=>p.kind==='team_single');
  const frame=(p,group)=>{const src=p.url||p.data||p.src||'';const when=photoTakenLine(p);const name=!group?teamNameOf(p):'';const note=phNoteOf(p);
    const lbl=group?(isGroupEnd(p.kind)?`ഡ്യൂട്ടി കഴിഞ്ഞ് ഇറങ്ങുമ്പോൾ <i>At duty end</i>`:`ഡ്യൂട്ടിക്ക് കയറുമ്പോൾ <i>At duty start</i>`):`ജീവനക്കാരൻ <i>Staff</i>`;
    const fig=[when?`<div class="phts">${esc(when)}</div>`:'',name?`<div class="phn phnm">${esc(name)}</div>`:'',note?phNoteHTML(p):''].filter(Boolean).join('');
    return `<figure class="ba-ph team-ph${group?' group':''}"><div class="ba-lbl">${lbl}</div><img src="${src}" alt="${esc(group?'Group photo':'Staff')}" data-cap="ടീം / Team">${fig?`<figcaption>${fig}</figcaption>`:''}</figure>`};
  let h=`<div class="teamblk"><div class="rp-sub">ടീം / Team</div>`;
  if(group.length)h+=`<div class="team-row ba-row${group.length>1?' pair':''}">`+group.map(p=>frame(p,true)).join('')+`</div>`;
  if(singles.length)h+=`<div class="team-grid">`+singles.map(p=>frame(p,false)).join('')+`</div>`;
  return h+'</div>'}
function photoKindPacksHTML(e,list,hideCatWk){const sections=[{k:'before',ml:'മുമ്പ്',en:'Before'},{k:'after',ml:'ശേഷം',en:'After'},{k:'present',ml:PC_DEF.ml,en:PC_DEF.en}];
  const known=new Set(sections.map(s=>s.k));
  const extra=[...new Set((list||[]).map(p=>p.kind).filter(k=>k&&!known.has(k)&&!isTeamKind(k)&&!isRouteKind(k)))];
  extra.forEach(k=>{const t=PH_KIND[k];sections.push({k,ml:(t&&t[1])||k,en:(t&&t[2])||k})});
  let h='';
  for(const s of sections){const items=(list||[]).filter(p=>p.kind===s.k);if(!items.length)continue;
    const packWk=hideCatWk?'':wkPackHTML(items,e);
    const caps=items.map(p=>s.k==='present'?pcPairFor(p,e,{ml:s.ml,en:s.en}):{ml:s.ml,en:s.en});
    const same=caps.every(c=>c.ml===caps[0].ml);
    h+=`<div class="ba-pack ba-${s.k}"><div class="rp-sub">${esc(caps[0].ml)}${caps[0].en?` <i>${esc(caps[0].en)}</i>`:''}</div>${packWk}`;
    h+=`<div class="ba-grid">${items.map((p,i)=>{const c=same?caps[0]:caps[i];return baFrame(p,e,c.ml,c.en,!!(hideCatWk||packWk))}).join('')}</div></div>`}
  return h}
function photoFramesHTML(e,photos,opts){const ph=(photos||[]).slice().sort(phSort);
  let work=ph.filter(p=>!isTeamKind(p.kind));
  const swH=swSectionHTML(e,work);
  const rg=opts&&opts.rg?rgGridHTML(e,work):null;if(rg)work=work.filter(p=>!rg.used.has(p));
  const routeLoose=work.filter(p=>isRouteKind(p.kind)&&!p.sw);work=work.filter(p=>!isRouteKind(p.kind)&&!p.sw);
  const looseHTML=(!rg&&routeLoose.length)?`<div class="ba-pack ba-route"><div class="rp-sub">റൂട്ട് ഹാജർ <i>Route attendance</i></div><div class="ba-grid">${routeLoose.map(p=>baFrame(p,e,'റൂട്ട് ഹാജർ','Route attendance',false)).join('')}</div></div>`:'';
  /* v69: group work photos by category (daily → special → mass → night). Inside each,
     Before then After (then Present if any), skipping empty groups. Uncategorised photos
     on a single-category entry inherit that category; otherwise they sit in a final untitled group. */
  const used=new Set();let h='';
  for(const cat of PH_CAT_ORDER){const list=work.filter(p=>workPhotoCat(p,e)===cat);if(!list.length)continue;
    list.forEach(p=>used.add(p));const grp=isGroupCat(cat),catWk=grp?'':wkPackHTML(list);
    h+=`<div class="ba-cat" data-cat="${esc(cat)}"><div class="ba-cat-h">${catHeadingHTML(cat)}${ordHTML(e,cat)}${grp?grpCapHTML(e):''}</div>${catWk}${photoKindPacksHTML(e,list,grp||!!catWk)}</div>`}
  const rest=work.filter(p=>!used.has(p));
  if(rest.length){const restWk=wkPackHTML(rest,e);h+=`<div class="ba-cat ba-cat-uncat">${restWk}${photoKindPacksHTML(e,rest,!!restWk)}</div>`}
  /* Team section immediately before the category / before-after photos. */
  return teamBlockHTML(e,ph)+(rg?rg.html:'')+h+looseHTML+swH}
function photoAspectKind(img){const w=img&&(img.naturalWidth||img.width)||0,h=img&&(img.naturalHeight||img.height)||0;if(!w||!h)return 'port';return (w/h>=1.15)?'land':'port'}
/* After images decode: pack portrait photos 3–4 per row (CSS chooses 3 on Portrait A4, 4 on Landscape A4) and landscape photos 2 per row, preserving capture order. */
function packPhotoRows(root){if(!root||!root.querySelectorAll)return;
  root.querySelectorAll('.ba-pack').forEach(pack=>{
    if(pack.classList.contains('sw-pack'))return;
    const figs=[...pack.querySelectorAll('.ba-ph')].filter(f=>!f.closest('.teamblk,.team-row,.team-grid'));
    if(!figs.length)return;
    const items=figs.map(fig=>{const img=fig.querySelector('img');const kind=img?photoAspectKind(img):'port';fig.classList.toggle('ba-land',kind==='land');fig.classList.toggle('ba-port',kind!=='land');return {fig,kind}});
    pack.querySelectorAll(':scope > .ba-row, :scope > .ba-grid').forEach(n=>n.remove());
    /* jsPDF is always Portrait A4 (3-up). Native print uses one wrapping portrait grid so CSS can be 3-up or 4-up (Landscape A4). */
    const jsPdf=!!(root.classList&&root.classList.contains('pdfpage')||(root.closest&&root.closest('.pdfpage')));
    const flush=(buf,kind)=>{if(!buf.length)return;
      if(kind==='land'){for(let i=0;i<buf.length;i+=2){const sl=buf.slice(i,i+2);const row=document.createElement('div');row.className='ba-row ba-row-land'+(sl.length<2?' odd':'');sl.forEach(x=>row.appendChild(x.fig));pack.appendChild(row)}return}
      if(jsPdf){for(let i=0;i<buf.length;i+=3){const sl=buf.slice(i,i+3);const row=document.createElement('div');row.className='ba-row ba-row-port'+(sl.length<3?' odd':'');sl.forEach(x=>row.appendChild(x.fig));pack.appendChild(row)}return}
      const row=document.createElement('div');row.className='ba-row ba-row-port';buf.forEach(x=>row.appendChild(x.fig));pack.appendChild(row)};
    let buf=[],k=null;for(const it of items){if(k&&it.kind!==k){flush(buf,k);buf=[]}k=it.kind;buf.push(it)}flush(buf,k||'port')})}
/* v107: a wrapped photo caption (2+ lines, e.g. 'പ്രവർത്തന പുരോഗതി Work in progress' or a long custom caption)
   makes its photo block taller; shrink that photo by the extra caption height (same aspect ratio) so the block keeps
   the height it had with a one-line caption and never crosses the jsPDF / print page boundary. */
function fitWrappedPhotoLabels(root){if(!root||!root.querySelectorAll)return;
  root.querySelectorAll('.ba-ph').forEach(fig=>{const lbl=fig.querySelector(':scope > .ba-lbl'),img=fig.querySelector(':scope > img');
    if(!lbl||!img||fig.closest('.sw-pack'))return;
    const h=lbl.getBoundingClientRect().height;if(!h)return;
    const pw=lbl.style.whiteSpace,po=lbl.style.overflowWrap;lbl.style.whiteSpace='nowrap';lbl.style.overflowWrap='normal';
    const one=lbl.getBoundingClientRect().height;lbl.style.whiteSpace=pw;lbl.style.overflowWrap=po;
    const extra=Math.ceil(h-one);if(extra<=1){if(img.dataset.lblFit){img.style.removeProperty('max-height');delete img.dataset.lblFit}return}
    if(img.dataset.lblFit)img.style.removeProperty('max-height');
    const cur=img.getBoundingClientRect().height;if(!cur)return;
    const target=Math.max(90,Math.round(cur-extra));if(target>=cur)return;
    img.style.setProperty('max-height',target+'px','important');img.dataset.lblFit=String(extra);img.dataset.lblMax=String(target)});
  /* containRasterImgs() rewrites inline max-height without !important, which drops the fitted value – call this again after it */
  root.querySelectorAll('.ba-ph img[data-lbl-fit]').forEach(img=>{if(img.dataset.lblMax)img.style.setProperty('max-height',img.dataset.lblMax+'px','important')})}
function keepFittedPhotoLabels(root){if(!root||!root.querySelectorAll)return;
  root.querySelectorAll('.ba-ph').forEach(fig=>{const img=fig.querySelector(':scope > img');if(!img||!img.dataset.lblFit)return;
    const extra=+img.dataset.lblFit||0;const cur=img.getBoundingClientRect().height;if(!cur||!extra)return;
    const target=Math.max(90,Math.round(cur-extra));if(target>=cur)return;img.dataset.lblMax=String(target);img.style.setProperty('max-height',target+'px','important')})}
async function layoutReportPhotos(root){if(!root)return;await Promise.all([...root.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));packPhotoRows(root)}
function monthBarsHTML(list,month){if(!month||!/^\d{4}-\d{2}$/.test(month))return '';
  const [y,mo]=month.split('-').map(Number);const dim=new Date(y,mo,0).getDate();
  const cnt={};for(let d=1;d<=dim;d++)cnt[month+'-'+String(d).padStart(2,'0')]=0;
  (list||[]).forEach(e=>{if(e.date&&cnt[e.date]!=null)cnt[e.date]++});
  const vals=Object.values(cnt),max=Math.max(0,...vals);if(!max)return '';
  const cols=Object.keys(cnt).sort().map(k=>{const v=cnt[k],day=+k.slice(-2),h=v?Math.max(8,Math.round(v/max*120)):0;
    const lab=(day===1||day===dim||day%5===0)?String(day):'';
    return `<div class="mbar"><div class="mbar-v">${v?v:''}</div><div class="mbar-f" style="height:${h}px"></div><div class="mbar-d">${lab}</div></div>`}).join('');
  return `<div class="cov-chart"><div class="rp-sub">ദിവസം തിരിച്ചുള്ള ജോലി എൻട്രികൾ <i>Entries per day (from saved work only)</i></div>
    <div class="mbars-html">${cols}</div></div>`}
function reportCoverHTML(list,st,meta,month){const cs=uniqCircles(list||[]);
  const rcv=month?null:routeCoverage(list);const kpis=[[list.length,'ജോലി എൻട്രികൾ','Entries'],[st.days,'ജോലിയുള്ള ദിവസം','Days with work'],rcv?[rcv.done+'/'+rcv.total,'റൂട്ട് സ്ഥലം ഇന്ന്','Route places visited']:[st.places,'സ്ഥലം','Places'],
    [st.workers,'തൊഴിൽ','Worker-days'],[st.photos,'ഫോട്ടോ','Photos'],[st.proof+'%','ഫോട്ടോ തെളിവ്','Photo proof (before+after / present / route)']];
  if(st.scored)kpis.push([`${st.avg}/100`,'ശുചിത്വ സ്കോർ',`From ${st.scored} remarked ${st.scored===1?'entry':'entries'}`]);
  kpis.push([st.awaiting,'അഭിപ്രായം ബാക്കി','Awaiting remark']);
  if(st.waste&&Object.keys(st.waste).length)kpis.push([Object.entries(st.waste).map(([u,v])=>`${+v.toFixed(2)} ${u}`).join(', '),'മാലിന്യം','Waste recorded']);
  return `<div class="cov-inner${month?'':' daily'}">
    <div class="cov-kicker">ശുചീകരണ ജോലി രേഖ <i>Official work record · ഭദ്രം ഈ ഭൂമി</i></div>
    <div class="cov-names"><b>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം</b><span>Bhadram Ee Bhoomi – Daily Cleaning</span></div>
    <div class="cov-jd">${jdWrapHTML((meta.jdLines&&meta.jdLines[0])||jdLine(cs.join(', ')))}</div>
    <div class="cov-title"><b>${esc(meta.titleMl||'')}</b><span>${esc(meta.titleEn||'')}</span></div>
    <div class="cov-idrow"><div><div class="k">റിപ്പോർട്ട് നമ്പർ <i>Report No.</i></div><b>${esc(meta.id||'')}</b></div>
      <div><div class="k">തയ്യാറാക്കിയത് <i>Prepared by</i></div><b>${esc(ofName()||meDoc?.name||'')}</b><div class="s">${esc(noEmoji((meDoc?.desig||'').trim()||ROLES[meDoc?.role]||''))}</div></div>
      <div><div class="k">തയ്യാറാക്കിയ സമയം <i>Generated</i></div><b>${esc(fmtGen(meta.gen||new Date()))}</b></div></div>
    <div class="cov-kpis">${kpis.map(([v,ml,en])=>`<div class="cov-kpi"><b>${esc(String(v))}</b><span>${esc(ml)}</span><i>${esc(en)}</i></div>`).join('')}</div>
    ${month?'':coverLeaveHTML(list)}
    ${month?'':`<div class="cov-cats">${catSumHTML(list)}</div>`}
    <p class="cov-qrnote">ഉദ്യോഗസ്ഥ / പൊതുജന QR കോഡുകൾ അവസാന പേജിൽ <i>Officer and public QR codes are on the last page</i></p>
    ${month?monthBarsHTML(list,month):''}
    <p class="cov-note">ഈ പേജിലെ കണക്കുകൾ ആപ്പിൽ സേവ് ചെയ്ത ജോലി എൻട്രികളിൽ നിന്ന് മാത്രമാണ്. ഇല്ലാത്ത വിവരം ചേർത്തിട്ടില്ല. <i>Figures are taken only from saved work entries. Nothing is invented.</i></p>
    <p class="cov-credit">ആപ്പ് ഡെവലപ്പർ: രാഹുൽ കെ.ടി. (Grok സഹായത്തോടെ) · Developed by Rahul K T with Grok</p>
  </div>`}

const PDF_MOTTO_PRE='പൊതു സമൂഹം, പൊതു ജനങ്ങൾ എന്നിവരോടുള്ള സമീപനം പോലെ തന്നെ, ശുചീകരണ പ്രവർത്തന സേവനങ്ങൾ നടത്തുന്ന മുഴുവൻ ജീവനക്കാരോടും യാതൊരു വിധ വിവേചനങ്ങളും ഇല്ലാതെ അവരോടുള്ള പെരുമാറ്റം, ജോലിയുമായി ബന്ധപ്പെട്ടുള്ള അവരുടെ ആരോഗ്യം, സുരക്ഷാ, ക്ഷേമം, തുടങ്ങിയ കാര്യങ്ങളിൽ തിരുവനന്തപുരം നഗരസഭ ';
const PDF_MOTTO_POST=' ഇവിടുത്തെ എല്ലാ പൊതു സേവന ഉദ്യോഗസ്ഥരും ഒരു പോലെ ശ്രദ്ധയും, പരിഗണനയും നൽകുന്നു';
function mottoCircleAnd(name){
  let n=String(name||'').replace(/\s+/g,' ').trim();
  const cityN=JDC.city||JD_CITY;if(n.startsWith(cityN))n=n.slice(n.indexOf('/')>=0?n.indexOf('/')+1:cityN.length).replace(/^\s*\/\s*/,'').trim();n=n.split(' / ')[0].trim();
  n=n.replace(/\s*സർക്കിളും\s*$/,'').replace(/\s*സർക്കിൾ\s*$/,'').trim();
  if(!n)n=(JDC.circle||JD_CIRCLE_DEFAULT).replace(/\s*സർക്കിൾ\s*$/,'').trim();
  return n+' സർക്കിളും'}
function mottoCirclesOf(meta){
  const list=(meta&&Array.isArray(meta.circles)&&meta.circles.length)?meta.circles.map(c=>circleName(c)):[];
  if(!list.length&&meta&&meta.circle)list.push(circleName(meta.circle));
  if(!list.length){
    const jd=(meta&&meta.jdLines&&meta.jdLines[0])||'';
    let rest=jd;
    const cut=jd.indexOf('/');
    if(cut>=0)rest=jd.slice(cut+1).trim();
    rest=rest.split(' / ')[0].trim();
    for(const p of rest.split(',')){const s=p.trim();if(s)list.push(s)}
  }
  if(!list.length)list.push(JDC.circle||JD_CIRCLE_DEFAULT);
  return list.map(mottoCircleAnd)}
function pdfMottoText(meta){return PDF_MOTTO_PRE+mottoCirclesOf(meta).join(', ')+PDF_MOTTO_POST}
function mottoMeta(circle,list){if(list&&list.length)return {circles:uniqCircles(list)};
  if(Array.isArray(circle))return {circles:circle.map(circleName)};
  const s=String(circle||'').trim();if(s.includes(','))return {circles:s.split(',').map(x=>x.trim()).filter(Boolean)};
  return {circle:s}}
function pdfMottoHTML(circle,list){return `<div class="pdfmotto">${esc(pdfMottoText(mottoMeta(circle,list)))}</div>`}
function reviewMottoSrc(){if(lastReportList&&lastReportList.length)return {circles:uniqCircles(lastReportList)};
  return {circle:($('#fCircle')&&$('#fCircle').value)||JDC.circle}}
function paintRvMotto(sel,src){const el=$(sel);if(!el)return;el.textContent=pdfMottoText(src||reviewMottoSrc());el.hidden=false}
const PDF_MOTTO=pdfMottoText();
/* A4 content box + compact page-meta footer (no pride-motto band). Keep these in sync. */
const PDF_PAGE={contentMm:271,footY:283.5,footW:718,footH:44};/* v97: footer 3 lines (11.6 mm) – starts 2 mm under the content box (10+271.4 mm), ends 2 mm above the sheet edge */
const DIARY_FOOT='ഒരു ശുചീകരണ തൊഴിലാളിയുടെ ഡയറി കുറിപ്പുകൾ';

function formalHTML(html,meta){const d=document.createElement('div');d.innerHTML=html;
  const h=d.querySelector('.rp-h');const filt=h?.querySelector('.rp-filt')?.textContent||'';if(h)h.remove();
  d.querySelectorAll('svg.ic,.mark,.hic').forEach(x=>x.remove());
  d.querySelectorAll('p.hint.center').forEach(p=>{if(/തയ്യാറാക്കിയത് \(Generated\)/.test(p.textContent||''))p.remove()});
  d.querySelectorAll('.pcb').forEach(b=>{b.textContent=b.classList.contains('on')?'✓':''});
  stripEmojiDom(d);const gen=meta.gen||new Date();const jd=(meta.jdLines&&meta.jdLines.length)?meta.jdLines:jdLines();const role=preparedDesig();const sigSrc=profileSig(meDoc);const sigImg=sigSrc?`<img class="sg-img" src="${sigSrc}" alt="">`:'';
  const cover=meta.cover?(()=>{const cd=document.createElement('div');cd.innerHTML=meta.cover;stripEmojiDom(cd);return `<div class="cov">${cd.innerHTML}</div>`})():'';/* v93: no emoji on the cover either */
  const qrs=qrPairHTML(meta.officerUrl,meta.publicUrl);
  const head=`<div class="lh"><div class="lh-top"><div class="lh-mark">${MARK_SVG}</div><div class="lh-name"><b>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം</b><span>Bhadram Ee Bhoomi – Daily Cleaning</span><em class="lh-kick">ശുചീകരണ ജോലി രേഖ · Official work record</em></div></div>
    <div class="lh-title"><b>${esc(meta.titleMl)}</b><span>${esc(meta.titleEn)}</span></div>${jd.length?`<div class="lh-office lh-full">${jd.map(jdWrapHTML).join('<br>')}</div>`:''}
    <table class="lh-meta"><tr><td>റിപ്പോർട്ട് നമ്പർ <i>Report No.</i></td><td><b>${esc(meta.id)}</b></td><td>തയ്യാറാക്കിയ സമയം <i>Generated</i></td><td>${fmtGen(gen)}</td></tr>${filt?`<tr><td>ഫിൽറ്റർ <i>Filter</i></td><td colspan="3">${esc(noEmoji(filt))}</td></tr>`:''}</table></div>`;
  const line='<span class="sg-line"></span>';
  const filtLine=filt?`<div class="lh-filt">ഫിൽറ്റർ <i>Filter</i>: ${esc(noEmoji(filt))}</div>`:'';
  const sign=`<div class="sigblk"><table><tr><th>ഓഫീസ് ഹെഡ് <i>Office Head</i></th><th>തയ്യാറാക്കിയത് <i>Prepared by</i></th><th>പരിശോധിച്ചത് <i>Verified by</i></th></tr>
    <tr><td>പേര് <i>Name</i>: ${line}</td><td class="sg-by">${sigImg}പേര് <i>Name</i>: <b>${esc(ofName()||meDoc?.name||'')}</b></td><td>പേര് <i>Name</i>: ${line}</td></tr>
    <tr><td>തസ്തിക: ${line}</td><td>പദവി <i>Designation</i>: ${esc(role)}</td><td>പദവി <i>Designation</i>: ${line}</td></tr>
    <tr><td>തീയതി <i>Date</i>: ${line}</td><td>തീയതി <i>Date</i>: ${fmtGen(gen).slice(0,10)}</td><td>തീയതി <i>Date</i>: ${line}</td></tr>
    <tr class="sg"><td>ഒപ്പ് <i>Signature</i>: ${line}</td><td>ഒപ്പ് <i>Signature</i>: ${line}</td><td>ഒപ്പ് <i>Signature</i>: ${line}</td></tr></table></div>`;
  const qrPage=qrs?`<div class="qrwrap"><div class="qrpg"><div class="qrpg-kicker">ശുചീകരണ ജോലി രേഖ · Official work record</div><div class="qrpg-h"><b>അഭിപ്രായം രേഖപ്പെടുത്തുക</b><span>Record remarks and feedback</span></div><p class="qrpg-lead">ഈ പേജിലെ QR കോഡ് സ്കാൻ ചെയ്ത് അഭിപ്രായം അറിയിക്കാം. ഉദ്യോഗസ്ഥർക്ക് ലോഗിൻ ഐച്ഛികം. <i>Scan a code on this last page to record remarks. Officer login is optional.</i></p>${qrPairHTML(meta.officerUrl,meta.publicUrl,'lg')}<p class="qrpg-id">റിപ്പോർട്ട് <i>Report</i>: <b>${esc(meta.id||'')}</b></p></div></div>`:'';
  const end=`<div class="endwrap">${qrPage}${sign}</div>`;
  let review=meta.review?String(meta.review).trim():'';
  if(review){const t=document.createElement('div');t.innerHTML=review;
    while(t.children.length===1&&t.children[0].classList&&t.children[0].classList.contains('rvwrap'))t.innerHTML=t.children[0].innerHTML;
    review=`<div class="rvwrap">${t.innerHTML}</div>`}
  return cover+(cover?filtLine:head)+d.innerHTML+review+end}
function reportMeta(){const fk=[$('#rArea').value,$('#rWard').value,$('#rPlace').value,$('#rWorker').value,$('#rType').value].join('|');let hsh=0;for(const c of fk)hsh=(hsh*31+c.charCodeAt(0))>>>0;const sfx=fk.replace(/\|/g,'')?'-F'+hsh.toString(36).slice(0,4).toUpperCase():'';
  if(rMode==='day'){const d=$('#rDate').value||today();return {titleMl:`ദിവസ റിപ്പോർട്ട് – ${fmtDate(d)}`,titleEn:`Daily Cleaning Report – ${d.split('-').reverse().join('/')}`,id:`DR-${d.replace(/-/g,'')}${sfx}`,jdLines:[lhLineL(lastReportList)]}}
  if(rMode==='range'){const rf=$('#rFrom')?.value||rtWeekStart(today()),rt=$('#rTo')?.value||today();return {titleMl:'ആഴ്ച / തീയതി റിപ്പോർട്ട് – '+lvaDmy(rf)+' മുതൽ '+lvaDmy(rt)+' വരെ',titleEn:'Date-Range Cleaning Report – '+lvaDmy(rf)+' to '+lvaDmy(rt),id:'RR-'+rf.replace(/-/g,'')+'-'+rt.replace(/-/g,'')+sfx,jdLines:[lhLineL(lastReportList)]}}
  const m=$('#rMonth').value||today().slice(0,7);const [y,mo]=m.split('-');return {titleMl:`മാസ റിപ്പോർട്ട് – ${fmtMonth(m)}`,titleEn:`Monthly Cleaning Report – ${new Date(+y,+mo-1,1).toLocaleString('en-GB',{month:'long'})} ${y}`,id:`MR-${y}${mo}${sfx}`,jdLines:[lhLineL(lastReportList)]}}
function footCanvas(meta,i,n){const W=PDF_PAGE.footW,H=PDF_PAGE.footH,S=3;const c=document.createElement('canvas');c.width=W*S;c.height=H*S;const x=c.getContext('2d');x.scale(S,S);footDraw(x,meta,i,n);return c.toDataURL('image/png')}
/* v98: footer drawn straight onto any 2D context (A4 images draw it at full density, no PNG round trip) */
function footDraw(x,meta,i,n){const W=PDF_PAGE.footW,H=PDF_PAGE.footH;
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.strokeStyle='#14532d';x.lineWidth=1.2;x.beginPath();x.moveTo(0,1);x.lineTo(W,1);x.stroke();
  x.fillStyle='#111';x.textBaseline='middle';x.font='700 12px "Noto Sans Malayalam","Inter",sans-serif';
  x.textAlign='left';x.fillText('ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം',2,12);
  x.textAlign='right';x.fillText(`പേജ് ${i} / ${n}`,W-2,12);
  x.font='11px "Noto Sans Malayalam","Inter",sans-serif';x.fillStyle='#222';
  x.textAlign='left';x.fillText('ആപ്പ് ഡെവലപ്പർ: രാഹുൽ കെ.ടി. (Grok സഹായത്തോടെ)  ·  Developed by Rahul K T with Grok',2,25);
  x.textAlign='right';x.fillText(meta.id||'',W-2,25);
  diaryFootLine(x,W,37.5)}
/* v97: the small classic diary line at the very bottom of every page (jsPDF, A4 images; print uses @page @bottom-center) */
function diaryFootLine(x,W,y){x.save();x.font='700 9.5px "Noto Sans Malayalam","Inter",sans-serif';x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';
  const tw=x.measureText(DIARY_FOOT).width,gap=8,ln=26;x.strokeStyle='#9ca3af';x.lineWidth=0.6;
  x.beginPath();x.moveTo(W/2-tw/2-gap-ln,y);x.lineTo(W/2-tw/2-gap,y);x.moveTo(W/2+tw/2+gap,y);x.lineTo(W/2+tw/2+gap+ln,y);x.stroke();
  x.fillText(DIARY_FOOT,W/2,y);x.restore()}
function diaryFootCanvas(){const W=718,H=12,S=3;const c=document.createElement('canvas');c.width=W*S;c.height=H*S;const x=c.getContext('2d');x.scale(S,S);x.fillStyle='#fff';x.fillRect(0,0,W,H);diaryFootLine(x,W,6);return c.toDataURL('image/png')}
function textCanvas(parts,w,h){const S=3;const c=document.createElement('canvas');c.width=w*S;c.height=h*S;const x=c.getContext('2d');x.scale(S,S);textDraw(x,parts,w,h);return c.toDataURL('image/png')}
function textDraw(x,parts,w,h){x.fillStyle='#fff';x.fillRect(0,0,w,h);
  x.strokeStyle='#111';x.lineWidth=.8;x.beginPath();x.moveTo(0,parts.top?h-1:1);x.lineTo(w,parts.top?h-1:1);x.stroke();
  x.fillStyle='#111';x.font=`11px "Noto Sans Malayalam","Inter",sans-serif`;x.textBaseline='middle';
  if(parts.l){x.textAlign='left';x.fillText(parts.l,2,h/2+1)}if(parts.c){x.textAlign='center';x.fillText(parts.c,w/2,h/2+1)}if(parts.r){x.textAlign='right';x.fillText(parts.r,w-2,h/2+1)}}
/* pick the smaller of JPEG and PNG for a text-only page so files stay reasonable at 3x */
function pageImg(cv,hasPh,Q){const jpg=cv.toDataURL('image/jpeg',Q);if(hasPh)return {data:jpg,fmt:'JPEG'};
  const png=cv.toDataURL('image/png');return png.length<jpg.length?{data:png,fmt:'PNG'}:{data:jpg,fmt:'JPEG'}}
/* render report-style HTML into an A4 PDF (rasterised so Malayalam always renders) */
/* html2canvas ignores object-fit and stretches the bitmap to the element's CSS width×height.
   Size photo <img> boxes to the intrinsic aspect (contain) so portraits are never pulled wide. */
function coverRasterImgs(root){if(!root||!root.querySelectorAll)return;
  root.querySelectorAll('.rg-box img').forEach(img=>{
    if(img.closest('.rg-card,.doc-qr,.sg-by,.lh'))return;
    const nw=img.naturalWidth||0,nh=img.naturalHeight||0;if(!nw||!nh)return;
    const box=img.closest('.rg-box')||img.parentElement;if(!box)return;
    const bw=Math.max(1,box.clientWidth||img.clientWidth||nw);
    const bh=Math.max(1,box.clientHeight||Math.round(bw*0.75));
    const sc=Math.min(bw/nw,bh/nh);/* v90: contain, whole photo incl. bottom camera stamp */if(!Number.isFinite(sc)||sc<=0)return;
    const w=Math.max(1,Math.round(nw*sc)),h=Math.max(1,Math.round(nh*sc));
    /* v98: 'important' – the PDF stylesheet pins .rg-box img to 100%×100% (!important); html2canvas ignores object-fit and would stretch a portrait photo in a wider cell */
    const st=(k,v)=>img.style.setProperty(k,v,'important');
    st('width',w+'px');st('height',h+'px');st('max-width','none');st('max-height','none');st('aspect-ratio','auto');
    st('object-fit','fill');st('position','absolute');st('inset','auto');
    st('left','50%');st('top','50%');st('transform','translate(-50%,-50%)');
    st('margin','0');st('display','block')})}
function containRasterImgs(root){if(!root||!root.querySelectorAll)return;
  const sel='.ba-ph img,.ba-pack img,.team-ph img,.teamblk img,.dr-ph img,.rp-ph img';
  root.querySelectorAll(sel).forEach(img=>{
    if(img.closest('.doc-qr,.sg-by,.lh,.rg-box'))return;
    const nw=img.naturalWidth||0,nh=img.naturalHeight||0;if(!nw||!nh)return;
    const parent=img.parentElement;
    const maxW=Math.max(1,(parent&&parent.clientWidth)||img.clientWidth||nw);
    const mh=parseFloat(getComputedStyle(img).maxHeight);
    const maxH=(Number.isFinite(mh)&&mh>0)?mh:880;
    const s=Math.min(maxW/nw,maxH/nh);if(!Number.isFinite(s)||s<=0)return;
    img.style.width=Math.max(1,Math.round(nw*s))+'px';
    img.style.height=Math.max(1,Math.round(nh*s))+'px';
    img.style.maxWidth='none';img.style.maxHeight='none';img.style.aspectRatio='auto';
    img.style.objectFit='fill';img.style.display='block';img.style.marginLeft='auto';img.style.marginRight='auto'})}


/* v94: native print – a diary heading at the start of each photo section (route attendance / before-after photos). Presentation only. */
function diaryPrintSections(ps,meta){if(!ps)return;
  if(!diaryHeadHTML(meta))return;const mk=()=>{const t=document.createElement('div');t.innerHTML=diaryHeadHTML(meta);return t.firstChild};
  ps.querySelectorAll('section.rg-sec,section.sw-dsec,.ba-pack').forEach(sec=>{
    if(sec.closest('.rvwrap,.endwrap,.cov'))return;if(sec.classList.contains('ba-pack')&&sec.closest('.sw-dsec'))return;
    if(!diaryHasPhotos([sec]))return;
    if(sec.querySelector(':scope > .diary-h')||(sec.previousElementSibling&&sec.previousElementSibling.classList.contains('diary-h')))return;
    sec.before(mk())})}
/* v94 (t345u–t347u): photo pages styled like a sanitation worker's diary page – presentation only.
   Heading "ഒരു ശുചീകരണ തൊഴിലാളിയുടെ ഡയറി കുറിപ്പുകൾ" + date and weekday, at the top of every page that holds photos. */
const DIARY_TITLE='ഒരു ശുചീകരണ തൊഴിലാളിയുടെ ഡയറി കുറിപ്പുകൾ';
const DIARY_DAYS=['ഞായറാഴ്ച','തിങ്കളാഴ്ച','ചൊവ്വാഴ്ച','ബുധനാഴ്ച','വ്യാഴാഴ്ച','വെള്ളിയാഴ്ച','ശനിയാഴ്ച'];
const DIARY_PHOTO_SEL='figure.rg-cell.rg-ph,figure.ba-ph:not(.empty),.dr-ph img,.rp-ph img,.team-ph img';
function diaryDateOf(meta){let d='';
  if(meta&&Array.isArray(meta.when)&&meta.when[0])d=String(meta.when[0]);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d)&&meta&&meta.id){const m=/(?:WE|DR|DOC|MR)-(\d{4})(\d{2})(\d{2})/.exec(String(meta.id));if(m)d=`${m[1]}-${m[2]}-${m[3]}`}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return '';
  const dt=new Date(d+'T00:00:00');return fmtDate(d)+(isNaN(dt)?'':' · '+DIARY_DAYS[dt.getDay()])}
/* v98 (t368u): the big diary title moved to the small grey footer line; the photo-page header keeps only the date and the weekday */
function diaryHeadHTML(meta){const dd=diaryDateOf(meta);if(!dd)return '';const [dt,wd]=dd.split(' · ');return `<div class="diary-h"><span class="diary-d">തീയതി <i>Date</i>: <b>${esc(dt)}</b></span>${wd?`<span class="diary-w">ദിവസം <i>Day</i>: <b>${esc(wd)}</b></span>`:''}</div>`}
function diaryHasPhotos(nodes){return (nodes||[]).some(n=>n&&n.nodeType===1&&((n.matches&&n.matches(DIARY_PHOTO_SEL))||(n.querySelector&&n.querySelector(DIARY_PHOTO_SEL))))}
function diaryIsSpecial(nodes){return (nodes||[]).some(n=>n&&n.classList&&(n.classList.contains('cov')||n.classList.contains('rvwrap')||n.classList.contains('endwrap')||n.classList.contains('lh')))||(nodes||[]).some(n=>n&&n.querySelector&&n.querySelector('.rvwrap,.cov'))}
/* jsPDF: after pagination. Adds the heading only when the page still fits; if it would not fit, the last block moves to the next page. */
function diaryApplyJs(pages,meta){if(!meta||!diaryHeadHTML(meta))return;
  /* pages hold detached nodes: attach each page to a measuring host (same classes as the real pdf page) before inserting / measuring */
  const host=document.createElement('div');host.className='pdfpage fsheet';host.style.cssText='position:absolute;left:-14000px;top:0;width:794px;';document.body.appendChild(host);
  try{
  for(let i=0;i<pages.length;i++){const kids=pages[i];
    if(!kids||!kids.length||!diaryHasPhotos(kids)||diaryIsSpecial(kids))continue;
    if(kids[0]&&kids[0].classList&&kids[0].classList.contains('diary-h'))continue;
    const t=document.createElement('div');t.innerHTML=diaryHeadHTML(meta);const h=t.firstChild;
    host.replaceChildren(...kids);host.insertBefore(h,host.firstChild);kids.unshift(h)}
  }catch(err){console.warn('diary',err)}
  host.remove()}
async function htmlToPdf(html,title,prog,meta){if(meta)html=formalHTML(html,meta);
  await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))])}catch(e){}
  const W=794,CONTENT_MM=PDF_PAGE.contentMm,PAGE_H=Math.floor(CONTENT_MM*W/190),MM=190/W;
  const packPage1Core=sh=>{const lh=sh.querySelector(':scope>.lh');if(!lh)return;
    const core=[];let on=false;
    for(const k of [...sh.children]){
      const isCore=k===lh||k.classList.contains('rp-tbl')||(k.tagName==='TABLE'&&k.classList.contains('rp-tbl'))||k.classList.contains('lv-pdf')||k.classList.contains('ewt-wrap');
      const isBadge=on&&!isCore&&!k.querySelector('.ba-ph,.rg-box,.rs-tbl,.teamblk')&&(k.querySelector('.badge,.mwb')||k.classList.contains('kindb'));
      if(isCore||isBadge){on=true;core.push(k);if(k.classList.contains('ewt-wrap'))break}
      else if(on)break}
    if(core.length<2)return;const wrap=document.createElement('div');wrap.className='p1core';core[0].parentNode.insertBefore(wrap,core[0]);core.forEach(n=>wrap.appendChild(n))};
  const fitPdfPageWidth=(el,WW)=>{if(!el)return;el.style.boxSizing='border-box';el.style.width=WW+'px';el.style.maxWidth=WW+'px';el.style.minWidth='0';el.style.overflowX='hidden';
    el.querySelectorAll('.p1core,.lh,.rp-tbl,.lv-pdf,.ewt-wrap,.ewt-block,.rs-pdf,.rs-tbl').forEach(n=>{n.style.maxWidth='100%';n.style.minWidth='0';n.style.boxSizing='border-box';if(n.tagName==='TABLE'){n.style.tableLayout='fixed';n.style.width='100%'}})};
  const sheet=document.createElement('div');sheet.className='pdfpage'+(meta?' fsheet':'');sheet.innerHTML=html;document.body.appendChild(sheet);packPage1Core(sheet);fitPdfPageWidth(sheet,W);
  await Promise.race([Promise.all([...sheet.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0)),new Promise(r=>setTimeout(r,20000))]);
  packPhotoRows(sheet);
  fitWrappedPhotoLabels(sheet);
  containRasterImgs(sheet);
  keepFittedPhotoLabels(sheet);
  coverRasterImgs(sheet);
  hoistRsPdf(sheet);
  balanceRouteSummary(sheet,PAGE_H,W);
  // split blocks taller than a page: group their children into page-sized chunks, each wrapped in a shallow copy of the parent
  const LIM=PAGE_H*0.98, FIT=0.92, LIM0=LIM;
  const hd=c=>c.classList.contains('rp-sub')||c.classList.contains('ba-cat-h')||c.classList.contains('ewt-h')||c.classList.contains('rv-h')||c.classList.contains('rv-sub')||c.classList.contains('rs-note')||c.classList.contains('rg-head')||c.classList.contains('rg-sh')||c.classList.contains('sw-head')||c.classList.contains('wk-pack')||c.classList.contains('wk-crewbox')||c.classList.contains('rg-miss-h')||c.classList.contains('rg-banner')||/^H[1-4]$/.test(c.tagName);const isHead=el=>hd(el)||(el.children.length>0&&el.children.length<=2&&[...el.children].every(hd));
  const outerH=el=>{const cs=getComputedStyle(el);return el.getBoundingClientRect().height+(parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0)};
  const spanH=(a,b)=>!a||!b?0:(b.offsetTop+b.offsetHeight)-a.offsetTop;
  /* v125: pages holding night-photo place/dumping/Before-After lines or the PEMSR table keep a safe margin (diary header + 24px) – older layouts unchanged */
  const V125M=72,v125Has=kids=>(kids||[]).some(k=>k&&k.nodeType===1&&(k.matches('.np-cap,.pm-pdf')||!!k.querySelector('.np-cap,.pm-pdf'))),LIMP=kids=>v125Has(kids)?PAGE_H-V125M:PAGE_H;
  const splitTable=(table,lim)=>{lim=lim||LIM;if(table.offsetHeight<=lim||!table.rows||table.rows.length<3)return [table];
    const rows=[...table.rows];const headRows=[],bodyRows=[];
    rows.forEach((r,i)=>{if(r.parentElement&&r.parentElement.tagName==='THEAD'||i===0&&[...r.cells].every(c=>c.tagName==='TH'))headRows.push(r);else bodyRows.push(r)});
    if(!bodyRows.length)return [table];
    const headH=headRows.reduce((n,r)=>n+outerH(r),0),shell=Math.max(0,table.offsetHeight-rows.reduce((n,r)=>n+outerH(r),0));
    const chunks=[];let cur=[],acc=shell+headH;
    for(const r of bodyRows){const h=outerH(r);if(cur.length&&acc+h>lim){chunks.push(cur);cur=[r];acc=shell+headH+h}else{cur.push(r);acc+=h}}
    if(cur.length)chunks.push(cur);if(chunks.length<=1)return [table];
    return chunks.map(ch=>{const w=table.cloneNode(false);
      if(headRows.length){const hdEl=document.createElement('thead');headRows.forEach(r=>hdEl.appendChild(r.cloneNode(true)));w.appendChild(hdEl)}
      const tb=document.createElement('tbody');ch.forEach(r=>tb.appendChild(r));w.appendChild(tb);return w})};
  const split=(el,firstLim)=>{const LIM=v125Has([el])?Math.min(LIM0,PAGE_H-V125M):LIM0;/* v125 safe margin */if(el.tagName==='TABLE')return splitTable(el);
    /* v92: with every category and many work items ticked the first-page core (heading, details, work lists) can be taller than a page:
       the work-list wrapper then leaves the core and is paginated block by block (a block is never cut). */
    if(el.classList&&el.classList.contains('p1core')&&el.offsetHeight>LIM){const w=el.querySelector(':scope>.ewt-wrap');
      if(w){const parts=split(w);if(parts[0]===w)el.removeChild(w);else w.remove();const core=el.cloneNode(false);while(el.firstChild)core.appendChild(el.firstChild);return [core,...parts]}}
    if(el.classList&&(el.classList.contains('endwrap')||el.classList.contains('endfoot')||el.classList.contains('pdfmotto')||el.classList.contains('sigblk')||el.classList.contains('qrwrap')||el.classList.contains('mwbox')||el.classList.contains('teamblk')||el.classList.contains('ewt-block')||(el.classList.contains('ewt-wrap')&&el.offsetHeight<=LIM)||el.classList.contains('p1core')||el.classList.contains('rm-block')||el.classList.contains('ba-row')||el.classList.contains('ba-ph')||el.classList.contains('rs-pdf')||el.classList.contains('lv-pdf')||el.classList.contains('rp-sum')||el.classList.contains('cov')))return [el];
    if(el.offsetHeight<=(firstLim||LIM)||!el.children.length||/^(IMG|FIGURE|UL)$/.test(el.tagName))return [el];
    const kids=[...el.children].map(k=>({k,h:outerH(k)}));if(getComputedStyle(el).display==='grid'){const gap=parseFloat(getComputedStyle(el).rowGap)||0;let row=null;for(const x of kids){if(row&&Math.abs(x.k.offsetTop-row.k.offsetTop)<2){row.h=Math.max(row.h,x.h+gap);x.h=0}else{x.h+=gap;row=x}}}const shellPad=el.offsetHeight-kids.reduce((n,x)=>n+x.h,0);
    const chunks=[];let cur=[],acc=Math.max(0,shellPad),LM=firstLim||LIM,firstAcc=-1;
    /* v92: a table (or a heading + table wrapper) that fits a page on its own but not together with the heading kept in front of it
       is split by rows, so no row can hang below the page (e.g. a long 'places not visited' list under the route heading). */
    const bigTbl=(k,cH)=>{const t=k.tagName==='TABLE'?k:[...(k.children||[])].find(c=>c.tagName==='TABLE');if(!t||!t.rows||t.rows.length<3)return null;
      const sib=k===t?[]:[...k.children].filter(c=>c!==t);const pre=sib.reduce((n,c)=>n+outerH(c),0);
      const wrapShell=k===t?0:Math.max(0,k.offsetHeight-[...k.children].reduce((n,c)=>n+outerH(c),0));
      const lim=Math.max(LIM*0.4,LIM-cH-pre-wrapShell-8);const tp=splitTable(t,lim);if(tp.length<2)return null;
      if(k===t)return tp;
      return tp.map((piece,i)=>{const w=k.cloneNode(false);sib.forEach(c=>w.appendChild(i===0?c:c.cloneNode(true)));w.appendChild(piece);return w})};
    for(const x of kids){
      if(x.h<=LIM&&cur.length){let hdH=0,hi=cur.length-1;while(hi>=0&&isHead(cur[hi])){hdH+=outerH(cur[hi]);hi--}
        if(x.h+hdH+Math.max(0,shellPad)>LIM&&acc+x.h>LM){const parts=bigTbl(x.k,hdH);
          if(parts){const carry=[];while(cur.length&&isHead(cur[cur.length-1]))carry.unshift(cur.pop());
            if(cur.length){chunks.push(cur);if(firstAcc<0)firstAcc=acc-hdH;LM=LIM}
            parts.forEach((piece,pi)=>chunks.push(pi===0&&carry.length?[...carry,piece]:[piece]));cur=[];acc=Math.max(0,shellPad);continue}}}
      if(x.h>LIM){if(cur.length&&!firstLim&&x.k.tagName!=='TABLE'&&LIM-acc>=PAGE_H*0.3){const fp=split(x.k,LIM-acc-6);if(fp&&fp.length>1){fp.forEach((piece,pi)=>{if(pi===0){cur.push(piece);chunks.push(cur);cur=[]}else chunks.push([piece])});acc=Math.max(0,shellPad);continue}}
      const carry=[];if(x.k.tagName==='TABLE')while(cur.length&&isHead(cur[cur.length-1]))carry.unshift(cur.pop());if(cur.length){chunks.push(cur);if(firstAcc<0)firstAcc=acc;LM=LIM}cur=[];acc=Math.max(0,shellPad);const cH=carry.reduce((n,c)=>n+outerH(c),0);const parts=x.k.tagName==='TABLE'&&carry.length?splitTable(x.k,Math.max(LIM*0.5,LIM-cH)):split(x.k);parts.forEach((piece,pi)=>chunks.push(pi===0&&carry.length?[...carry,piece]:[piece]));continue}
      if(acc+x.h>LM&&cur.length){const carry=[];while(cur.length&&isHead(cur[cur.length-1]))carry.unshift(cur.pop());if(cur.length){chunks.push(cur);if(firstAcc<0)firstAcc=acc-carry.reduce((n,c)=>n+outerH(c),0);LM=LIM}cur=carry;acc=Math.max(0,shellPad)+carry.reduce((n,c)=>n+outerH(c),0)}cur.push(x.k);acc+=x.h}
    if(cur.length){chunks.push(cur);if(firstAcc<0)firstAcc=acc}
    if(firstLim&&(firstAcc<0||firstAcc>firstLim||chunks.length<2))return null;
    return chunks.map(ch=>{const w=el.cloneNode(false);ch.forEach(n=>w.appendChild(n));return w})};
  const paginate=sh=>{for(const el of [...sh.children]){const parts=split(el);if(parts.length>1||parts[0]!==el){const f=document.createDocumentFragment();parts.forEach(x=>f.appendChild(x));el.replaceWith(f)}}
    const items=[...sh.children];const pages=[];let cur=[],start=0;
    for(const it of items){const top=it.offsetTop,bot=top+it.offsetHeight;if(!cur.length){cur=[it];start=top;continue}
      if(it.classList&&it.classList.contains('rs-pdf')){pages.push(cur);cur=[it];start=top;continue}
      const h=bot-start,lp=LIMP([...cur,it]);
      if(h>lp){
        /* allow a tiny overflow (later scaled to fit); never keep enough overflow to slice mid-content */
        if(lp===PAGE_H&&h<=PAGE_H*1.02){cur.push(it);continue}
        const carry=[];while(cur.length>1&&isHead(cur[cur.length-1]))carry.unshift(cur.pop());pages.push(cur);cur=[...carry,it];start=(carry[0]||it).offsetTop}else cur.push(it)}
    if(cur.length)pages.push(cur);return pages};
  /* officers' evaluation: own page when possible, immediately before the final QR+signature page.
     Review may share that last page only when both fit without crowding. */
  const rvEl=sheet.querySelector(':scope>.rvwrap');let rvSheet=null;
  if(rvEl){rvSheet=document.createElement('div');rvSheet.className=sheet.className;while(rvEl.firstChild)rvSheet.appendChild(rvEl.firstChild);rvEl.remove();
    [...rvSheet.querySelectorAll('.rvwrap')].forEach(w=>{while(w.firstChild)w.parentNode.insertBefore(w.firstChild,w);w.remove()});
    document.body.appendChild(rvSheet)}
  const endEl=sheet.querySelector(':scope>.endwrap');let endSheet=null;
  if(endEl){endSheet=document.createElement('div');endSheet.className=sheet.className;endSheet.appendChild(endEl);document.body.appendChild(endSheet)}
  else {const qrEl=sheet.querySelector(':scope>.qrwrap'),sgEl=sheet.querySelector(':scope>.sigblk');
    if(qrEl||sgEl){endSheet=document.createElement('div');endSheet.className=sheet.className;const wrap=document.createElement('div');wrap.className='endwrap';if(qrEl)wrap.appendChild(qrEl);if(sgEl)wrap.appendChild(sgEl);endSheet.appendChild(wrap);document.body.appendChild(endSheet)}}
  const covEl=sheet.querySelector(':scope>.cov');if(covEl)covEl.remove()
  const pages=paginate(sheet);
  /* fold a trailing almost-empty leftover (e.g. a credit line) back into the previous content page */
  while(pages.length>=2){const last=pages[pages.length-1];if(!last.length){pages.pop();continue}
    const prev=pages[pages.length-2];if(!prev.length)break;
    const lastH=spanH(last[0],last[last.length-1]),prevH=spanH(prev[0],prev[prev.length-1]);
    const fitsW=prevH+lastH+8<=PAGE_H,tight=lastH<=PAGE_H*0.12&&prevH+lastH+8<=PAGE_H*1.1;/* v89: a nearly empty last page (a heading + one line) joins the previous page, scaled slightly */
    if(lastH>PAGE_H*0.22||(!fitsW&&!tight))break;
    pages[pages.length-2]=prev.concat(last);pages.pop()}
  /* Keep the Team block on its own page immediately before the before/after section (including when both sit inside a .dr-e / .rp-e wrapper). */
  {const isBaEl=el=>el&&el.classList&&!el.classList.contains('teamblk')&&!el.classList.contains('team-row')&&(el.classList.contains('ba-pack')||el.classList.contains('ba-cat')||el.classList.contains('ba-cat-h')||el.classList.contains('ba-row')||el.classList.contains('rp-ph')||(el.classList.contains('rp-sub')&&/മുമ്പ്|ശേഷം|Before|After|ഇപ്പോഴത്തെ അവസ്ഥ|Present status|പ്രവർത്തന പുരോഗതി|Work in progress|ശുചീകരണ|Cleaning/.test(el.textContent||'')));
    const hasTeam=el=>el&&(el.classList.contains('teamblk')||!!el.querySelector?.('.teamblk'));
    const hasBa=el=>el&&(isBaEl(el)||[...el.querySelectorAll('.rp-sub,.ba-row,.rp-ph')].some(isBaEl));
    const splitTeamBa=el=>{if(!el||!el.children||!el.children.length)return [el];
      const kids=[...el.children];const ti=kids.findIndex(hasTeam);const bi=ti>=0?kids.findIndex((c,i)=>i>ti&&hasBa(c)):-1;
      if(ti>=0&&bi>ti){const a=el.cloneNode(false);kids.slice(0,bi).forEach(n=>a.appendChild(n));const b=el.cloneNode(false);kids.slice(bi).forEach(n=>b.appendChild(n));return [a,b]}
      if(ti>=0&&hasBa(kids[ti])){const parts=splitTeamBa(kids[ti]);if(parts.length>1){const a=el.cloneNode(false);kids.slice(0,ti).forEach(n=>a.appendChild(n));a.appendChild(parts[0]);const b=el.cloneNode(false);b.appendChild(parts[1]);kids.slice(ti+1).forEach(n=>b.appendChild(n));return [a,b]}}
      return [el]};
    const out=[];
    for(const kids of pages)out.push(kids.flatMap(splitTeamBa));
    pages.splice(0,pages.length,...out);
    /* Pack the next block into leftover space when it fits. Never cut a block.
       A ba-pack may contribute whole photo rows into the leftover (8-per-page is a maximum). */
    const host=document.createElement('div');host.className=sheet.className;
    host.style.cssText=`position:absolute;left:-14000px;top:0;width:${W}px;`;document.body.appendChild(host);
    const hOf=kids=>{if(!kids||!kids.length)return 0;host.replaceChildren(...kids);return spanH(kids[0],kids[kids.length-1])};
    const packed=[];
    const flat=pages.flat();
    const subText=el=>{if(!el||!el.classList)return '';const h=el.classList.contains('rp-sub')?el:(el.querySelector&&el.querySelector('.rp-sub'));return ((h&&h.textContent)||'').replace(/\s+/g,' ').trim()};
    const lastSub=kids=>{for(let j=kids.length-1;j>=0;j--){const t=subText(kids[j]);if(t)return t}return ''};
    const sameSub=(kids,k)=>!!(k&&k.classList&&k.classList.contains('rp-sub')&&lastSub(kids)===subText(k));
    const packOwnSub=kids=>kids.find(x=>x.classList&&x.classList.contains('rp-sub'));
    for(let i=0;i<flat.length;i++){
      const el=flat[i];
      if(!packed.length){packed.push([el]);continue}
      const last=packed[packed.length-1];
      /* keep a heading with the block that follows it; don't leave a heading alone in leftover space */
      if(el.classList&&el.classList.contains('rs-pdf')){packed.push([el]);continue}
      if(last.some(x=>x.classList&&x.classList.contains('rs-pdf'))){packed.push([el]);continue}
      if(isHead(el)&&i+1<flat.length){
        if(hOf([...last,el,flat[i+1]])<=LIMP([...last,el,flat[i+1]])){last.push(el);continue}
        packed.push([el]);continue}
      if(hOf([...last,el])<=LIMP([...last,el])){last.push(el);continue}
      if(el.classList&&el.classList.contains('ba-pack')){
        const kids=[...el.children];const moved=[];
        for(const k of kids){if(sameSub(last,k))continue;if(hOf([...last,...moved,k])<=LIMP([...last,...moved,k,el]))moved.push(k);else break}
        if(moved.some(n=>n.classList&&n.classList.contains('ba-row'))){
          const remain=kids.filter(k=>!moved.includes(k));
          const a=el.cloneNode(false);moved.forEach(n=>a.appendChild(n));last.push(a);
          if(remain.length){
            const b=el.cloneNode(false);
            if(remain[0]&&remain[0].classList&&!remain[0].classList.contains('rp-sub')){
              const hd=packOwnSub(moved)||packOwnSub(kids);
              if(hd)b.appendChild(hd.cloneNode(true))}
            remain.forEach(n=>b.appendChild(n));packed.push([b])}
        }else{kids.forEach(n=>el.appendChild(n));packed.push([el])}
        continue}
      packed.push([el])}
    pages.splice(0,pages.length,...packed);
    /* second pass: peel whole ba-rows from the next page into leftover space */
    for(let i=0;i<pages.length-1;i++){
      const next=pages[i+1];if(!next.length)continue;
      const pack=next[0];
      if(!(pack.classList&&pack.classList.contains('ba-pack')))continue;
      const kids=[...pack.children];const moved=[];
      for(const k of kids){if(sameSub(pages[i],k))continue;if(hOf([...pages[i],...moved,k])<=LIMP([...pages[i],...moved,k,pack]))moved.push(k);else break}
      if(!moved.some(n=>n.classList&&n.classList.contains('ba-row'))){
        kids.forEach(n=>pack.appendChild(n));continue}
      const remain=kids.filter(k=>!moved.includes(k));
      const a=pack.cloneNode(false);moved.forEach(n=>a.appendChild(n));pages[i].push(a);
      if(remain.length){
        const b=pack.cloneNode(false);
        if(remain[0]&&remain[0].classList&&!remain[0].classList.contains('rp-sub')){
          const hd2=packOwnSub(moved)||packOwnSub(kids);
          if(hd2)b.appendChild(hd2.cloneNode(true))}
        remain.forEach(n=>b.appendChild(n));
        next[0]=b;
      }else next.shift();
      if(!next.length)pages.splice(i+1,1),i--;
    }
    host.replaceChildren();host.remove()}
  if(covEl)pages.unshift([covEl]);
  const finalKids=endSheet?[...endSheet.children]:[];
  const endH=endSheet?endSheet.offsetHeight:0;
  if(rvSheet){const kids=[...rvSheet.children];
    /* Keep the whole Officers' evaluation + dignity statement on ONE unsplittable page (scale later if slightly tall). */
    if(kids.length)pages.push(kids);
    if(finalKids.length)pages.push(finalKids)}
  else if(finalKids.length)pages.push(finalKids);
  diaryApplyJs(pages,meta);
  const parkImgs=el=>{if(!el||!el.querySelectorAll)return;for(const img of el.querySelectorAll('img')){if(!img.dataset.pdfsrc){const s=img.getAttribute('src')||'';if(s&&s!=='about:blank')img.dataset.pdfsrc=s}img.removeAttribute('src');try{img.removeAttribute('src')}catch(e){}}};
  const wakeImgs=async el=>{const imgs=[...el.querySelectorAll('img')];for(const img of imgs){const s=img.dataset.pdfsrc;if(s)img.src=s}
    await Promise.race([Promise.all(imgs.map(i=>i.decode?i.decode().catch(()=>{}):0)),new Promise(r=>setTimeout(r,8000))])};
  for(const kids of pages)kids.forEach(parkImgs);
  sheet.remove();
  const IJ=imgJob;imgJob=null;if(IJ){IJ.meta=meta;IJ.title=title;IJ.n=pages.length}
  const {jsPDF}=window.jspdf;const pdf=IJ?{__img:true}:new jsPDF({unit:'mm',format:'a4',compress:true});if(pdfRecNext&&!IJ){pdfRecNext=false;pdfRecord(pdf)}
  const releaseCv=cv=>{try{if(cv){cv.width=0;cv.height=0}}catch(e){}};
  const pageInfo=[];
  for(let i=0;i<pages.length;i++){prog(true,IJ?`ചിത്രങ്ങൾ തയ്യാറാക്കുന്നു… പേജ് ${i+1} / ${pages.length} (Creating images)`:`PDF തയ്യാറാക്കുന്നു… ${i+1}/${pages.length} പേജ് (Creating PDF)`,(i+.3)/pages.length);
    const pg=document.createElement('div');pg.className='pdfpage'+(meta?' fsheet':'');pages[i].forEach(n=>pg.appendChild(n));document.body.appendChild(pg);
    await wakeImgs(pg);
    fitPdfPageWidth(pg,W);
    const pr=pg.getBoundingClientRect();
    const blockSel='.p1core,.lh,.rp-tbl,.lv-pdf,.ewt-wrap,.ewt-block,.rs-pdf,.rs-tbl,.rg-official';
    const overflow=Math.max(0,pg.scrollWidth-Math.max(pg.clientWidth,W),...[...pg.querySelectorAll(blockSel)].map(el=>{const r=el.getBoundingClientRect();return (r.right-pr.left)-(pr.width)}));
    const ewtEl=pg.querySelector('.ewt-wrap,.ewt-block');
    const ewtBottom=ewtEl?(ewtEl.getBoundingClientRect().bottom-pr.top):0;
    const ewtComplete=!ewtEl||(ewtBottom<=Math.max(pr.height,PAGE_H)+1&&ewtEl.getBoundingClientRect().top-pr.top>=-1);
    pdf.__missRows=(pdf.__missRows||0)+pg.querySelectorAll('.rg-mtbl tbody tr').length;
    pageInfo.push({i,txt:(pg.innerText||pg.textContent||'').replace(/\s+/g,' ').trim(),rs:!!pg.querySelector('.rs-pdf'),rows:pg.querySelectorAll('.rs-tbl tbody tr').length,title:(pg.querySelector('.rs-title')?.textContent||'').replace(/\s+/g,' ').trim(),cont:!!(pg.querySelector('.rs-title.rs-cont')||/തുടരുന്നു/.test(pg.querySelector('.rs-title')?.textContent||'')),thead:!!pg.querySelector('.rs-tbl thead'),h:Math.ceil(pg.scrollHeight||pr.height||0),swEmpty:!![...pg.querySelectorAll('.sw-sec')].some(s=>/ഫോട്ടോ ഇല്ല/.test(s.textContent||'')),official:!!pg.querySelector('.rg-official'),sh:pg.querySelectorAll('.rg-sh,.rs-sh').length,shOrphan:[...pg.querySelectorAll('.rg-sh,.rs-sh')].some(h=>{const n=h.nextElementSibling;return !n||!(n.matches('.rg-row,.rg-grid,.rs-tbl')||n.querySelector('.rg-cell,tr'))}),rgcells:pg.querySelectorAll('.rg-cell').length,leave:!!pg.querySelector('.lv-pdf'),ewt:!!pg.querySelector('.ewt-block'),dbg:window.__pdfDbg?{PAGE_H,LIM,kids:(()=>{const t0=pg.getBoundingClientRect().top;return [...pg.children].flatMap(c=>[((c.className||c.tagName)+'').slice(0,28)+':'+Math.round(c.getBoundingClientRect().top-t0)+'-'+Math.round(c.getBoundingClientRect().bottom-t0)].concat(window.__pdfDbg==='deep'?[...c.children].map(g=>'   >'+((g.className||g.tagName)+'').slice(0,24)+':'+Math.round(g.getBoundingClientRect().top-t0)+'-'+Math.round(g.getBoundingClientRect().bottom-t0)):[]))})()}:undefined,overflow:Math.ceil(overflow),cuts:(()=>{try{const t0=pg.getBoundingClientRect().top;return [...pg.querySelectorAll('tr,figure,.lv-pdf-r,.ewt-block,.rg-miss-h,.rp-sub,.rg-sh')].filter(b=>b.getBoundingClientRect().bottom-t0>PAGE_H*1.02+2).map(b=>(b.className||b.tagName)+':'+(b.textContent||'').replace(/\s+/g,' ').slice(0,40))}catch(e){return []}})(),lastHead:(()=>{try{let n=pg;while(n.lastElementChild)n=n.lastElementChild;for(;n&&n!==pg;n=n.parentElement)if(n.matches&&n.matches('.rp-sub,.rg-sh,.rg-miss-h,.ewt-h,.rs-title,.rs-h'))return (n.textContent||'').replace(/\s+/g,' ').slice(0,40)}catch(e){}return ''})(),pageW:Math.round(pr.width||W),ewtBottom:Math.ceil(ewtBottom),ewtComplete,p1core:!!pg.querySelector('.p1core')});
    if(pg.firstElementChild){const firstM=parseFloat(getComputedStyle(pg.firstElementChild).marginTop)||0;pg.firstElementChild.style.marginTop='0'}
    const onlyEnd=!!pg.querySelector('.endwrap')&&!pg.querySelector('.rvwrap,.rv-h,.cov,.lh,.rp-e,.dr-e');
    if(onlyEnd){pg.style.minHeight=PAGE_H+'px';pg.style.display='flex';pg.style.flexDirection='column';const ew=pg.querySelector('.endwrap');if(ew){ew.style.flex='1';ew.style.display='flex';ew.style.flexDirection='column';ew.style.justifyContent='space-between';ew.style.minHeight='0'}}
    const onlyRv=!!pg.querySelector('.rv-h,.rv-sub,.rv-of,.pdfmotto')&&!pg.querySelector('.endwrap,.cov,.lh,.rp-e,.dr-e,.qrwrap');
    if(onlyRv){const mot=pg.querySelector('.pdfmotto');pg.style.display='flex';pg.style.flexDirection='column';
      if(mot)mot.style.marginTop='0px';
      const nat=Math.ceil(pg.scrollHeight||pg.getBoundingClientRect().height);
      if(nat<=PAGE_H){pg.style.minHeight=PAGE_H+'px';if(mot)mot.style.marginTop=Math.max(8,PAGE_H-nat)+'px'}
      else if(mot)mot.style.marginTop='8px'}
    /* Raster one page at a time. Text pages stay at 3x for Malayalam; photo-heavy PDFs start at 2x (~200 DPI) and fall back to 1.5 if memory is tight. */
    const hasPh=!!pg.querySelector('.dr-ph img,.rp-ph img,.dr-fb img,img.fbph,.ba-ph img,.ba-pack img,.teamblk img,.rg-box img,.sw-pack img'),Q=hasPh?0.94:0.92;/* v110 (t408u): higher JPEG quality so small headings stay crisp */
    const prefer=3;/* v98: photo pages at 3x too (were 2.2x) – stamps stay readable when zoomed */
    const tryScales=[...new Set([prefer,2.2,2,1.5])].filter(s=>s<=prefer);
    let cv=null,S=prefer,lastErr=null;
    for(const sc of tryScales){try{cv=await window.html2canvas(pg,{scale:sc,ignoreElements:h2cIgnore(pg),backgroundColor:'#ffffff',useCORS:true,logging:false,windowWidth:Math.max(1024,W+80),windowHeight:Math.max(1400,Math.ceil(Math.max(PAGE_H,pg.scrollHeight))+240),width:W,onclone:(doc,el)=>{fixCloneColors(doc);const page=el||doc.querySelector('.pdfpage');if(page){page.style.left='0';page.style.width=W+'px';page.style.maxWidth=W+'px';page.style.overflowX='hidden'}}});S=sc;lastErr=null;break}catch(err){lastErr=err;console.warn('html2canvas scale',sc,err)}}
    if(!cv)throw lastErr||new Error('PDF page render failed');
    const linkHits=(()=>{const hits=[];if(!meta)return hits;const pr=pg.getBoundingClientRect();
      const box=(el,url,kind)=>{if(!el||!url||!isAscii(url))return;const r=el.getBoundingClientRect();const x=r.left-pr.left,y=r.top-pr.top,w=r.width,h=r.height;if(w>=4&&h>=4)hits.push({url,x,y,w,h,kind:kind||'qr'})};
      pg.querySelectorAll('.qr-card.qr-off img.doc-qr').forEach(el=>box(el,meta.officerUrl,'qr'));
      pg.querySelectorAll('.qr-card.qr-pub img.doc-qr').forEach(el=>box(el,meta.publicUrl,'qr'));
      pg.querySelectorAll('.qr-linkrow.qr-off .qr-url').forEach(el=>box(el,meta.officerUrl,'text'));
      pg.querySelectorAll('.qr-linkrow.qr-pub .qr-url').forEach(el=>box(el,meta.publicUrl,'text'));
      return hits})();
    pg.remove();
    let hmm=cv.height/S*MM;
    const putLinks=(wmm,hmm2,srcY=0,srcH=null)=>{if(!linkHits.length)return;
      const cssW=cv.width/S,cssH=srcH!=null?srcH:cv.height/S;if(!cssW||!cssH)return;
      const ox=10+(190-wmm)/2,oy=10,sx=wmm/cssW,sy=hmm2/cssH,y0=srcY,y1=srcY+cssH,pad=0.6;
      for(const ht of linkHits){const top=ht.y,bot=ht.y+ht.h;if(bot<=y0+0.5||top>=y1-0.5)continue;
        const yy=Math.max(top,y0),hh=Math.min(bot,y1)-yy;
        const x=ox+ht.x*sx,y=oy+(yy-y0)*sy,w=ht.w*sx,h=Math.max(hh*sy,3);
        if(ht.kind==='text'){
          const shown=prettyLink(ht.url);
          try{pdf.setFont('courier','normal');let fs=8.2;pdf.setFontSize(fs);
            const maxw=Math.max(w-2.2,10);
            while(fs>5.2&&pdf.getTextWidth(shown)>maxw){fs-=0.15;pdf.setFontSize(fs)}
            pdf.setTextColor(17,17,17);
            pdf.text(shown,x+1.1,y+h/2,{baseline:'middle'})}catch(e){}}
        try{pdf.link(x-pad,y-pad,w+pad*2,h+pad*2,{url:ht.url})}catch(e){}}
    };
    const add=(im,wmm,hmm2)=>{pdf.addImage(im.data,im.fmt,10+(190-wmm)/2,10,wmm,hmm2,undefined,'FAST');putLinks(wmm,hmm2)};
    if(hmm<=0.8){/* skip nearly empty raster leftover */}
    else if(IJ){const fit=hmm<=CONTENT_MM+0.4,wmm=fit?190:190*(CONTENT_MM+0.4)/hmm,hm=fit?hmm:CONTENT_MM+0.4;await imgJobPage(IJ,cv,wmm,hm,linkHits)}
    else if(hmm<=CONTENT_MM+0.4){if(i)pdf.addPage();const im=pageImg(cv,hasPh,Q);add(im,190,hmm)}
    else{/* scale the whole page to fit — never slice mid-text or mid-photo */
      if(i)pdf.addPage();const sc=(CONTENT_MM+0.4)/hmm,im=pageImg(cv,hasPh,Q);add(im,190*sc,CONTENT_MM+0.4)}
    releaseCv(cv);pg.querySelectorAll('img').forEach(parkImgs);pg.remove();await new Promise(r=>setTimeout(r,0))}

  sheet.remove();rvSheet?.remove();endSheet?.remove();
  if(IJ){await imgJobDone(IJ);pdf.__pages=pageInfo;pdf.__pageH=PAGE_H;pdf.__files=IJ.out;return pdf}
  const n=pdf.getNumberOfPages();
  for(let i=1;i<=n;i++){pdf.setPage(i);
    if(meta){pdf.addImage(footCanvas(meta,i,n),'PNG',10,PDF_PAGE.footY,190,190*PDF_PAGE.footH/PDF_PAGE.footW,undefined,'FAST');
      if(i>1)pdf.addImage(textCanvas({l:'ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം',r:noEmoji(meta.titleMl),top:true},718,22),'PNG',10,2.2,190,190*22/718,undefined,'FAST')}
    else{pdf.setFontSize(10);pdf.setTextColor(17);pdf.text(`Bhadram Ee Bhoomi - Daily Cleaning  |  ${title}  |  ${i}/${n}`,105,290,{align:'center'});pdf.addImage(diaryFootCanvas(),'PNG',10,292.6,190,190*12/718,undefined,'FAST')}}
  pdf.__pages=pageInfo;pdf.__pageH=PAGE_H;return pdf}
/* ---------- v97: save as A4 images – one image per PDF page, drawn from the very same page rasters, footer and header the jsPDF gets ---------- */
let pdfRecNext=false;
/* ---------- v98 (t367u): A4 images drawn straight from each page raster while the page is made – no PDF first, no JPEG decode/re-encode, 1:1 pixels ---------- */
let imgJob=null;
const IMG_K=3*794/190;/* px per mm = the 3x page raster's own density (12.54 px/mm, about 318 dpi) -> A4 2633x3724 */
function h2cIgnore(pg){/* html2canvas clones the whole app document for every page; only the page, its ancestors and the styles are needed */
  const keep=new Set();for(let a=pg;a;a=a.parentElement)keep.add(a);
  return n=>{if(keep.has(n)||pg.contains(n))return false;const t=n.tagName;if(t==='HEAD'||t==='STYLE'||t==='LINK'||t==='META'||t==='TITLE')return false;if(n.closest&&n.closest('head'))return false;return true}}
function newImgJob(base,prog){return {base,prog,out:[],n:0,meta:null,title:''}}
function imgPageDecor(x,IJ,idx,n){const k=IMG_K,meta=IJ.meta;
  if(meta){x.save();x.translate(10*k,PDF_PAGE.footY*k);x.scale(190*k/PDF_PAGE.footW,190*k/PDF_PAGE.footW);footDraw(x,meta,idx,n);x.restore();
    if(idx>1){x.save();x.translate(10*k,2.2*k);x.scale(190*k/718,190*k/718);textDraw(x,{l:'ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം',r:noEmoji(meta.titleMl),top:true},718,22);x.restore()}}
  else{x.save();x.fillStyle='#111';x.font=`${10*0.3528*k}px Helvetica,Arial,sans-serif`;x.textAlign='center';x.textBaseline='alphabetic';x.fillText(`Bhadram Ee Bhoomi - Daily Cleaning  |  ${IJ.title}  |  ${idx}/${n}`,105*k,290*k);x.restore();
    x.save();x.translate(10*k,292.6*k);x.scale(190*k/718,190*k/718);x.fillStyle='#fff';x.fillRect(0,0,718,12);diaryFootLine(x,718,6);x.restore()}}
async function imgJobPage(IJ,cv,wmm,hmm,links){const k=IMG_K;const c=document.createElement('canvas');c.width=Math.round(210*k);c.height=Math.round(297*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  const ox=10+(190-wmm)/2;x.drawImage(cv,0,0,cv.width,cv.height,ox*k,10*k,wmm*k,hmm*k);
  if(links&&links.length){const sx=wmm/794;/* the link text the PDF prints over the QR link rows */
    for(const ht of links){if(ht.kind!=='text')continue;const shown=prettyLink(ht.url);const lx=(ox+ht.x*sx)*k,ly=(10+ht.y*sx)*k,lw=ht.w*sx*k,lh=ht.h*sx*k;
      let fs=8.2;x.font=`${fs*0.3528*k}px "Courier New",Courier,monospace`;while(fs>5.2&&x.measureText(shown).width>Math.max(lw-2.2*k,10*k)){fs-=0.15;x.font=`${fs*0.3528*k}px "Courier New",Courier,monospace`}
      x.fillStyle='#111';x.textBaseline='middle';x.textAlign='left';x.fillText(shown,lx+1.1*k,ly+lh/2)}}
  const idx=IJ.out.length+1;imgPageDecor(x,IJ,idx,IJ.n);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));
  IJ.out.push({blob,idx});c.width=c.height=0;await new Promise(r=>setTimeout(r,0))}
async function imgJobDone(IJ){const n=IJ.out.length;
  if(n!==IJ.n){/* a nearly empty leftover was skipped: redraw only the header/footer bands so the page total is right */
    for(const o of IJ.out){const bm=await createImageBitmap(o.blob);const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const x=c.getContext('2d');x.drawImage(bm,0,0);bm.close();
      x.fillStyle='#fff';x.fillRect(0,PDF_PAGE.footY*IMG_K-2,c.width,c.height);if(o.idx>1)x.fillRect(0,0,c.width,10*IMG_K-2);imgPageDecor(x,IJ,o.idx,n);o.blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));c.width=c.height=0}}
  IJ.out=IJ.out.map(o=>new File([o.blob],`${IJ.base}-page-${pad2(o.idx)}-of-${pad2(n)}.jpg`,{type:'image/jpeg'}));window.__lastImgs=IJ.out}
function pdfRecord(pdf){const pages=[[]];let cur=0;const font={f:'helvetica',s:16,c:'#000'};const B=k=>pdf[k].bind(pdf);
  const oAdd=B('addImage'),oPage=B('addPage'),oSet=B('setPage'),oText=B('text'),oFs=B('setFontSize'),oFont=B('setFont'),oTc=B('setTextColor');
  pdf.addImage=function(d,fmt,x,y,w,h,...r){if(typeof d==='string')pages[cur].push({t:'img',d,x,y,w,h});return oAdd(d,fmt,x,y,w,h,...r)};
  pdf.addPage=function(...a){pages.push([]);cur=pages.length-1;return oPage(...a)};
  pdf.setPage=function(n){cur=Math.max(0,(n|0)-1);return oSet(n)};
  pdf.setFontSize=function(v){font.s=v;return oFs(v)};pdf.setFont=function(f,...r){font.f=f;return oFont(f,...r)};
  pdf.setTextColor=function(r,g,b){font.c=(g==null||typeof r==='string')?(typeof r==='string'?r:`rgb(${r},${r},${r})`):`rgb(${r},${g},${b})`;return oTc(r,g,b)};
  pdf.text=function(t,x,y,o){pages[cur].push({t:'txt',s:String(t),x,y,o:o||{},f:{...font}});return oText(t,x,y,o)};
  pdf.__rec=pages;return pdf}
const pad2=n=>String(n).padStart(2,'0');
async function pdfToImages(pdf,base,prog){const pages=pdf&&pdf.__rec;if(!pages||!pages.length)throw new Error('no pages');
  const load=src=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('image'));im.src=src});
  /* density = the page raster's own px per mm, so the content is copied 1:1 (no resampling); capped at 300 dpi */
  let k=0;{const f=pages[0].find(o=>o.t==='img'&&o.y<=10.5&&o.w>=100);if(f){const im=await load(f.d);k=im.naturalWidth/f.w}}
  k=Math.min(11.82,Math.max(6,k||8.36));const n=pages.length,out=[];
  for(let i=0;i<n;i++){const c=document.createElement('canvas');c.width=Math.round(210*k);c.height=Math.round(297*k);const x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';
    for(const op of pages[i]){if(op.t==='img'){const im=await load(op.d);x.drawImage(im,op.x*k,op.y*k,op.w*k,op.h*k)}
      else{const f=op.f;x.font=`${f.s*0.3528*k}px ${f.f==='courier'?'"Courier New",Courier,monospace':'Helvetica,Arial,sans-serif'}`;x.fillStyle=f.c;
        x.textBaseline=op.o.baseline==='middle'?'middle':'alphabetic';x.textAlign=op.o.align==='center'?'center':op.o.align==='right'?'right':'left';x.fillText(op.s,op.x*k,op.y*k)}}
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));c.width=c.height=0;
    out.push(new File([blob],`${base}-page-${pad2(i+1)}-of-${pad2(n)}.jpg`,{type:'image/jpeg'}));if(prog)prog(true,`ചിത്രം ${i+1} / ${n} (Image)`,0.9+0.1*(i+1)/n);await new Promise(r=>setTimeout(r,0))}
  pdf.__rec=null;window.__lastImgs=out;return out}
const IMG_LABEL='<svg class="ic"><use href="#i-image"/></svg><span>A4 ചിത്രങ്ങളായി സേവ് ചെയ്യുക <small class="en">(Save as A4 images)</small></span>';
function downloadFiles(files){files.forEach((f,i)=>setTimeout(()=>{const u=URL.createObjectURL(f);const a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),120000)},i*450));
  toast(`⬇️ ${files.length} ചിത്രങ്ങൾ ഡൗൺലോഡ് ചെയ്തു (Downloaded ${files.length} images)`,4500)}
/* Android Chrome: share sheet with the files; otherwise (or when sharing is not allowed) one download per page */
async function shareImages(files,btn,label){if(window.__imgSilent)return 'silent';
  if(files.length<=10&&navigator.canShare&&navigator.share&&navigator.canShare({files})){
    try{await navigator.share({files,title:'ഭദ്രം ഈ ഭൂമി – '+(label||'റിപ്പോർട്ട്')+' (A4)'});return 'shared'}
    catch(e){if(e.name==='AbortError')return 'aborted';
      if(e.name==='NotAllowedError'&&btn){const keep=btn.onclick;btn.classList.add('ready');btn.innerHTML='<svg class="ic"><use href="#i-share"/></svg><span>ചിത്രങ്ങൾ തയ്യാർ – ഷെയർ ചെയ്യാൻ തൊടുക <small class="en">(Ready – tap to share)</small></span>';
        btn.onclick=async()=>{btn.classList.remove('ready');btn.innerHTML=IMG_LABEL;btn.onclick=keep;const r=await shareImages(files,null,label);if(r==='failed')downloadFiles(files)};toast('🖼️ ചിത്രങ്ങൾ തയ്യാർ – വീണ്ടും തൊടുക (Tap again to share)',3500);return 'needtap'}
      console.error(e)}}
  downloadFiles(files);return 'downloaded'}
async function buildReportImages(){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  if(!$('#reportOut .rp-h')||reportKey()!==lastReportKey)await makeReport();
  const title=rMode==='day'?`Daily report ${($('#rDate').value||'').split('-').reverse().join('/')}`:`Monthly report ${$('#rMonth').value}`;
  const meta=await fullReportMeta();
  const base=`Bhadram-Ee-Bhoomi-${rMode==='day'?'Daily-Report-'+$('#rDate').value:'Monthly-Report-'+$('#rMonth').value}`;
  imgJob=newImgJob(base,pdfProg);let pdf;try{pdf=await htmlToPdf($('#reportOut').innerHTML,title,pdfProg,meta)}finally{imgJob=null}
  const files=pdf.__files;pdfProg(true,`✅ ${files.length} ചിത്രങ്ങൾ തയ്യാർ (Images ready)`,1);return files}
async function buildEntryImages(id){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const d=await entryData(id);
  const base=`Bhadram-Ee-Bhoomi-Entry-${d.e.date||''}${d.e.time?'-'+String(d.e.time).replace(/[^0-9]/g,''):''}`;
  imgJob=newImgJob(base,detProg);let pdf;try{pdf=await htmlToPdf(d.html,d.title,detProg,d.meta)}finally{imgJob=null}
  const files=pdf.__files;detProg(true,`✅ ${files.length} ചിത്രങ്ങൾ തയ്യാർ (Images ready)`,1);return files}
function downloadPdf(r,msg){const u=URL.createObjectURL(r.blob);const a=document.createElement('a');a.href=u;a.download=r.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast(msg||('⬇️ PDF ഡൗൺലോഡ് ചെയ്തു (Downloaded) – '+r.name),4000)}
async function sharePdf(r,btnSel='#rPdf',kind){
  if(navigator.canShare&&navigator.share&&navigator.canShare({files:[r.file]})){
    try{await navigator.share({files:[r.file],title:'ഭദ്രം ഈ ഭൂമി – '+(kind||(rMode==='day'?'ദിവസ റിപ്പോർട്ട്':'മാസ റിപ്പോർട്ട്')),text:'ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം: '+r.title});return 'shared'}
    catch(e){if(e.name==='AbortError')return 'aborted';if(e.name==='NotAllowedError'){const b=$(btnSel);if(b){b.classList.add('ready');b.innerHTML='<svg class="ic"><use href="#i-share"/></svg><span>PDF തയ്യാർ – ഷെയർ ചെയ്യാൻ തൊടുക <small class="en">(Ready – tap to share)</small></span>'}toast('📄 PDF തയ്യാർ – വീണ്ടും തൊടുക (Tap again to share)',3500);return 'needtap'}console.error(e)}}
  downloadPdf(r);return 'downloaded'}
$('#rPdf').onclick=async()=>{if(pdfBusy)return;
  if(pdfReady&&pdfReady.key===reportKey()){await sharePdf(pdfReady);return}
  pdfBusy=true;const b=$('#rPdf');b.disabled=true;pdfProg(true,'PDF തയ്യാറാക്കുന്നു… (Creating PDF)',0.05);
  try{pdfReady=await buildReportPdf();window.__lastPdf=pdfReady;b.disabled=false;pdfBusy=false;await sharePdf(pdfReady)}
  catch(e){console.error(e);$$('.pdfpage').forEach(x=>x.remove());toast('⚠️ PDF ഉണ്ടാക്കാനായില്ല (PDF failed): '+(e.message||e),5000);pdfProg(false)}
  finally{pdfBusy=false;b.disabled=false;setTimeout(()=>{if(!pdfBusy)pdfProg(false)},4000)}};

$('#rSave').onclick=async()=>{if(pdfBusy)return;
  if(pdfReady&&pdfReady.key===reportKey()){downloadPdf(pdfReady);return}
  pdfBusy=true;const b=$('#rSave');b.disabled=true;pdfProg(true,'PDF തയ്യാറാക്കുന്നു… (Creating PDF)',0.05);
  try{pdfReady=await buildReportPdf();window.__lastPdf=pdfReady;downloadPdf(pdfReady)}
  catch(e){console.error(e);$$('.pdfpage').forEach(x=>x.remove());toast('⚠️ PDF ഉണ്ടാക്കാനായില്ല (PDF failed): '+(e.message||e),5000);pdfProg(false)}
  finally{pdfBusy=false;b.disabled=false;setTimeout(()=>{if(!pdfBusy)pdfProg(false)},4000)}};

$('#rImg').onclick=async()=>{if(pdfBusy)return;pdfBusy=true;const b=$('#rImg');b.disabled=true;pdfProg(true,'ചിത്രങ്ങൾ തയ്യാറാക്കുന്നു… (Creating A4 images)',0.05);
  try{const files=await buildReportImages();b.disabled=false;pdfBusy=false;await shareImages(files,b,rMode==='day'?'ദിവസ റിപ്പോർട്ട്':'മാസ റിപ്പോർട്ട്')}
  catch(e){console.error(e);$$('.pdfpage').forEach(x=>x.remove());toast('⚠️ ചിത്രങ്ങൾ ഉണ്ടാക്കാനായില്ല (Images failed): '+(e.message||e),5000);pdfProg(false)}
  finally{pdfBusy=false;b.disabled=false;setTimeout(()=>{if(!pdfBusy)pdfProg(false)},4000)}};
/* ---------- resident feedback ---------- */
let feedback=[],fbUnsub=null;const phoneCache=new Map();
const starsHTML=r=>`<span class="stars">${'★'.repeat(Math.round(r))}<span class="off">${'★'.repeat(5-Math.round(r))}</span></span>`;
function subscribeFeedback(){fbUnsub&&fbUnsub();
  fbUnsub=onSnapshot(query(collection(db,'feedback'),orderBy('createdAt','desc'),limit(500)),s=>{
    feedback=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));renderFeedback();if($('#v-dash').classList.contains('active'))renderDash()},e=>console.error('feedback',e));unsubs.push(()=>{fbUnsub&&fbUnsub();fbUnsub=null})}
const fbDate=f=>f.createdAt?new Date(f.createdAt.seconds*1000):null;
function fbAgg(list){const m={};list.forEach(f=>{const k=f.placeId;const o=m[k]=m[k]||{placeId:k,name:f.placeName,ward:f.ward,area:f.area,n:0,sum:0,sug:0};o.n++;o.sum+=f.rating;if(f.suggestion)o.sug++});
  return Object.values(m).map(o=>({...o,avg:o.sum/o.n})).sort((a,b)=>a.avg-b.avg)}
function fbDashHTML(){if(!can.staff())return '';const f=$('#dFrom').value,t=$('#dTo').value,a=$('#dArea').value,w=$('#dWard').value;
  const list=feedback.filter(x=>x.status!=='hidden'&&(!a||x.area===a)&&(!w||x.ward===w)).filter(x=>{const d=fbDate(x);if(!d)return true;const s=ymd(d);return s>=f&&s<=t});
  if(!list.length)return `<div class="rp-sub" style="margin-top:0">${ico('msg','sm')}സ്ഥലവാസികളുടെ അഭിപ്രായം <span class="en">(Resident feedback)</span></div><div class="hint">ഈ കാലയളവിൽ ഇല്ല (none in this period)</div>`;
  const avg=list.reduce((s,x)=>s+x.rating,0)/list.length;
  return `<div class="rp-sub" style="margin-top:0">${ico('msg','sm')}സ്ഥലവാസികളുടെ അഭിപ്രായം <span class="en">(Resident feedback)</span> ${starsHTML(avg)} <b>${avg.toFixed(1)}/5</b> <span class="en">(${list.length})</span></div>`+
    fbAgg(list).map(o=>`<div class="wardrow"><div>${esc(o.name)} <span class="en">(${o.n})</span></div><div class="bar"><i style="width:${o.avg*20}%;background:${scoreColor(o.avg*20)}"></i></div><b style="color:${scoreColor(o.avg*20)}">${o.avg.toFixed(1)}★</b></div>`).join('')}
['#fbPlace','#fbShow'].forEach(s=>$(s).addEventListener('change',renderFeedback));
function renderFeedback(){if(!can.staff())return;const sel=$('#fbPlace'),cur=sel.value;
  sel.innerHTML='<option value="">എല്ലാ സ്ഥലങ്ങളും (All places)</option>'+places.map(p=>`<option value="${p.id}">${esc(p.name)}${p.ward?' – '+esc(p.ward):''}</option>`).join('');sel.value=cur;
  const show=$('#fbShow').value;const list=feedback.filter(f=>(!sel.value||f.placeId===sel.value)&&(show==='all'||(f.status||'visible')===show));
  const vis=feedback.filter(f=>f.status!=='hidden'&&(!sel.value||f.placeId===sel.value));
  $('#fbSum').innerHTML=vis.length?`${starsHTML(vis.reduce((s,f)=>s+f.rating,0)/vis.length)} <b>${(vis.reduce((s,f)=>s+f.rating,0)/vis.length).toFixed(1)}/5</b> · ${vis.length} അഭിപ്രായം (feedback) · 💡 ${vis.filter(f=>f.suggestion).length} നിർദ്ദേശം (suggestions)`:'<span class="hint">ഇതുവരെ അഭിപ്രായം ഇല്ല (No feedback yet)</span>';
  if(!list.length){$('#fbList').innerHTML=emptyHTML('msg','ഒന്നുമില്ല','Nothing here yet');return}
  $('#fbList').innerHTML=list.map(f=>{const d=fbDate(f);return `<div class="card fbc ${f.status==='hidden'?'hidden':''}" data-id="${f.id}">
    <div class="row" style="align-items:center"><div style="flex:3"><b>📍 ${esc(f.placeName)}</b> <span class="en">${esc(f.ward||'')}</span><br>${starsHTML(f.rating)} <b>${f.rating}/5</b></div><div class="hint" style="flex:2;text-align:right">${d?d.toLocaleString('en-IN'):''}</div></div>
    ${f.comment?`<div style="margin-top:6px">💬 <b>അഭിപ്രായം (Comment):</b> ${esc(f.comment)}</div>`:''}
    ${f.suggestion?`<div class="remark sug">💡 <b>നിർദ്ദേശം (Suggestion):</b> ${esc(f.suggestion)}</div>`:''}
    ${f.photo?`<img class="fbph" src="${f.photo}" alt="" loading="lazy">`:''}
    <div class="hint" style="margin-top:6px">👤 ${esc(f.name||'പേര് നൽകിയിട്ടില്ല (anonymous)')}${f.hasPhone?(can.moderate()?` · 📞 <span class="ph-${f.id}">…</span>`:' · 📞 (ഉദ്യോഗസ്ഥർക്ക് മാത്രം / officers only)'):''}${f.status==='hidden'?' · 🙈 മറച്ചു (hidden)':''}</div>
    ${can.moderate()?`<div style="margin-top:8px"><button class="btn ${f.status==='hidden'?'sec':'danger'} sm" data-fbtoggle="${f.id}">${f.status==='hidden'?'👁️ വീണ്ടും കാണിക്കുക (Unhide)':'🙈 മറയ്ക്കുക – സ്പാം (Hide)'}</button></div>`:''}</div>`}).join('');
  $$('[data-fbtoggle]').forEach(b=>b.onclick=async()=>{const f=feedback.find(x=>x.id===b.dataset.fbtoggle);const to=f.status==='hidden'?'visible':'hidden';
    if(to==='hidden'&&!await ask('ഈ അഭിപ്രായം മറയ്ക്കണോ? (Hide this feedback?)'))return;
    updateDoc(doc(db,'feedback',f.id),{status:to,moderatedBy:me.uid,moderatedAt:serverTimestamp()}).then(()=>toast(to==='hidden'?'🙈 മറച്ചു (Hidden)':'👁️ കാണിക്കുന്നു (Visible)')).catch(e=>toast('⚠️ '+e.code))});
  if(can.moderate())list.filter(f=>f.hasPhone).forEach(async f=>{const set=v=>$$('.ph-'+f.id).forEach(e=>e.innerHTML=v);
    if(!phoneCache.has(f.id))phoneCache.set(f.id,getDoc(doc(db,'feedback',f.id,'private','contact')).then(s=>s.exists()?s.data().phone:'').catch(()=>''));
    const ph=await phoneCache.get(f.id);set(ph?`<a href="tel:${esc(ph)}">${esc(ph)}</a>`:'-')})}
/* ---------- squad inspection feedback (one-time personal links) ---------- */
let squadFb=[],squadLinks=[],sqLinkFilter='open',fbMode='res';const sqPhoneCache=new Map();
const SQ_OVR={good:['✅','തൃപ്തികരം','Satisfactory'],partial:['⚠️','ഭാഗികമായി തൃപ്തികരം','Partly satisfactory'],poor:['❌','തൃപ്തികരമല്ല','Not satisfactory']};
const sqOvrBadge=o=>{const v=SQ_OVR[o];if(!v)return '';const ml=o==='partial'?PH_PRIOR_ML:v[1],en=o==='partial'?PH_PRIOR_EN:v[2];return `<span class="ovb ${o}">${v[0]} ${ml} <span class="en">(${en})</span></span>`};
const sqToken=()=>{const b=crypto.getRandomValues(new Uint8Array(24));return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const sqUrl=t=>{const u=new URL('squad.html',location.href);u.search='';u.hash='';u.searchParams.set('t',t);if(EMU)u.searchParams.set('emulator','1');return u.toString()};
const sqWhere=l=>esc(l.placeName||l.route||'')+(l.placeName&&l.route?` <span class="en">· ${esc(l.route)}</span>`:'');
const sqState=l=>l.status==='used'?'used':l.status==='revoked'?'revoked':(l.expiresAt&&l.expiresAt.seconds*1000<Date.now())?'expired':'open';
const SQ_ST={open:['pend','⏳ ബാക്കി (Pending)'],used:['ok','✅ ലഭിച്ചു (Received)'],expired:['','⌛ കാലഹരണം (Expired)'],revoked:['','🚫 റദ്ദാക്കി (Revoked)']};
function sqMsg(l){const nm=l.officialName?` ${l.officialName}`:'';const where=l.placeName||l.route||'';
  return `🏛️ SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ & സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന\n\nനമസ്കാരം${nm},\nഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം: ${where}${l.inspDate?' ('+fmtDate(l.inspDate)+')':''} ശുചീകരണ പരിശോധനയ്ക്ക് നന്ദി. നിങ്ങളുടെ പരിശോധനാ ഫീഡ്‌ബാക്ക് താഴെ ലിങ്കിൽ അറിയിക്കാമോ? (ലോഗിൻ വേണ്ട, ഒരു തവണ മാത്രം)\nThank you for the inspection. Please share your feedback (no login, one-time link):\n${sqUrl(l.id)}\n— ${meDoc?.name||''}`}
async function sqShare(l){const t=sqMsg(l);if(navigator.share){try{await navigator.share({title:'SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ & സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന – ഭദ്രം ഈ ഭൂമി',text:t});return}catch(e){if(e.name==='AbortError')return}}copyText(t)}
const sqWa=l=>window.open('https://wa.me/?text='+encodeURIComponent(sqMsg(l)),'_blank','noopener');
function sqQR(url){try{const q=qrcode(0,'M');q.addData(url);q.make();return q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){return ''}}
function subscribeSquad(){
  unsubs.push(onSnapshot(query(collection(db,'squadFeedback'),orderBy('createdAt','desc'),limit(500)),s=>{squadFb=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));renderSquad();if($('#v-dash').classList.contains('active'))renderDash()},e=>console.error('squadFb',e)));
  const q=can.admin()?query(collection(db,'squadLinks'),orderBy('createdAt','desc'),limit(500)):query(collection(db,'squadLinks'),where('createdBy','==',me.uid));
  unsubs.push(onSnapshot(q,s=>{squadLinks=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));renderSquadLinks()},e=>console.error('squadLinks',e)))}
function setFbMode(m){fbMode=m;$$('#fbMode button').forEach(x=>x.classList.toggle('on',x.dataset.m===m));$('#fbRes').style.display=m==='res'?'':'none';$('#fbSquad').style.display=m==='squad'?'':'none';
  $('#fbEyebrow').textContent=m==='res'?'സ്ഥലവാസികൾ · Residents':'SPHI / PHI / സ്ക്വാഡ് പരിശോധന · Inspections';
  $('#fbTitle').innerHTML=m==='res'?'സ്ഥലവാസികളുടെ അഭിപ്രായം <span class="en">(Resident feedback)</span>':'SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ &amp; സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന <span class="en">(SPHI, PHI, Other Officials &amp; Squad inspection feedback)</span>';if(m==='squad'){renderSquad();renderSquadLinks()}}
$$('#fbMode button').forEach(b=>b.onclick=()=>setFbMode(b.dataset.m));
$$('#sqLinkF button').forEach(b=>b.onclick=()=>{sqLinkFilter=b.dataset.f;$$('#sqLinkF button').forEach(x=>x.classList.toggle('on',x===b));renderSquadLinks()});
['#sqfPlace','#sqfShow'].forEach(s=>$(s).addEventListener('change',renderSquad));
function fillSquadPlaces(){const opt=p=>`<option value="${p.id}">${placePickerLabel(p)}</option>`,o=activePlaces().map(opt).join(''),oAll=places.map(opt).join('');
  const s1=$('#sqPlace'),c1=s1.value;s1.innerHTML='<option value="">— സ്ഥലം തിരഞ്ഞെടുക്കുക (Place) —</option>'+o;s1.value=c1;
  const s2=$('#sqfPlace'),c2=s2.value;s2.innerHTML='<option value="">എല്ലാ സ്ഥലങ്ങളും (All places)</option>'+oAll;s2.value=c2;$('#sqExpWrap').style.display=can.admin()?'':'none'}
function sqOutHTML(l){const url=sqUrl(l.id);return `<div class="sq-ok">${ico('check','sm')} ലിങ്ക് തയ്യാർ <span class="en">(Link ready)</span> – ${sqWhere(l)}</div>
  <div class="sq-url"><input type="text" readonly value="${esc(url)}" aria-label="link"></div>
  <div class="row actions3"><button class="btn sm" data-sqa="share" data-id="${l.id}">${ico('share','sm')}പങ്കിടുക <span class="en">(Share)</span></button><button class="btn sm wa" data-sqa="wa" data-id="${l.id}">${ico('chat','sm')}WhatsApp</button><button class="btn out sm" data-sqa="copy" data-id="${l.id}">${ico('copy','sm')}കോപ്പി <span class="en">(Copy)</span></button></div>
  <details class="sq-qr"><summary>${ico('qr','sm')} QR കോഡ് കാണിക്കുക <span class="en">(Show QR)</span></summary><div class="qrbox">${sqQR(url)}</div></details>
  <p class="hint" style="margin:8px 0 0">${l.expiresAt?'⌛ സാധുത (Valid till) '+new Date(l.expiresAt.seconds*1000).toLocaleDateString('en-IN'):'♾️ കാലാവധി ഇല്ല (No expiry)'} · ഒരു തവണ മാത്രം (Single use) · അയച്ച ശേഷം ഇതേ ലിങ്കിൽ ഫീഡ്‌ബാക്ക് വായിക്കാൻ മാത്രം കാണാം (After submission the link shows the feedback read-only)</p>`}
function bindSqActions(root){root.querySelectorAll('[data-sqa]').forEach(b=>b.onclick=async()=>{const l=squadLinks.find(x=>x.id===b.dataset.id)||lastLink;if(!l)return;const a=b.dataset.sqa;
  if(a==='share')sqShare(l);else if(a==='wa')sqWa(l);else if(a==='copy')copyText(sqUrl(l.id));else if(a==='open')window.open(sqUrl(l.id),'_blank','noopener');
  else if(a==='qr'){const box=b.closest('.sql').querySelector('.qrbox');box.innerHTML=box.innerHTML?'':sqQR(sqUrl(l.id))}
  else if(a==='revoke'){if(!await ask('ഈ ലിങ്ക് റദ്ദാക്കണോ? ഇനി ഇത് ഉപയോഗിക്കാനാവില്ല. (Revoke this link?)'))return;
    updateDoc(doc(db,'squadLinks',l.id),{status:'revoked',revokedAt:serverTimestamp(),revokedBy:me.uid}).then(()=>toast('🚫 റദ്ദാക്കി (Revoked)')).catch(e=>toast('⚠️ '+e.code))}
  else if(a==='view'){setFbMode('squad');const el=$(`#sqList [data-id="${l.id}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1600)}}})}
let lastLink=null;
$('#sqCreate').onclick=async()=>{const pid=$('#sqPlace').value,route=$('#sqRoute').value.trim().slice(0,150);
  if(!pid&&!route){toast('📍 സ്ഥലം അല്ലെങ്കിൽ റൂട്ട് നൽകുക (Pick a place or enter a route)');return}
  const p=places.find(x=>x.id===pid);const id=sqToken();
  const d={placeId:pid||'',placeName:p?p.name:'',createdBy:me.uid,createdByName:(meDoc?.name||'').slice(0,80),createdAt:serverTimestamp(),status:'open'};
  if(p?.area)d.area=p.area;if(p?.ward)d.ward=p.ward;if(route)d.route=route;const dt=$('#sqDate').value;if(dt)d.inspDate=dt;const nm=$('#sqName').value.trim().slice(0,80);if(nm)d.officialName=nm;
  const ex=can.admin()?+$('#sqExp').value:0;if(ex)d.expiresAt=F.Timestamp.fromMillis(Date.now()+ex*864e5);
  const btn=$('#sqCreate');btn.disabled=true;
  try{await setDoc(doc(db,'squadLinks',id),d);lastLink={id,...d,createdAt:{seconds:Date.now()/1000},expiresAt:d.expiresAt?{seconds:d.expiresAt.seconds}:null};
    $('#sqOut').innerHTML=sqOutHTML(lastLink);$('#sqOut').style.display='block';bindSqActions($('#sqOut'));toast('🔗 ലിങ്ക് തയ്യാർ (Link created)');
    $('#sqRoute').value='';$('#sqName').value='';$('#sqOut').scrollIntoView({behavior:'smooth',block:'nearest'})}
  catch(e){console.error(e);toast('⚠️ '+(e.code||e.message))}finally{btn.disabled=false}};
function renderSquadLinks(){if(!can.staff())return;const now=Date.now();
  const L=squadLinks.filter(l=>{const st=sqState(l);return sqLinkFilter==='all'||(sqLinkFilter==='closed'?(st==='expired'||st==='revoked'):st===sqLinkFilter)});
  const cnt=k=>squadLinks.filter(l=>k==='closed'?['expired','revoked'].includes(sqState(l)):k==='all'||sqState(l)===k).length;
  $$('#sqLinkF button').forEach(b=>{const n=cnt(b.dataset.f);let c=b.querySelector('.cnt');if(!c){c=document.createElement('b');c.className='cnt';b.appendChild(c)}c.textContent=n});
  if(!L.length){$('#sqLinks').innerHTML=emptyHTML('link','ലിങ്കുകൾ ഇല്ല','No links here');return}
  $('#sqLinks').innerHTML=L.map(l=>{const st=sqState(l),[cls,lab]=SQ_ST[st];const d=l.createdAt?new Date(l.createdAt.seconds*1000):null;const mine=l.createdBy===me.uid;
    return `<div class="sql" data-id="${l.id}"><div class="sql-h"><div><b>📍 ${sqWhere(l)}</b><div class="hint">${l.officialName?'👤 '+esc(l.officialName)+' · ':''}${l.inspDate?'📅 '+fmtDate(l.inspDate)+' · ':''}${d?'🔗 '+d.toLocaleDateString('en-IN'):''}${!mine&&l.createdByName?' · '+esc(l.createdByName):''}${l.expiresAt&&st==='open'?' · ⌛ '+new Date(l.expiresAt.seconds*1000).toLocaleDateString('en-IN'):''}</div></div><span class="badge ${cls}">${lab}</span></div>
    <div class="sql-a">${st==='open'?`<button class="btn sm" data-sqa="share" data-id="${l.id}">${ico('share','sm')}<span>പങ്കിടുക</span></button><button class="btn sm wa" data-sqa="wa" data-id="${l.id}">${ico('chat','sm')}<span>WhatsApp</span></button><button class="btn out sm iconbtn" data-sqa="copy" data-id="${l.id}" aria-label="copy link">${ico('copy','sm')}</button><button class="btn out sm iconbtn" data-sqa="qr" data-id="${l.id}" aria-label="QR">${ico('qr','sm')}</button>${mine||can.admin()?`<button class="btn danger sm iconbtn" data-sqa="revoke" data-id="${l.id}" aria-label="revoke">${ico('x','sm')}</button>`:''}`
      :st==='used'?`<button class="btn sec sm" data-sqa="view" data-id="${l.id}">${ico('eye','sm')}<span>ഫീഡ്‌ബാക്ക് കാണുക (View)</span></button><button class="btn out sm" data-sqa="open" data-id="${l.id}">${ico('ext','sm')}<span>ലിങ്ക് (Link view)</span></button>`:''}</div><div class="qrbox"></div></div>`}).join('');
  bindSqActions($('#sqLinks'))}
function renderSquad(){if(!can.staff())return;fillSquadPlaces();const pl=$('#sqfPlace').value,show=$('#sqfShow').value;
  const list=squadFb.filter(f=>(!pl||f.placeId===pl)&&(show==='all'||(f.status||'visible')===show));
  const vis=squadFb.filter(f=>f.status!=='hidden'&&(!pl||f.placeId===pl));const c=k=>vis.filter(f=>f.overall===k).length;
  $('#sqSum').innerHTML=vis.length?`${starsHTML(vis.reduce((s,f)=>s+f.rating,0)/vis.length)} <b>${(vis.reduce((s,f)=>s+f.rating,0)/vis.length).toFixed(1)}/5</b> · ${vis.length} പരിശോധന (inspections)<div class="sq-dist"><span class="ovb good">✅ ${c('good')}</span><span class="ovb partial">⚠️ ${c('partial')}</span><span class="ovb poor">❌ ${c('poor')}</span></div>`:'<span class="hint">ഇതുവരെ ഫീഡ്‌ബാക്ക് ഇല്ല (No squad feedback yet)</span>';
  if(!list.length){$('#sqList').innerHTML=emptyHTML('landmark','ഒന്നുമില്ല','No inspection feedback yet');return}
  $('#sqList').innerHTML=list.map(f=>{const d=fbDate(f);return `<div class="card fbc sqc ${f.status==='hidden'?'hidden':''}" data-id="${f.id}">
    <div class="sqc-h"><div><b>📍 ${sqWhere(f)}</b> <span class="en">${esc(f.ward||'')}</span></div><div class="hint">${d?d.toLocaleString('en-IN'):''}</div></div>
    <div class="sqc-o"><span class="sqav">${esc((f.officialName||'?').trim().charAt(0))}</span><div><b>${esc(f.officialName)}</b><div class="hint">${esc(f.designation)} · ${esc(f.institution)}</div></div></div>
    <div class="sqc-r">${sqOvrBadge(f.overall)} ${starsHTML(f.rating)} <b>${f.rating}/5</b> <span class="hint">📅 ${fmtDate(f.inspDate)}</span></div>
    ${f.concerns?`<div class="remark"><b>🔎 കൂടുതൽ ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങൾ (Needs attention):</b> ${esc(f.concerns)}</div>`:''}
    ${f.suggestions?`<div class="remark sug">💡 <b>നിർദ്ദേശങ്ങൾ (Suggestions):</b> ${esc(f.suggestions)}</div>`:''}
    ${f.photo?`<img class="fbph" src="${f.photo}" alt="" loading="lazy">`:''}
    <div class="hint" style="margin-top:6px">🔗 ${esc(f.linkByName||'')}${f.hasPhone?(can.moderate()?` · 📞 <span class="sph-${f.id}">…</span>`:' · 📞 (ഉദ്യോഗസ്ഥർക്ക് മാത്രം / officers only)'):''}${f.status==='hidden'?' · 🙈 മറച്ചു (hidden)':''}</div>
    ${can.moderate()?`<div style="margin-top:8px"><button class="btn ${f.status==='hidden'?'sec':'danger'} sm" data-sqtoggle="${f.id}">${f.status==='hidden'?'👁️ വീണ്ടും കാണിക്കുക (Unhide)':'🙈 മറയ്ക്കുക (Hide)'}</button></div>`:''}</div>`}).join('');
  $$('#sqList .fbph').forEach(im=>im.onclick=()=>openViewer([{src:im.src,cap:'🏛️ SPHI / PHI / സ്ക്വാഡ് പരിശോധന – ഫോട്ടോ (Inspection photo)'}],0));
  $$('[data-sqtoggle]').forEach(b=>b.onclick=async()=>{const f=squadFb.find(x=>x.id===b.dataset.sqtoggle);const to=f.status==='hidden'?'visible':'hidden';
    if(to==='hidden'&&!await ask('ഈ ഫീഡ്‌ബാക്ക് മറയ്ക്കണോ? (Hide this feedback?)'))return;
    updateDoc(doc(db,'squadFeedback',f.id),{status:to,moderatedBy:me.uid,moderatedAt:serverTimestamp()}).then(()=>toast(to==='hidden'?'🙈 മറച്ചു (Hidden)':'👁️ കാണിക്കുന്നു (Visible)')).catch(e=>toast('⚠️ '+e.code))});
  if(can.moderate())list.filter(f=>f.hasPhone).forEach(async f=>{const set=v=>$$('.sph-'+f.id).forEach(e=>e.innerHTML=v);
    if(!sqPhoneCache.has(f.id))sqPhoneCache.set(f.id,getDoc(doc(db,'squadFeedback',f.id,'private','contact')).then(s=>s.exists()?s.data().phone:'').catch(()=>''));
    const ph=await sqPhoneCache.get(f.id);set(ph?`<a href="tel:${esc(ph)}">${esc(ph)}</a>`:'-')})}
function sqDashHTML(){if(!can.staff())return '';const f=$('#dFrom').value,t=$('#dTo').value,a=$('#dArea').value,w=$('#dWard').value;
  const list=squadFb.filter(x=>x.status!=='hidden'&&(!a||x.area===a)&&(!w||x.ward===w)).filter(x=>{const s=x.inspDate||(fbDate(x)?ymd(fbDate(x)):'');return !s||(s>=f&&s<=t)});
  const pend=squadLinks.filter(l=>sqState(l)==='open').length;
  const head=`<div class="rp-sub">${ico('landmark','sm')}SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ &amp; സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന <span class="en">(SPHI, PHI, Other Officials &amp; Squad inspection)</span>`;
  if(!list.length)return head+`</div><div class="hint">ഈ കാലയളവിൽ ഇല്ല (none in this period)${pend?` · ⏳ ${pend} ലിങ്ക് ബാക്കി (links pending)`:''}</div>`;
  const avg=list.reduce((s,x)=>s+x.rating,0)/list.length;const c=k=>list.filter(x=>x.overall===k).length;
  return head+` ${starsHTML(avg)} <b>${avg.toFixed(1)}/5</b> <span class="en">(${list.length})</span></div><div class="sq-dist"><span class="ovb good">✅ ${c('good')}</span><span class="ovb partial">⚠️ ${c('partial')}</span><span class="ovb poor">❌ ${c('poor')}</span>${pend?`<span class="hint">⏳ ${pend} ലിങ്ക് ബാക്കി (pending)</span>`:''}</div>`}
async function rangeSquad(from,to,a,w,ty,pl){try{const s=await getDocs(query(collection(db,'squadFeedback'),where('createdAt','>=',from),where('createdAt','<=',to),orderBy('createdAt')));
  return s.docs.map(d=>({id:d.id,...d.data()})).filter(f=>f.status!=='hidden'&&(!a||f.area===a)&&(!w||f.ward===w)&&(!ty||(f.placeId&&placeTypeOf(f)===ty))&&(!pl||f.placeId===pl))}catch(e){console.error(e);return []}}
const sqHead=`<div class="rp-sub" style="font-size:15px">🏛️ SPHI, PHI, മറ്റ് ഉദ്യോഗസ്ഥർ &amp; സ്ക്വാഡ് എന്നിവരുടെ പരിശോധന – ഫീഡ്‌ബാക്ക് <span class="en">(SPHI, PHI, Other Officials &amp; Squad inspection feedback)</span></div>`;
function sqDayHTML(list){if(!list.length)return sqHead+'<p class="hint">ഈ ദിവസം SPHI / PHI / സ്ക്വാഡ് പരിശോധന ഫീഡ്‌ബാക്ക് ഇല്ല (No inspection feedback this day)</p>';
  return sqHead+list.map(f=>`<div class="dr-fb dr-sq"><div><b>📍 ${sqWhere(f)}</b>${f.ward?' · '+esc(f.ward):''} · ${sqOvrBadge(f.overall)} ${starsHTML(f.rating)} <b>${f.rating}/5</b></div>
    <div>👤 <b>${esc(f.officialName)}</b>, ${esc(f.designation)} – ${esc(f.institution)} <span class="hint">· 📅 പരിശോധന (Inspected) ${fmtDate(f.inspDate)}</span></div>
    ${f.concerns?`<div>🔎 <b>ശ്രദ്ധിക്കേണ്ടവ (Needs attention):</b> ${esc(f.concerns)}</div>`:''}${f.suggestions?`<div>💡 <b>നിർദ്ദേശങ്ങൾ (Suggestions):</b> ${esc(f.suggestions)}</div>`:''}${f.photo?`<img class="fbph" src="${f.photo}" alt="">`:''}</div>`).join('')}
function sqMonthHTML(list){if(!list.length)return sqHead+'<p class="hint">ഈ മാസം SPHI / PHI / സ്ക്വാഡ് പരിശോധന ഫീഡ്‌ബാക്ക് ഇല്ല (No inspection feedback this month)</p>';
  const avg=list.reduce((s,f)=>s+f.rating,0)/list.length;const c=k=>list.filter(f=>f.overall===k).length;
  return sqHead+`<div class="sq-dist sq-sumrow"><span class="ovb tot">ആകെ (Total) ${list.length}</span><span class="ovb good">✅ തൃപ്തികരം ${c('good')}</span><span class="ovb partial">⚠️ ${PH_PRIOR_ML} ${c('partial')}</span><span class="ovb poor">❌ തൃപ്തികരമല്ല ${c('poor')}</span><span class="ovb tot">★ ${avg.toFixed(1)}/5</span></div>
  <table class="rp-tbl sq-tbl"><tr><th style="width:30%">തീയതി · സ്ഥലം <span class="en">(Date · Place)</span></th><th style="width:36%">പേര് / പദവി <span class="en">(Official)</span></th><th style="width:34%">നില <span class="en">(Status)</span></th></tr>${list.map(f=>`<tr><td><b>${f.inspDate?fmtDate(f.inspDate):''}</b><br>${sqWhere(f)}</td><td>${esc(f.officialName)}<br><span class="en">${esc(f.designation)} – ${esc(f.institution)}</span></td><td>${SQ_OVR[f.overall]?SQ_OVR[f.overall][0]+' '+(f.overall==='partial'?PH_PRIOR_ML:SQ_OVR[f.overall][1]):''}<br>★ ${f.rating}/5</td></tr>`).join('')}</table>`+
  (list.some(f=>f.concerns||f.suggestions)?`<div class="rp-sub">🔎 ശ്രദ്ധിക്കേണ്ടവ / 💡 നിർദ്ദേശങ്ങൾ (Attention points / suggestions)</div><ul style="font-size:13px;margin-top:2px">${list.filter(f=>f.concerns||f.suggestions).map(f=>`<li><b>${sqWhere(f)}</b> (${esc(f.officialName)}, ${fmtDate(f.inspDate)}): ${f.concerns?'🔎 '+esc(f.concerns):''}${f.concerns&&f.suggestions?' · ':''}${f.suggestions?'💡 '+esc(f.suggestions):''}</li>`).join('')}</ul>`:'')}
async function monthFeedback(m,last,a,w,ty){const from=new Date(m+'-01T00:00:00'),to=new Date(last+'T23:59:59.999');
  try{const s=await getDocs(query(collection(db,'feedback'),where('createdAt','>=',from),where('createdAt','<=',to),orderBy('createdAt')));return s.docs.map(d=>d.data()).filter(f=>f.status!=='hidden'&&(!a||f.area===a)&&(!w||f.ward===w)&&(!ty||placeTypeOf(f)===ty))}catch(e){console.error(e);return []}}
function fbReportHTML(list){
  const head=`<div class="rp-sub" style="font-size:15px">🗣️ സ്ഥലവാസികളുടെ അഭിപ്രായം (Resident feedback summary)</div>`;
  if(!list.length)return head+'<p class="hint">ഈ മാസം അഭിപ്രായം ഇല്ല (No resident feedback this month)</p>';
  const avg=list.reduce((s,f)=>s+f.rating,0)/list.length;
  return head+`<table class="rp-tbl"><tr><th>സ്ഥലം (Place)</th><th>അഭിപ്രായം (Feedback)</th><th>ശരാശരി (Avg ★)</th><th>നിർദ്ദേശം (Suggestions)</th></tr>${fbAgg(list).map(o=>`<tr><td>${esc(o.name)}${o.ward?' – '+esc(o.ward):''}</td><td>${o.n}</td><td>${o.avg.toFixed(1)}</td><td>${o.sug}</td></tr>`).join('')}
    <tr><th>ആകെ (Total)</th><th>${list.length}</th><th>${avg.toFixed(1)}</th><th>${list.filter(f=>f.suggestion).length}</th></tr></table>`+
    (list.some(f=>f.suggestion)?`<div class="rp-sub">💡 നിർദ്ദേശങ്ങൾ (Suggestions)</div><ul style="font-size:13px;margin-top:2px">${list.filter(f=>f.suggestion).map(f=>`<li><b>${esc(f.placeName)}</b>: ${esc(f.suggestion)}</li>`).join('')}</ul>`:'')}
/* QR codes */
const fbLink=id=>{const u=new URL('feedback.html',location.href);u.search='';u.hash='';u.searchParams.set('place',id);if(EMU)u.searchParams.set('emulator','1');return u.toString()};
function renderQRList(){if(!can.staff())return;$('#qrList').innerHTML=activePlaces().map(p=>`<div class="qrrow"><div class="nm"><b>${esc(p.name)}</b><br><span class="en">${esc([p.ward,p.area].filter(Boolean).join(' · '))}</span></div><button class="btn sm" data-qr="${p.id}">${ico('qr','sm')} QR</button></div>`).join('')||'<p class="hint">ആദ്യം സ്ഥലങ്ങൾ ചേർക്കുക (Add places first)</p>';
  $$('[data-qr]').forEach(b=>b.onclick=()=>openQR(places.find(p=>p.id===b.dataset.qr)))}
let qrPlace=null;
function wrapText(x,t,maxW){const out=[];let line='';for(const w of t.split(' ')){const tt=line?line+' '+w:w;if(x.measureText(tt).width>maxW&&line){out.push(line);line=w}else line=tt}if(line)out.push(line);return out}
function wrapChars(x,t,maxW){const out=[];let line='';for(const ch of t){if(x.measureText(line+ch).width>maxW&&line){out.push(line);line=ch}else line+=ch}if(line)out.push(line);return out}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function drawMark(x,cx,cy,s){const g=x.createLinearGradient(cx-s/2,cy-s/2,cx+s/2,cy+s/2);g.addColorStop(0,'#12917a');g.addColorStop(.55,'#0b5d4b');g.addColorStop(1,'#073f33');x.fillStyle=g;rr(x,cx-s/2,cy-s/2,s,s,s*.28);x.fill();
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=Math.max(2,s/60);rr(x,cx-s/2,cy-s/2,s,s,s*.28);x.stroke();
  const k=s/24*0.68;x.save();x.translate(cx-12*k,cy-12*k);x.scale(k,k);x.lineCap='round';
  x.strokeStyle='#fff';x.lineWidth=1.8;x.beginPath();x.arc(11,13.6,7,0,Math.PI*2);x.stroke();
  x.lineWidth=1.6;x.beginPath();x.moveTo(4.4,15.3);x.bezierCurveTo(6.5,14.4,8.8,14.4,11,15.3);x.bezierCurveTo(13.2,16.2,15.5,16.2,17.6,15.3);x.stroke();
  x.fillStyle='#9be8c6';x.fill(new Path2D('M12.6 11.6C12.7 6.6 15.7 3.4 21.2 3c-.2 5.4-3.4 8.5-8.6 8.6z'));
  x.strokeStyle='#0b5d4b';x.lineWidth=1.1;x.beginPath();x.moveTo(12.8,11.4);x.lineTo(17.2,7);x.stroke();x.restore()}
function drawQR(p){const url=fbLink(p.id);const q=window.qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount();
  const W=1240,H=1754,c=$('#qrCanvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const F='"Inter","Noto Sans Malayalam","Noto Sans",sans-serif',MONO='"DejaVu Sans Mono","Noto Sans Mono",monospace';
  const C={brand:'#0b5d4b',brand2:'#0e7a62',teal:'#14a39a',ink:'#0f1f1a',ink2:'#3f524b',mut:'#5d6e67',line:'#e1e7e2',bg:'#f5f6f2',b50:'#e7f4ef',b100:'#cfe9df',earth:'#a8642b'};
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  // header band
  const hg=x.createLinearGradient(0,0,W,340);hg.addColorStop(0,'#07372d');hg.addColorStop(.6,C.brand);hg.addColorStop(1,C.teal);x.fillStyle=hg;rr(x,0,-40,W,380,56);x.fill();
  x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.arc(W-120,40,190,0,Math.PI*2);x.fill();x.beginPath();x.arc(W-40,260,110,0,Math.PI*2);x.fill();
  x.fillStyle='#ffd27a';x.globalAlpha=.9;x.beginPath();x.arc(W-170,92,34,0,Math.PI*2);x.fill();x.globalAlpha=1;
  drawMark(x,150,158,150);
  x.textAlign='left';x.fillStyle='#fff';x.font=`800 70px ${F}`;x.fillText('ഭദ്രം ഈ ഭൂമി',258,140,W-420);
  x.font=`600 42px ${F}`;x.fillStyle='rgba(255,255,255,.95)';x.fillText('– ദൈനംദിന ശുചീകരണം',258,198,W-420);
  x.font=`500 28px ${F}`;x.fillStyle='rgba(255,255,255,.8)';x.fillText('Bhadram Ee Bhoomi – Daily Cleaning',258,244,W-420);
  // pill
  x.font=`700 26px ${F}`;const pill='സ്ഥലവാസികളുടെ അഭിപ്രായം · Resident feedback';const pw=x.measureText(pill).width+56;x.fillStyle='rgba(255,255,255,.16)';rr(x,72,282,pw,52,26);x.fill();x.fillStyle='#fff';x.fillText(pill,100,317);
  // place card
  let y=372;const cx0=60,cw=W-120;
  const jl=[jdLineL([])];x.font=`700 34px ${F}`;const wl=jl.flatMap(l=>wrapText(x,l,cw-140));
  const ti=typeInfo(p.type||'other',p);const sub=[ti.icon+' '+ti.ml,p.ward,p.area].filter(Boolean).join('  ·  ');
  x.font=`800 60px ${F}`;const nameL=wrapText(x,'📍 '+p.name,cw-80).slice(0,2);
  const jdH=wl.length?(70+wl.length*46+10):0;const cardH=60+nameL.length*72+50+(jdH?jdH+24:0)+120;
  x.fillStyle='#fff';x.shadowColor='rgba(16,32,26,.10)';x.shadowBlur=30;x.shadowOffsetY=10;rr(x,cx0,y,cw,cardH,36);x.fill();x.shadowColor='transparent';x.strokeStyle=C.line;x.lineWidth=2;rr(x,cx0,y,cw,cardH,36);x.stroke();
  let ty=y+82;x.textAlign='center';x.fillStyle=C.ink;x.font=`800 60px ${F}`;for(const l of nameL){x.fillText(l,W/2,ty,cw-60);ty+=72}
  x.font=`500 34px ${F}`;x.fillStyle=C.mut;x.fillText(sub,W/2,ty-10,cw-60);ty+=30;
  if(jdH){const bx=cx0+40,bw=cw-80;x.fillStyle=C.b50;rr(x,bx,ty,bw,jdH,24);x.fill();x.strokeStyle=C.b100;x.lineWidth=2;rr(x,bx,ty,bw,jdH,24);x.stroke();
    x.fillStyle=C.brand2;x.font=`700 26px ${F}`;x.fillText('🏛️  അധികാര പരിധി (ഓഫീസ് / സർക്കിൾ)',W/2,ty+44);x.fillStyle=C.ink;x.font=`700 34px ${F}`;let jy=ty+92;for(const l of wl){x.fillText(l,W/2,jy,bw-40);jy+=46}ty+=jdH+24}
  // seal line
  x.textAlign='left';x.fillStyle=C.ink2;x.font=`600 28px ${F}`;x.fillText('ഓഫീസ് / സീൽ (Office name / seal):',cx0+44,ty+46);x.strokeStyle='#9fb1aa';x.lineWidth=2;x.setLineDash([10,9]);
  x.beginPath();x.moveTo(cx0+560,ty+52);x.lineTo(cx0+cw-44,ty+52);x.stroke();x.beginPath();x.moveTo(cx0+44,ty+100);x.lineTo(cx0+cw-44,ty+100);x.stroke();x.setLineDash([]);
  y+=cardH+34;
  // trust box measure
  const bx=60,bw=W-120;x.font=`700 31px ${F}`;const tl=wrapText(x,TRUST_ML,bw-170);x.font=`500 25px ${F}`;const te=wrapText(x,TRUST_EN,bw-170);const trustH=48+tl.length*44+te.length*34+24;
  x.font=`600 24px ${MONO}`;const ul=wrapChars(x,url,W-240);
  const below=60+44+34+32+ul.length*34+30+trustH+80;
  const qs0=Math.max(380,Math.min(600,H-y-below-80));const qs=Math.floor(qs0/(n+8))*(n+8),cell=qs/(n+8);
  // QR card
  const qx=(W-qs)/2;x.fillStyle='#fff';x.shadowColor='rgba(16,32,26,.12)';x.shadowBlur=34;x.shadowOffsetY=10;rr(x,qx-24,y,qs+48,qs+48,40);x.fill();x.shadowColor='transparent';
  x.strokeStyle=C.brand;x.lineWidth=6;const k=58,X0=qx-24,Y0=y,S=qs+48;x.lineCap='round';
  for(const [ax,ay,dx,dy] of [[X0,Y0,1,1],[X0+S,Y0,-1,1],[X0,Y0+S,1,-1],[X0+S,Y0+S,-1,-1]]){const px=ax+dx*14,py=ay+dy*14;x.beginPath();x.moveTo(px,py+dy*k);x.lineTo(px,py);x.lineTo(px+dx*k,py);x.stroke()}
  x.fillStyle='#000';const qy=y+24;
  for(let r=0;r<n;r++)for(let kk=0;kk<n;kk++)if(q.isDark(r,kk))x.fillRect(Math.floor(qx+(kk+4)*cell),Math.floor(qy+(r+4)*cell),Math.ceil(cell),Math.ceil(cell));
  y+=qs+48+60;x.textAlign='center';x.fillStyle=C.brand;x.font=`800 44px ${F}`;x.fillText('സ്കാൻ ചെയ്ത് അഭിപ്രായം അറിയിക്കുക',W/2,y,W-120);y+=42;
  x.fillStyle=C.mut;x.font=`500 28px ${F}`;x.fillText('Scan to rate the cleaning & give suggestions',W/2,y,W-120);y+=46;
  x.fillStyle=C.ink2;x.font=`600 22px ${F}`;x.fillText('വെബ് വിലാസം (Web address) – ഇത് മാത്രം ശരിയായ ലിങ്ക്:',W/2,y);y+=36;
  x.fillStyle=C.ink;x.font=`600 24px ${MONO}`;for(const l of ul){x.fillText(l,W/2,y);y+=34}
  y+=22;x.fillStyle='#ecf8f1';rr(x,bx,y,bw,trustH,28);x.fill();x.strokeStyle='#9fdcb9';x.lineWidth=2;rr(x,bx,y,bw,trustH,28);x.stroke();
  x.fillStyle='#15803d';x.beginPath();x.arc(bx+66,y+trustH/2,34,0,Math.PI*2);x.fill();x.fillStyle='#fff';x.font=`800 34px ${F}`;x.fillText('✓',bx+66,y+trustH/2+12);
  x.textAlign='left';let yy=y+54;x.fillStyle='#14532d';x.font=`700 31px ${F}`;for(const l of tl){x.fillText(l,bx+126,yy);yy+=44}x.fillStyle='#2f6b45';x.font=`500 25px ${F}`;for(const l of te){x.fillText(l,bx+126,yy);yy+=34}
  x.textAlign='center';x.fillStyle=C.mut;x.font=`500 22px ${F}`;x.fillText('ആപ്പ് ഡെവലപ്പർ: രാഹുൽ കെ.ടി. (Grok സഹായത്തോടെ) · Developed by Rahul K T with Grok',W/2,Math.max(y+trustH+50,H-44),W-120);
  return url}
const TRUST_ML='ഇത് ശുചീകരണത്തെക്കുറിച്ചുള്ള അഭിപ്രായ ഫോം മാത്രം. പണമോ OTP-യോ ബാങ്ക് വിവരങ്ങളോ ചോദിക്കില്ല. ലോഗിൻ വേണ്ട. പേരും ഫോണും നിർബന്ധമല്ല.';
const TRUST_EN='Feedback form about cleaning only. It never asks for money, OTP or bank details. No login. Name and phone are optional.';
function openQR(p){qrPlace=p;const url=drawQR(p);Promise.all(['800 60px "Noto Sans Malayalam"','600 30px Inter','800 40px Inter']. map(f=>document.fonts.load(f,'ഭദ്രം A'))).then(()=>{if(qrPlace===p)drawQR(p)}).catch(()=>{});$('#qrLink').textContent=url;$('#qrOpen').href=url;$('#qrModal').classList.add('show')}
$('#qrClose').onclick=()=>$('#qrModal').classList.remove('show');
$('#qrDl').onclick=()=>{const a=document.createElement('a');a.href=$('#qrCanvas').toDataURL('image/png');a.download=`bhadram-ee-bhoomi-qr-${(qrPlace.name||'place').replace(/[^\w\u0D00-\u0D7F]+/g,'-')}.png`;document.body.appendChild(a);a.click();a.remove()};
$('#qrCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('#qrLink').textContent);toast('🔗 ലിങ്ക് കോപ്പി ചെയ്തു (Link copied)')}catch(e){toast($('#qrLink').textContent,5000)}};
function printPoster(size){const w=window.open('','_blank');if(!w)return toast('⚠️ Pop-up blocked');
  w.document.write(`<html><head><title>QR poster – ${esc(qrPlace.name)}</title><style>@page{size:${size};margin:6mm}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100vh}</style></head><body><img src="${$('#qrCanvas').toDataURL('image/png')}" onload="setTimeout(()=>print(),300)"></body></html>`);w.document.close()}
$('#qrPrint').onclick=()=>printPoster('A4');$('#qrPrintA5').onclick=()=>printPoster('A5');

/* ---------- stepper highlight ---------- */
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){const n=+e.target.dataset.step;$$('.stepper li').forEach((li,i)=>{li.classList.toggle('on',i+1===n);li.classList.toggle('done',i+1<n)})}})},{rootMargin:'-45% 0px -50% 0px'});$$('.step-card').forEach(c=>io.observe(c))}
/* ---------- full-screen photo viewer (zoom to read GPS stamps) ---------- */
let vw={list:[],i:0,z:1};
function openViewer(list,i=0){vw={list,i,z:1};$('#viewer').classList.add('show');showVw()}
function showVw(){const it=vw.list[vw.i];if(!it)return;vw.z=1;const im=$('#vwImg');im.src=it.src;applyZoom();$('#vwCap').textContent=(it.cap||'')+(vw.list.length>1?`  ${vw.i+1}/${vw.list.length}`:'');
  $('#vwPrev').style.visibility=$('#vwNext').style.visibility=vw.list.length>1?'visible':'hidden'}
function applyZoom(cx,cy){const sc=$('#vwScroll'),im=$('#vwImg');const box=sc.getBoundingClientRect();
  if(vw.z<=1.01){vw.z=1;sc.classList.remove('zoomed');im.style.width='';im.style.height='';return}
  const [nw,nh]=[im.naturalWidth||1,im.naturalHeight||1];const fit=Math.min(box.width/nw,box.height/nh);
  const fx=cx==null?0.5:(sc.scrollLeft+cx)/Math.max(sc.scrollWidth,1),fy=cy==null?0.5:(sc.scrollTop+cy)/Math.max(sc.scrollHeight,1);
  sc.classList.add('zoomed');im.style.width=Math.round(nw*fit*vw.z)+'px';im.style.height=Math.round(nh*fit*vw.z)+'px';
  sc.scrollLeft=fx*sc.scrollWidth-(cx??box.width/2);sc.scrollTop=fy*sc.scrollHeight-(cy??box.height/2)}
const zoomBy=(f,cx,cy)=>{vw.z=Math.max(1,Math.min(8,vw.z*f));applyZoom(cx,cy)};
$('#vwIn').onclick=()=>zoomBy(1.6);$('#vwOut').onclick=()=>zoomBy(1/1.6);
$('#vwClose').onclick=()=>{$('#viewer').classList.remove('show');$('#vwImg').src=''};
$('#vwPrev').onclick=()=>{vw.i=(vw.i-1+vw.list.length)%vw.list.length;showVw()};$('#vwNext').onclick=()=>{vw.i=(vw.i+1)%vw.list.length;showVw()};
addEventListener('keydown',e=>{if(!$('#viewer').classList.contains('show'))return;if(e.key==='Escape')$('#vwClose').click();if(e.key==='ArrowLeft')$('#vwPrev').click();if(e.key==='ArrowRight')$('#vwNext').click();if(e.key==='+')zoomBy(1.6);if(e.key==='-')zoomBy(1/1.6)});
(()=>{const sc=$('#vwScroll');const pts=new Map();let startD=0,startZ=1,lastTap=0;
  sc.addEventListener('pointerdown',e=>{pts.set(e.pointerId,e);if(pts.size===2){const [a,b]=[...pts.values()];startD=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);startZ=vw.z}
    if(e.pointerType!=='mouse'&&pts.size===1){const t=Date.now();if(t-lastTap<300){const r=sc.getBoundingClientRect();vw.z=vw.z>1?1:3;applyZoom(e.clientX-r.left,e.clientY-r.top)}lastTap=t}});
  sc.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);if(pts.size===2&&startD){e.preventDefault();const [a,b]=[...pts.values()];const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);const r=sc.getBoundingClientRect();
    vw.z=Math.max(1,Math.min(8,startZ*d/startD));applyZoom((a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top)}});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>sc.addEventListener(t,e=>{pts.delete(e.pointerId);if(pts.size<2)startD=0}));
  sc.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
  sc.addEventListener('dblclick',e=>{const r=sc.getBoundingClientRect();vw.z=vw.z>1?1:3;applyZoom(e.clientX-r.left,e.clientY-r.top)});
  sc.addEventListener('wheel',e=>{if(!e.ctrlKey&&vw.z===1&&Math.abs(e.deltaY)<1)return;e.preventDefault();const r=sc.getBoundingClientRect();zoomBy(e.deltaY<0?1.25:0.8,e.clientX-r.left,e.clientY-r.top)},{passive:false})})();
// open viewer from any photo
document.addEventListener('click',async e=>{const im=e.target.closest('img');if(!im||im.id==='vwImg')return;
  const grid=im.closest('.rp-ph,.photos,.dr-ph');
  if(grid){e.preventDefault();e.stopPropagation();const imgs=[...grid.closest('.dr-e,.rp-e,.card,#v-new')?.querySelectorAll('.rp-ph img,.photos img,.dr-ph img')||grid.querySelectorAll('img')];
    const list=imgs.map(x=>{const n=x.closest('figure')?.querySelector('.phn')?.textContent||x.closest('figure')?.querySelector('figcaption')?.textContent||x.closest('.phitem')?.querySelector('.phname,.phnote')?.value||'';const cap=({phBefore:phCap('before'),phAfter:phCap('after'),phPresent:phCap('present'),phTeamGroup:phCap('team_group'),phTeamGroupStart:phCap('team_group'),phTeamGroupEnd:phCap('team_group_end'),phTeamSingle:phCap('team_single')})[x.closest('.photos')?.id]||x.dataset.cap||'';return {src:resolveImgSrc(x),cap:cap+(n?' – '+n.trim():'')}});openViewer(list,imgs.indexOf(im));return}
  if(im.classList.contains('fbph')){e.stopPropagation();openViewer([{src:im.src,cap:'🗣️ സ്ഥലവാസിയുടെ ഫോട്ടോ (Resident photo)'}]);return}
  if(im.classList.contains('thumb')){const card=im.closest('.entry');if(!card)return;e.stopPropagation();toast('⏳');
    try{const s=await getDocs(collection(db,'entries',card.dataset.id,'photos'));const ps=s.docs.map(d=>d.data()).sort(phSort);
      if(ps.length)openViewer(ps.map(p=>({src:p.url||p.data,cap:phCap(p.kind)+(phNoteOf(p)?' – '+phNoteOf(p):'')})),0);else openDetail(card.dataset.id)}catch(err){openDetail(card.dataset.id)}}},true);

/* ---------- tabs & SW ---------- */
$$('nav.tabs button').forEach(b=>b.onclick=()=>{if(b.dataset.v==='v-new'&&!editing&&!curPhotos.some(p=>!p.removed)){resetForm();restoreDraft().catch(e=>console.warn('restoreDraft',e))}show(b.dataset.v)});
/* ---------- app updates: new versions apply on the next open (or via ക്രമീകരണം → പുതുക്കുക) ---------- */
const formBusy=()=>$('#v-new').classList.contains('active')&&(!!editing||curPhotos.length>0||!!$('#fNotes').value.trim()||$$('#fWork input:checked,#fMassWork input:checked,#fNightWork input:checked').length>0||!!$('#fMassOther').value.trim()||!!($('#fNightOther')&&$('#fNightOther').value.trim()));
function showUpdateBar(){if($('#updBar'))return;const d=document.createElement('div');d.id='updBar';d.className='updbar';d.innerHTML=`<span>🔄 പുതിയ പതിപ്പ് തയ്യാർ <span class="en">(New version ready)</span></span><button class="btn sm" id="updNow">പുതുക്കുക</button>`;document.body.appendChild(d);d.querySelector('#updNow').onclick=()=>location.reload()}
async function latestVer(){try{const t=await (await fetch('sw.js?v='+Date.now(),{cache:'no-store'})).text();return (t.match(/cleaning-team-(v\d+)/)||[])[1]||''}catch(e){return ''}}
async function renderVer(){const el=$('#verInfo');if(!el)return;el.innerHTML=`📱 ആപ്പ് പതിപ്പ് <span class="en">(App version)</span>: <b>${APP_VER}</b>`;const L=await latestVer();
  if(L&&L!==APP_VER){el.innerHTML+=` · <span class="pend">പുതിയത് ലഭ്യം (new: ${esc(L)})</span>`;$('#updBtn').classList.add('big')}else if(L)el.innerHTML+=` · <span style="color:var(--good)">✓ ഏറ്റവും പുതിയത് (up to date)</span>`}
async function forceUpdate(){const b=$('#updBtn');b.disabled=true;b.innerHTML=ico('refresh')+'പുതുക്കുന്നു… <span class="en">(Updating)</span>';
  try{const r=await navigator.serviceWorker?.getRegistration();if(r){await r.update().catch(()=>{});r.waiting?.postMessage('skipWaiting')}}catch(e){}
  try{for(const k of await caches.keys())if(k.startsWith('cleaning-team'))await caches.delete(k)}catch(e){}
  location.reload()}
$('#updBtn').onclick=forceUpdate;
if('serviceWorker'in navigator&&location.protocol.startsWith('http')&&!EMU){
  const hadCtl=!!navigator.serviceWorker.controller;let reloading=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtl||reloading)return;if(formBusy())return showUpdateBar();reloading=true;location.reload()});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    const check=()=>reg.update().catch(()=>{});setInterval(check,30*60*1000);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
    // safety net: if the server already has a newer version than this page, reload once (or offer the button while a form is open)
    latestVer().then(L=>{if(L&&L!==APP_VER){check();if(formBusy())showUpdateBar();else if(sessionStorage.getItem('updTried')!==L){sessionStorage.setItem('updTried',L);setTimeout(()=>forceUpdate(),1500)}}})
  }).catch(()=>{})}
window.__show=show;window.__ask=ask;window.__saCtx=()=>({name:me?(myName()||meDoc?.name||me.displayName||''):'',circle:me?(($('#fCircle')&&$('#fCircle').value)||JDC.circle):''});
initRouteUi();

/* ===== v101 (t375u): leave application – "സമർപ്പണം" form, printed for SPHI / PHI sanction. Kept on this phone only (localStorage):
   the live database rules allow no new keys, so nothing about leave applications is written to Firestore. ===== */
const LVA_TYPES=[['cl','കാഷ്വൽ ലീവ്','Casual Leave'],['hpl','ഹാഫ് പേ ലീവ്','Half Pay Leave'],['dof','ഡ്യൂട്ടി ഓഫ്','Duty Off'],['cml','കമ്യൂട്ടഡ് ലീവ്','Commuted Leave'],['el','ആർജിതാവധി','Earned Leave'],['coff','കോമ്പൻസേറ്ററി ഓഫ്','Compensatory Off'],['scl','സ്പെഷ്യൽ കാഷ്വൽ ലീവ്','Special Casual Leave'],['lnd','ലീവ് നോട്ട് ഡ്യൂ','Leave Not Due'],['lwa','ശൂന്യവേതനാവധി','Leave Without Allowance'],['hos','ഹോസ്പിറ്റൽ ലീവ്','Hospital Leave'],['sdl','സ്പെഷ്യൽ ഡിസെബിലിറ്റി ലീവ്','Special Disability Leave'],['mat','പ്രസവാവധി','Maternity Leave'],['pat','പിതൃത്വാവധി','Paternity Leave'],['oth','മറ്റുള്ളവ','Other']];
const LVA_REASONS=[['ill','എനിക്ക് സുഖമില്ലാത്തതിനാൽ','Not well'],['fam','കുടുംബപരമായ ആവശ്യമുള്ളതിനാൽ','Family need'],['oth','മറ്റ് കാരണം','Other reason']];
const LVA_WD=['ഞായർ','തിങ്കൾ','ചൊവ്വ','ബുധൻ','വ്യാഴം','വെള്ളി','ശനി'];
const LVA_CL_MAX=20,LVA_LIST_MAX=100;
const lvaUid=()=>(me&&me.uid)||'x';
const lvaKey=k=>'lva.'+k+'.'+lvaUid();
function lvaJget(k,d){try{const v=JSON.parse(localStorage.getItem(lvaKey(k))||'null');return v==null?d:v}catch(e){return d}}
function lvaJset(k,v){try{localStorage.setItem(lvaKey(k),JSON.stringify(v));return true}catch(e){return false}}
const lvaClean=(s,n)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n||80);
function lvaToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function lvaDmy(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');return m?m[3]+'-'+m[2]+'-'+m[1]:''}
function lvaWd(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');if(!m)return '';return LVA_WD[new Date(+m[1],+m[2]-1,+m[3]).getDay()]}
function lvaDays(a){const f=a&&a.from,t=(a&&a.to)||f;const m1=/^(\d{4})-(\d{2})-(\d{2})$/.exec(f||''),m2=/^(\d{4})-(\d{2})-(\d{2})$/.exec(t||'');if(!m1||!m2)return 0;
  const d=Math.round((Date.UTC(+m2[1],+m2[2]-1,+m2[3])-Date.UTC(+m1[1],+m1[2]-1,+m1[3]))/864e5)+1;if(d<1)return 0;return (a.half&&d===1)?0.5:d}
function lvaNum(n){return n===0.5?'അര':(Number.isInteger(n)?String(n):String(n).replace('.5','½'))}
function lvaCircleText(c){c=lvaClean(c);if(!c)c=JDC.circle||JD_CIRCLE_DEFAULT;return /സർക്കിൾ/.test(c)?c:c+' സർക്കിൾ'}
function lvaProfile(){const p=lvaJget('prof',{});const pn=lvaClean(p.name);return {name:(pn&&!(ofName()&&isOwnName(pn)))?pn:(lvaClean(myName())||pn),desig:lvaClean(p.desig)||lvaClean(meDoc&&meDoc.desig)||WORKER_DESIG,
  circle:lvaClean(p.circle)||lvaClean(($('#fCircle')&&$('#fCircle').value)||'')||JDC.circle||JD_CIRCLE_DEFAULT,place:lvaClean(p.place)||'തിരുവനന്തപുരം'}}
function lvaBlank(){const pr=lvaProfile();const t=lvaToday();return {id:'',reason:'ill',other:'',from:t,to:t,half:false,part:'fn',types:['cl'],typeOther:'',count:'',dutyOff:'',name:pr.name,desig:pr.desig,circle:pr.circle,date:t,place:pr.place,sig:!!profileSig(meDoc)}}
function lvaNorm(a){const b=lvaBlank();a=a&&typeof a==='object'?a:{};const iso=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'')?x:'';
  const o={id:String(a.id||'').slice(0,40),reason:LVA_REASONS.some(r=>r[0]===a.reason)?a.reason:'ill',other:lvaClean(a.other,160),from:iso(a.from)||b.from,to:iso(a.to)||iso(a.from)||b.to,half:!!a.half,part:a.part==='an'?'an':'fn',
    types:Array.isArray(a.types)?a.types.filter(k=>LVA_TYPES.some(t=>t[0]===k)):b.types,typeOther:lvaClean(a.typeOther,60),count:lvaClean(a.count,60),dutyOff:lvaClean(a.dutyOff,120),name:lvaClean(a.name)||b.name,desig:lvaClean(a.desig)||b.desig,circle:lvaClean(a.circle)||b.circle,date:iso(a.date)||b.date,place:lvaClean(a.place)||b.place,sig:a.sig!==false&&!!profileSig(meDoc),savedAt:+a.savedAt||0};
  if(o.to<o.from)o.to=o.from;if(o.from!==o.to)o.half=false;return o}
let lvaCur=null;
function lvaList(){const l=lvaJget('list',[]);return Array.isArray(l)?l.map(lvaNorm).filter(x=>x.id):[]}
/* casual leave numbering: casual leave days already applied for on this phone in the same calendar year (before this application) */
function lvaClUsedBefore(a){const y=(a.from||'').slice(0,4);const prev=lvaList().filter(x=>x.id!==a.id&&x.types.includes('cl')&&(x.from||'').slice(0,4)===y&&x.from<a.from).sort((p,q)=>q.from<p.from?-1:q.from>p.from?1:0);
  /* the latest earlier application's own count (e.g. 15/20, 16/20 → 16) is the base when it has one; otherwise the saved days are added up */
  let base=0,k=0;for(;k<prev.length;k++){const m=[...String(prev[k].count||'').matchAll(/(\d+(?:\.5)?|\d*½)\s*\/\s*\d+/g)];if(m.length){const t=m[m.length-1][1];base=t.includes('½')?(+(t.replace('½',''))||0)+0.5:+t;break}}
  return base+prev.slice(0,k).reduce((n,x)=>n+lvaDays(x),0)}
function lvaClSuggest(a){const d=lvaDays(a);if(!d)return '';const used=lvaClUsedBefore(a);if(d===0.5)return lvaNum(used+0.5).replace('അര','½')+'/'+LVA_CL_MAX;
  const out=[];for(let i=1;i<=Math.min(d,LVA_CL_MAX);i++)out.push(lvaNum(used+i)+'/'+LVA_CL_MAX);return out.join(', ')}
function lvaTypeText(a){const ls=a.types.map(k=>{if(k==='oth')return a.typeOther||'';const t=LVA_TYPES.find(x=>x[0]===k);return t?t[1]:''}).filter(Boolean);return ls.join(', ')}
function lvaReasonHTML(a){if(a.reason==='oth')return a.other?unoteT(a.other):'.................................'+(a.other&&/ൽ$|ാൽ$/.test(a.other)?'':'');
  return LVA_REASONS.filter(r=>r[0]!=='oth').map(r=>r[0]===a.reason?'<span class="lvd-on">'+esc(r[1])+'</span>':'<s class="lvd-off">'+esc(r[1])+'</s>').join('/')}
function lvaPeriodHTML(a){const d=lvaDays(a);const nw=x=>'<span class="lvd-nw">'+esc(x)+'</span>';const f=nw(lvaDmy(a.from)+'('+lvaWd(a.from)+')');
  if(d===0.5)return f+' '+(a.part==='an'?'ഉച്ചയ്ക്ക് ശേഷം':'ഉച്ചയ്ക്ക് മുമ്പ്')+' അര ദിവസം';
  if(d<=1)return f+' ഒരു ദിവസം';
  return f+' മുതൽ '+nw(lvaDmy(a.to)+'('+lvaWd(a.to)+')')+' വരെ '+d+' ദിവസം'}
function lvaDocHTML(a){a=lvaNorm(a);const sigSrc=a.sig?profileSig(meDoc):'';const tt=lvaTypeText(a);const cnt=a.types.includes('cl')&&a.count?' ('+esc(a.count)+')':'';
  return `<div class="lvdoc" lang="ml"><div class="lvd-h">സമർപ്പണം</div>
  <div class="lvd-sub"><b>വിഷയം</b> : ലീവ് അപേക്ഷ</div>
  <p class="lvd-body">${lvaReasonHTML(a)} ${lvaPeriodHTML(a)} ലീവ് അനുവദിച്ച് നൽകണമെന്ന് അപേക്ഷിക്കുന്നു.</p>
  <div class="lvd-type"><b>ലീവിന്റെ തരം</b> : ${tt?esc(tt)+'.':'<span class="lvd-dots"></span>'}${cnt}</div>${a.types.includes('dof')&&a.dutyOff?'<div class="lvd-dof">(ഡ്യൂട്ടി ചെയ്ത അവധി ദിവസം : '+esc(a.dutyOff)+')</div>':''}
  <div class="lvd-pd"><div>സ്ഥലം : ${esc(a.place)}</div><div>തീയതി : ${esc(lvaDmy(a.date))}</div></div>
  <table class="lvd-sg"><tbody>
   <tr><td><span class="lvd-k">ഒപ്പ്</span> :<span class="lvd-line"></span></td><td><span class="lvd-k">ഒപ്പ്</span> :${sigSrc?'<img class="lvd-sig" src="'+sigSrc+'" alt="">':'<span class="lvd-line"></span>'}</td></tr>
   <tr><td><span class="lvd-k">പേര്</span> :<span class="lvd-line"></span></td><td><span class="lvd-k">പേര്</span> : <b>${esc(a.name)}</b></td></tr>
   <tr><td><span class="lvd-k">SPHI / PHI</span> :<span class="lvd-line"></span><div class="lvd-cap">(അനുമതി നൽകുന്ന ഉദ്യോഗസ്ഥൻ)</div></td><td class="lvd-me">${esc(a.desig)}<br>${esc(lvaCircleText(a.circle))}<br>${esc(jdCorp())}</td></tr>
  </tbody></table></div>`}
function lvaRead(){const a=lvaCur||lvaBlank();const v=id=>{const el=$(id);return el?el.value:''};const r=document.querySelector('input[name="lvaReason"]:checked');
  a.reason=r?r.value:a.reason;a.other=lvaClean(v('#lvaOther'),160);a.from=v('#lvaFrom')||a.from;a.to=v('#lvaTo')||a.from;if(a.to<a.from)a.to=a.from;
  a.half=!!($('#lvaHalf')&&$('#lvaHalf').checked)&&a.from===a.to;a.part=v('#lvaPart')==='an'?'an':'fn';
  a.types=[...document.querySelectorAll('#lvaTypes input:checked')].map(x=>x.value);a.typeOther=lvaClean(v('#lvaTypeOther'),60);a.count=lvaClean(v('#lvaCount'),60);a.dutyOff=lvaClean(v('#lvaDutyOff'),120);
  a.name=lvaClean(v('#lvaName'))||a.name;a.desig=lvaClean(v('#lvaDesig'))||a.desig;a.circle=lvaClean(v('#lvaCircle'))||a.circle;a.date=v('#lvaDate')||a.date;a.place=lvaClean(v('#lvaPlace'))||a.place;
  a.sig=!!($('#lvaSig')&&$('#lvaSig').checked);lvaCur=a;return a}
function lvaFill(a){lvaCur=lvaNorm(a);a=lvaCur;
  $('#lvaReason').innerHTML=LVA_REASONS.map(r=>'<label class="lva-ch"><input type="radio" name="lvaReason" value="'+r[0]+'"'+(a.reason===r[0]?' checked':'')+'><span>'+esc(r[1])+' <small class="en">('+r[2]+')</small></span></label>').join('');
  $('#lvaTypes').innerHTML=LVA_TYPES.map(t=>'<label class="lva-ch lva-t"><input type="checkbox" value="'+t[0]+'"'+(a.types.includes(t[0])?' checked':'')+'><span>'+esc(t[1])+' <small class="en">('+t[2]+')</small></span></label>').join('');
  const set=(id,v)=>{const el=$(id);if(el)el.value=v==null?'':v};
  set('#lvaOther',a.other);set('#lvaFrom',a.from);set('#lvaTo',a.to);set('#lvaPart',a.part);set('#lvaTypeOther',a.typeOther);set('#lvaCount',a.count);set('#lvaDutyOff',a.dutyOff);set('#lvaName',a.name);set('#lvaDesig',a.desig);set('#lvaCircle',a.circle);set('#lvaDate',a.date);set('#lvaPlace',a.place);
  $('#lvaHalf').checked=a.half;$('#lvaSig').checked=a.sig;$('#lvaSigWrap').hidden=!profileSig(meDoc);lvaPaint()}
function lvaPaint(){const a=lvaRead();const d=lvaDays(a);
  $('#lvaOther').hidden=a.reason!=='oth';$('#lvaTypeOther').hidden=!a.types.includes('oth');$('#lvaCountWrap').hidden=!a.types.includes('cl');if($('#lvaDutyWrap'))$('#lvaDutyWrap').hidden=!a.types.includes('dof');
  $('#lvaHalfWrap').hidden=a.from!==a.to;$('#lvaPart').hidden=!a.half;
  if(a.types.includes('cl')&&!a.count&&!lvaPaint.typed){const s=lvaClSuggest(a);if(s){a.count=s;$('#lvaCount').value=s}}
  const used=lvaClUsedBefore(a);$('#lvaCountHint').textContent='ഈ ഫോണിൽ സേവ് ചെയ്ത ഈ വർഷത്തെ കാഷ്വൽ ലീവ്: '+lvaNum(used||0).replace('അര','½')+' ദിവസം (മുമ്പ് എടുത്തവ ഇതിൽ ഇല്ലെങ്കിൽ എണ്ണം തിരുത്തുക · edit if you took leave before using the app)';
  $('#lvaDays').innerHTML=d?'🗓️ <b>'+(d===0.5?'അര ദിവസം (½ day)':d+' ദിവസം ('+d+(d>1?' days':' day')+')')+'</b> · '+esc(lvaDmy(a.from))+' ('+esc(lvaWd(a.from))+')'+(a.to!==a.from?' – '+esc(lvaDmy(a.to))+' ('+esc(lvaWd(a.to))+')':''):'⚠️ തീയതി ശരിയാക്കുക (Check the dates)';
  $('#lvaPrev').innerHTML='<div class="lva-a4">'+lvaDocHTML(a)+'</div>';lvaScale();lvaJset('cur',a)}
function lvaScale(){const p=$('#lvaPrev');const d=p&&p.querySelector('.lva-a4');if(!d)return;const w=p.clientWidth||340;const sc=Math.min(1,w/794);d.style.transform='scale('+sc+')';p.style.height=Math.ceil(1123*sc)+'px'}
window.addEventListener('resize',()=>{if($('#v-leave')&&$('#v-leave').classList.contains('active'))lvaScale()});
function lvaSave(quiet){const a=lvaRead();if(!lvaDays(a)){toast('⚠️ തീയതി ശരിയാക്കുക (Check the dates)');return null}if(!a.types.length){toast('⚠️ ലീവിന്റെ തരം തിരഞ്ഞെടുക്കുക (Pick a leave type)');return null}
  if(!a.id)a.id='lv'+Date.now().toString(36);a.savedAt=Date.now();let l=lvaJget('list',[]);if(!Array.isArray(l))l=[];l=l.filter(x=>x&&x.id!==a.id);l.unshift(a);l=l.slice(0,LVA_LIST_MAX);
  if(!lvaJset('list',l)){toast('⚠️ സേവ് ചെയ്യാനായില്ല (Could not save)');return null}
  lvaJset('prof',{name:a.name,desig:a.desig,circle:a.circle,place:a.place});lvaCur=a;lvaJset('cur',a);lvaRenderList();if(!quiet)toast('✅ അപേക്ഷ സേവ് ചെയ്തു (Saved on this phone)');return a}
function lvaRenderList(){if(typeof lvaRenderBalance==='function')lvaRenderBalance();const l=lvaList();$('#lvaListN').textContent=l.length?String(l.length):'';
  $('#lvaList').innerHTML=l.length?l.map(x=>'<div class="lva-item"><div class="lva-it"><b>'+esc(lvaDmy(x.from))+(x.to!==x.from?' – '+esc(lvaDmy(x.to)):'')+'</b> · '+esc(lvaNum(lvaDays(x)))+' ദിവസം<br><small>'+esc(lvaTypeText(x)||'')+(x.types.includes('cl')&&x.count?' ('+esc(x.count)+')':'')+'</small></div><div class="lva-ib"><button type="button" class="btn out sm" data-lvaopen="'+esc(x.id)+'">✏️ തുറക്കുക <small class="en">(Open)</small></button><button type="button" class="btn out sm" data-lvaprint="'+esc(x.id)+'">🖨️ പ്രിന്റ്</button><button type="button" class="btn out sm del" data-lvadel="'+esc(x.id)+'">🗑</button></div></div>').join(''):'<p class="hint">ഇതുവരെ ഇല്ല <span class="en">(None yet)</span></p>'}
function lvaOpen(){lvaSetMode('filled');lvaPaint.typed=false;lvaFill(lvaJget('cur',null)||lvaBlank());lvaRenderList();show('v-leave');setTimeout(lvaScale,0)}
async function lvaPrint(a){a=a||lvaSave(true);if(!a)return;let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}
  ps.className='lvsheet';ps.innerHTML=lvaDocHTML(a);document.body.classList.add('pf','lvpf');
  /* the leave form is a plain A4 sheet: the report page header / footer lines are switched off only while it prints */
  let st=$('#lvaPageCss');if(!st){st=document.createElement('style');st.id='lvaPageCss';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 portrait;margin:0;@top-left{content:none}@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}}';
  if(window.__pdfSilent)return a;
  const done=()=>{lvaEndPrint();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();return a}
function lvaEndPrint(){document.body.classList.remove('pf','lvpf');const st=$('#lvaPageCss');if(st)st.remove();const ps=$('#printSheet');if(ps&&ps.classList.contains('lvsheet')){ps.innerHTML='';ps.className=''}}
async function lvaBuildPdf(a){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const box=document.createElement('div');box.className='lva-pdfbox';box.innerHTML='<div class="lva-a4 lva-pdf">'+lvaDocHTML(a)+'</div>';document.body.appendChild(box);
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;await Promise.all([...box.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0));
    const pg=box.firstChild;const cv=await window.html2canvas(pg,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1123,windowWidth:1024});
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297);
    const name='Leave-Application-'+(a.from||'').replace(/-/g,'')+'.pdf';const blob=pdf.output('blob');
    return {file:new File([blob],name,{type:'application/pdf'}),blob,name,title:'ലീവ് അപേക്ഷ '+lvaDmy(a.from),pages:pdf.getNumberOfPages()}}
  finally{box.remove()}}
async function lvaShare(){const a=lvaSave(true);if(!a)return;const b=$('#lvaShare');if(b)b.disabled=true;
  try{const r=await lvaBuildPdf(a);window.__lastLeavePdf=r;if(window.__pdfSilent)return r;await sharePdf(r,'#lvaShare','ലീവ് അപേക്ഷ')}
  catch(e){console.error(e);toast('⚠️ PDF ഉണ്ടാക്കാനായില്ല (PDF failed): '+(e.message||e),5000)}finally{if(b)b.disabled=false}}
function lvaBind(){const v=$('#v-leave');if(!v||lvaBind.ok)return;lvaBind.ok=1;
  v.addEventListener('input',ev=>{if(ev.target&&ev.target.id==='lvaCount')lvaPaint.typed=true;if(ev.target&&ev.target.closest('.lva-form'))lvaPaint()});
  v.addEventListener('change',ev=>{if(ev.target&&ev.target.closest('.lva-form')){if(ev.target.id==='lvaFrom'||ev.target.id==='lvaTo'||ev.target.id==='lvaHalf'||ev.target.closest('#lvaTypes')){if(!lvaPaint.typed&&$('#lvaCount'))$('#lvaCount').value=''}
    if(ev.target.id==='lvaFrom'&&$('#lvaTo')&&$('#lvaTo').value<ev.target.value)$('#lvaTo').value=ev.target.value;lvaPaint()}});
  v.addEventListener('click',ev=>{const t=ev.target;
    if(t.closest('#lvaCountAuto')){lvaPaint.typed=false;$('#lvaCount').value='';lvaPaint();return}
    if(t.closest('#lvaPrint')){void lvaPrint();return}
    if(t.closest('#lvaShare')){void lvaShare();return}
    if(t.closest('#lvaSave')){lvaSave();return}
    if(t.closest('#lvaNew')){lvaPaint.typed=false;lvaFill(lvaBlank());toast('📝 പുതിയ അപേക്ഷ (New application)');return}
    if(t.closest('#lvaBack')){show('v-dash');return}
    const o=t.closest('[data-lvaopen]');if(o){const x=lvaList().find(y=>y.id===o.dataset.lvaopen);if(x){lvaPaint.typed=!!x.count;lvaFill(x);window.scrollTo(0,0)}return}
    const p=t.closest('[data-lvaprint]');if(p){const x=lvaList().find(y=>y.id===p.dataset.lvaprint);if(x)void lvaPrint(x);return}
    const d=t.closest('[data-lvadel]');if(d){void (async()=>{if(!await ask('ഈ അപേക്ഷ ഈ ഫോണിൽ നിന്ന് മായ്ക്കണോ? <span class="en">(Delete this saved application?)</span>',{yes:'മായ്ക്കുക',danger:true}))return;
      let l=lvaJget('list',[]);if(!Array.isArray(l))l=[];lvaJset('list',l.filter(x=>x&&x.id!==d.dataset.lvadel));if(lvaCur&&lvaCur.id===d.dataset.lvadel)lvaCur.id='';lvaRenderList()})();return}});
  document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('[data-lv-open]')){ev.preventDefault();lvaOpen()}})}
lvaBind();
/* ===== v102 (t379u): manual / blank printable leave form – the same സമർപ്പണം form with blank pen-writing lines,
   tick boxes for the leave types and the reasons printed without strike-through. Nothing is saved or written for it. ===== */
let lvaMode='filled',lvaBlankPre=false;
/* v103 (t381u): blank-form prefill values (name / designation / circle) – editable in the blank panel, kept in memory only (nothing saved) */
let lvaBlankMe=null;
const lvbDot=cls=>'<span class="lvb-dot'+(cls?' '+cls:'')+'"></span>';
function lvaBlankSrc(){const a=lvaCur?lvaNorm(lvaCur):lvaBlank();return {name:a.name,desig:a.desig,circle:a.circle}}
function lvaBlankMeVals(){if(!lvaBlankMe)lvaBlankMe=lvaBlankSrc();return lvaBlankMe}
function lvaBlankMeSync(){const m=lvaBlankMeVals();const set=(id,v)=>{const el=$(id);if(el&&el.value!==v)el.value=v};set('#lvaBlankName',m.name);set('#lvaBlankDesig',m.desig);set('#lvaBlankCircle',m.circle);const w=$('#lvaBlankMe');if(w)w.hidden=!lvaBlankPre}
function lvaBlankDocHTML(pre){const a=lvaCur?lvaNorm(lvaCur):lvaBlank();const box='<span class="lvb-bx"></span>';const bm=pre?lvaBlankMeVals():null;
  const me=pre?{n:bm.name?esc(bm.name):'',d:bm.desig?esc(bm.desig):'',c:bm.circle?esc(lvaCircleText(bm.circle)):''}:null;
  const types=LVA_TYPES.map(t=>'<span class="lvb-tp">'+box+esc(t[1])+(t[0]==='oth'?' : '+lvbDot('s'):'')+'</span>').join('');
  return `<div class="lvdoc lvb" lang="ml"><div class="lvd-h">സമർപ്പണം</div>
  <div class="lvd-sub"><b>വിഷയം</b> : ലീവ് അപേക്ഷ</div>
  <p class="lvd-body lvb-body"><span class="lvd-on">${esc(LVA_REASONS[0][1])}</span> / <span class="lvd-on">${esc(LVA_REASONS[1][1])}</span> / മറ്റ് കാരണം : ${lvbDot('m')}<br><span class="lvb-nw">${lvbDot('d')} മുതൽ</span> <span class="lvb-nw">${lvbDot('d')} വരെ</span> <span class="lvb-nw">(ആകെ ${lvbDot('xs')} ദിവസം)</span><br>ലീവ് അനുവദിച്ച് നൽകണമെന്ന് അപേക്ഷിക്കുന്നു.</p>
  <div class="lvb-type"><div class="lvd-type lvb-tl"><b>ലീവിന്റെ തരം</b> : ${lvbDot('l')}</div><div class="lvd-type lvb-tl lvb-cl">(കാഷ്വൽ ലീവ് എണ്ണം : ${lvbDot('s')} / ${LVA_CL_MAX})</div>
  <div class="lvd-type lvb-tl lvb-dof">(ഡ്യൂട്ടി ഓഫ് ആണെങ്കിൽ — ഡ്യൂട്ടി ചെയ്ത അവധി ദിവസം / തീയതി :<br><span class="lvb-dofw">${lvbDot('dofw')})</span></div>
  <div class="lvb-grid">${types}</div></div>
  <div class="lvd-pd lvb-pd"><div>സ്ഥലം : ${pre?esc(a.place):lvbDot('m')}</div><div>തീയതി : ${lvbDot('m')}</div></div>
  <table class="lvd-sg lvb-sg"><tbody>
   <tr><td><span class="lvd-k">ഒപ്പ്</span> :<span class="lvd-line"></span></td><td><div class="lvb-faith">വിശ്വസ്തതയോടെ,</div><span class="lvd-k">ഒപ്പ്</span> :<span class="lvd-line"></span></td></tr>
   <tr><td><span class="lvd-k">പേര്</span> :<span class="lvd-line"></span></td><td><span class="lvd-k">പേര്</span> : ${me?(me.n?'<b>'+me.n+'</b>':'<span class="lvd-line"></span>'):'<span class="lvd-line"></span>'}</td></tr>
   <tr><td><span class="lvd-k">SPHI / PHI</span> :<span class="lvd-line"></span><div class="lvd-cap">(അനുമതി നൽകുന്ന ഉദ്യോഗസ്ഥൻ)</div></td><td class="lvd-me">${me?(me.d?me.d:'<span class="lvb-ml">തസ്തിക</span> : <span class="lvd-line"></span>')+'<br>'+(me.c?me.c:'<span class="lvb-ml">സർക്കിൾ</span> : <span class="lvd-line"></span>'):'<span class="lvb-ml">തസ്തിക</span> : <span class="lvd-line"></span><br><span class="lvb-ml">സർക്കിൾ</span> : <span class="lvd-line"></span>'}<br>${esc(jdCorp())}</td></tr>
  </tbody></table></div>`}
function lvaBlankPaint(){const p=$('#lvaBlankPrev');if(!p)return;lvaBlankMeSync();p.innerHTML='<div class="lva-a4">'+lvaBlankDocHTML(lvaBlankPre)+'</div>';lvaBlankScale()}
function lvaBlankScale(){const p=$('#lvaBlankPrev');const d=p&&p.querySelector('.lva-a4');if(!d)return;const w=p.clientWidth||340;const sc=Math.min(1,w/794);d.style.transform='scale('+sc+')';p.style.height=Math.ceil(1123*sc)+'px'}
function lvaSetMode(m){lvaMode=m==='blank'?'blank':'filled';const bl=lvaMode==='blank';const v=$('#v-leave');if(!v)return;
  v.classList.toggle('lva-isblank',bl);const fb=v.querySelector('.lva-form');if(fb)fb.hidden=bl;const bb=$('#lvaBlankBox');if(bb)bb.hidden=!bl;
  [['#lvaModeFilled',!bl],['#lvaModeBlank',bl]].forEach(([s,on])=>{const b=$(s);if(b){b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')}});
  if(bl){try{lvaRead()}catch(e){}lvaBlankMe=null;lvaBlankPaint()}else lvaScale()}
async function lvaPrintHTML(html){let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}
  ps.className='lvsheet';ps.innerHTML=html;document.body.classList.add('pf','lvpf');
  let st=$('#lvaPageCss');if(!st){st=document.createElement('style');st.id='lvaPageCss';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 portrait;margin:0;@top-left{content:none}@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}}';
  if(window.__pdfSilent)return true;
  const done=()=>{lvaEndPrint();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();return true}
async function lvaBlankPrint(){return lvaPrintHTML(lvaBlankDocHTML(lvaBlankPre))}
async function lvaBuildBlankPdf(){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const box=document.createElement('div');box.className='lva-pdfbox';box.innerHTML='<div class="lva-a4 lva-pdf">'+lvaBlankDocHTML(lvaBlankPre)+'</div>';document.body.appendChild(box);
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    const cv=await window.html2canvas(box.firstChild,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1123,windowWidth:1024});
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297);
    const name='Leave-Application-Blank.pdf';const blob=pdf.output('blob');
    return {file:new File([blob],name,{type:'application/pdf'}),blob,name,title:'ലീവ് അപേക്ഷ (ബ്ലാങ്ക് ഫോം)',pages:pdf.getNumberOfPages()}}
  finally{box.remove()}}
async function lvaBlankShare(){const b=$('#lvaBlankShare');if(b)b.disabled=true;
  try{const r=await lvaBuildBlankPdf();window.__lastLeaveBlankPdf=r;if(window.__pdfSilent)return r;await sharePdf(r,'#lvaBlankShare','ലീവ് അപേക്ഷ')}
  catch(e){console.error(e);toast('⚠️ PDF ഉണ്ടാക്കാനായില്ല (PDF failed): '+(e.message||e),5000)}finally{if(b)b.disabled=false}}
function lvaBlankBind(){const v=$('#v-leave');if(!v||lvaBlankBind.ok)return;lvaBlankBind.ok=1;
  v.addEventListener('click',ev=>{const t=ev.target;const m=t.closest&&t.closest('[data-lvamode]');if(m){lvaSetMode(m.dataset.lvamode);return}
    if(t.closest&&t.closest('#lvaBlankPrint')){void lvaBlankPrint();return}
    if(t.closest&&t.closest('#lvaBlankShare')){void lvaBlankShare();return}});
  v.addEventListener('change',ev=>{if(ev.target&&ev.target.id==='lvaBlankPre'){lvaBlankPre=!!ev.target.checked;lvaBlankPaint()}});
  v.addEventListener('input',ev=>{const t=ev.target;if(t&&/^lvaBlank(Name|Desig|Circle)$/.test(t.id||'')){const m=lvaBlankMeVals();m[{lvaBlankName:'name',lvaBlankDesig:'desig',lvaBlankCircle:'circle'}[t.id]]=lvaClean(t.value);const p=$('#lvaBlankPrev');if(p){p.innerHTML='<div class="lva-a4">'+lvaBlankDocHTML(lvaBlankPre)+'</div>';lvaBlankScale()}}});
  window.addEventListener('resize',()=>{if(lvaMode==='blank'&&v.classList.contains('active'))lvaBlankScale()})}
lvaBlankBind();
window.__lva={blankDocHTML:lvaBlankDocHTML,setMode:lvaSetMode,blankPrint:lvaBlankPrint,buildBlankPdf:lvaBuildBlankPdf,blankShare:lvaBlankShare,get mode(){return lvaMode},get blankPre(){return lvaBlankPre},open:lvaOpen,docHTML:lvaDocHTML,days:lvaDays,norm:lvaNorm,blank:lvaBlank,fill:lvaFill,read:lvaRead,save:lvaSave,list:lvaList,print:lvaPrint,endPrint:lvaEndPrint,buildPdf:lvaBuildPdf,share:lvaShare,clSuggest:lvaClSuggest,TYPES:LVA_TYPES,REASONS:LVA_REASONS,wd:lvaWd,dmy:lvaDmy};
window.__app={pdfToImages,buildReportImages,buildEntryImages,shareImages,pdfRecord,get DIARY_FOOT(){return DIARY_FOOT},footCanvas,omOrd,omPlace,omEnsure,omRec,get OM(){return OM},spHeadHTML,renderFormPhotos,massOnlyE,massTitleOf,isGroupCat,grpPhoto,get WORK_PHOTO_MAX(){return WORK_PHOTO_MAX},nrText,resetForm,spSerial,spWorkersOf,spTimeOf,hasSpecial,lhLineE,lhLineL,jdLineE,jdLineL,placeDetailE,placeDetailL,get shareText(){return shareText},APP_VER,circTypesOut,get xcTypes(){return xcTypes},catSumText,kindsOf,worksText,get JDC(){return JDC},jdSetCfg,jdLine,jdHTML,jdParts,catSumHTML,JD_DEFAULTS,secStrip,nameAliasOf,nameKey,reportNamesOf,entryData,rgFitStamped,rgFitStampedAll,rtMergeVd,rvKeepVisits,rtById,vdn,exifGps,fileGps,stampCanvas,gpGetFix,gpStampLines,gpBadge,gpFmt,gpReset:()=>{gpFix=null;gpDenied=false;gpWarned=false},get gpState(){return {fix:gpFix,denied:gpDenied,warned:gpWarned}},secToday,secWhoHTML,rtSecs,rtSecNorm,rtAssign,rtSecOfPlace,rtSecLabel,wkPrefillFor,lvResolveSec,lvSecFor,rtCur:()=>rtCur(),setCur:id=>{rtCurId=id},route:()=>route,routes:()=>rtRoutes,setRoutes:r=>{rtRoutes=rtNormRoutes({routes:r});rtRebuild();rtSaveLocal();refreshRtChrome();if(typeof rgRender==='function')rgRender()},rtNormRoutes,rtRouteOf,rpPlaceName,rtPush,routeLoad,rvCounts,rvIdx:()=>rvIdx,rvEnsureFor,rvIngest,rpSnapshotFromForm,rpCapHTML,routeSummaryHTML,rsCleanedByHTML,entryWorkerNames,lvCoverNameSet,balanceRouteSummary,layoutPrintRouteSummary,rsEvenSizes,rsPrintMetrics,hoistRsPdf,openRpSheet,openRoute,rtWeekStart,rtDow,curPhotosRef:()=>curPhotos,rvOrd,formOrd,refreshFormOrd,ordHTML,rvLast,editEntry,PH_CAT_ORDER,phCatOf,inferredPhotoCat,workPhotoCat,catHeadingHTML,photoKindPacksHTML,squadAlertsHTML,saSnapshotFromForm,nightOfficersHTML,noSnapshotFromForm,noNormMob,noPretty,noItem,fillNoForm,clearNoForm,noRowsFromForm,noRemember,noRecent,saWindow,saMaskNum,saBodyOf,saCleanName,renderFormSa,PDF_MOTTO,PDF_PAGE,pdfMottoText,printFormal,preparePrintSheet,openPdfForPrint,containRasterImgs,packPhotoRows,pdfMottoHTML,mottoCircleAnd,mottoMeta,paintRvMotto,KIND,DATE_AHEAD_MAX,saveErrorMsg,WORK_PHOTO_MAX,PH_NOTE_MAX,INLINE_LIMIT,PHOTO_CHUNK,DEL_CHUNK,persistDraft,restoreDraft,draftClear,deleteEntry,get curPhotos(){return curPhotos},setCurPhotos(a){curPhotos=a||[];renderFormPhotos()},photoFramesHTML,dailyEntryHTML,entryHTML,entryReportId,upsertReportDoc,rvHeading,rvCircleText,placeTitle,placePickerLabel,placeOptionsHTML,isCityPlaceName,get places(){return places},dateHorizon,addDays,includeDateInRange,today,reviewPdfHTML,htmlToPdf,buildReportPdf,buildEntryPdf,formalHTML,entryPdfHTML,fullReportMeta,officerRemarkUrl,publicFeedbackUrl,publicBase,PUBLIC_BASE,qrPairHTML,prettyLink,parseReportId,isAscii,loadFieldRemarks,fieldRemarksHTML,officerReturn,reviewMonthHTML,phCap,phNoteOf,hasStoredType,placeTypeOf,photoStatus,photoProof,teamBlockHTML,teamPhotosOf,isTeamKind,isRouteKind,isRoutePhoto,isTeamGroupKind,isGroupEnd,workPhotosOf,photoTakenLine,tsToLocalInput,fileTakenAt,TEAM_SINGLE_MAX,get dailyTypes(){return dailyTypes},get nightTypes(){return nightTypes},nightItems,nightLabels,get circles(){return circles},jdLine,circleName,JD_CITY,JD_CIRCLE_DEFAULT,get entries(){return entries},get meDoc(){return meDoc},get me(){return me},WORKER_DESIG,workersOf,workerLabel,preparedDesig,crewOf,nameKey,compactSig,db,F,entryPdfHTML,formalHTML,rgGridHTML,rgSnapshotFromForm,rgIds,rgRender,rgStatusHTML,rgTexts,RG_TXT_N0,swSnapshotFromForm,swStatusHTML,swItemsRef:()=>swItems,get swItems(){return swItems},setSwItems(a){swItems=a||[]},swTitlesRef:()=>swTitles,get rgOn(){return rgOn},set rgOn(v){rgOn=v},get rgSel(){return rgSel},set rgSel(v){rgSel=v},wkNorm,wkOf,wkText,wkSig,wkHas,wkClone,wkAddName,wkRemoveName,wkRemember,wkLoad,wkPush,wkCapHTML,wkPackHTML,wkBlockHTML,wkMeName,wkPrevOf,wkSamePlace,wkSameCat,wkSameRoute,wkCellText,wkWorkLive,wkCommitPending,wkPrefill,wkApplyDefaultsToEntry,wkOpenSheet,wkCloseSheet,wkScrollToBadge,wkCycleMissing,wkBadgeHTML,wkSumPill,wkPhotosOfRoute,wkPhotosOfCat,wkFlatNames,get wkSheetId(){return wkSheetId},wkPinName,wkPinRole,wkNormCrew,wkCrewBoxHTML,wkEmptyCrew,renderWkCrew,lvNorm,lvRender,lvPDFHTML,lvSnapshotFromForm,lvSubNames,lvCrewPeople,lvSuggestPeople,lvAddPerson,lvCommitPending,lvOpenCrewSheet,initLvUi,obsNorm,obsCaption,obsAdd,obsToggleChip,OBS_CHIPS,get obsDraft(){return obsDraft},setObsDraft(a){obsDraft=a&&typeof a==='object'?{t:String(a.t||''),p:String(a.p||''),chip:String(a.chip||'')}:{t:'',p:'',chip:''}},wkLoadLocal,wkWipeMem(){wkCrew=wkEmptyCrew()},get wkObs(){return wkObs},setWkObs(a){wkObs=obsNorm(a);if(typeof lvRender==='function')lvRender()},get wkLeave(){return wkLeave},setWkLeave(a){wkLeave=lvNorm(a);if(typeof lvRender==='function')lvRender();if(typeof rgRender==='function')rgRender()},get wkSubs(){return wkSubs},setWkSubs(a){wkSubs=(a||[]).map(wkCleanName).filter(Boolean).slice(0,WK_SUBS_MAX)},phFullSrc,coverRasterImgs,WK_PRESET,get wkCrew(){return wkCrew},setWkCrew(a){wkCrew=wkNormCrew(a);wkSaveLocal();if(typeof renderWkCrew==='function')renderWkCrew()},WK_ROLES_MAX,WK_NAMES_MAX,get wkNames(){return wkNames},get wkRoles(){return wkRoles},setWkNames(a){wkNames=(a||[]).map(wkCleanName).filter(Boolean).slice(0,WK_MRU_MAX)},fs:{getDocs,getDoc,collection,doc,updateDoc,setDoc,deleteDoc,query,where}};
Object.assign(window.__app,{wkPickHTML,wkIsAuto,wkAutoFill,wkFillSiblings,wkMergeList,wkpOpen,wkpClose,saFormItems,saLoadFromEntry,saItemSnap,rsDoneWk,saTickedCats,secCapHTML,wkOrd});Object.defineProperties(window.__app,{wkpState:{get:()=>wkpState},saManual:{get:()=>saManual},saNotes:{get:()=>saNotes},saCats:{get:()=>saCats}});
(function initDock(){syncDock();if(window.ResizeObserver){const d=$('#bottomDock');if(d)new ResizeObserver(syncDock).observe(d)}
  addEventListener('resize',syncDock);addEventListener('orientationchange',()=>setTimeout(syncDock,80));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(syncDock).catch(()=>{});
  setTimeout(syncDock,300);setTimeout(syncDock,1200)})();

/* ===== v104 (pt388u, pt389u): delete-safe work-count ledger, ALL work types weekly/monthly counts + dates + manual override, yearly leave balance, 1-page monthly summary card, backup/restore, range report, monthly calendar, duplicate-photo warning ===== */
/* Draft: keep work-count records and manual corrections when the phone's localStorage is full. */
const wcDur={mem:Object.create(null),ready:false,p:null,dbp:null,chain:Promise.resolve(),early:Object.create(null),state:Object.create(null),initial:Object.create(null),loadFail:false};
const wcDurOwns=k=>typeof k==='string'&&(k.startsWith('bhWcl.')||k.startsWith('bhWco.'));
function wcDurLs(k){try{return localStorage.getItem(k)}catch(_){return null}}
function wcDurParse(s,k){try{const o=JSON.parse(s||'null');if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch(_){}return k.startsWith('bhWcl.')?{v:1,items:{}}:{}}
function wcDurOpen(){
 if(!wcDur.dbp)wcDur.dbp=new Promise((res,rej)=>{try{
  const r=indexedDB.open('bhadram-work-counts',1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv')};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();wcDur.dbp=null};res(d)};
  r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('IndexedDB blocked'));
 }catch(e){rej(e)}}).catch(e=>{wcDur.dbp=null;throw e});
 return wcDur.dbp;
}
function wcDurTx(mode,fn){return wcDurOpen().then(d=>new Promise((res,rej)=>{try{
 const tx=d.transaction('kv',mode),st=tx.objectStore('kv');let out;fn(st,v=>{out=v});
 tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('IndexedDB aborted'));
 }catch(e){rej(e)}}))}
function wcDurDelta(to,before,after){
 before=before||{};after=after||{};
 for(const k of Object.keys(before))if(!Object.prototype.hasOwnProperty.call(after,k))delete to[k];
 for(const k of Object.keys(after))if(JSON.stringify(before[k])!==JSON.stringify(after[k]))to[k]=after[k];
 return to;
}
function wcDurApply(k,targetRaw,beforeRaw,afterRaw){
 if(beforeRaw===afterRaw)return targetRaw;
 const t=wcDurParse(targetRaw,k),b=wcDurParse(beforeRaw,k),a=wcDurParse(afterRaw,k);
 if(k.startsWith('bhWcl.')){
  t.items=t.items||{};wcDurDelta(t.items,b.items||{},a.items||{});
  return JSON.stringify(t);
 }
 for(const p of new Set([...Object.keys(b),...Object.keys(a)])){
  if(JSON.stringify(b[p])===JSON.stringify(a[p]))continue;
  const x=wcDurDelta({...(t[p]||{})},b[p]||{},a[p]||{});
  if(Object.keys(x).length)t[p]=x;else delete t[p];
 }
 return JSON.stringify(t);
}
function wcDurGet(k){return Object.prototype.hasOwnProperty.call(wcDur.mem,k)?wcDur.mem[k]:wcDurLs(k)}
let wcDurChannel=null;
try{wcDurChannel=new BroadcastChannel('bhadram-work-counts');wcDurChannel.onmessage=ev=>{const d=ev.data||{};if(wcDurOwns(d.k)&&typeof d.v==='string'){wcDur.mem[d.k]=d.v;try{renderWcDash()}catch(_){}}}}catch(_){}
function wcDurPersist(k,raw,lsOk){
 const rec={v:raw,ls:wcDurLs(k)};
 const st={lsOk,idbOk:null,p:null};wcDur.state[k]=st;
 const p=wcDur.chain.then(()=>{
  if(wcDur.loadFail)return false; /* never overwrite unread IndexedDB records */
  return wcDurTx('readwrite',s=>{s.put(rec,k)}).then(()=>true,()=>false);
 }).then(ok=>{
  st.idbOk=ok;
  if(!lsOk&&!ok&&wcDur.state[k]===st){try{toast('⚠️ ജോലിയുടെ കണക്ക് സേവ് ചെയ്യാനായില്ല. ഫോൺ സ്റ്റോറേജ് പരിശോധിക്കുക (Work count could not be saved)',7000)}catch(_){}}
  return ok;
 }).catch(()=>{st.idbOk=false;return false});
 st.p=p;wcDur.chain=p;
 try{if(wcDurChannel)wcDurChannel.postMessage({k,v:raw})}catch(_){}
}
function wcDurSet(k,raw){
 const before=wcDurGet(k);
 if(!wcDur.started){wcDur.initial=wcDurLocalBackup();wcDur.started=true}
 let lsOk=false;try{localStorage.setItem(k,raw);lsOk=true}catch(_){}
 wcDur.mem[k]=raw;
 if(!wcDur.ready){
  (wcDur.early[k]||(wcDur.early[k]=[])).push({before,after:raw});
  wcDur.state[k]={lsOk,idbOk:null,p:null};
  return true;
 }
 wcDurPersist(k,raw,lsOk);
 return true;
}
function wcDurLocalBackup(){const o=Object.create(null);try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(wcDurOwns(k))o[k]=wcDurLs(k)}}catch(_){}return o}
function wcDurReady(){
 if(wcDur.p)return wcDur.p;
 if(!wcDur.started){wcDur.initial=wcDurLocalBackup();wcDur.started=true}
 wcDur.p=(async()=>{
  let all=Object.create(null);
  try{
   all=await wcDurTx('readonly',(s,done)=>{const ks=s.getAllKeys(),vs=s.getAll();vs.onsuccess=()=>{const o=Object.create(null);(ks.result||[]).forEach((k,i)=>{if(wcDurOwns(k))o[k]=vs.result[i]});done(o)}});
   wcDur.loadFail=false;
  }catch(_){
   wcDur.loadFail=true;wcDur.p=null;return false;
  }
  const keys=new Set([...Object.keys(all),...Object.keys(wcDur.initial),...Object.keys(wcDur.early)]);
  wcDur.ready=true;
  for(const k of keys){
   const lv=Object.prototype.hasOwnProperty.call(wcDur.initial,k)?wcDur.initial[k]:null;
   const saved=all[k];let use=lv;
   if(saved&&typeof saved.v==='string'){
    use=saved.v;
    if(lv!=null&&lv!==saved.ls&&lv!==saved.v)use=wcDurApply(k,saved.v,saved.ls,lv);
   }
   const changes=wcDur.early[k]||[];
   for(const c of changes)use=wcDurApply(k,use,c.before,c.after);
   delete wcDur.early[k];
   if(use==null)continue;
   wcDur.mem[k]=use;
   if(changes.length||!saved||saved.v!==use||saved.ls!==wcDurLs(k)){
    let lsOk=wcDurLs(k)===use;
    if(!lsOk&&changes.length){try{localStorage.setItem(k,use);lsOk=true}catch(_){}}
    wcDurPersist(k,use,lsOk);
   }else wcDur.state[k]={lsOk:wcDurLs(k)===use,idbOk:true,p:null};
  }
  try{renderWcDash();bkRefreshMeta();if($('#v-report')?.classList.contains('active'))makeReport();if($('#v-new')?.classList.contains('active'))refreshFormOrd()}catch(_){}
  return true;
 })();
 return wcDur.p;
}
async function wcDurFlush(){let p;do{p=wcDur.chain;await p}while(p!==wcDur.chain)}
async function wclEnsureDurable(e){
 if(!e||!e.id||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))return true;
 await wcDurReady();
 if(!wcDur.ready)return false;
 const k=wclKey(),o=wclRead();
 o.items[e.id]=wclRec(e,1);
 wclWriteKey(k,o);
 await wcDurFlush();
 if(wcDurGet(k)!=null){
  const cur=wcDurParse(wcDurGet(k),k);
  if(!cur.items||!cur.items[e.id])return false;
 }
 const st=wcDur.state[k];
 return !!(st&&(st.lsOk||st.idbOk));
}

const WCL_MAX=2500;
const wclUid=()=>(me&&me.uid)||'x';
const wclKey=()=>'bhWcl.'+wclUid();
const wcoKey=()=>'bhWco.'+wclUid();
function wclRead(){try{const j=JSON.parse(wcDurGet(wclKey())||'null');if(j&&j.items&&typeof j.items==='object')return j}catch(_){}return {v:1,items:{}}}
function wclWriteKey(k,o){try{const ks=Object.keys(o.items||{});if(ks.length>WCL_MAX){ks.sort((a,b)=>String(o.items[a].d||'').localeCompare(String(o.items[b].d||''))).slice(0,ks.length-WCL_MAX).forEach(k2=>delete o.items[k2])}return wcDurSet(k,JSON.stringify(o))}catch(_){return false}}
function wclWrite(o){return wclWriteKey(wclKey(),o)}
function wclRec(e,del){
  const ph=e&&e.phPlaces&&typeof e.phPlaces==='object'?Object.values(e.phPlaces):[];
  const rpv=[...new Set([...(Array.isArray(e&&e.rpv)?e.rpv:[]),...ph].filter(Boolean))];
  const ks=kindsOf(e||{});
  const pl=String((e&&(e.massPlace||e.othPlace||e.placeName))||'').slice(0,120);
  const pk=nameKey(String((e&&(e.massPlace||(e.mass&&!e.placeId?e.placeName:'')||e.placeName))||''));
  return {id:String((e&&e.id)||''),d:String((e&&e.date)||''),t:String((e&&(e.spFrom||e.time))||''),c:tsMs(e&&e.createdAt)||+(e&&e._c)||Date.now(),u:String((e&&e.workerUid)||wclUid()),wn:String((e&&e.workerName)||'').slice(0,80),k:ks,pl,pk,pid:String((e&&e.placeId)||''),area:String((e&&e.area)||''),ward:String((e&&e.ward)||''),circ:String((e&&(e.circle||e.othCircle))||''),rpv,rt:(e&&entryIsRoute(e))?1:0,del:del?1:0};
}
function wclUpsert(e,del){if(!e||!e.id||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))return;const o=wclRead();const prev=o.items[e.id];const rec=wclRec(e,del!=null?del:(prev&&prev.del?1:0));if(del===false)rec.del=0;o.items[e.id]=rec;wclWrite(o)}
function wclUpsertMany(list){if(!Array.isArray(list)||!list.length)return;const o=wclRead();let ch=false;for(const e of list){if(!e||!e.id||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))continue;const rec=wclRec(e,0);const prev=o.items[e.id];if(!prev||prev.d!==rec.d||prev.pl!==rec.pl||prev.k.join(',')!==rec.k.join(',')||prev.rpv.length!==rec.rpv.length||prev.del!==0){o.items[e.id]=rec;ch=true}}if(ch)wclWrite(o)}
function wclMarkDeleted(e){if(!e||!e.id)return;wclUpsert(e,1)}
function wclAll(){const o=wclRead();return Object.values(o.items||{}).filter(x=>x&&x.d&&/^\d{4}-\d{2}-\d{2}$/.test(x.d))}
function wclInRange(from,to){return wclAll().filter(x=>(!from||x.d>=from)&&(!to||x.d<=to))}
function wclOmRecsInRange(from,to){return wclInRange(from,to).map(r=>({id:r.id,d:r.d,t:r.t||'',c:r.c||0,u:r.u||'',k:Array.isArray(r.k)?r.k:[],pk:r.pk||'',p:Array.isArray(r.rpv)?r.rpv:[]}))}
function wclToPseudoEntry(r){return {id:r.id,date:r.d,time:r.t||'',createdAt:r.c||0,workerUid:r.u||'',workerName:r.wn||'',cats:Array.isArray(r.k)?r.k:[],mass:(r.k||[]).includes('mass')||(r.k||[]).includes('special'),placeId:r.pid||'',placeName:r.pl||'',massPlace:(r.k||[]).includes('mass')||(r.k||[]).includes('special')?r.pl:'',othPlace:(r.k||[]).includes('oth')?r.pl:'',othCircle:(r.k||[]).includes('oth')?r.circ:'',circle:r.circ||'',area:r.area||'',ward:r.ward||'',rpv:Array.isArray(r.rpv)?r.rpv:[],_rt:!!r.rt,_archived:true,_deleted:!!r.del}}
function wclMerge(activeList,from,to){
  const byId=new Map();const sigs=new Set();
  const sigOf=x=>{const d=x.date||x.d||'';const ks=(Array.isArray(x.k)?x.k:kindsOf(x)).slice().sort().join(',');const pk=x.pk!=null?x.pk:nameKey(String(x.massPlace||x.othPlace||x.placeName||''));return d+'|'+pk+'|'+ks};
  for(const e of (activeList||[])){if(!e||!e.date)continue;if(from&&e.date<from)continue;if(to&&e.date>to)continue;byId.set(e.id||('a_'+byId.size),e);sigs.add(sigOf(e))}
  for(const r of wclInRange(from,to)){if(byId.has(r.id))continue;const sg=sigOf(r);if(sigs.has(sg))continue;byId.set(r.id,wclToPseudoEntry(r));sigs.add(sg)}
  return [...byId.values()].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||''));
}

/* ---- 2. All Work Categories Weekly & Monthly Counts + Dates + Manual Edit/Override ---- */
const WC_CATS=[
  ['mass','💪','മാസ് വർക്ക്','Mass Work'],
  ['special','⭐','സ്പെഷ്യൽ വർക്ക്','Special Work'],
  ['oth','🏘️','മറ്റുള്ള സർക്കിൾ വർക്ക്','Other Circle Work'],
  ['wst','🚛','മാലിന്യം വണ്ടിയിൽ ലോഡ്','Waste Load / Vehicle'],
  ['night','🌙','നൈറ്റ് ഡ്യൂട്ടി','Night Duty'],
  ['daily','🧹','ദൈനംദിന ശുചീകരണം','Daily Cleaning'],
  ['aft','🌤️','ഉച്ച മുതൽ ശുചീകരണം','Afternoon Cleaning'],
  ['route','🛣️','സ്ഥിരം റൂട്ട്','Fixed Route']
];
function wcoRead(){try{const j=JSON.parse(wcDurGet(wcoKey())||'null');return j&&typeof j==='object'?j:{}}catch(_){return {}}}
function wcoWrite(o){try{return wcDurSet(wcoKey(),JSON.stringify(o))}catch(_){return false}}
function wcoScopeKey(periodType,periodKey){return (periodType==='month'?'m:':'w:')+periodKey}
function wcoGet(periodType,periodKey,cat){const o=wcoRead();const sk=wcoScopeKey(periodType,periodKey);return (o[sk]&&o[sk][cat])||null}
function wcoSet(periodType,periodKey,cat,val){const o=wcoRead();const sk=wcoScopeKey(periodType,periodKey);if(!o[sk])o[sk]={};o[sk][cat]=val;wcoWrite(o)}
function wcoClear(periodType,periodKey,cat){const o=wcoRead();const sk=wcoScopeKey(periodType,periodKey);if(o[sk]){delete o[sk][cat];if(!Object.keys(o[sk]).length)delete o[sk];wcoWrite(o)}}
function wcoParseDates(str){
  const out=[];for(const raw of String(str||'').split(/[,;\n]+/)){const s=raw.trim();if(!s)continue;
    let m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(m){out.push(s);continue}
    m=/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);if(m){out.push(m[3]+'-'+pad(+m[2])+'-'+pad(+m[1]));continue}}
  return [...new Set(out)].sort();
}
function wcMatchesCat(e,cat){
  if(cat==='route')return !!(e._rt||entryIsRoute(e)||(Array.isArray(e.rpv)&&e.rpv.length));
  return kindsOf(e).includes(cat);
}
function wcCompute(periodType,periodKey,activeList,rangeOpts){
  let from,to;
  if(periodType==='week'){from=periodKey;to=addDays(periodKey,6)}
  else if(periodType==='month'){const [y,mo]=periodKey.split('-').map(Number);from=periodKey+'-01';to=periodKey+'-'+pad(new Date(y,mo,0).getDate())}
  else{from=rangeOpts.from;to=rangeOpts.to}
  const merged=wclMerge(activeList||entries||[],from,to);
  const archivedTotal=merged.filter(x=>x._archived).length;
  const rows=WC_CATS.map(([cat,icon,ml,en])=>{
    const hits=merged.filter(x=>wcMatchesCat(x,cat));
    const autoDates=[...new Set(hits.map(x=>x.date).filter(Boolean))].sort();
    const autoCount=hits.length;
    let ov=(periodType==='week'||periodType==='month')?wcoGet(periodType,periodKey,cat):null;
    if(!ov&&periodType==='range'&&from===rtWeekStart(to)&&to<=addDays(from,6)){ov=wcoGet('week',from,cat)}
    const manual=!!ov;
    const count=manual?(+ov.count||0):autoCount;
    const dates=manual?(Array.isArray(ov.dates)?ov.dates:[]):autoDates;
    const note=manual?(ov.note||''):'';
    const archivedCount=hits.filter(x=>x._archived).length;
    return {cat,icon,ml,en,count,dates,autoCount,autoDates,manual,note,archivedCount};
  });
  return {periodType,periodKey,from,to,merged,archivedTotal,rows};
}
let wcDashTab='week';
function renderWcDash(){
  const wrap=$('#wcDashWrap');if(!wrap)return;
  const pKey=wcDashTab==='week'?rtWeekStart(today()):today().slice(0,7);
  const data=wcCompute(wcDashTab,pKey,entries);
  const label=wcDashTab==='week'?('ഈ ആഴ്ച ('+lvaDmy(data.from)+' – '+lvaDmy(data.to)+')'):fmtMonth(pKey);
  const anyArc=data.archivedTotal>0;
  wrap.innerHTML='<div class="card wc-card">'
    +'<div class="wc-hd"><h3>📊 വർക്ക് കണക്കും തീയതികളും <span class="en">(Work Counts &amp; Dates)</span></h3>'
    +'<div class="wc-tabs" role="tablist">'
    +'<button type="button" class="'+(wcDashTab==='week'?'on':'')+'" data-wctab="week">ഈ ആഴ്ച</button>'
    +'<button type="button" class="'+(wcDashTab==='month'?'on':'')+'" data-wctab="month">ഈ മാസം</button>'
    +'</div></div>'
    +'<div class="hint" style="margin:-4px 0 8px">'+esc(label)+(anyArc?' · <span class="wc-tag arc">📦 പ്രിന്റ് കഴിഞ്ഞ് ഡിലീറ്റ് ചെയ്ത '+data.archivedTotal+' എണ്ണം ഉൾപ്പെടെ</span>':'')+'</div>'
    +'<div class="wc-grid">'+data.rows.map(r=>{
      const dTxt=r.dates.length?r.dates.map(lvaDmy).join(', '):'ഇതുവരെ ഇല്ല (None yet)';
      return '<div class="wc-row'+(r.count?' has':'')+'">'
        +'<div class="wc-row-l"><div class="wc-cat">'+r.icon+' '+esc(r.ml)+' <span class="en">('+esc(r.en)+')</span>'+(r.manual?' <span class="wc-tag man">✏️ തിരുത്തിയത്</span>':'')+(!r.manual&&r.archivedCount?' <span class="wc-tag arc">📦 '+r.archivedCount+'</span>':'')+'</div>'
        +'<div class="wc-dates">📅 '+esc(dTxt)+(r.note?' · 📝 '+unoteT(r.note):'')+'</div></div>'
        +'<div class="wc-row-r"><span class="wc-cnt'+(r.count?'':' z')+'">'+r.count+'</span><button type="button" class="wc-editbtn" data-wcoedit="'+r.cat+'" title="തിരുത്താൻ (Edit)">✏️</button></div></div>';
    }).join('')+'</div>'
    +'<div class="wc-foot"><span>💡 പ്രിന്റ് കഴിഞ്ഞ് എൻട്രി ഡിലീറ്റ് ചെയ്താലും ഈ കണക്കും തീയതികളും നഷ്ടപ്പെടില്ല.</span><button type="button" class="btn out sm" data-wcoopen="1">✏️ കണക്ക് തിരുത്താൻ / ചേർക്കാൻ</button></div></div>';
  wrap.querySelectorAll('[data-wctab]').forEach(b=>b.onclick=()=>{wcDashTab=b.dataset.wctab;renderWcDash()});
  wrap.querySelectorAll('[data-wcoedit]').forEach(b=>b.onclick=()=>wcoOpen(wcDashTab,b.dataset.wcoedit));
  const ob=wrap.querySelector('[data-wcoopen]');if(ob)ob.onclick=()=>wcoOpen(wcDashTab,'mass');
}
function wcReportTableHTML(periodType,periodKey,activeList,rangeOpts){
  const data=wcCompute(periodType,periodKey,activeList,rangeOpts);
  const nonZero=data.rows.filter(r=>r.count>0||r.manual);
  const rows=nonZero.length?nonZero:data.rows;
  return '<div class="rp-sub">📊 വർക്ക് വിഭാഗം തിരിച്ചുള്ള കണക്കും തീയതികളും <span class="en">(Work Counts &amp; Dates – including archived/deleted after print)</span></div>'
    +'<table class="rp-wctbl"><thead><tr><th>ജോലി വിഭാഗം (Work Type)</th><th style="width:58px;text-align:center">എണ്ണം</th><th>തീയതികൾ (Dates)</th></tr></thead><tbody>'
    +rows.map(r=>'<tr><td>'+r.icon+' <b>'+esc(r.ml)+'</b> <span class="en">('+esc(r.en)+')</span>'+(r.manual?' <span class="wc-tag man">തിരുത്തിയത്</span>':'')+'</td><td class="c">'+r.count+'</td><td>'+(r.dates.length?esc(r.dates.map(lvaDmy).join(', ')):'–')+(r.note?'<br><small class="en">'+unoteT(r.note)+'</small>':'')+'</td></tr>').join('')
    +'</tbody></table>'+(data.archivedTotal?'<div class="rp-arc-note">📦 പ്രിന്റ് എടുത്ത ശേഷം ആപ്പിൽ നിന്ന് നീക്കം ചെയ്ത <b>'+data.archivedTotal+'</b> എൻട്രികളുടെ കണക്കും തീയതികളും ഇതിൽ കൃത്യമായി ഉൾപ്പെടുത്തിയിട്ടുണ്ട്. <span class="en">(Includes '+data.archivedTotal+' archived work record(s) deleted after printing.)</span></div>':'');
}
let wcoRefDate='';
function wcoBaseDate(){return (wcoRefDate&&/^\d{4}-\d{2}-\d{2}$/.test(wcoRefDate))?wcoRefDate:today()}
function wcoAdjustOrd(cat,date,baseOrd,isUnsavedNew){
  if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))return baseOrd;
  const ws=rtWeekStart(date),ym=date.slice(0,7);
  const adj=(pt,pk,base)=>{
    const ov=wcoGet(pt,pk,cat);if(!ov)return base;
    const cnt=Math.max(0,+ov.count||0);
    const ds=Array.isArray(ov.dates)?ov.dates.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)):[];
    const later=ds.filter(d=>d>date).length;
    if(ds.includes(date))return Math.max(1,cnt-later);
    if(isUnsavedNew)return Math.max(base,Math.max(0,cnt-later)+1);
    return Math.max(base,Math.max(1,cnt-later));
  };
  return {w:adj('week',ws,baseOrd.w),m:adj('month',ym,baseOrd.m)};
}
function wcoSyncNewEntry(e){
  if(!e||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))return;
  const ws=rtWeekStart(e.date),ym=e.date.slice(0,7);
  for(const [cat] of WC_CATS){
    if(!wcMatchesCat(e,cat))continue;
    for(const [pt,pk] of [['week',ws],['month',ym]]){
      const ov=wcoGet(pt,pk,cat);if(!ov)continue;
      const ds=Array.isArray(ov.dates)?ov.dates.slice():[];
      if(!ds.includes(e.date)){ds.push(e.date);ds.sort();wcoSet(pt,pk,cat,{...ov,count:Math.max(ds.length,(+ov.count||0)+1),dates:ds,updatedAt:Date.now()})}
    }
  }
}
function wcoFillForm(){
  const sc=$('#wcoScope').value||'week',cat=$('#wcoCat').value||'mass';
  const refD=wcoBaseDate();
  const pKey=sc==='month'?refD.slice(0,7):rtWeekStart(refD);
  const data=wcCompute(sc,pKey,entries);
  const row=data.rows.find(r=>r.cat===cat)||data.rows[0];
  $('#wcoAutoInfo').innerHTML='<b>ഓട്ടോ കണക്ക് (Auto):</b> '+row.autoCount+' · 📅 '+(row.autoDates.length?esc(row.autoDates.map(lvaDmy).join(', ')):'ഇതുവരെ ഇല്ല')+(row.manual?'<br><span class="wc-tag man">നിലവിൽ കൈകൊണ്ട് തിരുത്തിയ കണക്കാണ് സജീവം (Manual override active)</span>':'');
  $('#wcoCount').value=String(row.count);
  $('#wcoDates').value=row.dates.map(lvaDmy).join(', ');
  $('#wcoNote').value=row.note||'';
  $('#wcoAddDate').value=refD;
}
function wcoOpen(scope,cat,refDate){
  const m=$('#wcoModal');if(!m)return;
  wcoRefDate=refDate||'';
  if(!$('#wcoCat').options.length){$('#wcoCat').innerHTML=WC_CATS.map(([k,ic,ml,en])=>'<option value="'+k+'">'+ic+' '+ml+' ('+en+')</option>').join('')}
  if(scope)$('#wcoScope').value=scope;
  if(cat)$('#wcoCat').value=cat;
  wcoFillForm();m.classList.add('show');
}
function wcoBind(){
  if(wcoBind.ok)return;wcoBind.ok=1;
  const close=()=>$('#wcoModal')?.classList.remove('show');
  if($('#wcoClose'))$('#wcoClose').onclick=close;
  if($('#dashWcoBtn'))$('#dashWcoBtn').onclick=()=>wcoOpen(wcDashTab,'mass');
  if($('#wcoScope'))$('#wcoScope').onchange=wcoFillForm;
  if($('#wcoCat'))$('#wcoCat').onchange=wcoFillForm;
  if($('#wcoAddDateBtn'))$('#wcoAddDateBtn').onclick=()=>{
    const d=$('#wcoAddDate').value;if(!d)return;
    const cur=wcoParseDates($('#wcoDates').value);if(!cur.includes(d))cur.push(d);cur.sort();
    $('#wcoDates').value=cur.map(lvaDmy).join(', ');
    if(+$('#wcoCount').value<cur.length)$('#wcoCount').value=String(cur.length);
  };
  if($('#wcoSave'))$('#wcoSave').onclick=()=>{
    const sc=$('#wcoScope').value||'week',cat=$('#wcoCat').value||'mass';
    const refD=wcoBaseDate();
    const pKey=sc==='month'?refD.slice(0,7):rtWeekStart(refD);
    const dates=wcoParseDates($('#wcoDates').value);
    const count=Math.max(0,parseInt($('#wcoCount').value,10)||0);
    const note=String($('#wcoNote').value||'').trim().slice(0,120);
    wcoSet(sc,pKey,cat,{count,dates,note,updatedAt:Date.now()});
    close();renderWcDash();if(typeof refreshFormOrd==='function')refreshFormOrd();if($('#v-report')?.classList.contains('active'))makeReport();
    toast('✅ വർക്ക് കണക്ക് സേവ് ചെയ്തു (Work count updated)',3500);
  };
  if($('#wcoReset'))$('#wcoReset').onclick=()=>{
    const sc=$('#wcoScope').value||'week',cat=$('#wcoCat').value||'mass';
    const refD=wcoBaseDate();
    const pKey=sc==='month'?refD.slice(0,7):rtWeekStart(refD);
    wcoClear(sc,pKey,cat);
    wcoFillForm();renderWcDash();if(typeof refreshFormOrd==='function')refreshFormOrd();if($('#v-report')?.classList.contains('active'))makeReport();
    toast('🔄 ഓട്ടോ കണക്കിലേക്ക് മാറ്റി (Reset to automatic count)',3000);
  };
}

/* ---- 3. Yearly CL & Duty Off Balance Counter (v-leave) ---- */
function lvaClBaseGet(year){const m=lvaJget('clbase',{});return +(m&&m[year])||0}
function lvaClBaseSet(year,val){const m=lvaJget('clbase',{});m[year]=Math.max(0,Math.min(20,+val||0));lvaJset('clbase',m)}
function lvaYearStats(year){
  const y=String(year||today().slice(0,4));
  const list=lvaList().filter(x=>(x.from||'').slice(0,4)===y).sort((a,b)=>a.from.localeCompare(b.from));
  const clItems=list.filter(x=>x.types.includes('cl'));
  let clTaken=0;const rev=[...clItems].reverse();let base=0,k=0;
  for(;k<rev.length;k++){
    const m=[...String(rev[k].count||'').matchAll(/(\d+(?:\.5)?|\d*½)\s*\/\s*\d+/g)];
    if(m.length){const t=m[m.length-1][1];base=t.includes('½')?(+(t.replace('½',''))||0)+0.5:+t;break}
  }
  const manualBase=lvaClBaseGet(y);
  if(k<rev.length){clTaken=base+rev.slice(0,k).reduce((n,x)=>n+lvaDays(x),0)}
  else{clTaken=manualBase+clItems.reduce((n,x)=>n+lvaDays(x),0)}
  const clRem=Math.max(0,LVA_CL_MAX-clTaken);
  const dofItems=list.filter(x=>x.types.includes('dof'));
  const dofDays=dofItems.reduce((n,x)=>n+lvaDays(x),0);
  const dofDetails=dofItems.map(x=>{const dt=lvaDmy(x.from)+(x.to!==x.from?'–'+lvaDmy(x.to):'');return x.dutyOff?(dt+' ('+x.dutyOff+')'):dt});
  const others={};
  for(const x of list){for(const t of x.types){if(t==='cl'||t==='dof')continue;const lbl=(LVA_TYPES.find(z=>z[0]===t)||[t,t])[1];others[lbl]=(others[lbl]||0)+lvaDays(x)}}
  return {year:y,clTaken,clRem,clMax:LVA_CL_MAX,manualBase,dofDays,dofCount:dofItems.length,dofDetails,others,totalApps:list.length};
}
let lvaBalYearCur='';
function lvaRenderBalance(){
  const box=$('#lvaBalCard');if(!box)return;
  const curY=today().slice(0,4);
  const yrs=[...new Set([curY,...lvaList().map(x=>(x.from||'').slice(0,4)).filter(Boolean)])].sort().reverse();
  if(!lvaBalYearCur||!yrs.includes(lvaBalYearCur))lvaBalYearCur=curY;
  const st=lvaYearStats(lvaBalYearCur);
  const pct=Math.min(100,Math.round((st.clTaken/st.clMax)*100));
  const fmtN=n=>lvaNum(n).replace('അര','½');
  box.innerHTML='<div class="lva-bal-hd"><h3>📊 വാർഷിക ലീവ് &amp; ഡ്യൂട്ടി ഓഫ് കൗണ്ടർ <span class="en">(Yearly Balance)</span></h3>'
    +'<select id="lvaBalYear" aria-label="Year">'+yrs.map(y=>'<option value="'+y+'"'+(y===lvaBalYearCur?' selected':'')+'>'+y+'</option>').join('')+'</select></div>'
    +'<div class="lva-bal-kpis">'
    +'<div class="lva-bk"><b>'+esc(fmtN(st.clTaken))+'/'+st.clMax+'</b><span>കാഷ്വൽ ലീവ് എടുത്തത്<br>(CL Taken)</span></div>'
    +'<div class="lva-bk rem"><b>'+esc(fmtN(st.clRem))+'</b><span>ബാക്കിയുള്ള CL<br>(CL Remaining)</span></div>'
    +'<div class="lva-bk dof"><b>'+esc(fmtN(st.dofDays))+'</b><span>ഡ്യൂട്ടി ഓഫ്<br>(Duty Off)</span></div></div>'
    +'<div class="lva-bar" aria-label="CL usage"><i style="width:'+pct+'%"></i></div>'
    +(st.dofDetails.length?'<div class="lva-dof-list"><b>🗓️ ഡ്യൂട്ടി ഓഫ് വിവരങ്ങൾ ('+st.dofDetails.length+'):</b> '+st.dofDetails.map(esc).join(' · ')+'</div>':'<div class="hint" style="margin:4px 0 0">ഈ വർഷം ഡ്യൂട്ടി ഓഫ് രേഖപ്പെടുത്തിയിട്ടില്ല <span class="en">(No Duty Off recorded for '+esc(st.year)+')</span></div>')
    +(Object.keys(st.others).length?'<div class="lva-oth-pills">'+Object.entries(st.others).map(([k,v])=>'<span>'+esc(k)+': <b>'+esc(fmtN(v))+'</b> ദിവസം</span>').join('')+'</div>':'')
    +'<div class="lva-base-row"><span>മുൻ CL എണ്ണം (Prior CL):</span><input type="number" id="lvaBaseInp" min="0" max="20" step="0.5" value="'+st.manualBase+'"><button type="button" class="btn out sm" id="lvaBaseSave">✔ സേവ്</button></div>';
  $('#lvaBalYear').onchange=()=>{lvaBalYearCur=$('#lvaBalYear').value;lvaRenderBalance()};
  $('#lvaBaseSave').onclick=()=>{lvaClBaseSet(lvaBalYearCur,$('#lvaBaseInp').value);lvaRenderBalance();toast('✅ CL തുടക്ക എണ്ണം അപ്ഡേറ്റ് ചെയ്തു',2500)};
}

/* ---- 4. One-Page Monthly Work Summary Card (Native 1-Page A4 Print + jsPDF) ---- */
let msCurMonth='',msCurHtml='';
async function msBuildData(ym){
  const [y,mo]=ym.split('-').map(Number);
  const from=ym+'-01',to=ym+'-'+pad(new Date(y,mo,0).getDate());
  let active=[];
  try{const s=await getDocs(query(collection(db,'entries'),where('date','>=',from),where('date','<=',to),orderBy('date')));
    active=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));
    wclUpsertMany(active);
  }catch(_){active=(entries||[]).filter(e=>e.date>=from&&e.date<=to)}
  let sqCount=0;
  try{const sq=await rangeSquad(new Date(from+'T00:00:00'),new Date(to+'T23:59:59.999'),'','','','');sqCount=sq.length}catch(_){}
  const wc=wcCompute('month',ym,active);
  const days=new Set(wc.merged.map(x=>x.date).filter(Boolean)).size;
  const placeNames=[...new Set(wc.merged.map(x=>x.placeName||x.massPlace||x.othPlace||'').filter(Boolean))];
  const circles=uniqCircles(wc.merged);
  const circleText=circles.length?circles.join(', '):(JDC.circle||JD_CIRCLE_DEFAULT);
  const worker=myName();
  const desig=(meDoc&&meDoc.desig)||WORKER_DESIG;
  return {ym,from,to,wc,days,totalEntries:wc.merged.length,archivedTotal:wc.archivedTotal,placeNames,sqCount,circleText,worker,desig};
}
function msDocHTML(d){
  const mLabel=fmtMonth(d.ym);
  const placesTxt=d.placeNames.length?d.placeNames.slice(0,18).join(', ')+(d.placeNames.length>18?(' (+'+(d.placeNames.length-18)+' കൂടി)'):''):'–';
  return '<div class="ms-a4"><div>'
    +'<div class="ms-hd"><div class="ms-corp">തിരുവനന്തപുരം നഗരസഭ</div>'
    +'<div class="ms-circ">പൊതുജനാരോഗ്യ വിഭാഗം · '+esc(lvaCircleText(d.circleText))+'</div>'
    +'<div class="ms-title">മാസാന്ത്യ ശുചീകരണ പ്രവർത്തന സംഗ്രഹം (Monthly Work Summary Card)</div>'
    +'<div class="ms-sub">'+esc(mLabel)+' · ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം</div></div>'
    +'<div class="ms-meta"><div><b>തൊഴിലാളിയുടെ പേര്:</b> '+esc(d.worker||'–')+'</div><div><b>തസ്തിക:</b> '+esc(d.desig)+'</div><div><b>സർക്കിൾ:</b> '+esc(lvaCircleText(d.circleText))+'</div><div><b>മാസം:</b> '+esc(mLabel)+'</div></div>'
    +'<div class="ms-kpis">'
    +'<div class="ms-kpi"><b>'+d.days+'</b><span>പ്രവർത്തിച്ച ദിവസങ്ങൾ<br>(Working Days)</span></div>'
    +'<div class="ms-kpi"><b>'+d.totalEntries+'</b><span>ആകെ വർക്ക് എൻട്രികൾ<br>(Total Entries)</span></div>'
    +'<div class="ms-kpi"><b>'+d.placeNames.length+'</b><span>ശുചീകരിച്ച സ്ഥലങ്ങൾ<br>(Distinct Places)</span></div>'
    +'<div class="ms-kpi"><b>'+d.sqCount+'</b><span>സ്ക്വാഡ് പരിശോധന<br>(Inspections)</span></div></div>'
    +'<table class="ms-tbl"><thead><tr><th>ജോലി വിഭാഗം (Work Category)</th><th style="width:54px;text-align:center">എണ്ണം</th><th>ചെയ്ത തീയതികൾ (Dates)</th></tr></thead><tbody>'
    +d.wc.rows.map(r=>'<tr><td><b>'+esc(r.ml)+'</b> <span style="color:#4b5563">('+esc(r.en)+')</span>'+(r.manual?' <small>[തിരുത്തിയത്]</small>':'')+'</td><td class="num">'+r.count+'</td><td class="dt">'+(r.dates.length?esc(r.dates.map(lvaDmy).join(', ')):'–')+(r.note?' — '+unoteT(r.note):'')+'</td></tr>').join('')
    +'</tbody></table>'
    +'<div class="ms-places"><b>പ്രധാനമായും ശുചീകരിച്ച സ്ഥലങ്ങൾ (Places Covered):</b> '+esc(placesTxt)+(d.archivedTotal?'<br><small>കുറിപ്പ്: പ്രിന്റ് എടുത്ത ശേഷം ആപ്പിൽ നിന്ന് നീക്കം ചെയ്ത '+d.archivedTotal+' ദിവസത്തെ വർക്കുകളുടെ കണക്കും തീയതികളും ഇതിൽ ഉൾപ്പെടുത്തിയിട്ടുണ്ട്.</small>':'')+'</div></div>'
    +'<div><div class="ms-sigs">'
    +'<div class="ms-sigbox"><div class="ms-sigline"></div><b>'+esc(d.worker||'തൊഴിലാളിയുടെ ഒപ്പ്')+'</b><br><span style="color:#4b5563">'+esc(d.desig)+'</span></div>'
    +'<div class="ms-sigbox"><div class="ms-sigline"></div><b>പരിശോധിച്ച ഉദ്യോഗസ്ഥൻ</b><br><span style="color:#4b5563">SPHI / PHI · '+esc(lvaCircleText(d.circleText))+'</span></div></div>'
    +'<div class="ms-foot"><span>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം · തയ്യാറാക്കിയത്: '+fmtGen(new Date())+'</span><span>MS-'+d.ym.replace('-','')+' · പേജ് 1 / 1</span></div>'
    +'<div class="ms-diary">'+esc(DIARY_FOOT)+'</div></div></div>';
}
function msScale(){const p=$('#msPrev');const d=p&&p.querySelector('.ms-a4');if(!d)return;const w=Math.max(260,(p.clientWidth||340)-16);const sc=Math.min(1,w/794);d.style.transform='scale('+sc+')';p.style.height=Math.ceil(1122*sc+16)+'px'}
async function msOpen(ym){
  msCurMonth=ym||$('#rMonth')?.value||today().slice(0,7);
  const m=$('#msModal');if(!m)return;
  $('#msPrev').innerHTML='<p class="hint" style="padding:20px">⏳ തയ്യാറാക്കുന്നു...</p>';
  m.classList.add('show');
  const d=await msBuildData(msCurMonth);
  msCurHtml=msDocHTML(d);
  $('#msPrev').innerHTML=msCurHtml;
  setTimeout(msScale,30);
}
function msEndPrint(){document.body.classList.remove('pf','mspf');const st=$('#msPageCss');if(st)st.remove();const ps=$('#printSheet');if(ps&&ps.classList.contains('mssheet')){ps.innerHTML='';ps.className=''}}
async function msPrint(){
  if(!msCurHtml)return;
  let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}
  ps.className='mssheet';ps.innerHTML=msCurHtml;document.body.classList.add('pf','mspf');
  let st=$('#msPageCss');if(!st){st=document.createElement('style');st.id='msPageCss';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 portrait;margin:0;@top-left{content:none}@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}}';
  if(window.__pdfSilent)return;
  const done=()=>{msEndPrint();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();
}
async function msBuildPdf(){
  await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;top:0;width:794px;height:1122px;background:#fff;z-index:-1';
  host.innerHTML=msCurHtml;document.body.appendChild(host);
  try{
    const el=host.querySelector('.ms-a4');
    const cv=await html2canvas(el,{scale:2.5,backgroundColor:'#ffffff',useCORS:true,width:794,height:1122});
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:'p',unit:'mm',format:'a4',compress:true});
    pdf.addImage(cv.toDataURL('image/jpeg',0.94),'JPEG',0,0,210,297);
    const name='Bhadram-Monthly-Summary-'+msCurMonth+'.pdf';
    const blob=pdf.output('blob');
    return {file:new File([blob],name,{type:'application/pdf'}),blob,name,pages:1};
  }finally{host.remove()}
}

/* ---- 5. One-Click Backup & Restore (Settings) ---- */
const BK_PREFIXES=['rt.','lva.','bhWcl.','bhWco.','bhJd','wk.','rg.','sa.','bhSig','bhPhCaps','bhSeg.','bhOfName','bhWph.','bhStaff.','bhNpl.','bhPem.','bhShd.'];
function bkCollectKeys(){const out={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k)continue;if(k.startsWith('bhSeg.__t.'))continue;if(BK_PREFIXES.some(p=>k===p||k.startsWith(p)))out[k]=localStorage.getItem(k)}
  try{if(typeof segMem!=='undefined')for(const [k,v] of Object.entries(segMem))if(k.startsWith('bhSeg.')&&!k.startsWith('bhSeg.__t.')&&typeof v==='string')out[k]=v}catch(_){}/* v114: include chart data + photos kept in IndexedDB when localStorage was full */
  try{for(const [k,v] of Object.entries(wcDur.mem))if(wcDurOwns(k)&&typeof v==='string')out[k]=v}catch(_){}
  try{if(typeof wphMem!=='undefined')for(const [k,o] of Object.entries(wphMem))if(o&&o.d)out['bhWph.'+k]=JSON.stringify(o)}catch(_){}/* v119: worker passport photos (IndexedDB) */
  try{if(typeof stfItems!=='undefined'&&stfLoaded&&stfItems.length)out[STF_KEY]=stfPayload()}catch(_){}/* v120: staff register (IndexedDB) */
  return out}
function bkRefreshMeta(){
  const box=$('#bkMeta');if(!box)return;
  const lv=lvaList().length,wl=wclAll().length,ov=Object.values(wcoRead()).reduce((n,o)=>n+Object.keys(o||{}).length,0);
  const sig=!!profileSig(meDoc);
  box.innerHTML='<span class="bk-chip">📝 ലീവ് അപേക്ഷകൾ: <b>'+lv+'</b></span><span class="bk-chip">📊 വർക്ക് കണക്ക് രേഖകൾ: <b>'+wl+'</b></span><span class="bk-chip">✏️ തിരുത്തലുകൾ: <b>'+ov+'</b></span><span class="bk-chip">✍️ ഒപ്പ്: <b>'+(sig?'ഉണ്ട്':'ഇല്ല')+'</b></span>';
  try{const h=JSON.parse(localStorage.getItem('bhSeg.hist')||'[]');const c=JSON.parse(localStorage.getItem('bhSeg.cur')||'null');box.innerHTML+='<span class="bk-chip">♻️ തരംതിരിവ് ചാർട്ട്: <b>'+((c&&c.points?c.points.length:0))+'</b> പോയിന്റ് · <b>'+(Array.isArray(h)?h.length:0)+'</b> സേവ്</span>'}catch(_){}/* v113 */
}
function bkBuildPayload(){return {app:'bhadram-ee-bhoomi',schema:1,ver:APP_VER,exportedAt:new Date().toISOString(),uid:wclUid(),data:bkCollectKeys()}}
async function bkBuildPayloadReady(){try{await segReady();await segFlush()}catch(_){}try{await wphReady()}catch(_){}try{await stfReady();await stfSaveP}catch(_){}await wcDurReady();await wcDurFlush();if(wcDur.loadFail)throw new Error('Work count storage could not be read');return bkBuildPayload()}/* v114: wait for the IndexedDB chart copies + photos */
async function bkExport(){
  const payload=await bkBuildPayloadReady();
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const name='bhadram-backup-'+today()+'.json';
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
  if($('#bkStatus'))$('#bkStatus').textContent='✅ ബാക്കപ്പ് ഫയൽ ('+name+') ഡൗൺലോഡ് ചെയ്തു ('+Object.keys(payload.data).length+' ഇനങ്ങൾ).';
  toast('✅ ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്തു (Backup exported)',3500);
  return payload;
}
/* v114: restore writes; bhSeg.* also goes to the IndexedDB copy so a full localStorage cannot lose restored charts / photos */
function bkSet(k,v){if(k==='bhStaff.list'){void stfRestoreMerge(v);return}/* v120: merge staff by id, never drop staff kept on this phone */if(typeof k==='string'&&k.startsWith('bhWph.')){try{const o=JSON.parse(v);if(o&&typeof o.d==='string'&&/^data:image\//.test(o.d)){void wphPut(k.slice(6),{n:String(o.n||'').slice(0,80),d:o.d,t:o.t||Date.now()})}}catch(_){}return}if(wcDurOwns(k)){wcDurSet(k,v);return}if(typeof k==='string'&&k.startsWith('bhSeg.')&&typeof segRawSet==='function'){void segRawSet(k,v);return}localStorage.setItem(k,v)}
function bkSegGet(k){try{const v=segRawGet(k);if(v!=null)return v}catch(_){}return localStorage.getItem(k)}
function bkRestoreFromObject(obj){
  if(!obj||typeof obj!=='object'||obj.app!=='bhadram-ee-bhoomi'||!obj.data||typeof obj.data!=='object'){
    throw new Error('സാധുവായ ഭദ്രം ഈ ഭൂമി ബാക്കപ്പ് ഫയൽ അല്ല (Invalid backup JSON)');
  }
  let leavesMerged=0,wclMerged=0,wcoMerged=0,keysRestored=0;
  for(const [k,v] of Object.entries(obj.data)){
    if(typeof v!=='string')continue;
    if(!BK_PREFIXES.some(p=>k===p||k.startsWith(p)))continue;
    if(k.startsWith('lva.list.')){
      try{
        const incoming=JSON.parse(v);const cur=JSON.parse(localStorage.getItem(k)||'[]');
        const map=new Map((Array.isArray(cur)?cur:[]).filter(x=>x&&x.id).map(x=>[x.id,x]));
        (Array.isArray(incoming)?incoming:[]).filter(x=>x&&x.id).forEach(x=>{map.set(x.id,x);leavesMerged++});
        bkSet(k,JSON.stringify([...map.values()].slice(0,LVA_LIST_MAX)));keysRestored++;continue;
      }catch(_){}
    }
    /* v125: saved night places – merge (union, keep order, no duplicates); last checklist – keep existing marks, add missing ones */
    if(k==='bhNpl.list'){try{const cur=localStorage.getItem(k)==null?[]:npList();const inc=JSON.parse(v);const all=[...cur];(Array.isArray(inc)?inc:[]).map(npClean).filter(Boolean).forEach(x=>{if(!all.includes(x))all.push(x)});localStorage.setItem(k,JSON.stringify(all.slice(0,Math.max(NP_SAVED_MAX,all.length))));keysRestored++;continue}catch(_){}}
    if(k==='bhShd.data'){/* v128: duty register – merge members (by id, phone's names kept) and marks (union); never drops anything on this phone */try{let cur=null;try{cur=JSON.parse(localStorage.getItem(k)||'null')}catch(_){}const mg=shdMerge(cur,JSON.parse(v));localStorage.setItem(k,JSON.stringify(mg));shdD=null;shdPrevPages=null;keysRestored++;try{if($('#v-shd')&&$('#v-shd').classList.contains('active'))shdRender()}catch(_){}continue}catch(_){}}
    if(k==='bhShd.opt'){try{if(localStorage.getItem(k)==null)localStorage.setItem(k,v);keysRestored++;continue}catch(_){}}
    if(k==='bhPem.ref'||k==='bhPem.hn'||k==='bhPem.prn'){/* v126/v127: never overwrite a reference / health note / print choice already on this phone */try{if(localStorage.getItem(k)==null){const s=String(v==null?'':v).trim();if(s)localStorage.setItem(k,k==='bhPem.prn'?s:s.slice(0,k==='bhPem.hn'?PM_HN_MAX:PM_REF_MAX))}keysRestored++;try{pmRefUi()}catch(_){}continue}catch(_){}}
    if(k==='bhPem.last'){try{const cur=pmLast(),inc=pmMap(JSON.parse(v));localStorage.setItem(k,JSON.stringify({...inc,...cur}));keysRestored++;continue}catch(_){}}
    if(k.startsWith('bhWcl.')){
      try{
        const incoming=JSON.parse(v);const cur=JSON.parse(wcDurGet(k)||'{"v":1,"items":{}}');
        const items={...(cur&&cur.items||{})};
        for(const [id,rec] of Object.entries((incoming&&incoming.items)||{})){items[id]=rec;wclMerged++}
        bkSet(k,JSON.stringify({v:1,items}));keysRestored++;continue;
      }catch(_){}
    }
    if(k.startsWith('bhWco.')){
      try{
        const incoming=JSON.parse(v);const cur=JSON.parse(wcDurGet(k)||'{}');
        for(const [sk,cats] of Object.entries(incoming||{})){cur[sk]={...(cur[sk]||{}),...(cats||{})};wcoMerged+=Object.keys(cats||{}).length}
        bkSet(k,JSON.stringify(cur));keysRestored++;continue;
      }catch(_){}
    }
    if(k==='bhSeg.hist'){/* v113: merge saved segregation charts by id (backup wins), never drop charts made on this phone */
      try{const inc=JSON.parse(v),cur=JSON.parse(bkSegGet(k)||'[]');const m=new Map((Array.isArray(cur)?cur:[]).filter(x=>x&&x.id).map(x=>[x.id,x]));
        for(const x of (Array.isArray(inc)?inc:[]))if(x&&x.id)m.set(x.id,x);
        const arr=[...m.values()].sort((a,b)=>String((b.hdr||{}).date||'').localeCompare(String((a.hdr||{}).date||''))||(b.savedAt||0)-(a.savedAt||0)).slice(0,SEG_HIST_MAX);
        bkSet(k,JSON.stringify(arr));keysRestored++;continue}catch(_){}
    }
    if(k==='bhSeg.cats'){/* v113: keep custom waste types from both sides */
      try{const inc=JSON.parse(v),cur=JSON.parse(bkSegGet(k)||'[]');const m=new Map((Array.isArray(cur)?cur:[]).filter(x=>x&&x.id).map(x=>[x.id,x]));
        for(const x of (Array.isArray(inc)?inc:[]))if(x&&x.id)m.set(x.id,x);bkSet(k,JSON.stringify([...m.values()]));keysRestored++;continue}catch(_){}
    }
    bkSet(k,v);keysRestored++;
  }
  try{if(Object.keys(obj.data).some(k=>k.startsWith('bhSeg.'))&&typeof segLoad==='function'){segLoad();if($('#v-seg')?.classList.contains('active'))segRender()}}catch(_){}
  try{if(Object.keys(obj.data).some(k=>k.startsWith('bhWph.')))wphRefresh()}catch(_){}
  bkRefreshMeta();renderWcDash();if(typeof lvaRenderList==='function')lvaRenderList();
  try{if(Object.keys(obj.data).some(k=>k.startsWith('rt.routes.')||k.startsWith('rt.places.'))){rtLoadLocal();rtDirty=true;rtSaveLocal();void routeLoad()}}catch(_){}/* v112: restored routes (incl. place permanent workers) win over the cloud copy and sync up */
  return {leavesMerged,wclMerged,wcoMerged,keysRestored};
}

/* ---- 6. Custom Date-Range / Weekly Report ---- */
async function makeRange(){
  const tok=++reportToken;
  const rf=$('#rFrom')?.value||($('#rFrom').value=rtWeekStart(today()));
  const rt=$('#rTo')?.value||($('#rTo').value=today());
  if(rf>rt){$('#rTo').value=rf}
  const from=$('#rFrom').value,to=$('#rTo').value;
  $('#reportOut').innerHTML=skelHTML(3);
  const a=$('#rArea').value,w=$('#rWard').value,k=$('#rWorker').value,rty=$('#rType').value,pl=$('#rPlace').value;
  const s=await getDocs(query(collection(db,'entries'),where('date','>=',from),where('date','<=',to),orderBy('date')));if(tok!==reportToken)return;
  const active=s.docs.map(x=>({id:x.id,...x.data({serverTimestamps:'estimate'})})).filter(e=>(!rty||placeTypeOf(e)===rty)&&(!a||e.area===a)&&(!w||e.ward===w)&&(!k||e.workerUid===k)&&(!pl||e.placeId===pl));
  wclUpsertMany(active);
  const merged=wclMerge(active,from,to);
  lastReportList=merged;
  await omEnsure([from,to],true);if(tok!==reportToken)return;
  const st=stats(active);
  const daysN=new Set(merged.map(x=>x.date).filter(Boolean)).size;
  const placesN=new Set(merged.map(x=>x.placeName||x.massPlace||x.othPlace||'').filter(Boolean)).size;
  const archivedOnly=merged.filter(x=>x._archived);
  const wk=k?users.find(u=>u.uid===k)?.name:'',pn=pl?places.find(p=>p.id===pl)?.name:'';
  const filt=[a,w,pn,wk,rty?typeInfo(rty).icon+' '+typeInfo(rty).ml:''].filter(Boolean).map(esc).join(' · ');
  let h=REPORT_HEAD('📅 ആഴ്ച / തീയതി റിപ്പോർട്ട് (Date-Range Report) – '+lvaDmy(from)+' മുതൽ '+lvaDmy(to)+' വരെ',merged)+(filt?'<div class="rp-filt">🔎 '+filt+'</div>':'')+'</div>';
  h+='<div class="rp-sum"><b>ആകെ (Summary):</b> '+merged.length+' ജോലി (entries'+(archivedOnly.length?', ഡിലീറ്റ് ചെയ്തവ '+archivedOnly.length+' ഉൾപ്പെടെ':'')+') · '+daysN+' ദിവസം (days) · '+placesN+' സ്ഥലം (places) · ⭐ ശുചിത്വ സ്കോർ: <b style="color:'+scoreColor(st.avg)+'">'+(st.avg??'–')+'/100</b> · ഫോട്ടോ തെളിവ് '+st.proof+'%</div>';
  h+=wcReportTableHTML('range',from+'..'+to,active,{from,to});
  if(archivedOnly.length){
    h+='<div class="rp-sub">📦 പ്രിന്റ് കഴിഞ്ഞ് നീക്കം ചെയ്ത എൻട്രികൾ <span class="en">(Archived records – photos cleared)</span></div>'
      +'<table class="rp-tbl"><tr><th>തീയതി (Date)</th><th>വിഭാഗം (Category)</th><th>സ്ഥലം (Place)</th></tr>'
      +archivedOnly.map(x=>'<tr><td>'+esc(lvaDmy(x.date))+'</td><td>'+kindsOf(x).map(ck=>esc((KIND[ck]||[,''])[1])).join(', ')+'</td><td>'+esc(x.placeName||x.massPlace||x.othPlace||'–')+'</td></tr>').join('')+'</table>';
  }
  const withPh=$('#rPhotos').checked;
  for(const e of active){
    const [ps,rs]=await Promise.all([withPh?getDocs(collection(db,'entries',e.id,'photos')):null,getDocs(collection(db,'entries',e.id,'remarks'))]);if(tok!==reportToken)return;
    h+=entryHTML(e,ps?ps.docs.map(d=>({id:d.id,...d.data()})).sort((x,z)=>x.ts-z.ts):[],rs.docs.map(d=>d.data({serverTimestamps:'estimate'})).sort((x,z)=>(x.createdAt?.seconds||0)-(z.createdAt?.seconds||0)),withPh,true);
  }
  if(!active.length&&!archivedOnly.length)h+=emptyHTML('inbox','ഈ കാലയളവിൽ ജോലികൾ ഇല്ല','No entries for this date range');
  h+=CREDIT();
  $('#reportOut').innerHTML=h;layoutReportPhotos($('#reportOut'));
  shareText=['🧹 ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം','🏛️ '+jdLineL(merged),'📅 ആഴ്ച / തീയതി റിപ്പോർട്ട്: '+lvaDmy(from)+' – '+lvaDmy(to),'🧹 ആകെ ജോലി: '+merged.length+' · '+daysN+' ദിവസം · '+placesN+' സ്ഥലം','— ഭദ്രം ഈ ഭൂമി app'].join('\n');
}

/* ---- 7. Monthly Calendar View ---- */
let calYm='',calSelDate='',calActiveList=[];
async function calOpen(ym){
  calYm=ym||today().slice(0,7);calSelDate='';
  const m=$('#calModal');if(!m)return;
  m.classList.add('show');await calLoadAndRender();
}
async function calLoadAndRender(){
  const [y,mo]=calYm.split('-').map(Number);
  const from=calYm+'-01',lastDay=new Date(y,mo,0).getDate(),to=calYm+'-'+pad(lastDay);
  $('#calTitle').textContent=fmtMonth(calYm);
  $('#calGrid').innerHTML='<p class="hint" style="grid-column:1/-1;text-align:center">⏳ ലോഡ് ചെയ്യുന്നു...</p>';
  try{const s=await getDocs(query(collection(db,'entries'),where('date','>=',from),where('date','<=',to),orderBy('date')));
    calActiveList=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));
    wclUpsertMany(calActiveList);
  }catch(_){calActiveList=(entries||[]).filter(e=>e.date>=from&&e.date<=to)}
  const merged=wclMerge(calActiveList,from,to);
  const byDay=new Map();for(const x of merged){if(!byDay.has(x.date))byDay.set(x.date,[]);byDay.get(x.date).push(x)}
  const leavesByDay=new Map();
  for(const lv of lvaList()){
    if(!lv.from||lv.to<from||lv.from>to)continue;
    let cur=lv.from<from?from:lv.from;const end=lv.to>to?to:lv.to;
    while(cur<=end){if(!leavesByDay.has(cur))leavesByDay.set(cur,[]);leavesByDay.get(cur).push(lv);cur=addDays(cur,1)}
  }
  const tod=today();const firstDow=new Date(y,mo-1,1).getDay();
  let okC=0,lvC=0,msC=0;let cells='';
  for(let i=0;i<firstDow;i++)cells+='<div class="cal-cell empty"></div>';
  for(let day=1;day<=lastDay;day++){
    const iso=calYm+'-'+pad(day);
    const reps=byDay.get(iso)||[];const lvs=leavesByDay.get(iso)||[];
    const isPast=iso<tod,isFut=iso>tod,isTod=iso===tod;
    let cls='cal-cell';let mks='';
    if(reps.length){cls+=' ok';okC++;mks+='<span class="m-ok">✓'+(reps.length>1?reps.length:'')+'</span>'}
    if(lvs.length){cls+=' lv';lvC++;mks+='<span class="m-lv">L</span>'}
    if(!reps.length&&!lvs.length&&isPast){cls+=' miss';msC++;mks+='<span class="m-ms">–</span>'}
    if(isFut)cls+=' fut';if(isTod)cls+=' tod';if(iso===calSelDate)cls+=' sel';
    cells+='<button type="button" class="'+cls+'" data-calday="'+iso+'"><span class="cal-dnum">'+day+'</span><span class="cal-mk">'+(mks||'&nbsp;')+'</span></button>';
  }
  $('#calLegend').innerHTML='<span><i class="cal-dot ok"></i>റിപ്പോർട്ട്: <b>'+okC+'</b></span><span><i class="cal-dot lv"></i>ലീവ്: <b>'+lvC+'</b></span><span><i class="cal-dot ms"></i>വിട്ടുപോയത്: <b>'+msC+'</b></span>';
  $('#calGrid').innerHTML=cells;
  $('#calGrid').querySelectorAll('[data-calday]').forEach(b=>b.onclick=()=>{calSelDate=b.dataset.calday;calRenderDayDetail(calSelDate,byDay.get(calSelDate)||[],leavesByDay.get(calSelDate)||[]);$('#calGrid').querySelectorAll('.cal-cell').forEach(x=>x.classList.toggle('sel',x===b))});
  const initDay=calSelDate||(tod.startsWith(calYm)?tod:from);
  calRenderDayDetail(initDay,byDay.get(initDay)||[],leavesByDay.get(initDay)||[]);
}
function calRenderDayDetail(iso,reps,lvs){
  const box=$('#calDayDetail');if(!box)return;
  let h='<h4>📅 '+esc(lvaDmy(iso))+' ('+esc(lvaWd(iso))+')</h4>';
  if(reps.length){
    h+=reps.map(x=>'<div class="cal-det-item"><b>'+kindsOf(x).map(k=>((KIND[k]||[''])[0]+' '+((KIND[k]||[,''])[1]))).join(' · ')+'</b>'+(x._archived?' <span class="wc-tag arc">📦 ഡിലീറ്റ് ചെയ്തത്</span>':'')+'<br><small>📍 '+esc(x.placeName||x.massPlace||x.othPlace||'–')+(x.time?' · 🕐 '+esc(x.time):'')+'</small></div>').join('');
  }
  if(lvs.length){
    h+=lvs.map(lv=>'<div class="cal-det-item">📝 <b>ലീവ്:</b> '+esc(lvaTypeText(lv))+(lv.dutyOff?' ('+esc(lv.dutyOff)+')':'')+' · '+esc(lvaNum(lvaDays(lv)))+' ദിവസം</div>').join('');
  }
  if(!reps.length&&!lvs.length){h+='<p class="hint" style="margin:4px 0">ഈ ദിവസം റിപ്പോർട്ടും ലീവും രേഖപ്പെടുത്തിയിട്ടില്ല. (No report or leave on this date.)</p>'}
  h+='<button type="button" class="btn out sm" id="calJumpRep" style="margin-top:6px">📄 ഈ ദിവസത്തെ റിപ്പോർട്ട് കാണുക (Open Day Report)</button>';
  box.innerHTML=h;
  $('#calJumpRep').onclick=()=>{$('#calModal').classList.remove('show');rMode='day';$$$('#rMode button').forEach(x=>x.classList.toggle('on',x.dataset.m==='day'));$('#rDayRow').style.display='flex';if($('#rRangeRow'))$('#rRangeRow').style.display='none';$('#rMonth').style.display='none';$('#rDate').value=iso;show('v-report');makeReport()};
}

/* ---- 8. Duplicate-Photo Fingerprinting ---- */
async function phFileFingerprint(file){
  if(!file)return '';
  try{
    const buf=await file.arrayBuffer();
    if(window.crypto&&crypto.subtle){
      const hash=await crypto.subtle.digest('SHA-256',buf);
      const hex=[...new Uint8Array(hash)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
      return file.size+':'+hex;
    }
    const u=new Uint8Array(buf);let h1=2166136261>>>0,h2=2166136261>>>0;
    const step=Math.max(1,Math.floor(u.length/4096));
    for(let i=0;i<u.length;i+=step){h1^=u[i];h1=Math.imul(h1,16777619)>>>0;h2^=u[u.length-1-i];h2=Math.imul(h2,16777619)>>>0}
    return file.size+':'+h1.toString(16)+h2.toString(16);
  }catch(_){return file.size+':'+(file.name||'')+':'+(file.lastModified||'')}
}
function phFindDup(fp){if(!fp)return null;return curPhotos.find(p=>!p.removed&&p.fp&&p.fp===fp)||null}
function phDupList(){const seen=new Set(),dups=[];for(const p of curPhotos){if(p.removed||!p.fp)continue;if(seen.has(p.fp))dups.push(p);else seen.add(p.fp)}return dups}
function phHasDuplicates(){return phDupList().length>0}
function renderDupPhotoWarn(){
  let box=$('#dupPhotoWarn');
  const dups=phDupList();
  if(!dups.length){if(box)box.remove();return}
  if(!box){const host=$('#saveBtn')?.parentElement||$('#v-new');if(!host)return;box=document.createElement('div');box.id='dupPhotoWarn';box.className='rp-arc-note';box.style.cssText='border-color:#f59e0b;background:#fffbeb;color:#92400e;margin:8px 0';host.parentElement?host.parentElement.insertBefore(box,host):host.appendChild(box)}
  box.innerHTML='⚠️ <b>ഒരേ ഫോട്ടോ ആവർത്തിക്കുന്നു! (Duplicate photo warning):</b> '+dups.length+' ഫോട്ടോ ഇതിനകം ഈ എൻട്രിയിലുണ്ട്. പ്രിന്റിലും PDF-ലും ഒരേ ചിത്രം രണ്ടുതവണ വരുന്നത് ഒഴിവാക്കാൻ നീക്കാം. <button type="button" class="btn out sm" id="dupRmBtn" style="margin-top:6px">🗑️ ആവർത്തിച്ച ഫോട്ടോ നീക്കുക (Remove duplicates)</button>';
  $('#dupRmBtn').onclick=()=>{for(const p of phDupList())p.removed=true;renderDupPhotoWarn();if(typeof renderPhotos==='function')renderPhotos();if(typeof rgRender==='function')rgRender();toast('✅ ആവർത്തിച്ച ഫോട്ടോ നീക്കി (Removed duplicate photos)',3000)};
}

/* ---- Wire all v104 UI buttons & events ---- */
(function initV104(){
  wcoBind();
  if($('#dashCalBtn'))$('#dashCalBtn').onclick=()=>calOpen(today().slice(0,7));
  if($('#rCalBtn'))$('#rCalBtn').onclick=()=>calOpen((rMode==='month'&&$('#rMonth')?.value)?$('#rMonth').value:today().slice(0,7));
  if($('#calClose'))$('#calClose').onclick=()=>$('#calModal')?.classList.remove('show');
  if($('#calPrev'))$('#calPrev').onclick=()=>{const [y,mo]=calYm.split('-').map(Number);const d=new Date(y,mo-2,1);calYm=d.getFullYear()+'-'+pad(d.getMonth()+1);calLoadAndRender()};
  if($('#calNext'))$('#calNext').onclick=()=>{const [y,mo]=calYm.split('-').map(Number);const d=new Date(y,mo,1);calYm=d.getFullYear()+'-'+pad(d.getMonth()+1);calLoadAndRender()};
  if($('#rMonthCardBtn'))$('#rMonthCardBtn').onclick=()=>msOpen($('#rMonth')?.value||today().slice(0,7));
  if($('#msClose'))$('#msClose').onclick=()=>$('#msModal')?.classList.remove('show');
  if($('#msPrint'))$('#msPrint').onclick=()=>msPrint();
  if($('#msPdf'))$('#msPdf').onclick=async()=>{const b=$('#msPdf');b.disabled=true;try{const r=await msBuildPdf();if(navigator.share&&navigator.canShare&&navigator.canShare({files:[r.file]})){await navigator.share({files:[r.file],title:'മാസാന്ത്യ സമ്മറി കാർഡ്'})}else{const a=document.createElement('a');a.href=URL.createObjectURL(r.blob);a.download=r.name;a.click()}}catch(e){if(e&&e.name!=='AbortError')toast('⚠️ PDF തയ്യാറാക്കാനായില്ല')}finally{b.disabled=false}};
  if($('#msSave'))$('#msSave').onclick=async()=>{const b=$('#msSave');b.disabled=true;try{const r=await msBuildPdf();const a=document.createElement('a');a.href=URL.createObjectURL(r.blob);a.download=r.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('✅ 1-പേജ് PDF സേവ് ചെയ്തു',3000)}catch(_){toast('⚠️ PDF സേവ് ചെയ്യാനായില്ല')}finally{b.disabled=false}};
  window.addEventListener('resize',()=>{if($('#msModal')?.classList.contains('show'))msScale()});
  $$('[data-rpre]').forEach(b=>b.onclick=()=>{
    const p=b.dataset.rpre,t=today();
    if(p==='week'){$('#rFrom').value=rtWeekStart(t);$('#rTo').value=t}
    else{$('#rFrom').value=addDays(t,-(parseInt(p,10)-1));$('#rTo').value=t}
    makeReport();
  });
  ['#rFrom','#rTo'].forEach(s=>{const el=$(s);if(el)el.addEventListener('change',()=>{if(rMode==='range')makeReport()})});
  if($('#bkExport'))$('#bkExport').onclick=()=>void bkExport();
  if($('#bkImportBtn'))$('#bkImportBtn').onclick=()=>$('#bkImportFile')?.click();
  if($('#bkImportFile'))$('#bkImportFile').onchange=async ev=>{
    const f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f)return;
    try{
      const txt=await f.text();const obj=JSON.parse(txt);
      try{await segReady()}catch(_){}/* v114: load IndexedDB chart copies before merging a restore */
      await wcDurReady();if(wcDur.loadFail)throw new Error('Work count storage could not be read');
      const res=bkRestoreFromObject(obj);
      try{await segFlush()}catch(_){}
      await wcDurFlush();
      if(Object.entries(wcDur.state).some(([k,st])=>wcDurOwns(k)&&st.idbOk===false&&!st.lsOk))throw new Error('Work count storage could not be saved');
      const msg='✅ റീസ്റ്റോർ പൂർത്തിയായി: ലീവ് '+res.leavesMerged+' · വർക്ക് രേഖകൾ '+res.wclMerged+' · തിരുത്തലുകൾ '+res.wcoMerged+' · ആകെ '+res.keysRestored+' ഇനങ്ങൾ.';
      if($('#bkStatus'))$('#bkStatus').textContent=msg;
      toast(msg,5000);
    }catch(e){
      const em='⚠️ റീസ്റ്റോർ ചെയ്യാനായില്ല: '+(e&&e.message?e.message:'Invalid file');
      if($('#bkStatus'))$('#bkStatus').textContent=em;
      toast(em,5000);
    }
  };
  Object.assign(window.__app,{
    wclRead,wclAll,wclUpsert,wclMarkDeleted,wclMerge,wclInRange,
    wcoRead,wcoSet,wcoClear,wcCompute,renderWcDash,wcoOpen,WC_CATS,
    lvaYearStats,lvaRenderBalance,lvaClBaseGet,lvaClBaseSet,
    msOpen,msBuildData,msDocHTML,msPrint,msEndPrint,msBuildPdf,
    bkBuildPayload,bkBuildPayloadReady,bkExport,bkRestoreFromObject,bkRefreshMeta,
    makeRange,calOpen,calLoadAndRender,
    phFileFingerprint,phFindDup,phHasDuplicates,phDupList,renderDupPhotoWarn
  });
})();
/* ===== v105: 1-tap mobile worker chips, per-photo quick note chips, per-place apply-all, inline ordinal count edit ===== */
function initV105Ui(){
  if(initV105Ui.ok)return;initV105Ui.ok=1;
  const vn=$('#v-new');if(!vn)return;
  vn.addEventListener('click',ev=>{
    const fe=ev.target.closest&&ev.target.closest('[data-fordedit]');
    if(fe){ev.preventDefault();ev.stopPropagation();wcoOpen('month',fe.dataset.fordedit,formDate());return}
    const qn=ev.target.closest&&ev.target.closest('[data-phqchip]');
    if(qn){ev.preventDefault();ev.stopPropagation();
      const pid=qn.dataset.phqchip,val=qn.dataset.phqv||'';
      const p=curPhotos.find(x=>x.id===pid&&!x.removed);if(!p)return;
      const next=(String(p.note||'').trim()===val)?'':val;
      p.note=next;
      const wrap=qn.closest('.phnote-w');
      if(wrap){
        const ta=wrap.querySelector('textarea.phnote');if(ta){ta.value=next;fitPhNote(ta)}
        const cnt=wrap.querySelector('.phnote-n');if(cnt)cnt.textContent=String(next.length);
        wrap.querySelectorAll('[data-phqchip]').forEach(b=>b.classList.toggle('on',b.dataset.phqv===next));
      }
      persistDraft();return}
    const wq=ev.target.closest&&ev.target.closest('[data-wkq]');
    if(wq){ev.preventDefault();ev.stopPropagation();
      const p=curPhotos.find(x=>x.id===wq.dataset.wkq&&!x.removed);if(!p)return;
      const r=wq.dataset.r,n=wq.dataset.n;
      const g=wkOf(p).find(x=>x.r===r);
      if(g&&g.n.includes(n))wkRemoveName(p,r,n);
      else{if(!wkAddName(p,r,n))return toast('⚠️ പരമാവധി പേരുകൾ (Name limit)');wkRemember([{r,n:[n]}])}
      p.wa='';p.wk=wkOrd(p.wk);wkFillSiblings(p);renderFormPhotos();persistDraft();return}
    const wqc=ev.target.closest&&ev.target.closest('[data-wkqclear]');
    if(wqc){ev.preventDefault();ev.stopPropagation();
      const p=curPhotos.find(x=>x.id===wqc.dataset.wkqclear&&!x.removed);if(!p)return;
      const r=wqc.dataset.r;
      p.wk=wkOf(p).filter(x=>x.r!==r);p.wa='';renderFormPhotos();persistDraft();return}
    const wqa=ev.target.closest&&ev.target.closest('[data-wkqadd]');
    if(wqa){ev.preventDefault();ev.stopPropagation();
      wkpOpen(wqa.dataset.wkqadd,wqa.dataset.r);wkpState.edit=true;wkpPaint();
      setTimeout(()=>{const inp=$('#wkpNew');if(inp)inp.focus()},60);return}
    const wpa=ev.target.closest&&ev.target.closest('[data-wkplapply]');
    if(wpa){ev.preventDefault();ev.stopPropagation();
      const pid=wpa.dataset.wkplapply;
      const ph=curPhotos.filter(p=>!p.removed&&!isTeamKind(p.kind)&&!p.sw&&p.rp===pid);
      if(ph.length<2)return;
      const src=ph.find(p=>wkHas(p.wk)&&!wkIsAuto(p))||ph.find(p=>wkHas(p.wk));
      if(!src)return toast('⚠️ ആദ്യം ഒരു ഫോട്ടോയിൽ പേരുകൾ തിരഞ്ഞെടുക്കുക (Select names on one photo first)');
      ph.forEach(p=>{if(p!==src){p.wk=wkClone(src.wk);p.wa=''}});
      renderFormPhotos();persistDraft();toast('✅ ഈ സ്ഥലത്തെ എല്ലാ ഫോട്ടോകളിലും പേരുകൾ ചേർത്തു (Applied to all photos here)',2800);return}
  });
  vn.addEventListener('input',ev=>{
    const ta=ev.target.closest&&ev.target.closest('textarea.phnote');if(!ta)return;
    const p=curPhotos.find(x=>x.id===ta.dataset.id&&!x.removed);
    let v=ta.value;if(v.length>PH_NOTE_MAX){v=v.slice(0,PH_NOTE_MAX);ta.value=v}
    if(p)p.note=v;
    const wrap=ta.closest('.phnote-w');
    if(wrap){
      const c=wrap.querySelector('.phnote-n');if(c)c.textContent=String(v.length);
      wrap.querySelectorAll('[data-phqchip]').forEach(b=>b.classList.toggle('on',b.dataset.phqv===v.trim()));
    }
    fitPhNote(ta);persistDraft();
  });
}
initV105Ui();
/* ===== v106 (t394u/t395u): 'മറ്റുള്ള സർക്കിൾ' photos – selectable work type + 'പങ്കെടുത്ത ജീവനക്കാർ' =====
   Work type is kept per photo as p.ow (form / draft). Photo documents cannot take new fields on edit (rules allow only note/name/ts/wk),
   so on save it is stored on the entry as phOth {photoId: type} (+ phOthO {photoId: typed text} for 'മറ്റ് ജോലി').
   Participant names live in the photo's existing wk list under the role 'പങ്കെടുത്ത ജീവനക്കാർ'. Photos without a stored type (all older entries) behave exactly as before. */
const OW_TYPES=[{k:'gen',l:'പൊതു ശുചീകരണം',en:'General cleaning'},{k:'sweep',l:'സ്വീപ്പിംഗ് / വാരൽ',en:'Sweeping / waste collection'},{k:'drain',l:'ഓട വൃത്തിയാക്കൽ',en:'Drain cleaning'},{k:'grass',l:'പുല്ല് വെട്ടൽ',en:'Grass cutting'},{k:'waste',l:'മാലിന്യ ശേഖരണം / കയറ്റൽ',en:'Waste collection / loading'},{k:'other',l:'മറ്റ് ജോലി',en:'Other work'}];
const OW_ROLE='പങ്കെടുത്ത ജീവനക്കാർ',OW_MULTI='വിവിധ സർക്കിളുകളിൽ നിന്നുള്ള ജീവനക്കാർ';
Object.assign(WK_EN,{[OW_ROLE]:'Participants'});
const owKey=k=>OW_TYPES.some(t=>t.k===k)?k:'';
function owTypeText(k,o){const t=OW_TYPES.find(x=>x.k===k);if(!t)return '';if(k==='other'){const s=String(o||'').replace(/\s+/g,' ').trim();return s||t.l}return t.l}
const owOnlyForm=()=>{try{const ks=PH_CAT_ORDER.filter(formCatTicked);return ks.length===1&&ks[0]==='oth'}catch(_){return false}};
function owIsOth(p,e){if(!p||p.sw||isTeamKind(p.kind)||isRouteKind(p.kind))return false;const c=e?workPhotoCat(p,e):(phCatOf(p)||inferredPhotoCat(editing));return c==='oth'}
function owOf(p,e){if(!p)return '';if(!e||e===editing){if(owKey(p.ow))return p.ow}const m=e&&e.phOth;return (m&&typeof m==='object'&&owKey(m[p.id]))||''}
function owOtherOf(p,e){if(!e||e===editing){if(owKey(p.ow))return p.owo||''}return String((e&&e.phOthO&&e.phOthO[p.id])||'')}
function owGenPhoto(p,e){if(!owIsOth(p,e))return false;const k=owOf(p,e);return !!k&&k!=='sweep'}
function owNames(p){const out=[];wkOf(p).forEach(x=>(x.n||[]).forEach(n=>{if(n&&!out.includes(n))out.push(n)}));return out}
function owCrewNames(){const out=[],add=n=>{n=wkCleanName(n);if(n&&n!==OW_MULTI&&!out.includes(n))out.push(n)};
  add(wkMeName());wkNormCrew(wkCrew).forEach(x=>{if(!SW_ONLY_ROLES.has(x.r))x.n.forEach(i=>add(i&&i.n))});(wkNames||[]).forEach(add);return out.slice(0,16)}
function owTypeHTML(p){if(!owIsOth(p,editing))return '';const k=owKey(p.ow);
  return '<div class="ow-type" data-owbox="'+p.id+'"><div class="ow-h">🛠️ ജോലിയുടെ തരം <span class="en">(Work type)</span></div><div class="ow-chips" role="group" aria-label="ജോലിയുടെ തരം">'+OW_TYPES.map(t=>'<button type="button" class="ow-chip'+(k===t.k?' on':'')+'" data-owtype="'+p.id+'" data-k="'+t.k+'" aria-pressed="'+(k===t.k)+'">'+(k===t.k?'✓ ':'')+esc(t.l)+'</button>').join('')+'</div>'+(k==='other'?'<input type="text" class="ow-other" lang="ml" maxlength="60" data-owother="'+p.id+'" placeholder="ജോലി എഴുതുക (Type the work)" value="'+esc(p.owo||'')+'">':'')+'</div>'}
function owPickHTML(p){const names=owNames(p),crew=owCrewNames(),extra=names.filter(n=>n!==OW_MULTI&&!crew.includes(n));
  const chip=(n,cls)=>{const on=names.includes(n);return '<button type="button" class="wkp-qchip ow-n'+(cls||'')+(on?' on':'')+'" data-own="'+p.id+'" data-n="'+esc(n)+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(n)+'</button>'};
  return '<div class="wkp ow-pick" data-wkp="'+p.id+'"><div class="wkp-r"><span class="wkp-l ow-l">👥 '+OW_ROLE+' <span class="en">(Workers / participants)</span></span>'
    +'<div class="ow-sel'+(names.length?' on':'')+'">'+(names.length?esc(names.join(', ')):'<i>ആരും തിരഞ്ഞെടുത്തിട്ടില്ല (None selected)</i>')+'</div>'
    +'<div class="wkp-qchips" role="group" aria-label="'+OW_ROLE+'">'+chip(OW_MULTI,' multi')+crew.map(n=>chip(n)).join('')+extra.map(n=>chip(n,' ext')).join('')+'</div>'
    +'<div class="ow-add"><input type="text" class="ow-name" lang="ml" maxlength="'+WK_NAME_MAX+'" data-owname="'+p.id+'" placeholder="പേര് / സർക്കിൾ എഴുതുക (Type name / circle)" enterkeyhint="done"><button type="button" class="btn sm ow-addbtn" data-owadd="'+p.id+'">➕ ചേർക്കുക</button></div>'
    +'</div><button type="button" class="rg-pl-apply ow-apply" data-owapply="'+p.id+'">👥 എല്ലാ ഫോട്ടോകളിലും ഇതേ വിവരം <small>(Apply to all)</small></button></div>'}
function owSnapshotFromForm(){const phOth={},phOthO={};
  curPhotos.filter(p=>!p.removed&&owIsOth(p,editing)&&owKey(p.ow)).forEach(p=>{phOth[p.id]=p.ow;const o=String(p.owo||'').replace(/\s+/g,' ').trim().slice(0,60);if(p.ow==='other'&&o)phOthO[p.id]=o});
  const out={};if(Object.keys(phOth).length)out.phOth=phOth;else if(editing&&editing.phOth)out.phOth={};
  if(Object.keys(phOthO).length)out.phOthO=phOthO;else if(editing&&editing.phOthO)out.phOthO={};return out}
function owCapHTML(p,e){if(!owIsOth(p,e))return '';const k=owOf(p,e);if(!k)return '';const t=owTypeText(k,owOtherOf(p,e));return t?'<div class="ow-cap">🛠️ ജോലി: '+esc(t)+'</div>':''}
function owSetType(p,k){k=owKey(k);if(!p||!k)return;const prev=owKey(p.ow);if(prev===k)return;const wasGen=owGenPhoto(p,editing),auto=wkIsAuto(p);p.ow=k;const nowGen=k!=='sweep';
  if(wasGen&&!nowGen){/* general → സ്വീപ്പിംഗ്: keep the participants aside, bring back the sweeper / collector names chosen before */
    p.owPrev=wkClone(p.wk);p.wk=Array.isArray(p.owSweepBack)?wkClone(p.owSweepBack):[];p.wa=''}
  else if(!wasGen&&nowGen){/* സ്വീപ്പിംഗ് (or a legacy untyped oth photo) → general: keep the sweeper / collector names aside, bring back the participants */
    if(prev==='sweep'||!auto)p.owSweepBack=wkClone(p.wk);
    if(Array.isArray(p.owPrev))p.wk=wkClone(p.owPrev);
    else if(prev==='sweep')p.wk=[];/* names picked as സ്വീപ്പർ / വാരിയവർ are never shown as participants */
    else{const ns=auto?[]:owNames(p);p.wk=ns.length?[{r:OW_ROLE,n:ns.slice(0,WK_NAMES_MAX)}]:[]}
    p.wa=''}
  renderFormPhotos();persistDraft()}
function owToggleName(p,n){n=wkCleanName(n);if(!p||!n)return;const names=owNames(p);
  if(names.includes(n)){const left=names.filter(x=>x!==n);p.wk=left.length?[{r:OW_ROLE,n:left}]:[]}
  else{if(names.length>=WK_NAMES_MAX)return toast('⚠️ പരമാവധി പേരുകൾ (Name limit)');p.wk=[{r:OW_ROLE,n:[...names,n]}]}
  p.wa='';renderFormPhotos();persistDraft()}
function owAddTyped(id){const inp=$('#v-new input.ow-name[data-owname="'+id+'"]');const p=curPhotos.find(x=>x.id===id&&!x.removed);if(!inp||!p)return;
  const parts=String(inp.value||'').split(/[,،;]/).map(wkCleanName).filter(Boolean);if(!parts.length)return toast('⚠️ പേര് എഴുതുക (Enter a name)');
  const names=owNames(p);parts.forEach(n=>{if(!names.includes(n)&&names.length<WK_NAMES_MAX)names.push(n)});
  p.wk=[{r:OW_ROLE,n:names}];p.wa='';inp.value='';renderFormPhotos();persistDraft();
  const again=$('#v-new input.ow-name[data-owname="'+id+'"]');if(again)again.focus()}
function owApplyAll(id){const src=curPhotos.find(x=>x.id===id&&!x.removed);if(!src)return;
  const all=curPhotos.filter(p=>!p.removed&&owIsOth(p,editing));if(all.length<2)return toast('ℹ️ മറ്റുള്ള സർക്കിൾ ഫോട്ടോ ഒന്നേയുള്ളൂ (Only one Other-circle photo)');
  const srcGen=owGenPhoto(src,editing);let kept=0;
  all.forEach(p=>{if(p===src)return;const wasGen=owGenPhoto(p,editing),prev=owKey(p.ow),auto=wkIsAuto(p);
    if(owKey(src.ow)){p.ow=src.ow;p.owo=src.owo||''}
    const nowGen=owGenPhoto(p,editing);
    if(wasGen&&!nowGen){p.owPrev=wkClone(p.wk)}                                  /* keep this photo's participants aside */
    else if(!wasGen&&nowGen&&(prev==='sweep'||!auto)){p.owSweepBack=wkClone(p.wk)} /* keep this photo's sweeper / collector names aside */
    if(nowGen){
      if(wasGen&&wkHas(p.wk)){kept++;return}                                   /* participants already on this photo are never replaced */
      const own=Array.isArray(p.owPrev)?wkClone(p.owPrev):[];
      if(wkHas(own)){p.wk=own;p.wa='';kept++;return}                            /* its own earlier participants come back, not replaced */
      if(!srcGen){p.wk=[];p.wa='';return}
      const ns=owNames(src);p.wk=ns.length?[{r:OW_ROLE,n:ns.slice(0,WK_NAMES_MAX)}]:[];p.wa=''}
    else{
      if(!wasGen&&wkHas(p.wk)&&!auto){kept++;return}                           /* sweeper / collector names chosen by hand are never replaced */
      if(srcGen){p.wk=Array.isArray(p.owSweepBack)?wkClone(p.owSweepBack):[];p.wa='';return}
      p.wk=wkClone(src.wk);p.wa=''}});
  renderFormPhotos();persistDraft();toast('✅ എല്ലാ ഫോട്ടോകളിലും ഇതേ വിവരം ചേർത്തു (Applied to all photos)'+(kept?' – കൈകൊണ്ട് എഴുതിയ പേരുകൾ മാറ്റിയില്ല':''),3000)}
function initV106Ui(){if(initV106Ui.ok)return;initV106Ui.ok=1;const vn=$('#v-new');if(!vn)return;
  vn.addEventListener('click',ev=>{const t=ev.target;if(!t||!t.closest)return;
    const tc=t.closest('[data-owtype]');if(tc){ev.preventDefault();const p=curPhotos.find(x=>x.id===tc.dataset.owtype&&!x.removed);if(p){owSetType(p,tc.dataset.k);if(tc.dataset.k==='other'){const i=$('#v-new input.ow-other[data-owother="'+p.id+'"]');if(i)i.focus()}}return}
    const nc=t.closest('[data-own]');if(nc){ev.preventDefault();owToggleName(curPhotos.find(x=>x.id===nc.dataset.own&&!x.removed),nc.dataset.n);return}
    const ab=t.closest('[data-owadd]');if(ab){ev.preventDefault();owAddTyped(ab.dataset.owadd);return}
    const ap=t.closest('[data-owapply]');if(ap){ev.preventDefault();owApplyAll(ap.dataset.owapply);return}});
  vn.addEventListener('input',ev=>{const o=ev.target.closest&&ev.target.closest('input.ow-other');if(!o)return;const p=curPhotos.find(x=>x.id===o.dataset.owother&&!x.removed);if(p){p.owo=o.value.slice(0,60);persistDraft()}});
  vn.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const i=ev.target.closest&&ev.target.closest('input.ow-name');if(!i)return;ev.preventDefault();owAddTyped(i.dataset.owname)});
}
initV106Ui();

/* ===== v107 (t396u/t397u): caption of 'present' photos (was fixed 'ഇപ്പോഴത്തെ അവസ്ഥ / Present status') is selectable =====
   Default 'പ്രവർത്തന പുരോഗതി (Work in progress)'. Built-in choices + the user's own saved captions (localStorage 'bhPhCaps').
   The chosen caption is kept per photo section (category) on the entry as phCap {section: caption}; entries without phCap print the new default.
   Before / After photo kinds and their upload slots are unchanged. */
const PC_BUILTIN=[{ml:'പ്രവർത്തന പുരോഗതി',en:'Work in progress'},{ml:'മുമ്പ്',en:'Before'},{ml:'ശേഷം',en:'After'},{ml:'ശുചീകരണ പ്രവർത്തനം',en:'Cleaning work'},{ml:'നടന്ന ശുചീകരണം',en:'Cleaning carried out'},{ml:'ശുചീകരണത്തിനു ശേഷം',en:'After cleaning'},{ml:'ശുചീകരണത്തിനു മുൻപ്',en:'Before cleaning'},{ml:'ഇപ്പോഴത്തെ അവസ്ഥ',en:'Present status'}];
const PC_DEF=PC_BUILTIN[0],PC_MAX=40,PC_SAVED_MAX=20;
let pcSel={};
const pcClean=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,PC_MAX);
function pcNormMap(m){const o={};if(m&&typeof m==='object')for(const k in m){const v=pcClean(m[k]);if(v&&/^[\w-]{1,60}$/.test(k))o[k]=v}return o}
function pcSaved(){try{const j=JSON.parse(localStorage.getItem('bhPhCaps')||'[]');return Array.isArray(j)?[...new Set(j.map(pcClean).filter(Boolean))].filter(x=>!PC_BUILTIN.some(b=>b.ml===x)).slice(0,PC_SAVED_MAX):[]}catch(e){return []}}
function pcSaveList(l){try{localStorage.setItem('bhPhCaps',JSON.stringify(l.slice(0,PC_SAVED_MAX)))}catch(e){}}
function pcEnOf(ml){const b=PC_BUILTIN.find(x=>x.ml===ml);return b?b.en:''}
function pcCapOf(p,e){const m=pcNormMap(e&&e.phCap);if(!p||!Object.keys(m).length)return '';
  if(m[p.id])return m[p.id];if(isRouteKind(p.kind))return '';const c=workPhotoCat(p,e);if(c&&m[c])return m[c];if(!c&&m.uncat)return m.uncat;return ''}
function pcPairFor(p,e,fb){const ml=pcCapOf(p,e);if(!ml||((p&&p.kind==='present')&&(ml==='മുമ്പ്'||ml==='ശേഷം')))return fb;/* v125: Before / After print below the photo */return {ml,en:pcEnOf(ml)}}
function pcFormSel(sec){return pcClean(pcSel[sec])||PC_DEF.ml}
function pcPickerHTML(sec){const cur=pcFormSel(sec),saved=pcSaved();
  const chip=(ml,en,custom)=>'<button type="button" class="pc-chip'+(ml===cur?' on':'')+(custom?' pc-custom':'')+'" data-pcpick="'+esc(sec)+'" data-ml="'+esc(ml)+'" aria-pressed="'+(ml===cur)+'"><span>'+(ml===cur?'✓ ':'')+esc(ml)+'</span>'+(en?'<small class="en">'+esc(en)+'</small>':'')+'</button>';
  return '<div class="pc-box" data-pcsec="'+esc(sec)+'"><div class="pc-h">🏷️ ഫോട്ടോയുടെ തലക്കെട്ട് <span class="en">(Photo caption – മുമ്പ് / ശേഷം ഫോട്ടോയ്ക്ക് താഴെ, മറ്റുള്ളവ മുകളിൽ · Before/After print below the photo, others above)</span></div>'
    +'<div class="pc-chips">'+PC_BUILTIN.map(b=>chip(b.ml,b.en,false)).join('')+saved.map(x=>chip(x,'',true)).join('')+'</div>'
    +(saved.length?'<div class="pc-saved"><span class="pc-sl">സേവ് ചെയ്തവ നീക്കാൻ <span class="en">(Remove a saved caption)</span></span>'+saved.map(x=>'<button type="button" class="pc-del" data-pcdel="'+esc(x)+'" aria-label="remove '+esc(x)+'">✕ '+esc(x)+'</button>').join('')+'</div>':'')
    +'<div class="pc-add"><input type="text" class="pc-in" lang="ml" maxlength="'+PC_MAX+'" data-pcin="'+esc(sec)+'" placeholder="സ്വന്തം തലക്കെട്ട് എഴുതുക (Type your own caption)"><button type="button" class="pc-save" data-pcadd="'+esc(sec)+'">＋ ചേർത്ത് സേവ് ചെയ്യുക</button></div></div>'}
function pcRefresh(){document.querySelectorAll('#v-new .pc-box').forEach(b=>{const sec=b.dataset.pcsec,fold=b.closest('details.pc-fold');b.outerHTML=fold?pcRoutePickerHTML(sec):pcPickerHTML(sec);if(fold)pcFoldSumUpdate(fold)})}
function pcAddCustom(sec){const inp=document.querySelector('#v-new input.pc-in[data-pcin="'+sec+'"]');const v=pcClean(inp&&inp.value);if(!v)return toast('⚠️ തലക്കെട്ട് എഴുതുക (Type a caption)');
  if(!PC_BUILTIN.some(b=>b.ml===v)){const l=pcSaved().filter(x=>x!==v);l.unshift(v);pcSaveList(l)}
  pcSel[sec]=v;if(inp)inp.value='';pcRefresh();persistDraft();toast('✅ തലക്കെട്ട് ചേർത്തു: '+v,2500)}
function pcSnapshotFromForm(){const phCap={};
  curPhotos.filter(p=>!p.removed&&p.kind==='present'&&!isTeamKind(p.kind)&&!isRouteKind(p.kind)).forEach(p=>{const v=pcClean(pcSel[p.id]);if(v&&v!==PC_DEF.ml)phCap[p.id]=v});
  /* v108 (t404u/t405u): Fixed Route photos – caption only when one is chosen (default: none, so route printouts stay as before) */
  curPhotos.filter(p=>!p.removed&&isRouteKind(p.kind)).forEach(p=>{const v=pcClean(pcSel[p.id]);if(v)phCap[p.id]=v});
  const out={};if(Object.keys(phCap).length)out.phCap=phCap;else if(editing&&editing.phCap)out.phCap={};return out}
function initV107Ui(){if(initV107Ui.ok)return;initV107Ui.ok=1;const vn=$('#v-new');if(!vn)return;
  vn.addEventListener('click',ev=>{const t=ev.target;if(!t||!t.closest)return;
    const pk=t.closest('[data-pcpick]');if(pk){ev.preventDefault();pcSel[pk.dataset.pcpick]=pcClean(pk.dataset.ml);pcRefresh();persistDraft();return}
    const ad=t.closest('[data-pcadd]');if(ad){ev.preventDefault();pcAddCustom(ad.dataset.pcadd);return}
    const dl=t.closest('[data-pcdel]');if(dl){ev.preventDefault();const vals={};document.querySelectorAll('#v-new input.pc-in').forEach(i=>vals[i.dataset.pcin]=i.value);pcSaveList(pcSaved().filter(x=>x!==dl.dataset.pcdel));pcRefresh();document.querySelectorAll('#v-new input.pc-in').forEach(i=>{if(vals[i.dataset.pcin])i.value=vals[i.dataset.pcin]});return}});
  vn.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const i=ev.target.closest&&ev.target.closest('input.pc-in');if(!i)return;ev.preventDefault();pcAddCustom(i.dataset.pcin)});
}
initV107Ui();

/* ===== v107 (t400u): the separate Before / After upload option is removed from the entry form – one photo flow ('present') with a caption picker per photo =====
   Legacy before / after photos already saved stay visible when the entry is edited (can be removed, not added) and print exactly as before. */
function pcLegacySlotHTML(cat,kind,uncat){const t=PH_KIND[kind];
  return '<div class="phgroup pc-legacy" data-legacy="'+esc(kind)+'"><div class="phlabel"><span class="dot '+esc(kind)+'"></span><span class="phtxt">'+esc(t[1])+' <span class="en">('+esc(t[2])+' – saved earlier)</span></span></div><div class="photos" id="ph-'+(uncat?'uncat-':esc(cat)+'-')+esc(kind)+'"></div></div>'}
function pcHasLegacy(cat,kind,infer){return curPhotos.some(p=>!p.removed&&p.kind===kind&&!isTeamKind(p.kind)&&!isRouteKind(p.kind)&&!p.sw&&(phCatOf(p)===cat||(!phCatOf(p)&&infer===cat)))}
function pcPhotoPickHTML(p){if(!p||p.kind!=='present'||isTeamKind(p.kind)||isRouteKind(p.kind))return '';return pcPickerHTML(p.id)}

/* ===== v108 (t404u/t405u): the same selectable / saved caption picker for Fixed Route (സ്ഥിര റൂട്ടുകൾ) photos =====
   Each route photo gets a compact collapsible <details class="pc-fold">. Default for a route photo is 'തലക്കെട്ട് വേണ്ട' (no caption),
   so existing route printouts look exactly as before unless a caption is chosen. The chosen caption is kept in entry.phCap[photoId]
   and printed as a dark-green mini header (.rg-cap) above the route photo. */
const pcFoldOpen=new Set();
function pcRouteSel(id){return pcClean(pcSel[id])}
function pcFoldSumText(id){const v=pcRouteSel(id);return v?'🏷️ തലക്കെട്ട്: '+v:'🏷️ തലക്കെട്ട് ചേർക്കുക (വേണമെങ്കിൽ)'}
function pcRoutePickerHTML(id){const cur=pcRouteSel(id),saved=pcSaved();
  const chip=(ml,en,custom)=>'<button type="button" class="pc-chip'+(ml===cur?' on':'')+(custom?' pc-custom':'')+(ml?'':' pc-none')+'" data-pcpick="'+esc(id)+'" data-ml="'+esc(ml)+'" aria-pressed="'+(ml===cur)+'"><span>'+(ml===cur?'✓ ':'')+esc(ml||'തലക്കെട്ട് വേണ്ട')+'</span><small class="en">'+esc(ml?en:'None')+'</small></button>';
  return '<div class="pc-box pc-rbox" data-pcsec="'+esc(id)+'" data-pcroute="1"><div class="pc-h">🏷️ ഫോട്ടോയുടെ തലക്കെട്ട് <span class="en">(Photo caption – മുമ്പ് / ശേഷം ഫോട്ടോയ്ക്ക് താഴെ, മറ്റുള്ളവ മുകളിൽ · Before/After print below the photo, others above)</span></div>'
    +'<div class="pc-chips">'+chip('','',false)+PC_BUILTIN.map(b=>chip(b.ml,b.en,false)).join('')+saved.map(x=>chip(x,'',true)).join('')+'</div>'
    +(saved.length?'<div class="pc-saved"><span class="pc-sl">സേവ് ചെയ്തവ നീക്കാൻ <span class="en">(Remove a saved caption)</span></span>'+saved.map(x=>'<button type="button" class="pc-del" data-pcdel="'+esc(x)+'" aria-label="remove '+esc(x)+'">✕ '+esc(x)+'</button>').join('')+'</div>':'')
    +'<div class="pc-add"><input type="text" class="pc-in" lang="ml" maxlength="'+PC_MAX+'" data-pcin="'+esc(id)+'" placeholder="സ്വന്തം തലക്കെട്ട് എഴുതുക (Type your own caption)"><button type="button" class="pc-save" data-pcadd="'+esc(id)+'">＋ ചേർത്ത് സേവ് ചെയ്യുക</button></div></div>'}
function pcRouteFoldHTML(p){if(!p||!isRouteKind(p.kind))return '';const id=p.id;
  return '<details class="pc-fold" data-pcfold="'+esc(id)+'"'+(pcFoldOpen.has(id)?' open':'')+'><summary class="pc-fold-s'+(pcRouteSel(id)?' has':'')+'">'+esc(pcFoldSumText(id))+'</summary>'+pcRoutePickerHTML(id)+'</details>'}
function pcFoldSumUpdate(f){const s=f&&f.querySelector(':scope > summary.pc-fold-s');if(!s)return;const id=f.dataset.pcfold;s.textContent=pcFoldSumText(id);s.classList.toggle('has',!!pcRouteSel(id))}
function pcRememberFolds(){try{document.querySelectorAll('#fRgBody details.pc-fold').forEach(f=>{if(f.open)pcFoldOpen.add(f.dataset.pcfold);else pcFoldOpen.delete(f.dataset.pcfold)})}catch(e){}}
function rgCapHTML(p,e){const c=p&&isRoutePhoto(p)?pcCapOf(p,e):'';if(!c)return '';const en=pcEnOf(c);return '<div class="rg-cap"><span>'+esc(c)+'</span>'+(en?' <i class="en">'+esc(en)+'</i>':'')+'</div>'}
(function(){const w=$('#fRgWrap')||document;w.addEventListener('toggle',ev=>{const f=ev.target;if(!f||!f.matches||!f.matches('details.pc-fold'))return;if(f.open)pcFoldOpen.add(f.dataset.pcfold);else pcFoldOpen.delete(f.dataset.pcfold)},true)})();

/* ===== v113 (t417u): മാലിന്യ തരംതിരിവ് ചാർട്ട് (Segregation Chart) – editable collection points, segregated sacks per waste type,
   waiting / picked-up tracking with days waiting, public re-dumping note, photos; chart history; multi-page A4 that never cuts a block
   (native print, jsPDF share, A4 images all use the very same packed pages). Stored only on this phone (bhSeg.*) – no cloud writes. ===== */
const SEG_BUILTIN=[['b1','കരിയിലകൾ','Dry leaves'],['b2','ലെഗസി മാലിന്യം','Legacy waste'],['b3','പൊട്ടുന്ന തരം കുപ്പികൾ','Breakable / glass bottles'],['b4','പൊട്ടുന്ന ഇലക്ട്രോണിക് ട്യൂബുകൾ, ബൾബുകൾ','Electronic tubes & bulbs'],['b5','ഡയപ്പറുകൾ','Diapers'],['b6','സാനിട്ടറി നാപ്കിനുകൾ','Sanitary napkins'],['b7','പ്ലാസ്റ്റിക് കുപ്പികൾ','Plastic bottles'],['b8','ഫുഡ് വേസ്റ്റ്','Food waste']];
const SEG_HIST_MAX=40,SEG_PH_MAX=8,SEG_N_MAX=999,SEG_PTS_MAX=60;
const SEG_MIX_TXT='പൊതുജനങ്ങൾ വീണ്ടും കലർത്തി / വീണ്ടും തരംതിരിക്കേണ്ടി വന്നു';
const SEG_TITLE='മാലിന്യ തരംതിരിവ് ചാർട്ട്';
const SEG_CLR_TXT='ഈ പോയിന്റിൽ ഉണ്ടായിരുന്ന തരംതിരിച്ച മാലിന്യ ചാക്കുകൾ മുഴുവൻ ശേഖരിച്ചു കഴിഞ്ഞിരിക്കുന്നു';
const SEG_AREA_LBL='റൂട്ട് / സ്ഥലം / ഏരിയ';
/* v113 (owner sample): a point is fully cleared when nothing is left waiting and it was marked cleared or its sacks were picked up */
function segCleared(p){const rs=Object.values(p.rows||{});if(rs.some(r=>r.st!=='done'&&r.n>0))return null;const picked=rs.filter(r=>r.st==='done'&&r.n>0);if(!p.clr&&!picked.length)return null;const ds=picked.map(r=>r.pick).filter(Boolean).sort();return {date:p.clr||ds[ds.length-1]||'',n:picked.reduce((a,r)=>a+r.n,0)}}
function segClearPoint(id){const p=segPt(id);if(!p)return null;const t=today();for(const r of Object.values(p.rows)){if(r.n>0&&r.st!=='done'){r.st='done';r.pick=t}else if(r.st==='done'&&!r.pick)r.pick=t}p.clr=t;segSave();segRenderPoint(id);toast('✓ «'+p.name+'» – എല്ലാ ചാക്കുകളും ശേഖരിച്ചു ('+segDmy(t)+')',3500);return p}
/* v114 (owner msg pt424u): official status wording – the vehicle sent from the circle to collect waste on the routes, and the staff assigned to it */
function segCircleFull(c){c=segClean(c,80);if(!c)c=segClean(lvaCircleText(JDC.circle||''),80);return /സർക്കിൾ\s*$/.test(c)?c:c+' സർക്കിൾ'}
function segCircleLoc(c){const f=segCircleFull(c);if(f.endsWith('ിൾ'))return f.slice(0,-1)+'ളിൽ';return f.endsWith('ൾ')?f.slice(0,-1)+'ളിൽ':f+'ിൽ'}
function segPickedSentence(c){return segCircleLoc(c&&typeof c==='object'?(c.hdr||{}).circle:c)+' നിന്നും റൂട്ടുകളിലെ മാലിന്യം നീക്കം ചെയ്യുവാൻ അയച്ച വണ്ടിയും അതിൽ നിയോഗിക്കപ്പെട്ട ജീവനക്കാരും ശേഖരിച്ചു'}
function segWaitSentence(c){return segCircleLoc(c&&typeof c==='object'?(c.hdr||{}).circle:c)+' നിന്നും റൂട്ടുകളിലെ മാലിന്യം നീക്കം ചെയ്യുവാൻ അയച്ച വണ്ടിയും അതിൽ നിയോഗിക്കപ്പെട്ട ജീവനക്കാരും ഇതുവരെ ശേഖരിച്ചിട്ടില്ല'}
const SEG_DONE_SHORT='ശേഖരിച്ചു';
const SEG_WAIT_SHORT='ശേഖരണത്തിനായി കാത്തിരിക്കുന്നു';
function segLegendHTML(c){return '<div class="seg-legend"><div><b>*</b> <b>'+SEG_DONE_SHORT+':</b> '+esc(segPickedSentence(c))+'.</div><div><b>†</b> <b>'+SEG_WAIT_SHORT+':</b> '+esc(segWaitSentence(c))+'.</div></div>'}
function segEditorLegend(){const el=$('#segLegendEd');if(!el||!segC)return;el.innerHTML='<div><b>'+SEG_DONE_SHORT+':</b> '+esc(segPickedSentence(segC.hdr.circle))+'.</div><div><b>'+SEG_WAIT_SHORT+':</b> '+esc(segWaitSentence(segC.hdr.circle))+'.</div>'}
const SEG_WORKER_LBL='തരം തിരിച്ച് ചാക്കുകളിൽ ശേഖരിച്ച സാനിട്ടേഷൻ വർക്കറുടെ പേര്';
function segJget(k,d){try{const v=segRawGet('bhSeg.'+k);return v==null?d:JSON.parse(v)}catch(_){return d}}
function segJset(k,v){const raw=JSON.stringify(v);const had=segRawGet('bhSeg.'+k)!=null;const lsOk=segLsSet('bhSeg.'+k,raw);segMem['bhSeg.'+k]=raw;const t=Date.now();segStamp['bhSeg.'+k]=t;if(lsOk)segLsSet('bhSeg.__t.'+k,String(t));
  if(segIdbOk){const p=segIdbPut('bhSeg.'+k,JSON.stringify({v:raw,t}));if(!lsOk){/* localStorage full: rely on IndexedDB; warn only if that fails too */p.then(ok=>{if(!ok)segSaveFailed()})}return true}
  if(!lsOk){segSaveFailed();return false}return true}
/* ===== v114: durable on-phone storage for the Segregation Chart =====
   Cause of lost rows / missing photos in v113: every bhSeg.* item lived only in localStorage. When the phone's localStorage is full
   (Rahul deletes daily entries because storage is full), saving a newly added waste-type row or a photo throws QuotaExceededError.
   The editor kept showing the new rows from memory, but after the app was closed / reloaded only the last successfully saved state
   came back, so waiting types added after the storage filled up were gone from the printed chart, and photos were never stored.
   v114 keeps a copy of every bhSeg.* item in IndexedDB (much larger quota, same database as the entry draft, key/value store 'kv').
   Reads use whichever copy was written last (write stamp bhSeg.__t.<key>); v113 data (localStorage only) still loads unchanged.
   Nothing is written to the cloud. ===== */
const SEG_IDB_PREFIX='bhSeg.';
let segDbP=null,segDb=null,segIdbOk=true;
const segMem=Object.create(null);      // key -> raw string (authoritative in-memory copy)
const segStamp=Object.create(null);    // key -> last write time
const segIdbPend=new Set();            // keys whose IndexedDB write has not finished
let segLsFull=false,segLostWarned=false,segReadyP=null,segReadyDone=false;
function segDbOpen(){if(segDbP)return segDbP;segDbP=new Promise((res,rej)=>{try{const r=indexedDB.open(DRAFT_DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(DRAFT_STORE))r.result.createObjectStore(DRAFT_STORE)};
  r.onsuccess=()=>{segDb=r.result;try{segDb.onversionchange=()=>{try{segDb.close()}catch(_){}segDb=null;segDbP=null}}catch(_){}res(segDb)};r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('idb blocked'))}catch(e){rej(e)}}).catch(e=>{segIdbOk=false;segDbP=null;throw e});return segDbP}
function segIdbRun(mode,fn){return segDbOpen().then(db=>new Promise((res,rej)=>{try{const tx=db.transaction(DRAFT_STORE,mode);const st=tx.objectStore(DRAFT_STORE);let out;const q=fn(st);if(q)q.onsuccess=()=>{out=q.result};tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('idb abort'))}catch(e){rej(e)}}))}
function segIdbPut(k,v){segIdbPend.add(k);return segIdbRun('readwrite',st=>st.put(v,k)).then(()=>{segIdbPend.delete(k);return true},()=>{segIdbPend.delete(k);return false})}
function segIdbDel(k){return segIdbRun('readwrite',st=>st.delete(k)).then(()=>true,()=>false)}
function segIdbAll(){return segDbOpen().then(db=>new Promise((res,rej)=>{try{const tx=db.transaction(DRAFT_STORE,'readonly');const st=tx.objectStore(DRAFT_STORE);const ks=st.getAllKeys(),vs=st.getAll();tx.oncomplete=()=>{const o={};(ks.result||[]).forEach((k,i)=>{if(typeof k==='string'&&k.startsWith(SEG_IDB_PREFIX))o[k]=vs.result[i]});res(o)};tx.onerror=()=>rej(tx.error)}catch(e){rej(e)}})).then(o=>{segIdbReadOk=true;return o},()=>{segIdbReadOk=false;return {}})}
function segLsGet(k){try{return localStorage.getItem(k)}catch(_){return null}}
function segLsSet(k,v){try{localStorage.setItem(k,v);return true}catch(_){segLsFull=true;return false}}
function segRawGet(k){if(k in segMem)return segMem[k];const v=segLsGet(k);return v==null?null:v}
const segIsPh=k=>typeof k==='string'&&k.startsWith('bhSeg.ph.');
let segIdbReadOk=true;
function segLsDrop(k){try{localStorage.removeItem(k);localStorage.removeItem('bhSeg.__t.'+k.slice(6))}catch(_){}}
function segRawSet(k,v){segMem[k]=v;const t=Date.now();segStamp[k]=t;
  if(segIsPh(k)){/* v114: photos live in IndexedDB only, so they never fill localStorage */
    const p=segIdbOk?segIdbPut(k,JSON.stringify({v,t})):Promise.resolve(false);
    return p.then(idbOk=>{if(idbOk){segLsDrop(k);return true}
      const lsOk=segLsSet(k,v);if(lsOk){segLsSet('bhSeg.__t.'+k.slice(6),String(t));return true}/* IndexedDB unavailable: keep the photo in localStorage rather than lose it */
      segSaveFailed();return false})}
  const lsOk=segLsSet(k,v);if(lsOk)segLsSet('bhSeg.__t.'+k.slice(6),String(t));
  const p=segIdbOk?segIdbPut(k,JSON.stringify({v,t})):Promise.resolve(false);
  return p.then(idbOk=>{if(!lsOk&&!idbOk){segSaveFailed();return false}return true})}
function segRawDel(k){delete segMem[k];delete segStamp[k];try{localStorage.removeItem(k);localStorage.removeItem('bhSeg.__t.'+k.slice(6))}catch(_){}if(segIdbOk)void segIdbDel(k)}
function segSaveFailed(){toast('⚠️ സേവ് ചെയ്യാനായില്ല – ഫോൺ സ്റ്റോറേജ് നിറഞ്ഞിരിക്കുന്നു. ഈ മാറ്റം ആപ്പ് അടച്ചാൽ നഷ്ടപ്പെടാം; ബാക്കപ്പ് എടുത്ത ശേഷം പഴയ ഫയലുകൾ മായ്ച്ച് വീണ്ടും ശ്രമിക്കുക (Could not save – storage full)',9000);segWarn(true)}
function segWarn(on){const el=$('#segStoreWarn');if(el)el.hidden=!on}
async function segFlush(){for(let i=0;i<50&&segIdbPend.size;i++)await new Promise(r=>setTimeout(r,40));return segIdbPend.size===0}
/* load IndexedDB copies and pick, per key, the copy written last */
function segReady(){if(segReadyP)return segReadyP;segReadyP=(async()=>{const all=await segIdbAll();const keys=new Set(Object.keys(all));
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(SEG_IDB_PREFIX)&&!k.startsWith('bhSeg.__t.'))keys.add(k)}}catch(_){}
  const restore=[];const t0=Date.now();const stamp0=Object.assign({},segStamp);
  for(const k of keys){if(k.startsWith('bhSeg.__t.'))continue;if(k in segMem&&segStamp[k]!==stamp0[k])continue;let iv=null,it=0;if(k in all){const raw=all[k];try{const o=typeof raw==='string'?JSON.parse(raw):raw;if(o&&typeof o==='object'&&typeof o.v==='string'){iv=o.v;it=+o.t||0}else if(typeof raw==='string'){iv=raw}}catch(_){if(typeof raw==='string')iv=raw}}
    const lv=segLsGet(k);const lt=+(segLsGet('bhSeg.__t.'+k.slice(6))||0)||0;
    let use=null,fromIdb=false;
    if(lv!=null&&iv!=null){if(it>lt){use=iv;fromIdb=true}else use=lv}
    else if(iv!=null){use=iv;fromIdb=true}else use=lv;
    if(use==null)continue;segMem[k]=use;segStamp[k]=Math.max(it,lt);
    if(segIsPh(k)){/* v114: photos are kept in IndexedDB; move any localStorage copy (v113) there, and drop it from localStorage only after that copy is safely written */
      if(iv!==use&&segIdbOk&&segIdbReadOk){const kk=k,uu=use,tt=Math.max(it,lt)||Date.now();void segIdbPut(kk,JSON.stringify({v:uu,t:tt})).then(ok=>{if(ok&&segMem[kk]===uu&&segLsGet(kk)!=null)segLsDrop(kk)})}
      else if(iv===use&&lv!=null&&segIdbReadOk)segLsDrop(k);
      continue}
    if(fromIdb&&lv!==use)restore.push([k,use,it]);
    if(!fromIdb&&iv!==use&&segIdbOk)void segIdbPut(k,JSON.stringify({v:use,t:lt||Date.now()}));}
  for(const [k,v,t] of restore){if(segLsSet(k,v))segLsSet('bhSeg.__t.'+k.slice(6),String(t))}
  segReadyDone=true;
  try{if(segC){const before=JSON.stringify(segC);segLoad();if(JSON.stringify(segC)!==before&&$('#v-seg')?.classList.contains('active'))segRender();
    if($('#segModal')?.classList.contains('show')&&segPrevChart&&typeof segOpenPreview==='function'){/* preview is rebuilt on next open */}}}catch(_){}
  return true})().catch(()=>{segReadyDone=true;return false});return segReadyP}
function segFull(){toast('⚠️ ഫോൺ സ്റ്റോറേജ് നിറഞ്ഞു – പഴയ ചാർട്ടുകളോ ഫോട്ടോകളോ മായ്ച്ച ശേഷം വീണ്ടും ശ്രമിക്കുക (Storage full)',6000)}
const segClean=(s,m=120)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,m);
const segIso=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s:'';
const segId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const segDmy=iso=>lvaDmy(iso)||'';
function segCatsDefault(){return SEG_BUILTIN.map(([id,ml,en])=>({id,ml,en,b:1}))}
function segCatsNorm(a){if(!Array.isArray(a)||!a.length)return segCatsDefault();const out=[],seen=new Set();
  for(const c of a){if(!c||!c.id||seen.has(String(c.id)))continue;const id=String(c.id),ml=segClean(c.ml,80);if(!ml)continue;seen.add(id);const bi=SEG_BUILTIN.find(x=>x[0]===id);out.push({id,ml,en:bi?bi[2]:'',b:bi?1:0})}
  for(const [id,ml,en] of SEG_BUILTIN)if(!seen.has(id))out.push({id,ml,en,b:1});return out}
function segCats(){return segCatsNorm(segJget('cats',null))}
function segCatEn(c){const bi=c&&SEG_BUILTIN.find(x=>x[0]===c.id);return bi&&bi[1]===c.ml?bi[2]:''}
function segRowNorm(r){r=r||{};return {n:Math.max(0,Math.min(SEG_N_MAX,parseInt(r.n,10)||0)),st:r.st==='done'?'done':'wait',since:segIso(r.since),pick:segIso(r.pick)}}
function segPtNorm(p){p=p||{};const rows={};for(const [k,v] of Object.entries(p.rows||{}))if(k)rows[k]=segRowNorm(v);
  return {id:String(p.id||segId('p')),name:segClean(p.name,100)||'പോയിന്റ്',rows,mix:!!p.mix,rem:segClean(p.rem,200),clr:segIso(p.clr),
    photos:(Array.isArray(p.photos)?p.photos:[]).filter(x=>x&&x.id).map(x=>({id:String(x.id),w:+x.w||0,h:+x.h||0,cap:segClean(x.cap,80),ts:+x.ts||0})).slice(0,SEG_PH_MAX)}}
function segChartNorm(c){c=c&&typeof c==='object'?c:{};const h=c.hdr||{};
  return {id:String(c.id||''),hdr:{circle:segClean(h.circle,80),ward:segClean(h.ward,60),area:segClean(h.area,100),date:segIso(h.date),dm:!!h.dm,worker:segClean(h.worker,80)},
    points:(Array.isArray(c.points)?c.points:[]).map(segPtNorm).slice(0,SEG_PTS_MAX),cats:c.cats?segCatsNorm(c.cats):null,savedAt:+c.savedAt||0}}
let segC=null,segEditPt='',segPrevChart=null,segPrevPages=null,segBusy=false;
function segMeName(){try{return ofName()?wkCleanName(ofName()):wkMeName()}catch(_){return segClean((meDoc&&meDoc.name)||'')}}
function segLoad(){segC=segChartNorm(segJget('cur',null));segDefaults();return segC}
function segDefaults(){const h=segC.hdr;if(!h.circle)h.circle=lvaCircleText(JDC.circle||'');if(!h.worker)h.worker=segMeName();if(!h.dm||!h.date){h.date=today();h.dm=false}}
function segSave(){if(!segC)return false;return segJset('cur',segC)}
function segPt(id){return segC&&segC.points.find(p=>p.id===id)}
function segPhSrc(id){const v=segRawGet('bhSeg.ph.'+id);return v||''}
function segDays(since,ref){if(!since)return null;const a=Date.parse(since+'T00:00:00'),b=Date.parse((ref||today())+'T00:00:00');if(isNaN(a)||isNaN(b))return null;return Math.max(0,Math.round((b-a)/864e5))}
function segWaitTxt(d){if(d==null)return '';if(d===0)return 'ഇന്ന് ശേഖരിച്ചത്';let t=d+' ദിവസമായി';if(d>=7){const w=Math.floor(d/7),r=d%7;t+=' ('+w+' ആഴ്ച'+(r?' '+r+' ദിവസം':'')+')'}return t}
function segRowsOf(p,cats){return cats.filter(c=>p.rows[c.id]).map(c=>({c,r:p.rows[c.id]})).concat(Object.keys(p.rows).filter(k=>!cats.some(c=>c.id===k)).map(k=>({c:{id:k,ml:k,en:''},r:p.rows[k]})))}
function segStats(c,cats){const ref=c.hdr.date||today();const per=cats.map(k=>({c:k,wait:0,done:0,pts:0,maxD:0}));const by=Object.fromEntries(per.map(x=>[x.c.id,x]));
  let wait=0,done=0,maxD=0,mix=0,photos=0;
  for(const p of c.points){if(p.mix)mix++;photos+=p.photos.length;for(const [id,r] of Object.entries(p.rows)){const s=by[id];if(!s||!r.n)continue;s.pts++;if(r.st==='done'){s.done+=r.n;done+=r.n}else{s.wait+=r.n;wait+=r.n;const d=segDays(r.since,ref);if(d!=null){s.maxD=Math.max(s.maxD,d);maxD=Math.max(maxD,d)}}}}
  return {per,wait,done,total:wait+done,maxD,mix,photos,points:c.points.length}}

/* ---------- editor (mobile) ---------- */
function segKpisHTML(){const cats=segCats(),s=segStats(segC,cats);
  return '<div class="seg-kpi"><b>'+s.points+'</b><span>പോയിന്റുകൾ</span></div><div class="seg-kpi"><b>'+s.total+'</b><span>ആകെ ചാക്കുകൾ</span></div><div class="seg-kpi wt"><b>'+s.wait+'</b><span>ശേഖരണത്തിനായി കാത്തിരിക്കുന്നു</span></div><div class="seg-kpi dn"><b>'+s.done+'</b><span>ശേഖരിച്ചു ✓</span></div>'
    +(s.maxD?'<div class="seg-kpi lg"><b>'+s.maxD+'</b><span>ദിവസം – ഏറ്റവും നീണ്ട കാത്തിരിപ്പ്</span></div>':'')+(s.mix?'<div class="seg-kpi mx"><b>'+s.mix+'</b><span>വീണ്ടും തരംതിരിച്ച പോയിന്റ്</span></div>':'')}
function segRowHTML(p,c,r,ref){const d=segDays(r.since,ref);const done=r.st==='done';
  return '<div class="seg-row'+(done?' done':'')+'" data-row="'+esc(c.id)+'"><div class="seg-row-top"><b class="seg-cat">'+esc(c.ml)+'</b><button type="button" class="seg-x" data-segrmrow aria-label="ഈ തരം നീക്കുക (Remove)">✕</button></div>'
    +'<div class="seg-row-ctl"><div class="seg-step"><button type="button" data-segminus aria-label="കുറയ്ക്കുക">−</button><input type="number" inputmode="numeric" min="0" max="'+SEG_N_MAX+'" data-segn value="'+r.n+'" aria-label="ചാക്കുകളുടെ എണ്ണം"><button type="button" data-segplus aria-label="കൂട്ടുക">+</button><span>ചാക്ക്</span></div>'
    +'<div class="seg-st" role="group"><button type="button" data-segst="wait" class="'+(done?'':'on')+'">⏳ കാത്തിരിക്കുന്നു</button><button type="button" data-segst="done" class="'+(done?'on':'')+'">✓ ശേഖരിച്ചു</button></div></div>'
    +'<div class="seg-row-dt"><label>ശേഖരിച്ച തീയതി <small class="en">(Stored since)</small><input type="date" data-segsince value="'+esc(r.since)+'"></label>'
    +(done?'<label>ശേഖരിച്ചു കൊണ്ടുപോയ തീയതി <small class="en">(Collected on)</small><input type="date" data-segpick value="'+esc(r.pick)+'"></label>'
      :'<span class="seg-days'+(d!=null&&d>=7?' long':'')+'" data-segdays>'+esc(segWaitTxt(d)||'തീയതി ചേർത്താൽ ദിവസങ്ങൾ കാണാം')+'</span>')+'</div></div>'}
function segPtHTML(p,i,n,cats,ref){const tot=Object.values(p.rows).reduce((s,r)=>s+r.n,0);const rows=segRowsOf(p,cats),miss=cats.filter(c=>!p.rows[c.id]);const ed=segEditPt===p.id;
  return '<div class="seg-pt" data-pt="'+esc(p.id)+'"><div class="seg-pt-hd"><span class="seg-pt-no">'+(i+1)+'</span><div class="seg-pt-nm">'
    +(ed?'<input type="text" lang="ml" maxlength="100" data-segrenin value="'+esc(p.name)+'" aria-label="പോയിന്റിന്റെ പേര്"><div class="seg-rbtn"><button type="button" class="btn sm" data-segrensave>💾 സേവ്</button><button type="button" class="btn out sm" data-segrencancel>✕</button></div>'
        :'<b>'+esc(p.name)+'</b><small>ആകെ <b data-segtot>'+tot+'</b> ചാക്ക്</small>')
    +'</div><div class="seg-pt-tools"><button type="button" data-segup aria-label="മുകളിലേക്ക്"'+(i?'':' disabled')+'>▲</button><button type="button" data-segdn aria-label="താഴേക്ക്"'+(i<n-1?'':' disabled')+'>▼</button><button type="button" data-segren aria-label="പേര് മാറ്റുക">✏️</button><button type="button" class="del" data-segdel aria-label="പോയിന്റ് മായ്ക്കുക">🗑</button></div></div>'
    +(rows.length?rows.map(x=>segRowHTML(p,x.c,x.r,ref)).join(''):'<p class="hint seg-none">ഇവിടെ സൂക്ഷിച്ചിരിക്കുന്ന മാലിന്യ തരം താഴെ നിന്ന് തിരഞ്ഞെടുക്കുക <span class="en">(Pick the waste types stored here)</span></p>')
    +(()=>{const cl=segCleared(p);return cl?'<div class="seg-clrnote">✓ '+SEG_CLR_TXT+(cl.date?' <b>('+esc(segDmy(cl.date))+')</b>':'')+'</div>':'<button type="button" class="btn sm seg-clr" data-segclr>✓ എല്ലാം ശേഖരിച്ചു <small class="en">(All sacks collected – one tap)</small></button>'})()
    +(miss.length?'<div class="seg-addcat"><span class="seg-lab">➕ തരം ചേർക്കുക <small class="en">(Add type)</small></span>'+miss.map(c=>'<button type="button" class="seg-chip" data-segaddrow="'+esc(c.id)+'">+ '+esc(c.ml)+'</button>').join('')+'</div>':'')
    +'<label class="seg-mix'+(p.mix?' on':'')+'"><input type="checkbox" data-segmix'+(p.mix?' checked':'')+'><span>♻️ '+SEG_MIX_TXT+'</span></label>'
    +'<input type="text" class="seg-rem" lang="ml" maxlength="200" data-segrem value="'+esc(p.rem)+'" placeholder="കുറിപ്പ് (ഉദാ: ഫുഡ് വേസ്റ്റും ഡയപ്പറും വീണ്ടും കലർത്തി)" aria-label="കുറിപ്പ് (Remarks)">'
    +'<div class="seg-phs">'+p.photos.map(ph=>'<figure class="seg-ph" data-ph="'+esc(ph.id)+'"><div class="seg-phbox"><img src="'+segPhSrc(ph.id)+'" alt=""></div><input type="text" lang="ml" maxlength="80" data-segcap value="'+esc(ph.cap)+'" placeholder="അടിക്കുറിപ്പ്" aria-label="അടിക്കുറിപ്പ് (Caption)"><button type="button" class="seg-phdel" data-segphdel aria-label="ഫോട്ടോ നീക്കുക">✕</button></figure>').join('')
    +(p.photos.length<SEG_PH_MAX?'<label class="seg-phadd"><input type="file" accept="image/*" multiple data-segphin hidden><span>📷</span><b>ഫോട്ടോ ചേർക്കുക</b><small class="en">Add photo</small></label>':'')+'</div></div>'}
function segRenderKpis(){const k=$('#segKpis');if(k)k.innerHTML=segKpisHTML()}
function segRenderPoints(){const box=$('#segPts');if(!box)return;const cats=segCats(),ref=segC.hdr.date||today();const n=segC.points.length;
  box.innerHTML=n?segC.points.map((p,i)=>segPtHTML(p,i,n,cats,ref)).join(''):'<p class="hint seg-empty">ഇതുവരെ പോയിന്റുകൾ ഇല്ല. മുകളിൽ സ്ഥലപ്പേര് എഴുതി <b>➕ പോയിന്റ് ചേർക്കുക</b> അമർത്തുക. <span class="en">(No points yet)</span></p>';segRenderKpis()}
function segRenderPoint(id){const el=document.querySelector('#segPts [data-pt="'+id+'"]');const i=segC.points.findIndex(p=>p.id===id);if(!el||i<0){segRenderPoints();return}
  const t=document.createElement('div');t.innerHTML=segPtHTML(segC.points[i],i,segC.points.length,segCats(),segC.hdr.date||today());el.replaceWith(t.firstChild);segRenderKpis()}
function segCatsHTML(){const cats=segCats();const used=new Set();for(const p of segC.points)for(const k of Object.keys(p.rows))used.add(k);for(const h of segHist())for(const p of h.points)for(const k of Object.keys(p.rows))used.add(k);
  return cats.map((c,i)=>'<div class="seg-catrow" data-cat="'+esc(c.id)+'"><span class="seg-cat-no">'+(i+1)+'</span><input type="text" lang="ml" maxlength="80" data-segcatnm value="'+esc(c.ml)+'" aria-label="മാലിന്യ തരം"><button type="button" class="btn out sm" data-segcatsave>💾</button>'+(!c.b&&!used.has(c.id)?'<button type="button" class="btn out sm del" data-segcatdel aria-label="മായ്ക്കുക">🗑</button>':'')+'</div>').join('')}
function segRenderCats(){const b=$('#segCats');if(b)b.innerHTML=segCatsHTML()}
function segRenderHdr(){const h=segC.hdr;const set=(id,v)=>{const e=$('#'+id);if(e&&document.activeElement!==e)e.value=v||''};set('segCircle',h.circle);set('segWard',h.ward);set('segArea',h.area);set('segDate',h.date);set('segWorker',h.worker)}
function segPtList(){const dl=$('#segPtList');if(!dl)return;const s=new Set();try{for(const r of (typeof rtRoutes!=='undefined'&&Array.isArray(rtRoutes)?rtRoutes:[]))for(const p of (r.places||[]))if(p&&p.n)s.add(p.n)}catch(_){}
  for(const h of segHist())for(const p of h.points)s.add(p.name);dl.innerHTML=[...s].slice(0,200).map(n=>'<option value="'+esc(n)+'">').join('')}
function segRender(){if(!segC)segLoad();segEditorLegend();segRenderHdr();segRenderPoints();segRenderCats();segRenderHist();segPtList()}
async function segOpen(){await segReady();segLoad();segEditPt='';segRender();show('v-seg')}
function segAddPoint(name){name=segClean(name,100);if(!name){toast('✍️ പോയിന്റിന്റെ / സ്ഥലത്തിന്റെ പേര് എഴുതുക');return false}
  if(segC.points.some(p=>p.name===name)){toast('ℹ️ «'+name+'» ഇതിനകം ഉണ്ട് (Already added)');return false}
  if(segC.points.length>=SEG_PTS_MAX){toast('⚠️ പരമാവധി '+SEG_PTS_MAX+' പോയിന്റുകൾ');return false}
  segC.points.push(segPtNorm({id:segId('p'),name}));segSave();segRenderPoints();segPtList();toast('✅ പോയിന്റ് ചേർത്തു: '+name);return true}
async function segDelPoint(id){const p=segPt(id);if(!p)return;if(!await ask('«'+p.name+'» എന്ന പോയിന്റും അതിലെ ചാക്കുകളുടെ വിവരങ്ങളും ഫോട്ടോകളും ഈ ചാർട്ടിൽ നിന്ന് മായ്ക്കണോ? (മുമ്പ് സേവ് ചെയ്ത ചാർട്ടുകളെ ഇത് ബാധിക്കില്ല)',{yes:'മായ്ക്കുക',danger:true}))return;
  segC.points=segC.points.filter(x=>x.id!==id);segSave();segGc();segRenderPoints();toast('🗑 പോയിന്റ് മായ്ച്ചു')}
function segMove(id,dir){const i=segC.points.findIndex(p=>p.id===id),j=i+dir;if(i<0||j<0||j>=segC.points.length)return;const a=segC.points;[a[i],a[j]]=[a[j],a[i]];segSave();segRenderPoints()}
function segAddCat(name){name=segClean(name,80);if(!name){toast('✍️ പുതിയ മാലിന്യ തരത്തിന്റെ പേര് എഴുതുക');return false}const cats=segCats();if(cats.some(c=>c.ml===name)){toast('ℹ️ ഈ തരം ഇതിനകം ഉണ്ട്');return false}
  cats.push({id:segId('c'),ml:name,en:'',b:0});if(!segJset('cats',cats))return false;segRenderCats();segRenderPoints();toast('✅ പുതിയ തരം ചേർത്തു: '+name);return true}
function segRenameCat(id,name){name=segClean(name,80);const cats=segCats();const c=cats.find(x=>x.id===id);if(!c)return false;if(!name){segRenderCats();toast('✍️ പേര് ശൂന്യമാക്കാൻ പറ്റില്ല');return false}
  if(c.ml===name)return true;if(cats.some(x=>x.id!==id&&x.ml===name)){toast('ℹ️ ഈ പേര് ഇതിനകം ഉണ്ട്');segRenderCats();return false}c.ml=name;if(!segJset('cats',cats))return false;segRenderPoints();toast('✅ പേര് മാറ്റി: '+name);return true}
async function segDelCat(id){const cats=segCats();const c=cats.find(x=>x.id===id);if(!c||c.b)return;if(!await ask('«'+c.ml+'» എന്ന തരം മായ്ക്കണോ?',{yes:'മായ്ക്കുക',danger:true}))return;segJset('cats',cats.filter(x=>x.id!==id));segRenderCats();segRenderPoints()}
function segImgDims(src){return new Promise(res=>{const im=new Image();im.onload=()=>res([im.naturalWidth,im.naturalHeight]);im.onerror=()=>res([0,0]);im.src=src})}
async function segAddPhotos(pid,files){const p=segPt(pid);if(!p||!files.length)return 0;let added=0,failed=0;await segReady();
  for(const f of files){if(p.photos.length>=SEG_PH_MAX){toast('ℹ️ ഒരു പോയിന്റിൽ പരമാവധി '+SEG_PH_MAX+' ഫോട്ടോ');break}
    try{const ts=await fileTakenAt(f);let g=null;try{const eg=await fileGps(f);if(eg)g={la:eg.la,lo:eg.lo}}catch(_){}
      const r=await compressPhoto(f,{g,ts});const d=await segImgDims(r.inline);const id=segId('ph');
      const st=await segRawSet('bhSeg.ph.'+id,r.inline);
      if(!st){segRawDel('bhSeg.ph.'+id);toast('⚠️ ഫോട്ടോ സേവ് ചെയ്യാനായില്ല – ഫോൺ സ്റ്റോറേജ് നിറഞ്ഞിരിക്കുന്നു. സ്ഥലം ഒഴിവാക്കിയ ശേഷം വീണ്ടും ചേർക്കുക (Photo not saved – storage full)',8000);break}
      p.photos.push({id,w:d[0],h:d[1],cap:'',ts});added++}catch(e){console.error(e);failed++;toast('⚠️ ഈ ഫോട്ടോ ചേർക്കാനായില്ല – ഫയൽ തുറക്കാൻ കഴിഞ്ഞില്ല. JPEG / PNG ഫോട്ടോ ഉപയോഗിക്കുക (Photo failed'+(/hei[cf]/i.test((f.type||'')+(f.name||''))?' – HEIC':'')+')',6000)}}
  if(!segSave()){for(const ph of p.photos.slice(-added))segRawDel('bhSeg.ph.'+ph.id);p.photos=p.photos.slice(0,p.photos.length-added);added=0;toast('⚠️ ഫോട്ടോ സേവ് ചെയ്യാനായില്ല – ഫോൺ സ്റ്റോറേജ് നിറഞ്ഞിരിക്കുന്നു (Photo not saved – storage full)',8000)}
  segRenderPoint(pid);if(added)toast('📷 '+added+' ഫോട്ടോ ചേർത്തു (Photo added)'+(failed?' · '+failed+' പറ്റിയില്ല':''));return added}
function segRefs(){const s=new Set();const add=c=>{for(const p of (c&&c.points)||[])for(const ph of p.photos||[])s.add(ph.id)};add(segC);for(const h of segHist())add(h);return s}
async function segWipeDurable(){for(const k of Object.keys(segMem))if(k.startsWith('bhSeg.'))delete segMem[k];for(const k of Object.keys(segStamp))delete segStamp[k];try{for(const k of Object.keys(localStorage))if(k.startsWith('bhSeg.'))localStorage.removeItem(k)}catch(_){}const all=await segIdbAll();for(const k of Object.keys(all))await segIdbDel(k);return true}
async function segGc(){await segReady();if(!segIdbReadOk)return 0;/* v114: never delete a photo before the IndexedDB copies (charts, history, photos) have been loaded */
  if(!segC)segLoad();
  const orphan=k=>{const keep=segRefs();return k.startsWith('bhSeg.ph.')&&!keep.has(k.slice(9))};
  const del=new Set();for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&orphan(k))del.add(k)}for(const k of Object.keys(segMem))if(orphan(k))del.add(k);
  const all=segIdbOk?await segIdbAll():{};if(!segIdbReadOk)return 0;for(const k of Object.keys(all))if(orphan(k))del.add(k);
  let n=0;for(const k of del)if(orphan(k)){segRawDel(k);n++}return n}
/* ---------- history ---------- */
function segHist(){const a=segJget('hist',[]);return (Array.isArray(a)?a:[]).map(segChartNorm).filter(h=>h.id)}
function segSnapshot(){const s=segChartNorm(JSON.parse(JSON.stringify(segC)));s.cats=segCats();s.savedAt=Date.now();s.id='h'+(s.hdr.date||today()).replace(/-/g,'');return s}
function segSaveHist(quiet){if(!segC.points.length){if(!quiet)toast('ℹ️ ആദ്യം ഒരു പോയിന്റ് ചേർക്കുക');return null}const s=segSnapshot();let h=segHist().filter(x=>x.id!==s.id);const had=segHist().length!==h.length;h.unshift(s);h.sort((a,b)=>(b.hdr.date||'').localeCompare(a.hdr.date||'')||b.savedAt-a.savedAt);h=h.slice(0,SEG_HIST_MAX);
  if(!segJset('hist',h))return null;segGc();segRenderHist();if(!quiet)toast(had?'✅ '+segDmy(s.hdr.date)+' തീയതിയിലെ ചാർട്ട് പുതുക്കി സേവ് ചെയ്തു':'✅ ചാർട്ട് സേവ് ചെയ്തു ('+segDmy(s.hdr.date)+')',3500);return s}
async function segNewChart(){if(!await ask('ഇപ്പോഴത്തെ ചാർട്ട് സേവ് ചെയ്ത ശേഷം പുതിയ ചാർട്ട് തുടങ്ങണോ? പോയിന്റുകളും ശേഖരണത്തിനായി കാത്തിരിക്കുന്ന ചാക്കുകളും (ശേഖരിച്ച തീയതി സഹിതം) പുതിയതിലേക്ക് കൊണ്ടുപോകും. ശേഖരിച്ചവ, കുറിപ്പുകൾ, ഫോട്ടോകൾ എന്നിവ പഴയ ചാർട്ടിൽ മാത്രം നിലനിൽക്കും.',{yes:'പുതിയ ചാർട്ട്'}))return false;
  if(segC.points.length&&!segSaveHist(true))return false;
  const n=segChartNorm({hdr:{...segC.hdr,date:today(),dm:false},points:segC.points.map(p=>({id:p.id,name:p.name,rows:Object.fromEntries(Object.entries(p.rows).filter(([k,r])=>r.st==='wait'&&r.n>0)),mix:false,rem:'',clr:'',photos:[]}))});
  segC=n;segDefaults();segSave();segGc();segEditPt='';segRender();window.scrollTo(0,0);toast('🆕 പുതിയ ചാർട്ട് തുടങ്ങി – കാത്തിരിക്കുന്ന ചാക്കുകൾ നിലനിർത്തി',4000);return true}
function segStorageKb(){let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('bhSeg.'))n+=(localStorage.getItem(k)||'').length+k.length}return Math.round(n/1024)}
function segRenderHist(){const b=$('#segHist');if(!b)return;const h=segHist();const cnt=$('#segHistN');if(cnt)cnt.textContent=h.length?String(h.length):'';
  b.innerHTML=(h.length?h.map(x=>{const s=segStats(x,x.cats||segCats());return '<div class="seg-hi" data-hist="'+esc(x.id)+'"><div class="seg-hi-t"><b>'+esc(segDmy(x.hdr.date))+'</b>'+(x.hdr.area?' · '+esc(x.hdr.area):'')+'<br><small>'+s.points+' പോയിന്റ് · ആകെ '+s.total+' ചാക്ക് · ശേഖരണത്തിനായി കാത്തിരിക്കുന്നു '+s.wait+' · ശേഖരിച്ചു '+s.done+'</small></div><div class="seg-hi-b"><button type="button" class="btn out sm" data-seghview>📄 കാണുക / പ്രിന്റ്</button><button type="button" class="btn out sm del" data-seghdel aria-label="മായ്ക്കുക">🗑</button></div></div>'}).join('')
    :'<p class="hint">ഇതുവരെ സേവ് ചെയ്ത ചാർട്ടുകൾ ഇല്ല <span class="en">(No saved charts yet)</span></p>')
    +'<p class="hint seg-store">💾 ഈ ഫോണിൽ മാത്രം സൂക്ഷിക്കുന്നു · ഏകദേശം '+segStorageKb()+' KB · ബാക്കപ്പ് &amp; റീസ്റ്റോറിൽ ഉൾപ്പെടും</p>'}
async function segDelHist(id){const x=segHist().find(h=>h.id===id);if(!x)return;if(!await ask(segDmy(x.hdr.date)+' തീയതിയിലെ സേവ് ചെയ്ത ചാർട്ട് മായ്ക്കണോ?',{yes:'മായ്ക്കുക',danger:true}))return;segJset('hist',segHist().filter(h=>h.id!==id));segGc();segRenderHist();toast('🗑 ചാർട്ട് മായ്ച്ചു')}

/* ---------- official A4 sheet: blocks packed onto fixed A4 pages ---------- */
const SEG_PW=794,SEG_PH=1123,SEG_BODY=1012,SEG_CW=718;
function segHeadHTML(c,s){const h=c.hdr;
  return '<div class="seg-lh"><div class="seg-corp">തിരുവനന്തപുരം നഗരസഭ</div><div class="seg-dept">പൊതുജനാരോഗ്യ വിഭാഗം · '+esc(lvaCircleText(h.circle))+'</div>'
    +'<div class="seg-ttl">'+SEG_TITLE+' <span>(Segregation Chart)</span></div></div>'
    +'<table class="seg-meta"><tr><th>സർക്കിൾ</th><td>'+esc(lvaCircleText(h.circle))+'</td><th>വാർഡ്</th><td>'+esc(h.ward||'—')+'</td></tr>'
    +'<tr><th>'+SEG_AREA_LBL+'</th><td>'+esc(h.area||'—')+'</td><th>തീയതി</th><td>'+esc(segDmy(h.date)||'—')+'</td></tr>'
    +'<tr><th colspan="2" class="wl">'+SEG_WORKER_LBL+'</th><td colspan="2" class="wn">'+esc(h.worker||'—')+'</td></tr></table>'
    +'<div class="seg-kp"><div><b>'+s.points+'</b><span>പോയിന്റുകൾ</span></div><div><b>'+s.total+'</b><span>ആകെ ചാക്കുകൾ</span></div><div><b>'+s.wait+'</b><span>ശേഖരണത്തിനായി കാത്തിരിക്കുന്നു †</span></div><div><b>'+s.done+'</b><span>ശേഖരിച്ചു *</span></div><div><b>'+(s.maxD||0)+'</b><span>ഏറ്റവും നീണ്ട കാത്തിരിപ്പ് (ദിവസം)</span></div><div><b>'+s.mix+'</b><span>വീണ്ടും തരംതിരിച്ച പോയിന്റ്</span></div></div>'}
function segSumHTML(rows,s,cont,last){return '<div class="seg-sec">1. സംഗ്രഹ പട്ടിക <span>(Summary – category-wise sacks)</span>'+(cont?' <i>(തുടർച്ച)</i>':'')+'</div>'
  +'<table class="seg-tbl seg-sum"><thead><tr><th class="no">ക്രമ നം.</th><th>മാലിന്യ തരം</th><th class="n">ശേഖരണത്തിനായി കാത്തിരിക്കുന്ന ചാക്കുകൾ †</th><th class="n">ശേഖരിച്ച ചാക്കുകൾ *</th><th class="n">ആകെ ചാക്കുകൾ</th><th class="n">പോയിന്റുകൾ</th></tr></thead><tbody>'
  +rows.map(x=>'<tr><td class="no">'+x.i+'</td><td><b>'+esc(x.c.ml)+'</b>'+(segCatEn(x.c)?' <small>('+esc(segCatEn(x.c))+')</small>':'')+(x.maxD>=1&&x.wait?'<div class="seg-old">ഏറ്റവും പഴയത്: '+esc(segWaitTxt(x.maxD))+'</div>':'')+'</td><td class="n">'+(x.wait||'–')+'</td><td class="n">'+(x.done||'–')+'</td><td class="n"><b>'+(x.wait+x.done||'–')+'</b></td><td class="n">'+(x.pts||'–')+'</td></tr>').join('')
  +(last?'<tr class="gt"><td></td><td><b>ആകെ (Grand Total)</b></td><td class="n"><b>'+s.wait+'</b></td><td class="n"><b>'+s.done+'</b></td><td class="n"><b>'+s.total+'</b></td><td class="n"><b>'+s.points+'</b></td></tr>':'')+'</tbody></table>'}
function segStatusHTML(r,ref){if(r.st==='done')return '<div class="seg-sdn">ശേഖരിച്ചു ✓ *</div><div class="seg-sd2">'+(r.pick?'കൊണ്ടുപോയ തീയതി: '+esc(segDmy(r.pick)):'')+(r.since&&r.pick?'<br>'+segDays(r.since,r.pick)+' ദിവസം കിടന്ന ശേഷം':'')+'</div>';
  const d=segDays(r.since,ref);return '<div class="seg-swt">ശേഖരണത്തിനായി കാത്തിരിക്കുന്നു †</div>'+(d!=null?'<div class="seg-sd2'+(d>=7?' seg-long':'')+'">'+esc(segWaitTxt(d))+'</div>':'')}
function segPtTblHTML(p,no,rows,ref,cont,withNote,tot,c){return '<div class="seg-ph-hd"><span class="seg-pno">പോയിന്റ് '+no+'</span><b>'+esc(p.name)+'</b>'+(cont?' <i>(തുടർച്ച)</i>':'')+'<span class="seg-ptot">ആകെ '+tot+' ചാക്ക്</span></div>'
  +(rows.length?'<table class="seg-tbl seg-pt-t"><thead><tr><th>മാലിന്യ തരം</th><th class="n">ചാക്ക്</th><th>നില (Status)</th><th class="dt">ശേഖരിച്ച തീയതി</th></tr></thead><tbody>'
    +rows.map(x=>'<tr><td><b>'+esc(x.c.ml)+'</b></td><td class="n"><b>'+x.r.n+'</b></td><td>'+segStatusHTML(x.r,ref)+'</td><td class="dt">'+esc(segDmy(x.r.since)||'–')+'</td></tr>').join('')+'</tbody></table>'
    :(segCleared(p)?'':'<div class="seg-nil">ഈ പോയിന്റിൽ ചാക്കുകൾ രേഖപ്പെടുത്തിയിട്ടില്ല</div>'))
  +(withNote&&rows.length?segLegendHTML(c):'')
  +(withNote&&segCleared(p)?(()=>{const cl=segCleared(p);return '<div class="seg-clr-b"><b>✓ '+SEG_CLR_TXT+'</b>'+(cl.date||cl.n?'<span>'+(cl.n?'ശേഖരിച്ച ചാക്കുകൾ: '+cl.n:'')+(cl.n&&cl.date?' · ':'')+(cl.date?'കൊണ്ടുപോയ തീയതി: '+esc(segDmy(cl.date)):'')+'</span>':'')+'</div>'})():'')
  +(withNote&&(p.mix||p.rem)?'<div class="seg-note">'+(p.mix?'<b>'+SEG_MIX_TXT+'</b>':'')+(p.rem?(p.mix?'<br>':'')+'<span>കുറിപ്പ്: '+unoteT(p.rem)+'</span>':'')+'</div>':'')}
function segPhFit(ph,maxW,maxH){const w=ph.w||4,h=ph.h||3;const k=Math.min(maxW/w,maxH/h);return [Math.max(1,Math.floor(w*k)),Math.max(1,Math.floor(h*k))]}
function segPhRowHTML(p,no,phs,startIdx,label){const one=phs.length===1;const mw=one?470:(SEG_CW-14)/2,mh=one?330:290;
  return (label?'<div class="seg-phlab">ചിത്രങ്ങൾ – പോയിന്റ് '+no+' · '+esc(p.name)+(label===2?' <i>(തുടർച്ച)</i>':'')+'</div>':'')
    +'<div class="seg-phrow'+(one?' one':'')+'">'+phs.map((ph,k)=>{const [w,h]=segPhFit(ph,mw,mh);const t=ph.ts?new Date(ph.ts):null;
      return '<figure><div class="seg-phf" style="height:'+h+'px"><img src="'+segPhSrc(ph.id)+'" width="'+w+'" height="'+h+'" style="width:'+w+'px;height:'+h+'px" alt=""></div><figcaption><b>'+(ph.cap?unoteT(ph.cap):esc('ചിത്രം '+(startIdx+k+1)))+'</b>'+(t?' · '+pad(t.getDate())+'/'+pad(t.getMonth()+1)+'/'+t.getFullYear()+' '+pad(t.getHours())+':'+pad(t.getMinutes()):'')+'</figcaption></figure>'}).join('')+'</div>'}
function segSigHTML(c){return '<div class="seg-sigs"><div><div class="ln"></div><b>'+esc(c.hdr.worker||'സാനിട്ടേഷൻ വർക്കർ')+'</b><span>സാനിട്ടേഷൻ വർക്കർ · തയ്യാറാക്കിയത്</span></div><div><div class="ln"></div><b>പരിശോധിച്ച ഉദ്യോഗസ്ഥൻ</b><span>SPHI / PHI · '+esc(lvaCircleText(c.hdr.circle))+'</span></div></div>'}
function segBlocks(c){const cats=c.cats||segCats(),s=segStats(c,cats),ref=c.hdr.date||today();const B=[];
  B.push({html:segHeadHTML(c,s)});
  const sr=s.per.filter(x=>x.wait||x.done).map((x,i)=>({...x,i:i+1}));
  if(sr.length){for(let i=0;i<sr.length;i+=16){const ch=sr.slice(i,i+16);B.push({html:segSumHTML(ch,s,i>0,i+16>=sr.length)})}}
  else B.push({html:'<div class="seg-sec">1. സംഗ്രഹ പട്ടിക <span>(Summary)</span></div><div class="seg-nil">ചാക്കുകൾ ഒന്നും രേഖപ്പെടുത്തിയിട്ടില്ല</div>'});
  if(c.points.length)B.push({html:'<div class="seg-sec">2. പോയിന്റ് തിരിച്ചുള്ള വിശദാംശങ്ങൾ <span>(Point-wise details)</span></div>',kwn:1});
  c.points.forEach((p,pi)=>{const rows=segRowsOf(p,cats),tot=rows.reduce((a,x)=>a+x.r.n,0),no=pi+1;
    const chunks=[];for(let i=0;i<rows.length;i+=10)chunks.push(rows.slice(i,i+10));if(!chunks.length)chunks.push([]);
    chunks.forEach((ch,ci)=>B.push({html:'<div class="seg-pcard'+(ci?' cont':'')+'">'+segPtTblHTML(p,no,ch,ref,ci>0,ci===chunks.length-1,tot,c)+'</div>'}));
    for(let i=0;i<p.photos.length;i+=2){const ph=p.photos.slice(i,i+2);B.push({html:segPhRowHTML(p,no,ph,i,i===0?1:0),top:i?segPhRowHTML(p,no,ph,i,2):null})}});
  B.push({html:segSigHTML(c)});return B}
function segPageHTML(inner,i,n,c,gen){return '<div class="seg-a4"><div class="seg-body">'+inner+'</div><div class="seg-foot"><div class="seg-fl"><span>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം · തയ്യാറാക്കിയത്: '+esc(gen)+'</span><span>SEG-'+esc((c.hdr.date||'').replace(/-/g,''))+' · പേജ് '+i+' / '+n+'</span></div><div class="seg-diary">'+esc(DIARY_FOOT)+'</div></div></div>'}
function segRunHTML(c){return '<div class="seg-run"><span>തിരുവനന്തപുരം നഗരസഭ · '+SEG_TITLE+'</span><span>'+esc(lvaCircleText(c.hdr.circle))+' · തീയതി: '+esc(segDmy(c.hdr.date))+'</span></div>'}
async function segPaginate(c){c=segChartNorm(c);try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(_){}
  const blocks=segBlocks(c);const host=document.createElement('div');host.className='seg-a4 seg-meas';host.innerHTML='<div class="seg-body"></div>';document.body.appendChild(host);const body=host.firstChild;
  const meas=html=>{const d=document.createElement('div');d.className='seg-blk';d.innerHTML=html;body.appendChild(d);const h=d.getBoundingClientRect().height;d.remove();return Math.ceil(h)};
  let runH=0;try{runH=meas(segRunHTML(c));for(const b of blocks){b.h=meas(b.html);if(b.top)b.ht=meas(b.top)}}finally{host.remove()}
  const pages=[];let cur=[],avail=SEG_BODY;
  const flush=()=>{pages.push(cur);cur=[];avail=SEG_BODY-runH};
  for(let i=0;i<blocks.length;i++){const b=blocks[i];let h=b.h;
    const nx=blocks[i+1];const need=b.kwn&&nx?h+(nx.h||0):h;
    if(cur.length&&(h>avail||need>avail))flush();
    if(!cur.length&&pages.length&&b.top){cur.push({html:b.top,h:b.ht});avail-=b.ht;continue}
    cur.push({html:b.html,h});avail-=h}
  if(cur.length)pages.push(cur);
  const gen=fmtGen(new Date()),n=pages.length;
  const out=pages.map((pg,i)=>segPageHTML((i?segRunHTML(c):'')+pg.map(x=>'<div class="seg-blk">'+x.html+'</div>').join(''),i+1,n,c,gen));
  out.__chart=c;return out}
function segScale(){const p=$('#segPrev');if(!p)return;const w=Math.max(240,(p.clientWidth||340)-16);const sc=Math.min(1,w/SEG_PW);
  p.querySelectorAll('.seg-pgw').forEach(x=>{x.style.width=Math.ceil(SEG_PW*sc)+'px';x.style.height=Math.ceil(SEG_PH*sc)+'px';const a=x.firstChild;if(a)a.style.transform='scale('+sc+')'})}
async function segOpenPreview(chart){await segReady();await segFlush();segPrevChart=segChartNorm(chart||segC);const m=$('#segModal');if(!m)return;$('#segPrev').innerHTML='<p class="hint" style="padding:20px">⏳ തയ്യാറാക്കുന്നു...</p>';m.classList.add('show');
  segPrevPages=await segPaginate(segPrevChart);$('#segPrev').innerHTML=segPrevPages.map(h=>'<div class="seg-pgw">'+h+'</div>').join('');
  const ti=$('#segMTitle');if(ti)ti.textContent=segDmy(segPrevChart.hdr.date)+' · '+segPrevPages.length+' പേജ്';setTimeout(segScale,30);return segPrevPages}
async function segPages(){if(!segPrevPages)await segOpenPreview(segC);return segPrevPages}
function segEndPrint(){document.body.classList.remove('pf','segpf');const st=$('#segPageCss');if(st)st.remove();const ps=$('#printSheet');if(ps&&ps.classList.contains('segsheet')){ps.innerHTML='';ps.className=''}}
async function segPrint(){const pages=await segPages();let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}
  ps.className='segsheet';ps.innerHTML=pages.join('');document.body.classList.add('pf','segpf');
  let st=$('#segPageCss');if(!st){st=document.createElement('style');st.id='segPageCss';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 portrait;margin:0;@top-left{content:none}@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}}';
  if(window.__pdfSilent)return pages;
  const done=()=>{segEndPrint();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();return pages}
async function segRaster(pages,each){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const box=document.createElement('div');box.className='seg-pdfbox';document.body.appendChild(box);
  try{for(let i=0;i<pages.length;i++){box.innerHTML=pages[i];try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(_){}
      await Promise.all([...box.querySelectorAll('img')].map(im=>im.decode?im.decode().catch(()=>{}):0));
      const cv=await window.html2canvas(box.firstChild,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,width:SEG_PW,height:SEG_PH,windowWidth:1024});
      await each(cv,i,pages.length);cv.width=cv.height=0}}
  finally{box.remove()}}
function segBase(c){return 'Segregation-Chart-'+((c&&c.hdr.date)||today())}
async function segBuildPdf(){const pages=await segPages();const c=pages.__chart||segPrevChart;let pdf=null;
  await segRaster(pages,async(cv,i)=>{if(!pdf){const {jsPDF}=window.jspdf;pdf=new jsPDF({orientation:'p',unit:'mm',format:'a4',compress:true})}else pdf.addPage('a4','p');pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297)});
  const name=segBase(c)+'.pdf';const blob=pdf.output('blob');
  return {file:new File([blob],name,{type:'application/pdf'}),blob,name,title:SEG_TITLE+' '+segDmy(c.hdr.date),pages:pdf.getNumberOfPages(),pdf}}
async function segBuildImages(){const pages=await segPages();const c=pages.__chart||segPrevChart;const out=[];const base=segBase(c);
  await segRaster(pages,async(cv,i,n)=>{const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.92));out.push(new File([blob],base+'-page-'+pad(i+1)+'-of-'+pad(n)+'.jpg',{type:'image/jpeg'}))});window.__lastSegImgs=out;return out}
async function segAct(kind,btn){if(segBusy)return;segBusy=true;if(btn)btn.disabled=true;
  try{if(kind==='img'){const f=await segBuildImages();await shareImages(f,btn,SEG_TITLE);return f}
    const r=await segBuildPdf();window.__lastSegPdf=r;if(window.__pdfSilent)return r;if(kind==='save')downloadPdf(r);else await sharePdf(r,'#'+(btn&&btn.id||'segPdf'),SEG_TITLE);return r}
  catch(e){console.error(e);toast('⚠️ PDF / ചിത്രം തയ്യാറാക്കാനായില്ല: '+(e.message||e),5000)}
  finally{segBusy=false;if(btn)btn.disabled=false}}
function segBind(){const v=$('#v-seg');if(!v||segBind.ok)return;segBind.ok=1;
  document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('[data-seg-open]')){ev.preventDefault();segOpen()}});
  const hdrMap={segCircle:'circle',segWard:'ward',segArea:'area',segWorker:'worker'};
  v.addEventListener('input',ev=>{const t=ev.target;if(!segC)return;
    if(hdrMap[t.id]){segC.hdr[hdrMap[t.id]]=segClean(t.value,t.id==='segArea'?100:80);segSave();if(t.id==='segCircle')segEditorLegend();return}
    const pe=t.closest('[data-pt]');const p=pe&&segPt(pe.dataset.pt);if(!p)return;
    if(t.matches('[data-segn]')){const rid=t.closest('[data-row]').dataset.row;const r=p.rows[rid];if(r){r.n=Math.max(0,Math.min(SEG_N_MAX,parseInt(t.value,10)||0));segSave();const tt=pe.querySelector('[data-segtot]');if(tt)tt.textContent=Object.values(p.rows).reduce((s,x)=>s+x.n,0);segRenderKpis()}return}
    if(t.matches('[data-segrem]')){p.rem=segClean(t.value,200);segSave();return}
    if(t.matches('[data-segcap]')){const ph=p.photos.find(x=>x.id===t.closest('[data-ph]').dataset.ph);if(ph){ph.cap=segClean(t.value,80);segSave()}return}});
  v.addEventListener('change',ev=>{const t=ev.target;if(!segC)return;
    if(hdrMap[t.id]){segC.hdr[hdrMap[t.id]]=segClean(t.value,t.id==='segArea'?100:80);segSave();if(t.id==='segCircle')segEditorLegend();return}
    if(t.id==='segDate'){segC.hdr.date=segIso(t.value)||today();segC.hdr.dm=segC.hdr.date!==today();segSave();segRenderPoints();return}
    if(t.matches('[data-segcatnm]')){segRenameCat(t.closest('[data-cat]').dataset.cat,t.value);return}
    const pe=t.closest('[data-pt]');const p=pe&&segPt(pe.dataset.pt);if(!p)return;
    if(t.matches('[data-segphin]')){const fs=[...(t.files||[])];t.value='';void segAddPhotos(p.id,fs);return}
    if(t.matches('[data-segmix]')){p.mix=t.checked;segSave();segRenderPoint(p.id);return}
    if(t.matches('[data-segn]')){segRenderPoint(p.id);return}
    const re=t.closest('[data-row]');const r=re&&p.rows[re.dataset.row];if(!r)return;
    if(t.matches('[data-segsince]')){r.since=segIso(t.value);segSave();segRenderPoint(p.id);return}
    if(t.matches('[data-segpick]')){r.pick=segIso(t.value);segSave();segRenderPoint(p.id);return}});
  v.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const t=ev.target;if(t.id==='segNewPt'){ev.preventDefault();if(segAddPoint(t.value))t.value=''}else if(t.id==='segNewCat'){ev.preventDefault();if(segAddCat(t.value))t.value=''}else if(t.matches('[data-segrenin]')){ev.preventDefault();t.closest('[data-pt]').querySelector('[data-segrensave]').click()}});
  v.addEventListener('click',ev=>{const t=ev.target;if(!segC)return;
    if(t.closest('#segAddPt')){const i=$('#segNewPt');if(segAddPoint(i.value))i.value='';return}
    if(t.closest('#segAddCat')){const i=$('#segNewCat');if(segAddCat(i.value))i.value='';return}
    if(t.closest('#segPreview')){void segOpenPreview(segC);return}
    if(t.closest('#segSaveHist')){segSaveHist();return}
    if(t.closest('#segNewChart')){void segNewChart();return}
    if(t.closest('#segBack')){show('v-dash');return}
    const cr=t.closest('[data-cat]');if(cr){if(t.closest('[data-segcatsave]')){segRenameCat(cr.dataset.cat,cr.querySelector('[data-segcatnm]').value);return}if(t.closest('[data-segcatdel]')){void segDelCat(cr.dataset.cat);return}}
    const hi=t.closest('[data-hist]');if(hi){const x=segHist().find(h=>h.id===hi.dataset.hist);if(t.closest('[data-seghview]')&&x){void segOpenPreview(x);return}if(t.closest('[data-seghdel]')){void segDelHist(hi.dataset.hist);return}}
    const pe=t.closest('[data-pt]');const p=pe&&segPt(pe.dataset.pt);if(!p)return;
    if(t.closest('[data-segup]')){segMove(p.id,-1);return}if(t.closest('[data-segdn]')){segMove(p.id,1);return}
    if(t.closest('[data-segdel]')){void segDelPoint(p.id);return}
    if(t.closest('[data-segren]')){segEditPt=p.id;segRenderPoint(p.id);const i=document.querySelector('#segPts [data-pt="'+p.id+'"] [data-segrenin]');if(i){i.focus();i.select()}return}
    if(t.closest('[data-segrencancel]')){segEditPt='';segRenderPoint(p.id);return}
    if(t.closest('[data-segrensave]')){const nm=segClean(pe.querySelector('[data-segrenin]').value,100);if(!nm){toast('✍️ പേര് എഴുതുക');return}if(segC.points.some(x=>x.id!==p.id&&x.name===nm)){toast('ℹ️ ഈ പേര് ഇതിനകം ഉണ്ട്');return}p.name=nm;segEditPt='';segSave();segRenderPoint(p.id);segPtList();toast('✅ പേര് മാറ്റി: '+nm);return}
    if(t.closest('[data-segclr]')){segClearPoint(p.id);return}
    if(t.closest('[data-segaddrow]')){const id=t.closest('[data-segaddrow]').dataset.segaddrow;if(!p.rows[id])p.rows[id]={n:1,st:'wait',since:segC.hdr.date||today(),pick:''};segSave();segRenderPoint(p.id);return}
    if(t.closest('[data-segphdel]')){const id=t.closest('[data-ph]').dataset.ph;p.photos=p.photos.filter(x=>x.id!==id);segSave();segGc();segRenderPoint(p.id);return}
    const re=t.closest('[data-row]');const r=re&&p.rows[re.dataset.row];if(!r)return;
    if(t.closest('[data-segplus]')){r.n=Math.min(SEG_N_MAX,r.n+1);segSave();segRenderPoint(p.id);return}
    if(t.closest('[data-segminus]')){r.n=Math.max(0,r.n-1);segSave();segRenderPoint(p.id);return}
    if(t.closest('[data-segrmrow]')){delete p.rows[re.dataset.row];segSave();segRenderPoint(p.id);return}
    const sb=t.closest('[data-segst]');if(sb){r.st=sb.dataset.segst==='done'?'done':'wait';if(r.st==='done'&&!r.pick)r.pick=today();if(r.st==='wait')r.pick='';segSave();segRenderPoint(p.id);return}});
  const m=$('#segModal');if(m){$('#segClose').onclick=()=>{m.classList.remove('show');segPrevPages=null};
    $('#segPrint').onclick=()=>void segPrint();$('#segPdf').onclick=ev=>void segAct('share',ev.currentTarget);$('#segPdfSave').onclick=ev=>void segAct('save',ev.currentTarget);$('#segImg').onclick=ev=>void segAct('img',ev.currentTarget)}
  window.addEventListener('resize',()=>{if($('#segModal')?.classList.contains('show'))segScale()})}
segBind();
void segReady();
Object.assign(window.__app,{SEG_BUILTIN,SEG_MIX_TXT,segCats,segCatsNorm,segChartNorm,segLoad,segSave,segOpen,segRender,segAddPoint,segDelPoint,segMove,segAddCat,segRenameCat,segAddPhotos,segGc,segHist,segSaveHist,segNewChart,segStats,segDays,segWaitTxt,segBlocks,segPaginate,segOpenPreview,segPrint,segEndPrint,segBuildPdf,segBuildImages,segAct,segPhSrc,segCleared,segClearPoint,segReady,segWipeDurable,segPickedSentence,segWaitSentence,SEG_CLR_TXT,setSegC(c){segC=segChartNorm(c);segDefaults();segSave();if(typeof segRender==='function'&&$('#v-seg'))segRender()}});
Object.defineProperty(window.__app,'segC',{get(){return segC},configurable:true});

void wcDurReady();
Object.assign(window.__app,{wcDurReady,wcDurFlush,deleteEntry});
Object.assign(window.__app,{ofName,myName,wn:ofWN,dn:ofDN,isOwnEntry,isOwnName,ofnSave,segMeName,nameAliasOf0,canonNames,namesRowHTML,crewReportHTML,...(typeof lvaProfile==='function'?{lvaProfile,lvaBlank}:{})});/* v118 */
/* ---------- v119 (owner msg t442u): optional passport photos for the user and co-workers, shown beside their names on reports.
   Kept only on this phone (IndexedDB 'bhadram-ee-bhoomi'/kv, keys bhWph.<key>), included in Backup & Restore. Names are never changed. ---------- */
var WPH_PRE='bhWph.',wphMem={},wphLoaded=false,wphReadyP=null;
const WPH_W=300,WPH_H=386;/* 35 : 45 */
function wphKeyOf(n){return n==='__self'?'self':'n:'+nameKey(n)}
function wphReady(){if(wphReadyP)return wphReadyP;wphReadyP=segDbOpen().then(db=>new Promise(res=>{try{const tx=db.transaction(DRAFT_STORE,'readonly');const st=tx.objectStore(DRAFT_STORE);const ks=st.getAllKeys(),vs=st.getAll();
  tx.oncomplete=()=>{(ks.result||[]).forEach((k,i)=>{if(typeof k==='string'&&k.startsWith(WPH_PRE)){const v=vs.result[i];try{const o=typeof v==='string'?JSON.parse(v):v;if(o&&typeof o.d==='string'&&/^data:image\//.test(o.d)){const kk=k.slice(WPH_PRE.length);if(!(kk in wphMem))wphMem[kk]=o}}catch(_){}}});res()};tx.onerror=()=>res()}catch(_){res()}})).catch(()=>{}).then(()=>{wphLoaded=true;wphRefresh(true)});return wphReadyP}
function wphPut(key,o){if(o)wphMem[key]=o;else delete wphMem[key];return segDbOpen().then(db=>new Promise((res)=>{try{const tx=db.transaction(DRAFT_STORE,'readwrite');const st=tx.objectStore(DRAFT_STORE);if(o)st.put(JSON.stringify(o),WPH_PRE+key);else st.delete(WPH_PRE+key);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(_){res(false)}})).catch(()=>false)}
function wphSelfNames(){const s=acctNames().slice();const o=ofName();if(o&&!s.includes(o))s.push(o);return s}
/* own name (account name, official name, or a Malayalam / Latin spelling of it such as 'രാഹുൽ') */
function wphIsSelf(n,e){const t=String(n||'').trim();if(!t)return false;const k=nameKey(t);const S=wphSelfNames();if(S.some(a=>nameKey(a)===k))return true;
  if(e&&isOwnEntry(e)&&e.workerName&&(k===nameKey(e.workerName)||nameAliasOf0(t,e.workerName)))return true;
  return S.some(a=>{try{return nameAliasOf0(t,a)}catch(_){return false}})}
function wphGet(n,e){if(!wphLoaded)return null;const t=String(n||'').split(' — ')[0].trim();if(!t)return null;
  if(wphIsSelf(t,e))return wphMem.self||null;
  const k='n:'+nameKey(t);if(wphMem[k])return wphMem[k];
  for(const [kk,o] of Object.entries(wphMem)){if(kk.startsWith('n:')&&o&&o.n){try{if(nameAliasOf0(t,o.n))return o}catch(_){}}}return null}
function wphImg(n,e,cls){const o=wphGet(n,e);return o?'<img class="wph'+(cls?' '+cls:'')+'" src="'+o.d+'" alt="" width="35" height="45">':''}
/* worker cell: photo + name; unchanged text when there is no photo */
function wphWho(name,html,e){const im=wphImg(name,e,'');return im?'<span class="wph-n">'+im+'<span class="wph-t">'+html+'</span></span>':html}
/* list of names: a neat 2-column grid of small photo + name when any of them has a photo, else null (caller keeps the old text) */
function wphList(items,e){if(!wphLoaded||!items.some(x=>wphGet(x.n,e)))return null;
  return '<div class="wph-grid">'+items.map(x=>{const im=wphImg(x.n,e,'sm');return '<span class="wph-i'+(im?'':' nop')+'">'+im+'<span class="wph-t">'+x.h+'</span></span>'}).join('')+'</div>'}
function wphRefresh(boot){try{if(document.getElementById('wphList'))renderWphCard()}catch(_){}try{renderWphSelf()}catch(_){}
  if(boot&&!Object.keys(wphMem).length)return;
  try{if(typeof renderDash==='function'&&entries&&entries.length)renderDash()}catch(_){}
  try{const ro=document.getElementById('reportOut');if(ro&&ro.children.length&&typeof makeReport==='function')makeReport()}catch(_){}}
/* crop to 35:45, face-centred when the phone has a FaceDetector, else centred on the upper part (where the face is); never stretched */
function wphLoadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>res({im,u});im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u})}
async function wphCrop(file){const {im,u}=await wphLoadImg(file);try{const W=im.naturalWidth,H=im.naturalHeight;if(!W||!H)throw new Error('img');const R=35/45;
  let cw,ch;if(W/H>R){ch=H;cw=Math.round(H*R)}else{cw=W;ch=Math.round(W/R)}
  let cx=W/2,cy=H*0.42;
  try{if('FaceDetector' in window){const fd=new window.FaceDetector({fastMode:true,maxDetectedFaces:1});const f=(await fd.detect(im))[0];if(f&&f.boundingBox){const b=f.boundingBox;cx=b.x+b.width/2;cy=b.y+b.height*0.62}}}catch(_){}
  let sx=Math.round(cx-cw/2),sy=Math.round(cy-ch/2);sx=Math.max(0,Math.min(W-cw,sx));sy=Math.max(0,Math.min(H-ch,sy));
  const c=document.createElement('canvas');c.width=WPH_W;c.height=WPH_H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,WPH_W,WPH_H);g.imageSmoothingQuality='high';
  g.drawImage(im,sx,sy,cw,ch,0,0,WPH_W,WPH_H);const d=c.toDataURL('image/jpeg',0.85);c.width=c.height=0;return {d,src:{w:W,h:H,sx,sy,cw,ch}}}finally{URL.revokeObjectURL(u)}}
async function wphSetFile(key,name,file){if(!file)return false;try{const r=await wphCrop(file);const o={n:name||'',d:r.d,t:Date.now()};const ok=await wphPut(key,o);
  toast(ok?'✅ ഫോട്ടോ ചേർത്തു (Photo saved)'+(name&&key!=='self'?' – '+name:''):'⚠️ ഫോട്ടോ സേവ് ആയില്ല (Not saved – storage)');wphRefresh();return ok}catch(_){toast('⚠️ ഈ ഫോട്ടോ തുറക്കാൻ കഴിഞ്ഞില്ല (Could not open this photo)');return false}}
async function wphRemove(key,name){if(!wphMem[key])return;if(typeof ask==='function'&&!await ask('"'+(name||'')+'" – ഫോട്ടോ നീക്കം ചെയ്യണോ? (Remove photo?)\nപേര് മാറില്ല. റിപ്പോർട്ടിൽ പേര് മാത്രം കാണിക്കും.'))return;await wphPut(key,null);toast('🗑️ ഫോട്ടോ നീക്കി (Photo removed)');wphRefresh()}
function wphPick(key,name,cam){const i=document.createElement('input');i.type='file';i.accept='image/*';if(cam)i.setAttribute('capture','user');i.style.display='none';i.dataset.wphKey=key;i.dataset.wphName=name||'';
  i.onchange=()=>{const f=i.files&&i.files[0];i.remove();if(f)wphSetFile(key,name,f)};document.body.appendChild(i);i.click();setTimeout(()=>{try{if(i.isConnected&&!(i.files&&i.files.length))i.remove()}catch(_){}},120000)}
function wphCtl(key,name){const o=wphMem[key];return '<div class="wph-row" data-wkey="'+esc(key)+'" data-wname="'+esc(name)+'"><span class="wph-box">'+(o?'<img src="'+o.d+'" alt="">':'<span class="wph-empty">📷</span>')+'</span>'
  +'<div class="wph-r"><b class="wph-nm">'+esc(key==='self'?(myName()||name||'ഞാൻ'):name)+'</b><div class="wph-btns">'
  +'<button type="button" class="btn out sm" data-wcam>'+(o?'📷 മാറ്റുക <span class="en">(Change)</span>':'📷 ഫോട്ടോ ചേർക്കുക <span class="en">(Add photo)</span>')+'</button>'
  +'<button type="button" class="btn out sm" data-wgal>🖼️ ഗാലറി <span class="en">(Gallery)</span></button>'
  +(o?'<button type="button" class="btn out sm" data-wdel>🗑️ നീക്കുക <span class="en">(Remove)</span></button>':'')+'</div></div></div>'}
function wphBind(root){root.querySelectorAll('.wph-row').forEach(r=>{const k=r.dataset.wkey,n=r.dataset.wname;const q=s=>r.querySelector(s);
  if(q('[data-wcam]'))q('[data-wcam]').onclick=()=>wphPick(k,n,true);if(q('[data-wgal]'))q('[data-wgal]').onclick=()=>wphPick(k,n,false);if(q('[data-wdel]'))q('[data-wdel]').onclick=()=>wphRemove(k,n)})}
function renderWphSelf(){const b=document.getElementById('wphSelf');if(!b)return;b.innerHTML=wphCtl('self',myName()||'');wphBind(b)}
/* names offered for photos: saved workers (admin list + default workers), names in recent entries, names that already have a photo, names added here */
function wphCandidates(){const out=[],seen=new Set();const add=n=>{n=secStrip(String(n||'').replace(/\s+/g,' ').trim()).trim();if(!n||n.length>80)return;if(wphIsSelf(n))return;const k=nameKey(n);if(!k||seen.has(k))return;
  for(const s of out){try{if(nameAliasOf0(n,s))return}catch(_){}}seen.add(k);out.push(n)};
  try{(typeof activeCrew==='function'?activeCrew():[]).forEach(c=>add(c.name))}catch(_){}
  try{(wkNormCrew(wkCrew)||[]).forEach(r=>(r.n||[]).forEach(it=>add(it.n)))}catch(_){}
  try{Object.entries(wphMem).forEach(([k,o])=>{if(k.startsWith('n:')&&o&&o.n)add(o.n)})}catch(_){}
  try{const lim=new Date(Date.now()-62*864e5).toISOString().slice(0,10);(entries||[]).filter(e=>e&&(!e.date||e.date>=lim)).slice(0,300).forEach(e=>{try{reportNamesOf(e,null).forEach(x=>add(x.n))}catch(_){}})}catch(_){}
  return out}
function renderWphCard(){const box=document.getElementById('wphList');if(!box)return;const L=wphCandidates();
  box.innerHTML=L.map(n=>wphCtl(wphKeyOf(n),n)).join('')||'<p class="hint">പേരുകൾ ഇല്ല – താഴെ പേര് ചേർക്കുക (No names yet – add one below)</p>';wphBind(box);
  const c=document.getElementById('wphCount');if(c)c.textContent=L.filter(n=>wphMem[wphKeyOf(n)]).length+' / '+L.length}
function initWphUi(){if(initWphUi.ok)return;initWphUi.ok=1;const a=document.getElementById('wphAdd'),i=document.getElementById('wphName');if(!a||!i)return;
  const go=cam=>{const n=i.value.replace(/\s+/g,' ').trim().slice(0,80);if(!n)return toast('⚠️ തൊഴിലാളിയുടെ പേര് നൽകുക (Type a name)');i.value='';wphPick(wphIsSelf(n)?'self':wphKeyOf(n),n,cam)};
  a.onclick=()=>go(true);const g=document.getElementById('wphAddGal');if(g)g.onclick=()=>go(false);i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go(true)}})}
try{initWphUi()}catch(_){}
void wphReady();
Object.assign(window.__app,{wphReady,wphGet,wphImg,wphPut,wphMem:()=>wphMem,wphCrop,wphSetFile,wphRemove,wphCandidates,renderWphCard,renderWphSelf,wphIsSelf,wphKeyOf,entryHTML,dailyEntryHTML});/* v119 */

/* ===== v120 (owner msg t448u): ജീവനക്കാരുടെ വിവരങ്ങൾ (Staff Details Register) – all staff (സ്ഥിരം / താൽക്കാലികം / തുമ്പൂർമൂഴി /
   കുടുംബശ്രീ / ആന്റി മൊസ്ക്വിറ്റോ) with IDs, dates, Aadhaar, PAN, insurance numbers, PF, PRAN, mobile, address. Kept ONLY on this phone
   (IndexedDB 'bhadram-ee-bhoomi'/kv key bhStaff.list, small localStorage mirror when room) – never sent to the cloud. Included in Backup & Restore.
   v120 also (owner msg t451u): a dedicated MEDISEP / health-insurance number, and custom fields Rahul adds himself (rename, reorder, hide – never loses data).
   Print / PDF / A4 images: A4 landscape pages packed here so no row is ever cut, table header repeated on every page. ===== */
const STF_KEY='bhStaff.list',STF_MAX=500,STF_INS_MAX=12;
const STF_CATS=[['perm','സ്ഥിരം','Permanent'],['temp','താൽക്കാലികം','Temporary'],['thum','തുമ്പൂർമൂഴി','Thumboormuzhi'],['kdm','കുടുംബശ്രീ','Kudumbashree'],['amq','ആന്റി മൊസ്ക്വിറ്റോ','Anti-Mosquito']];
const STF_TITLE='ജീവനക്കാരുടെ വിവരങ്ങൾ';
var stfItems=[],stfT=0,stfLoaded=false,stfReadyP=null,stfSaveP=Promise.resolve(true),stfEditId='',stfPrevPages=null,stfBusy=false,stfOpt=null,stfStoreFail=false,stfFields=[],stfPrHide=[],stfFEdit='',stfPrCircle='';
const stfClean=(s,m=120)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,m);
const stfMl=(s,m=400)=>String(s==null?'':s).replace(/\r/g,'').split('\n').map(x=>x.replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n').slice(0,m);
const stfIso=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s:'';
const stfDmy=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''};
const stfCatOf=id=>STF_CATS.find(c=>c[0]===id)||STF_CATS[0];
function stfNorm(o){if(!o||typeof o!=='object')return null;const name=stfClean(o.name,80);if(!name)return null;
  return {id:String(o.id||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))).slice(0,40),name,post:stfClean(o.post,80),cat:STF_CATS.some(c=>c[0]===o.cat)?o.cat:'perm',
    emp:stfClean(o.emp,40),dob:stfIso(o.dob),doj:stfIso(o.doj),dor:stfIso(o.dor),aad:stfClean(o.aad,20),pan:stfClean(o.pan,12).toUpperCase(),
    ins:(Array.isArray(o.ins)?o.ins:[]).map(x=>({no:stfClean(x&&x.no,40),sc:stfClean(x&&x.sc,60)})).filter(x=>x.no||x.sc).slice(0,STF_INS_MAX),
    med:stfClean(o.med,40),cf:stfCfNorm(o.cf),pf:stfClean(o.pf,40),pran:stfClean(o.pran,20),mob:stfClean(o.mob,20),addr:stfMl(o.addr,300),note:stfMl(o.note,200),c:+o.c||Date.now(),u:+o.u||+o.c||Date.now()}}
function stfCfNorm(o){const r={};if(o&&typeof o==='object')for(const [k,v] of Object.entries(o)){const t=stfMl(v,200);if(k&&t)r[String(k).slice(0,40)]=t}return r}
function stfFieldsNorm(a){const out=[],seen=new Set();for(const f of (Array.isArray(a)?a:[])){if(!f||!f.id||seen.has(String(f.id)))continue;const label=stfClean(f.label,60);if(!label)continue;seen.add(String(f.id));out.push({id:String(f.id).slice(0,40),label,hidden:!!f.hidden,c:+f.c||Date.now()})}return out.slice(0,40)}
function stfLsRead(){try{const v=localStorage.getItem(STF_KEY);return v?JSON.parse(v):null}catch(_){return null}}
function stfIdbGet(){return segDbOpen().then(db=>new Promise(res=>{try{const tx=db.transaction(DRAFT_STORE,'readonly');const rq=tx.objectStore(DRAFT_STORE).get(STF_KEY);tx.oncomplete=()=>res(rq.result);tx.onerror=tx.onabort=()=>res(null)}catch(_){res(null)}})).catch(()=>null)}
function stfIdbPut(s){return segDbOpen().then(db=>new Promise(res=>{try{const tx=db.transaction(DRAFT_STORE,'readwrite');tx.objectStore(DRAFT_STORE).put(s,STF_KEY);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(_){res(false)}})).catch(()=>false)}
function stfReady(){if(stfReadyP)return stfReadyP;stfReadyP=stfIdbGet().then(v=>{let a=null;try{a=typeof v==='string'?JSON.parse(v):v}catch(_){}const b=stfLsRead();
  const pick=[a,b].filter(x=>x&&Array.isArray(x.items)).sort((x,y)=>(+y.t||0)-(+x.t||0))[0];
  if(pick){const m=new Map(stfItems.map(x=>[x.id,x]));for(const x of pick.items.map(stfNorm).filter(Boolean))if(!m.has(x.id))m.set(x.id,x);stfItems=[...m.values()];stfT=+pick.t||0;if(Array.isArray(pick.fields))stfFields=stfFieldsNorm(pick.fields);if(Array.isArray(pick.prHide))stfPrHide=pick.prHide.filter(x=>typeof x==='string').slice(0,80);if(typeof pick.prCircle==='string')stfPrCircle=stfClean(pick.prCircle,80)}
  stfLoaded=true}).catch(()=>{stfLoaded=true});return stfReadyP}
function stfPayload(){return JSON.stringify({v:1,t:stfT||Date.now(),items:stfItems,fields:stfFields,prHide:stfPrHide,prCircle:stfPrCircle})}
/* save: IndexedDB first (survives a full localStorage); small mirror in localStorage when there is room */
function stfSave(){stfT=Date.now();const s=stfPayload();
  stfSaveP=stfSaveP.catch(()=>{}).then(async()=>{const okI=await stfIdbPut(s);let okL=false;try{localStorage.setItem(STF_KEY,s);okL=true}catch(_){try{localStorage.removeItem(STF_KEY)}catch(__){}}
    stfStoreFail=!okI&&!okL;const w=document.getElementById('stfStoreWarn');if(w)w.hidden=!stfStoreFail;if(stfStoreFail)toast('⚠️ ഫോൺ സ്റ്റോറേജിൽ സേവ് ചെയ്യാനായില്ല – ബാക്കപ്പ് എടുക്കുക (Could not save – take a backup)',6000);return okI||okL});return stfSaveP}
function stfAll(){return stfItems.slice()}
function stfGet(id){return stfItems.find(x=>x.id===id)}
async function stfUpsert(o){await stfReady();const old=stfGet(o&&o.id);if(old&&o&&o.cf)o=Object.assign({},o,{cf:Object.assign({},old.cf,o.cf)});/* hidden custom fields keep their values */const n=stfNorm(Object.assign({},old||{},o,{u:Date.now()}));if(!n)return null;const i=stfItems.findIndex(x=>x.id===n.id);
  if(i>=0)stfItems[i]=n;else{if(stfItems.length>=STF_MAX){toast('⚠️ പരമാവധി '+STF_MAX+' പേർ');return null}stfItems.push(n)}const ok=await stfSave();return ok?n:null}
async function stfDel(id){await stfReady();const before=stfItems.length;stfItems=stfItems.filter(x=>x.id!==id);if(stfItems.length===before)return false;return stfSave()}
function stfMove(id,d){const L=stfItems,i=L.findIndex(x=>x.id===id);if(i<0)return;const cat=L[i].cat;let j=i+d;while(j>=0&&j<L.length&&L[j].cat!==cat)j+=d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];void stfSave();stfRender()}
/* backup restore: merge by id (newer edit wins), never drop staff kept on this phone */
async function stfRestoreMerge(v){let inc=null;try{inc=JSON.parse(v)}catch(_){return}const arr=Array.isArray(inc)?inc:(inc&&Array.isArray(inc.items)?inc.items:null);if(!arr)return;
  await stfReady();const m=new Map(stfItems.map(x=>[x.id,x]));for(const x of arr.map(stfNorm).filter(Boolean)){const c=m.get(x.id);if(!c||(x.u||0)>(c.u||0))m.set(x.id,x)}
  stfItems=[...m.values()];if(inc&&Array.isArray(inc.fields)){const fm=new Map(stfFields.map(f=>[f.id,f]));for(const f of stfFieldsNorm(inc.fields))if(!fm.has(f.id))fm.set(f.id,f);stfFields=[...fm.values()]}
  try{stfRenderFields()}catch(_){}await stfSave();try{if(document.getElementById('v-stf')?.classList.contains('active'))stfRender()}catch(_){}}
/* validation hints (warnings only – never blocks saving) */
const stfDig=s=>String(s||'').replace(/\D/g,'');
function stfWarns(o){const w={};const a=stfDig(o.aad);if(o.aad&&a.length!==12)w.aad='ആധാർ നമ്പറിൽ 12 അക്കം വേണം (Aadhaar should have 12 digits) – ഇപ്പോൾ '+a.length;
  if(o.pan&&!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(String(o.pan).toUpperCase().replace(/\s/g,'')))w.pan='പാൻ നമ്പർ ഉദാ: ABCDE1234F എന്ന രൂപത്തിലാണ് (PAN format: 5 letters, 4 digits, 1 letter)';
  let m=stfDig(o.mob);if(m.length===12&&m.startsWith('91'))m=m.slice(2);if(o.mob&&m.length!==10)w.mob='മൊബൈൽ നമ്പറിൽ 10 അക്കം വേണം (Mobile should have 10 digits)';
  if(o.dob&&o.doj&&o.doj<o.dob)w.doj='ജോലിയിൽ ചേർന്ന തീയതി ജനന തീയതിക്ക് മുമ്പാണ് (DOJ is before DOB)';
  if(o.doj&&o.dor&&o.dor<o.doj)w.dor='വിരമിക്കൽ തീയതി ജോലിയിൽ ചേർന്ന തീയതിക്ക് മുമ്പാണ് (Retirement is before DOJ)';return w}
function stfAadFmt(s,mask){const d=stfDig(s);if(d.length!==12)return mask&&d.length>4?'XXXX '+d.slice(-4):String(s||'');return mask?'XXXX XXXX '+d.slice(8):d.slice(0,4)+' '+d.slice(4,8)+' '+d.slice(8)}
function stfPhKey(name){try{if(wphIsSelf(name,null))return 'self'}catch(_){}return wphKeyOf(name)}
function stfPhoto(it){try{return wphGet(it.name,null)}catch(_){return null}}

/* ---------- editor (mobile) ---------- */
function stfInsRowHTML(x){return '<div class="stf-insr"><input type="text" data-insno maxlength="40" inputmode="text" placeholder="ഇൻഷുറൻസ് നമ്പർ (Policy no.)" value="'+esc(x.no||'')+'" aria-label="ഇൻഷുറൻസ് നമ്പർ"><input type="text" data-inssc lang="ml" maxlength="60" placeholder="പദ്ധതി / കമ്പനി (Scheme – optional)" value="'+esc(x.sc||'')+'" aria-label="ഇൻഷുറൻസ് പദ്ധതി / കമ്പനി"><button type="button" class="stf-x" data-insdel aria-label="ഈ ഇൻഷുറൻസ് നീക്കുക (Remove)">✕</button></div>'}
function stfFormRead(){const v=id=>($('#'+id)||{}).value||'';return {id:stfEditId||undefined,name:v('stfName'),post:v('stfPost'),cat:v('stfCat'),emp:v('stfEmp'),dob:v('stfDob'),doj:v('stfDoj'),dor:v('stfDor'),aad:v('stfAad'),pan:v('stfPan'),
  ins:$$('#stfIns .stf-insr').map(r=>({no:r.querySelector('[data-insno]').value,sc:r.querySelector('[data-inssc]').value})),med:v('stfMed'),cf:Object.fromEntries($$('#stfCf [data-cf]').map(e=>[e.dataset.cf,e.value])),pf:v('stfPf'),pran:v('stfPran'),mob:v('stfMob'),addr:v('stfAddr'),note:v('stfNote')}}
function stfFormWarn(){const w=stfWarns(stfFormRead());for(const k of ['aad','pan','mob','doj','dor']){const e=$('#stfW_'+k);if(e){e.textContent=w[k]?'⚠️ '+w[k]:'';e.hidden=!w[k]}}}
/* Carry a passport photo to a corrected name without deleting the original or replacing another person's photo. */
var stfCarryPh=null,stfSavingForm=false;
function stfCarryKey(name){try{if(wphIsSelf(name,null))return 'self'}catch(_){}return wphKeyOf(String(name||'').split(' — ')[0].trim())}
function stfCarryRecord(name){const o=stfPhoto({name});return o?{d:o.d,self:stfCarryKey(name)==='self',from:name}:null}
function stfCanCarry(name,id){if(!name||!stfCarryPh||stfPhoto({name}))return false;const k=stfCarryKey(name);
  if(k===stfCarryKey(stfCarryPh.from))return false;
  if(k==='self'&&!stfCarryPh.self)return false;
  if(wphMem[k])return false;
  if(stfItems.some(x=>x.id!==id&&stfCarryKey(x.name)===k))return false;
  return true}
function stfFormPhoto(){const box=$('#stfPhBox');if(!box)return;const name=stfClean(($('#stfName')||{}).value,80);const carry=stfCanCarry(name,stfEditId);const o=name?(stfPhoto({name})||(carry?stfCarryPh:null)):null;
  box.innerHTML='<div class="stf-phv">'+(o?'<img src="'+o.d+'" alt="" width="70" height="90">':'<span>ഫോട്ടോ ഇല്ല<br><small class="en">No photo</small></span>')+'</div><div class="stf-phb">'
    +'<button type="button" class="btn out sm" data-stfph="cam"'+(name?'':' disabled')+'>📷 ക്യാമറ</button><button type="button" class="btn out sm" data-stfph="gal"'+(name?'':' disabled')+'>🖼️ ഗാലറി</button>'
    +(o?'<button type="button" class="btn out sm" data-stfph="del">🗑️ നീക്കുക</button>':'')+'<p class="hint">ഓപ്ഷണൽ. പാസ്പോർട്ട് വലിപ്പത്തിൽ മുറിച്ചെടുക്കും; പേരിലൂടെ റിപ്പോർട്ടുകളിലെ ഫോട്ടോയുമായി ബന്ധിപ്പിക്കും. <span class="en">(Optional – passport size, shared with the worker photos by name)</span></p></div>'}
function stfOpenForm(id){stfEditId=id||'';const it=id?stfGet(id):null;stfCarryPh=it?stfCarryRecord(it.name):null;const o=it||{cat:($('#stfFormCatDef')||{}).value||'perm',ins:[]};
  const set=(k,v)=>{const e=$('#'+k);if(e)e.value=v||''};set('stfName',o.name);set('stfPost',o.post);set('stfCat',o.cat||'perm');set('stfEmp',o.emp);set('stfDob',o.dob);set('stfDoj',o.doj);set('stfDor',o.dor);
  set('stfAad',o.aad);set('stfMed',o.med);const cfb=$('#stfCf');if(cfb)cfb.innerHTML=stfFields.filter(f=>!f.hidden).map(f=>'<label class="f" for="stfCf_'+esc(f.id)+'">'+esc(f.label)+' <span class="en">(നിങ്ങൾ ചേർത്ത വിവരം)</span></label><textarea rows="1" lang="ml" maxlength="200" id="stfCf_'+esc(f.id)+'" data-cf="'+esc(f.id)+'">'+esc((o.cf||{})[f.id]||'')+'</textarea>').join('');set('stfPan',o.pan);set('stfPf',o.pf);set('stfPran',o.pran);set('stfMob',o.mob);set('stfAddr',o.addr);set('stfNote',o.note);
  $('#stfIns').innerHTML=(o.ins&&o.ins.length?o.ins:[{no:'',sc:''}]).map(stfInsRowHTML).join('');
  $('#stfFormTitle').textContent=it?'✏️ വിവരങ്ങൾ തിരുത്തുക (Edit staff)':'➕ പുതിയ ജീവനക്കാരെ ചേർക്കുക (Add staff)';
  $('#stfForm').hidden=false;$('#stfListWrap').hidden=true;stfFormWarn();stfFormPhoto();window.scrollTo(0,0);setTimeout(()=>{try{$('#stfName').focus()}catch(_){}},50)}
function stfCloseForm(){stfEditId='';stfCarryPh=null;$('#stfForm').hidden=true;$('#stfListWrap').hidden=false;stfRender()}
async function stfFormSave(){if(stfSavingForm)return null;const o=stfFormRead();if(!stfClean(o.name)){toast('⚠️ പേര് എഴുതുക (Enter the name)');try{$('#stfName').focus()}catch(_){}return null}
  stfSavingForm=true;
  try{await wphReady();const name=stfClean(o.name,80),carry=stfCanCarry(name,stfEditId)?stfCarryPh:null;
    const r=await stfUpsert(o);if(!r)return null;let photoFail=false;
    if(carry&&!stfPhoto(r)){const k=stfCarryKey(r.name);if(!wphMem[k]){const copied={n:r.name,d:carry.d,t:Date.now()};const ok=await wphPut(k,copied);
      if(!ok){photoFail=true;if(wphMem[k]===copied)delete wphMem[k]}try{wphRefresh()}catch(_){}}}
    const w=Object.keys(stfWarns(r)).length;
    if(photoFail)toast('⚠️ വിവരങ്ങൾ സേവ് ചെയ്തു, ഫോട്ടോ പുതിയ പേരിലേക്ക് ചേർക്കാനായില്ല. പഴയ ഫോട്ടോ നിലനിൽക്കുന്നു. (Saved; photo could not be copied)',6000);
    else toast('✅ സേവ് ചെയ്തു (Saved) – '+r.name+(w?' · ⚠️ ചില നമ്പറുകൾ പരിശോധിക്കുക':''),3200);
    stfCloseForm();return r}finally{stfSavingForm=false}}
function stfMatch(it,q){if(!q)return true;q=q.toLowerCase();return [it.med,...Object.values(it.cf||{}),it.name,it.post,it.emp,it.mob,it.aad,it.pan,it.pf,it.pran,it.addr,stfCatOf(it.cat)[1],stfCatOf(it.cat)[2],...it.ins.map(x=>x.no+' '+x.sc)].some(s=>String(s||'').toLowerCase().includes(q))}
function stfCardHTML(it,i,n){const o=stfPhoto(it);const w=Object.keys(stfWarns(it)).length;
  const kv=(l,v)=>v?'<span><small>'+l+'</small> '+esc(v)+'</span>':'';
  return '<div class="stf-card" data-stf="'+esc(it.id)+'"><div class="stf-cph">'+(o?'<img src="'+o.d+'" alt="" width="42" height="54">':'<span>'+esc(it.name.slice(0,1))+'</span>')+'</div>'
    +'<div class="stf-cb"><b class="stf-cn">'+esc(it.name)+'</b>'+(it.post?'<div class="stf-cp">'+esc(it.post)+'</div>':'')
    +'<div class="stf-ck">'+kv('ID',it.emp)+kv('📱',it.mob)+kv('ആധാർ',it.aad?stfAadFmt(it.aad,false):'')+kv('മെഡിസെപ്',it.med)+kv('ഇൻഷുറൻസ്',it.ins.length?it.ins.length+'':'')+stfFields.filter(f=>!f.hidden&&it.cf[f.id]).map(f=>kv(esc(f.label),it.cf[f.id])).join('')+'</div>'+(w?'<div class="stf-cw">⚠️ ചില നമ്പറുകൾ പരിശോധിക്കുക (check numbers)</div>':'')+'</div>'
    +'<div class="stf-ct"><button type="button" data-stfup aria-label="മുകളിലേക്ക്"'+(i?'':' disabled')+'>▲</button><button type="button" data-stfdn aria-label="താഴേക്ക്"'+(i<n-1?'':' disabled')+'>▼</button><button type="button" data-stfed aria-label="തിരുത്തുക (Edit)">✏️</button><button type="button" class="del" data-stfdel aria-label="നീക്കം ചെയ്യുക (Delete)">🗑</button></div></div>'}
function stfRender(){const L=$('#stfList');if(!L)return;const q=stfClean(($('#stfQ')||{}).value,60);
  const k=$('#stfKpis');if(k)k.innerHTML=STF_CATS.map(c=>'<div class="stf-kpi"><b>'+stfItems.filter(x=>x.cat===c[0]).length+'</b><span>'+c[1]+'</span></div>').join('')+'<div class="stf-kpi tot"><b>'+stfItems.length+'</b><span>ആകെ</span></div>';
  if(!stfItems.length){L.innerHTML='<div class="stf-empty">ഇതുവരെ ആരെയും ചേർത്തിട്ടില്ല. <b>➕ പുതിയ ജീവനക്കാരെ ചേർക്കുക</b> അമർത്തുക.<br><span class="en">No staff yet – tap Add staff.</span></div>';return}
  let html='',hits=0;for(const c of STF_CATS){const all=stfItems.filter(x=>x.cat===c[0]);const g=all.filter(x=>stfMatch(x,q));if(!g.length)continue;hits+=g.length;
    html+='<div class="stf-grp" data-cat="'+c[0]+'"><div class="stf-gh"><b>'+c[1]+'</b> <span class="en">('+c[2]+')</span><span class="stf-gc">'+all.length+' പേർ</span></div>'+g.map(x=>stfCardHTML(x,all.indexOf(x),all.length)).join('')+'</div>'}
  L.innerHTML=hits?html:'<div class="stf-empty">"'+esc(q)+'" – ആരെയും കണ്ടില്ല (No match)</div>'}
async function stfOpen(){await stfReady();try{await wphReady()}catch(_){}stfCloseFormSilent();stfRender();stfRenderFields();show('v-stf');const w=$('#stfStoreWarn');if(w)w.hidden=!stfStoreFail}
function stfCloseFormSilent(){stfEditId='';stfCarryPh=null;const f=$('#stfForm');if(f)f.hidden=true;const l=$('#stfListWrap');if(l)l.hidden=false}
function stfPickPhoto(cam){const name=stfClean(($('#stfName')||{}).value,80);if(!name){toast('⚠️ ആദ്യം പേര് എഴുതുക (Enter the name first)');return}
  const i=document.createElement('input');i.type='file';i.accept='image/*';if(cam)i.setAttribute('capture','user');i.style.display='none';i.id='stfPhIn';
  i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(f){const saved=await wphSetFile(stfPhKey(name),name,f);if(saved)stfCarryPh=stfCarryRecord(name);stfFormPhoto()}};document.body.appendChild(i);i.click();
  setTimeout(()=>{try{if(i.isConnected&&!(i.files&&i.files.length))i.remove()}catch(_){}},120000)}

/* ---------- Rahul's own fields (t451u): add, rename, reorder, hide (never deletes data) ---------- */
function stfFieldUsed(id){return stfItems.filter(x=>x.cf&&x.cf[id]).length}
async function stfFieldAdd(label){await stfReady();label=stfClean(label,60);if(!label){toast('⚠️ വിവരത്തിന്റെ പേര് എഴുതുക (Enter a field name)');return null}
  const ex=stfFields.find(f=>f.label.toLowerCase()===label.toLowerCase());if(ex){if(ex.hidden){ex.hidden=false;await stfSave();stfRenderFields();toast('↩️ "'+label+'" തിരികെ കൊണ്ടുവന്നു (Restored)');return ex}toast('⚠️ "'+label+'" ഇതിനകം ഉണ്ട് (Already exists)');return null}
  if(stfFields.length>=40){toast('⚠️ പരമാവധി 40');return null}const f={id:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),label,hidden:false,c:Date.now()};stfFields.push(f);await stfSave();stfRenderFields();toast('✅ പുതിയ വിവരം ചേർത്തു: '+label);return f}
async function stfFieldRename(id,label){const f=stfFields.find(x=>x.id===id);label=stfClean(label,60);if(!f||!label)return false;f.label=label;await stfSave();stfRenderFields();return true}
function stfFieldMove(id,d){const L=stfFields.filter(f=>!f.hidden),i=L.findIndex(f=>f.id===id),j=i+d;if(i<0||j<0||j>=L.length)return;const a=stfFields.indexOf(L[i]),b=stfFields.indexOf(L[j]);[stfFields[a],stfFields[b]]=[stfFields[b],stfFields[a]];void stfSave();stfRenderFields()}
async function stfFieldHide(id,noAsk){const f=stfFields.find(x=>x.id===id);if(!f)return false;const n=stfFieldUsed(id);
  if(!noAsk&&!await ask('"'+f.label+'" – ഈ വിവരം / കോളം ഒഴിവാക്കണോ?\nഇത് ഫോമിൽ നിന്നും പ്രിന്റിൽ നിന്നും മറയ്ക്കും മാത്രം. '+n+' പേരുടെ ഈ വിവരം നഷ്ടപ്പെടില്ല – "↩️ തിരികെ" അമർത്തിയാൽ വീണ്ടും കാണാം.\n(This only hides the field; data is kept and can be restored.)',{yes:'മറയ്ക്കുക'}))return false;
  f.hidden=true;await stfSave();stfRenderFields();toast('🙈 മറച്ചു (Hidden) – '+f.label+' · വിവരങ്ങൾ സുരക്ഷിതം');return true}
async function stfFieldUnhide(id){const f=stfFields.find(x=>x.id===id);if(!f)return false;f.hidden=false;await stfSave();stfRenderFields();return true}
/* permanent removal only for a hidden field that no staff has any value for */
async function stfFieldPurge(id){const f=stfFields.find(x=>x.id===id);if(!f||!f.hidden||stfFieldUsed(id))return false;if(!await ask('"'+f.label+'" – സ്ഥിരമായി നീക്കം ചെയ്യണോ? (ആരുടെയും വിവരം ഇതിൽ ഇല്ല)',{yes:'നീക്കം ചെയ്യുക',danger:true}))return false;
  stfFields=stfFields.filter(x=>x.id!==id);stfPrHide=stfPrHide.filter(x=>x!=='cf:'+id);await stfSave();stfRenderFields();return true}
function stfRenderFields(){const L=$('#stfFieldList');if(!L)return;const vis=stfFields.filter(f=>!f.hidden),hid=stfFields.filter(f=>f.hidden);
  L.innerHTML=(vis.length?vis.map((f,i)=>'<div class="stf-fr" data-fid="'+esc(f.id)+'">'+(stfFEdit===f.id?'<input type="text" lang="ml" maxlength="60" data-fren value="'+esc(f.label)+'" aria-label="പുതിയ പേര്"><button type="button" class="btn sm" data-frensave>💾</button><button type="button" class="btn out sm" data-frencancel>✕</button>'
      :'<b>'+esc(f.label)+'</b><small>'+stfFieldUsed(f.id)+' പേർക്ക് വിവരം</small><span class="stf-ft"><button type="button" data-fup aria-label="മുകളിലേക്ക്"'+(i?'':' disabled')+'>▲</button><button type="button" data-fdn aria-label="താഴേക്ക്"'+(i<vis.length-1?'':' disabled')+'>▼</button><button type="button" data-fed aria-label="പേര് മാറ്റുക (Rename)">✏️</button><button type="button" data-fhide aria-label="ഒഴിവാക്കുക / മറയ്ക്കുക (Hide)">🙈</button></span>')+'</div>').join('')
    :'<p class="hint">നിങ്ങൾ ചേർത്ത വിവരങ്ങൾ ഇവിടെ കാണാം. <span class="en">(Your own fields appear here.)</span></p>')
    +(hid.length?'<div class="stf-fhh">🙈 മറച്ചവ <span class="en">(Hidden – data kept)</span></div>'+hid.map(f=>{const n=stfFieldUsed(f.id);return '<div class="stf-fr hid" data-fid="'+esc(f.id)+'"><b>'+esc(f.label)+'</b><small>'+n+' പേർക്ക് വിവരം</small><span class="stf-ft"><button type="button" class="btn out sm" data-funhide>↩️ തിരികെ</button>'+(n?'':'<button type="button" class="btn out sm" data-fpurge>🗑 നീക്കുക</button>')+'</span></div>'}).join(''):'')}

/* ---------- A4 landscape register (print / PDF / images) ---------- */
const STF_PW=1123,STF_PH=794,STF_BODY=706;
function stfOptDefault(){const has=STF_CATS.filter(c=>stfItems.some(x=>x.cat===c[0])).map(c=>c[0]);return {cats:has.length?has:STF_CATS.map(c=>c[0]),photo:stfItems.some(x=>stfPhoto(x)),sig:true,circle:stfPrCircle||lvaCircleText(JDC.circle||''),hide:[]}}/* v121: circle typed for the staff register is remembered *//* t452u: every field selected by default; numbers always printed in full */
function stfOptRead(){const o=stfOpt||stfOptDefault();const m=$('#stfModal');if(!m)return o;
  const cats=$$('#stfOptCats input[data-cat]').filter(x=>x.checked).map(x=>x.dataset.cat);return {cats,photo:!!($('#stfOptPh')||{}).checked,sig:!!($('#stfOptSig')||{}).checked,circle:stfClean(($('#stfOptCircle')||{}).value,80)||stfPrCircle||lvaCircleText(JDC.circle||'')||o.circle,hide:$$('#stfOptCols input[data-col]').length?$$('#stfOptCols input[data-col]').filter(x=>!x.checked).map(x=>x.dataset.col):(o.hide||[])}}
const STF_COLS=[['emp','Employer ID','',72],['dob','ജനന തീയതി','DOB',64],['doj','ചേർന്ന തീയതി','DOJ',64],['dor','വിരമിക്കൽ തീയതി','Retirement',64],['aad','ആധാർ നമ്പർ','Aadhaar',102],['pan','പാൻ നമ്പർ','PAN',88],['med','മെഡിസെപ് / ഹെൽത്ത്','MEDISEP / Health ins.',88],['ins','ഇൻഷുറൻസ് നമ്പർ','Other insurance',112],['pf','PF നമ്പർ','',84],['pran','PRAN നമ്പർ','',92],['mob','മൊബൈൽ','Mobile',82],['addr','വിലാസം','Address',124]];
const STF_AV=1067;
const STF_LB={emp:'Employer ID',dob:'ജനനം · DOB',doj:'ചേർന്നത് · DOJ',dor:'Retirement',aad:'ആധാർ · Aadhaar',pan:'പാൻ · PAN',med:'MEDISEP',ins:'ഇൻഷുറൻസ് · Insurance',pf:'PF',pran:'PRAN',mob:'Mobile',addr:'വിലാസം · Address'};/* v122 (owner msg t455u): small label above every value in the two-line print */
/* print columns: fixed No. + Name; built-in columns can be left out of print; Rahul's own fields become extra columns. Widths always add up to the page width
   (long text wraps inside its cell – nothing is ever cut). */
function stfColumns(opt,ph){const hide=new Set(opt.hide||[]);const na='<span class="stf-na">–</span>',d=x=>x?esc(x):na,dd=iso=>{const t=stfDmy(iso);return t?esc(t).replace(/\//g,'/<wbr>'):na};
  const C=[{id:'no',w:30,fx:1,th:'ക്രമ<br>നം.',td:(it,no)=>'<td class="no">'+no+'</td>'}];
  if(ph)C.push({id:'ph',w:44,fx:1,th:'ഫോട്ടോ',td:it=>{const o=stfPhoto(it);return '<td class="ph">'+(o?'<img src="'+o.d+'" alt="" width="34" height="44">':'')+'</td>'}});
  C.push({id:'nm',w:130,th:'പേര് / തസ്തിക<small>Name / Post</small>',td:it=>'<td class="nm"><b>'+esc(it.name)+'</b>'+(it.post?'<div class="pst">'+esc(it.post)+'</div>':'')+(it.note?'<div class="unote">കുറിപ്പ്: '+esc(it.note).replace(/\n/g,'<br>')+'</div>':'')+'</td>'});
  const TD={emp:it=>'<td>'+d(it.emp)+'</td>',dob:it=>'<td class="dt">'+dd(it.dob)+'</td>',doj:it=>'<td class="dt">'+dd(it.doj)+'</td>',dor:it=>'<td class="dt">'+dd(it.dor)+'</td>',
    aad:it=>'<td class="num">'+d(it.aad?stfAadFmt(it.aad,false):'')+'</td>',pan:it=>'<td class="num">'+d(it.pan)+'</td>',med:it=>'<td class="num">'+d(it.med)+'</td>',
    ins:it=>'<td class="ins">'+(it.ins.length?it.ins.map(x=>'<div>'+esc(x.no||'—')+(x.sc?' <small>('+esc(x.sc)+')</small>':'')+'</div>').join(''):na)+'</td>',
    pf:it=>'<td class="num">'+d(it.pf)+'</td>',pran:it=>'<td class="num">'+d(it.pran)+'</td>',mob:it=>'<td class="num">'+d(it.mob)+'</td>',
    addr:it=>'<td class="ad">'+(it.addr?esc(it.addr).replace(/\n/g,'<br>'):na)+'</td>'};
  for(const [id,ml,en,w] of STF_COLS)if(!hide.has(id))C.push({id,w,lb:STF_LB[id]||ml,th:ml+(en?'<small>'+en+'</small>':''),td:TD[id]});
  for(const f of stfFields)if(!f.hidden&&!hide.has('cf:'+f.id))C.push({id:'cf:'+f.id,w:96,lb:f.label,th:esc(f.label),td:it=>'<td class="cf">'+(it.cf[f.id]?esc(it.cf[f.id]).replace(/\n/g,'<br>'):na)+'</td>'});
  const fx=C.filter(c=>c.fx).reduce((a,c)=>a+c.w,0),fl=C.filter(c=>!c.fx).reduce((a,c)=>a+c.w,0)||1;const k=(STF_AV-fx)/fl;let used=0;
  C.forEach(c=>{c.px=c.fx?c.w:Math.floor(c.w*k);used+=c.px});C[C.length-1].px+=STF_AV-used;C.dense=k<0.75;
  C.stacked=C.filter(c=>!['no','ph','nm'].includes(c.id)).length>=8;return C}
function stfGroups(C){if(C.groups)return C.groups;const D=C.filter(c=>!['no','ph','nm'].includes(c.id));const n=Math.ceil(D.length/7);const G=[];let at=0;
 for(let i=0;i<n;i++){const size=Math.floor(D.length/n)+(i<D.length%n?1:0);G.push(D.slice(at,at+size));at+=size}C.groups=G;return G}
function stfGroupStyle(G){const W={emp:108,dob:88,doj:88,dor:92,aad:126,pan:108,med:132,ins:145,pf:225,pran:116,mob:112,addr:155};
 return 'grid-template-columns:16px '+G.map(c=>'minmax(0,'+(W[c.id]||112)+'fr)').join(' ')}
function stfColsHTML(C){if(C.stacked){const ph=C.some(c=>c.id==='ph');return '<colgroup><col style="width:54px">'+(ph?'<col style="width:58px">':'')+'<col style="width:150px"><col style="width:'+(STF_AV-204-(ph?58:0))+'px"></colgroup>'}return '<colgroup>'+C.map(c=>'<col style="width:'+c.px+'px">').join('')+'</colgroup>'}
function stfTheadHTML(C){if(C.stacked)return '<thead><tr>'+C.filter(c=>['no','ph','nm'].includes(c.id)).map(c=>'<th'+(c.id==='no'?' class="no"':'')+' data-col="'+esc(c.id)+'">'+c.th+'</th>').join('')+'<th class="stf-details" data-col="details"><div class="stf-dw">'+stfGroups(C).map((G,gi)=>'<div class="stf-gl r'+(gi%2+1)+'" data-row="'+(gi+1)+'" style="'+stfGroupStyle(G)+'"><div class="stf-rm">'+(gi+1)+'</div>'+G.map(c=>'<div class="stf-hc" data-col="'+esc(c.id)+'">'+c.th+'</div>').join('')+'</div>').join('')+'</div></th></tr></thead>';return '<thead><tr>'+C.map(c=>'<th'+(c.id==='no'?' class="no"':'')+' data-col="'+esc(c.id)+'">'+c.th+'</th>').join('')+'</tr></thead>'}
function stfRowHTML(it,no,C){if(C.stacked){const fixed=C.filter(c=>['no','ph','nm'].includes(c.id));
 const fields=stfGroups(C).map((G,gi)=>'<div class="stf-gl r'+(gi%2+1)+'" data-row="'+(gi+1)+'" style="'+stfGroupStyle(G)+'"><div class="stf-rm">'+(gi+1)+'</div>'+G.map(c=>{const t=document.createElement('template');t.innerHTML='<table><tbody><tr>'+c.td(it,no)+'</tr></tbody></table>';const cell=t.content.querySelector('td');
 return '<div class="stf-det '+(cell?esc(cell.className):'')+'" data-col="'+esc(c.id)+'"><div class="stf-dl">'+esc(c.lb||'')+'</div><div class="stf-dv">'+(cell?cell.innerHTML:'')+'</div></div>'}).join('')+'</div>').join('');
 return '<tr data-stfrow="'+esc(it.id)+'">'+fixed.map(c=>c.td(it,no)).join('')+'<td class="stf-details"><div class="stf-dw">'+fields+'</div></td></tr>'}
 return '<tr data-stfrow="'+esc(it.id)+'">'+C.map(c=>c.td(it,no)).join('')+'</tr>'}
function stfTblOpen(C){return '<table class="stf-tbl'+(C.dense?' dense':'')+(C.stacked?' stacked':'')+'">'+stfColsHTML(C)+stfTheadHTML(C)}
function stfSecHTML(c,i,count,cont){return '<div class="stf-sec" data-sec="'+c[0]+'"><span class="stf-sno">'+i+'</span><b>'+(c[0]==='perm'?'സ്ഥിര':c[0]==='temp'?'താൽക്കാലിക':c[1])+' ജീവനക്കാർ</b> <span class="en">('+c[2]+' staff)</span>'+(cont?' <i>(തുടർച്ച)</i>':'')+'<span class="stf-scnt">'+count+' പേർ</span></div>'}
function stfHeadHTML(opt,secs){const tot=secs.reduce((s,x)=>s+x.items.length,0);
  return '<div class="stf-lh"><div class="stf-corp">തിരുവനന്തപുരം നഗരസഭ</div><div class="stf-dept">പൊതുജനാരോഗ്യ വിഭാഗം · '+esc(opt.circle)+'</div><div class="stf-ttl">'+STF_TITLE+' <span>(Staff Details Register)</span></div></div>'
    +'<table class="stf-meta"><tr><th>സർക്കിൾ</th><td>'+esc(opt.circle)+'</td><th>തയ്യാറാക്കിയ തീയതി</th><td>'+esc(stfDmy(today()))+'</td><th>ആകെ ജീവനക്കാർ</th><td><b>'+tot+'</b></td></tr>'
    +'<tr><th>വിഭാഗങ്ങൾ</th><td colspan="5">'+secs.map((x,i)=>(i+1)+'. '+x.c[1]+' – <b>'+x.items.length+'</b>').join(' &nbsp;·&nbsp; ')+'</td></tr></table>'
    +'<div class="stf-conf">ഔദ്യോഗിക ആവശ്യത്തിന് മാത്രം · For official use only</div>'}
function stfSigHTML(opt){const p=(()=>{try{return lvaProfile()}catch(_){return {}}})();const nm=ofName()||p.name||'';
  return '<div class="stf-sigs"><div><div class="ln"></div><b>സാക്ഷ്യപ്പെടുത്തിയത്</b><span>പബ്ലിക് ഹെൽത്ത് ഇൻസ്പെക്ടർ / സീനിയർ PHI</span><span>'+esc(opt.circle)+'</span></div>'
    +'<div><div class="ln"></div><b>തയ്യാറാക്കിയത്: '+esc(nm)+'</b><span>'+esc(p.desig||'')+'</span><span>'+esc(opt.circle)+'</span></div></div>'}
function stfRunHTML(opt){return '<div class="stf-run"><span>തിരുവനന്തപുരം നഗരസഭ · '+STF_TITLE+'</span><span>'+esc(opt.circle)+' · തീയതി: '+esc(stfDmy(today()))+'</span></div>'}
function stfPageHTML(inner,i,n,gen){return '<div class="stf-a4"><div class="stf-body">'+inner+'</div><div class="stf-foot"><div class="stf-fl"><span>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം · തയ്യാറാക്കിയത്: '+esc(gen)+'</span><span>STAFF-'+esc(today().replace(/-/g,''))+' · പേജ് '+i+' / '+n+'</span></div><div class="stf-diary">'+esc(DIARY_FOOT)+'</div></div></div>'}
function stfSections(opt){return STF_CATS.filter(c=>opt.cats.includes(c[0])).map(c=>({c,items:stfItems.filter(x=>x.cat===c[0])}))}
async function stfPaginate(opt){opt=Object.assign(stfOptDefault(),opt||{});try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(_){}
  const secs=stfSections(opt);const ph=!!opt.photo&&secs.some(s=>s.items.some(x=>stfPhoto(x)));const C=stfColumns(opt,ph);
  const host=document.createElement('div');host.className='stf-a4 stf-meas';host.innerHTML='<div class="stf-body"></div>';document.body.appendChild(host);const body=host.firstChild;
  const meas=html=>{const d=document.createElement('div');d.style.display='flow-root';d.innerHTML=html;body.appendChild(d);const h=d.getBoundingClientRect().height;d.remove();return Math.ceil(h)};
  let headH,runH,sigH,secH,thH,nilH;const rowH={};
  try{headH=meas(stfHeadHTML(opt,secs));runH=meas(stfRunHTML(opt));sigH=opt.sig?meas(stfSigHTML(opt)):0;secH=meas(stfSecHTML(STF_CATS[0],1,99,true));nilH=meas('<div class="stf-nil">ഈ വിഭാഗത്തിൽ ആരെയും ചേർത്തിട്ടില്ല</div>');
    const t=document.createElement('div');t.innerHTML=stfTblOpen(C)+'<tbody>'+secs.flatMap(s=>s.items).map((x,i)=>stfRowHTML(x,i+1,C)).join('')+'</tbody></table>';body.appendChild(t);
    thH=Math.ceil(t.querySelector('thead').getBoundingClientRect().height)+2;t.querySelectorAll('tbody tr').forEach(tr=>{rowH[tr.dataset.stfrow]=Math.ceil(tr.getBoundingClientRect().height)+1});t.remove()}finally{host.remove()}
  const GAP=10;const pages=[];let cur=[],avail=STF_BODY-headH-GAP,tbl=null;
  const flush=()=>{pages.push(cur);cur=[];tbl=null;avail=STF_BODY-runH};
  secs.forEach((s,si)=>{const no=si+1;
    if(!s.items.length){if(cur.length&&secH+nilH+GAP>avail)flush();cur.push({html:stfSecHTML(s.c,no,0,false)+'<div class="stf-nil">ഈ വിഭാഗത്തിൽ ആരെയും ചേർത്തിട്ടില്ല</div>'});avail-=secH+nilH+GAP;return}
    s.items.forEach((x,ri)=>{const h=rowH[x.id]||40;
      if(!tbl){const need=secH+thH+h+GAP;if(cur.length&&need>avail)flush();tbl={sec:s.c,no,count:s.items.length,cont:ri>0,rows:[]};cur.push(tbl);avail-=secH+thH+GAP}
      else if(h>avail){flush();tbl={sec:s.c,no,count:s.items.length,cont:true,rows:[]};cur.push(tbl);avail-=secH+thH+GAP}
      tbl.rows.push(stfRowHTML(x,ri+1,C));avail-=h});
    tbl=null});
  if(opt.sig){if(cur.length&&sigH+GAP>avail)flush();cur.push({html:stfSigHTML(opt)});avail-=sigH}
  if(cur.length||!pages.length)pages.push(cur);
  const gen=fmtGen(new Date()),n=pages.length;
  const out=pages.map((pg,i)=>stfPageHTML((i?stfRunHTML(opt):stfHeadHTML(opt,secs))+pg.map(b=>'<div class="stf-blk">'+(b.rows?stfSecHTML(b.sec,b.no,b.count,b.cont)+stfTblOpen(C)+'<tbody>'+b.rows.join('')+'</tbody></table>':b.html)+'</div>').join(''),i+1,n,gen));
  out.__opt=opt;out.__cols=C.map(c=>c.id);return out}
function stfScale(){const p=$('#stfPrev');if(!p)return;const w=Math.max(240,(p.clientWidth||340)-16);const sc=Math.min(1,w/STF_PW);
  p.querySelectorAll('.stf-pgw').forEach(x=>{x.style.width=Math.ceil(STF_PW*sc)+'px';x.style.height=Math.ceil(STF_PH*sc)+'px';const a=x.firstChild;if(a)a.style.transform='scale('+sc+')'})}
function stfOptPaint(){const o=stfOpt;const box=$('#stfOptCats');if(!box)return;
  box.innerHTML=STF_CATS.map(c=>{const n=stfItems.filter(x=>x.cat===c[0]).length;return '<label class="stf-och"><input type="checkbox" data-cat="'+c[0]+'"'+(o.cats.includes(c[0])?' checked':'')+'><span>'+c[1]+' <small class="en">('+c[2]+')</small> <b>'+n+'</b></span></label>'}).join('');
  const cb=$('#stfOptCols');if(cb){const hs=new Set(o.hide||[]);cb.innerHTML=STF_COLS.map(c=>[c[0],c[1]]).concat(stfFields.filter(f=>!f.hidden).map(f=>['cf:'+f.id,esc(f.label)+' ✦'])).map(([id,l])=>'<label class="stf-och"><input type="checkbox" data-col="'+esc(id)+'"'+(hs.has(id)?'':' checked')+'><span>'+l+'</span></label>').join('')}
  $('#stfOptPh').checked=!!o.photo;$('#stfOptSig').checked=!!o.sig;$('#stfOptCircle').value=o.circle}
async function stfRefreshPrev(){stfOpt=stfOptRead();const pv=$('#stfPrev');if(!stfOpt.cats.length){stfPrevPages=null;pv.innerHTML='<p class="hint" style="padding:20px">⚠️ ഒരു വിഭാഗമെങ്കിലും തിരഞ്ഞെടുക്കുക (Select at least one category)</p>';return null}
  pv.innerHTML='<p class="hint" style="padding:20px">⏳ തയ്യാറാക്കുന്നു...</p>';const pages=await stfPaginate(stfOpt);stfPrevPages=pages;pv.innerHTML=pages.map(h=>'<div class="stf-pgw">'+h+'</div>').join('');
  const ti=$('#stfMTitle');if(ti)ti.textContent=pages.length+' പേജ്';setTimeout(stfScale,30);return pages}
async function stfOpenPrint(opt){await stfReady();try{await wphReady()}catch(_){}await stfSaveP;stfOpt=Object.assign(stfOptDefault(),opt||{});const m=$('#stfModal');if(!m)return;m.classList.add('show');stfOptPaint();return stfRefreshPrev()}
async function stfPages(){if(!stfPrevPages)await stfRefreshPrev();if(!stfPrevPages)throw new Error('no category');return stfPrevPages}
function stfEndPrint(){document.body.classList.remove('pf','stfpf');const st=$('#stfPageCss');if(st)st.remove();const ps=$('#printSheet');if(ps&&ps.classList.contains('stfsheet')){ps.innerHTML='';ps.className=''}}
async function stfPrint(){let pages;try{pages=await stfPages()}catch(_){toast('⚠️ ഒരു വിഭാഗമെങ്കിലും തിരഞ്ഞെടുക്കുക');return null}let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}
  ps.className='stfsheet';ps.innerHTML=pages.join('');document.body.classList.add('pf','stfpf');
  let st=$('#stfPageCss');if(!st){st=document.createElement('style');st.id='stfPageCss';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 landscape;margin:0;@top-left{content:none}@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}}';
  if(window.__pdfSilent)return pages;
  const done=()=>{stfEndPrint();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();return pages}
async function stfRaster(pages,each){await Promise.all([loadScript('vendor/html2canvas.min.js'),loadScript('vendor/jspdf.umd.min.js')]);
  const box=document.createElement('div');box.className='stf-pdfbox';document.body.appendChild(box);
  try{for(let i=0;i<pages.length;i++){box.innerHTML=pages[i];try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(_){}
      await Promise.all([...box.querySelectorAll('img')].map(im=>im.decode?im.decode().catch(()=>{}):0));
      const cv=await window.html2canvas(box.firstChild,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,width:STF_PW,height:STF_PH,windowWidth:1280});
      await each(cv,i,pages.length);cv.width=cv.height=0}}
  finally{box.remove()}}
function stfBase(){return 'Staff-Details-'+today()}
async function stfBuildPdf(){const pages=await stfPages();let pdf=null;
  await stfRaster(pages,async cv=>{if(!pdf){const {jsPDF}=window.jspdf;pdf=new jsPDF({orientation:'l',unit:'mm',format:'a4',compress:true})}else pdf.addPage('a4','l');pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,297,210)});
  const name=stfBase()+'.pdf';const blob=pdf.output('blob');return {file:new File([blob],name,{type:'application/pdf'}),blob,name,title:STF_TITLE+' '+stfDmy(today()),pages:pdf.getNumberOfPages(),pdf}}
async function stfBuildImages(){const pages=await stfPages();const out=[];const base=stfBase();
  await stfRaster(pages,async(cv,i,n)=>{const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.92));out.push(new File([blob],base+'-page-'+pad(i+1)+'-of-'+pad(n)+'.jpg',{type:'image/jpeg'}))});window.__lastStfImgs=out;return out}
async function stfAct(kind,btn){if(stfBusy)return;stfBusy=true;if(btn)btn.disabled=true;
  try{if(kind==='img'){const f=await stfBuildImages();await shareImages(f,btn,STF_TITLE);return f}
    const r=await stfBuildPdf();window.__lastStfPdf=r;if(window.__pdfSilent)return r;if(kind==='save')downloadPdf(r);else await sharePdf(r,'#'+(btn&&btn.id||'stfPdf'),STF_TITLE);return r}
  catch(e){toast('⚠️ '+(String(e&&e.message)==='no category'?'ഒരു വിഭാഗമെങ്കിലും തിരഞ്ഞെടുക്കുക':'PDF തയ്യാറാക്കാനായില്ല (Could not build)'));return null}
  finally{stfBusy=false;if(btn)btn.disabled=false}}
function stfBind(){const v=$('#v-stf');if(!v||stfBind.ok)return;stfBind.ok=1;
  document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('[data-stf-open]')){ev.preventDefault();void stfOpen()}});
  $('#stfAdd').onclick=()=>stfOpenForm('');$('#stfPrintBtn').onclick=()=>void stfOpenPrint();
  $('#stfQ').addEventListener('input',()=>stfRender());
  $('#stfFieldsBtn').onclick=()=>{const d=$('#stfFieldsWrap');d.open=true;try{d.scrollIntoView({block:'start'})}catch(_){}setTimeout(()=>{try{$('#stfNewField').focus()}catch(_){}},60)};
  $('#stfFieldAddBtn').onclick=async()=>{const i=$('#stfNewField');if(await stfFieldAdd(i.value))i.value=''};
  $('#stfNewField').addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();$('#stfFieldAddBtn').click()}});
  $('#stfFieldList').addEventListener('click',async ev=>{const r=ev.target.closest('[data-fid]');if(!r)return;const id=r.dataset.fid;
    if(ev.target.closest('[data-fup]'))return stfFieldMove(id,-1);if(ev.target.closest('[data-fdn]'))return stfFieldMove(id,1);
    if(ev.target.closest('[data-fed]')){stfFEdit=id;stfRenderFields();setTimeout(()=>{try{$('#stfFieldList [data-fren]').focus()}catch(_){}},30);return}
    if(ev.target.closest('[data-frencancel]')){stfFEdit='';stfRenderFields();return}
    if(ev.target.closest('[data-frensave]')){const v=r.querySelector('[data-fren]').value;stfFEdit='';if(!await stfFieldRename(id,v))stfRenderFields();return}
    if(ev.target.closest('[data-fhide]'))return void stfFieldHide(id);if(ev.target.closest('[data-funhide]'))return void stfFieldUnhide(id);if(ev.target.closest('[data-fpurge]'))return void stfFieldPurge(id)});
  $('#stfFormSave').onclick=()=>void stfFormSave();$('#stfFormCancel').onclick=()=>stfCloseForm();
  $('#stfInsAdd').onclick=()=>{const b=$('#stfIns');if(b.children.length>=STF_INS_MAX){toast('⚠️ പരമാവധി '+STF_INS_MAX);return}b.insertAdjacentHTML('beforeend',stfInsRowHTML({}));const l=b.lastElementChild;try{l.querySelector('input').focus()}catch(_){}};
  $('#stfIns').addEventListener('click',ev=>{const d=ev.target.closest('[data-insdel]');if(!d)return;const r=d.closest('.stf-insr');const b=$('#stfIns');if(b.children.length>1)r.remove();else r.querySelectorAll('input').forEach(i=>i.value='')});
  $('#stfForm').addEventListener('input',ev=>{if(ev.target.id==='stfPan'){const p=ev.target.selectionStart;ev.target.value=ev.target.value.toUpperCase();try{ev.target.setSelectionRange(p,p)}catch(_){}}stfFormWarn();if(ev.target.id==='stfName'){clearTimeout(stfBind.t);stfBind.t=setTimeout(stfFormPhoto,300)}});
  $('#stfForm').addEventListener('change',()=>stfFormWarn());
  $('#stfPhBox').addEventListener('click',async ev=>{const b=ev.target.closest('[data-stfph]');if(!b)return;const k=b.dataset.stfph;const name=stfClean($('#stfName').value,80);
    if(k==='del'){if(stfCanCarry(name,stfEditId)){if(typeof ask==='function'&&!await ask(name+' – പുതിയ പേരിനൊപ്പം ഈ ഫോട്ടോ ഉപയോഗിക്കാതിരിക്കട്ടേ? പഴയ ഫോട്ടോ നിലനിൽക്കും. (Do not use this photo for the new name?)'))return;stfCarryPh=null;stfFormPhoto();return}
      await wphRemove(stfPhKey(name),name);if(!stfPhoto({name}))stfCarryPh=null;stfFormPhoto();return}stfPickPhoto(k==='cam')});
  $('#stfList').addEventListener('click',async ev=>{const c=ev.target.closest('[data-stf]');if(!c)return;const id=c.dataset.stf,it=stfGet(id);if(!it)return;
    if(ev.target.closest('[data-stfed]')){stfOpenForm(id);return}
    if(ev.target.closest('[data-stfup]')){stfMove(id,-1);return}if(ev.target.closest('[data-stfdn]')){stfMove(id,1);return}
    if(ev.target.closest('[data-stfdel]')){if(!await ask('"'+it.name+'" – ഈ ജീവനക്കാരന്റെ വിവരങ്ങൾ നീക്കം ചെയ്യണോ?\n(Delete this staff record? This cannot be undone unless you have a backup.)',{yes:'നീക്കം ചെയ്യുക',danger:true}))return;
      await stfDel(id);toast('🗑️ നീക്കം ചെയ്തു (Deleted) – '+it.name);stfRender()}});
  const m=$('#stfModal');if(m){$('#stfClose').onclick=()=>{m.classList.remove('show');stfPrevPages=null};
    $('#stfOpts').addEventListener('change',()=>{const cv0=stfClean(($('#stfOptCircle')||{}).value,80),cv=cv0===lvaCircleText(JDC.circle||'')?'':cv0;if(!cv0){const ce=$('#stfOptCircle');if(ce)ce.value=lvaCircleText(JDC.circle||'')}if(cv!==stfPrCircle){stfPrCircle=cv;void stfSave()}clearTimeout(stfBind.p);stfBind.p=setTimeout(()=>void stfRefreshPrev(),150)});
    $('#stfPrint').onclick=()=>void stfPrint();$('#stfPdf').onclick=ev=>void stfAct('share',ev.currentTarget);$('#stfPdfSave').onclick=ev=>void stfAct('save',ev.currentTarget);$('#stfImg').onclick=ev=>void stfAct('img',ev.currentTarget)}
  window.addEventListener('resize',()=>{if($('#stfModal')?.classList.contains('show'))stfScale()})}
stfBind();
void stfReady();
Object.assign(window.__app,{STF_CATS,STF_KEY,stfReady,stfAll,stfGet,stfUpsert,stfDel,stfMove,stfSave,stfWarns,stfAadFmt,stfOpen,stfOpenForm,stfFormSave,stfRender,stfOpenPrint,stfRefreshPrev,stfPaginate,stfPrint,stfEndPrint,stfBuildPdf,stfBuildImages,stfAct,stfRestoreMerge,stfDmy,stfPayload,stfPhKey,stfColumns,stfFieldAdd,stfFieldRename,stfFieldMove,stfFieldHide,stfFieldUnhide,stfFieldPurge,stfRenderFields,stfFields:()=>stfFields,stfPrHide:()=>stfPrHide});
Object.defineProperty(window.__app,'stfSaveP',{get(){return stfSaveP},configurable:true});

/* ===== v125 (t466u): night duty – place under each night photo, illegal dumping tag, PEMSR Rule 4 safety equipment checklist =====
   Entry fields (entries allow any field; no rules change): npl {photoId: place text}, ndump {photoId: 1}, pemsr {s:{"1":"y"|"n",...}} (44 items, unmarked = not recorded).
   On phone: bhNpl.list (saved night places, seeded with the Amayizhanchan trash boom), bhPem.last (last-used checklist, applied only on request to unmarked items). Both in the backup. */
var npSel={},ndSel={},pmSel={};
var NP_MAX=80,NP_SAVED_MAX=30,NP_SEED=['ആമയിഴഞ്ചാൻ തോട് – ട്രാഷ് ബൂം (Trash boom, Amayizhanchan canal)'];
var PM_ITEMS=[{"ml":"ബ്ലോവറിനുള്ള എയർ കംപ്രസർ","en":"Air compressor for blower"},{"ml":"എയർ ലൈൻ ശ്വസന ഉപകരണം","en":"Air line breathing apparatus"},{"ml":"കൈകൊണ്ട് പ്രവർത്തിപ്പിക്കുന്ന എയർ ബ്ലോവറോടുകൂടിയ എയർ ലൈൻ റെസ്പിറേറ്റർ","en":"Air line respirator with manually operated air blower"},{"ml":"എയർ പ്യൂരിഫയർ ഗ്യാസ് മാസ്ക് / ചിൻ കോർട്ടേജ്","en":"Air Purifier Gas mask/chin cortege"},{"ml":"കൃത്രിമ ശ്വാസം നൽകാനുള്ള ഉപകരണം","en":"Artificial respiration/Reticulate"},{"ml":"മുന്നറിയിപ്പ് ബാരിയർ ടേപ്പ്","en":"Barrier caution tape"},{"ml":"ബാരിയർ ക്രീം (ചർമ്മ സംരക്ഷണം)","en":"Barrier cream"},{"ml":"ബാരിയർ കോൺ","en":"Barrier cone"},{"ml":"ബ്ലോവർ","en":"Blower"},{"ml":"ശ്വസന മാസ്ക്","en":"Breath mask"},{"ml":"ശ്വസന ഉപകരണം","en":"Breathing Apparatus"},{"ml":"മുന്നറിയിപ്പ് ബോർഡ്","en":"Caution board"},{"ml":"ക്ലോറിൻ മാസ്ക്","en":"Chlorine mask"},{"ml":"അടിയന്തര മെഡിക്കൽ ഓക്സിജൻ റെസസിറ്റേറ്റർ കിറ്റ്","en":"Emergency medical oxygen resuscitator Kit"},{"ml":"പ്രഥമ ശുശ്രൂഷ പെട്ടി","en":"First Aid Box"},{"ml":"ഫേസ് മാസ്ക്","en":"Face Mask"},{"ml":"ഗ്യാസ് മോണിറ്റർ (4 വാതകങ്ങൾ)","en":"Gas Monitor (4 gases)"},{"ml":"ഗൈഡ് പൈപ്പ് സെറ്റ്","en":"Guide Pipe Set"},{"ml":"ശരീരം മുഴുവൻ മൂടുന്ന വേഡർ സ്യൂട്ട്","en":"Full body wader suit"},{"ml":"ബൂട്ടുകളോടുകൂടിയ ഫിഷിംഗ് വേഡർ സ്യൂട്ട്","en":"Fishing wader suit attached with boots"},{"ml":"കൈയുറകൾ","en":"Hand gloves"},{"ml":"ഹെഡ് ലാമ്പ്","en":"Head Lamp"},{"ml":"ഹെൽമെറ്റ്","en":"Helmet"},{"ml":"ഡെമോളിഷിംഗ് ഹെൽമെറ്റ്","en":"Helmet demolishing"},{"ml":"ലെഡ് അസറ്റേറ്റ് പേപ്പർ","en":"Lead acetate paper"},{"ml":"ലൈഫ് ഗാർഡ് പാഡ്","en":"Life guard pad"},{"ml":"മോഡുലാർ എയർലൈൻ സപ്ലൈ ട്രോളി സംവിധാനം","en":"Modular Airlines Supply Trolley System"},{"ml":"സാധാരണ ഫേസ് മാസ്ക്","en":"Normal face mask"},{"ml":"നൈലോൺ കയർ ഏണി (5 മീറ്റർ)","en":"Nylon rope ladder 5 metres"},{"ml":"നൈലോൺ സുരക്ഷാ ബെൽറ്റ്","en":"Nylon safety belt"},{"ml":"പോക്കറ്റ് ബുക്ക്","en":"Pocket book"},{"ml":"പോർട്ട് ഓക്സി (കൊണ്ടുനടക്കാവുന്ന ഓക്സിജൻ)","en":"Port oxy"},{"ml":"റെയിൻകോട്ട്","en":"Raincoat"},{"ml":"റിഫ്ലക്ടിംഗ് ജാക്കറ്റ്","en":"Reflecting Jacket"},{"ml":"സുരക്ഷാ ബെൽറ്റ്","en":"Safety belt"},{"ml":"സുരക്ഷാ വസ്ത്രം","en":"Safety body clothing"},{"ml":"സുരക്ഷാ ബോഡി ഹാർനെസ്","en":"Safety body harness"},{"ml":"സുരക്ഷാ കണ്ണട","en":"Safety goggles"},{"ml":"സുരക്ഷാ ഗംബൂട്ട്","en":"Safety Gumboots"},{"ml":"സുരക്ഷാ ഹെൽമെറ്റ്","en":"Safety helmet"},{"ml":"സുരക്ഷാ ഷവർ","en":"Safety showers"},{"ml":"സുരക്ഷാ ടോർച്ച്","en":"Safety torch"},{"ml":"സുരക്ഷാ ട്രൈപോഡ് സെറ്റ്","en":"Safety Tripod Set"},{"ml":"സെർച്ച് ലൈറ്റ്","en":"Search light"}];
var PM_REF='റഫറൻസ്: ആമയിഴഞ്ചാൻ തോട് തുറസ്സായ സ്ഥലത്തുള്ള ഒരു തോടാണ്. പരിസരത്തെ ഭൂരിഭാഗം വീടുകളിലെയും കക്കൂസ് മാലിന്യം പൈപ്പ് വഴി ഈ തോട്ടിലാണ് കലരുന്നത്. പ്ലാസ്റ്റിക്, ഡയപ്പറുകൾ, തെർമോക്കോൾ, തുണികൾ, കുപ്പികൾ, രാസവസ്തുക്കൾ, ചത്തഴുകിയ പക്ഷിമൃഗാദികളുടെ ശരീരങ്ങളും അവശിഷ്ടങ്ങളും, മെഡിക്കൽ / ബയോ മാലിന്യം, സിറിഞ്ചുകൾ, ഭക്ഷണ മാലിന്യം തുടങ്ങി എല്ലാ തരം മാലിന്യങ്ങളും ട്രാഷ് ബൂമിൽ കെട്ടിക്കിടക്കുന്നു. ഇപ്പോൾ ഉപയോഗിക്കുന്ന സുരക്ഷാ ഉപകരണങ്ങൾ: ഗംബൂട്ട്, ഗ്ലൗസ്, മാസ്ക്.';/* v126 (t470u): default reference; the owner can edit it (bhPem.ref) */
function npClean(s){return String(s||'').replace(/\s+/g,' ').trim().slice(0,NP_MAX)}
function npMap(m){const o={};if(m&&typeof m==='object')for(const k in m){const v=npClean(m[k]);if(v&&/^[\w-]{1,60}$/.test(k))o[k]=v}return o}
function ndMap(m){const o={};if(m&&typeof m==='object')for(const k in m)if(m[k]&&/^[\w-]{1,60}$/.test(k))o[k]=1;return o}
function pmMap(m){const o={};if(m&&typeof m==='object')for(const k in m){const n=+k;if(n>=1&&n<=PM_ITEMS.length&&(m[k]==='y'||m[k]==='n'))o[String(n)]=m[k]}return o}
function npList(){try{const raw=localStorage.getItem('bhNpl.list');if(raw==null)return NP_SEED.slice();const j=JSON.parse(raw);return Array.isArray(j)?[...new Set(j.map(npClean).filter(Boolean))].slice(0,200):NP_SEED.slice()}catch(e){return NP_SEED.slice()}}
function npSaveList(l){try{localStorage.setItem('bhNpl.list',JSON.stringify([...new Set(l.map(npClean).filter(Boolean))].slice(0,200)))}catch(e){}}
function npIsNight(p){if(!p||isTeamKind(p.kind)||isRouteKind(p.kind)||p.sw)return false;return phCatOf(p)==='night'||!!npSel[p.id]||!!ndSel[p.id]}
function npPhotoHTML(p){if(!npIsNight(p))return '';const cur=npClean(npSel[p.id]),l=npList(),id=esc(p.id);
  const chip=(v)=>'<button type="button" class="np-chip'+(v===cur?' on':'')+'" data-nppick="'+id+'" data-v="'+esc(v)+'" aria-pressed="'+(v===cur)+'">'+(v===cur?'✓ ':'')+esc(v)+'</button>';
  return '<div class="np-box" data-npbox="'+id+'">'
   +'<label class="np-dump"><input type="checkbox" data-npdump="'+id+'"'+(ndSel[p.id]?' checked':'')+'> <span>🚯 മാലിന്യം തള്ളിയത് കണ്ടെത്തി <span class="en">(Illegal dumping found)</span></span></label>'
   +(ndSel[p.id]?'<button type="button" class="btn out sm np-alert" data-sa-open>🚨 അലർട്ട് അയയ്ക്കുക <small>(Squad alert)</small></button>':'')
   +'<details class="np-fold"'+(cur?'':' open')+'><summary>📍 സ്ഥലം – ഫോട്ടോയ്ക്ക് താഴെ <span class="en">(Place under the photo)</span>: <b class="np-cur">'+(cur?esc(cur):'തിരഞ്ഞെടുത്തിട്ടില്ല')+'</b></summary>'
   +'<div class="np-chips">'+l.map(chip).join('')+(cur&&!l.includes(cur)?chip(cur):'')+(cur?'<button type="button" class="np-chip np-none" data-nppick="'+id+'" data-v="">✕ സ്ഥലം വേണ്ട <small class="en">(No place)</small></button>':'')+'</div>'
   +'<div class="np-add"><input type="text" class="np-in" lang="ml" maxlength="'+NP_MAX+'" data-npin="'+id+'" placeholder="സ്ഥലം എഴുതുക (Type the place)"><button type="button" class="np-save" data-npadd="'+id+'">＋ ചേർക്കുക <small class="en">(Use &amp; save to list)</small></button></div>'
   +(l.length?'<div class="np-man"><span class="np-ml">ലിസ്റ്റ് തിരുത്താൻ <span class="en">(Edit the saved list)</span>:</span>'+l.map(v=>'<span class="np-it">'+esc(v)+' <button type="button" class="np-ren" data-npren="'+id+'" data-v="'+esc(v)+'" aria-label="rename">✏️</button><button type="button" class="np-del" data-npdel="'+esc(v)+'" aria-label="remove">✕</button></span>').join('')+'</div>':'')
   +'</details></div>'}
function npRefreshBox(pid){const b=document.querySelector('#v-new .np-box[data-npbox="'+CSS.escape(pid)+'"]');if(!b)return;const p=curPhotos.find(x=>x.id===pid&&!x.removed);b.outerHTML=p?npPhotoHTML(p):''}
function npRefreshAll(){document.querySelectorAll('#v-new .np-box').forEach(b=>npRefreshBox(b.dataset.npbox))}
function npCapHTML(p,e){if(!p||!p.id||!e)return '';const pl=npClean(e.npl&&e.npl[p.id]),d=!!(e.ndump&&e.ndump[p.id]);let ba='';try{const c=p.kind==='present'?pcCapOf(p,e):'';ba=c==='മുമ്പ്'?'മുമ്പ് <i>Before</i>':c==='ശേഷം'?'ശേഷം <i>After</i>':''}catch(_){}if(!pl&&!d&&!ba)return '';
  return '<div class="np-cap">'+(ba?'<div class="np-ba">'+ba+'</div>':'')+(d?'<div class="np-dtag">🚯 മാലിന്യം തള്ളിയത് കണ്ടെത്തി <i>Illegal dumping found</i></div>':'')+(pl?'<div class="np-pl">📍 '+esc(pl)+'</div>':'')+'</div>'}
function pmCounts(s){let y=0,n=0;for(const k in s){if(s[k]==='y')y++;else if(s[k]==='n')n++}return {y,n,u:PM_ITEMS.length-y-n}}
function pmSumText(s){const c=pmCounts(s);return 'ലഭ്യമാണ് '+c.y+' / '+PM_ITEMS.length+' · ലഭ്യമല്ല '+c.n+' · രേഖപ്പെടുത്താത്തത് '+c.u}
function pmRender(){const box=$('#fPmList');if(!box)return;
  box.innerHTML=PM_ITEMS.map((it,i)=>{const k=String(i+1),v=pmSel[k]||'';return '<div class="pm-row'+(v?' pm-rs-'+v:'')+'" data-pmi="'+k+'"><span class="pm-n">'+k+'</span><span class="pm-t">'+esc(it.ml)+'<small class="en">'+esc(it.en)+'</small></span><span class="pm-bt"><button type="button" class="pm-b pm-by'+(v==='y'?' on':'')+'" data-pmset="'+k+'" data-v="y" aria-pressed="'+(v==='y')+'">✓ ലഭ്യമാണ്<small class="en">Available / used</small></button><button type="button" class="pm-b pm-bn'+(v==='n'?' on':'')+'" data-pmset="'+k+'" data-v="n" aria-pressed="'+(v==='n')+'">✗ ലഭ്യമല്ല<small class="en">Not available</small></button></span></div>'}).join('');
  pmSumUpdate()}
function pmSumUpdate(){const c=$('#fPmCnt');if(c)c.textContent=pmSumText(pmSel)}
function pmLast(){try{return pmMap(JSON.parse(localStorage.getItem('bhPem.last')||'{}'))}catch(e){return {}}}
function npReset(){npSel={};ndSel={};pmSel={};pmPrn=pmPrnDefault();pmRender();try{setTimeout(pmRefUi,0)}catch(_){}}
function npLoad(e){npSel=npMap(e&&e.npl);ndSel=ndMap(e&&e.ndump);pmSel=pmMap(e&&e.pemsr&&e.pemsr.s);pmPrn=e&&e.pemsr&&typeof e.pemsr==='object'&&e.pemsr.s?pmPrnOf(e):pmPrnDefault();pmRender();try{pmPrnUi()}catch(_){}}
function npRestore(d){if(d.npS&&typeof d.npS==='object')npSel=npMap(d.npS);if(d.ndS&&typeof d.ndS==='object')ndSel=ndMap(d.ndS);if(d.pmS&&typeof d.pmS==='object'){pmSel=pmMap(d.pmS);pmRender()}if(d.pmP&&typeof d.pmP==='object'){pmPrn={ref:d.pmP.ref!==false,hn:d.pmP.hn===true};try{pmPrnUi()}catch(_){}}}
function npSnapshotFromForm(){const live=new Set(curPhotos.filter(p=>!p.removed).map(p=>p.id));const npl={},ndump={};
  for(const k in npSel){const v=npClean(npSel[k]);if(v&&live.has(k))npl[k]=v}for(const k in ndSel)if(ndSel[k]&&live.has(k))ndump[k]=1;
  const out={};if(Object.keys(npl).length)out.npl=npl;else if(editing&&editing.npl)out.npl={};if(Object.keys(ndump).length)out.ndump=ndump;else if(editing&&editing.ndump)out.ndump={};
  const s=nightOn()?pmMap(pmSel):{};if(Object.keys(s).length){out.pemsr={s,ref:!!pmPrn.ref,hn:!!pmPrn.hn};try{localStorage.setItem('bhPem.prn',JSON.stringify({ref:!!pmPrn.ref,hn:!!pmPrn.hn}))}catch(e){}try{localStorage.setItem('bhPem.last',JSON.stringify(s))}catch(e){}}else if(editing&&editing.pemsr)out.pemsr=null;
  return out}
function pmHTML(e){const s=pmMap(e&&e.pemsr&&e.pemsr.s);if(!Object.keys(s).length)return '';const c=pmCounts(s);
  const mk=k=>s[k]==='y'?'<span class="pm-y">✓</span>':s[k]==='n'?'<span class="pm-no">✗</span>':'<span class="pm-u">–</span>';
  const half=Math.ceil(PM_ITEMS.length/2);let rows='';
  for(let i=0;i<half;i++){const a=i,b=i+half;const cell=j=>j<PM_ITEMS.length?'<td class="pm-c-n">'+(j+1)+'</td><td class="pm-c-t">'+esc(PM_ITEMS[j].ml)+'<i>'+esc(PM_ITEMS[j].en)+'</i></td><td class="pm-c-s">'+mk(String(j+1))+'</td>':'<td></td><td></td><td></td>';rows+='<tr>'+cell(a)+cell(b)+'</tr>'}
  return '<div class="pm-pdf"><div class="rp-sub pm-h">സുരക്ഷാ ഉപകരണങ്ങൾ – PEMSR Act 2013, ചട്ടം 4 <i>Protective gear &amp; safety devices – PEMSR Rules 2013, Rule 4</i><span class="pm-sum">ലഭ്യമാണ് <i>Available / used</i>: <b>'+c.y+' / '+PM_ITEMS.length+'</b> · ലഭ്യമല്ല <i>Not available</i>: <b>'+c.n+'</b> · രേഖപ്പെടുത്തിയിട്ടില്ല <i>Not recorded</i>: <b>'+c.u+'</b></span></div>'
   +'<table class="pm-tbl"><thead><tr><th>നം</th><th>ഉപകരണം <i>Item</i></th><th>നില</th><th>നം</th><th>ഉപകരണം <i>Item</i></th><th>നില</th></tr></thead><tbody>'+rows+'</tbody></table>'
   +'<div class="pm-leg">✓ ലഭ്യമാണ് <i>Available / used</i> · ✗ ലഭ്യമല്ല <i>Not available</i> · – രേഖപ്പെടുത്തിയിട്ടില്ല <i>Not recorded</i></div>'+(pmPrnOf(e).ref?'<div class="pm-ref">'+esc(pmRef())+'</div>':'')+(pmPrnOf(e).hn?'<div class="pm-hn">'+esc(pmHn())+'</div>':'')+'</div>'}
function initV125Ui(){if(initV125Ui.ok)return;initV125Ui.ok=1;const vn=$('#v-new');if(!vn)return;
  vn.addEventListener('click',async ev=>{const t=ev.target;if(!t||!t.closest)return;
    const pk=t.closest('[data-nppick]');if(pk){ev.preventDefault();const pid=pk.dataset.nppick,v=npClean(pk.dataset.v);if(v)npSel[pid]=v;else delete npSel[pid];npRefreshBox(pid);persistDraft();return}
    const ad=t.closest('[data-npadd]');if(ad){ev.preventDefault();const pid=ad.dataset.npadd,inp=document.querySelector('#v-new input.np-in[data-npin="'+CSS.escape(pid)+'"]'),v=npClean(inp&&inp.value);if(!v)return toast('⚠️ സ്ഥലം എഴുതുക (Type the place)');
      const old=inp.dataset.ren||'';let l=npList();if(old){l=l.map(x=>x===old?v:x);for(const k in npSel)if(npSel[k]===old)npSel[k]=v}else if(!l.includes(v))l.push(v);npSaveList(l);npSel[pid]=v;npRefreshAll();persistDraft();toast(old?'✅ സ്ഥലത്തിന്റെ പേര് മാറ്റി (Renamed)':'✅ സ്ഥലം ചേർത്തു: '+v,2500);return}
    const rn=t.closest('[data-npren]');if(rn){ev.preventDefault();const inp=document.querySelector('#v-new input.np-in[data-npin="'+CSS.escape(rn.dataset.npren)+'"]');if(inp){inp.value=rn.dataset.v;inp.dataset.ren=rn.dataset.v;inp.focus();toast('✏️ പേര് തിരുത്തി "＋ ചേർക്കുക" അമർത്തുക (Edit, then tap ＋)',3500)}return}
    const dl=t.closest('[data-npdel]');if(dl){ev.preventDefault();npSaveList(npList().filter(x=>x!==dl.dataset.npdel));npRefreshAll();return}
    const ps=t.closest('[data-pmset]');if(ps){ev.preventDefault();const k=ps.dataset.pmset,v=ps.dataset.v;if(pmSel[k]===v)delete pmSel[k];else pmSel[k]=v;
      const row=ps.closest('.pm-row');if(row){row.classList.toggle('pm-rs-y',pmSel[k]==='y');row.classList.toggle('pm-rs-n',pmSel[k]==='n');row.querySelectorAll('[data-pmset]').forEach(b=>{const on=pmSel[k]===b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}pmSumUpdate();persistDraft();return}
    if(t.closest('#fPmLast')){ev.preventDefault();const L=pmLast();let n=0;for(const k in L)if(!pmSel[k]){pmSel[k]=L[k];n++}pmRender();persistDraft();toast(n?'✅ കഴിഞ്ഞ തവണത്തേത് അടയാളമില്ലാത്തവയിൽ ചേർത്തു ('+n+')':'ചേർക്കാൻ ഒന്നുമില്ല (Nothing to add)',3000);return}
    if(t.closest('#fPmRest')){ev.preventDefault();let n=0;PM_ITEMS.forEach((_,i)=>{const k=String(i+1);if(!pmSel[k]){pmSel[k]='n';n++}});pmRender();persistDraft();toast('✗ '+n+' എണ്ണം "ലഭ്യമല്ല (Not available)"',2500);return}
    if(t.closest('#fPmClear')){ev.preventDefault();if(!Object.keys(pmSel).length)return;if(!await ask('എല്ലാ അടയാളങ്ങളും മായ്ക്കട്ടെ? (Clear all marks?)',{yes:'മായ്ക്കുക',danger:true}))return;pmSel={};pmRender();persistDraft();return}});
  vn.addEventListener('change',ev=>{const d=ev.target.closest&&ev.target.closest('input[data-npdump]');if(!d)return;const pid=d.dataset.npdump;if(d.checked)ndSel[pid]=1;else delete ndSel[pid];npRefreshBox(pid);persistDraft()});
  vn.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const i=ev.target.closest&&ev.target.closest('input.np-in');if(!i)return;ev.preventDefault();document.querySelector('#v-new [data-npadd="'+CSS.escape(i.dataset.npin)+'"]')?.click()});
  pmRender()}
initV125Ui();
Object.assign(window.__app,{PM_ITEMS,PM_REF,npList,npSaveList,npPhotoHTML,npCapHTML,pmHTML,pmCounts,npSnapshotFromForm,npLoad,npReset,pmRender,pmLast,setNpSel:(m)=>{npSel=npMap(m)},setPmSel:(m)=>{pmSel=pmMap(m);pmRender()}});
Object.defineProperties(window.__app,{npSel:{get(){return npSel},configurable:true},ndSel:{get(){return ndSel},configurable:true},pmSel:{get(){return pmSel},configurable:true}});

/* ===== v126 (t470u) + v127 (t476u): editable PEMSR reference and optional health note. Each is stored on the phone only when edited (bhPem.ref / bhPem.hn), included in Backup; restore never overwrites an edited text. Print choice per entry (entry.pemsr.ref / .hn; old entries: reference yes, health note no); the last choice is the phone's default (bhPem.prn). ===== */
var PM_REF_MAX=900,PM_HN_MAX=700;/* both at max + 44-item table still fit one page with the safe margin */
var PM_HN="ആരോഗ്യ ശ്രദ്ധയ്ക്ക്: കക്കൂസ് മാലിന്യവും മെഡിക്കൽ മാലിന്യവും കലർന്ന വെള്ളവുമായുള്ള സമ്പർക്കം എലിപ്പനി, ടൈഫോയിഡ്, കോളറ, മഞ്ഞപ്പിത്തം എന്നിവയ്ക്ക് കാരണമാകാം. സിറിഞ്ചും കുപ്പിച്ചില്ലും കൊണ്ടുള്ള മുറിവുകൾ ടെറ്റനസ്, ഹെപ്പറ്റൈറ്റിസ് B, C എന്നിവയ്ക്കും കാരണമാകാം. കെട്ടിക്കിടക്കുന്ന മാലിന്യത്തിൽ നിന്ന് ഹൈഡ്രജൻ സൾഫൈഡ് പോലുള്ള വാതകങ്ങളും ഉണ്ടാകാം. ഈ സാഹചര്യത്തിൽ PEMSR ചട്ടങ്ങളിൽ പറയുന്ന ആവശ്യമായ സുരക്ഷാ ഉപകരണങ്ങളും പ്രതിരോധ കുത്തിവെപ്പുകളും ലഭ്യമാക്കുന്നത് തൊഴിലാളികളുടെ ആരോഗ്യ സംരക്ഷണത്തിന് ഏറെ സഹായകമാകും.";
var PM_NOTES={ref:{key:'bhPem.ref',id:'Ref',def:()=>PM_REF,max:()=>PM_REF_MAX,saved:'✓ റഫറൻസ് സേവ് ചെയ്തു (Reference saved)',reset:'↩️ ആദ്യത്തെ റഫറൻസ് (Default reference)',ask:'തിരുത്തിയ റഫറൻസ് മാറ്റി ആദ്യത്തേത് തിരികെ വെക്കട്ടെ? (Replace your edited reference with the default?)'},
  hn:{key:'bhPem.hn',id:'Hn',def:()=>PM_HN,max:()=>PM_HN_MAX,saved:'✓ കുറിപ്പ് സേവ് ചെയ്തു (Health note saved)',reset:'↩️ ആദ്യത്തെ കുറിപ്പ് (Default health note)',ask:'തിരുത്തിയ കുറിപ്പ് മാറ്റി ആദ്യത്തേത് തിരികെ വെക്കട്ടെ? (Replace your edited health note with the default?)'}};
var pmPrn={ref:true,hn:false};
function pmNoteEdited(n){try{return localStorage.getItem(PM_NOTES[n].key)!=null}catch(_){return false}}
function pmNote(n){const c=PM_NOTES[n];try{const v=localStorage.getItem(c.key);if(v!=null){const s=String(v).trim();if(s)return s.slice(0,c.max())}}catch(_){}return c.def()}
function pmRefEdited(){return pmNoteEdited('ref')}
function pmRef(){return pmNote('ref')}
function pmHn(){return pmNote('hn')}
function pmRefClean(s,max){return String(s||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim().slice(0,max||PM_REF_MAX)}
function pmPrnDefault(){try{const o=JSON.parse(localStorage.getItem('bhPem.prn')||'null');if(o&&typeof o==='object')return {ref:o.ref!==false,hn:o.hn===true}}catch(_){}return {ref:true,hn:false}}
function pmPrnOf(e){const p=e&&e.pemsr;return {ref:!(p&&p.ref===false),hn:!!(p&&p.hn===true)}}
function pmPrnUi(){const a=$('#fPmRefOn'),b=$('#fPmHnOn');if(a)a.checked=!!pmPrn.ref;if(b)b.checked=!!pmPrn.hn;const w=$('#fPmWrap');if(w){w.classList.toggle('pm-ref-off',!pmPrn.ref);w.classList.toggle('pm-hn-off',!pmPrn.hn)}}
function pmNoteUi(n){const c=PM_NOTES[n];const v=$('#fPm'+c.id+'View');if(v)v.textContent=pmNote(n);const t=$('#fPm'+c.id);if(t&&document.activeElement!==t)t.value=pmNote(n);const m=$('#fPm'+c.id+'St');if(m)m.textContent=pmNoteEdited(n)?'✏️ തിരുത്തിയത് (Edited)':'ആദ്യത്തേത് (Default)'}
function pmRefUi(){pmNoteUi('ref');pmNoteUi('hn');pmPrnUi()}
function initV126Ui(){if(initV126Ui.ok)return;initV126Ui.ok=1;const w=$('#fPmWrap');if(!w)return;
  w.addEventListener('click',async ev=>{const t=ev.target;if(!t||!t.closest)return;const btn=t.closest('#fPmRefSave,#fPmRefReset,#fPmHnSave,#fPmHnReset');if(!btn)return;
    ev.preventDefault();ev.stopPropagation();const n=/Hn/.test(btn.id)?'hn':'ref',c=PM_NOTES[n];
    if(/Save$/.test(btn.id)){const s=pmRefClean($('#fPm'+c.id).value,c.max());if(!s){toast('ശൂന്യമാണ് (Empty – not saved)',2500);return}
      try{if(s===c.def())localStorage.removeItem(c.key);else localStorage.setItem(c.key,s)}catch(_){toast('സേവ് ചെയ്യാനായില്ല (Could not save)',3000);return}
      const ta=$('#fPm'+c.id);if(ta)ta.value=s;pmNoteUi(n);toast(c.saved,2500);return}
    if(pmNoteEdited(n)&&!await ask(c.ask,{yes:'↩️ ആദ്യത്തേത്'}))return;
    try{localStorage.removeItem(c.key)}catch(_){}const ta=$('#fPm'+c.id);if(ta)ta.value=c.def();pmNoteUi(n);toast(c.reset,2500)});
  w.addEventListener('change',ev=>{const t=ev.target;if(!t||(t.id!=='fPmRefOn'&&t.id!=='fPmHnOn'))return;pmPrn={ref:!!($('#fPmRefOn')||{}).checked,hn:!!($('#fPmHnOn')||{}).checked};pmPrnUi();try{persistDraft()}catch(_){}});
  pmPrn=pmPrnDefault();pmRefUi()}
initV126Ui();
Object.assign(window.__app,{pmRef,pmRefEdited,pmRefUi,pmRefClean,PM_REF_MAX,PM_HN,PM_HN_MAX,pmHn,pmNote,pmNoteEdited,pmPrnOf,pmPrnDefault});
Object.defineProperties(window.__app,{pmPrn:{get:()=>pmPrn,configurable:true}});

/* ===== v128 (owner msg t478u): ഡ്യൂട്ടി വിതരണ രജിസ്റ്റർ – who did the afternoon duty (ഉച്ചയ്ക്ക് ശേഷം 1 PM – 8 PM) and the night duty (8 PM – 6 AM next day, dated by the day it starts)
   each day, month by month. A plain factual record with plain numbers only (no ranking, no highlighting). Kept only on this phone (localStorage bhShd.data), included in
   Backup (restore merges – never drops anything). Members are picked from the staff register or typed; each has its own id with a name snapshot, so renaming never loses history.
   Print / PDF / A4 images: A4 landscape pages measured here (nothing cut; table header repeated on every page). ===== */
const SHD_KEY='bhShd.data',SHD_OPT='bhShd.opt',SHD_TITLE='ഡ്യൂട്ടി വിതരണ രജിസ്റ്റർ',SHD_EN='Shift Duty Register',SHD_MAXMEM=80,SHD_MAXC=12,SHD_BODY=STF_BODY;/* leaves ≥24px above the footer */
const SHD_A='ഉച്ചയ്ക്ക് ശേഷം',SHD_N='നൈറ്റ്';
var shdD=null,shdYM='',shdDay=1,shdTab='day',shdRen='',shdBusy=false,shdPrevPages=null,shdOpt=null;
const shdClean=(s,m=80)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,m);
const shdYmOk=s=>/^\d{4}-(0[1-9]|1[0-2])$/.test(s||'');
function shdDim(ym){const p=ym.split('-').map(Number);return new Date(p[0],p[1],0).getDate()}
function shdWd(ym,d){const p=ym.split('-').map(Number);return new Date(p[0],p[1]-1,d).getDay()}
function shdMonLbl(ym){const p=ym.split('-').map(Number);return MONTHS[p[1]-1]+' '+p[0]}
function shdYmAdd(ym,k){const p=ym.split('-').map(Number);const d=new Date(p[0],p[1]-1+k,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)}
function shdNewId(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function shdNorm(o){const out={v:1,circle:'',mem:[],m:{}};if(!o||typeof o!=='object')return out;out.circle=shdClean(o.circle,80);const seen=new Set();
  for(const x of (Array.isArray(o.mem)?o.mem:[])){if(!x||!x.id)continue;const id=String(x.id).slice(0,40);if(seen.has(id))continue;const name=shdClean(x.name,80);if(!name)continue;seen.add(id);out.mem.push({id,name,sid:shdClean(x.sid,40),hid:!!x.hid,c:+x.c||Date.now()})}
  if(o.m&&typeof o.m==='object')for(const [ym,days] of Object.entries(o.m)){if(!shdYmOk(ym)||!days||typeof days!=='object')continue;const dim=shdDim(ym),mo={};
    for(const [d,r] of Object.entries(days)){const n=+d;if(!(n>=1&&n<=dim)||!r||typeof r!=='object')continue;
      const a=[...new Set((Array.isArray(r.a)?r.a:[]).map(String))].filter(id=>seen.has(id)),nn=[...new Set((Array.isArray(r.n)?r.n:[]).map(String))].filter(id=>seen.has(id)),t=shdClean(r.t,200);
      if(a.length||nn.length||t)mo[String(n)]={a,n:nn,t}}
    if(Object.keys(mo).length)out.m[ym]=mo}
  return out}
function shdMerge(cur,inc){const A1=shdNorm(cur),B=shdNorm(inc);const ids=new Set(A1.mem.map(x=>x.id));B.mem.forEach(x=>{if(!ids.has(x.id)){A1.mem.push(x);ids.add(x.id)}});if(!A1.circle)A1.circle=B.circle;
  for(const [ym,mo] of Object.entries(B.m)){if(!A1.m[ym])A1.m[ym]={};for(const [d,r] of Object.entries(mo)){const c=A1.m[ym][d]||{a:[],n:[],t:''};A1.m[ym][d]={a:[...new Set([...c.a,...r.a])],n:[...new Set([...c.n,...r.n])],t:c.t||r.t}}}
  return shdNorm(A1)}
function shdLoad(){if(shdD)return shdD;let o=null;try{o=JSON.parse(localStorage.getItem(SHD_KEY)||'null')}catch(_){}shdD=shdNorm(o);return shdD}
function shdSave(){shdPrevPages=null;try{localStorage.setItem(SHD_KEY,JSON.stringify(shdLoad()));return true}catch(_){toast('⚠️ സേവ് ചെയ്യാനായില്ല – ഫോണിൽ സ്ഥലം കുറവാണ് (Could not save on this phone)',5000);return false}}
function shdOptGet(){if(shdOpt)return shdOpt;let o=null;try{o=JSON.parse(localStorage.getItem(SHD_OPT)||'null')}catch(_){}shdOpt={ytd:!!(o&&o.ytd),sig:!(o&&o.sig===false)};return shdOpt}
function shdOptSave(){try{localStorage.setItem(SHD_OPT,JSON.stringify(shdOptGet()))}catch(_){}}
function shdCircle(){const d=shdLoad();if(d.circle)return d.circle;try{return stfPrCircle||lvaCircleText(JDC.circle||'')||''}catch(_){return ''}}
function shdRec(ym,d){const m=shdLoad().m[ym];const r=m&&m[String(d)];return r?{a:[...r.a],n:[...r.n],t:r.t||''}:{a:[],n:[],t:''}}
function shdSetRec(ym,d,r){const Dd=shdLoad();const c={a:[...new Set(r.a||[])],n:[...new Set(r.n||[])],t:shdClean(r.t,200)};if(!Dd.m[ym])Dd.m[ym]={};
  if(c.a.length||c.n.length||c.t)Dd.m[ym][String(d)]=c;else delete Dd.m[ym][String(d)];if(!Object.keys(Dd.m[ym]).length)delete Dd.m[ym];return shdSave()}
function shdToggle(ym,d,k,id){const r=shdRec(ym,d);const L=r[k];const i=L.indexOf(id);if(i>=0)L.splice(i,1);else L.push(id);return shdSetRec(ym,d,r)}
function shdHasMarks(id){return Object.values(shdLoad().m).some(mo=>Object.values(mo).some(r=>r.a.includes(id)||r.n.includes(id)))}
function shdMonthMembers(ym){const Dd=shdLoad(),mo=Dd.m[ym]||{},used=new Set();Object.values(mo).forEach(r=>{r.a.forEach(x=>used.add(x));r.n.forEach(x=>used.add(x))});return Dd.mem.filter(x=>!x.hid||used.has(x.id))}
function shdCount(mos){const t={};for(const mo of mos)for(const r of Object.values(mo)){r.a.forEach(id=>{(t[id]=t[id]||{a:0,n:0}).a++});r.n.forEach(id=>{(t[id]=t[id]||{a:0,n:0}).n++})}return t}
function shdTotals(ym){return shdCount([shdLoad().m[ym]||{}])}
function shdYtd(ym){const y=ym.slice(0,4);return shdCount(Object.entries(shdLoad().m).filter(([k])=>k.slice(0,4)===y&&k<=ym).map(([,v])=>v))}
function shdLastNight(id,upto){let best='';for(const [ym,mo] of Object.entries(shdLoad().m))for(const [d,r] of Object.entries(mo)){if(!r.n.includes(id))continue;const iso=ym+'-'+pad(+d);if(upto&&iso>upto)continue;if(iso>best)best=iso}return best}
/* v129: full words (no one-letter marks); both on the same day are stacked */
const SHD_WA='ഉച്ചയ്ക്ക് ശേഷം',SHD_WN='നൈറ്റ്';
function shdCell(r,id){const a=r.a.includes(id),n=r.n.includes(id),A='<span class="shd-w">'+SHD_WA+'</span>',N='<span class="shd-w">'+SHD_WN+'</span>';return a&&n?'<span class="shd-2">'+A+N+'</span>':a?A:n?N:''}
function shdEmptyHTML(){return '<div class="card shd-empty"><p>ആദ്യം രജിസ്റ്ററിലെ അംഗങ്ങളെ ചേർക്കുക. <span class="en">(Add members first.)</span></p><button type="button" class="btn" data-shdtab="mem">👥 അംഗങ്ങളെ ചേർക്കുക <small>Add members</small></button></div>'}
function shdDayTabHTML(){const Dd=shdLoad(),ym=shdYM,dim=shdDim(ym);if(!Dd.mem.length)return shdEmptyHTML();if(shdDay>dim)shdDay=dim;if(shdDay<1)shdDay=1;
  const first=shdWd(ym,1),td=today();let cal='<div class="shd-calkey">ദിവസത്തിന് താഴെയുള്ള എണ്ണം: ഉച്ചയ്ക്ക് ശേഷം / നൈറ്റ്</div><div class="shd-cal">'+['ഞാ','തി','ചൊ','ബു','വ്യാ','വെ','ശ'].map(w=>'<div class="shd-wd">'+w+'</div>').join('')+'<div class="shd-pad"></div>'.repeat(first);
  for(let d=1;d<=dim;d++){const r=shdRec(ym,d),iso=ym+'-'+pad(d);cal+='<button type="button" class="shd-dc'+(d===shdDay?' on':'')+(iso===td?' today':'')+'" data-shdday="'+d+'" aria-pressed="'+(d===shdDay)+'" aria-label="'+d+' – '+SHD_WA+' '+r.a.length+', '+SHD_WN+' '+r.n.length+'" title="'+SHD_WA+' '+r.a.length+' · '+SHD_WN+' '+r.n.length+'"><b>'+d+'</b><small>'+(r.a.length||r.n.length?r.a.length+' / '+r.n.length:'')+(r.t?' ✎':'')+'</small></button>'}
  cal+='</div>';const r=shdRec(ym,shdDay),vis=Dd.mem.filter(x=>!x.hid);
  const chips=k=>{const L=vis.concat(Dd.mem.filter(x=>x.hid&&r[k].includes(x.id)));return L.map(x=>{const on=r[k].includes(x.id);return '<button type="button" class="shd-chip'+(on?' on':'')+'" data-shdk="'+k+'" data-id="'+esc(x.id)+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(x.name)+'</button>'}).join('')||'<p class="hint">അംഗങ്ങളില്ല (No members)</p>'};
  return cal+'<div class="card shd-day" id="shdDayPanel"><div class="shd-dh"><button type="button" class="btn out sm" id="shdDPrev" aria-label="Previous day">◀</button><b id="shdDayLbl">'+shdDay+' '+shdMonLbl(ym)+' · '+LVA_WD[shdWd(ym,shdDay)]+'</b><button type="button" class="btn out sm" id="shdDNext" aria-label="Next day">▶</button></div>'
    +'<div class="shd-sec" data-shdsec="a"><div class="shd-st">ഉച്ചയ്ക്ക് ശേഷം <span class="en">(1 PM – 8 PM)</span> <b class="shd-cnt">'+r.a.length+'</b></div><div class="shd-chips">'+chips('a')+'</div></div>'
    +'<div class="shd-sec" data-shdsec="n"><div class="shd-st">നൈറ്റ് <span class="en">(8 PM – 6 AM)</span> <b class="shd-cnt">'+r.n.length+'</b></div><div class="shd-chips">'+chips('n')+'</div></div>'
    +'<label class="f" for="shdNote">കുറിപ്പ് <span class="en">(Note – optional)</span></label><input type="text" id="shdNote" maxlength="200" value="'+esc(r.t)+'">'
    +'<p class="hint">ടാപ്പ് ചെയ്യുമ്പോൾ തന്നെ ഈ ഫോണിൽ സേവ് ആകും. <span class="en">(Saved on this phone as you tap.)</span></p></div>'}
function shdMonthTabHTML(){const ym=shdYM,dim=shdDim(ym),M=shdMonthMembers(ym),T=shdTotals(ym),td=today();if(!M.length)return shdEmptyHTML();let ta=0,tn=0;
  let h='<div class="card"><h3 class="shd-h3">അംഗങ്ങളുടെ ആകെ – '+shdMonLbl(ym)+' <span class="en">(Monthly totals)</span></h3><div class="shd-scroll"><table class="shd-sum" id="shdSum"><thead><tr><th>നം</th><th>പേര് <span class="en">Name</span></th><th>ഉച്ചയ്ക്ക് ശേഷം <span class="en">Afternoon</span></th><th>നൈറ്റ് <span class="en">Night</span></th><th>ആകെ <span class="en">Total</span></th><th>അവസാന നൈറ്റ് <span class="en">Last night</span></th></tr></thead><tbody>';
  M.forEach((x,i)=>{const t=T[x.id]||{a:0,n:0};ta+=t.a;tn+=t.n;const ln=shdLastNight(x.id,td);h+='<tr data-mid="'+esc(x.id)+'"><td>'+(i+1)+'</td><td>'+esc(x.name)+'</td><td>'+t.a+'</td><td>'+t.n+'</td><td><b>'+(t.a+t.n)+'</b></td><td>'+(ln?stfDmy(ln):'–')+'</td></tr>'});
  h+='</tbody><tfoot><tr><th></th><th>ആകെ <span class="en">Total</span></th><th>'+ta+'</th><th>'+tn+'</th><th>'+(ta+tn)+'</th><th></th></tr></tfoot></table></div></div>';
  h+='<div class="card"><h3 class="shd-h3">മാസ പട്ടിക <span class="en">(Month grid – tap a day to edit)</span></h3><div class="shd-scroll"><table class="shd-grid" id="shdGrid"><thead><tr><th class="shd-dcol">തീയതി</th>'+M.map(x=>'<th>'+esc(x.name)+'</th>').join('')+'<th>ഉച്ചയ്ക്ക് ശേഷം</th><th>നൈറ്റ്</th></tr></thead><tbody>';
  for(let d=1;d<=dim;d++){const r=shdRec(ym,d);h+='<tr data-shdgo="'+d+'"><th class="shd-dcol">'+d+' <small>'+LVA_WD[shdWd(ym,d)]+'</small></th>'+M.map(x=>'<td>'+shdCell(r,x.id)+'</td>').join('')+'<td>'+(r.a.length||'')+'</td><td>'+(r.n.length||'')+'</td></tr>'}
  const tr=(l,f)=>'<tr><th class="shd-dcol">'+l+'</th>'+M.map(x=>'<td>'+f(T[x.id]||{a:0,n:0})+'</td>').join('');
  h+='</tbody><tfoot>'+tr('ആകെ ഉച്ചയ്ക്ക് ശേഷം <span class="en">(Afternoon)</span>',t=>t.a)+'<td>'+ta+'</td><td></td></tr>'+tr('ആകെ നൈറ്റ് <span class="en">(Night)</span>',t=>t.n)+'<td></td><td>'+tn+'</td></tr>'+tr('ആകെ <span class="en">(Total)</span>',t=>'<b>'+(t.a+t.n)+'</b>')+'<td colspan="2">'+(ta+tn)+'</td></tr></tfoot></table></div></div>';
  return h}
function shdMemTabHTML(){const Dd=shdLoad();let staff=[];try{staff=stfAll()||[]}catch(_){}const inR=new Set(Dd.mem.map(x=>x.sid).filter(Boolean));
  let h='<div class="card"><h3 class="shd-h3">രജിസ്റ്ററിലെ അംഗങ്ങൾ <span class="en">(Members – '+Dd.mem.length+')</span></h3>';
  if(!Dd.mem.length)h+='<p class="hint">ഇതുവരെ ആരെയും ചേർത്തിട്ടില്ല. താഴെ നിന്ന് ചേർക്കുക. <span class="en">(No members yet – add below.)</span></p>';
  h+='<div class="shd-mlist">'+Dd.mem.map((x,i)=>{const st=x.sid?staff.find(s=>s.id===x.sid):null,diff=!!(st&&st.name!==x.name),marks=shdHasMarks(x.id);
    if(shdRen===x.id)return '<div class="shd-mrow" data-mid="'+esc(x.id)+'"><input type="text" class="shd-ren" maxlength="80" value="'+esc(x.name)+'" aria-label="Name"><button type="button" class="btn sm" data-mrensave>✓ സേവ് <small>Save</small></button><button type="button" class="btn out sm" data-mrencancel>✕</button></div>';
    return '<div class="shd-mrow'+(x.hid?' hid':'')+'" data-mid="'+esc(x.id)+'"><span class="shd-mno">'+(i+1)+'</span><span class="shd-mn">'+esc(x.name)+(x.sid?' <small class="shd-tag">ജീവനക്കാരുടെ വിവരങ്ങൾ</small>':'')+(x.hid?' <small class="shd-tag">മറച്ചത് (Hidden)</small>':'')
      +(diff?'<small class="shd-upd">ജീവനക്കാരുടെ വിവരങ്ങളിലെ പേര്: '+esc(st.name)+' <button type="button" class="btn out sm shd-xs" data-mupd>🔄 പേര് പുതുക്കുക</button></small>':'')+'</span>'
      +'<span class="shd-mb"><button type="button" class="btn out sm shd-xs" data-mup aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button type="button" class="btn out sm shd-xs" data-mdn aria-label="Move down"'+(i<Dd.mem.length-1?'':' disabled')+'>↓</button><button type="button" class="btn out sm shd-xs" data-mren aria-label="Rename">✏️</button><button type="button" class="btn out sm shd-xs" data-mhide>'+(x.hid?'👁 കാണിക്കുക':'🙈 മറയ്ക്കുക')+'</button>'+(marks?'':'<button type="button" class="btn out sm shd-xs" data-mdel aria-label="Remove">🗑</button>')+'</span></div>'}).join('')+'</div>';
  h+='<p class="hint">ഡ്യൂട്ടി രേഖയുള്ള പേര് നീക്കം ചെയ്യില്ല – മറയ്ക്കാം മാത്രം; പഴയ മാസങ്ങളിലെ രേഖ അതേപടി നിലനിൽക്കും. <span class="en">(A member with duty records can be hidden, not removed – history is kept.)</span></p></div>';
  const av=staff.filter(s=>!inR.has(s.id));
  h+='<div class="card"><h3 class="shd-h3">ജീവനക്കാരുടെ വിവരങ്ങളിൽ നിന്ന് ചേർക്കുക <span class="en">(Add from the staff register)</span></h3>'+(staff.length?(av.length?'<div class="shd-pick" id="shdPick">'+av.map(s=>'<label class="shd-pk"><input type="checkbox" data-sid="'+esc(s.id)+'"><span>'+esc(s.name)+(s.post?' <small>'+esc(s.post)+'</small>':'')+' <small>· '+stfCatOf(s.cat)[1]+'</small></span></label>').join('')+'</div><button type="button" class="btn" id="shdAddSel">➕ തിരഞ്ഞെടുത്തവരെ ചേർക്കുക <small>Add selected</small></button>':'<p class="hint">എല്ലാവരെയും ചേർത്തു. <span class="en">(Everyone is added.)</span></p>'):'<p class="hint">ജീവനക്കാരുടെ വിവരങ്ങളിൽ ആരെയും ചേർത്തിട്ടില്ല. <span class="en">(The staff register is empty.)</span></p>')+'</div>';
  h+='<div class="card"><h3 class="shd-h3">പേര് എഴുതി ചേർക്കുക <span class="en">(Add a name)</span></h3><div class="shd-addrow"><input type="text" id="shdNewName" maxlength="80" placeholder="പേര് (Name)"><button type="button" class="btn" id="shdAddName">➕ ചേർക്കുക <small>Add</small></button></div></div>';
  return h}
function shdPrintTabHTML(){const o=shdOptGet();if(!shdMonthMembers(shdYM).length)return shdEmptyHTML();
  return '<div class="card shd-prcard"><h3 class="shd-h3">🖨️ '+shdMonLbl(shdYM)+' – പ്രിന്റ് / PDF / A4 ചിത്രങ്ങൾ</h3><label class="shd-opt"><input type="checkbox" id="shdOptYtd"'+(o.ytd?' checked':'')+'> ഈ വർഷത്തെ ആകെ (ജനുവരി മുതൽ) കൂടി ചേർക്കുക <span class="en">(Year-to-date totals)</span></label><label class="shd-opt"><input type="checkbox" id="shdOptSig"'+(o.sig?' checked':'')+'> ഒപ്പിനുള്ള സ്ഥലം <span class="en">(Signature lines)</span></label>'
    +'<div class="shd-acts"><button type="button" class="btn" id="shdPrint">🖨️ പ്രിന്റ് <small>Print</small></button><button type="button" class="btn out" id="shdPdf">📤 PDF ഷെയർ <small>Share PDF</small></button><button type="button" class="btn out" id="shdPdfSave">⬇️ PDF സേവ് <small>Save PDF</small></button><button type="button" class="btn out" id="shdImg">🖼️ A4 ചിത്രങ്ങൾ <small>Images</small></button></div></div><div class="stf-prev shd-prev" id="shdPrev"></div>'}
function shdRender(){const v=$('#v-shd');if(!v)return;shdLoad();if(!shdYmOk(shdYM))shdYM=today().slice(0,7);
  const c=$('#shdCircle');if(c&&document.activeElement!==c)c.value=shdCircle();$('#shdMonthLbl').textContent=shdMonLbl(shdYM);
  $$('#v-shd .shd-tabs [data-shdtab]').forEach(b=>{const on=b.dataset.shdtab===shdTab;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
  const b=$('#shdBody');b.innerHTML=shdTab==='month'?shdMonthTabHTML():shdTab==='mem'?shdMemTabHTML():shdTab==='print'?shdPrintTabHTML():shdDayTabHTML();
  if(shdTab==='print')void shdRefreshPrev()}
async function shdOpen(){try{await stfReady()}catch(_){}shdLoad();if(!shdYmOk(shdYM)){shdYM=today().slice(0,7);shdDay=+today().slice(8,10)}show('v-shd');shdRender()}
/* ---------- A4 landscape register ---------- */
function shdOptNow(o){const p=shdOptGet();return Object.assign({ym:shdYM||today().slice(0,7),circle:shdCircle(),ytd:p.ytd,sig:p.sig},o||{})}
function shdLegHTML(){return '<div class="shd-leg"><b>ഉച്ചയ്ക്ക് ശേഷം</b> = ഉച്ചയ്ക്ക് ശേഷമുള്ള ഡ്യൂട്ടി (1 മണി മുതൽ 8 മണി വരെ) &nbsp;·&nbsp; <b>നൈറ്റ്</b> = നൈറ്റ് ഡ്യൂട്ടി (രാത്രി 8 മണി മുതൽ പിറ്റേന്ന് രാവിലെ 6 മണി വരെ, തുടങ്ങുന്ന ദിവസത്തെ തീയതിയിൽ)</div>'}
function shdLhHTML(o,M){return '<div class="stf-lh"><div class="stf-corp">തിരുവനന്തപുരം നഗരസഭ</div><div class="stf-dept">പൊതുജനാരോഗ്യ വിഭാഗം · '+esc(o.circle)+'</div><div class="stf-ttl">'+SHD_TITLE+' – ഉച്ചയ്ക്ക് ശേഷം / നൈറ്റ് <span>('+SHD_EN+')</span></div></div>'
  +'<table class="stf-meta"><tr><th>സർക്കിൾ</th><td>'+esc(o.circle)+'</td><th>മാസം</th><td><b>'+shdMonLbl(o.ym)+'</b></td><th>അംഗങ്ങൾ</th><td><b>'+M.length+'</b></td><th>തയ്യാറാക്കിയ തീയതി</th><td>'+esc(stfDmy(today()))+'</td></tr></table>'+shdLegHTML()}
function shdRunHTML(o,part){return '<div class="stf-run"><span>തിരുവനന്തപുരം നഗരസഭ · '+SHD_TITLE+' · '+esc(o.circle)+'</span><span>'+shdMonLbl(o.ym)+(part?' · '+esc(part):'')+' · തുടർച്ച (contd.)</span></div><div class="shd-leg sm"><b>ഉച്ചയ്ക്ക് ശേഷം</b> = 1 PM – 8 PM · <b>നൈറ്റ്</b> = രാത്രി 8 PM – പിറ്റേന്ന് രാവിലെ 6 AM</div>'}
function shdSigHTML(o){const p=(()=>{try{return lvaProfile()}catch(_){return {}}})();const nm=ofName()||p.name||'';
  return '<div class="stf-sigs shd-sigs"><div><div class="ln"></div><b>സാക്ഷ്യപ്പെടുത്തിയത്</b><span>പബ്ലിക് ഹെൽത്ത് ഇൻസ്പെക്ടർ / സീനിയർ PHI</span><span>'+esc(o.circle)+'</span></div><div><div class="ln"></div><b>തയ്യാറാക്കിയത്: '+esc(nm)+'</b><span>'+esc(p.desig||'')+'</span><span>'+esc(o.circle)+'</span></div></div>'}
function shdTblOpen(G,notes){const fixed=86+48+40+(notes?100:0);const w=Math.max(40,Math.floor((STF_PW-56-fixed)/Math.max(1,G.length)));
  return '<table class="shd-tbl"><colgroup><col style="width:86px">'+G.map(()=>'<col style="width:'+w+'px">').join('')+'<col style="width:48px"><col style="width:40px">'+(notes?'<col style="width:100px">':'')+'</colgroup><thead><tr><th>തീയതി <small>Date</small></th>'+G.map(x=>'<th>'+esc(x.name)+'</th>').join('')+'<th class="shd-cth">ഉച്ചയ്ക്ക് ശേഷം</th><th class="shd-cth">നൈറ്റ്</th>'+(notes?'<th>കുറിപ്പ് <small>Note</small></th>':'')+'</tr></thead>'}
function shdRowHTML(o,G,d,notes){const r=shdRec(o.ym,d);return '<tr data-shdrow="'+d+'"><td class="d">'+pad(d)+' <small>'+LVA_WD[shdWd(o.ym,d)]+'</small></td>'+G.map(x=>'<td>'+shdCell(r,x.id)+'</td>').join('')+'<td>'+(r.a.length||'')+'</td><td>'+(r.n.length||'')+'</td>'+(notes?'<td class="nt">'+esc(r.t)+'</td>':'')+'</tr>'}
function shdTotHTML(o,G,T,Y,notes){let ta=0,tn=0;Object.values(T).forEach(t=>{ta+=t.a;tn+=t.n});const f=(cls,l,fn,ea,en)=>'<tr class="tot '+cls+'"><td class="d">'+l+'</td>'+G.map(x=>'<td>'+fn(T[x.id]||{a:0,n:0},x)+'</td>').join('')+'<td>'+ea+'</td><td>'+en+'</td>'+(notes?'<td></td>':'')+'</tr>';
  let h=f('tot1','ആകെ ഉച്ചയ്ക്ക് ശേഷം <small>(Afternoon)</small>',t=>t.a,ta,'')+f('','ആകെ നൈറ്റ് <small>(Night)</small>',t=>t.n,'',tn)+f('','ആകെ <small>(Total)</small>',t=>'<b>'+(t.a+t.n)+'</b>',ta+tn,'');
  if(Y){let ya=0,yn=0;Object.values(Y).forEach(t=>{ya+=t.a;yn+=t.n});h+='<tr class="tot ytd"><td class="d">ഈ വർഷം: <small>ഉച്ചയ്ക്ക് ശേഷം / നൈറ്റ്</small></td>'+G.map(x=>{const t=Y[x.id]||{a:0,n:0};return '<td>'+t.a+' / '+t.n+'</td>'}).join('')+'<td>'+ya+'</td><td>'+yn+'</td>'+(notes?'<td></td>':'')+'</tr>'}
  return h}
function shdPageHTML(inner,i,n,gen,o){return '<div class="stf-a4 shd-a4"><div class="stf-body">'+inner+'</div><div class="stf-foot"><div class="stf-fl"><span>ഭദ്രം ഈ ഭൂമി – ദൈനംദിന ശുചീകരണം · തയ്യാറാക്കിയത്: '+esc(gen)+'</span><span>DUTY-'+esc(o.ym.replace('-',''))+' · പേജ് '+i+' / '+n+'</span></div><div class="stf-diary">'+esc(DIARY_FOOT)+'</div></div></div>'}
async function shdPages(o){o=shdOptNow(o);try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(_){}
  const M=shdMonthMembers(o.ym);if(!M.length)throw new Error('no members');const dim=shdDim(o.ym),mo=shdLoad().m[o.ym]||{},T=shdTotals(o.ym),Y=o.ytd?shdYtd(o.ym):null,notes=Object.values(mo).some(r=>r.t);
  const ng=Math.ceil(M.length/SHD_MAXC),per=Math.ceil(M.length/ng),groups=[];for(let i=0;i<M.length;i+=per)groups.push(M.slice(i,i+per));
  const host=document.createElement('div');host.className='stf-a4 stf-meas shd-a4';host.innerHTML='<div class="stf-body"></div>';document.body.appendChild(host);const body=host.firstChild;
  const meas=html=>{const d=document.createElement('div');d.style.display='flow-root';d.innerHTML=html;body.appendChild(d);const h=d.getBoundingClientRect().height;d.remove();return Math.ceil(h)};
  const pages=[];
  /* v128: heights are read from the real page layout (heading + table rendered together), so the space above the table and every row are exact; a small 6px reserve stays */
  const headTop=(hd,G)=>{const t=document.createElement('div');t.style.display='flow-root';t.innerHTML=hd+shdTblOpen(G,notes)+'<tbody></tbody></table>';body.appendChild(t);const h=t.querySelector('table').getBoundingClientRect().top-t.getBoundingClientRect().top;t.remove();return h};
  const pagesFor=LIM=>{pages.length=0;const sigH=o.sig?meas(shdSigHTML(o))+4:0;let cur=null;
    groups.forEach((G,gi)=>{const part=ng>1?'അംഗങ്ങൾ '+(M.indexOf(G[0])+1)+'–'+(M.indexOf(G[G.length-1])+1):'';const headH=headTop(shdLhHTML(o,M),G),runH=headTop(shdRunHTML(o,part),G);
      const rows=[];for(let d=1;d<=dim;d++)rows.push(shdRowHTML(o,G,d,notes));const tot=shdTotHTML(o,G,T,Y,notes);
      const t=document.createElement('div');t.innerHTML=shdTblOpen(G,notes)+'<tbody>'+rows.join('')+tot+'</tbody></table>';body.appendChild(t);
      const tb=t.querySelector('table').getBoundingClientRect(),thH=t.querySelector('thead').getBoundingClientRect().bottom-tb.top;const rh=[...t.querySelectorAll('tbody tr')].map(tr=>tr.getBoundingClientRect().height+0.5);t.remove();
      const totH=rh.slice(dim).reduce((a,b)=>a+b,0);
      const newPage=first=>{cur={head:first?shdLhHTML(o,M):shdRunHTML(o,part),G,rows:[],tot:false,sig:false,tbl:true};pages.push(cur);return LIM-(first?headH:runH)-thH-6};
      let avail=newPage(gi===0);
      rows.forEach((rw,i)=>{if(rh[i]>avail&&cur.rows.length)avail=newPage(false);cur.rows.push(rw);avail-=rh[i]});
      if(totH>avail)avail=newPage(false);cur.tot=tot;avail-=totH;
      if(gi===groups.length-1&&o.sig){if(sigH>avail){cur={head:shdRunHTML(o,''),G,rows:[],tot:false,sig:true,tbl:false};pages.push(cur)}else cur.sig=true}})};
  const inner=p=>p.head+(p.tbl?shdTblOpen(p.G,notes)+'<tbody>'+p.rows.join('')+(p.tot||'')+'</tbody></table>':'')+(p.sig?shdSigHTML(o):'');
  /* v129: check the finished pages in the real page layout; if anything comes within 20px of the footer, rebuild with a smaller body height */
  const over=()=>{const w=document.createElement('div');w.style.cssText='position:absolute;left:-12000px;top:0;visibility:hidden';w.innerHTML=pages.map((p,i)=>shdPageHTML(inner(p),i+1,pages.length,'00/00/0000 00:00',o)).join('');document.body.appendChild(w);let mx=-1e9;
    try{w.querySelectorAll('.stf-a4').forEach(a=>{const ft=a.querySelector('.stf-foot').getBoundingClientRect().top;let b=a.querySelector('.stf-body').getBoundingClientRect().top;a.querySelectorAll('.stf-body>*,.stf-body tr').forEach(e=>{b=Math.max(b,e.getBoundingClientRect().bottom)});mx=Math.max(mx,b-(ft-20))})}finally{w.remove()}return mx};
  try{let lim=SHD_BODY;for(let k=0;k<6;k++){pagesFor(lim);const ov=over();if(ov<=0)break;lim-=Math.ceil(ov)+2}}
  finally{host.remove()}
  const gen=fmtGen(new Date()),n=pages.length;
  return pages.map((p,i)=>shdPageHTML(inner(p),i+1,n,gen,o))}
async function shdRefreshPrev(){const p=$('#shdPrev');if(!p)return null;let pages;try{pages=await shdPages()}catch(_){p.innerHTML='';return null}shdPrevPages=pages;
  p.innerHTML=pages.map(x=>'<div class="stf-pgw">'+x+'</div>').join('');const w=Math.max(240,(p.clientWidth||340)-16),sc=Math.min(1,w/STF_PW);
  p.querySelectorAll('.stf-pgw').forEach(x=>{x.style.width=Math.ceil(STF_PW*sc)+'px';x.style.height=Math.ceil(STF_PH*sc)+'px';const a=x.firstChild;if(a)a.style.transform='scale('+sc+')'});return pages}
async function shdPrint(o){let pages;try{pages=await shdPages(o)}catch(_){toast('⚠️ ആദ്യം അംഗങ്ങളെ ചേർക്കുക (Add members first)');return null}
  let ps=$('#printSheet');if(!ps){ps=document.createElement('div');ps.id='printSheet';document.body.appendChild(ps)}ps.className='stfsheet';ps.innerHTML=pages.join('');document.body.classList.add('pf','stfpf');
  let st=$('#stfPageCss');if(!st){st=document.createElement('style');st.id='stfPageCss';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 landscape;margin:0;@top-left{content:none}@top-center{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}}';
  if(window.__pdfSilent)return pages;const done=()=>{stfEndPrint();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();return pages}
function shdBase(o){return 'Duty-Register-'+o.ym}
async function shdBuildPdf(o){o=shdOptNow(o);const pages=await shdPages(o);let pdf=null;
  await stfRaster(pages,async cv=>{if(!pdf){const {jsPDF}=window.jspdf;pdf=new jsPDF({orientation:'l',unit:'mm',format:'a4',compress:true})}else pdf.addPage('a4','l');pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,297,210)});
  const name=shdBase(o)+'.pdf';const blob=pdf.output('blob');return {file:new File([blob],name,{type:'application/pdf'}),blob,name,title:SHD_TITLE+' '+shdMonLbl(o.ym),pages:pdf.getNumberOfPages(),pdf}}
async function shdBuildImages(o){o=shdOptNow(o);const pages=await shdPages(o);const out=[];const base=shdBase(o);
  await stfRaster(pages,async(cv,i,n)=>{const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.92));out.push(new File([blob],base+'-page-'+pad(i+1)+'-of-'+pad(n)+'.jpg',{type:'image/jpeg'}))});window.__lastShdImgs=out;return out}
async function shdAct(kind,btn){if(shdBusy)return null;shdBusy=true;if(btn)btn.disabled=true;
  try{if(kind==='print')return await shdPrint();if(kind==='img'){const f=await shdBuildImages();await shareImages(f,btn,SHD_TITLE);return f}
    const r=await shdBuildPdf();window.__lastShdPdf=r;if(window.__pdfSilent)return r;if(kind==='save')downloadPdf(r);else await sharePdf(r,'#'+(btn&&btn.id||'shdPdf'),SHD_TITLE);return r}
  catch(e){toast('⚠️ '+(String(e&&e.message)==='no members'?'ആദ്യം അംഗങ്ങളെ ചേർക്കുക (Add members first)':'PDF തയ്യാറാക്കാനായില്ല (Could not build)'));return null}
  finally{shdBusy=false;if(btn)btn.disabled=false}}
function shdMemAct(id,what){const Dd=shdLoad();const i=Dd.mem.findIndex(x=>x.id===id);if(i<0)return false;const x=Dd.mem[i];
  if(what==='up'&&i>0){Dd.mem.splice(i,1);Dd.mem.splice(i-1,0,x)}else if(what==='dn'&&i<Dd.mem.length-1){Dd.mem.splice(i,1);Dd.mem.splice(i+1,0,x)}
  else if(what==='hide')x.hid=!x.hid;else if(what==='upd'){let st=null;try{st=stfGet(x.sid)}catch(_){}if(!st||!stfClean(st.name))return false;x.name=shdClean(st.name,80)}
  else if(what==='del'){if(shdHasMarks(id))return false;Dd.mem.splice(i,1)}else return false;return shdSave()}
function shdRename(id,name){const n=shdClean(name,80);if(!n){toast('⚠️ പേര് എഴുതുക (Enter the name)');return false}const x=shdLoad().mem.find(m=>m.id===id);if(!x)return false;x.name=n;return shdSave()}
function shdAddMembers(list){const Dd=shdLoad();let n=0;for(const it of list){const name=shdClean(it.name,80);if(!name)continue;if(Dd.mem.length>=SHD_MAXMEM){toast('⚠️ പരമാവധി '+SHD_MAXMEM);break}
    if(it.sid&&Dd.mem.some(m=>m.sid===it.sid))continue;if(!it.sid&&Dd.mem.some(m=>m.name.toLowerCase()===name.toLowerCase())){toast('ഈ പേര് ഇതിനകം ഉണ്ട് (Already in the list): '+name,3000);continue}
    Dd.mem.push({id:shdNewId(),name,sid:shdClean(it.sid,40),hid:false,c:Date.now()});n++}
  if(n)shdSave();return n}
function shdBind(){if(shdBind.ok||!$('#v-shd'))return;shdBind.ok=1;
  document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('[data-shd-open]')){ev.preventDefault();void shdOpen()}});
  const v=$('#v-shd');
  v.addEventListener('click',async ev=>{const t=ev.target;if(!t||!t.closest)return;let e;
    if((e=t.closest('[data-shdtab]'))){shdTab=e.dataset.shdtab;shdRen='';shdRender();return}
    if(t.closest('#shdMPrev')){shdYM=shdYmAdd(shdYM,-1);shdDay=1;shdRender();return}
    if(t.closest('#shdMNext')){shdYM=shdYmAdd(shdYM,1);shdDay=1;shdRender();return}
    if((e=t.closest('[data-shdday]'))){shdDay=+e.dataset.shdday;shdRender();return}
    if(t.closest('#shdDPrev')){if(shdDay>1)shdDay--;else{shdYM=shdYmAdd(shdYM,-1);shdDay=shdDim(shdYM)}shdRender();return}
    if(t.closest('#shdDNext')){if(shdDay<shdDim(shdYM))shdDay++;else{shdYM=shdYmAdd(shdYM,1);shdDay=1}shdRender();return}
    if((e=t.closest('[data-shdk]'))){shdToggle(shdYM,shdDay,e.dataset.shdk,e.dataset.id);shdRender();return}
    if((e=t.closest('[data-shdgo]'))){shdDay=+e.dataset.shdgo;shdTab='day';shdRender();return}
    const row=t.closest('[data-mid]');
    if(row&&shdTab==='mem'){const id=row.dataset.mid;
      if(t.closest('[data-mup]'))shdMemAct(id,'up');else if(t.closest('[data-mdn]'))shdMemAct(id,'dn');else if(t.closest('[data-mhide]'))shdMemAct(id,'hide');
      else if(t.closest('[data-mupd]')){shdMemAct(id,'upd');toast('✓ പേര് പുതുക്കി (Name updated)',2500)}
      else if(t.closest('[data-mren]')){shdRen=id;shdRender();setTimeout(()=>{try{$('#v-shd .shd-ren').focus()}catch(_){}},30);return}
      else if(t.closest('[data-mrencancel]')){shdRen=''}
      else if(t.closest('[data-mrensave]')){if(!shdRename(id,row.querySelector('.shd-ren').value))return;shdRen=''}
      else if(t.closest('[data-mdel]')){if(shdHasMarks(id))return;if(!await ask('ഈ പേര് രജിസ്റ്ററിൽ നിന്ന് നീക്കട്ടെ? (Remove this name from the register?)',{yes:'നീക്കുക'}))return;shdMemAct(id,'del')}
      else return;shdRender();return}
    if(t.closest('#shdAddSel')){const L=$$('#shdPick input[data-sid]').filter(x=>x.checked).map(x=>{let st=null;try{st=stfGet(x.dataset.sid)}catch(_){}return st?{name:st.name,sid:st.id}:null}).filter(Boolean);
      if(!L.length){toast('⚠️ ഒരാളെയെങ്കിലും തിരഞ്ഞെടുക്കുക (Select at least one)');return}const n=shdAddMembers(L);toast('✓ '+n+' പേരെ ചേർത്തു (Added)',2500);shdRender();return}
    if(t.closest('#shdAddName')){const i=$('#shdNewName');const n=shdAddMembers([{name:i.value}]);if(n){toast('✓ ചേർത്തു (Added)',2000);shdRender()}else if(!shdClean(i.value))toast('⚠️ പേര് എഴുതുക (Enter the name)');return}
    if(t.closest('#shdPrint'))return void shdAct('print',t.closest('button'));if(t.closest('#shdPdf'))return void shdAct('share',t.closest('button'));
    if(t.closest('#shdPdfSave'))return void shdAct('save',t.closest('button'));if(t.closest('#shdImg'))return void shdAct('img',t.closest('button'))});
  v.addEventListener('change',ev=>{const t=ev.target;if(!t)return;
    if(t.id==='shdCircle'){shdLoad().circle=shdClean(t.value,80);shdSave();if(shdTab==='print')void shdRefreshPrev();return}
    if(t.id==='shdNote'){const r=shdRec(shdYM,shdDay);r.t=t.value;shdSetRec(shdYM,shdDay,r);return}
    if(t.id==='shdOptYtd'||t.id==='shdOptSig'){const o=shdOptGet();o.ytd=!!($('#shdOptYtd')||{}).checked;o.sig=!!($('#shdOptSig')||{}).checked;shdOptSave();void shdRefreshPrev()}});
  v.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;if(ev.target.id==='shdNewName'){ev.preventDefault();$('#shdAddName').click()}else if(ev.target.classList&&ev.target.classList.contains('shd-ren')){ev.preventDefault();const b=ev.target.closest('[data-mid]').querySelector('[data-mrensave]');if(b)b.click()}else if(ev.target.id==='shdNote'){ev.preventDefault();ev.target.blur()}})}
shdBind();
Object.assign(window.__app,{SHD_KEY,SHD_TITLE,shdLoad,shdSave,shdNorm,shdMerge,shdTotals,shdYtd,shdLastNight,shdPages,shdBuildPdf,shdBuildImages,shdPrint,shdOpen,shdRender,shdMonthMembers,shdRec,shdSetRec,shdToggle,shdAddMembers,shdRename,shdMemAct,shdRefreshPrev,shdDim,
  shdSetView:(ym,day,tab)=>{if(ym)shdYM=ym;if(day)shdDay=day;if(tab)shdTab=tab;shdRender()},shdReset:()=>{shdD=null;shdOpt=null;shdPrevPages=null}});
Object.defineProperties(window.__app,{shdData:{get:()=>shdLoad(),configurable:true},shdYM:{get:()=>shdYM,configurable:true},shdDay:{get:()=>shdDay,configurable:true},shdTab:{get:()=>shdTab,configurable:true}});
