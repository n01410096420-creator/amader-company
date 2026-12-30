const $=s=>document.querySelector(s), backdrop=$('#modalBackdrop'), content=$('#modalContent');
let currentUser=null, currentGroup=null;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}
function openModal(h){content.innerHTML=h;backdrop.classList.add('show')}
function closeModal(){backdrop.classList.remove('show')}
$('#modalClose').onclick=closeModal;backdrop.onclick=e=>{if(e.target===backdrop)closeModal()};
function showAuthError(e){
  const messages={
    'auth/unauthorized-domain':'Firebase Authentication → Settings → Authorized domains-এ n01410096420-creator.github.io যোগ আছে কি না দেখুন।',
    'auth/popup-blocked':'ব্রাউজার পপ-আপ আটকে দিয়েছে। আবার Google Login চাপুন।',
    'auth/popup-closed-by-user':'লগইন উইন্ডো বন্ধ হয়েছে। আবার চেষ্টা করুন।',
    'auth/operation-not-allowed':'Firebase Authentication-এ Google provider Enable করুন।',
    'auth/network-request-failed':'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
  };
  toast(messages[e.code]||('Google লগইন সমস্যা: '+(e.message||e.code||'অজানা সমস্যা')));
}
function loginModal(){
  openModal(`<h2>বন্ধু আড্ডায় প্রবেশ</h2><p>আপনার Google অ্যাকাউন্ট দিয়ে নিরাপদে লগইন করুন।</p><button class="primary-btn" id="googleLogin">Google দিয়ে লগইন</button>`);
  $('#googleLogin').onclick=async()=>{
    const btn=$('#googleLogin');btn.disabled=true;btn.textContent='সংযোগ হচ্ছে…';
    try{
      await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      const provider=new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({prompt:'select_account'});
      const result=await auth.signInWithPopup(provider);
      if(result&&result.user){closeModal();toast('Google লগইন সফল হয়েছে');}
    }catch(e){
      if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'){
        try{const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await auth.signInWithRedirect(provider);return;}catch(redirectError){showAuthError(redirectError);}
      }else{showAuthError(e);}
      btn.disabled=false;btn.textContent='আবার Google দিয়ে লগইন করুন';
    }
  };
}
auth.getRedirectResult().then(result=>{if(result&&result.user){closeModal();toast('Google লগইন সফল হয়েছে');}}).catch(showAuthError);
auth.onAuthStateChanged(async user=>{currentUser=user;if(user){$('#profileBtn').textContent=(user.displayName||'ন').slice(0,1);$('#groupMeta').textContent=user.displayName||user.email;try{await db.collection('users').doc(user.uid).set({uid:user.uid,name:user.displayName||'',email:user.email||'',photoURL:user.photoURL||'',lastSeen:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});await loadMyGroup()}catch(e){toast('ডেটাবেজ সংযোগ পরীক্ষা করুন: '+e.message)}}else{$('#profileBtn').textContent='ন';$('#groupName').textContent='আপনার কোনো গ্রুপ নেই';$('#groupMeta').textContent='লগইন করে নতুন গ্রুপ তৈরি করুন'}});
async function loadMyGroup(){const q=await db.collection('groups').where('memberUids','array-contains',currentUser.uid).limit(1).get();if(q.empty){currentGroup=null;$('#groupName').textContent='আপনার কোনো গ্রুপ নেই';$('#memberCount').textContent='০ জন';return}const d=q.docs[0];currentGroup={id:d.id,...d.data()};$('#groupName').textContent=currentGroup.name||'বন্ধুদের গ্রুপ';$('#memberCount').textContent=(currentGroup.memberUids||[]).length+' জন';$('#groupMeta').textContent='গ্রুপ সদস্য: '+(currentGroup.memberUids||[]).length+' জন'}
$('#createGroupBtn').onclick=()=>{if(!currentUser)return loginModal();openModal(`<h2>নতুন গ্রুপ তৈরি</h2><label>গ্রুপের নাম</label><input class="field" id="newGroupName" maxlength="50" placeholder="যেমন: আমাদের বন্ধুমহল"><button class="primary-btn" id="saveGroup">গ্রুপ তৈরি করুন</button>`);$('#saveGroup').onclick=async()=>{const name=$('#newGroupName').value.trim();if(!name)return toast('গ্রুপের নাম লিখুন');try{const code=String(Math.floor(100000+Math.random()*900000));const ref=await db.collection('groups').add({name,code,ownerUid:currentUser.uid,memberUids:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()});currentGroup={id:ref.id,name,code,memberUids:[currentUser.uid]};$('#groupName').textContent=name;$('#groupMeta').textContent='গ্রুপ কোড: '+code;$('#memberCount').textContent='১ জন';closeModal();toast('গ্রুপ তৈরি হয়েছে। কোড: '+code)}catch(e){toast('গ্রুপ তৈরি হয়নি: '+e.message)}}};
$('#groupDetailsBtn').onclick=()=>{if(!currentUser)return loginModal();if(!currentGroup)return toast('আগে একটি গ্রুপ তৈরি করুন');openModal(`<h2>${escapeHtml(currentGroup.name)}</h2><p>গ্রুপ কোড: <b>${currentGroup.code||'—'}</b></p><p>এই প্রাথমিক সংস্করণে গ্রুপ তৈরি ও মালিকের তথ্য সংরক্ষণ চালু আছে। সদস্য যোগের সুবিধা পরের ধাপে যুক্ত হবে।</p><button class="primary-btn" id="copyCode">কোড কপি</button>`);$('#copyCode').onclick=()=>navigator.clipboard?.writeText(currentGroup.code).then(()=>toast('কোড কপি হয়েছে')).catch(()=>toast('কোড: '+currentGroup.code))};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const pages={chat:['আড্ডা ও চ্যাট','লাইভ চ্যাট পরবর্তী ধাপে যুক্ত হবে।'],travel:['ঘোরাফেরা ও ভ্রমণ','ভ্রমণ পরিকল্পনা পরবর্তী ধাপে যুক্ত হবে।'],ledger:['হিসাব-নিকাশ','জমা, খরচ ও পাওনার হিসাব পরবর্তী ধাপে যুক্ত হবে।'],events:['ইভেন্ট ও আয়োজন','পিকনিক ও অন্যান্য আয়োজন পরবর্তী ধাপে যুক্ত হবে।'],profile:['প্রোফাইল',()=>currentUser?`নাম: ${escapeHtml(currentUser.displayName||'')}<br>ইমেইল: ${escapeHtml(currentUser.email||'')}<br><button class="primary-btn" id="logoutBtn">লগআউট</button>`:'Google দিয়ে লগইন করুন।']};
function showPage(k){if(k==='home')return;if(k==='profile'){openModal(`<h2>প্রোফাইল</h2><p>${currentUser?`নাম: ${escapeHtml(currentUser.displayName||'')}<br>ইমেইল: ${escapeHtml(currentUser.email||'')}`:'আপনি এখনো লগইন করেননি।'}</p>${currentUser?'<button class="primary-btn" id="logoutBtn">লগআউট</button>':'<button class="primary-btn" id="loginBtn">Google দিয়ে লগইন</button>'}`);$('#logoutBtn')?.addEventListener('click',()=>auth.signOut().then(()=>{closeModal();toast('লগআউট হয়েছে')}));$('#loginBtn')?.addEventListener('click',loginModal);return}const [title,desc]=pages[k];openModal(`<h2>${title}</h2><p>${desc}</p><p>এই অংশটি পরবর্তী ধাপে তৈরি করা হবে।</p>`)}
document.querySelectorAll('[data-page]').forEach(el=>el.onclick=()=>{document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===el.dataset.page));showPage(el.dataset.page)});
$('#profileBtn').onclick=()=>showPage('profile');
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
