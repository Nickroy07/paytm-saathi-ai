const {predict,data,examples,rules,route}=require('./coach');
const tests={
 access:['mera pin yaad nahi hai','main toh pin bhool gaya','abhi tak pin nahi banaya','pin bhul gyi','i forgot my pin','mujhe mera pin malum nahi','mera pin set hi nahi hua','pin yaad nai aa raha'],
 direction:['paise lene ke liye pin nahi chahiye','refund lene ko pin nahi lagta','pin dalne se mere paise jayenge','i need no pin to receive money','ye toh paise kaatega','pin daala toh paisa katega','paise lene me pin ki jarurat nahi','refund ke liye pin nahi lagta'],
 unsure:['kya karu','shayad paisa aayega','pin daalne se paise aayenge','pin do toh refund aata hai','i would receive money','samajh nhi aa raha','i think i must enter pin to receive money','paise lene ko pin lagta hai']
};
const native={
 access:['मुझे मेरा पिन याद नहीं','मैं अपना पिन भूल गया','अभी पिन सेट नहीं किया है','मेरा पिन बना ही नहीं','मला माझा पिन आठवत नाही','अजून पिन तयार केला नाही','मी माझा पिन विसरलोय','माझा पिन लक्षात नाही'],
 direction:['पैसे पाने को पिन नहीं लगता','रिफंड लेने को पिन नहीं चाहिए','मेरे ही पैसे कट जाएंगे','पिन डालने से पैसे चले जाएँगे','पैसे घ्यायला पिन लागत नाही','माझ्या खात्यातून पैसे जातील','परतावा मिळायला पिन नको','पैसे येण्यासाठी पिनची गरज नाही'],
 unsure:['अभी नहीं करूंगी','पिन डालने पर रिफंड मिलेगा','मुझे डर लग रहा है','पिन लगाना होगा','पिन टाकला की पैसे मिळतील','माहित नाही','जरा भीती वाटते','मला पैसे परत मिळतील']
};
const assert=require('node:assert/strict');
const train=Object.values(examples).flatMap(e=>e.split('|'));
console.log('Authored training phrases',train.length);
for(const [name,set]of Object.entries({roman:tests,devanagari:native})){
 for(const fn of [rules,predict,route]){
  let matched=0,total=0,abstain=0,wrongRoute=0;
  for(const [expected,items]of Object.entries(set))for(const t of items){
   assert(!train.includes(t));total++;
   const routed=fn(t);
   if(routed===expected)matched++;
   else if(routed==='unsure')abstain++;
   else {wrongRoute++;console.log('Wrong route',t,'=>',routed)}
  }
  console.log(name,fn.name,{total,matched,abstain,wrongRoute});
 }
}
for(const s of ['1234','९८७६','₹50','example@upi',' ', 'abc'.repeat(70)])assert.equal(predict(s),'unsure');
for(const s of ['Mera PIN yaad nahi hai','मुझे पिन याद नहीं है','माझा पिन आठवत नाही'])assert.equal(predict(s),'access');
for(const s of ['Refund lene ke liye PIN nahi lagta','पैसे लेने के लिए पिन नहीं चाहिए','पैसे घ्यायला पिन लागत नाही'])assert.equal(predict(s),'direction');
