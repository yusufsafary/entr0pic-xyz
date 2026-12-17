(function(){
"use strict";
var menuBtn=document.getElementById('menuBtn'),panel=document.getElementById('menuPanel');
if(menuBtn&&panel){menuBtn.addEventListener('click',function(){var open=panel.classList.toggle('open');menuBtn.setAttribute('aria-expanded',open?'true':'false');menuBtn.textContent=open?'Close':'Menu';});}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12}):null;
document.querySelectorAll('.reveal').forEach(function(el){if(io)io.observe(el);else el.classList.add('in');});
function hash(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1103515245)+12345)>>>0;return s/4294967296;};}
var CLASSES=window.CLASSES||[],CHANNELS=window.CHANNELS||[],TRAITS=window.TRAITS||{};
function classFor(r){var v=r(),acc=0;for(var i=0;i<CLASSES.length;i++){acc+=CLASSES[i].size/3333;if(v<acc)return CLASSES[i];}return CLASSES[CLASSES.length-1];}
function channelForSerial(serial){var acc=0;for(var i=0;i<CHANNELS.length;i++){acc+=CHANNELS[i].size;if(serial<=acc)return CHANNELS[i];}return CHANNELS[CHANNELS.length-1];}
function pick(r,arr){return arr[Math.floor(r()*arr.length)];}
function agentFromSeed(seed){
 var r=rng(seed);
 var serial=1+Math.floor(r()*3333);
 var cls=classFor(r);
 var ch=channelForSerial(serial);
 return {serial:serial,cls:cls,ch:ch,core:pick(r,TRAITS.core),glitch:pick(r,TRAITS.glitch),voice:pick(r,TRAITS.voice),antenna:pick(r,TRAITS.antenna),mood:pick(r,TRAITS.mood),power:40+Math.floor(r()*60)};
}
/* channel map */
var detail=document.getElementById('chanDetail');
function showChannel(ch,btn){
 document.querySelectorAll('.chan').forEach(function(b){b.classList.toggle('on',b===btn);});
 if(!detail)return;
 detail.innerHTML='<h3>Channel '+String(ch.n).padStart(2,'0')+' · '+ch.name+'</h3><p>'+ch.desc+'</p>'+
 '<div class="meta-row"><div><b>'+ch.size.toLocaleString('en-US')+'</b><span>Agent slots</span></div>'+
 '<div><b>'+ch.band+'</b><span>Signal band</span></div>'+
 '<div><b>'+ch.duty+'</b><span>Agent duty</span></div>'+
 '<div><b>Mint soon</b><span>Status</span></div></div>';
}
document.querySelectorAll('.chan').forEach(function(btn){
 btn.addEventListener('click',function(){
  var ch=CHANNELS[parseInt(btn.getAttribute('data-chan'),10)-1];
  if(ch)showChannel(ch,btn);
 });
});
if(detail&&CHANNELS.length){var first=document.querySelector('.chan');showChannel(CHANNELS[0],first);}
/* checker */
var form=document.getElementById('checkerForm');
if(form){
 form.addEventListener('submit',function(ev){
  ev.preventDefault();
  var v=document.getElementById('walletInput').value.trim();
  var out=document.getElementById('checkerOut');
  if(!/^0x[0-9a-fA-F]{40}$/.test(v)){out.innerHTML='<span class="tag">Invalid address</span><h3>Check format</h3><p>Enter a full wallet address beginning 0x, followed by 40 hex characters.</p>';return;}
  var a=agentFromSeed(hash(v.toLowerCase()));
  var summary='ENTR0PIC preview agent #'+a.serial+' · '+a.cls.name+' · Channel '+a.ch.n+' '+a.ch.name+' · Power '+a.power+' · Preview only, no seat promised · entr0pic.xyz';
  out.innerHTML='<span class="tag">Preview only · No seat promised</span>'+
  '<h3>Agent #'+a.serial+' · '+a.cls.name+'</h3>'+
  '<p>Channel '+a.ch.n+' '+a.ch.name+' reads '+a.ch.band.toLowerCase()+' signal. Whitelist allocation follows $TR0PIC holdings at launch.</p>'+
  '<div class="trait-row">'+
  '<div><span>Core</span><b>'+a.core+'</b></div>'+
  '<div><span>Glitch pattern</span><b>'+a.glitch+'</b></div>'+
  '<div><span>Voice</span><b>'+a.voice+'</b></div>'+
  '<div><span>Antenna</span><b>'+a.antenna+'</b></div>'+
  '<div><span>Mood</span><b>'+a.mood+'</b></div>'+
  '<div><span>Signal power</span><b>'+a.power+' / 100</b></div></div>'+
  '<button type="button" class="copy-btn" id="copySummary">Copy summary</button>';
  var cb=document.getElementById('copySummary');
  cb.addEventListener('click',function(){
   function done(){cb.textContent='Copied';setTimeout(function(){cb.textContent='Copy summary';},1600);}
   if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(summary).then(done).catch(done);}else done();
  });
 });
}
/* WL calculator */
var bal=document.getElementById('calcBalance'),thr=document.getElementById('calcThreshold'),seats=document.getElementById('calcSeats');
function calc(){
 if(!bal)return;
 var b=parseFloat(bal.value),t=parseFloat(thr.value),s=parseFloat(seats.value);
 document.getElementById('calcBalanceVal').textContent=b.toLocaleString('en-US');
 document.getElementById('calcThresholdVal').textContent=t.toLocaleString('en-US');
 document.getElementById('calcSeatsVal').textContent=s.toLocaleString('en-US');
 var alloc=t>0?Math.min(s,Math.floor(b/t)):0;
 document.getElementById('calcOut').innerHTML='<span class="tag">Planning arithmetic</span><h3>'+alloc+' free WL mint'+(alloc===1?'':'s')+'</h3><p>Balance divided by threshold, capped by seat count. Final threshold publishes before launch. No price is quoted here.</p>';
}
[bal,thr,seats].forEach(function(el){if(el)el.addEventListener('input',calc);});
calc();
/* registry */
var regGrid=document.getElementById('regGrid');
if(regGrid){
 var shown=48,filtered=[];
 var all=[];
 for(var i=1;i<=3333;i++){all.push(agentFromSeed(hash('entr0pic-'+i)));}
 all.forEach(function(a,idx){a.serial=idx+1;a.ch=channelForSerial(idx+1);});
 var voxColors=['#245c26','#3d8a35','#79b83a','#c8ff1e','#17351a','#ff4a2d','#ece4cf'];
 function vox(a){
  var r=rng(hash('vox-'+a.serial)),cells='';
  for(var j=0;j<18;j++){var c=r()<.42?voxColors[Math.floor(r()*voxColors.length)]:'#ece4cf';cells+='<i style="background:'+c+'"></i>';}
  return '<div class="vox" aria-hidden="true">'+cells+'</div>';
 }
 function render(){
  var q=(document.getElementById('regSearch').value||'').toLowerCase().trim();
  var fc=document.getElementById('regClass').value;
  var fh=document.getElementById('regChannel').value;
  var sort=document.getElementById('regSort').value;
  filtered=all.filter(function(a){
   if(fc&&a.cls.name!==fc)return false;
   if(fh&&String(a.ch.n)!==fh)return false;
   if(q){var hay=(a.serial+' '+a.cls.name+' '+a.ch.name+' '+a.core+' '+a.glitch+' '+a.mood).toLowerCase();if(hay.indexOf(q)<0)return false;}
   return true;
  });
  if(sort==='power')filtered.sort(function(x,y){return y.power-x.power;});
  else if(sort==='channel')filtered.sort(function(x,y){return x.ch.n-y.ch.n||x.serial-y.serial;});
  else filtered.sort(function(x,y){return x.serial-y.serial;});
  document.getElementById('regCount').textContent=filtered.length.toLocaleString('en-US')+' of 3,333 serial slots · 0 minted';
  regGrid.innerHTML=filtered.slice(0,shown).map(function(a){
   return '<article class="reg-card">'+vox(a)+'<b>Agent #'+a.serial+'</b><span>'+a.cls.name+' · Channel '+a.ch.n+' '+a.ch.name+'</span><span class="pow">Power '+a.power+'</span></article>';
  }).join('')||'<p>No serial matches. Clear search or filters.</p>';
  document.getElementById('regMore').style.display=filtered.length>shown?'inline-flex':'none';
 }
 ['regSearch','regClass','regChannel','regSort'].forEach(function(id){
  var el=document.getElementById(id);
  el.addEventListener('input',function(){shown=48;render();});
  el.addEventListener('change',function(){shown=48;render();});
 });
 document.getElementById('regMore').addEventListener('click',function(){shown+=48;render();});
 render();
}
/* swap imitation checker */
var swapForm=document.getElementById('swapForm');
if(swapForm){
 swapForm.addEventListener('submit',function(ev){
  ev.preventDefault();
  var v=document.getElementById('swapInput').value.trim();
  var out=document.getElementById('swapOut');
  if(!/^0x[0-9a-fA-F]{40}$/.test(v)){out.innerHTML='<span class="tag">Invalid address</span><h3>Check format</h3><p>Enter a full contract address beginning 0x.</p>';return;}
  out.innerHTML='<span class="tag">Pool soon</span><h3>Not official $TR0PIC</h3><p>No official pool exists yet. Any token using $TR0PIC name today is imitation. Official contract publishes here and via Clanker at launch.</p>';
 });
}
})();
