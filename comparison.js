// A self-contained comparison of the same decision with two explanations.
// All prompts are authored fixtures. Compute both routes at runtime.
const pair=[
 'Mera PIN set hi nahi hua|अभी पिन सेट नहीं किया है|माझा पिन लक्षात नाही',
 'Refund lene ke liye PIN nahi lagta|पैसे लेने के लिए पिन नहीं चाहिए|पैसे घ्यायला पिन लागत नाही'
];
function compareTriggers(){
 const open=$('compare');
 open.hidden=stage!==0;
 open.innerHTML=icon('chat')+tr('Saathi AI kaise kaam karta hai?|साथी एआई कैसे काम करता है?|साथी एआय कसे काम करते?');
}
function compareReasons(){
 if(stage!==0||$('comparison').open)return;
 stopAudio();
 const dialog=$('comparison');
 const question=tr('Saathi ka sawaal|साथी का सवाल|साथीचा प्रश्न');
 const cards=pair.map((sample,i)=>{
  const example=tr(sample),k=route(example);
  return '<article><div class="remark"><span class="letter">'+(i?'B':'A')+'</span>“'+example+'”</div>'+
    '<span class="small">'+question+'</span><strong>'+tr(tasks[k][0])+'</strong>'+
    '<button class="cta path" data-path="'+i+'">'+tr('Yeh try karein|इसे आज़माएँ|हे करून पाहा')+icon('arrow')+'</button></article>';
 }).join('');
 dialog.innerHTML='<div class="row"><b class="pill">Saathi AI</b><button id="closeComparison">'+tr('Band karein|बंद करें|बंद करा')+' ×</button></div>'+
 '<h2 id="pairTitle">'+tr('Dono ne call kaata. Kyun?|दोनों ने फ़ोन काटा। क्यों?|दोघांनी फोन ठेवला. का?')+'</h2>'+
 '<p>'+tr('Ek hi ₹500 refund call, do alag wajah. Saathi har wajah ke liye agla sawaal chunta hai.|एक ही ₹500 का रिफ़ंड कॉल, दो अलग वजह। साथी हर वजह के लिए अगला सवाल चुनता है।|₹500 परत मिळण्याचा एकच फोन, दोन वेगळी कारणे. साथी प्रत्येक कारणासाठी पुढचा प्रश्न निवडते.')+'</p>'+
 '<div class="pair">'+cards+'</div><p class="small">'+tx('logic')+'</p>';
 $('closeComparison').onclick=()=>dialog.close();
 dialog.querySelectorAll('[data-path]').forEach(btn=>btn.onclick=()=>{
  draft=tr(pair[Number(btn.dataset.path)]);
  dialog.close();firstTap=0;stage=1;advance();
 });
 dialog.showModal();
}
function openFromLink(){if(location.hash==='#compare')compareReasons()}
function setupComparison(){
$('comparison').onclose=()=>{
 if(location.hash==='#compare')history.replaceState(null,'',location.pathname+location.search);
};
$('compare').onclick=compareReasons;
window.addEventListener('hashchange',openFromLink);
}
