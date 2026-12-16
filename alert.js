/* Squad alert (night patrol): compose one message and send it to the duty squad on WhatsApp.
   Standalone on purpose: no Firebase, no sign-in. Everything stays on this phone (localStorage). */
(function(){
'use strict';
var LS=window.localStorage,$=function(s){return document.querySelector(s)};
function jget(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function jset(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var DEFAULT_TPL=['മാലിന്യം തള്ളൽ കണ്ടെത്തി','മാലിന്യം കത്തിക്കൽ കണ്ടെത്തി','വാഹനത്തിൽ മാലിന്യം തള്ളുന്നു','അടിയന്തര സഹായം വേണം','ഉടൻ എത്തുക'];
var K={squad:'sa.squad',recent:'sa.recent',tpl:'sa.tpl',log:'sa.log',who:'sa.who',cur:'sa.cur'};
var MAX_SQUAD=60,FRESH_MS=15*60*1000;
var squad=jget(K.squad,[]),cur=jget(K.cur,null),from='v-dash',editId=null,locTok=0,locState='none';
if(!Array.isArray(squad))squad=[];
function tpls(){var t=jget(K.tpl,null);return Array.isArray(t)&&t.length?t:DEFAULT_TPL.slice()}
function toast(m,ms){var t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},ms||2600)}
function normNum(s){var d=String(s||'').replace(/\D/g,'');
  if(d.length===14&&d.indexOf('0091')===0)d=d.slice(4);else if(d.length===12&&d.indexOf('91')===0)d=d.slice(2);else if(d.length===11&&d[0]==='0')d=d.slice(1);
  return /^[6-9]\d{9}$/.test(d)?'91'+d:''}
function pretty(n){return '+91 '+n.slice(2,7)+' '+n.slice(7)}
function istText(ms){try{return new Date(ms).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true})+' IST'}catch(e){return new Date(ms).toISOString()}}
function ctx(){var c={};try{c=(window.__saCtx&&window.__saCtx())||{}}catch(e){}return c}
function who(){var w=jget(K.who,{});var c=ctx();return {name:(w.name!=null?w.name:c.name)||'',circ:(w.circ!=null?w.circ:c.circle)||''}}
function mapsUrl(l){return 'https://maps.google.com/?q='+l.lat.toFixed(6)+','+l.lng.toFixed(6)}
function buildMsg(){var text=($('#saText').value||'').trim();if(!text)return '';var w=who();
  var lines=['🚨 '+text,'','🕐 സമയം: '+istText(cur.t)];
  if(cur.loc)lines.push('📍 സ്ഥലം: '+mapsUrl(cur.loc));
  var s=[w.name,w.circ].map(function(x){return String(x||'').trim()}).filter(Boolean).join(' · ');if(s)lines.push('👤 '+s);
  return lines.join('\n')}
function saveCur(){jset(K.cur,cur)}
function saveSquad(){jset(K.squad,squad)}
function newAlert(keepText){cur={t:Date.now(),text:keepText?($('#saText').value||''):'',loc:null,ids:[],logged:false,sig:''};if(!keepText)$('#saText').value='';saveCur();fetchLoc()}
function fetchLoc(){var tok=++locTok;cur.loc=null;locState='wait';meta();
  if(!navigator.geolocation){locState='fail';meta();return}
  var done=false;var to=setTimeout(function(){if(!done&&tok===locTok){done=true;locState='fail';meta();draw()}},7000);
  try{navigator.geolocation.getCurrentPosition(function(p){if(done||tok!==locTok)return;done=true;clearTimeout(to);
      if(cur.ids.length){locState='ok';meta();return}
      cur.loc={lat:p.coords.latitude,lng:p.coords.longitude};locState='ok';saveCur();meta();draw()},
    function(){if(done||tok!==locTok)return;done=true;clearTimeout(to);locState='fail';meta();draw()},{enableHighAccuracy:true,timeout:6000,maximumAge:120000})}
  catch(e){done=true;clearTimeout(to);locState='fail';meta()}}
function meta(){var el=$('#saMeta');if(!el||!cur)return;
  var l=locState==='wait'?'⏳ ലൊക്കേഷൻ എടുക്കുന്നു… <span class="en">(optional)</span>':cur.loc?'✓ ലൊക്കേഷൻ ചേർത്തു':'⚠️ ലൊക്കേഷൻ കിട്ടിയില്ല – ഇല്ലാതെ അയയ്ക്കാം <button type="button" class="btn out sm" data-sa-loc>വീണ്ടും</button>';
  el.innerHTML='<div>🕐 '+esc(istText(cur.t))+'</div><div>📍 '+l+'</div>'}
function sig(){return (($('#saText').value||'').trim())+'|'+cur.t}
function syncTicks(){var s=sig();if(cur.sig!==s){cur.sig=s;cur.ids=[];cur.logged=false;saveCur()}}
function ids(){return cur.ids||[]}
function maskNum(n){var d=String(n||'').replace(/\D/g,'');if(d.length===12&&d.indexOf('91')===0)d=d.slice(2);if(d.length===11&&d.charAt(0)==='0')d=d.slice(1);if(!/^[6-9]\d{9}$/.test(d))return '';return d.slice(0,2)+'XXXXXX'+d.slice(-2)}
function logRecipients(){var sent=squad.filter(function(m){return (cur.ids||[]).indexOf(m.id)>=0});var rec=sent.length?sent:squad.slice();
  return {n:rec.length,to:rec.map(function(m){return (m.name||'').trim()||maskNum(m.num)}).filter(Boolean).slice(0,20)}}
function log(msg){if(cur.logged||!msg)return;cur.logged=true;saveCur();var l=jget(K.log,[]);if(!Array.isArray(l))l=[];
  var rec=logRecipients();l.unshift({t:cur.t,m:($('#saText').value||'').trim().slice(0,120),n:rec.n,to:rec.to});jset(K.log,l.slice(0,30));drawLog()}
function waUrl(m,msg){return 'https://wa.me/'+m.num+'?text='+encodeURIComponent(msg)}
function mark(id,on){var a=ids();var i=a.indexOf(id);if(on&&i<0)a.push(id);if(!on&&i>=0)a.splice(i,1);cur.ids=a;saveCur()}
function draw(){if(!cur)return;syncTicks();var msg=buildMsg();var pre=$('#saPre');pre.textContent=msg||'(മുകളിൽ സന്ദേശം എഴുതുക അല്ലെങ്കിൽ തിരഞ്ഞെടുക്കുക)';pre.classList.toggle('empty',!msg);
  var sh=$('#saShare');sh.style.display=navigator.share?'':'none';sh.classList.toggle('dim',!msg);$('#saCopy').classList.toggle('dim',!msg);
  var tp=$('#saTpl');var cur_t=($('#saText').value||'').trim();tp.innerHTML=tpls().map(function(t,i){return '<button type="button" class="sa-chip'+(t===cur_t?' on':'')+'" data-sa-tpl="'+i+'">'+esc(t)+'</button>'}).join('');
  drawSquad(msg)}
function drawSquad(msg){var n=squad.length,sent=ids().filter(function(i){return squad.some(function(m){return m.id===i})}).length;
  $('#saProg').textContent=n?sent+'/'+n+' ✓':'';
  var rec=jget(K.recent,[]).filter(function(r){return !squad.some(function(m){return m.num===r.num})}).slice(0,8);
  $('#saRecent').innerHTML=rec.length?'<span class="hint">അടുത്തിടെ <span class="en">(recent – tap to add)</span>:</span> '+rec.map(function(r){return '<button type="button" class="sa-chip rc" data-sa-rec="'+r.num+'">+ '+esc(r.name||pretty(r.num))+'</button>'}).join(''):'';
  var nx=$('#saNext'),txt=$('#saNextTxt');var next=squad.filter(function(m){return ids().indexOf(m.id)<0})[0];
  if(!n){nx.style.display='none'}else{nx.style.display='';nx.dataset.state=next?'next':'done';
    txt.innerHTML=next?'അടുത്തയാൾ: '+esc(next.name||pretty(next.num))+' <small>Next ('+(sent+1)+'/'+n+')</small>':'✓ എല്ലാവർക്കും അയച്ചു <small>Done – tap for a new alert</small>';nx.classList.toggle('dim',!msg&&!!next)}
  $('#saList').innerHTML=n?squad.map(function(m){var on=ids().indexOf(m.id)>=0;
    return '<div class="sa-row'+(on?' sent':'')+'" data-id="'+m.id+'"><button type="button" class="sa-tick" data-sa-tick="'+m.id+'" aria-label="sent" aria-pressed="'+on+'">'+(on?'✓':'')+'</button><div class="sa-who"><b>'+esc(m.name||pretty(m.num))+'</b>'+(m.name?'<span>'+esc(pretty(m.num))+'</span>':'')+'<span class="sa-acts"><button type="button" class="sa-ic" data-sa-edit="'+m.id+'" aria-label="edit">✏️</button><button type="button" class="sa-ic" data-sa-del="'+m.id+'" aria-label="remove">🗑</button></span></div>'
      +'<a class="btn wa sm sa-wa'+(msg?'':' dim')+'" data-sa-wa="'+m.id+'" href="'+(msg?esc(waUrl(m,msg)):'#')+'" target="_blank" rel="noopener">WhatsApp</a>'
      +'</div>'}).join(''):'<p class="hint" style="margin:10px 0 0">ഇന്നത്തെ സ്ക്വാഡിലെ നമ്പറുകൾ മുകളിൽ ചേർക്കുക. <span class="en">(Add tonight\'s numbers above – the list stays until you clear it.)</span></p>'}
function drawLog(){var l=jget(K.log,[]);if(!Array.isArray(l))l=[];$('#saLogN').textContent=l.length?String(l.length):'';
  $('#saLog').innerHTML=l.length?l.map(function(x){return '<div class="sa-lg"><b>'+esc(istText(x.t))+'</b><span>'+esc(x.m)+'</span></div>'}).join(''):'<p class="hint" style="margin:0">ഇതുവരെ ഒന്നുമില്ല (none yet)</p>'}
function remember(name,num){var r=jget(K.recent,[]);if(!Array.isArray(r))r=[];r=r.filter(function(x){return x.num!==num});r.unshift({name:name||'',num:num});jset(K.recent,r.slice(0,12))}
function uid(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function addMembers(list){var added=0,dup=0;list.forEach(function(x){if(squad.length>=MAX_SQUAD)return;if(squad.some(function(m){return m.num===x.num})){dup++;return}squad.push({id:uid(),name:x.name||'',num:x.num});remember(x.name,x.num);added++});saveSquad();return {added:added,dup:dup}}
function parseInput(nameV,numV){var single=normNum(numV);if(single)return {list:[{name:nameV,num:single}],bad:0};
  var parts=String(numV||'').split(/[\n,;]+/).map(function(s){return s.trim()}).filter(Boolean);var out=[],bad=0;
  parts.forEach(function(p){var n=normNum(p);if(n)out.push({name:parts.length===1?nameV:'',num:n});else bad++});return {list:out,bad:bad}}
function clearForm(){editId=null;$('#saName').value='';$('#saNum').value='';$('#saAdd').querySelector('span').textContent='ചേർക്കുക';$('#saCancel').style.display='none'}
function doAdd(){var nameV=$('#saName').value.trim(),numV=$('#saNum').value.trim();
  if(!numV){toast('⚠️ മൊബൈൽ നമ്പർ എഴുതുക (enter a number)');$('#saNum').focus();return}
  if(editId){var n=normNum(numV);if(!n){toast('⚠️ 10 അക്ക മൊബൈൽ നമ്പർ വേണം (valid 10-digit number)');return}
    if(squad.some(function(m){return m.num===n&&m.id!==editId})){toast('⚠️ ഈ നമ്പർ ഇതിനകം ഉണ്ട് (already in list)');return}
    squad.forEach(function(m){if(m.id===editId){m.name=nameV;m.num=n}});saveSquad();remember(nameV,n);clearForm();draw();toast('✓ മാറ്റി');return}
  var r=parseInput(nameV,numV);
  if(!r.list.length){toast('⚠️ 10 അക്ക മൊബൈൽ നമ്പർ വേണം (valid 10-digit number)');$('#saNum').focus();return}
  if(squad.length+r.list.length>MAX_SQUAD){toast('⚠️ പരമാവധി '+MAX_SQUAD+' പേർ');return}
  var res=addMembers(r.list);var hadName=!!nameV;$('#saName').value='';$('#saNum').value='';draw();
  var msg=res.added?'✓ '+res.added+' ചേർത്തു':'';if(res.dup)msg+=(msg?' · ':'')+res.dup+' നമ്പർ ഇതിനകം ഉണ്ട്';if(r.bad)msg+=(msg?' · ':'')+r.bad+' തെറ്റായ നമ്പർ';toast(msg||'—');
  (hadName?$('#saName'):$('#saNum')).focus()}
function open(){var a=document.querySelector('.view.active');if(a&&a.id!=='v-alert')from=a.id;
  var fresh=cur&&cur.t&&(Date.now()-cur.t<FRESH_MS)&&(!cur.ids||!cur.ids.length||cur.ids.length<squad.length);
  if(!fresh){newAlert(false)}else{$('#saText').value=cur.text||'';locState=cur.loc?'ok':'fail';}
  var w=who();$('#saWho').value=w.name;$('#saCirc').value=w.circ;$('#saWhoWrap').open=!w.name;
  go('v-alert');meta();draw();drawLog();$('#saTplEdit').value=tpls().join('\n');
  $('#saPick').style.display=(navigator.contacts&&navigator.contacts.select)?'':'none';
  if(fresh&&!cur.loc&&!cur.ids.length)fetchLoc()}
function go(id){if(window.__show){window.__show(id)}else{[].forEach.call(document.querySelectorAll('.view'),function(v){v.classList.toggle('active',v.id===id)});window.scrollTo(0,0)}}
function back(){var t=from;if(!t||t==='v-alert'||t==='v-loading')t='v-dash';if(!document.getElementById(t))t='v-login';go(t)}
function copyText(s){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s);
  return new Promise(function(res,rej){try{var t=document.createElement('textarea');t.value=s;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();var ok=document.execCommand('copy');t.remove();ok?res():rej()}catch(e){rej(e)}})}
function needMsg(){var m=buildMsg();if(!m){toast('⚠️ സന്ദേശം തിരഞ്ഞെടുക്കുക / എഴുതുക (pick or type a message)');$('#saText').focus()}return m}
function openWa(m,msg){window.open(waUrl(m,msg),'_blank','noopener')||(location.href=waUrl(m,msg))}
function wire(){
  document.addEventListener('click',function(e){var o=e.target.closest&&e.target.closest('[data-sa-open]');if(o){e.preventDefault();open()}},true);
  $('#saBack').onclick=back;
  $('#saText').addEventListener('input',function(){cur.text=this.value;saveCur();draw()});
  $('#saWho').addEventListener('input',function(){var w=jget(K.who,{});w.name=this.value;jset(K.who,w);draw()});
  $('#saCirc').addEventListener('input',function(){var w=jget(K.who,{});w.circ=this.value;jset(K.who,w);draw()});
  $('#saTpl').addEventListener('click',function(e){var b=e.target.closest('[data-sa-tpl]');if(!b)return;$('#saText').value=tpls()[+b.dataset.saTpl]||'';cur.text=$('#saText').value;saveCur();draw()});
  $('#saMeta').addEventListener('click',function(e){if(e.target.closest('[data-sa-loc]')){if(!cur.ids.length)fetchLoc()}});
  $('#saShare').onclick=function(){var m=needMsg();if(!m)return;
    Promise.resolve().then(function(){return navigator.share({text:m})}).then(function(){log(m);toast('✓ പങ്കിട്ടു')}).catch(function(err){if(err&&err.name==='AbortError')return;copyText(m).then(function(){toast('കോപ്പി ചെയ്തു – WhatsApp-ൽ paste ചെയ്യുക')},function(){})})};
  $('#saCopy').onclick=function(){var m=needMsg();if(!m)return;copyText(m).then(function(){log(m);toast('✓ കോപ്പി ചെയ്തു (copied)')},function(){toast('⚠️ കോപ്പി പറ്റിയില്ല')})};
  $('#saNew').onclick=function(){newAlert(false);draw();toast('പുതിയ അലർട്ട് – സമയം/ലൊക്കേഷൻ പുതുക്കി')};
  $('#saAdd').onclick=doAdd;$('#saCancel').onclick=function(){clearForm()};
  $('#saNum').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doAdd()}});
  $('#saName').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();$('#saNum').focus()}});
  $('#saRecent').addEventListener('click',function(e){var b=e.target.closest('[data-sa-rec]');if(!b)return;var r=jget(K.recent,[]).filter(function(x){return x.num===b.dataset.saRec})[0];if(r){addMembers([{name:r.name,num:r.num}]);draw()}});
  $('#saList').addEventListener('click',function(e){var t;
    if(t=e.target.closest('[data-sa-tick]')){var id=t.dataset.saTick;mark(id,ids().indexOf(id)<0);draw();return}
    if(t=e.target.closest('[data-sa-wa]')){var msg=buildMsg();if(!msg){e.preventDefault();needMsg();return}mark(t.dataset.saWa,true);log(msg);setTimeout(draw,50);return}
    if(t=e.target.closest('[data-sa-edit]')){var m=squad.filter(function(x){return x.id===t.dataset.saEdit})[0];if(!m)return;editId=m.id;$('#saName').value=m.name;$('#saNum').value=m.num.slice(2);$('#saAdd').querySelector('span').textContent='മാറ്റം സേവ്';$('#saCancel').style.display='';$('#saNum').focus();$('#saName').scrollIntoView({block:'center'});return}
    if(t=e.target.closest('[data-sa-del]')){squad=squad.filter(function(x){return x.id!==t.dataset.saDel});cur.ids=ids().filter(function(i){return i!==t.dataset.saDel});saveSquad();saveCur();if(editId===t.dataset.saDel)clearForm();draw()}});
  $('#saNext').onclick=function(){if(this.dataset.state==='done'){newAlert(false);draw();toast('പുതിയ അലർട്ട് തയ്യാർ');return}
    var msg=needMsg();if(!msg)return;var next=squad.filter(function(m){return ids().indexOf(m.id)<0})[0];if(!next)return;mark(next.id,true);log(msg);openWa(next,msg);setTimeout(draw,50)};
  $('#saReset').onclick=function(){cur.ids=[];saveCur();draw()};
  $('#saClear').onclick=function(){var q='പുതിയ ഡ്യൂട്ടി: ഇന്നത്തെ തിരുവനന്തപുരം നഗരസഭ/ സർക്കിൾ / സ്ക്വാഡ് തല അധികാരികൾ ലിസ്റ്റ് മായ്ക്കണോ? (Clear tonight\'s squad list?)';
    var ask=window.__ask?window.__ask(q,{danger:true,yes:'മായ്ക്കുക'}):Promise.resolve(window.confirm(q));
    Promise.resolve(ask).then(function(ok){if(!ok)return;squad=[];saveSquad();clearForm();cur.ids=[];saveCur();draw();toast('✓ ലിസ്റ്റ് മായ്ച്ചു – പുതിയ ഡ്യൂട്ടി')})};
  $('#saPick').onclick=function(){navigator.contacts.select(['name','tel'],{multiple:true}).then(function(cs){var list=[];cs.forEach(function(c){var nm=(c.name&&c.name[0]||'').slice(0,40);var n='';(c.tel||[]).some(function(t){n=normNum(t);return !!n});if(n)list.push({name:nm,num:n})});
    if(!list.length){toast('⚠️ നമ്പർ കിട്ടിയില്ല');return}var r=addMembers(list);draw();toast('✓ '+r.added+' ചേർത്തു'+(r.dup?' · '+r.dup+' ഇതിനകം ഉണ്ട്':''))}).catch(function(){})};
  $('#saTplSave').onclick=function(){var l=$('#saTplEdit').value.split('\n').map(function(s){return s.trim().slice(0,120)}).filter(Boolean).slice(0,12);jset(K.tpl,l.length?l:DEFAULT_TPL);$('#saTplEdit').value=tpls().join('\n');draw();toast('✓ സേവ് ചെയ്തു')};
  $('#saTplReset').onclick=function(){try{LS.removeItem(K.tpl)}catch(e){}$('#saTplEdit').value=tpls().join('\n');draw()};
  $('#saLogClr').onclick=function(){jset(K.log,[]);drawLog()};
  /* hide the header button while the alert screen is open */
  var v=$('#v-alert');if(window.MutationObserver&&v)new MutationObserver(function(){document.body.classList.toggle('sa-on',v.classList.contains('active'))}).observe(v,{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
window.__sa={normNum:normNum,maskNum:maskNum,buildMsg:function(){return buildMsg()},get squad(){return squad},get cur(){return cur},open:open,getLog:function(){return jget(K.log,[])},setLog:function(l){jset(K.log,Array.isArray(l)?l.slice(0,30):[])},K:K};
})();
