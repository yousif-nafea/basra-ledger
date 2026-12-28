import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,sendPasswordResetEmail,signOut} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,setDoc,updateDoc,deleteDoc,onSnapshot,getDocsFromServer,writeBatch,waitForPendingWrites,terminate,clearIndexedDbPersistence} from 'firebase/firestore';
import {xlsx} from './xlsx.js';

// إعدادات عامة مو سرية. الحماية بقوانين Firestore وبالباسورد.
const app=initializeApp({apiKey:'AIzaSyD-5ogR8c-XUA4DzuOjER3RlGgrb_aMQSA',authDomain:'basra-ledger.firebaseapp.com',projectId:'basra-ledger',storageBucket:'basra-ledger.firebasestorage.app',messagingSenderId:'649530487477',appId:'1:649530487477:web:da2c7f196f6c2bb32e44fc'});
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});
const fs=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
const $=i=>document.getElementById(i),COLL=['ledger','clients','services','spendItems','payees'];

// الكتابة تنحفظ بالموبايل فوراً وتنرفع من يجي النت، فما نعلّق زر الحفظ
const soon=p=>Promise.race([p,new Promise(r=>setTimeout(r,4000))]);
const wrap=r=>({set:d=>soon(setDoc(r,d)),update:d=>soon(updateDoc(r,d)),delete:()=>soon(deleteDoc(r))});
const waiting=new Set();
const db={doc:p=>wrap(doc(fs,p)),collection:n=>({
 doc:id=>wrap(id?doc(fs,n,id):doc(collection(fs,n))),
 onSnapshot:(ok,bad)=>onSnapshot(collection(fs,n),{includeMetadataChanges:true},s=>{
  s.metadata.hasPendingWrites?waiting.add(n):waiting.delete(n);pend();ok(s)},bad)})};
let pt;function pend(){clearTimeout(pt);if(!waiting.size)$('pend').hidden=true;else pt=setTimeout(()=>$('pend').hidden=false,3000)}

const say=(m,good)=>{$('lmsg').textContent=m||'';$('lmsg').className=good?'good':'';$('lmsg').hidden=!m};
const why=e=>({'auth/invalid-credential':'الإيميل أو الباسورد غلط.','auth/wrong-password':'الإيميل أو الباسورد غلط.','auth/user-not-found':'الإيميل أو الباسورد غلط.','auth/invalid-email':'الإيميل مكتوب غلط.','auth/missing-email':'اكتب الإيميل أول.','auth/too-many-requests':'محاولات هواي. انتظر شوية وجرب.','auth/network-request-failed':'ماكو نت، أو النت ضعيف. جرب مرة ثانية.'}[e?.code]||'ما كدرت أدخلك. جرب مرة ثانية.');
let started=false;
onAuthStateChanged(auth,u=>{$('boot').hidden=true;$('login').hidden=!!u;$('app').hidden=!u;
 if(u&&!started){started=true;window.startLedger(db)}});
$('lf').onsubmit=async e=>{e.preventDefault();const b=$('lgo');
 if(!$('email').value.trim()||!$('pass').value)return say('اكتب الإيميل والباسورد.');
 b.disabled=true;say('');
 try{await signInWithEmailAndPassword(auth,$('email').value.trim(),$('pass').value);$('pass').value=''}catch(x){say(why(x))}finally{b.disabled=false}};
$('forgot').onclick=async()=>{try{await sendPasswordResetEmail(auth,$('email').value.trim());say('إذا الإيميل صحيح، يوصلك رابط تغيير الباسورد. شوف الـSpam هم.',true)}catch(x){say(why(x))}};

const tell=m=>{$('tmsg').textContent=m;$('tmsg').hidden=!m};
$('logout').onclick=async()=>{
 if(waiting.size&&!confirm('أكو شغل بعده ما انرفع، وإذا طلعت هسه يضيع. تطلع؟'))return;
 try{await signOut(auth);await terminate(fs);await clearIndexedDbPersistence(fs)}catch{}location.reload()};

const CUR={USD:'دولار',IQD:'دينار',CNY:'يوان'},num=v=>Number(v)||0;
$('excel').onclick=async()=>{const rows=window.ledgerRows?.();
 if(!rows)return tell('الحسابات بعدها ما انفتحت، جرب بعد شوية.');
 const s=[...rows].sort((a,b)=>String(b.date).localeCompare(String(a.date))||num(b.ts)-num(a.ts)),jobs=s.filter(r=>r.kind!=='out'),out=s.filter(r=>r.kind==='out'),c=r=>CUR[r.cur]||CUR.USD;
 const g=new Map();for(const r of jobs)if(!r.paid){const k=r.name.toLowerCase()+'|'+c(r);const o=g.get(k)||[r.name,0,c(r)];o[1]+=num(r.price);g.set(k,o)}
 const P=window.ledgerProfit();
 const bytes=xlsx([
  {name:'الشغل',widths:[13,26,24,14,10,16,10,14,16],rows:[['التاريخ','الزبون','الشغلة','السعر','العملة','المكان','الحالة','تاريخ الدفع','التحويل'],...jobs.map(r=>[r.date,r.name,r.work,num(r.price),c(r),({in:'داخل العراق',out:'خارج العراق'})[r.place]||'',r.paid?'دفع':'ما دفع',r.paidAt||'',r.via||''])]},
  {name:'اللي أطلبهم',widths:[26,16,10],rows:[['الزبون','المبلغ','العملة'],...g.values()]},
  {name:'المصاريف',widths:[13,34,24,14,10,14,16],rows:[['التاريخ','على شنو','إلمن','المبلغ','العملة','التحويل','الحالة'],...out.map(r=>[r.date,r.name,r.to||'',num(r.price),c(r),r.via||'',r.owe?'بعدني ما دفعت':'مدفوع'])]},
  {name:'الربح',widths:[13,26,20,14,10,16,14,10,16,16],rows:[['التاريخ','الزبون','الشغلة','أخذت منه','العملة','بالدينار','دفعت للصيني','العملة','بالدينار','الربح بالدينار'],...P.ops.map(({r,c:k,inn,cost,net})=>[r.date,r.name,r.work,num(r.price),c(r),Math.round(inn),k?num(k.price):'',k?c(k):'',Math.round(cost),Math.round(net)]),['','ربح الشغلات','','','','','','','',Math.round(P.gain)],['','مصاريف مو مربوطة بشغلة','','','','','','','',Math.round(P.out)],['','صافي الربح كله','','','','','','','',Math.round(P.net)]]}]);
 const d=new Date(),name=`Basra EV Tech ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.xlsx`,file=new File([bytes],name,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 tell('');
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};

// نقل الحسابات القديمة: يضيف الناقص بس، وما يغيّر شي موجود
$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 let j;try{j=JSON.parse(await f.text());if(j.app!=='basra-ledger')throw 0}catch{return tell('هذا مو ملف الحسابات.')}
 tell('دا أنقل الحسابات…');
 try{let n=0;const todo=[];
  for(const c of COLL){const have=new Set((await getDocsFromServer(collection(fs,c))).docs.map(d=>d.id));
   for(const[id,d]of Object.entries(j.data?.[c]||{}))if(!have.has(id)){todo.push([c,id,d]);if(c==='ledger')n++}}
  for(let i=0;i<todo.length;i+=400){const b=writeBatch(fs);todo.slice(i,i+400).forEach(([c,id,d])=>b.set(doc(fs,c,id),d));await b.commit()}
  tell(todo.length?`تم. انضافت ${n} من الشغلات والمصاريف.`:'كلشي منقول من قبل، ماكو شي جديد.')
 }catch{tell('ما اكتمل النقل. تأكد من النت واختار الملف مرة ثانية، وما يتكرر شي.')}};
// التعديل الجديد يوصل وحده: يفحص كل ما ينفتح الموقع، ويحدّث الصفحة إذا ماكو نافذة مفتوحة
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
 const sw=navigator.serviceWorker,had=!!sw.controller;let fresh=false;
 const go=()=>{if(fresh&&!document.querySelector('dialog[open]')&&!$('pass').value){fresh=false;location.reload()}};
 sw.addEventListener('controllerchange',()=>{if(had){fresh=true;go()}});
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>setTimeout(go,8000)));
 sw.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})}))}
