const pages=[...document.querySelectorAll('.page')];
const nav=[...document.querySelectorAll('.nav-item')];
const scroller=document.querySelector('.pages');
function showPage(id){const page=document.getElementById(id);if(!page)return;pages.forEach(p=>p.classList.toggle('active',p.id===id));nav.forEach(n=>n.classList.toggle('active',n.dataset.page===id));scroller.scrollTop=0;}
document.addEventListener('click',e=>{const target=e.target.closest('[data-page]');if(target){e.preventDefault();showPage(target.dataset.page)}});
const toast=document.getElementById('toast');let toastTimer;
function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2400)}
document.querySelectorAll('.chip,.notification-filter button:not(.mark-read)').forEach(btn=>btn.addEventListener('click',()=>{const group=btn.parentElement;group.querySelectorAll('button').forEach(b=>b.classList.remove('selected','active'));btn.classList.add('selected')}));
document.querySelectorAll('.answer').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.answer').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');answers[currentQuestion]=btn.querySelector('span').textContent;updateDots()}));
const questions=[
 ['Trafik ışıklarıyla kontrol edilmeyen kavşaklarda, sürücüler hangi araca ilk geçiş hakkını vermelidir?',['Sağdan gelen araca','Soldan gelen araca','Büyük araca','Hızlı gelen araca'],'A'],
 ['Aşağıdakilerden hangisi takip mesafesinin korunmasının temel amacıdır?',['Yakıt tüketimini azaltmak','Ani frenlerde çarpışmayı önlemek','Yolculuk süresini kısaltmak','Motoru soğutmak'],'B'],
 ['Kaza yerinde ilk yardım uygulamasına başlamadan önce ilk yapılması gereken nedir?',['Yaralıyı ayağa kaldırmak','Güvenliği sağlayıp olay yerini değerlendirmek','Yaralıya su vermek','Aracı hareket ettirmek'],'B'],
 ['Kırmızı ışıkta sürücünün yapması gereken nedir?',['Yavaşlayıp devam etmek','Dur çizgisini geçmeden durmak','Korna çalarak geçmek','Yalnızca yayalara yol vermek'],'B'],
 ['Motor yağı seviyesini ölçerken araç nasıl olmalıdır?',['Motor çalışır durumda','Düz zeminde ve motor durmuşken','Yokuş aşağı park edilmiş','Hareket halinde'],'B'],
 ['Yaralıda solunum yoksa hangi temel yaşam desteği uygulanır?',['Sadece su verilir','112 aranır ve temel yaşam desteğine başlanır','Yaralı yürütülür','Beklenir'],'B'],
 ['Kontrolsüz yaya geçidine yaklaşırken ne yapılmalıdır?',['Hız artırılmalıdır','Yayalara geçiş hakkı verilmelidir','Selektör yapılıp geçilmelidir','Şerit değiştirilmelidir'],'B'],
 ['Dönüş yapmadan önce sürücü ne yapmalıdır?',['Sinyal vermeli ve çevre kontrolü yapmalı','Yalnızca hızlanmalı','Kornaya basmalı','Farları kapatmalı'],'A'],
 ['Lastik hava basıncının düşük olması neye yol açabilir?',['Yakıt tüketiminin artmasına','Frenlerin güçlenmesine','Motor gücünün artmasına','Dönüşlerin kolaylaşmasına'],'A'],
 ['Emniyet kemeri hangi durumda kullanılmalıdır?',['Sadece uzun yolda','Araçtaki tüm yolculuklarda','Yalnızca sürücü tarafından','Şehir dışında'],'B']
];let currentQuestion=0;const answers={};
function updateDots(){document.getElementById('questionDots').innerHTML=questions.map((_,i)=>`<button class="${i===currentQuestion?'current':answers[i]?'answered':''}" data-q="${i}">${i+1}</button>`).join('');document.querySelectorAll('#questionDots button').forEach(b=>b.onclick=()=>renderQuestion(+b.dataset.q))}
function renderQuestion(index){currentQuestion=Math.max(0,Math.min(questions.length-1,index));const q=questions[currentQuestion];document.getElementById('questionNumber').innerHTML=`SORU ${String(currentQuestion+1).padStart(2,'0')} <i>/ 10</i>`;document.getElementById('questionText').textContent=q[0];document.getElementById('answerList').innerHTML=q[1].map((a,i)=>`<button class="answer ${answers[currentQuestion]===String.fromCharCode(65+i)?'selected':''}"><span>${String.fromCharCode(65+i)}</span>${a}</button>`).join('');document.querySelectorAll('.answer').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.answer').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');answers[currentQuestion]=b.querySelector('span').textContent;updateDots()}));updateDots()}
document.getElementById('nextQuestion').addEventListener('click',()=>currentQuestion===9?finishQuiz():renderQuestion(currentQuestion+1));document.getElementById('prevQuestion').addEventListener('click',()=>renderQuestion(currentQuestion-1));
document.querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',()=>{Object.keys(answers).forEach(k=>delete answers[k]);renderQuestion(0);showPage('quiz')}));
function finishQuiz(){const correct=Object.entries(answers).filter(([i,a])=>questions[+i][2]===a).length;notify(`Sınav tamamlandı · ${correct*10} puan`);showPage('result')}
document.getElementById('finishQuiz').addEventListener('click',finishQuiz);document.getElementById('retryQuiz').addEventListener('click',()=>{Object.keys(answers).forEach(k=>delete answers[k]);renderQuestion(0);showPage('quiz')});
let seconds=43*60+18;setInterval(()=>{if(!document.getElementById('quiz').classList.contains('active'))return;seconds=Math.max(0,seconds-1);document.getElementById('timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`},1000);
document.getElementById('sendChat').addEventListener('click',sendMessage);document.getElementById('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter')sendMessage()});function sendMessage(){const input=document.getElementById('chatInput');const value=input.value.trim();if(!value)return;const msg=document.createElement('div');msg.className='chat-msg user';msg.innerHTML=`<p></p>`;msg.querySelector('p').textContent=value;document.getElementById('assistant').insertBefore(msg,document.querySelector('.chat-input'));input.value='';setTimeout(()=>{const reply=document.createElement('div');reply.className='chat-msg bot';reply.innerHTML='<span class="bot-avatar">✧</span><div><small>ROTA AI</small><p>Güzel soru! Bu konuyu adım adım birlikte çalışabiliriz. Son sınav sonuçlarına göre sana özel bir tekrar planı hazırladım. ✨</p></div>';document.getElementById('assistant').insertBefore(reply,document.querySelector('.chat-input'));scroller.scrollTop=scroller.scrollHeight},450)}
document.getElementById('payNow').addEventListener('click',()=>notify('Güvenli ödeme adımına yönlendiriliyorsun…'));
document.getElementById('completeLesson').addEventListener('click',e=>{e.currentTarget.textContent='✓　Ders tamamlandı';e.currentTarget.style.background='#438764';notify('Dersin tamamlandı olarak işaretlendi!')});
document.querySelectorAll('.edit-profile').forEach(b=>b.addEventListener('click',()=>notify('Düzenlenebilir profil alanları açıldı.')));
document.querySelector('.mark-read').addEventListener('click',()=>{document.querySelectorAll('.notification-card').forEach(n=>n.classList.remove('unread'));document.querySelectorAll('.unread-dot').forEach(n=>n.remove());notify('Tüm bildirimler okundu olarak işaretlendi.')});
document.querySelectorAll('.quick-prompts button').forEach(b=>b.addEventListener('click',()=>{document.getElementById('chatInput').value=b.textContent;sendMessage()}));
renderQuestion(0);

// === Theme System (Isolated additive module) ===
(function initRotaThemes(){
  const ROTA_THEMES=[
    {id:'default',name:'Rota Yeşil',desc:'Varsayılan',bg:'#fafbf9',accent:'#1f775b',isDark:false,statusBg:'#fafbf9'},
    {id:'white',name:'Saf Beyaz',desc:'Minimal açık',bg:'#ffffff',accent:'#1f775b',isDark:false,statusBg:'#ffffff'},
    {id:'dark',name:'Koyu Mod',desc:'Gece teması',bg:'#101614',accent:'#46c896',isDark:true,statusBg:'#101614'},
    {id:'ocean',name:'Okyanus',desc:'Mavi tonlar',bg:'#f4f8fc',accent:'#1d6fa5',isDark:false,statusBg:'#f4f8fc'},
    {id:'lavender',name:'Lavanta',desc:'Mor tonlar',bg:'#f7f5fc',accent:'#6c54be',isDark:false,statusBg:'#f7f5fc'},
    {id:'sunset',name:'Mercan',desc:'Sıcak tonlar',bg:'#fcf7f4',accent:'#c85a32',isDark:false,statusBg:'#fcf7f4'}
  ];
  const STORAGE_KEY='rota_theme';
  const containers=[...document.querySelectorAll('[data-theme-list]')];
  const modal=document.getElementById('themeModal');
  const toggleBtn=document.getElementById('themeToggleBtn');
  const closeBtn=document.getElementById('closeThemeModal');
  const metaTheme=document.querySelector('meta[name="theme-color"]');

  function getSavedTheme(){
    try{return localStorage.getItem(STORAGE_KEY)||'default';}catch(e){return 'default';}
  }
  function saveTheme(id){
    try{localStorage.setItem(STORAGE_KEY,id);}catch(e){}
  }

  function applyTheme(id,silent){
    const theme=ROTA_THEMES.find(t=>t.id===id)||ROTA_THEMES[0];
    document.documentElement.setAttribute('data-theme',theme.id);
    if(metaTheme)metaTheme.setAttribute('content',theme.statusBg);
    saveTheme(theme.id);
    document.querySelectorAll('.theme-option').forEach(btn=>{
      btn.classList.toggle('active',btn.dataset.themeId===theme.id);
    });
    if(window.RotaTheme&&typeof window.RotaTheme.postMessage==='function'){
      try{window.RotaTheme.postMessage(JSON.stringify({id:theme.id,bg:theme.statusBg,isDark:theme.isDark}));}catch(e){}
    }
    if(!silent)notify(`${theme.name} teması uygulandı`);
  }

  function renderThemeOptions(){
    const current=getSavedTheme();
    const html=ROTA_THEMES.map(t=>`<button type="button" class="theme-option ${t.id===current?'active':''}" data-theme-id="${t.id}"><span class="theme-swatches"><span class="swatch-bg" style="background:${t.bg}"></span><span class="swatch-accent" style="background:${t.accent}"></span><span class="theme-check">✓</span></span><strong>${t.name}</strong><small>${t.desc}</small></button>`).join('');
    containers.forEach(c=>{
      c.innerHTML=html;
      c.querySelectorAll('.theme-option').forEach(btn=>{
        btn.addEventListener('click',()=>{
          applyTheme(btn.dataset.themeId,false);
          if(modal&&modal.classList.contains('open'))modal.classList.remove('open');
        });
      });
    });
  }

  if(toggleBtn&&modal){
    toggleBtn.addEventListener('click',()=>modal.classList.add('open'));
  }
  if(closeBtn&&modal){
    closeBtn.addEventListener('click',()=>modal.classList.remove('open'));
  }
  if(modal){
    modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open');});
  }

  renderThemeOptions();
  applyTheme(getSavedTheme(),true);
})();

// === Real Dynamic Date (Auto-updates daily) ===
(function initRotaRealDate(){
  const TR_DAYS=['PAZAR','PAZARTESİ','SALI','ÇARŞAMBA','PERŞEMBE','CUMA','CUMARTESİ'];
  const TR_MONTHS=['OCAK','ŞUBAT','MART','NİSAN','MAYIS','HAZİRAN','TEMMUZ','AĞUSTOS','EYLÜL','EKİM','KASIM','ARALIK'];
  const TR_MONTHS_SHORT=['OCA','ŞUB','MAR','NİS','MAY','HAZ','TEM','AĞU','EYL','EKİ','KAS','ARA'];

  function updateRealDates(){
    const now=new Date();
    const yesterday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);

    const dayNum=now.getDate();
    const dayPadded=String(dayNum).padStart(2,'0');
    const monthName=TR_MONTHS[now.getMonth()];
    const monthShort=TR_MONTHS_SHORT[now.getMonth()];
    const weekdayName=TR_DAYS[now.getDay()];
    const year=now.getFullYear();

    const yDayPadded=String(yesterday.getDate()).padStart(2,'0');
    const yMonthName=TR_MONTHS[yesterday.getMonth()];

    const homeEl=document.getElementById('homeTodayDate');
    if(homeEl)homeEl.textContent=`${dayNum} ${monthName} ${weekdayName}`;

    const resultEl=document.getElementById('resultExamDate');
    if(resultEl)resultEl.textContent=`GENEL DENEME · ${dayNum} ${monthName} ${year}`;

    const apptDayEl=document.getElementById('apptTodayDay');
    if(apptDayEl)apptDayEl.textContent=dayPadded;

    const apptMonthEl=document.getElementById('apptTodayMonth');
    if(apptMonthEl)apptMonthEl.textContent=monthShort;

    const notifTodayEl=document.getElementById('notifTodayDate');
    if(notifTodayEl)notifTodayEl.textContent=`${dayPadded} ${monthName}`;

    const notifYestEl=document.getElementById('notifYesterdayDate');
    if(notifYestEl)notifYestEl.textContent=`${yDayPadded} ${yMonthName}`;
  }

  updateRealDates();
  setInterval(updateRealDates,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateRealDates();});
  window.addEventListener('focus',updateRealDates);
})();

// === Interactive Appointments (Real Date/Time + Request & Cancel) ===
(function initRotaAppointments(){
  const TR_DAYS_SHORT=['PZR','PZT','SAL','ÇAR','PER','CUM','CMT'];
  const TR_DAYS_TITLE=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
  const TR_MONTHS_UPPER=['OCAK','ŞUBAT','MART','NİSAN','MAYIS','HAZİRAN','TEMMUZ','AĞUSTOS','EYLÜL','EKİM','KASIM','ARALIK'];
  const TR_MONTHS_SHORT=['OCA','ŞUB','MAR','NİS','MAY','HAZ','TEM','AĞU','EYL','EKİ','KAS','ARA'];
  const TR_MONTHS_TITLE=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];

  const INSTRUCTORS=[
    {id:'mert',name:'Mert Yılmaz',initial:'M',role:'Direksiyon eğitmeni · 4.9 ★',car:'Toyota Corolla'},
    {id:'selin',name:'Selin Arslan',initial:'S',role:'Direksiyon eğitmeni · 4.8 ★',car:'Renault Clio'},
    {id:'caner',name:'Caner Kaya',initial:'C',role:'Direksiyon eğitmeni · 4.9 ★',car:'Hyundai i20'}
  ];
  const SLOTS=['09:00','10:30','12:00','13:30','15:00','16:30','18:00','19:30','21:00'];
  const STORAGE_KEY='rota_appointments_v1';

  function formatDateKey(d){
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  function addHour(timeStr){
    const [h,m]=timeStr.split(':').map(Number);
    return `${String((h+1)%24).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  }

  function slotMinutes(timeStr){
    const [h,m]=timeStr.split(':').map(Number);
    return h*60+m;
  }

  function buildDefaultAppointments(){
    const now=new Date();
    const todayKey=formatDateKey(now);
    const yest=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
    const prev=new Date(now.getFullYear(),now.getMonth(),now.getDate()-4);
    return [
      {
        id:'default-1',
        dateKey:todayKey,
        day:String(now.getDate()).padStart(2,'0'),
        month:TR_MONTHS_SHORT[now.getMonth()],
        eyebrow:`BUGÜN · 14:30 – 15:30`,
        time:'14:30',
        title:'Şehir içi sürüş',
        instructor:'Mert Yılmaz',
        car:'Toyota Corolla',
        place:'Kadıköy Eğitim Alanı',
        status:'Onaylandı',
        kind:'upcoming'
      },
      {
        id:'past-1',
        dateKey:formatDateKey(yest),
        day:String(yest.getDate()).padStart(2,'0'),
        month:TR_MONTHS_SHORT[yest.getMonth()],
        eyebrow:`${yest.getDate()} ${TR_MONTHS_UPPER[yest.getMonth()]} · 11:00 – 12:00`,
        time:'11:00',
        title:'Park etme teknikleri',
        instructor:'Mert Yılmaz',
        car:'Toyota Corolla',
        place:'Kadıköy Eğitim Alanı',
        status:'Tamamlandı',
        kind:'past'
      },
      {
        id:'past-2',
        dateKey:formatDateKey(prev),
        day:String(prev.getDate()).padStart(2,'0'),
        month:TR_MONTHS_SHORT[prev.getMonth()],
        eyebrow:`${prev.getDate()} ${TR_MONTHS_UPPER[prev.getMonth()]} · 15:00 – 16:00`,
        time:'15:00',
        title:'Kavşak ve dönüş pratiği',
        instructor:'Selin Arslan',
        car:'Renault Clio',
        place:'Kadıköy Eğitim Alanı',
        status:'Tamamlandı',
        kind:'past'
      }
    ];
  }

  function loadAppointments(){
    try{
      const raw=localStorage.getItem(STORAGE_KEY);
      if(raw){
        const parsed=JSON.parse(raw);
        if(Array.isArray(parsed)&&parsed.length>0)return parsed;
      }
    }catch(e){}
    return buildDefaultAppointments();
  }

  function saveAppointments(list){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(list));}catch(e){}
  }

  let appointments=loadAppointments();
  let activeTab='upcoming';
  let selectedInstructor=INSTRUCTORS[0];
  let selectedDayOffset=0;
  let selectedTime=null;
  let activeModalApptId=null;

  const listEl=document.getElementById('appointmentList');
  const upcomingCountEl=document.getElementById('upcomingCount');
  const pastCountEl=document.getElementById('pastCount');
  const actionRowEl=document.getElementById('apptActionRow');
  const calendarMonthEl=document.getElementById('calendarMonthLabel');
  const calendarWeekEl=document.getElementById('calendarWeek');
  const timeLabelDateEl=document.getElementById('timeLabelDate');
  const timeSlotsEl=document.getElementById('timeSlots');
  const stepTextEl=document.getElementById('bookingStepText');
  const instBtn=document.getElementById('instructorSelectBtn');
  const instMenu=document.getElementById('instructorMenu');
  const bookingBtn=document.getElementById('bookingRequest');
  const detailModal=document.getElementById('apptDetailModal');
  const closeModalBtn=document.getElementById('closeApptModal');
  const keepModalBtn=document.getElementById('keepApptBtn');
  const cancelApptBtn=document.getElementById('cancelApptBtn');

  function getSelectedDateObj(){
    const now=new Date();
    return new Date(now.getFullYear(),now.getMonth(),now.getDate()+selectedDayOffset);
  }

  function isSlotAvailable(dateObj,timeStr){
    const now=new Date();
    const dateKey=formatDateKey(dateObj);
    const todayKey=formatDateKey(now);
    if(dateKey===todayKey){
      const nowMins=now.getHours()*60+now.getMinutes();
      if(slotMinutes(timeStr)<=nowMins)return false;
    }
    const alreadyBooked=appointments.some(a=>a.kind==='upcoming'&&a.dateKey===dateKey&&a.time===timeStr);
    return !alreadyBooked;
  }

  function ensureValidDefaultSelection(){
    const d0=getSelectedDateObj();
    const hasSlotToday=SLOTS.some(s=>isSlotAvailable(d0,s));
    if(!hasSlotToday&&selectedDayOffset===0){
      selectedDayOffset=1;
    }
    const targetDate=getSelectedDateObj();
    if(!selectedTime||!isSlotAvailable(targetDate,selectedTime)){
      selectedTime=SLOTS.find(s=>isSlotAvailable(targetDate,s))||null;
    }
  }

  function renderAppointmentsList(){
    const upcoming=appointments.filter(a=>a.kind==='upcoming');
    const past=appointments.filter(a=>a.kind==='past');
    if(upcomingCountEl)upcomingCountEl.textContent=String(upcoming.length);
    if(pastCountEl)pastCountEl.textContent=String(past.length);

    const visible=activeTab==='upcoming'?upcoming:past;
    if(actionRowEl)actionRowEl.style.display=activeTab==='upcoming'&&upcoming.length>0?'flex':'none';

    if(!listEl)return;
    if(visible.length===0){
      listEl.innerHTML=`<div class="appt-empty-card">${activeTab==='upcoming'?'Yaklaşan randevun bulunmuyor. Aşağıdan yeni randevu talebi oluşturabilirsin.':'Henüz geçmiş ders kaydı bulunmuyor.'}</div>`;
      return;
    }

    listEl.innerHTML=visible.map(item=>{
      const pillClass=item.status==='Onaylandı'?'confirmed':item.status==='Beklemede'?'pending':'completed';
      const pillSymbol=item.status==='Onaylandı'?'✓':item.status==='Beklemede'?'◷':'✓';
      return `<article class="next-appointment ${item.kind==='upcoming'?'clickable':''}" data-appt-id="${item.id}"><div class="appointment-date"><strong>${item.day}</strong><span>${item.month}</span></div><div class="appointment-main"><span class="eyebrow">${item.eyebrow}</span><strong>${item.title}</strong><span>${item.instructor} · ${item.car}</span><span class="appointment-place">⌖　${item.place}</span>${item.kind==='upcoming'?'<span class="appt-tap-hint">Detay ve iptal için dokun</span>':''}</div><span class="status-pill ${pillClass}">${pillSymbol} ${item.status}</span></article>`;
    }).join('');

    listEl.querySelectorAll('.next-appointment.clickable').forEach(card=>{
      card.addEventListener('click',()=>openApptModal(card.dataset.apptId));
    });
  }

  function openApptModal(id){
    const item=appointments.find(a=>a.id===id);
    if(!item||!detailModal)return;
    activeModalApptId=id;
    document.getElementById('modalApptEyebrow').textContent=item.eyebrow;
    document.getElementById('modalApptTitle').textContent=item.title;
    document.getElementById('modalApptInstructor').textContent=`Eğitmen & Araç: ${item.instructor} · ${item.car}`;
    document.getElementById('modalApptPlace').textContent=`Konum: ${item.place}`;
    document.getElementById('modalApptStatus').textContent=`Durum: ${item.status}`;
    detailModal.classList.add('open');
  }

  function closeApptModal(){
    if(detailModal)detailModal.classList.remove('open');
    activeModalApptId=null;
  }

  function renderInstructors(){
    const avEl=document.getElementById('selectedInstructorAvatar');
    const nameEl=document.getElementById('selectedInstructorName');
    const roleEl=document.getElementById('selectedInstructorRole');
    if(avEl)avEl.textContent=selectedInstructor.initial;
    if(nameEl)nameEl.textContent=selectedInstructor.name;
    if(roleEl)roleEl.textContent=selectedInstructor.role;

    if(!instMenu)return;
    instMenu.innerHTML=INSTRUCTORS.map(inst=>`<button type="button" class="instructor-option ${inst.id===selectedInstructor.id?'active':''}" data-inst-id="${inst.id}"><span class="instructor-avatar">${inst.initial}</span><span><strong>${inst.name}</strong><small>${inst.role} · ${inst.car}</small></span></button>`).join('');
    instMenu.querySelectorAll('.instructor-option').forEach(btn=>{
      btn.addEventListener('click',()=>{
        selectedInstructor=INSTRUCTORS.find(i=>i.id===btn.dataset.instId)||INSTRUCTORS[0];
        instMenu.classList.remove('open');
        renderInstructors();
        if(stepTextEl)stepTextEl.textContent='2 / 3';
      });
    });
  }

  function renderCalendarAndSlots(){
    const now=new Date();
    const selDate=getSelectedDateObj();
    if(calendarMonthEl){
      calendarMonthEl.textContent=`${TR_MONTHS_UPPER[selDate.getMonth()]} ${selDate.getFullYear()}`;
    }
    if(timeLabelDateEl){
      const nowTime=`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      timeLabelDateEl.textContent=`${TR_DAYS_TITLE[selDate.getDay()]}, ${selDate.getDate()} ${TR_MONTHS_TITLE[selDate.getMonth()]} · Saat ${nowTime}`;
    }

    if(calendarWeekEl){
      calendarWeekEl.innerHTML=Array.from({length:7},(_,offset)=>{
        const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
        const dayStr=String(d.getDate()).padStart(2,'0');
        const label=TR_DAYS_SHORT[d.getDay()];
        return `<button type="button" class="${offset===selectedDayOffset?'today':''}" data-day-offset="${offset}"><small>${label}</small><b>${dayStr}</b></button>`;
      }).join('');

      calendarWeekEl.querySelectorAll('button').forEach(btn=>{
        btn.addEventListener('click',()=>{
          selectedDayOffset=Number(btn.dataset.dayOffset);
          const nextDate=getSelectedDateObj();
          if(!selectedTime||!isSlotAvailable(nextDate,selectedTime)){
            selectedTime=SLOTS.find(s=>isSlotAvailable(nextDate,s))||null;
          }
          if(stepTextEl)stepTextEl.textContent='2 / 3';
          renderCalendarAndSlots();
        });
      });
    }

    if(timeSlotsEl){
      if(!selectedTime||!isSlotAvailable(selDate,selectedTime)){
        selectedTime=SLOTS.find(s=>isSlotAvailable(selDate,s))||null;
      }
      timeSlotsEl.innerHTML=SLOTS.map(slot=>{
        const avail=isSlotAvailable(selDate,slot);
        const isSel=avail&&selectedTime===slot;
        return `<button type="button" class="${!avail?'unavailable':isSel?'selected':''}" ${!avail?'disabled':''} data-slot="${slot}">${slot}</button>`;
      }).join('');

      timeSlotsEl.querySelectorAll('button:not(.unavailable)').forEach(btn=>{
        btn.addEventListener('click',()=>{
          selectedTime=btn.dataset.slot;
          if(stepTextEl)stepTextEl.textContent='3 / 3';
          renderCalendarAndSlots();
        });
      });
    }
  }

  document.querySelectorAll('.appointment-tabs button').forEach(btn=>{
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.appointment-tabs button').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      activeTab=btn.dataset.apptTab||'upcoming';
      renderAppointmentsList();
    });
  });

  if(instBtn&&instMenu){
    instBtn.addEventListener('click',()=>instMenu.classList.toggle('open'));
  }

  const locBtn=document.getElementById('apptLocationBtn');
  if(locBtn){
    locBtn.addEventListener('click',()=>notify('Kadıköy Eğitim Alanı konumu haritada açılıyor…'));
  }

  const changeBtn=document.getElementById('changeRequest');
  if(changeBtn){
    changeBtn.addEventListener('click',()=>{
      const card=document.getElementById('bookingCard');
      if(card)card.scrollIntoView({behavior:'smooth',block:'start'});
      notify('Aşağıdan yeni gün ve saat seçerek talep oluşturabilirsin.');
    });
  }

  const viewPastBtn=document.getElementById('viewPastAppts');
  if(viewPastBtn){
    viewPastBtn.addEventListener('click',()=>{
      const pastTab=document.querySelector('[data-appt-tab="past"]');
      if(pastTab)pastTab.click();
      scroller.scrollTop=0;
    });
  }

  if(bookingBtn){
    bookingBtn.addEventListener('click',()=>{
      const selDate=getSelectedDateObj();
      if(!selectedTime||!isSlotAvailable(selDate,selectedTime)){
        notify('Seçili gün için uygun saat kalmadı, lütfen başka bir gün seç.');
        return;
      }
      const now=new Date();
      const dateKey=formatDateKey(selDate);
      const isToday=dateKey===formatDateKey(now);
      const dayTitle=`${selDate.getDate()} ${TR_MONTHS_TITLE[selDate.getMonth()]}`;
      const eyebrowPrefix=isToday?'BUGÜN':`${selDate.getDate()} ${TR_MONTHS_UPPER[selDate.getMonth()]}`;
      const newAppt={
        id:`req-${Date.now()}`,
        dateKey,
        day:String(selDate.getDate()).padStart(2,'0'),
        month:TR_MONTHS_SHORT[selDate.getMonth()],
        eyebrow:`${eyebrowPrefix} · ${selectedTime} – ${addHour(selectedTime)}`,
        time:selectedTime,
        title:'Şehir içi sürüş',
        instructor:selectedInstructor.name,
        car:selectedInstructor.car,
        place:'Kadıköy Eğitim Alanı',
        status:'Beklemede',
        kind:'upcoming'
      };
      appointments=[newAppt,...appointments];
      saveAppointments(appointments);
      activeTab='upcoming';
      document.querySelectorAll('.appointment-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.apptTab==='upcoming'));
      if(stepTextEl)stepTextEl.textContent='1 / 3';
      renderAppointmentsList();
      renderCalendarAndSlots();
      scroller.scrollTop=0;
      notify(`${dayTitle} ${selectedTime} için randevu talep edildi`);
    });
  }

  if(closeModalBtn)closeModalBtn.addEventListener('click',closeApptModal);
  if(keepModalBtn)keepModalBtn.addEventListener('click',closeApptModal);
  if(detailModal){
    detailModal.addEventListener('click',e=>{if(e.target===detailModal)closeApptModal();});
  }
  if(cancelApptBtn){
    cancelApptBtn.addEventListener('click',()=>{
      if(!activeModalApptId)return;
      appointments=appointments.filter(a=>a.id!==activeModalApptId);
      saveAppointments(appointments);
      closeApptModal();
      renderAppointmentsList();
      renderCalendarAndSlots();
      notify('Randevu talebin iptal edildi.');
    });
  }

  ensureValidDefaultSelection();
  renderInstructors();
  renderAppointmentsList();
  renderCalendarAndSlots();

  setInterval(()=>{
    renderCalendarAndSlots();
  },60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderCalendarAndSlots();});
  window.addEventListener('focus',renderCalendarAndSlots);
})();
