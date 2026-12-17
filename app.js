'use strict';
const $=id=>document.getElementById(id);
const drawings={
 sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',
 shield:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6z M8 12l3 3 5-6',
 arrow:'M4 12h16m-6-6 6 6-6 6', phone:'M4 3h4l2 6-3 2q2 4 6 6l2-3 6 2v4q0 2-3 2A18 18 0 0 1 2 6q0-3 2-3Z',
 replay:'M3 12a9 9 0 1 0 3-7l-3 3 M3 2v6h6',
 check:'M5 12l5 5 9-10',shop:'M4 11v10h16V11 M2 9l3-6h14l3 6q-2 5-7 1-3 4-6 0-5 4-7-1z M10 21v-6h4v6',
 chat:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z M8 9h8 M8 13h5',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8'
};
const icon=s=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+drawings[s]+'"/></svg>';
let trace=null;
let lang=0,stage=0,firstTap=0,draft='',selected=null,order=[],pos=0,scoreFinal=0,misses=new Set(),version=0,rec,utterance,reading=false;
const tr=(s,i=lang)=>s.split('|')[i]??s;
const tx=(key,i=lang)=>tr(copy[key],i);
const alt=()=>lang===2?'mr-IN':'hi-IN';
const activeTask=()=>tasks[order[pos]];
const paths=()=>firstTap?examplesNext:examplesStop;
function scene(name,head,body){
 const phone=name==='phone';
 const wave=phone?'<span class="wave" aria-hidden="true">'+[4,10,6,15,23,12,5,11,19,9,14,6,3].map((h,i)=>'<i style="height:'+h+'px;animation-delay:-'+(i*83)+'ms"></i>').join('')+'</span>':'';
 return '<section class="scene'+(phone?' call':'')+'"><div class="person"><span class="icon">'+icon(name)+'</span>'+head+wave+'</div><strong>'+body+'</strong></section>'
}
function buttons(arr,index){return '<div class="choices">'+arr.map((s,i)=>'<button class="choice '+(selected===null?'':i===index?'correct':i===selected?'chosen':'')+'" data-i="'+i+'" '+(selected===null?'':'disabled')+'><span class="letter">'+(selected!==null&&i===index?icon('check'):String.fromCharCode(i+65))+'</span>'+tr(s)+'</button>').join('')+'</div>'}
const go=(key='go')=>'<button id="go" class="cta">'+tx(key)+icon('arrow')+'</button>';
function title(task){return task[5]||stage===4?(stage===2?tx('guide'):stage===3?tx('shop'):tx('independent')):tx('tryagain')}
function explain(l){
 if(stage!==2||pos!==0||!trace)return '';
 const rows=trace.map((id,i)=>'<div class="whyrow"><b>'+['Rules','ML','Saathi'][i]+'</b><span>'+tr(tasks[id][0],l)+'</span></div>').join('');
 return '<details><summary>'+tx('how',l)+'</summary><p>'+tx('logic',l)+'</p>'+rows+'</details>';
}
function body(l=lang){
 const v=s=>tr(s,l),w=k=>tx(k,l);
 if(stage===0)return '<h1>'+w('start')+'</h1><p>'+w('story')+'</p>'+scene('phone',w('caller'),w('quote'))+'<h3>'+w('decide')+'</h3>'+buttons(first.map(v));
 if(stage===1)return '<h1>'+w('why')+'</h1><p>'+w('choice')+' · '+v(first[firstTap])+'</p><p>'+w('expl')+'</p><textarea rows="2" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="140" id="txt" aria-label="'+w('why')+'" placeholder="'+w('placeholder')+'"></textarea><div id="alert" role="status"></div><button id="mic" hidden>'+icon('mic')+w('voiceMode')+'</button><h3 class="small">'+w('samples')+'</h3><div class="samples">'+paths().map((s,i)=>'<button class="chip" data-eg="'+i+'">'+v(s)+'</button>').join('')+'</div>'+go();
 if(stage===5)return '<h1>'+w('result')+'</h1><p>'+w('noPay')+'</p>'+scene('check',w('done'),scoreFinal+' / 2')+'<h3>'+w('hint')+'</h3><p>'+v(receive)+'</p>'+(misses.has(verify)?'<p>'+v(verify)+'</p>':'')+'<p>'+v(wait)+'</p>'+go('another')+'<details><summary>'+w('how')+'</summary><p>'+w('logic')+'</p></details>';
 const t=activeTask(),ok=selected===t[3];
 return '<div class="tag">'+title(t)+'</div><h1>'+v(t[0])+'</h1>'+scene(stage===3?'shop':'chat',stage===3||order[pos]==='final1'?v(phases[3]):w('practice'),v(t[1]))+'<h3>'+v(['buy','name2','final1'].includes(order[pos])?'Sahi naam aur rakam chunein|सही नाम और रकम चुनें|योग्य नाव आणि रक्कम निवडा':stage===2?'Jawab chunein|जवाब चुनें|उत्तर निवडा':promptPay)+'</h3>'+buttons(t[2].map(v),t[3])+(selected===null?'':'<div class="note '+(ok?'':'warn')+'" tabindex="-1" role="status" id="feedback"><b>'+w(ok?'good':'revise')+'</b><p>'+v(t[4])+'</p></div>'+go())+explain(l);
}
function voiceLabel(){ $('listen').innerHTML=icon('sound')+tx(reading?'silence':'listen') }
function stopAudio(){
 if(rec){rec.onend=rec.onerror=rec.onresult=null;rec.abort();rec=null}
 if(utterance){utterance.onend=utterance.onerror=null;window.speechSynthesis?.cancel();utterance=null}
 reading=false;voiceLabel();
}
function read(){
 const was=reading;
 stopAudio();$('speechmsg').textContent='';
 if($('mic'))$('mic').innerHTML=icon('mic')+tx('voiceMode');
 if(was)return;
 const speech=window.speechSynthesis;
 const fail=()=>{$('speechmsg').textContent=tx('voiceFail');reading=false;voiceLabel()};
 if(!speech||!window.SpeechSynthesisUtterance)return fail();
 const language=alt(),voices=speech.getVoices();
 const voice=voices.find(v=>v.lang.toLowerCase().startsWith(language.slice(0,2))&&v.localService);
 if(!voice)return fail();
 // Only pronounce scripted content. Never read the typed explanation aloud.
 const div=document.createElement('div');
 div.innerHTML=body(lang===2?2:1);
 div.querySelectorAll('svg,details,.letter,.cta,#mic,.tag').forEach(n=>n.remove());
 const words=Array.from(div.querySelectorAll('h1,p,strong,h3,button,b')).map(n=>n.textContent).join('. ');
 const u=new SpeechSynthesisUtterance(words.replace(/₹(\d+)/g,lang===2?'$1 रुपये':'$1 रुपये'));
 u.lang=language;u.rate=.9;u.voice=voice;utterance=u;reading=true;voiceLabel();
 u.onend=()=>{reading=false;voiceLabel()};u.onerror=fail;
 try{speech.speak(u)}catch{fail()}
}
function update(value){
 if(/[^a-zA-Z\u0900-\u097f .,!?‘’'।-]|\p{N}/u.test(value)){
  $('alert').textContent=tx('number');value='';
 }else $('alert').textContent='';
 draft=value.slice(0,140);if($('txt').value!==draft)$('txt').value=draft;
 $('go').disabled=!/[\p{L}]/u.test(draft);
}
function setupMic(){
 if(location.protocol!=="https:"||!window.isSecureContext)return;
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Engine||!('processLocally' in Engine.prototype)||!Engine.available)return;
 const v=version;
 const mic=$('mic');mic.hidden=false;
 mic.onclick=async ()=>{
  try{
   if(!rec){
    mic.disabled=true;
    const result=await Engine.available({langs:[alt()],processLocally:true});
    if(version!==v)return;
    mic.disabled=false;
    if(result!=='available'){
     mic.hidden=true;
     $('alert').textContent=tx('noMic');
     return;
    }
   }
   if(rec){stopAudio();mic.innerHTML=icon('mic')+tx('voiceMode');return}
   stopAudio();
   try{
    const r=rec=new Engine();r.lang=alt();r.processLocally=true;
    if(!r.processLocally)return;
    r.onresult=e=>update(e.results[0][0].transcript);
    r.onend=()=>{mic.innerHTML=icon('mic')+tx('voiceMode');rec=null};
    r.onerror=()=>{$('alert').textContent=tx('noMic')};
    r.start();mic.textContent=tx('active');
   }catch{$('alert').textContent=tx('noMic')}
  }catch{
   if(version===v){mic.hidden=true;$('alert').textContent=tx('noMic')}
  }
 };
}
function advance(){
 if(stage===5)return reset();
 if(stage===1){
  if(!draft.trim())return;
  const path=route(draft);trace=[rules(draft),predict(draft),path];draft='';
  order=[path,'amount','buy','pending','final1','final2'];pos=0;
 }else pos++;
 selected=null;
 const id=order[pos];
 stage=!id?5:id.startsWith('final')?4:pos===0||id==='refund2'?2:3;
 render();
}
function choose(i){
 if(selected!==null)return;
 if(stage===0){firstTap=i;stage=1;render();return}
 const t=activeTask();selected=i;
 if(i!==t[3]){
  misses.add(t[4]);
  if(t[5])order.splice(pos+1,0,t[5]);
 }else if(stage===4)scoreFinal++;
 render();
}
function render(focus=true){
 version++;stopAudio();$('speechmsg').textContent='';
 document.documentElement.lang=['hi-Latn','hi','mr'][lang];
 $('reset').innerHTML=icon('replay')+'<span> '+tx('reset')+'</span>';$('reset').setAttribute('aria-label',tx('reset'));
 $('mode').innerHTML=icon('shield')+tx('practice');
 $('side').innerHTML='<div class="eyebrow">'+(stage+1)+' / 6 &nbsp; · &nbsp; '+tr(phases[stage])+'</div><div id="progress">'+phases.map((_,i)=>'<span class="'+(i<=stage?'on':'')+'"></span>').join('')+'</div><h2>'+tx('intro')+'</h2><p>'+tx('desc')+'</p><ol>'+phases.map((s,i)=>'<li class="'+(i===stage?'on':i<stage?'past':'')+'"><span>'+(i<stage?icon('check'):i+1)+'</span>'+tr(s)+'</li>').join('')+'</ol><div class="safety">'+icon('shield')+tx('privacy')+'</div>';
 $('panel').innerHTML=body();compareTriggers();
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>choose(+b.dataset.i));
 if(stage===1){
  $('txt').oninput=e=>{if(!e.isComposing)update(e.target.value)};
  $('txt').oncompositionend=e=>update(e.target.value);
  document.querySelectorAll('[data-eg]').forEach(b=>b.onclick=()=>{update(tr(paths()[+b.dataset.eg]));$('go').focus()});
  update(draft);setupMic();
 }
 if($('go'))$('go').onclick=advance;
 if(focus){
  const e=$('feedback')||document.querySelector('h1');e.tabIndex=-1;e.focus({preventScroll:true});
  if($('feedback'))$('go').scrollIntoView({block:'nearest'});else window.scrollTo(0,0);
 }
}
function reset(){trace=null;stage=firstTap=pos=scoreFinal=0;order=[];selected=null;draft='';misses.clear();render()}
$('lang').onchange=e=>{lang=+e.target.value;render(false)};
$('reset').onclick=reset;$('listen').onclick=read;
window.addEventListener('pagehide',stopAudio);
$('movie').hidden=location.protocol!=='https:';
window.speechSynthesis?.getVoices();setupComparison();render(false);openFromLink();
