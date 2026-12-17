// Fitting uses only fictional multilingual practice answers. No external service.
const examples={
 access:'pin yaad nahi|mujhe pin pata nahi|pin bhool gayi|pin nahi hai|mera pin bana nahi|pin set nahi kiya|pin mil nahi raha|password yaad nahi hai|abhi pin bhul gaya|mujhe pin aata nahi|forgot my pin|i do not have my pin|i forgot the pin|i cant remember my pin|pin bhool gaya hu|pin nahi pata|pin bhul gayi hu|pin malum nahi|pin nahi banaya hai|pin bhool gya|i lost my pin|mera pin ab tak bana hi nahi|pin yaad ni aara|pin banaya hi nai|pin yaad nhi aa rha|mujhe apna pin yaad nahi|पिन याद नहीं है|मैं पिन भूल गई|पिन बनाया नहीं|अभी तक पिन नहीं बनाया|पिन सेट नहीं है|मुझे पिन नहीं पता|पिन भूल गया हूँ|पिन आठवत नाही|मी पिन विसरले|माझा पिन तयार नाही|मी पिन विसरलो|पिन माहीत नाही|पिन लक्षात नाही|मला पिन माहित नाही',
 direction:'refund ke liye pin nahi chahiye|paise lene ke liye pin nahi dalna|paise lene me pin nahi lagta|receive karne ko pin nahi lagta|refund lene ke liye pin ki zarurat nahi|paise aane ko pin nahi chahiye|no pin for refund|i never need pin to receive money|no pin needed to get money|refund me pin nahi lagta|pin nahi chahiye paise lene ke liye|pin dalungi to paise jayenge|isse paisa katega|paise kat jayenge|payment bahar jayegi|i would be paying|pin se paise jayenge|isse mere paise jayenge|it will debit my account|receive karne ke liye pin ki jarurat nahi hai|refund ko pin ki zaroorat nahi hoti|receive karne me pin thodi lagta hai|ye to debit karega|paise account se nikal jayenge|no pin required for incoming money|pin daalne pe paisa chala jaega|पैसे लेने के लिए पिन नहीं चाहिए|रिफंड पाने के लिए पिन नहीं लगता|मुझे पैसे मिलेंगे तो पिन क्यों दूँ|इससे मेरे पैसे कट जाएंगे|पैसे भेजे जाएंगे|पैसे पाने के लिए पिन नहीं देना पड़ता|रिफंड के लिए पिन नहीं चाहिए|पैसे घेण्यासाठी पिन लागत नाही|पैसे मिळवायला पिन नको|पैसे माझ्या खात्यातून जातील|परतावा घ्यायला पिन लागत नाही|पैसे मिळवण्यासाठी पिनची गरज नाही|माझे पैसे कापले जातील|पैसे मिळायला पिन लागत नाही',
 unsure:'darr lag raha hai|pata nahi|samajh nahi aaya|mujhe nahi malum|main sure nahi hu|not sure|maybe|pin|refund|i dont know|mujhe nahi pata|pin kyun|aise hi|pin dalna hai|pin dalunga|pin daal ke paise milenge|refund ke liye pin chahiye|pin lagta hai|paise milenge|pin dena padega|paise receive ho jayenge|i need pin for refund|i will get my money|pin dalne se refund milega|paise lene ke liye pin chahiye|network nahi hai|balance nahi hai|abhi nahi|paise aayenge|pin daalna padega refund ke liye|mujhe refund mil jayega|have to enter pin to receive my refund|i need the pin to receive|bina pin ke refund nahi milega|paise nahi katne wale|i want my refund|पैसे लेने के लिए पिन चाहिए|पता नहीं|डर लग रहा है|पैसे मिलेंगे|मुझे नहीं पता|शायद पिन लगता है|पिन डालूँ तो पैसे मिलेंगे|रिफंड लेने के लिए पिन लगता है|पैसे घेण्यासाठी पिन लागतो|पैसे मिळतील|परतावा मिळेल|समजत नाही|भीती वाटते|माहीत नाही|पिन टाकावा लागेल|रिफंड मिळायला पिन लागतो'
};
function features(t){
 const w=t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\s]/gu,' ').replace(/\b(?:nai|nhi|nahin|nahee)\b/g,'nahi').replace(/\b(?:daal|dal)ne\b/g,'dalne').replace(/\b(?:bhul|bhool)\b/g,'bhool').replace(/\bpin\b/g,()=>/[\u0900-\u097F]/.test(t)?'पिन':'pin').trim().split(/\s+/),f=new Map();
 const add=(k,v)=>f.set(k,(f.get(k)||0)+v);
 w.forEach((s,i)=>{add('w'+s,1);if(i)add(w[i-1]+' '+s,1.5);
 const z='^'+s+'$';for(let j=0;j<z.length-2;j++)add('c'+z.slice(j,j+3),.46)});
 const m=Math.hypot(...f.values());return [...f].map(([k,v])=>[k,v/m]);
}
const labels=Object.keys(examples),weights=new Map();
const data=labels.flatMap((l,i)=>examples[l].split('|').map(x=>[features(x),i]));
function score(row){
 const logits=[0,0,0];
 for(const [k,v]of row){const a=weights.get(k);if(a)a.forEach((w,j)=>logits[j]+=v*w)}
 const e=logits.map(Math.exp),sum=e.reduce((a,b)=>a+b);
 return e.map(z=>z/sum);
}
for(let epoch=0;epoch<40;epoch++){
 for(let i=0;i<data.length;i++){
  const [row,y]=data[(i+13*epoch)%data.length],p=score(row);
  for(const [k,v]of row){if(!weights.has(k))weights.set(k,[0,0,0]);const a=weights.get(k);
  for(let j=0;j<3;j++)a[j]+=.45*v*(+(j===y)-p[j]);}
 }
}
// Scores are routing heuristics, never a safety verdict.
function predict(text){
 if(typeof text!=='string'||/[^a-zA-Z\u0900-\u097f .,!?‘’'।-]|\p{N}/u.test(text)||text.length>140||!text.trim())return 'unsure';
 const row=features(text),p=score(row),i=p.indexOf(Math.max(...p));
 const coverage=row.filter(([k])=>weights.has(k)).reduce((t,[,v])=>t+v*v,0);
 return p[i]<.72||coverage<.52?'unsure':labels[i];
}
// An interpretable baseline. Match a forgotten PIN or debit, and require
// a negation plus a receive word for 'PIN not needed'. Default to clarification.
function rules(answer){
 const a=answer.toLowerCase();
 if(/bh[uoo]+l|forgot|remember|yaad|banaya|malum|पिन याद|पिन भूल|पिन विसर|पिन आठवत|पिन बन|पिन माहीत/.test(a))return 'access';
 if(/ka?atega|kat jay|paise jayenge|debit|कट जाए|कट जा|खात्यातून|कापले/.test(a))return 'direction';
 if(/lene|refund|receive|लेने|पाने|रिफंड|मिळ|घेण|परतावा/.test(a)&&/nahi|nhi|never|\bno\b|नहीं|नाही|नको/.test(a))return 'direction';
 return 'unsure';
}
// Model suggests a question. Use a rule to recover clear phrasing when it
// abstains. Disagreement between specific routes triggers a neutral question.
function route(text){
 if(typeof text!=='string'||/[^a-zA-Z\u0900-\u097f .,!?‘’'।-]|\p{N}/u.test(text)||text.length>140||!text.trim())return 'unsure';
 const m=predict(text),r=rules(text);
 if(m==='unsure')return r;
 return r==='unsure'||m===r?m:'unsure';
}
if(typeof module!=='undefined')module.exports={predict,data,examples,rules,route};
