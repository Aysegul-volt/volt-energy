/* Volt — tüm ekranları yan yana render eder (Figma export) */
(function(){
  const BASE_STATE = {
    theme:'light',
    tab:'dashboard',
    onboardingSeen:true,
    onboardingPage:0,
    filters:{ tips:new Set(), tipsSearch:'' },
    leaderboardFilter:'National',
    subscribeBannerDismissed:false,
    chatMessages:[{from:'agent', text:'Merhaba! Volt Canlı Destek\'e hoş geldiniz. Bugün size nasıl yardımcı olabiliriz?'}],
    tipsProgress:{ t1:0, t2:62, t3:0, t4:100, t5:0, t6:38 },
    tipsWatchCount:{ t4:3 },
    savedTips:new Set(['t4']),
    featuredTipId:'t2',
    historyMonth:2,
    modalStack:[],
    subDraft: subDraftReset(),
    stacks:{
      dashboard:[{screen:'dashboard',params:{}}],
      leaderboard:[{screen:'leaderboard',params:{}}],
      tips:[{screen:'tips',params:{}}],
      profile:[{screen:'profile',params:{}}],
    },
  };

  function cloneStacks(){
    return {
      dashboard:[{screen:'dashboard',params:{}}],
      leaderboard:[{screen:'leaderboard',params:{}}],
      tips:[{screen:'tips',params:{}}],
      profile:[{screen:'profile',params:{}}],
    };
  }

  function applyState(partial){
    Object.assign(AppState, JSON.parse(JSON.stringify(BASE_STATE)), partial);
    AppState.filters.tips = new Set(partial?.filters?.tips || []);
    AppState.savedTips = new Set(partial?.savedTips || ['t4']);
    AppState.stacks = cloneStacks();
    if(partial?.push){
      const { tab, screen, params } = partial.push;
      AppState.tab = tab || 'dashboard';
      AppState.stacks[AppState.tab] = [{screen:AppState.tab,params:{}}];
      if(screen) AppState.stacks[AppState.tab].push({screen, params:params||{}});
    }
    if(partial?.subDraft) AppState.subDraft = {...subDraftReset(), ...partial.subDraft};
  }

  function tabbarHTML(activeTab){
    AppState.tab = activeTab;
    const tabs = [
      {id:'dashboard', label:'Ana Sayfa', ic:I.home},
      {id:'leaderboard', label: isB2B()? 'Şubeler' : 'Liderlik', ic:I.trophy},
      {id:'tips', label:'İpuçları', ic:I.bulb},
      {id:'profile', label:'Profil', ic:I.user},
    ];
    return tabs.map(t=>`
      <button class="${activeTab===t.id?'active':''}" type="button">
        ${t.ic}<span>${t.label}</span>
      </button>`).join('');
  }

  function screenHTML(cfg){
    applyState(cfg.state || {});
    if(cfg.state?.onboardingSeen===false){
      AppState.onboardingPage = cfg.state.onboardingPage ?? 0;
      return ScreenOnboarding();
    }
    if(cfg.subscribe){
      return ScreenDashboard();
    }
    const entry = cfg.state?.push
      ? { screen: cfg.state.push.screen, params: cfg.state.push.params||{} }
      : { screen: cfg.state?.tab || 'dashboard', params:{} };
    const fn = Screens[entry.screen];
    return fn ? fn(entry.params) : `<div class="pad">Ekran bulunamadı: ${entry.screen}</div>`;
  }

  function overlayHTML(cfg){
    applyState(cfg.state || {});
    if(!cfg.modal && !cfg.subscribe) return '';
    if(cfg.subscribe){
      let html = `<div class="fullcover sub-flow">${ScreenSubscribe()}</div>`;
      if(cfg.state?.subDraft?.step===9){
        html = html.replace('id="confetti"', 'id="confetti"');
      }
      return html;
    }
    const m = cfg.modal;
    const kind = m.kind;
    const params = m.params || {};
    let sheet = '';
    if(kind==='upgrade') sheet = ModalUpgrade(params);
    else if(kind==='aitip') sheet = ModalAITip(params);
    else if(kind==='xp') sheet = ModalXP();
    else if(kind==='invite') sheet = ModalInvite();
    else if(kind==='chat') sheet = ModalChat();
    else if(kind==='ptf-detail') sheet = ModalPtfDetail();
    const large = ['upgrade','chat','ptf-detail'].includes(kind) ? ' large' : '';
    return `
      <div class="sheet-backdrop"></div>
      <div class="sheet${large}">${sheet}</div>`;
  }

  function phoneFrame(cfg){
    const tab = cfg.tab || cfg.state?.tab || 'dashboard';
    const showTabbar = cfg.state?.onboardingSeen !== false && !cfg.subscribe;
    const theme = cfg.state?.theme || 'light';
    const screen = screenHTML(cfg);
    const overlay = overlayHTML(cfg);
    const section = cfg.section || 'Genel';

    return `
    <article class="hepsi-item" data-section="${section}">
      <header class="hepsi-label">
        <span class="hepsi-section">${section}</span>
        <h2 class="hepsi-title">${cfg.label}</h2>
      </header>
      <div class="phone hepsi-phone" data-theme="${theme}">
        <div class="notch"></div>
        <div class="statusbar">
          <span>9:41</span>
          <div class="icons">
            <svg viewBox="0 0 18 12" width="17" height="11" fill="currentColor"><rect width="3" height="5" y="7" rx="0.5"/><rect width="3" height="7" x="4" y="5" rx="0.5"/><rect width="3" height="9" x="8" y="3" rx="0.5"/><rect width="3" height="12" x="12" y="0" rx="0.5"/></svg>
            <svg viewBox="0 0 24 12" width="22" height="11" fill="currentColor"><rect x="0.5" y="0.5" width="21" height="11" rx="2.5" fill="none" stroke="currentColor"/><rect x="2" y="2" width="14" height="8" rx="1"/><rect x="22.5" y="4" width="1.5" height="4" rx="0.7"/></svg>
          </div>
        </div>
        <div class="screen-area hepsi-screen-area">
          <div class="screen${cfg.subscribe?' screen-dim':''}">${screen}</div>
          ${overlay}
        </div>
        ${showTabbar ? `<div class="tabbar hepsi-tabbar">${tabbarHTML(tab)}</div>` : ''}
      </div>
    </article>`;
  }

  function buildFrames(){
    const frames = [];

    // —— Onboarding ——
    OB_PAGES.forEach((_, i) => frames.push({
      section:'Onboarding',
      label:`Onboarding · Sayfa ${i+1} / ${OB_PAGES.length}`,
      state:{ onboardingSeen:false, onboardingPage:i, user:'guest' },
      tab:'dashboard',
    }));

    // —— Ana sekmeler × kullanıcı rolleri ——
    const roles = [
      { user:'guest', label:'Misafir' },
      { user:'registered', label:'Kayıtlı Üye' },
      { user:'subscriber', label:'Mesken Abonesi' },
      { user:'corporate', label:'Kurumsal Abone' },
    ];
    const mainTabs = [
      { tab:'dashboard', label:'Ana Sayfa' },
      { tab:'leaderboard', label:'Liderlik / Şubeler' },
      { tab:'tips', label:'İpuçları' },
      { tab:'profile', label:'Profil' },
    ];
    roles.forEach(r=>{
      mainTabs.forEach(t=>{
        frames.push({
          section:'Ana Sekmeler',
          label:`${t.label} · ${r.label}`,
          state:{ user:r.user, tab:t.tab },
          tab:t.tab,
        });
      });
    });

    // —— Dashboard abone banner (misafir) ——
    frames.push({
      section:'Ana Sekmeler',
      label:'Ana Sayfa · Misafir · Abone Banner',
      state:{ user:'guest', tab:'dashboard', subscribeBannerDismissed:false },
      tab:'dashboard',
    });

    // —— Alt ekranlar (push) ——
    const pushScreens = [
      { screen:'ptf', label:'PTF Detay', users:['subscriber','corporate'] },
      { screen:'consumption', label:'Tüketim', users:['subscriber','corporate'] },
      { screen:'billing', label:'Fatura Özeti', users:['subscriber','corporate'] },
      { screen:'notifications', label:'Bildirimler', users:['registered','subscriber','corporate'] },
      { screen:'history', label:'Sıralama Geçmişi', users:['subscriber','corporate'] },
      { screen:'video', label:'Video Oynatıcı', users:['subscriber'], params:{ id:'t2' } },
      { screen:'savings', label:'Tasarruf Raporu', users:['subscriber'] },
      { screen:'savings', label:'Kurumsal Tasarruf Paneli', users:['corporate'] },
      { screen:'devices', label:'Bağlı Cihazlar', users:['subscriber','corporate'] },
      { screen:'billing-profile', label:'Abonelik & Fatura Profili', users:['subscriber','corporate'] },
      { screen:'invoice', label:'Fatura Detayı', users:['subscriber'], params:{ m:'Temmuz 2026' } },
      { screen:'goals', label:'Fatura Hedefi', users:['subscriber','corporate'] },
      { screen:'notif-settings', label:'Bildirim Tercihleri', users:['registered','subscriber','corporate'] },
      { screen:'language', label:'Dil Seçimi', users:['registered','subscriber','corporate'] },
      { screen:'privacy', label:'Gizlilik (KVKK)', users:['registered','subscriber','corporate'] },
      { screen:'about-volt', label:'Biz Kimiz?', users:['registered','subscriber','corporate'] },
      { screen:'prepayment-info', label:'Ön Ödeme Güvencesi', users:['registered','subscriber','corporate'] },
      { screen:'support-ticket', label:'Ticket Aç', users:['registered','subscriber','corporate'] },
      { screen:'faq', label:'Sık Sorulan Sorular', users:['registered','subscriber','corporate'] },
      { screen:'user-info', label:'Kişisel Bilgiler', users:['subscriber'] },
      { screen:'user-info', label:'Kurumsal Hesap Bilgileri', users:['corporate'] },
    ];
    pushScreens.forEach(ps=>{
      ps.users.forEach(u=>{
        frames.push({
          section:'Alt Ekranlar',
          label:`${ps.label} · ${u==='corporate'?'Kurumsal':u==='subscriber'?'Abone':u==='registered'?'Kayıtlı':'Misafir'}`,
          state:{ user:u, push:{ tab:'profile', screen:ps.screen, params:ps.params||{} } },
          tab:'profile',
        });
      });
    });

    // —— Modallar ——
    const modals = [
      { kind:'upgrade', label:'Upgrade Modal', params:{ feature:'Liderlik tablosu' }, user:'guest' },
      { kind:'aitip', label:'Yapay Zeka Önerisi · 1', params:{ i:0 }, user:'subscriber' },
      { kind:'aitip', label:'Yapay Zeka Önerisi · 2', params:{ i:1 }, user:'subscriber' },
      { kind:'aitip', label:'Yapay Zeka Önerisi · 3', params:{ i:2 }, user:'subscriber' },
      { kind:'xp', label:'XP Nasıl Çalışır', user:'subscriber' },
      { kind:'invite', label:'Arkadaş Daveti', user:'subscriber' },
      { kind:'chat', label:'Canlı Destek', user:'subscriber' },
      { kind:'ptf-detail', label:'PTF Detay Modal', user:'subscriber' },
    ];
    modals.forEach(m=>{
      frames.push({
        section:'Modallar',
        label:m.label,
        state:{ user:m.user, tab:'dashboard' },
        tab:'dashboard',
        modal:{ kind:m.kind, params:m.params||{} },
      });
    });

    // —— Abonelik · Bireysel (9 adım) ——
    for(let step=1; step<=9; step++){
      const draft = { step, accountType:'Individual' };
      if(step===1) draft.accountType = 'Individual';
      frames.push({
        section:'Abonelik · Bireysel',
        label:`Adım ${step} — ${['Hesap Türü','Telefon','E-posta','Kimlik','e-Devlet','Sözleşme','İmza','Ödeme','Başarılı'][step-1]}`,
        state:{ user:'guest', tab:'dashboard', subDraft:draft },
        subscribe:true,
      });
    }

    // —— Abonelik · Kurumsal adım 1 (kurumsal seçili) ——
    frames.push({
      section:'Abonelik · Kurumsal',
      label:'Adım 1 — Kurumsal seçili',
      state:{ user:'guest', subDraft:{ step:1, accountType:'Corporate' } },
      subscribe:true,
    });

    // —— Abonelik · Kurumsal (adım 2–6, 8–9) ——
    [2,3,4,5,6,8,9].forEach(step=>{
      frames.push({
        section:'Abonelik · Kurumsal',
        label:`Adım ${step} — ${['','Telefon','E-posta','Kimlik','MERSİS','Sözleşme','','Ödeme','Başarılı'][step]}`,
        state:{ user:'guest', subDraft:{ step, accountType:'Corporate' } },
        subscribe:true,
      });
    });

    // —— Kurumsal imza varyantları (Adım 7) ——
    const corpSignVariants = [
      { label:'Adım 7 — E-imza var mı? (seçim)', subDraft:{ step:7, accountType:'Corporate', hasESignature:null } },
      { label:'Adım 7 — E-imza ile imzala', subDraft:{ step:7, accountType:'Corporate', hasESignature:true, signed:false, signatureType:'electronic' } },
      { label:'Adım 7 — E-imza tamamlandı', subDraft:{ step:7, accountType:'Corporate', hasESignature:true, signed:true, signatureType:'electronic' } },
      { label:'Adım 7 — Islak imza süreci', subDraft:{ step:7, accountType:'Corporate', hasESignature:false, wetAcknowledged:false, signatureType:'wet' } },
      { label:'Adım 7 — Islak imza onaylandı', subDraft:{ step:7, accountType:'Corporate', hasESignature:false, wetAcknowledged:true, signatureType:'wet' } },
    ];
    corpSignVariants.forEach(v=>{
      frames.push({
        section:'Abonelik · Kurumsal',
        label:v.label,
        state:{ user:'guest', subDraft:v.subDraft },
        subscribe:true,
      });
    });

    // —— Dark mode örnekleri ——
    ['dashboard','profile'].forEach(tab=>{
      frames.push({
        section:'Koyu Mod',
        label:`${tab==='dashboard'?'Ana Sayfa':'Profil'} · Abone · Dark`,
        state:{ user:'subscriber', tab, theme:'dark' },
        tab,
      });
    });

    return frames;
  }

  function postProcessConfetti(root){
    root.querySelectorAll('#confetti').forEach(el=>{
      if(el.children.length) return;
      const colors=['#1FAA59','#FFD5C2','#4CAF50','#94A3B8','#2E7D32'];
      for(let i=0;i<40;i++){
        const s = document.createElement('span');
        s.style.left = (Math.random()*100)+'%';
        s.style.background = colors[i%colors.length];
        s.style.animationDuration = (1.6+Math.random()*1.2)+'s';
        s.style.animationDelay = (Math.random()*0.4)+'s';
        s.style.borderRadius = Math.random()>0.5?'50%':'2px';
        el.appendChild(s);
      }
    });
  }

  window.buildHepsiGallery = function(){
    const gallery = document.getElementById('hepsi-gallery');
    const frames = buildFrames();
    gallery.innerHTML = frames.map(phoneFrame).join('');
    postProcessConfetti(gallery);
    document.getElementById('hepsi-count').textContent = frames.length + ' ekran';
  };
})();
