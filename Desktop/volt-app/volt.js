/* =========================================================
   STATE
========================================================= */
const AppState = {
  user: 'guest',            // guest | registered | subscriber | corporate
  theme: 'light',
  tab: 'dashboard',
  stacks: { dashboard:['dashboard'], leaderboard:['leaderboard'], tips:['tips'], profile:['profile'] },
  modalStack: [],            // sheets/covers stacked on top
  onboardingPage: 0,
  filters: { tips: new Set(), tipsSearch: '' },
  leaderboardFilter: 'National',
  subDraft: { step: 1, accountType: null, phone:'', email:'', otp:'', name:'', signed:false, payMethod:null, resumable:false, hasESignature:null, signatureType:null, wetAcknowledged:false },
  tipsProgress: { t1: 0, t2: 62, t3: 0, t4: 100, t5: 0, t6: 38 },
  tipsWatchCount: { t4: 3 },
  savedTips: new Set(['t4']),
  featuredTipId: 't2',
  historyMonth: 2,
  onboardingSeen: false,
  subscribeBannerDismissed: false,
  chatMessages: [
    {from:'agent', text:'Merhaba! Volt Canlı Destek\'e hoş geldiniz. Bugün size nasıl yardımcı olabiliriz?'}
  ],
};

const $ = s => document.querySelector(s);
const screenArea = $('#screen-area');
const phoneEl = $('#phone');

function isSub(){ return AppState.user==='subscriber' || AppState.user==='corporate'; }
function isB2B(){ return AppState.user==='corporate'; }
function isRegPlus(){ return AppState.user!=='guest'; }

const CORP_PROFILE = {
  companyName: 'Nova Retail A.Ş.',
  branchName: 'İstanbul – Şişli',
  shortName: 'Nova Retail',
  email: 'kurumsal@novaretail.com',
  contactName: 'Aylin Kaya',
};

function subDraftReset(){
  return { step:1, accountType:null, phone:'', email:'', otp:'', name:'', signed:false, payMethod:null, resumable:false, hasESignature:null, signatureType:null, wetAcknowledged:false };
}
function displayName(){
  if(AppState.user==='guest') return 'Misafir Kullanıcı';
  if(isB2B()) return CORP_PROFILE.companyName;
  return 'Aylin Kaya';
}
function displayShortName(){
  if(AppState.user==='guest') return 'Misafir';
  if(isB2B()) return CORP_PROFILE.branchName;
  return 'Aylin K.';
}
function displayEmail(){
  if(AppState.user==='guest') return '';
  if(isB2B()) return CORP_PROFILE.email;
  return 'aylin.kaya@voltapp.com';
}
function avatarInitial(){
  if(AppState.user==='guest') return 'M';
  if(isB2B()) return 'N';
  return 'A';
}
function userBadgeLabel(){
  return {guest:'Misafir Kullanıcı', registered:'Kayıtlı Üye', subscriber:'Mesken Abonesi', corporate:'Kurumsal Üye — Nova Perakende'}[AppState.user];
}
function profileAvatar(sizeClass=''){
  if(isB2B()) return `<div class="avatar corp-avatar ${sizeClass}">${I.building}</div>`;
  return `<div class="avatar ${sizeClass}">${avatarInitial()}</div>`;
}
function firstName(){
  if(isB2B()) return CORP_PROFILE.shortName;
  return {guest:'Guest', registered:'Aylin', subscriber:'Aylin'}[AppState.user] || 'Aylin';
}

/* =========================================================
   MOCK DATA
========================================================= */
const PTF_HOURS = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
const PTF_PRICES = [1.8,1.6,1.5,1.4,1.4,1.6,2.1,2.9,3.4,3.1,2.8,2.6,2.5,2.6,2.8,3.2,3.9,4.6,4.9,4.5,3.8,3.0,2.2,1.9];
const NOW_HOUR = 18;

const LEADERS = [
  {n:'Mert K.', xp:4820, c:'#2E7D32'}, {n:'Selin A.', xp:4510, c:'#4CAF50'},
  {n:'Deniz Y.', xp:4290, c:'#FF8A1E'}, {n:'Ece T.', xp:3980, c:'#1FAA59'},
  {n:'Baran S.', xp:3760, c:'#E5484D'}, {n:'You', xp:3640, c:'#2E7D32', me:true},
  {n:'Zeynep O.', xp:3510, c:'#F5A524'}, {n:'Kaan D.', xp:3200, c:'#34D07A'},
];
const BRANCHES = [
  {n:'İzmir – Karşıyaka', xp:9820, c:'#2E7D32'}, {n:'Ankara – Çankaya', xp:9110, c:'#4CAF50'},
  {n:'İstanbul – Kadıköy', xp:8790, c:'#FF8A1E'}, {n:'Bursa – Nilüfer', xp:8420, c:'#1FAA59'},
  {n:'Antalya – Muratpaşa', xp:7960, c:'#E5484D'}, {n:'İstanbul – Şişli (Yours)', xp:7640, c:'#2E7D32', me:true},
];
const TIPS = [
  {id:'t1', cat:'PTF', diff:'Başlangıç', dur:'4 dk', title:'Günlük fiyat eğrisini okuyun', tags:['ptf','beginner'], badges:['new']},
  {id:'t2', cat:'Akıllı Ev', diff:'Orta', dur:'7 dk', title:'Termostatı off-peak saatlerinde otomatikleştirin', tags:['smart home','intermediate'], badges:['popular']},
  {id:'t3', cat:'Yapay Zeka', diff:'Başlangıç', dur:'3 dk', title:'Volt’un yapay zekası neden ucuz saatleri tahmin eder?', tags:['ai recommendations','beginner'], badges:['new']},
  {id:'t4', cat:'EV', diff:'İleri', dur:'9 dk', title:'EV şarjını maksimum tasarruf için zamanlayın', tags:['electric vehicle','advanced'], badges:['popular']},
  {id:'t5', cat:'Başlangıç', diff:'Başlangıç', dur:'5 dk', title:'Faturanızı sessizce artıran beş alışkanlık', tags:['beginner'], badges:[]},
  {id:'t6', cat:'Akıllı Ev', diff:'İleri', dur:'11 dk', title:'Tam ev ölçeğinde yük kaydırma rutini kurun', tags:['smart home','advanced'], badges:['new','popular']},
];
const TIP_ACHIEVEMENTS = [
  {id:'cirak', label:'Çırak', icon:'🌱', need:1, desc:'İlk videoyu tamamla'},
  {id:'ogrenci', label:'Öğrenci', icon:'📘', need:3, desc:'3 video tamamla'},
  {id:'akademisyen', label:'Akademisyen', icon:'🎓', need:5, desc:'5 video tamamla'},
  {id:'uzman', label:'Uzman', icon:'⚡', need:6, desc:'Tüm videoları izle'},
];
const HISTORY_MONTHS = ['Mayıs','Haziran','Temmuz'];
const AI_TIPS = [
  {t:'Electricity prices will decrease after 22:00 tonight.'},
  {t:'Running your washing machine after 21:30 can reduce your bill.'},
  {t:'Tomorrow between 02:00–05:00 is the cheapest period this week.'},
];

/* =========================================================
   ICONS — SF Symbols–style (iOS 17/18 proportions)
========================================================= */
const I = {
  home:`<svg viewBox="0 0 24 24"><path d="M4.5 10.5 12 4l7.5 6.5"/><path d="M6.5 9.8V19a1.2 1.2 0 0 0 1.2 1.2h3.1v-5.2h2.4v5.2h3.1A1.2 1.2 0 0 0 17.5 19V9.8"/></svg>`,
  trophy:`<svg viewBox="0 0 24 24"><path d="M8.5 21h7"/><path d="M12 17.2V21"/><path d="M7.2 3.8h9.6v5.4a4.8 4.8 0 0 1-9.6 0V3.8Z"/><path d="M7.2 5H4.6A3.1 3.1 0 0 0 7.5 9.8"/><path d="M16.8 5h2.6A3.1 3.1 0 0 1 16.5 9.8"/></svg>`,
  bulb:`<svg viewBox="0 0 24 24"><path d="M9.2 17.6h5.6"/><path d="M10.2 20.4h3.6"/><path d="M12 3.2A6.4 6.4 0 0 0 8.2 14.6c.55.48.95 1.2.95 2.1h5.7c0-.9.4-1.62.95-2.1A6.4 6.4 0 0 0 12 3.2Z"/></svg>`,
  user:`<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5.2 19.6c0-3.5 3.2-5.4 6.8-5.4s6.8 1.9 6.8 5.4"/></svg>`,
  bell:`<svg viewBox="0 0 24 24"><path d="M18 8.2a6 6 0 1 0-12 0c0 6.4-2.6 8.2-2.6 8.2h17.2S18 14.6 18 8.2"/><path d="M13.55 20.4a1.8 1.8 0 0 1-3.1 0"/></svg>`,
  chev:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M9.2 5.5 15.7 12l-6.5 6.5"/></svg>`,
  back:`<svg viewBox="0 0 24 24" width="20" height="20"><path d="M14.8 5.5 8.3 12l6.5 6.5"/></svg>`,
  lock:`<svg viewBox="0 0 24 24" width="16" height="16"><rect x="5.2" y="10.5" width="13.6" height="9" rx="2.2"/><path d="M8.4 10.5V7.4a3.6 3.6 0 0 1 7.2 0v3.1"/></svg>`,
  close:`<svg viewBox="0 0 24 24" width="15" height="15"><path d="M17.5 6.5 6.5 17.5M6.5 6.5l11 11"/></svg>`,
  spark:`<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" width="15" height="15"><path d="M12 2.4 13.5 8.2 19.2 9.6l-5.7 1.5L12 17l-1.5-5.9L4.8 9.6l5.7-1.4L12 2.4Z"/></svg>`,
  check:`<svg viewBox="0 0 24 24" width="14" height="14" style="stroke:#fff"><path d="M5.5 12.2 10 16.6 18.5 7.5" stroke-width="2.6"/></svg>`,
  checkCircle:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.2"/><path d="m8.4 12.2 2.5 2.5 4.7-5"/></svg>`,
  search:`<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.1-4.1"/></svg>`,
  play:`<svg viewBox="0 0 24 24" fill="#fff" stroke="none" width="34" height="34"><circle cx="12" cy="12" r="11" fill="rgba(255,255,255,.18)"/><path d="M10.2 8.2 16.4 12l-6.2 3.8V8.2Z"/></svg>`,
  bolt:`<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" width="18" height="18"><path d="M13.2 2.5 5.2 13.6h5.8l-.9 7.9 8-11.2h-5.6l.7-7.8Z"/></svg>`,
  leaf:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21.5c7.2-.9 8.2-8.2 8.2-15.3-7.2 0-11.7 3.6-11.7 9 0 1.8.9 3.6 1.8 4.5"/><path d="M12 21.5c-.9-3.6 0-7.2 3.6-10.8"/></svg>`,
  device:`<svg viewBox="0 0 24 24" width="18" height="18"><rect x="4.2" y="4.2" width="15.6" height="11.2" rx="2.2"/><path d="M8.5 19.8h7M12 15.4v4.4"/></svg>`,
  card:`<svg viewBox="0 0 24 24" width="18" height="18"><rect x="2.5" y="5.2" width="19" height="13.6" rx="2.4"/><path d="M2.5 10h19"/></svg>`,
  bellset:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M18 8.2a6 6 0 1 0-12 0c0 6.4-2.6 8.2-2.6 8.2h17.2S18 14.6 18 8.2"/><path d="M13.55 20.4a1.8 1.8 0 0 1-3.1 0"/><path d="M19.4 4.6 21 3"/></svg>`,
  moon:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M20.4 13.1A8.4 8.4 0 1 1 10.9 3.6a6.5 6.5 0 0 0 9.5 9.5Z"/></svg>`,
  globe:`<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/></svg>`,
  shield:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2.8 19.2 6v5.4c0 4.6-3.2 7.8-7.2 9.2-4-1.4-7.2-4.6-7.2-9.2V6L12 2.8Z"/><path d="m9 12 2.1 2.1L15.4 10"/></svg>`,
  chat:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M20.4 15a2 2 0 0 1-2 2H8.2L4 20.8V5.6A2 2 0 0 1 6 3.6h12.4a2 2 0 0 1 2 2Z"/></svg>`,
  target:`<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2"/></svg>`,
  logout:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M9.5 20.5H5.8A1.8 1.8 0 0 1 4 18.7V5.3A1.8 1.8 0 0 1 5.8 3.5h3.7"/><path d="m15.5 16.5 4.5-4.5-4.5-4.5M20 12H9.5"/></svg>`,
  file:`<svg viewBox="0 0 24 24" width="16" height="16"><path d="M14 2.5H6.5A1.8 1.8 0 0 0 4.7 4.3v15.4A1.8 1.8 0 0 0 6.5 21.5h11A1.8 1.8 0 0 0 19.3 19.7V8Z"/><path d="M14 2.5V8h5.3"/></svg>`,
  share:`<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="18" cy="5.2" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="18.8" r="2.4"/><path d="m8.7 13.3 6.5 3.7M15.3 6.9l-6.5 3.7"/></svg>`,
  thumbsUp:`<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7.2 10.5v9.2"/><path d="M10 19.7h7.2a1.8 1.8 0 0 0 1.8-1.8v-5.4l-1.8-1.8h-1.9"/><path d="m10 19.7-1.8-9.2H4.5v9.2H10Z"/></svg>`,
  thumbsDown:`<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7.2 13.5V4.3"/><path d="M10 4.3h7.2A1.8 1.8 0 0 1 19 6.1v5.4l-1.8 1.8h-1.9"/><path d="m10 4.3-1.8 9.2H4.5V4.3H10Z"/></svg>`,
  bookmark:`<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7.2 3.8h9.6A1.8 1.8 0 0 1 18.6 5.6v14.1l-6.6-3.7-6.6 3.7V5.6A1.8 1.8 0 0 1 7.2 3.8Z"/></svg>`,
  building:`<svg viewBox="0 0 24 24" width="20" height="20"><rect x="4.5" y="3.2" width="15" height="17.6" rx="1.4"/><path d="M9 8h1.2M13.8 8H15M9 12h1.2M13.8 12H15M9 16h1.2M13.8 16H15"/></svg>`,
  personcard:`<svg viewBox="0 0 24 24" width="20" height="20"><rect x="3.2" y="4.5" width="17.6" height="15" rx="2.2"/><circle cx="9" cy="10.2" r="2"/><path d="M6.2 16.2c0-1.8 1.3-2.9 2.8-2.9s2.8 1.1 2.8 2.9M14 9.2h4.2M14 12.8h4.2"/></svg>`,
  info:`<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="8.2"/><path d="M12 10.6v5.2M12 7.8h.01"/></svg>`,
  send:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4.5 10.5 19.5 4.5 13.5 19.5l-2.2-6.8L4.5 10.5Z"/></svg>`,
};

const SUB_ILLUS = {
  person:`<svg viewBox="0 0 120 120" fill="none" stroke="#1FAA59" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="60" cy="38" r="18" fill="rgba(31,170,89,.08)"/>
    <path d="M30 98c0-16.5 13.4-30 30-30s30 13.5 30 30" fill="rgba(31,170,89,.06)"/>
    <circle cx="60" cy="38" r="18"/>
    <path d="M30 98c0-16.5 13.4-30 30-30s30 13.5 30 30"/>
    <path d="M48 52c-4 6-8 10-12 14" stroke="#FFD5C2" stroke-width="1.5"/>
    <path d="M72 52c4 6 8 10 12 14" stroke="#FFD5C2" stroke-width="1.5"/>
  </svg>`,
  building:`<svg viewBox="0 0 120 120" fill="none" stroke="#2E7D32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="28" y="24" width="64" height="76" rx="6" fill="rgba(46,125,50,.06)"/>
    <rect x="28" y="24" width="64" height="76" rx="6"/>
    <path d="M44 40h8M68 40h8M44 54h8M68 54h8M44 68h8M68 68h8M44 82h8M68 82h8" stroke="#94A3B8"/>
    <path d="M60 24V14" stroke="#FFD5C2"/>
    <circle cx="60" cy="12" r="3" fill="rgba(255,213,194,.4)" stroke="#FFD5C2"/>
  </svg>`,
  shield:`<svg viewBox="0 0 120 120" fill="none" stroke="#1FAA59" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M60 18 92 32v28c0 22-14 36-32 42-18-6-32-20-32-42V32L60 18Z" fill="rgba(31,170,89,.08)"/>
    <path d="M60 18 92 32v28c0 22-14 36-32 42-18-6-32-20-32-42V32L60 18Z"/>
    <path d="m46 58 10 10 18-20" stroke="#4CAF50" stroke-width="2.5"/>
  </svg>`,
  success:`<svg viewBox="0 0 120 120" fill="none" stroke="#1FAA59" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="60" cy="60" r="36" fill="rgba(31,170,89,.08)"/>
    <circle cx="60" cy="60" r="36"/>
    <path d="m42 60 12 12 24-26" stroke="#1FAA59" stroke-width="3"/>
    <circle cx="88" cy="28" r="4" fill="rgba(255,213,194,.5)" stroke="#FFD5C2"/>
    <circle cx="28" cy="82" r="3" fill="rgba(76,175,80,.25)" stroke="#4CAF50"/>
  </svg>`,
  payment:`<svg viewBox="0 0 120 120" fill="none" stroke="#2E7D32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="20" y="36" width="80" height="52" rx="8" fill="rgba(46,125,50,.06)"/>
    <rect x="20" y="36" width="80" height="52" rx="8"/>
    <path d="M20 50h80" stroke="#94A3B8"/>
    <rect x="32" y="62" width="28" height="6" rx="2" fill="rgba(255,213,194,.35)" stroke="#FFD5C2"/>
    <circle cx="82" cy="68" r="8" fill="rgba(76,175,80,.25)" stroke="#4CAF50"/>
  </svg>`,
};

/* =========================================================
   NAVIGATION HELPERS
========================================================= */
function switchTab(tab){
  AppState.tab = tab;
  haptic('light');
  render();
}
function push(screen, params={}){
  AppState.stacks[AppState.tab].push({screen, params});
  if(screen==='video' && params.id) markVideoViewed(params.id);
  haptic('light');
  render();
}
function pop(){
  const st = AppState.stacks[AppState.tab];
  if(st.length>1) st.pop();
  haptic('light');
  render();
}
function currentEntry(){
  const st = AppState.stacks[AppState.tab];
  return st[st.length-1];
}
function openModal(kind, params={}){
  AppState.modalStack.push({kind, params});
  haptic('medium');
  render();
}
function closeModal(goBack=false){
  if(goBack){
    AppState.modalStack = [];
    const st = AppState.stacks[AppState.tab];
    if(st.length>1) st.pop();
  } else if(AppState.modalStack.length){
    AppState.modalStack.pop();
  }
  haptic('light');
  render();
}
function getHomeRouteForRole(role=AppState.user){
  const routeMap = {
    guest: 'dashboard',
    registered: 'dashboard',
    subscriber: 'dashboard',
    corporate: 'dashboard',
    standard: 'dashboard',
    premium: 'dashboard',
    admin: 'dashboard'
  };
  return routeMap[role] || 'dashboard';
}
function goHomeByRole(){
  const homeTab = getHomeRouteForRole();
  AppState.modalStack = [];
  AppState.tab = homeTab;
  AppState.stacks = {
    dashboard:[{screen:'dashboard',params:{}}],
    leaderboard:[{screen:'leaderboard',params:{}}],
    tips:[{screen:'tips',params:{}}],
    profile:[{screen:'profile',params:{}}]
  };
  AppState.stacks[homeTab] = [{screen:homeTab,params:{}}];
  haptic('light');
  render();
  const target = `${window.location.pathname}${window.location.search}#${homeTab}`;
  if(window.location.href !== target){ window.location.href = target; }
}
function closeAllModals(){ AppState.modalStack = []; render(); }
function haptic(type='light'){
  if('vibrate' in navigator){
    const pattern = type==='light' ? [8] : type==='medium' ? [14,10,14] : [20,10,20];
    navigator.vibrate(pattern);
  }
}
function showToast(msg){
  const t = document.createElement('div');
  const clean = String(msg).replace(/🎉|👍|✓/g,'').trim();
  const isOk = /hoş geld|kopyaland|kayded|güncell|tamamlandı|indirildi|açıldı|gönderil|teşekkür|alınmıştır|alınmıştır|doğrulama/i.test(clean);
  t.className='toast';
  t.innerHTML = `<span class="toast-ic">${isOk ? I.checkCircle : I.info}</span><span class="toast-msg">${clean}</span>`;
  screenArea.appendChild(t);
  setTimeout(()=>t.remove(), 2400);
}
function gated(featureLabel, allowed, onOk){
  if(allowed) { onOk(); return; }
  openModal('upgrade', {feature: featureLabel});
}

/* =========================================================
   RENDER: ROOT
========================================================= */
function render(){
  phoneEl.setAttribute('data-theme', AppState.theme);
  renderTabbar();
  renderScreenStack();
  renderModals();
}

function renderTabbar(){
  if(!AppState.onboardingSeen){ $('#tabbar').style.display='none'; return; }
  $('#tabbar').style.display='flex';
  const tabs = [
    {id:'dashboard', label:'Ana Sayfa', ic:I.home},
    {id:'leaderboard', label: isB2B()? 'Şubeler' : 'Liderlik', ic:I.trophy},
    {id:'tips', label:'İpuçları', ic:I.bulb},
    {id:'profile', label:'Profil', ic:I.user},
  ];
  $('#tabbar').innerHTML = tabs.map(t=>`
    <button class="${AppState.tab===t.id?'active':''}" onclick="switchTab('${t.id}')">
      ${t.ic}<span>${t.label}</span>
    </button>`).join('');
}

function renderScreenStack(){
  // remove old screens except keep single top screen for simplicity (rebuild each time)
  screenArea.querySelectorAll('.screen').forEach(e=>e.remove());
  const wrap = document.createElement('div');
  wrap.className='screen';
  if(!AppState.onboardingSeen){
    wrap.innerHTML = ScreenOnboarding();
  } else {
    const entry = currentEntry();
    wrap.innerHTML = Screens[entry.screen] ? Screens[entry.screen](entry.params) : `<div class="pad">Not found</div>`;
  }
  screenArea.appendChild(wrap);
}

function renderModals(){
  screenArea.querySelectorAll('.sheet-backdrop,.sheet,.fullcover').forEach(e=>e.remove());
  AppState.modalStack.forEach((m,i)=>{
    if(m.kind==='subscribe'){
      const cover = document.createElement('div');
      cover.className='fullcover sub-flow';
      cover.innerHTML = ScreenSubscribe();
      screenArea.appendChild(cover);
      return;
    }
    const backdrop = document.createElement('div');
    backdrop.className='sheet-backdrop';
    backdrop.onclick = ()=>closeModal();
    screenArea.appendChild(backdrop);

    const sheet = document.createElement('div');
    sheet.className='sheet' + (m.kind==='upgrade' || m.kind==='chat' || m.kind==='ptf-detail' ? ' large':'');
    sheet.onclick = e=>e.stopPropagation();
    if(m.kind==='upgrade') sheet.innerHTML = ModalUpgrade(m.params);
    if(m.kind==='aitip') sheet.innerHTML = ModalAITip(m.params);
    if(m.kind==='xp') sheet.innerHTML = ModalXP();
    if(m.kind==='invite') sheet.innerHTML = ModalInvite();
    if(m.kind==='chat') sheet.innerHTML = ModalChat();
    if(m.kind==='ptf-detail') sheet.innerHTML = ModalPtfDetail();
    screenArea.appendChild(sheet);
  });
}

/* =========================================================
   SHARED SNIPPETS
========================================================= */
function navTop(title, tab){
  return `<div class="nav-top">
    <button class="nav-back" onclick="pop()"><span>‹</span></button>
    <div class="nav-title">${title}</div>
  </div>`;
}
function dismissSubscribeBanner(){
  AppState.subscribeBannerDismissed = true;
  render();
}
function getPtfHourMeta(prices=PTF_PRICES){
  const avg = prices.reduce((a,b)=>a+b,0) / prices.length;
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minHour = prices.indexOf(minPrice);
  const maxHour = prices.indexOf(maxPrice);
  const categories = prices.map(p=>{
    if(p > avg * 1.06) return 'peak';
    if(p < avg * 0.94) return 'offpeak';
    return 'midpeak';
  });
  return { avg, minPrice, maxPrice, minHour, maxHour, categories };
}
function ptfChart(prices, opts={}){
  const w = opts.w || 340;
  const h = opts.h || 200;
  const padTop = opts.padTop ?? 30;
  const padBottom = opts.padBottom ?? 34;
  const padX = opts.padX ?? 10;
  const chartH = h - padTop - padBottom;
  const meta = getPtfHourMeta(prices);
  const max = Math.max(...prices), min = Math.min(...prices);
  const range = max - min || 1;
  const barW = (w - padX * 2) / prices.length;
  const colors = { peak:'#E5484D', midpeak:'rgba(107,112,118,.42)', offpeak:'#1FAA59' };

  const pts = prices.map((p,i)=>{
    const x = padX + i * barW + barW / 2;
    const bh = ((p - min) / range) * chartH * 0.88 + chartH * 0.06;
    const y = padTop + chartH - bh;
    return [x, y, bh];
  });

  const bars = prices.map((p,i)=>{
    const bw = barW * 0.72;
    const x = padX + i * barW + (barW - bw) / 2;
    const bh = pts[i][2];
    const y = padTop + chartH - bh;
    const cat = meta.categories[i];
    const isNow = i === NOW_HOUR;
    const isMin = i === meta.minHour;
    const isMax = i === meta.maxHour;
    let label = '';
    if(isMin) label = `<text x="${pts[i][0]}" y="${y-7}" text-anchor="middle" font-size="9" font-weight="800" fill="var(--green)">▼ ${String(i).padStart(2,'0')}:00</text>`;
    if(isMax) label = `<text x="${pts[i][0]}" y="${y-7}" text-anchor="middle" font-size="9" font-weight="800" fill="var(--peak)">▲ ${String(i).padStart(2,'0')}:00</text>`;
    return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="3.5" fill="${colors[cat]}" opacity="${cat==='midpeak'?0.52:0.88}" ${isNow?'stroke="var(--ink)" stroke-width="1.5"':''}/>${label}`;
  }).join('');

  const path = pts.map((p,i)=>(i===0?'M':'L')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const avgY = padTop + chartH - (((meta.avg - min) / range) * chartH * 0.88 + chartH * 0.06);
  const nowX = pts[NOW_HOUR][0];
  const hourLabels = [0,6,12,18,23].map(hr=>{
    const x = padX + hr * barW + barW / 2;
    return `<text x="${x}" y="${h-10}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink-faint)">${String(hr).padStart(2,'0')}</text>`;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" class="ptf-chart-svg" preserveAspectRatio="none">
    <text x="${padX}" y="14" font-size="9.5" font-weight="700" fill="var(--ink-faint)">₺/kWh</text>
    <line x1="${padX}" y1="${avgY}" x2="${w-padX}" y2="${avgY}" stroke="var(--ink-faint)" stroke-width="1" stroke-dasharray="4,4" opacity=".45"/>
    ${bars}
    <path d="${path}" fill="none" stroke="var(--ink)" stroke-width="1.4" opacity=".22"/>
    <line x1="${nowX}" y1="${padTop-2}" x2="${nowX}" y2="${padTop+chartH+6}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4,3" opacity=".55"/>
    <circle cx="${nowX}" cy="${pts[NOW_HOUR][1]}" r="5.5" fill="var(--ink)"/>
    <circle cx="${nowX}" cy="${pts[NOW_HOUR][1]}" r="11" fill="var(--ink)" opacity=".1"/>
    <text x="${nowX}" y="${padTop-12}" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--ink)">ŞİMDİ</text>
    ${hourLabels}
  </svg>`;
}
function ptfLegendHTML(){
  return `<div class="ptf-legend">
    <span class="ptf-legend-item"><span class="ptf-legend-dot peak"></span>Pik (ort. üstü)</span>
    <span class="ptf-legend-item"><span class="ptf-legend-dot mid"></span>Mid-peak</span>
    <span class="ptf-legend-item"><span class="ptf-legend-dot off"></span>Tasarruf (ort. altı)</span>
  </div>`;
}
function sparkline(prices, w=340, h=70, color='var(--blue)'){
  const max = Math.max(...prices), min = Math.min(...prices);
  const pts = prices.map((p,i)=>{
    const x = (i/(prices.length-1))*w;
    const y = h - ((p-min)/(max-min))*h*0.85 - 4;
    return [x,y];
  });
  const path = pts.map((p,i)=> (i===0?'M':'L')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const area = path + ` L${w},${h} L0,${h} Z`;
  const nowX = (NOW_HOUR/(prices.length-1))*w;
  return `<svg viewBox="0 0 ${w} ${h}" class="sparkline-chart-svg" preserveAspectRatio="none">
    <defs><linearGradient id="gradA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" stop-opacity=".28"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#gradA)"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="${nowX}" y1="0" x2="${nowX}" y2="${h}" stroke="var(--ink-faint)" stroke-width="1" stroke-dasharray="3,3"/>
    <circle cx="${nowX}" cy="${pts[NOW_HOUR][1]}" r="4.5" fill="${color}"/>
    <circle cx="${nowX}" cy="${pts[NOW_HOUR][1]}" r="8" fill="${color}" opacity=".18"/>
  </svg>`;
}
function xpLeaderboardStats(isBranch){
  return isBranch
    ? { xpLabel:'7,640', nextNeed:1360, pct:0.68, level:'Efficiency Tier 2', levelNum:'2' }
    : { xpLabel:'3,640', nextNeed:960, pct:0.64, level:'Level 12', levelNum:'12' };
}
function xpHeroBlock(isBranch){
  const s = xpLeaderboardStats(isBranch);
  return `
  <div class="xp-hero-card">
    <div class="xp-hero-top">
      <div class="ring-wrap xp-ring">
        ${ringSVG(s.pct, 108, 10)}
        <div class="ring-center">
          <div class="xp-level-num">${s.levelNum}</div>
          <div class="xp-level-lbl">Seviye</div>
        </div>
      </div>
      <div class="xp-hero-info">
        <div class="xp-total">${s.xpLabel}<span class="xp-unit">XP</span></div>
        <span class="badge-pill xp-level-badge">${s.level}</span>
      </div>
    </div>
    <div class="xp-progress-block">
      <div class="xp-progress-meta">
        <span class="xp-progress-lbl">Sonraki seviyeye</span>
        <span class="xp-progress-val">${s.nextNeed.toLocaleString('tr-TR')} XP kaldı</span>
      </div>
      <div class="xp-progress-track"><div class="xp-progress-fill" style="width:${Math.round(s.pct*100)}%"></div></div>
    </div>
    <button type="button" class="xp-how-link" onclick="openModal('xp')">${I.info}<span>Bunu nasıl hesaplıyoruz?</span>${I.chev}</button>
  </div>`;
}
function ringSVG(pct, size=140, stroke=12, color='var(--orange)'){
  const r = (size-stroke)/2, c = 2*Math.PI*r, off = c*(1-pct);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--hairline)" stroke-width="${stroke}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"
      transform="rotate(-90 ${size/2} ${size/2})" style="transition:stroke-dashoffset 1s cubic-bezier(.2,.9,.25,1)"/>
  </svg>`;
}
function lockOverlay(sub){
  return `<div class="lock-overlay">
    <div class="lock-ic">${I.lock}</div>
    <div class="lock-txt">Abone özelliği</div>
    <div class="lock-sub">${sub}</div>
    <div class="lock-pill">✨ Tam erişim açılıyor</div>
  </div>`;
}
function guestUpsellCard(title, body, featureKey, cta='Abone Ol'){
  return `<div class="guest-teaser">
    <div class="guest-blur">
      <div class="card" style="margin:0; border:none; background:transparent; cursor:default;">
        <div class="card-row" style="margin-bottom:8px;"><div class="card-title">ÖNİZLEME</div><div class="chev">${I.chev}</div></div>
        <div style="display:flex; gap:10px; align-items:center; margin-bottom:10px;">
          <div class="avatar" style="background:var(--orange)">⚡</div>
          <div>
            <div style="font-size:13px;font-weight:800;">Liderlik tablosu</div>
            <div style="font-size:11.5px;color:var(--ink-soft);">Sıralamanı, puanlarını ve rakiplerini görün.</div>
          </div>
        </div>
        <div class="mini-row"><div class="who"><div class="n">1. Sıra</div></div><div class="val">4.820 XP</div></div>
        <div class="mini-row"><div class="who"><div class="n">2. Sıra</div></div><div class="val">4.510 XP</div></div>
        <div class="mini-row"><div class="who"><div class="n">3. Sıra</div></div><div class="val">4.290 XP</div></div>
      </div>
    </div>
    <div class="guest-cta">
      <div class="guest-card">
        <div class="guest-pill">⚡ Sınırlı görünüm</div>
        <h3 style="margin:10px 0 6px;font-size:17px;font-weight:800;color:var(--ink);">${title}</h3>
        <p style="margin:0 0 10px;font-size:12.5px;line-height:1.55;color:var(--ink-soft);">${body}</p>
        <button class="btn-primary" style="width:100%;" onclick="openModal('upgrade',{feature:'${featureKey}'})">${cta}</button>
      </div>
    </div>
  </div>`;
}
function skeleton(h='80px'){ return `<div class="skel" style="height:${h};width:100%;"></div>`; }

/* =========================================================
   SCREEN: ONBOARDING
========================================================= */
const OB_PAGES = [
  {
    icon:'⚡', color:'#2E7D32',
    title:'Evinizin Enerji Ritmini Keşfedin',
    body:'Görünmez tüketimleri görünür kılın. Yapay zeka destekli analizlerle faturanız daha kapıya gelmeden kontrolü tamamen elinize alın.'
  },
  {
    icon:'🌙', color:'#FF8A1E',
    title:'Siz Uykudayken Bile Tasarruf Eden Bir Ev',
    body:'Akıllı cihazlarınızı tek bir merkezden bağlayın. Konforunuzdan ödün vermeden, evin gereksiz harcadığı her watt’ı yapay zekanın optimize etmesine izin verin.'
  },
  {
    icon:'🌿', color:'#1FAA59',
    title:'Yeşil Bir Geleceğe Liderlik Edin',
    body:'Karbon ayak izinizi azaltın, başarı rozetleri kazanın ve şehrinizdeki diğer bilinçli tüketicilerle tatlı bir rekabete girerek doğaya iz bırakın.'
  },
];
function ScreenOnboarding(){
  const p = OB_PAGES[AppState.onboardingPage];
  const isLast = AppState.onboardingPage === OB_PAGES.length-1;
  return `<div class="ob-wrap">
    <button class="btn-text ob-skip" onclick="finishOnboarding()">Atla</button>
    <div class="ob-illust" style="background:radial-gradient(circle at 50% 40%, ${p.color}22, transparent 65%);">
      <div style="width:180px;height:180px;border-radius:44px;background:linear-gradient(160deg, ${p.color}25, ${p.color}05); display:flex;align-items:center;justify-content:center;font-size:64px; box-shadow:0 20px 50px -18px ${p.color}55;">${p.icon}</div>
    </div>
    <div class="ob-body">
      <div class="ob-dots">${OB_PAGES.map((_,i)=>`<span class="${i===AppState.onboardingPage?'active':''}"></span>`).join('')}</div>
      <h1>${p.title}</h1>
      <p>${p.body}</p>
      <div style="flex:1"></div>
      <button class="btn-primary btn-liquid-green" onclick="${isLast? 'finishOnboarding()' : 'obNext()'}">${isLast? 'Başla' : 'İleri'}</button>
    </div>
  </div>`;
}
function obNext(){ AppState.onboardingPage = Math.min(AppState.onboardingPage+1, OB_PAGES.length-1); render(); }
function finishOnboarding(){ AppState.onboardingSeen = true; render(); }

/* =========================================================
   SCREEN: DASHBOARD
========================================================= */
function ScreenDashboard(){
  const cur = PTF_PRICES[NOW_HOUR];
  const meta = getPtfHourMeta();
  const leaders = (isB2B()?BRANCHES:LEADERS);
  const myRank = leaders.findIndex(l=>l.me) + 1;
  return `
 <div class="hdr">
  <div>
    <p class="greet">${AppState.user==='guest' ? 'Volt\'a Hoş Geldiniz' : 'İyi Akşamlar'}</p>
    <p class="name">${displayName()}</p>
  </div>
  <div style="display:flex; gap:8px; align-items:center;">
    ${isRegPlus() ? `
      <div class="iconbtn" onclick="push('notifications')">${I.bell}<span class="badge-dot"></span></div>
    ` : `
      <span style="font-size:11px; background:var(--surface-2); color:var(--ink-soft); padding:6px 12px; border-radius:20px; font-weight:600; border:1px solid var(--hairline);">
        ⚡ Misafir Modu
      </span>
    `}
    ${isB2B() ? `<div class="avatar corp-avatar" onclick="switchTab('profile')">${I.building}</div>` : `<div class="avatar" onclick="switchTab('profile')">${avatarInitial()}</div>`}
  </div>
</div>

<div class="dash-home">
  ${!isSub() && !AppState.subscribeBannerDismissed ? `
  <div class="subscribe-banner">
    <button class="sb-close" type="button" aria-label="Kapat" onclick="dismissSubscribeBanner()">${I.close}</button>
    <div class="sb-ic">${I.bolt}</div>
    <div class="sb-body">
      <p class="sb-title">Elektrik abonesi olmak ister misin?</p>
      <p class="sb-sub">Canlı tüketim, fatura ve XP takibi için hemen başla.</p>
    </div>
    <button class="sb-btn" type="button" onclick="openModal('subscribe')">Abone Ol</button>
  </div>` : ''}

  <!-- 1. PTF Hero Chart -->
  <div class="ptf-hero" onclick="openModal('ptf-detail')">
    <div class="ptf-hero-head">
      <div class="card-title"><span class="livedot"></span> GÜNLÜK PTF AKIŞI</div>
      <div class="chev">${I.chev}</div>
    </div>
    <div class="ptf-hero-price">₺${cur.toFixed(2)}<span>/kWh şu an</span></div>
    <div class="ptf-chart-wrap">${ptfChart(PTF_PRICES, {w:350, h:240})}</div>
    ${ptfLegendHTML()}
    <div class="ptf-extremes">
      <div class="ptf-extreme is-low">
        <div class="lbl">En Düşük PTF</div>
        <div class="val">₺${meta.minPrice.toFixed(2)}</div>
        <div class="hr">${String(meta.minHour).padStart(2,'0')}:00 – ${String(meta.minHour+1).padStart(2,'0')}:00</div>
      </div>
      <div class="ptf-extreme is-high">
        <div class="lbl">En Yüksek PTF</div>
        <div class="val">₺${meta.maxPrice.toFixed(2)}</div>
        <div class="hr">${String(meta.maxHour).padStart(2,'0')}:00 – ${String(meta.maxHour+1).padStart(2,'0')}:00</div>
      </div>
    </div>
    <div class="ptf-tap-hint">Detaylı analiz için dokunun</div>
  </div>

  <!-- 2. MtD Metrikler -->
  <div class="pad" style="padding-bottom:0;">
    <div class="dashboard-metrics">
      <div class="metric-tile" onclick="${isSub()?`push('consumption')`:`openModal('upgrade',{feature:'Ayın tüketimi'})`}">
        <div class="tile-chev">${I.chev}</div>
        <div class="tile-lbl">MtD Tüketim</div>
        <div class="${isSub()?'':'blurred'}">
          <div class="tile-val">214 <span style="font-size:13px;color:var(--ink-soft);font-weight:600;">kWh</span></div>
          <div class="tile-sub"><span class="trend down" style="font-size:10px;">▼ 12%</span> geçen aya göre</div>
        </div>
        ${isSub()?'':`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.55);backdrop-filter:blur(2px);border-radius:20px;">${I.lock}</div>`}
      </div>
      <div class="metric-tile" onclick="${isSub()?`push('billing')`:`openModal('upgrade',{feature:'Tahmini fatura'})`}">
        <div class="tile-chev">${I.chev}</div>
        <div class="tile-lbl">Tahmini Fatura</div>
        <div class="${isSub()?'':'blurred'}">
          <div class="tile-val">₺1,284</div>
          <div class="tile-sub">Vergi hariç ₺1,090</div>
        </div>
        ${isSub()?'':`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.55);backdrop-filter:blur(2px);border-radius:20px;">${I.lock}</div>`}
      </div>
    </div>

    <!-- 3. Tasarruf Puanı -->
    <div class="card savings-card" onclick="${isSub()?`switchTab('leaderboard')`:`openModal('upgrade',{feature:'Tasarruf puanı'})`}">
      <div class="card-row"><div class="card-title">TASARRUF PUANI</div><div class="chev">${I.chev}</div></div>
      <div class="${isSub()?'':'blurred'} savings-card-inner">
        <div style="position:relative;width:64px;height:64px;flex-shrink:0;">${ringSVG(0.64,64,8)}</div>
        <div>
          <div class="xp-num">3,640 XP</div>
          <div class="xp-sub">42 kWh tasarruf · geçen aya göre <span class="trend down" style="font-size:10px;">▲ 18%</span></div>
        </div>
      </div>
      ${isSub()?'':lockOverlay('Her tasarruf ettiğin kWh için XP kazan')}
    </div>

    <!-- 4. Kompakt Liderlik Widget -->
    <div class="leaderboard-widget">
      <div class="widget-head">
        <h2 class="widget-title">${isB2B()?'Şube Sıralaması':'Liderlik Tablosu'}</h2>
        <span class="widget-see" onclick="event.stopPropagation();switchTab('leaderboard')">Tümünü Gör</span>
      </div>
      <div class="card leaderboard-compact" onclick="${isSub()?`switchTab('leaderboard')`:`openModal('upgrade',{feature:'Liderlik tablosu'})`}">
        <div class="${isSub()?'':'blurred'}">
          ${leaders.slice(0,4).map((l,i)=>`
            <div class="mini-row ${l.me?'me-row':''}">
              <div class="rank-badge">${i<3?['🥇','🥈','🥉'][i]:i+1}</div>
              <div class="avatar" style="background:${l.c};width:30px;height:30px;font-size:11px;">${l.n[0]}</div>
              <div class="who"><div class="n">${l.n}${l.me?' · Sen':''}</div><div class="x">${l.xp.toLocaleString()} XP</div></div>
            </div>`).join('')}
        </div>
        ${isSub()?`<div style="font-size:11px;color:var(--ink-soft);margin-top:8px;padding-top:8px;border-top:1px solid var(--hairline);">Sıralaman: <b style="color:var(--blue);">#${myRank || 6}</b> · Grubunda yarışıyorsun</div>`:lockOverlay('Yarış ve sıralamada yüksel')}
      </div>
    </div>
  </div>
</div>`;
}

/* PTF detail */
function ScreenPtf(){
  const publicOnly = !isSub();
  const meta = getPtfHourMeta();
  return `${navTop('Piyasa Fiyatı')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default;">
      <div class="card-title" style="margin-bottom:2px;"><span class="livedot"></span> SAATLİK PTF — BUGÜN</div>
      <div class="ptf-chart-wrap lg">${ptfChart(PTF_PRICES, {w:350, h:300})}</div>
      ${ptfLegendHTML()}
      <div class="ptf-extremes">
        <div class="ptf-extreme is-low"><div class="lbl">En Düşük</div><div class="val">₺${meta.minPrice.toFixed(2)}</div><div class="hr">${String(meta.minHour).padStart(2,'0')}:00</div></div>
        <div class="ptf-extreme is-high"><div class="lbl">En Yüksek</div><div class="val">₺${meta.maxPrice.toFixed(2)}</div><div class="hr">${String(meta.maxHour).padStart(2,'0')}:00</div></div>
      </div>
    </div>
    ${publicOnly ? `<div class="card" style="margin-top:14px;cursor:default;background:var(--blue-soft);border:none;">
      <div style="font-weight:800;font-size:13px;margin-bottom:4px;">Bunu kendi kullanımınla karşılaştır</div>
      <div style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px;">Aboneler bu grafikte kendi saatlik tüketimlerini de görür.</div>
      <button class="btn-primary" style="padding:11px;" onclick="openModal('upgrade',{feature:'Kişiselleştirilmiş PTF katmanı'})">Tam Detayı Aç</button>
    </div>`:`
    <div class="card" style="margin-top:14px;cursor:default;">
      <div class="card-title">KULLANIMIN VE FİYAT</div>
      <div class="metric-sub" style="margin-top:6px;">Bugünkü elektriğinizin %62'sini orta/off-peak saatlerde kullandınız — iyi bir kaydırma.</div>
    </div>`}
    <div class="card" style="margin-top:14px;cursor:default;">
      <div class="card-title" style="margin-bottom:6px;">PTF NEDİR?</div>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.55;margin:0;">PTF (Piyasa Takas Fiyatı), Türkiye’de elektrik enerjisinin saatlik toptan piyasa temizleme fiyatıdır — perakende kârı öncesi gücün gerçek maliyetidir. Arz-talep hareketlerine göre değişir; geceleri en düşük, akşam erken saatlerde ise en yüksektir.</p>
    </div>
  </div>`;
}
function ScreenConsumption(){
  return `${navTop('Tüketim')}
  <div class="pad" style="padding-top:2px;">
    <div class="chip-row" style="margin-bottom:4px;">
      <span class="filter-chip active">Gün</span>
      <span class="filter-chip">Hafta</span>
    </div>
    <div class="card" style="margin-top:12px;cursor:default;">
      <div class="card-title">BUGÜN · SAATLİK TÜKETİM</div>
      <div class="chart-wrap lg">${sparkline([.2,.2,.2,.2,.3,.4,.6,.8,.7,.6,.5,.5,.5,.5,.6,.7,.9,1.1,1.2,1.0,.8,.6,.4,.3], 340, 220, 'var(--green)')}</div>
    </div>
    <div class="card" style="margin-top:14px;cursor:default;">
      <div class="card-title" style="margin-bottom:10px;">İSTATİSTİKLER</div>
      <div class="mini-row"><div class="who"><div class="n">Ortalama günlük tüketim</div></div><div class="val">7.1 kWh</div></div>
      <div class="mini-row"><div class="who"><div class="n">En yüksek tüketim saati</div></div><div class="val">19:00</div></div>
      <div class="mini-row"><div class="who"><div class="n">İl ortalamasına göre</div></div><div class="val" style="color:var(--green)">−14%</div></div>
    </div>
  </div>`;
}
function ScreenBilling(){
  return `${navTop('Fatura Analizi')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default;">
      <div class="card-title">BU AY</div>
      <div class="metric-big">₺1,284</div>
      <div class="metric-row">
        <div class="metric-col"><div class="lbl">Vergi hariç</div><div class="val">₺1,090</div></div>
        <div class="metric-col"><div class="lbl">Hesaplanan</div><div class="val">Bugün</div></div>
      </div>
    </div>
    <div class="card" style="margin-top:14px;cursor:pointer;" onclick="switchTab('profile');push('billing-profile')">
      <div class="card-row"><div class="card-title">TAM ABONELİK VE FATURALARI GÖRÜNTÜLE</div><div class="chev">${I.chev}</div></div>
    </div>
  </div>`;
}
function ScreenNotifications(){
  return `${navTop('Bildirimler')}
  <div class="pad" style="padding-top:2px;">
    ${['Fatura tahminin güncellendi: ₺1,284','Fiyatlar bu gece 22:00 sonrası düşecek','Bu hafta #6. sıraya yükseldin','Yeni ipucu: EV şarj programları'].map(t=>`
      <div class="card" style="cursor:default;margin-bottom:10px;padding:14px 16px;">
        <div style="display:flex;gap:10px;align-items:flex-start;">
          <div class="spark" style="color:var(--orange);margin-top:2px;">${I.spark}</div>
          <div style="font-size:13px;font-weight:600;line-height:1.4;">${t}</div>
        </div>
      </div>`).join('')}
  </div>`;
}

/* =========================================================
   SCREEN: LEADERBOARD
========================================================= */
function ScreenLeaderboard(){
  if(!isSub()){
    return `<div class="pad" style="padding-top:70px;">
      <div class="empty-state" style="margin-bottom:8px;">
        <div class="ic" style="background:var(--orange-soft);color:var(--orange);width:60px;height:60px;">${I.trophy}</div>
        <h3>Yarış. Tasarruf Et. XP Kazan.</h3>
        <p>Abone olduğunda gerçek sıralamanı, puan çizgini ve rakiplerini görebilirsin.</p>
      </div>
      ${guestUpsellCard('Liderlik tablosunu aç', 'Üst sıralara çıkmak için sadece aboneler, gerçek puan akışını ve rakiplerinin hareketlerini görür.', 'Liderlik tablosu')}
    </div>`;
  }
  const list = isB2B() ? BRANCHES : LEADERS;
  const top3 = list.slice(0,3), rest = list.slice(3);
  const meIdx = list.findIndex(l=>l.me);
  return `
  <div class="hdr" style="padding-top:16px;">
    <div style="display:flex;align-items:center;gap:10px;">
      ${isB2B() ? `<div class="avatar corp-avatar" style="width:46px;height:46px;">${I.building}</div>` : `<div class="avatar" style="width:46px;height:46px;font-size:16px;">${avatarInitial()}</div>`}
      <div>
        <p class="name" style="font-size:16px;">${displayShortName()}</p>
        <span class="badge-pill" style="background:var(--orange-soft);color:var(--orange);">${isB2B()?'Efficiency Tier 2':'Level 12'}</span>
      </div>
    </div>
  </div>
  <div class="pad xp-hero-pad">
    ${xpHeroBlock(isB2B())}
  </div>

  <div class="hscroll" style="padding:16px 20px 4px;margin:0;">
    ${['Ulusal','Arkadaşlar','Şehir'].map(f=> isB2B() ? '' : `<button class="filter-chip ${AppState.leaderboardFilter===f?'active':''}" onclick="AppState.leaderboardFilter='${f}';render()">${f}</button>`).join('')}
    ${isB2B() ? ['Bu Ay','Geçen Ay','YTD'].map((f,i)=>`<button class="filter-chip ${i===0?'active':''}">${f}</button>`).join(''):''}
  </div>

  <div class="podium">
    ${[top3[1],top3[0],top3[2]].map((l,idx)=>{
      const rank = idx===1?1:(idx===0?2:3);
      const heights = {1:64,2:46,3:36};
      const medals = {1:'🥇',2:'🥈',3:'🥉'};
      return `<div class="p ${rank===1?'first':''}" onclick="push('history')">
        <div class="medal">${medals[rank]}</div>
        <div class="av" style="background:${l.c}">${l.n[0]}</div>
        <div class="bar" style="height:${heights[rank]}px;color:var(--ink-soft);">#${rank}</div>
        <div class="name">${l.n.split(' ')[0]}</div>
        <div class="xpv">${l.xp.toLocaleString()} XP</div>
      </div>`;
    }).join('')}
  </div>

  <div class="pad" style="padding-top:6px;">
    <div class="card" style="cursor:default;">
      ${rest.map((l,i)=>`
        <div class="mini-row" style="cursor:pointer; ${l.me?'background:var(--blue-soft);margin:0 -18px;padding:9px 18px;border-radius:12px;':''}" onclick="push('history')">
          <div class="rank-num">${i+4}</div>
          <div class="avatar" style="background:${l.c}">${l.n[0]}</div>
          <div class="who"><div class="n">${l.n}</div><div class="x">${l.xp.toLocaleString()} XP</div></div>
          <div style="font-size:11px;font-weight:700;color:var(--green);">▲ 2</div>
        </div>`).join('')}
    </div>

    <div class="card" style="margin-top:14px;text-align:center;" onclick="openModal('invite')">
      <div style="font-weight:800;font-size:13.5px;margin-bottom:4px;">${isB2B()?'Bir meslektaşını davet et':'Arkadaşlarını davet et, bonus XP kazan'}</div>
      <div style="font-size:12px;color:var(--ink-soft);margin-bottom:12px;">${isB2B()?'Şubenizin verimlilik ekibini tabloya taşıyın.':'İkiniz de katıldıklarında +200 XP kazanırsınız.'}</div>
      <button class="btn-primary" style="padding:11px;">Bağlantıyı Paylaş</button>
    </div>
  </div>`;
}
function ScreenHistory(){
  return `${navTop('Sıralama Geçmişi')}
  <div class="pad" style="padding-top:2px;">
    <div class="chip-row">
      ${HISTORY_MONTHS.map((m,i)=>`<span class="filter-chip ${AppState.historyMonth===i?'active':''}" onclick="AppState.historyMonth=${i};render();">${m}</span>`).join('')}
    </div>
    <div class="card" style="margin-top:14px;cursor:default;">
      ${(isB2B()?BRANCHES:LEADERS).map((l,i)=>`
        <div class="mini-row">
          <div class="rank-num">${i+1}</div>
          <div class="avatar" style="background:${l.c}">${l.n[0]}</div>
          <div class="who"><div class="n">${l.n}</div><div class="x">${l.xp.toLocaleString()} XP · ${HISTORY_MONTHS[AppState.historyMonth]}</div></div>
        </div>`).join('')}
    </div>
  </div>`;
}

/* =========================================================
   TIPS — watch state, badges, recommendations
========================================================= */
function tipProgressKey(id){ return 't'+id.slice(1); }
function getTipProgress(id){ return AppState.tipsProgress[tipProgressKey(id)] ?? 0; }
function getTipWatchCount(id){ return AppState.tipsWatchCount[id] ?? 0; }
function getTipWatchState(id){
  const prog = getTipProgress(id);
  const count = getTipWatchCount(id);
  if(prog >= 100) return count > 1 ? 'rewatched' : 'completed';
  if(prog > 0) return 'progress';
  return 'unwatched';
}
function markVideoViewed(id){
  const key = tipProgressKey(id);
  const cur = AppState.tipsProgress[key] ?? 0;
  if(cur >= 100){
    AppState.tipsWatchCount[id] = (AppState.tipsWatchCount[id] ?? 1) + 1;
  } else {
    AppState.tipsProgress[key] = Math.min(100, cur + 40);
    if(AppState.tipsProgress[key] >= 100) AppState.tipsWatchCount[id] = AppState.tipsWatchCount[id] ?? 1;
  }
}
function completedTipCount(){
  return TIPS.filter(t=>getTipProgress(t.id)>=100).length;
}
function getTipAchievements(){
  const done = completedTipCount();
  return TIP_ACHIEVEMENTS.map(a=>({...a, unlocked: done >= a.need}));
}
function similarTips(currentId, limit=4){
  const watched = TIPS.filter(t=>getTipProgress(t.id)>0);
  const watchedTags = new Set(watched.flatMap(t=>t.tags));
  const current = TIPS.find(t=>t.id===currentId);
  return TIPS.filter(t=>t.id!==currentId)
    .map(t=>{
      let score = t.tags.filter(tag=>watchedTags.has(tag)).length;
      if(current && t.cat===current.cat) score += 2;
      if(getTipWatchState(t.id)==='progress') score += 3;
      return {t, score};
    })
    .sort((a,b)=>b.score-a.score)
    .slice(0, limit)
    .map(x=>x.t);
}
function inProgressTips(){
  return TIPS.filter(t=>{
    const p = getTipProgress(t.id);
    return p > 0 && p < 100;
  });
}
function tipBadgeHTML(badges){
  return (badges||[]).map(b=>{
    if(b==='new') return `<span class="video-badge is-new">YENİ</span>`;
    if(b==='popular') return `<span class="video-badge is-popular">POPÜLER</span>`;
    return '';
  }).join('');
}
function tipStatusOverlay(t){
  const state = getTipWatchState(t.id);
  const prog = getTipProgress(t.id);
  const count = getTipWatchCount(t.id);
  if(state==='completed') return `<div class="done-badge">${I.check}</div>`;
  if(state==='rewatched') return `<div class="done-badge">${I.check}</div><div class="replay-count">×${count}</div>`;
  if(state==='progress') return `<div class="prog"><i style="width:${prog}%"></i></div>`;
  return '';
}
function tipCardHTML(t, width, opts={}){
  const state = getTipWatchState(t.id);
  const compact = opts.compact;
  return `<div class="videocard is-${state}${compact?' is-compact':''}" style="${width?`min-width:${width}px;`:''}" onclick="push('video',{id:'${t.id}'})">
    <div class="thumb">
      ${state==='unwatched' ? `<div class="thumb-unwatched">${I.play}</div>` : `<div class="thumb-play">${I.play}</div>`}
      <div class="dur">${t.dur}</div>
      <div class="thumb-badges">${tipBadgeHTML(t.badges)}</div>
      ${tipStatusOverlay(t)}
    </div>
    <div class="info">
      <div class="cat">${t.cat} · ${t.diff}</div>
      <div class="t">${t.title}</div>
      ${state==='progress'?`<div class="watch-pct">%${getTipProgress(t.id)} izlendi</div>`:''}
      ${state==='rewatched'?`<div class="watch-pct">${getTipWatchCount(t.id)} kez izlendi</div>`:''}
    </div>
  </div>`;
}
function featuredTipHTML(){
  const t = TIPS.find(x=>x.id===AppState.featuredTipId) || TIPS[0];
  const state = getTipWatchState(t.id);
  return `<div class="featured-video" onclick="push('video',{id:'${t.id}'})">
    <div class="featured-video-thumb is-${state}">
      ${I.play}
      <div class="featured-editor-tag">Editörün Seçimi · Bu Hafta</div>
      <div class="thumb-badges">${tipBadgeHTML(t.badges)}</div>
      <div class="dur">${t.dur}</div>
      ${tipStatusOverlay(t)}
    </div>
    <div class="featured-video-body">
      <div class="cat">${t.cat} · ${t.diff}</div>
      <div class="featured-title">${t.title}</div>
      <div class="featured-sub">Editör ekibimizin bu hafta öne çıkardığı içerik — tasarruf alışkanlıklarına en hızlı başlangıç.</div>
    </div>
  </div>`;
}
function tipAchievementsHTML(){
  const achievements = getTipAchievements();
  const done = completedTipCount();
  return `<div class="tip-achievements">
    <div class="tip-achievements-head">
      <span class="tip-achievements-title">İzleme Rozetlerin</span>
      <span class="tip-achievements-count">${done}/${TIPS.length} video</span>
    </div>
    <div class="hscroll tip-ach-scroll">
      ${achievements.map(a=>`
        <div class="tip-achievement ${a.unlocked?'is-unlocked':''}">
          <div class="tip-achievement-ic">${a.icon}</div>
          <div class="tip-achievement-lbl">${a.label}</div>
          ${a.unlocked?`<div class="tip-achievement-ok">✓</div>`:`<div class="tip-achievement-need">${a.need} video</div>`}
        </div>`).join('')}
    </div>
  </div>`;
}

/* =========================================================
   SCREEN: TIPS
========================================================= */
const TAG_FILTERS = ['Başlangıç','Orta','İleri','Akıllı Ev','Elektrikli Araç','PTF','Yapay Zeka'];
function toggleTipFilter(f){
  const s = AppState.filters.tips;
  const key = f.toLowerCase();
  s.has(key) ? s.delete(key) : s.add(key);
  render();
}
function filteredTips(){
  const s = AppState.filters.tips, q = AppState.filters.tipsSearch.toLowerCase();
  return TIPS.filter(t=>{
    const matchTag = s.size===0 || [...s].some(f=>t.tags.includes(f));
    const matchQ = !q || t.title.toLowerCase().includes(q);
    return matchTag && matchQ;
  });
}
function ScreenTips(){
  const list = filteredTips();
  return `
  <div class="hdr" style="padding-top:16px;"><p class="name">Enerji Tasarrufu İpuçları</p></div>
  <div class="pad" style="padding-top:8px;">
    <div style="position:relative;">
      <div style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--ink-faint);">${I.search}</div>
      <input id="tipsearch" oninput="AppState.filters.tipsSearch=this.value;renderTipsInPlace()" placeholder="İpucu, video ve rehber ara"
        style="width:100%;padding:12px 14px 12px 38px;border-radius:14px;border:1px solid var(--hairline);background:var(--surface);font-family:var(--font);font-size:13.5px;color:var(--ink);" value="${AppState.filters.tipsSearch}">
    </div>
  </div>
  <div class="hscroll" style="padding:0 20px 4px;">
    ${TAG_FILTERS.map(f=>`<button class="filter-chip ${AppState.filters.tips.has(f.toLowerCase())?'active':''}" onclick="toggleTipFilter('${f}')">${f}</button>`).join('')}
  </div>

  <div class="pad" id="tips-results" style="padding-top:14px;">
    ${tipsResultsHTML(list)}
  </div>`;
}
function tipsResultsHTML(list){
  if(list.length===0){
    return `<div class="empty-state" style="padding-top:20px;">
      <div class="ic">${I.search}</div>
      <h3>İpucu bulunamadı</h3>
      <p>Farklı bir arama terimi deneyin ya da filtreleri temizleyin.</p>
    </div>`;
  }
  const featuredInList = list.some(t=>t.id===AppState.featuredTipId);
  const continueList = inProgressTips().filter(t=>list.some(x=>x.id===t.id));
  const similar = similarTips(AppState.featuredTipId, 4).filter(t=>list.some(x=>x.id===t.id));
  const gridList = list.filter(t=>t.id!==AppState.featuredTipId || !featuredInList);

  return `
    ${featuredInList ? featuredTipHTML() : ''}
    ${tipAchievementsHTML()}

    ${continueList.length ? `
    <h2 class="section-title" style="margin-top:18px;">Kaldığın Yerden Devam Et</h2>
    <div class="hscroll">
      ${continueList.map(t=>tipCardHTML(t, 200)).join('')}
    </div>` : ''}

    ${similar.length ? `
    <h2 class="section-title"><span style="display:flex;align-items:center;gap:5px;">${I.spark} İzleme geçmişine göre öneriler</span></h2>
    <div class="hscroll">
      ${similar.map(t=>tipCardHTML(t, 190)).join('')}
    </div>` : ''}

    <h2 class="section-title">Tüm İpuçları</h2>
    <div class="grid2">
      ${gridList.map(t=>tipCardHTML(t)).join('')}
    </div>

    <h2 class="section-title" style="margin-top:22px;">Volt Hakkında</h2>
    <div class="group" style="margin-top:0;">
      ${settingsRow(I.info, '#2E7D32', 'Biz kimiz?', 'Volt, tüketiminizi daha şeffaf ve verimli yönetmenize yardımcı olan dijital enerji platformudur.', `push('about-volt')`)}
      ${settingsRow(I.shield, '#1FAA59', 'Ön ödemeniz nerede tutuluyor?', 'Ön ödemeleriniz, mevzuata uygun korumalı hesaplarda ve Volt bakiyesinden ayrı tutulur.', `push('prepayment-info')`)}
      ${settingsRow(I.file, '#FF8A1E', 'KVKK haklarınız', 'Verilerinize erişme, düzeltme, silme ve işlenmesine itiraz etme haklarına sahipsiniz.', `push('privacy')`)}
    </div>`;
}
function renderTipsInPlace(){
  const el = document.getElementById('tips-results');
  if(el) el.innerHTML = tipsResultsHTML(filteredTips());
}
function ScreenVideo(params){
  const t = TIPS.find(x=>x.id===params.id) || TIPS[0];
  const saved = AppState.savedTips.has(t.id);
  const state = getTipWatchState(t.id);
  const achievements = getTipAchievements().filter(a=>a.unlocked);
  return `${navTop('')}
  <div style="margin:-14px -0px 0;padding:0 0px;">
    <div class="video-player is-${state}" style="height:200px;background:linear-gradient(135deg,#101321,#1b2340);display:flex;align-items:center;justify-content:center;position:relative;">
      ${I.play}
      <div class="thumb-badges" style="top:10px;left:10px;">${tipBadgeHTML(t.badges)}</div>
      ${tipStatusOverlay(t)}
      <div style="position:absolute;bottom:10px;left:20px;color:rgba(255,255,255,.7);font-size:11px;font-weight:700;">${t.dur} · ${t.diff}</div>
      ${state==='progress'?`<div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:rgba(255,255,255,.25);"><i style="display:block;height:100%;width:${getTipProgress(t.id)}%;background:var(--green);"></i></div>`:''}
    </div>
  </div>
  <div class="pad">
    <div class="cat" style="color:var(--blue);font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.05em;">${t.cat}</div>
    <h1 style="font-size:19px;font-weight:800;margin:6px 0 10px;letter-spacing:-.01em;">${t.title}</h1>
    <p style="font-size:13px;color:var(--ink-soft);line-height:1.6;margin:0 0 14px;">Bu akışın nasıl çalıştığını, ortalama ne kadar tasarruf sağladığını ve beş dakika içinde nasıl kurabileceğinizi adım adım anlatıyoruz; Volt müşterilerinden gerçek örneklerle destekliyor.</p>
    ${achievements.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">${achievements.map(a=>`<span class="badge-pill" style="background:var(--green-soft);color:var(--green);">${a.icon} ${a.label}</span>`).join('')}</div>`:''}

    <div class="action-row">
      <button class="action-pill is-accent" onclick="showToast('Geri bildiriminiz için teşekkür ederiz')"><span class="icon">${I.thumbsUp}</span><span>Yararlı</span></button>
      <button class="action-pill" onclick="showToast('Geri bildiriminiz kaydedildi')"><span class="icon">${I.thumbsDown}</span><span>Yararlı değil</span></button>
    </div>
    <div class="action-row">
      <button class="action-pill ${saved?'is-positive':''}" onclick="${isRegPlus()?`toggleSave('${t.id}')`:`openModal('upgrade',{feature:'İpucu kaydetme'})`}">
        <span class="icon">${I.bookmark}</span><span>${saved?'Kaydedildi':'Kaydet'}</span>
      </button>
      <button class="action-pill" onclick="showToast('Paylaşım ekranı açıldı')"><span class="icon">${I.share}</span><span>Paylaş</span></button>
    </div>

    <h2 class="section-title">Benzer içerikler</h2>
    <div class="hscroll">
      ${similarTips(t.id, 4).map(x=>tipCardHTML(x, 150)).join('')}
    </div>
  </div>`;
}
function toggleSave(id){
  AppState.savedTips.has(id) ? AppState.savedTips.delete(id) : AppState.savedTips.add(id);
  render();
}



/* =========================================================
   SCREEN: PROFILE & DETAIL SCREENS (TÜRKÇE VE DETAYLANDIRILMIŞ)
========================================================= */

function settingsRow(icon,color,label,sub,onclick){
  const handler = typeof onclick === 'function' ? onclick() : (onclick || '');
  const safeHandler = typeof handler === 'string' ? handler : '';
  return `<div class="settings-row" onclick="${safeHandler}">
    <div class="ic" style="background:${color}">${icon}</div>
    <div class="lbl">${label}${sub ? `<div class="sub">${sub}</div>` : ''}</div>
    <div class="chev">${I.chev}</div>
  </div>`;
}

function settingsRowToggle(icon,color,label,on){
  return `<div class="settings-row" style="cursor:pointer;" onclick="toggleNightMode()">
    <div class="ic" style="background:${color}">${icon}</div>
    <div class="lbl">${label}</div>
    <div class="toggle ${on?'on':''}"><i></i></div>
  </div>`;
}

function toggleNightMode(){
  AppState.theme = AppState.theme==='dark' ? 'light':'dark';
  haptic('medium');
  syncThemeButtons();
  render();
}

function triggerSignOut(){
  if(confirm('Oturumu kapatmak istediğinize emin misiniz?')){
    AppState.user='guest';
    AppState.tab='dashboard';
    AppState.stacks = {
      dashboard:[{screen:'dashboard',params:{}}],
      leaderboard:[{screen:'leaderboard',params:{}}],
      tips:[{screen:'tips',params:{}}],
      profile:[{screen:'profile',params:{}}]
    };
    render();
    showToast('Oturum kapatıldı');
  }
}

function ScreenProfile(){
  const badge = userBadgeLabel();

  return `
  <!-- 1. Sayfa Başlığı ve Kullanıcı Özeti (Header) -->
  <div class="hdr" style="padding-top:16px; cursor:pointer;" onclick="push('user-info')">
    <div style="display:flex;align-items:center;gap:12px;">
      ${isB2B() ? `<div class="avatar corp-avatar" style="width:56px;height:56px;">${I.building}</div>` : `<div class="avatar" style="width:56px;height:56px;font-size:20px;">${avatarInitial()}</div>`}
      <div style="flex:1;">
        <p class="name" style="font-size:17px; font-weight:700;">${displayName()}</p>
        ${isB2B() ? `<div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">${CORP_PROFILE.branchName} · ${CORP_PROFILE.contactName}</div>` : ''}
        <span class="badge-pill" style="background:var(--blue-soft);color:var(--blue);margin-top:2px;">${badge}</span>
        ${isSub() ? `<div style="font-size:11.5px;color:var(--ink-soft);margin-top:3px;">${isB2B()?'7.640':'3.640'} XP</div>` : ''}
      </div>
      <div class="chev">${I.chev}</div>
    </div>
  </div>

  <div class="pad" style="padding-top:10px;">
    ${AppState.user==='guest' ? `
      <!-- Abone Olmayanlar İçin 9 Adımlık Akış Tetikleyici -->
      <div class="sub-profile-cta">
        <div class="sub-illus" style="max-width:80px;height:72px;margin-bottom:10px;">${SUB_ILLUS.person}</div>
        <div class="sub-badge-row" style="justify-content:center;margin-bottom:10px;">
          <span class="sub-badge">${I.bolt} Akıllı Tarife</span>
          <span class="sub-badge is-peach">${I.leaf} Tasarruf</span>
        </div>
        <div class="sub-cta-title">Akıllı Tarifeye Geçiş Yapın</div>
        <div class="sub-cta-desc">Manisa genelinde dinamik fiyatlandırma avantajıyla faturanızı düşürün. Hemen 9 adımlık hızlı başvurunuzu başlatın.</div>
        <button class="btn-primary" onclick="openModal('subscribe')">
          Abonelik Başvurusunu Başlat (9 Adım)
        </button>
      </div>
    ` : ''}

    <!-- 2. TASARRUF KARNEM VE PERFORMANSIM -->
    <div class="group">
      <div class="settings-row" onclick="${isSub() ? `push('savings')` : `openModal('upgrade',{feature:'Tasarruf Raporu'})`}">
        <div class="ic" style="background:#1FAA59">${I.leaf}</div>
        <div class="lbl">
          ${isB2B() ? 'Şirket Verimlilik Paneli' : 'Tasarruf Raporu'}
          <div class="sub">Karbon tasarrufu, ağaç eşdeğeri ve analizler</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>

      <!-- 4. CİHAZLARIM VE PLANLAMALARIM (Faz 2) -->
      <div class="settings-row" onclick="${isSub() ? `push('devices')` : `openModal('upgrade',{feature:'Bağlı Cihazlar'})`}">
        <div class="ic" style="background:#2E7D32">${I.device}</div>
        <div class="lbl">
          Bağlı Cihazlar
          <div class="sub">Faz 2 · Akıllı ev entegrasyonu ve anlık tüketimler</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>
    </div>

    <!-- 3. ABONELİĞİM VE FATURALANDIRMA -->
    <div class="group">
      ${isSub() ? 
        settingsRow(I.card, '#FF8A1E', 'Abonelik & Faturalandırma', 'Tarife detayları, sayaç ve fatura geçmişi', `push('billing-profile')`) : 
        settingsRow(I.card, '#FF8A1E', 'Üyelik Yükseltme', 'Fatura geçmişi ve tarife detayları için yükseltin', `openModal('upgrade',{feature:'Fatura Geçmişi'})`)
      }
    </div>

    <!-- 6. HESAP, AYARLAR VE DESTEK -->
    <div class="group">
      ${settingsRow(I.bellset, '#FF8A1E', 
        'Bildirim Tercihleri', 
        'Fiyat uyarıları, yapay zeka tüyoları ve hatırlatıcılar', 
        `push('notif-settings')`
      )}
      ${settingsRowToggle(I.moon, '#101114', 'Gece Modu', AppState.theme==='dark')}
      ${settingsRow(I.globe, '#2E7D32', 'Dil / Language', 'Türkçe (TR)', `push('language')`)}
      ${settingsRow(I.shield, '#1FAA59', 'Gizlilik (KVKK / GDPR)', 'Veri izinleri ve silme talepleri', `push('privacy')`)}
    </div>

    <!-- 5. HEDEF BELİRLEME (Faz 2) -->
    <div class="group">
      <div class="settings-row" onclick="${isSub() ? `push('goals')` : `openModal('upgrade',{feature:'Fatura Hedefleri'})`}">
        <div class="ic" style="background:#F5A524">${I.target}</div>
        <div class="lbl">
          Fatura Hedefi Belirleme
          <div class="sub">Faz 2 · Aylık bütçe takibi ve kalan limiti gör</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>
    </div>

    <!-- 6. DESTEK -->
    <div class="group">
      <div class="settings-row" onclick="isRegPlus() ? openModal('chat') : openModal('subscribe')">
        <div class="ic" style="background:#1FAA59">${I.chat}</div>
        <div class="lbl">
          Canlı Destek
          <div class="sub">${isRegPlus() ? 'Müşteri temsilcisine bağlanın' : 'Abonelik gereklidir'}</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>
      ${settingsRow(I.file, '#FF8A1E', 'Ticket Aç', 'Talebinizi oluşturun ve durumunu takip edin', `push('support-ticket')`)}
      ${settingsRow(I.info, '#2E7D32', 'Sık Sorulan Sorular', 'Abonelik, ödeme ve uygulama hakkında hızlı yanıtlar', `push('faq')`)}
    </div>

    <!-- 7. ÇIKIŞ YAP -->
    ${isRegPlus() ? `
    <div class="group" style="margin-top:24px;">
      <div class="settings-row" style="cursor:pointer;" onclick="triggerSignOut()">
        <div class="ic" style="background:var(--peak-soft);color:var(--peak);">${I.logout}</div>
        <div class="lbl" style="color:var(--peak); font-weight:700;">Oturumu Kapat</div>
      </div>
    </div>` : ''}
  </div>`;
}
/* =========================================================
   DETAY EKRANLARI (SCREENS)
========================================================= */

function ScreenSavings(){
  return `${navTop(isB2B() ? 'Kurumsal Tasarruf Paneli' : 'Tasarruf Raporum')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default; text-align:center; background: linear-gradient(135deg, var(--green-soft), var(--surface)); border-color: var(--green);">
      <div class="card-title" style="color: var(--green); font-weight:700;">TOPLAM BİRİKEN PUAN (XP)</div>
      <div class="metric-big" style="font-size:36px; color: var(--ink); margin: 8px 0;">
        ${isB2B() ? '48.220' : '3.640'} XP
      </div>
      <div class="metric-sub" style="color: var(--green); font-weight:600;">⚡ Bu ay %12 daha fazla enerji tasarrufu sağladınız!</div>
    </div>

    <div class="card" style="margin-top:14px; cursor:default;">
      <div class="card-title" style="margin-bottom:12px; font-weight:700;">
        ${isB2B() ? 'ŞUBE' : 'SİZ'} VS. MANİSA İL ORTALAMASI
      </div>
      <p class="metric-sub" style="margin-bottom:14px;">Son 30 günlük elektrik tüketiminizin bölgenizdeki benzer hanelerle kıyaslaması.</p>
      
      <div style="display:flex; align-items:flex-end; gap:20px; height:90px; margin-bottom:15px; padding: 0 10px;">
        <div style="flex:1; text-align:center;">
          <div style="height:45px; background:var(--green); border-radius:6px 6px 0 0; transition: height 0.5s;"></div>
          <div style="font-size:11px; margin-top:6px; font-weight:700; color:var(--ink);">Siz (180 kWh)</div>
        </div>
        <div style="flex:1; text-align:center;">
          <div style="height:75px; background:var(--hairline); border-radius:6px 6px 0 0; transition: height 0.5s;"></div>
          <div style="font-size:11px; margin-top:6px; font-weight:700; color:var(--ink-soft);">Ortalama (240 kWh)</div>
        </div>
      </div>
      <div class="trend down" style="font-weight:700; color:var(--green);">
        ▼ Ortalamanın %25 altında enerji tükettiniz!
      </div>
    </div>

    <div class="card" style="margin-top:14px; cursor:default;">
      <div class="card-title" style="margin-bottom:10px; display:flex; align-items:center; gap:6px; color: var(--green);">
        🌳 ÇEVRESEL ETKİ RAPORU
      </div>
      <div class="metric-row" style="margin-top:0; padding-top:0; border:none;">
        <div class="metric-col">
          <div class="lbl">Engellenen CO₂</div>
          <div class="val" style="color: var(--ink); font-size: 20px;">86 kg</div>
        </div>
        <div class="metric-col">
          <div class="lbl">Kurtarılan Ağaç</div>
          <div class="val" style="color: var(--green); font-size: 20px;">🌳 4 Ağaç</div>
        </div>
      </div>
      <p class="metric-sub" style="margin-top:10px; border-top:1px solid var(--hairline); padding-top:10px;">
        Doğaya katkınız, 1.200 km yol yapan benzinli bir aracın karbon salınımını sıfırlamaya eşdeğerdir.
      </p>
    </div>

    <button class="btn-primary" style="margin-top:16px;" onclick="showToast('Paylaşım ekranı açıldı!')">
      Tasarrufumu Sosyal Medyada Paylaş
    </button>
  </div>`;
}

function ScreenDevices(){
  const devices = [
    {id: 'ac', n:'Salon Kliması', w:'1200W', s:'Açık', desc: 'Eko Tasarruf Modu aktif'},
    {id: 'heater', n:'Termosifon / Isıtıcı', w:'0W', s:'Beklemede', desc: 'Akıllı zamanlama bekliyor'},
    {id: 'ev', n:'Elektrikli Araç Şarjı (EV)', w:'2200W', s:'Açık', desc: 'Sadece ucuz saatlerde şarj et aktif'}
  ];

  return `${navTop('Akıllı Bağlı Cihazlar')}
  <div class="pad" style="padding-top:2px;">
    <p class="metric-sub" style="margin-bottom:14px;">
      Akıllı ev entegrasyonu (Faz 2) ile cihazlarınızı ucuz tarife saatlerine göre otomatik planlayın.
    </p>

    ${devices.map(d => `
      <div class="card" style="margin-bottom:12px; cursor:default;">
        <div class="card-row" style="align-items: center; justify-content: space-between;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div class="ic" style="width:40px; height:40px; border-radius:10px; background:var(--blue-soft); color:var(--blue); display:flex; align-items:center; justify-content:center; font-size:18px;">
              🔌
            </div>
            <div>
              <div style="font-weight:700; font-size:14px;">${d.n}</div>
              <div style="font-size:11.5px; color:var(--ink-soft);">${d.desc}</div>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-weight:700; font-size:13px; margin-bottom:4px; color:${d.s==='Açık'?'var(--green)':'var(--ink-soft)'};">${d.w}</div>
            <span class="badge-pill" style="background:${d.s==='Açık'?'var(--green-soft)':'var(--surface-2)'}; color:${d.s==='Açık'?'var(--green)':'var(--ink-soft)'};">
              ${d.s}
            </span>
          </div>
        </div>
        
        <div style="display:flex; gap:8px; margin-top:12px; border-top:1px solid var(--hairline); padding-top:10px;">
          <button class="btn-secondary" style="padding:4px 8px; font-size:11px; width:auto; flex:1;" 
                  onclick="showToast('${d.n} için akıllı zamanlayıcı açıldı.')">
            📅 Planlama Yap (Ucuz Saat)
          </button>
          <button class="btn-secondary" style="padding:4px 8px; font-size:11px; width:auto; border-color: var(--peak); color: var(--peak);" 
                  onclick="showToast('${d.n} uzaktan kapatıldı.')">
            🔌 Uzaktan Kapat
          </button>
        </div>
      </div>`).join('')}
  </div>`;
}

function ScreenBillingProfile(){
  return `${navTop('Abonelik & Fatura')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default;">
      <div class="card-title" style="color:var(--blue); margin-bottom:12px;">SÖZLEŞME VE ABONELİK BİLGİLERİ</div>
      <div class="metric-row" style="margin-top:0; padding-top:0; border:none;">
        <div class="metric-col">
          <div class="lbl">Sözleşme Tipi</div>
          <div class="val" style="font-size:14px; font-weight:700;">Bireysel Mesken</div>
        </div>
        <div class="metric-col">
          <div class="lbl">Tarife Planı</div>
          <div class="val" style="font-size:14px; font-weight:700; color:var(--green);">Dinamik Akıllı Saat</div>
        </div>
      </div>
      <div class="metric-row" style="margin-top:10px; padding-top:10px;">
        <div class="metric-col">
          <div class="lbl">Akıllı Sayaç Seri No</div>
          <div class="val" style="font-size:14px; font-family:monospace; color:var(--ink-soft);">TR-88213456</div>
        </div>
      </div>
    </div>

    <h2 class="section-title" style="margin: 18px 0 10px; font-size: 14px; font-weight:700;">GEÇMİŞ FATURALARIM</h2>
    <div class="card" style="padding: 0;">
      ${['Haziran 2026','Mayıs 2026','Nisan 2026'].map((m,i)=>`
        <div class="mini-row" style="cursor:pointer; padding: 14px 16px; border-bottom: ${i===2?'none':'1px solid var(--hairline)'};" 
             onclick="${isSub() ? `push('invoice',{m:'${m}'})` : `openModal('upgrade',{feature:'Fatura Geçmişi'})`} ">
          <div class="ic" style="width:34px; height:34px; border-radius:8px; background:var(--surface-2); display:flex; align-items:center; justify-content:center; color:var(--ink-soft);">
            📄
          </div>
          <div class="who" style="margin-left:12px;">
            <div class="n" style="font-size:13.5px; font-weight:700;">${m} Dönemi</div>
            <div class="x">Ödenen Tutar: ₺${1180+i*40}</div>
          </div>
          <span class="badge-pill" style="background:var(--green-soft); color:var(--green); font-size:11px; padding:4px 8px; border-radius:8px;">Ödendi</span>
        </div>`).join('')}
    </div>
  </div>`;
}

function ScreenInvoice(params){
  return `${navTop(params.m || 'Fatura Detayı')}
  <div class="pad" style="padding-top:2px; text-align:center;">
    <div class="card" style="cursor:default; padding:40px 20px;">
      <div class="ic" style="width:60px; height:60px; border-radius:14px; background:var(--blue-soft); color:var(--blue); display:flex; align-items:center; justify-content:center; margin:0 auto 16px; font-size:24px;">
        📄
      </div>
      <div style="font-weight:800; font-size:16px; color:var(--ink);">${params.m} Dönemi Faturası</div>
      <div style="font-size:12px; color:var(--ink-soft); margin-top:6px; font-family: monospace;">Fatura No: VOLT-2026-${Math.floor(Math.random()*10000)}</div>
      
      <div style="border-top:1px solid var(--hairline); margin-top:20px; padding-top:15px; text-align:left;">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
          <span style="color:var(--ink-soft);">Tüketilen Enerji:</span>
          <strong style="color:var(--ink);">195 kWh</strong>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
          <span style="color:var(--ink-soft);">Vergiler & Fonlar:</span>
          <strong style="color:var(--ink);">₺142,50</strong>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:14px; font-weight:700; border-top:1px dashed var(--hairline); padding-top:8px;">
          <span>Toplam Tutar:</span>
          <span style="color:var(--blue);">₺1.240,00</span>
        </div>
      </div>
    </div>
    
    <button class="btn-primary" style="margin-top:16px;" onclick="showToast('Fatura PDF\\'i indirildi!')">
      Faturayı PDF Olarak İndir
    </button>
  </div>`;
}

function ScreenGoals(){
  const currentGoal = AppState.billGoal || 1500;
  const currentEst = AppState.billEstimate || 1100;
  const remainingPercent = Math.max(0, Math.round(((currentGoal - currentEst) / currentGoal) * 100));

  return `${navTop('Fatura Hedefi Belirleme')}
  <div class="pad" style="padding-top:2px;">
    <p class="metric-sub" style="margin-bottom:14px;">
      Aylık harcamak istediğiniz maksimum fatura limitini belirleyin. Volt, sizi bu limitte tutmak için tüyolar versin.
    </p>

    <div class="card" style="margin-bottom:14px;">
      <div class="field" style="margin:0;">
        <label style="font-weight:700;">Aylık Fatura Hedefiniz (TL)</label>
        <div style="display:flex; gap:10px; margin-top:6px;">
          <input type="number" id="goalInput" value="${currentGoal}" style="flex:1; padding:10px; border-radius:8px; border:1px solid var(--hairline);">
          <button class="btn-primary" style="width:auto; padding:0 20px;" 
                  onclick="AppState.billGoal = parseInt(document.getElementById('goalInput').value); showToast('Aylık fatura hedefiniz güncellendi!'); render();">
            Kaydet
          </button>
        </div>
      </div>
    </div>

    <div class="card" style="text-align:center; cursor:default;">
      <div style="font-weight:700; margin-bottom:14px;">GÜNCEL DURUM ANALİZİ</div>
      <div style="position:relative; width:120px; height:120px; margin:0 auto;">
        ${ringSVG(0.73, 120, 11, 'var(--green)')}
        <div class="ring-center" style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); text-align:center;">
          <div class="xp" style="font-size:20px; font-weight:800; color:var(--ink);">%${remainingPercent}</div>
          <div class="need" style="font-size:10px; color:var(--ink-soft);">Kaldı</div>
        </div>
      </div>
      <div style="font-weight:700; font-size:14px; margin-top:16px; color:var(--green);">
        Aylık hedefinize ulaşmak için %${remainingPercent} bütçeniz kaldı.
      </div>
      <div style="font-size:11.5px; color:var(--ink-soft); margin-top:6px;">
        Mevcut tüketim hızınızla bu ay tahmini fatura tutarınız: <strong>₺${currentEst}</strong> olacaktır.
      </div>
    </div>
  </div>`;
}

function ScreenNotifSettings(){
  const items = [
    ['Anlık Fiyat Uyarıları', true, 'Tarife saat geçişlerinde anlık bildirim al.'],
    ['Yapay Zeka Tasarruf Önerileri', true, 'Evine özel tüketim azaltma tüyoları.'],
    ['Haftalık Rapor Hatırlatıcıları', false, 'Haftalık gelişim grafiklerin hazır olduğunda duyur.'],
    ['Fatura ve Ödeme Hatırlatmaları', true, 'Son ödeme tarihi ve tahmini aşım uyarıları.']
  ];
  return `${navTop('Bildirim Ayarları')}
  <div class="pad" style="padding-top:2px;">
    <p class="metric-sub" style="margin-bottom:14px;">Elektrik fiyat değişimlerinden ve akıllı tasarruf önerilerinden anında haberdar olun.</p>
    <div class="group">
      ${items.map(([l, on, desc]) => `
        <div class="settings-row" style="flex-direction: column; align-items: flex-start; padding: 14px 16px;">
          <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
            <div style="font-weight:700; font-size:13.5px; color:var(--ink);">${l}</div>
            <div class="toggle ${on?'on':''}" onclick="this.classList.toggle('on'); showToast('Tercih kaydedildi');">
              <i></i>
            </div>
          </div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:4px;">${desc}</div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

function ScreenLanguage(){
  const languages = ['Türkçe (TR)', 'English (US)', 'Deutsch', 'Français'];
  return `${navTop('Dil / Language')}
  <div class="pad" style="padding-top:2px;">
    <p class="metric-sub" style="margin-bottom:14px;">Lütfen uygulamayı kullanmak istediğiniz dili seçiniz.</p>
    <div class="group">
      ${languages.map((l, i) => `
        <div class="settings-row" style="cursor:pointer;" onclick="showToast('${l} dili seçildi.');">
          <div class="lbl" style="font-weight: ${i===0?'700':'normal'};">${l}</div>
          ${i===0 ? `<div style="color:var(--blue); font-weight:bold;">✓ Seçili</div>` : ''}
        </div>`).join('')}
    </div>
  </div>`;
}

function ScreenPrivacy(){
  return `${navTop('KVKK ve Gizlilik')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default; margin-bottom:12px;">
      <div class="card-title" style="margin-bottom:8px; color:var(--blue);">📊 VERİLERİNİZ NASIL İŞLENİR?</div>
      <p style="font-size:12.5px; color:var(--ink-soft); line-height:1.55; margin:0;">
        Volt, akıllı sayaçlarınızdan aldığı anlık elektrik sarfiyat verilerini yapay zeka analizleriyle işler. Bu veriler yalnızca faturanızı düşürmek ve size akıllı bildirimler göndermek için kullanılır. Üçüncü taraflarla asla paylaşılmaz.
      </p>
    </div>
    
    <div class="card" style="cursor:default; margin-bottom:12px;">
      <div class="card-title" style="margin-bottom:8px; color:var(--green);">🛡️ KVKK HAKLARINIZ</div>
      <p style="font-size:12.5px; color:var(--ink-soft); line-height:1.55; margin:0;">
        6698 Sayılı KVKK kapsamında, dilediğiniz an kişisel verilerinizi indirmeyi talep edebilir, işlenmesini durdurabilir ya da üyeliğinizi sonlandırarak verilerinizin tamamen silinmesini isteyebilirsiniz.
      </p>
    </div>

    <button class="btn-primary" style="margin-top:14px; margin-bottom:10px;" onclick="showToast('Veri talebi alındı! İndirme linki e-postanıza gönderilecektir.')">
      Tüm Verilerimi İndir (.JSON)
    </button>
    <button class="btn-text" style="color:var(--peak); width:100%; text-align:center;" onclick="confirm('Hesabınızı ve tüm verilerinizi silmek istediğinize emin misiniz?') ? showToast('Talebiniz alınmıştır') : ''">
      Hesabımı ve Verilerimi Kalıcı Olarak Sil
    </button>
  </div>`;
}

function ScreenAboutVolt(){
  return `${navTop('Biz Kimiz?')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default;">
      <div class="card-title" style="margin-bottom:8px;color:var(--green);">⚡ VOLT</div>
      <p style="font-size:13px;color:var(--ink-soft);line-height:1.6;margin:0;">Volt, enerji tüketimini anlaşılır hale getiren; fiyatları, tüketimi ve tasarruf fırsatlarını tek yerde sunan dijital enerji platformudur. Amacımız herkesin enerjisini daha bilinçli ve verimli yönetebilmesidir.</p>
    </div>
  </div>`;
}

function ScreenPrepaymentInfo(){
  return `${navTop('Ön Ödemeniz')}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="cursor:default;">
      <div class="card-title" style="margin-bottom:8px;color:var(--green);">🛡️ GÜVENLE KORUNUR</div>
      <p style="font-size:13px;color:var(--ink-soft);line-height:1.6;margin:0;">Ön ödemeniz, ilgili mevzuata uygun şekilde korumalı müşteri hesaplarında tutulur. Volt’un işletme bakiyesinden ayrı izlenir ve yalnızca elektrik tedarik hizmetiniz kapsamında kullanılır.</p>
    </div>
  </div>`;
}

function ScreenSupportTicket(){
  return `${navTop('Ticket Aç')}
  <div class="pad" style="padding-top:2px;">
    <p class="metric-sub" style="margin-bottom:14px;">Talebinizi iletin; destek ekibimiz size en kısa sürede dönüş yapsın.</p>
    <div class="card" style="cursor:default;">
      <div class="field"><label>Konu</label><input placeholder="Örn. Fatura hakkında"></div>
      <div class="field"><label>Mesajınız</label><textarea placeholder="Talebinizi kısaca anlatın" style="width:100%;min-height:120px;padding:12px;border-radius:12px;border:1px solid var(--hairline);background:var(--surface);color:var(--ink);font:inherit;resize:vertical;"></textarea></div>
      <button class="btn-primary" onclick="showToast('Ticket oluşturuldu: #VLT-2048')">Talebi Gönder</button>
    </div>
  </div>`;
}

function ScreenFAQ(){
  const items = [
    ['Abonelik başvurusu ne kadar sürer?', 'Başvuru adımları ortalama 9 dakika içinde tamamlanır.'],
    ['Ön ödemem güvende mi?', 'Evet. Ön ödemeniz korumalı müşteri hesaplarında ayrı olarak tutulur.'],
    ['Fatura tahmini nasıl hesaplanır?', 'Sayaç tüketiminiz, güncel tarifeniz ve yasal bedeller birlikte hesaplanır.'],
    ['Verilerimi nasıl silebilirim?', 'KVKK ve Gizlilik ekranından silme talebi oluşturabilirsiniz.']
  ];
  return `${navTop('Sık Sorulan Sorular')}
  <div class="pad" style="padding-top:2px;">
    <div class="group">
      ${items.map(([q,a])=>`<details class="settings-row" style="display:block;padding:15px 16px;cursor:pointer;">
        <summary style="font-size:13.5px;font-weight:700;color:var(--ink);list-style:none;">${q}</summary>
        <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.55;margin:10px 0 0;">${a}</p>
      </details>`).join('')}
    </div>
  </div>`;
}

function ScreenUserInfo(){
  const title = isB2B() ? 'Kurumsal Hesap Bilgileri' : 'Kişisel Bilgiler';
  return `${navTop(title)}
  <div class="pad" style="padding-top:2px;">
    <div class="card" style="text-align:center; cursor:default; padding:24px 18px; background:linear-gradient(135deg, var(--blue-soft), var(--surface)); border:1px solid var(--blue-soft);">
      ${isB2B()
        ? `<div class="avatar corp-avatar" style="width:76px;height:76px;margin:0 auto 12px;">${I.building}</div>`
        : `<div class="avatar" style="width:76px;height:76px;font-size:28px;margin:0 auto 12px;">${avatarInitial()}</div>`}
      <div style="font-weight:800;font-size:17px;color:var(--ink);">${displayName()}</div>
      ${isB2B() ? `<div style="font-size:13px;color:var(--ink-soft);margin-top:4px;">${CORP_PROFILE.branchName}</div>` : ''}
      <div style="font-size:12px;color:var(--ink-soft);margin-top:6px;">${AppState.user==='guest' ? 'Hesap bilgisi henüz oluşturulmadı' : displayEmail()}</div>
      <div class="badge-pill" style="background:var(--blue-soft);color:var(--blue);margin-top:10px;">${userBadgeLabel()}</div>
    </div>

    <div class="group">
      <div class="settings-row" onclick="showToast('Profil düzenleme ekranı açıldı')">
        <div class="ic" style="background:var(--blue-soft);color:var(--blue);">👤</div>
        <div class="lbl">
          Profil Bilgileri
          <div class="sub">Ad, soyad, iletişim ve favori tarifeler</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>
      <div class="settings-row" onclick="showToast('Adres bilgileri güncellendi')">
        <div class="ic" style="background:var(--green-soft);color:var(--green);">🏠</div>
        <div class="lbl">
          Adres ve Teslim Bilgileri
          <div class="sub">Fatura ve servis adresi</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>
      <div class="settings-row" onclick="showToast('İzinler güncellendi')">
        <div class="ic" style="background:var(--peak-soft);color:var(--peak);">🔐</div>
        <div class="lbl">
          Gizlilik ve İzinler
          <div class="sub">Bildirim, veri ve kişisel ayarlar</div>
        </div>
        <div class="chev">${I.chev}</div>
      </div>
    </div>

    <div class="card" style="cursor:default;">
      <div class="card-title" style="margin-bottom:10px; color:var(--blue);">⚡ HESAP ÖZETİ</div>
      <div class="metric-row" style="margin-top:0; padding-top:0; border:none;">
        <div class="metric-col">
          <div class="lbl">Abonelik</div>
          <div class="val" style="font-size:14px; font-weight:700;">${isSub() ? 'Aktif' : 'Pasif'}</div>
        </div>
        <div class="metric-col">
          <div class="lbl">Sayaç</div>
          <div class="val" style="font-size:14px; font-weight:700;">TR-88213456</div>
        </div>
      </div>
    </div>

    <div class="card" style="cursor:default; margin-top:12px;">
      <div class="card-title" style="margin-bottom:8px; color:var(--green);">🏆 AKTİF STATÜ</div>
      <div style="font-size:12.5px; color:var(--ink-soft); line-height:1.5;">
        Bu ay %12 daha fazla enerji tasarrufu sağladınız. XP puanınız yükseliyor.
      </div>
      <button class="btn-secondary" style="margin-top:12px; width:100%;" onclick="showToast('İstatistikler açıldı')">
        İstatistikleri Gör
      </button>
    </div>
  </div>`;
}

/* =========================================================
   ROUTING REGISTRY
========================================================= */
const Screens = {
  dashboard: ScreenDashboard, ptf: ScreenPtf, consumption: ScreenConsumption, billing: ScreenBilling, notifications: ScreenNotifications,
  leaderboard: ScreenLeaderboard, history: ScreenHistory,
  tips: ScreenTips, video: ScreenVideo,
  profile: ScreenProfile, savings: ScreenSavings, devices: ScreenDevices, 'billing-profile': ScreenBillingProfile, invoice: ScreenInvoice,
  goals: ScreenGoals, 'notif-settings': ScreenNotifSettings, language: ScreenLanguage, privacy: ScreenPrivacy,
  'about-volt': ScreenAboutVolt, 'prepayment-info': ScreenPrepaymentInfo, 'support-ticket': ScreenSupportTicket, faq: ScreenFAQ,
  'user-info': ScreenUserInfo // <-- YENİ: Profil resmine tıklayınca açılacak ekran
};

/* =========================================================
   MODALS
========================================================= */
function ModalUpgrade(p){
  return `<div class="sheet-close" onclick="goHomeByRole()">${I.close}</div>
  <div class="sheet-handle"></div>
  <div class="pad" style="text-align:center;padding-top:18px;">
    <div class="modal-upgrade-icon">${I.bolt}</div>
    <span class="sub-badge" style="margin-bottom:10px;">${I.spark} Premium Erişim</span>
    <h1 style="font-size:22px;font-weight:800;margin:0 0 8px;letter-spacing:-.025em;">${p.feature||'Bu özelliği'} açın</h1>
    <p style="font-size:14px;color:var(--ink-soft);line-height:1.55;margin:0 0 16px;">Gerçek tüketiminizi, faturayı, XP puanınızı ve tam liderlik tablosu erişimini görmek için elektrik abonesi olun — tümü sayaçtan canlı senkronize edilir.</p>
    <div class="upgrade-feature-card">
      ${['Saatlik tüketim ve fatura takibi','XP, rozetler ve liderlik tablosu erişimi','Kişiselleştirilmiş yapay zeka tasarruf önerileri'].map(t=>`
        <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;">
          <span class="upgrade-check">${I.check}</span>
          <span style="font-size:14px;padding-top:2px;line-height:1.4;">${t}</span>
        </div>`).join('')}
    </div>
    <button class="btn-primary" onclick="closeModal();openModal('subscribe')">Şimdi Abone Ol</button>
    <button class="btn-secondary" style="margin-top:10px;" onclick="showToast('Plan ve fiyatlandırma özeti')">Daha Fazla Bilgi</button>
    <button class="btn-text" style="margin-top:6px;" onclick="goHomeByRole()">Misafir Olarak Devam Et</button>
  </div>`;
}
function ModalAITip(p){
  const t = AI_TIPS[p.i];
  return `<div class="sheet-close" onclick="closeModal()">${I.close}</div>
  <div class="sheet-handle"></div>
  <div class="pad" style="padding-top:18px;">
    <div style="width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--orange-soft),rgba(255,255,255,.7));color:var(--orange);margin-bottom:12px;border:1px solid rgba(255,255,255,.4);">${I.spark}</div>
    <h1 style="font-size:18px;font-weight:800;margin:0 0 10px;letter-spacing:-.02em;">Yapay Zeka Önerisi</h1>
    <p style="font-size:14px;line-height:1.55;margin:0 0 18px;">${t.t} Son 30 günlük kullanım verilerinize göre, esnek yükleri bu saate kaydırmak bu ay yaklaşık ₺60–90 tasarruf sağlayabilir.</p>
    <button class="btn-primary" onclick="closeModal();switchTab('tips')">Tam İpucunu Gör</button>
  </div>`;
}
function ModalXP(){
  return `<div class="sheet-close" onclick="closeModal()">${I.close}</div>
  <div class="sheet-handle"></div>
  <div class="pad" style="padding-top:18px;">
    <h1 style="font-size:18px;font-weight:800;margin:0 0 10px;letter-spacing:-.02em;">XP Nasıl Çalışır</h1>
    <p style="font-size:13.5px;color:var(--ink-soft);line-height:1.6;margin:0 0 14px;">Kişisel referansınıza göre tasarruf ettiğiniz her <b style="color:var(--ink)">0.1 kWh</b> için <b style="color:var(--ink)">1 XP</b> kazanırsınız. <b style="color:var(--ink)">Off-peak saatlerde</b> yapılan tasarruflar iki kat sayılır; bu da sadece daha az tüketmek yerine akıllı yük kaydırmayı ödüllendirir.</p>
    <div class="card" style="cursor:default;">
      <div class="mini-row"><div class="who"><div class="n">Base savings</div></div><div class="val">×1 XP</div></div>
      <div class="mini-row"><div class="who"><div class="n">Off-peak shift bonus</div></div><div class="val">×2 XP</div></div>
      <div class="mini-row"><div class="who"><div class="n">Weekly streak bonus</div></div><div class="val">+50 XP</div></div>
    </div>
  </div>`;
}
function ModalInvite(){
  return `<div class="sheet-close" onclick="closeModal()">${I.close}</div>
  <div class="sheet-handle"></div>
  <div class="pad" style="padding-top:18px;text-align:center;">
    <div style="width:56px;height:56px;border-radius:18px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(46,125,50,.18),rgba(76,175,80,.10));color:var(--blue);border:1px solid rgba(255,255,255,.3);">${I.share}</div>
    <h1 style="font-size:18px;font-weight:800;margin:0 0 8px;letter-spacing:-.02em;">Arkadaşlarını davet et</h1>
    <p style="font-size:13px;color:var(--ink-soft);margin:0 0 16px;">Bağlantını paylaş — ikiniz de abonelikte +200 XP kazanırsınız.</p>
    <div style="background:linear-gradient(135deg, rgba(255,255,255,.7), rgba(231,247,237,.5));border:1px solid rgba(255,255,255,.32);border-radius:14px;padding:12px;font-size:12.5px;font-family:ui-monospace, SFMono-Regular, Menlo, monospace;color:var(--ink-soft);margin-bottom:16px;backdrop-filter:blur(12px);">volt.app/invite/aylin-k82</div>
    <button class="btn-primary" onclick="showToast('Bağlantı kopyalandı');closeModal()">Bağlantıyı Kopyala</button>
  </div>`;
}
function ModalChat(){
  const msgs = AppState.chatMessages.map(m=>`
    <div class="chat-bubble ${m.from==='user'?'is-user':'is-agent'}">${m.text}</div>
  `).join('');
  return `<div class="sheet-close" onclick="closeModal()">${I.close}</div>
  <div class="sheet-handle"></div>
  <div class="chat-sheet">
    <div class="chat-sheet-head">
      <div class="avatar" style="background:var(--green);width:34px;height:34px;font-size:12px;">CS</div>
      <div><div style="font-weight:700;font-size:13px;">Volt Destek</div><div style="font-size:11px;color:var(--green);">● Bir temsilciyle bağlanıyoruz</div></div>
    </div>
    <div class="chat-thread" id="chat-thread">${msgs}</div>
    <div class="chat-composer">
      <input id="chat-input" type="text" placeholder="Bir mesaj yazın…" onkeydown="if(event.key==='Enter')sendChatMessage()">
      <button type="button" class="chat-send" aria-label="Gönder" onclick="sendChatMessage()">${I.send}</button>
    </div>
  </div>`;
}
function sendChatMessage(){
  const input = document.getElementById('chat-input');
  if(!input) return;
  const text = input.value.trim();
  if(!text) return;
  AppState.chatMessages.push({from:'user', text});
  input.value = '';
  render();
  requestAnimationFrame(()=>{
    const thread = document.getElementById('chat-thread');
    if(thread) thread.scrollTop = thread.scrollHeight;
    const next = document.getElementById('chat-input');
    if(next) next.focus();
  });
  setTimeout(()=>{
    AppState.chatMessages.push({from:'agent', text:'Mesajınızı aldık. Temsilcimiz kısa süre içinde yanıtlayacak.'});
    render();
    requestAnimationFrame(()=>{
      const thread = document.getElementById('chat-thread');
      if(thread) thread.scrollTop = thread.scrollHeight;
      const next = document.getElementById('chat-input');
      if(next) next.focus();
    });
  }, 900);
}
function ModalPtfDetail(){
  const meta = getPtfHourMeta();
  const cur = PTF_PRICES[NOW_HOUR];
  const peakHours = meta.categories.map((c,i)=>c==='peak'?i:null).filter(i=>i!==null);
  const saveHours = meta.categories.map((c,i)=>c==='offpeak'?i:null).filter(i=>i!==null);
  return `<div class="sheet-close" onclick="closeModal()">${I.close}</div>
  <div class="sheet-handle"></div>
  <div class="pad" style="padding-top:14px;">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
      <h1 style="font-size:18px;font-weight:800;margin:0;letter-spacing:-.02em;">PTF Detay Analizi</h1>
      <span style="font-size:11px;font-weight:700;color:var(--green);background:var(--green-soft);padding:4px 10px;border-radius:999px;">Canlı</span>
    </div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 12px;line-height:1.5;">Bugünkü saatlik piyasa takas fiyatı eğrisi. Ortalama: <b style="color:var(--ink)">₺${meta.avg.toFixed(2)}/kWh</b></p>
    <div class="ptf-chart-wrap lg" style="margin:0 -4px;">${ptfChart(PTF_PRICES, {w:350, h:300, padTop:36, padBottom:38})}</div>
    ${ptfLegendHTML()}
    <div class="ptf-modal-stats">
      <div class="ptf-modal-stat"><div class="lbl">Şu An</div><div class="val" style="color:var(--ink);">₺${cur.toFixed(2)}</div></div>
      <div class="ptf-modal-stat"><div class="lbl">En Düşük</div><div class="val" style="color:var(--green);">₺${meta.minPrice.toFixed(2)}</div></div>
      <div class="ptf-modal-stat"><div class="lbl">En Yüksek</div><div class="val" style="color:var(--peak);">₺${meta.maxPrice.toFixed(2)}</div></div>
    </div>
    <div class="card" style="cursor:default;margin-top:14px;">
      <div class="card-title" style="margin-bottom:8px;">SAAT BÖLGELERİ</div>
      <div class="mini-row"><div class="who"><div class="n" style="color:var(--peak);">Pik saatler</div><div class="x">${peakHours.map(h=>String(h).padStart(2,'0')+':00').join(', ')}</div></div></div>
      <div class="mini-row"><div class="who"><div class="n" style="color:var(--green);">Tasarruf saatleri</div><div class="x">${saveHours.slice(0,8).map(h=>String(h).padStart(2,'0')+':00').join(', ')}${saveHours.length>8?'…':''}</div></div></div>
      <div class="mini-row"><div class="who"><div class="n">Öneri</div><div class="x">Esnek yükleri ${String(meta.minHour).padStart(2,'0')}:00–${String(meta.minHour+2).padStart(2,'0')}:00 aralığına kaydırarak ~₺${((meta.maxPrice-meta.minPrice)*3).toFixed(0)} tasarruf edebilirsiniz.</div></div></div>
    </div>
    ${!isSub() ? `<button class="btn-primary" style="margin-top:14px;" onclick="closeModal();openModal('upgrade',{feature:'Kişiselleştirilmiş PTF katmanı'})">Kullanımınla Karşılaştır</button>` : `<button class="btn-primary" style="margin-top:14px;" onclick="closeModal();push('ptf')">Tam PTF Ekranına Git</button>`}
  </div>`;
}

/* =========================================================
   SUBSCRIPTION FLOW
========================================================= */
function subPhase(s){
  if(s <= 4) return 0;
  if(s <= 7) return 1;
  return 2;
}
function subPhaseTabs(s){
  const phases = ['Hesap','Doğrulama','Tamamla'];
  const active = subPhase(s);
  return `
  <div class="sub-phase-tabs" data-phase="${active}">
    <div class="sub-phase-track">
      <span class="sub-phase-indicator" aria-hidden="true"></span>
      ${phases.map((label, i) => `
        <div class="sub-phase-tab ${i===active?'active':''} ${i<active?'done':''}">
          <span class="sub-phase-dot">${i<active ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none"><path d="M5.5 12.2 10 16.6 18.5 7.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : (i+1)}</span>
          <span class="sub-phase-label">${label}</span>
        </div>`).join('')}
    </div>
  </div>`;
}
function subOpen(){
  AppState.subDraft.resumable = AppState.subDraft.step>1;
  openModal('subscribe');
}
function subCancel(){
  AppState.modalStack = [];
  AppState.subDraft = subDraftReset();
  window.location.href = 'index.html';
}
function subNext(){
  AppState.subDraft.step = Math.min(9, AppState.subDraft.step+1);
  render();
}
function subSelectType(t){ AppState.subDraft.accountType = t; AppState.subDraft.hasESignature = null; AppState.subDraft.signatureType = null; AppState.subDraft.wetAcknowledged = false; AppState.subDraft.signed = false; render(); }
function subSelectESignature(has){
  AppState.subDraft.hasESignature = has;
  AppState.subDraft.signatureType = has===true ? 'electronic' : has===false ? 'wet' : null;
  AppState.subDraft.signed = false;
  AppState.subDraft.wetAcknowledged = false;
  render();
}
function subWetAcknowledge(checked){
  AppState.subDraft.wetAcknowledged = !!checked;
  if(AppState.subDraft.wetAcknowledged) showToast('Islak imza süreci onaylandı');
  render();
}
function subESign(){
  AppState.subDraft.signed = true;
  showToast('E-imza ile sözleşme imzalandı ✓');
  render();
}
function subFinish(){
  AppState.user = AppState.subDraft.accountType==='Corporate' ? 'corporate' : 'subscriber';
  syncUserButtons();
  AppState.modalStack = [];
  AppState.tab='dashboard';
  AppState.subDraft = subDraftReset();
  render();
  showToast(isB2B() ? '🎉 Kurumsal hesabınıza hoş geldiniz!' : '🎉 Tam erişime hoş geldiniz!');
}
function ScreenSubscribe(){
  const s = AppState.subDraft.step;
  const d = AppState.subDraft;
  const isCorp = d.accountType==='Corporate';
  const titles = ['Hesap Türü','Telefon Doğrulama','E-posta Doğrulama','Kimlik Bilgileri','e-Devlet Doğrulama','Sözleşme Önizleme', isCorp ? 'Kurumsal İmza' : 'Elektronik İmza','Avans Ödeme','Başarılı'];
  const descs = [
    'Başvurunuz için hesap türünü seçin.',
    'Telefon numaranızı doğrulayın.',
    'E-posta adresinizi onaylayın.',
    isCorp ? 'Firma ve yetkili bilgilerinizi girin.' : 'Kimlik bilgilerinizi girin.',
    isCorp ? 'Kurumsal kimlik doğrulamasını tamamlayın.' : 'e-Devlet ile kimliğinizi güvenle doğrulayın.',
    'Sözleşme koşullarını inceleyin.',
    isCorp && d.hasESignature===null ? 'Kurumunuzun e-imzası olup olmadığını belirtin.' :
    isCorp && d.hasESignature===true ? 'Sözleşmeyi e-imza ile imzalayın.' :
    isCorp && d.hasESignature===false ? 'Islak imza süreci ile devam edin.' :
    'Elektronik imzanızı atın.',
    'Avans ödemenizi tamamlayın.',
    '',
  ];
  return `
  <div class="sub-top">
    <button class="sub-cancel" type="button" onclick="subCancel()">İptal</button>
  </div>
  ${subPhaseTabs(s)}
  <div class="sub-progress">${Array.from({length:9}).map((_,i)=>`<i class="${i<s?'done':''}"></i>`).join('')}</div>
  <div class="sub-content pad">
    <h1 class="sub-title">${titles[s-1]}</h1>
    ${descs[s-1] ? `<p class="sub-desc">${descs[s-1]}</p>` : ''}
    ${subStepBody(s)}
  </div>
  ${s<9 ? `<div class="sub-bottom">
    <button class="btn-primary btn-glass" style="flex:1; padding:12px 14px;" ${subNextDisabled(s)?'disabled':''} onclick="subNext()">${s===8?'Öde ve Devam Et':'İleri'}</button>
  </div>`:''}
  `;
}
function subNextDisabled(s){
  const d = AppState.subDraft;
  if(s===1) return !d.accountType;
  if(s===7 && d.accountType==='Corporate'){
    if(d.hasESignature===null) return true;
    if(d.hasESignature===true) return !d.signed;
    if(d.hasESignature===false) return !d.wetAcknowledged;
  }
  return false;
}
function subStepBody(s){
  const d = AppState.subDraft;
  if(s===1){
    const active = d.accountType==='Corporate' ? 1 : d.accountType==='Individual' ? 0 : '';
    const info = d.accountType==='Corporate'
      ? { title:'Kurumsal', desc:'İşletme veya çok şubeli hesap — firma bilgileri ve yetkili imza gerekir.', illus: SUB_ILLUS.building }
      : { title:'Bireysel', desc:'Konut abonesi, kişisel hesap — T.C. kimlik ve ikamet bilgisi yeterli.', illus: SUB_ILLUS.person };
    return `
      <div class="sub-type-tabs" data-active="${active}">
        <span class="sub-type-indicator" aria-hidden="true"></span>
        <button type="button" class="sub-type-btn ${d.accountType==='Individual'?'active':''}" onclick="subSelectType('Individual')">${I.personcard} Bireysel</button>
        <button type="button" class="sub-type-btn ${d.accountType==='Corporate'?'active':''}" onclick="subSelectType('Corporate')">${I.building} Kurumsal</button>
      </div>
      <div class="sub-badge-row">
        <span class="sub-badge">${I.shield} Güvenli Başvuru</span>
        <span class="sub-badge is-peach">${I.leaf} ~9 dk</span>
      </div>
      <div class="sub-card sub-card-lg" style="text-align:center;cursor:default;">
        <div class="sub-illus">${info.illus}</div>
        <div style="font-weight:700;font-size:15px;letter-spacing:-.01em;margin-bottom:4px;">${info.title}</div>
        <div style="font-size:13px;color:var(--sub-ink-soft);line-height:1.45;">${info.desc}</div>
      </div>`;
  }
  if(s===2){
    return `
      <div class="sub-badge-row"><span class="sub-badge">${I.shield} SMS Doğrulama</span></div>
      <div class="field"><label>Telefon numarası</label><input placeholder="+90 5xx xxx xx xx"></div>
      <button class="btn-secondary" style="margin-bottom:10px;" onclick="showToast('SMS ile doğrulama kodu gönderildi')">Kod Gönder</button>
      <div class="otp-row">${Array.from({length:6}).map(()=>`<input maxlength="1">`).join('')}</div>`;
  }
  if(s===3){
    return `
      <div class="sub-badge-row"><span class="sub-badge">${I.globe} E-posta Onayı</span></div>
      <div class="field"><label>E-posta adresi</label><input placeholder="siz@email.com"></div>
      <button class="btn-secondary" onclick="showToast('Doğrulama bağlantısı e-posta ile gönderildi')">Doğrulama Bağlantısı Gönder</button>`;
  }
  if(s===4){
    return (d.accountType==='Corporate' ? `
      <div class="sub-badge-row"><span class="sub-badge">${I.building} Kurumsal</span></div>
      <div class="field"><label>Firma ünvanı</label><input placeholder="Nova Retail A.Ş."></div>
      <div class="field"><label>Vergi numarası</label><input placeholder="1234567890"></div>
      <div class="field"><label>Kayıtlı adres</label><input placeholder="Firma merkez adresi"></div>
      <div class="field"><label>Yetkili imza sahibi</label><input placeholder="Tam adınız"></div>
    ` : `
      <div class="sub-badge-row"><span class="sub-badge">${I.personcard} Bireysel</span></div>
      <div class="field"><label>Adı soyadı</label><input placeholder="Tam adınız"></div>
      <div class="field"><label>T.C. kimlik numarası</label><input placeholder="11 haneli kimlik numarası"></div>
      <div class="field"><label>Doğum tarihi</label><input type="text" placeholder="GG / AA / YYYY"></div>
      <div class="field"><label>İkamet adresi</label><input placeholder="Adresinizi girin"></div>
    `);
  }
  if(s===5){
    return d.accountType==='Corporate' ? `
      <div class="sub-card sub-card-lg" style="cursor:default;text-align:center;">
        <div class="sub-illus" style="max-width:100px;height:90px;">${SUB_ILLUS.building}</div>
        <span class="sub-badge" style="margin-bottom:12px;">${I.building} Kurumsal Doğrulama</span>
        <div style="font-weight:700;font-size:15px;margin-bottom:6px;letter-spacing:-.01em;">MERSİS / Vergi levhası doğrulama</div>
        <div style="font-size:13px;color:var(--ink-soft);margin-bottom:16px;line-height:1.5;">Firma ünvanı ve vergi numaranız resmi kayıtlarla eşleştirilecek. Yetkili imza sahibi bilgileri bir sonraki adımlarda kullanılacaktır.</div>
        <button class="btn-primary" onclick="showToast('Kurumsal doğrulama tamamlandı ✓')">Kurumsal Doğrulamayı Başlat</button>
      </div>` : `
      <div class="sub-card sub-card-lg" style="cursor:default;text-align:center;">
        <div class="sub-illus" style="max-width:100px;height:90px;">${SUB_ILLUS.shield}</div>
        <span class="sub-badge" style="margin-bottom:12px;">${I.shield} Resmi Doğrulama</span>
        <div style="font-weight:700;font-size:15px;margin-bottom:6px;letter-spacing:-.01em;">e-Devlet ile doğrula</div>
        <div style="font-size:13px;color:var(--ink-soft);margin-bottom:16px;line-height:1.5;">Kimliğinizi güvenli şekilde doğrulamak için e-Devlet / elektronik imza sistemini kullanıyoruz; bu, elektrik sözleşmeleri için yasal gerekliliktir.</div>
        <button class="btn-primary" onclick="showToast('e-Devlet doğrulaması tamamlandı ✓')">e-Devlet ile Devam Et</button>
      </div>`;
  }
  if(s===6){
    return `
      <div class="sub-badge-row"><span class="sub-badge">${I.file} Sözleşme</span></div>
      <div class="sub-card" style="cursor:default;max-height:280px;overflow-y:auto;">
        <div style="font-weight:700;font-size:14px;margin-bottom:8px;letter-spacing:-.01em;">ELEKTRİK TEDARİK SÖZLEŞMESİ</div>
        <p style="font-size:13px;color:var(--ink-soft);line-height:1.6;">Bu sözleşme, müşteri ile perakende sağlayıcı arasındaki elektrik tedarikini; tarife yapısını, fatura dönemini, sayaç kullanımını ve fesih koşullarını düzenler. Devam etmeden önce sözleşmeyi inceleyin. Tarife: Saatlik kullanım. Fatura dönemi: Aylık. Minimum sözleşme süresi: 12 ay. Yerel mevzuata göre erken fesih ücreti uygulanabilir.</p>
        <p style="font-size:13px;color:var(--ink-soft);line-height:1.6;">Devam ederek, fiyatlandırmanın saatlik PTF piyasası oranı + uygun perakende marjı ve vergiler üzerinden belirlendiğini ve Volt'un tarife değişikliklerini en az 30 gün önceden bildireceğini kabul etmiş olursunuz.</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:14px;">
        <input type="checkbox" id="agree" style="width:18px;height:18px;accent-color:#1FAA59;">
        <label for="agree" style="font-size:13px;line-height:1.4;">Sözleşme koşullarını okudum ve kabul ediyorum.</label>
      </div>`;
  }
  if(s===7){
    if(d.accountType==='Corporate'){
      if(d.hasESignature===null){
        return `
          <div class="sub-badge-row"><span class="sub-badge">${I.shield} İmza Türü</span></div>
          <div class="optcard ${d.hasESignature===true?'sel':''}" onclick="subSelectESignature(true)">
            <div class="ic">${I.shield}</div>
            <div><div class="t">Evet, e-imzamız var</div><div class="d">Nitelikli elektronik imza ile sözleşmeyi dijital olarak imzalayın</div></div>
          </div>
          <div class="optcard ${d.hasESignature===false?'sel':''}" onclick="subSelectESignature(false)">
            <div class="ic">${I.file}</div>
            <div><div class="t">Hayır, e-imzamız yok</div><div class="d">Islak imza ile devam edin — sözleşme size kargolanacak</div></div>
          </div>`;
      }
      if(d.hasESignature===true){
        return `
          <div class="sub-badge-row"><span class="sub-badge">${I.shield} E-İmza</span></div>
          <div class="sub-card" style="cursor:default;text-align:center;padding:22px 18px;">
            <div class="sub-illus" style="max-width:80px;height:72px;margin:0 auto 12px;">${SUB_ILLUS.shield}</div>
            <div style="font-weight:700;font-size:15px;margin-bottom:8px;letter-spacing:-.01em;">E-imza ile sözleşmeyi imzalayın</div>
            <div style="font-size:13px;color:var(--ink-soft);margin-bottom:16px;line-height:1.5;">Kurumsal e-imzanız ile elektrik tedarik sözleşmesini güvenli şekilde imzalayın. İmza yetkilisi olarak devam edeceksiniz.</div>
            ${d.signed ? `<span class="sub-badge" style="margin-bottom:12px;">${I.checkCircle} E-imza tamamlandı</span>` : ''}
            <button class="btn-primary" ${d.signed?'disabled style="opacity:.6;"':''} onclick="subESign()">${d.signed ? 'İmzalandı' : 'E-İmza ile İmzala'}</button>
            <button class="btn-text" style="margin-top:10px;" onclick="subSelectESignature(null)">İmza türünü değiştir</button>
          </div>`;
      }
      return `
        <div class="sub-badge-row"><span class="sub-badge is-peach">${I.file} Islak İmza</span></div>
        <div class="sub-card" style="cursor:default;padding:20px 18px;">
          <div style="font-weight:700;font-size:15px;margin-bottom:8px;letter-spacing:-.01em;">Islak imza süreci</div>
          <p style="font-size:13px;color:var(--ink-soft);line-height:1.55;margin:0 0 14px;">E-imzanız bulunmadığı için sözleşme yetkili imza sahibine kargolanacak. Islak imzalı sözleşme tarafımıza ulaştığında aboneliğiniz tamamlanır.</p>
          <div style="padding:12px 14px;border-radius:20px;background:var(--sub-peach-soft);border:1px solid rgba(255,180,150,.25);margin-bottom:14px;">
            <div style="font-size:12px;font-weight:700;color:var(--ink);margin-bottom:6px;">Süreç adımları</div>
            <div style="font-size:12px;color:var(--ink-soft);line-height:1.5;">1. Sözleşme PDF olarak e-postanıza gönderilir<br>2. Yetkili imza sahibi ıslak imza atar<br>3. Kargo ile Volt merkezine iletilir</div>
          </div>
          <div style="display:flex;align-items:flex-start;gap:10px;">
            <input type="checkbox" id="wetAck" ${d.wetAcknowledged?'checked':''} style="width:18px;height:18px;accent-color:#1FAA59;margin-top:2px;" onchange="subWetAcknowledge(this.checked)">
            <label for="wetAck" style="font-size:13px;line-height:1.45;color:var(--ink-soft);">Islak imza sürecini okudum ve bu yöntemle devam etmek istiyorum.</label>
          </div>
          <button class="btn-text" style="margin-top:12px;" onclick="subSelectESignature(null)">İmza türünü değiştir</button>
        </div>`;
    }
    return `
      <div class="sub-badge-row"><span class="sub-badge">${I.file} İmza</span></div>
      <div class="sub-card" style="cursor:default;text-align:center;padding:20px;">
        <div style="font-weight:700;font-size:14px;margin-bottom:12px;letter-spacing:-.01em;">Aşağıda imza atın</div>
        <div style="height:100px;border:1.5px dashed rgba(148,163,184,.35);border-radius:20px;display:flex;align-items:center;justify-content:center;color:var(--ink-faint);font-size:13px;font-style:italic;background:transparent;">İmzanızı buraya çizin</div>
        <div style="font-size:12px;color:var(--ink-soft);margin-top:10px;">Hesap sahibi olarak imza atıyorsunuz, ${new Date().toLocaleDateString('tr-TR')}</div>
      </div>`;
  }
  if(s===8){
    return `
      <div class="sub-illus-wrap"><div class="sub-illus" style="max-width:90px;height:72px;">${SUB_ILLUS.payment}</div></div>
      <div class="sub-card" style="cursor:default;">
        <div class="sub-pay-summary">
          <div class="sub-pay-item"><div class="lbl">Avans tutarı</div><div class="val">₺500</div></div>
          <div class="sub-pay-item"><div class="lbl">Kurulum ücreti</div><div class="val">₺0</div></div>
        </div>
      </div>
      <div class="sub-section-title">Ödeme yöntemi</div>
      <div class="optcard sel"><div class="ic">${I.card}</div><div><div class="t">•••• 4821</div><div class="d">Visa, kayıtlı kart</div></div></div>
      <div class="optcard"><div class="ic">${I.card}</div><div><div class="t">Yeni kart ekle</div></div></div>`;
  }
  if(s===9){
    setTimeout(spawnConfetti, 50);
    return `<div style="text-align:center;padding-top:12px;position:relative;">
      <div class="confetti" id="confetti"></div>
      <div class="sub-illus" style="max-width:110px;height:100px;margin:0 auto 16px;">${SUB_ILLUS.success}</div>
      <span class="sub-badge" style="margin-bottom:14px;">${I.checkCircle} Abonelik Aktif</span>
      <h1 class="sub-title" style="font-size:24px;margin-bottom:10px;">Her şey hazır!</h1>
      <p style="font-size:14px;color:var(--ink-soft);line-height:1.55;max-width:260px;margin:0 auto 26px;">${d.accountType==='Corporate' ? 'Kurumsal elektrik aboneliğiniz başarıyla oluşturuldu.' : 'Elektrik aboneliğiniz başarıyla oluşturuldu.'}</p>
      <button class="btn-primary" onclick="subFinish()">Ana Sayfaya Git</button>
    </div>`;
  }
}
function spawnConfetti(){
  const c = document.getElementById('confetti');
  if(!c) return;
  const colors=['#1FAA59','#FFD5C2','#4CAF50','#94A3B8','#2E7D32'];
  for(let i=0;i<40;i++){
    const s = document.createElement('span');
    s.style.left = Math.random()*100+'%';
    s.style.background = colors[i%colors.length];
    s.style.animationDuration = (1.6+Math.random()*1.2)+'s';
    s.style.animationDelay = (Math.random()*0.4)+'s';
    s.style.borderRadius = Math.random()>.5?'50%':'2px';
    c.appendChild(s);
  }
}

/* =========================================================
   CONTROL BAR WIRING
========================================================= */
function syncUserButtons(){
  document.querySelectorAll('#seg-user button').forEach(b=>b.classList.toggle('active', b.dataset.user===AppState.user));
}
function syncThemeButtons(){
  document.querySelectorAll('#seg-theme button').forEach(b=>b.classList.toggle('active', b.dataset.theme===AppState.theme));
}
document.getElementById('seg-user')?.addEventListener('click', e=>{
  const btn = e.target.closest('button'); if(!btn) return;
  AppState.user = btn.dataset.user;
  AppState.modalStack = [];
  syncUserButtons();
  render();
});
document.getElementById('seg-theme')?.addEventListener('click', e=>{
  const btn = e.target.closest('button'); if(!btn) return;
  AppState.theme = btn.dataset.theme;
  syncThemeButtons();
  render();
});
document.getElementById('btn-restart')?.addEventListener('click', ()=>{
  AppState.onboardingSeen = false;
  AppState.onboardingPage = 0;
  AppState.user = 'guest';
  AppState.subscribeBannerDismissed = false;
  AppState.chatMessages = [{from:'agent', text:'Merhaba! Volt Canlı Destek\'e hoş geldiniz. Bugün size nasıl yardımcı olabiliriz?'}];
  AppState.modalStack = [];
  AppState.tab='dashboard';
  AppState.stacks = { dashboard:['dashboard'], leaderboard:['leaderboard'], tips:['tips'], profile:['profile'] };
  AppState.stacks.dashboard=[{screen:'dashboard',params:{}}];
  AppState.stacks.leaderboard=[{screen:'leaderboard',params:{}}];
  AppState.stacks.tips=[{screen:'tips',params:{}}];
  AppState.stacks.profile=[{screen:'profile',params:{}}];
  syncUserButtons();
  render();
});

// init stacks with proper object shape
AppState.stacks.dashboard=[{screen:'dashboard',params:{}}];
AppState.stacks.leaderboard=[{screen:'leaderboard',params:{}}];
AppState.stacks.tips=[{screen:'tips',params:{}}];
AppState.stacks.profile=[{screen:'profile',params:{}}];

// live clock
function tickClock(){ const el=$('#clock'); if(!el) return; const d=new Date(); el.textContent = d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',hour12:false}); }
if(!window.HEPSI_MODE){
  tickClock(); setInterval(tickClock, 30000);
  render();
}
