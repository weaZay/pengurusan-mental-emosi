/* =========================================================
   Pengurusan Mental dan Emosi — skrip laman
   ========================================================= */

/* ---------- TAB (satu halaman pada satu masa) ----------
   #utama, #rujukan, #manual, #bbm, #nota, #kuiz, #maklumat
   Pautan ke elemen dalam tab (cth. #rph-bank) membuka tab itu dan skrol ke elemen. */
const pages = [...document.querySelectorAll('.page')];
const tabLinks = [...document.querySelectorAll('.tabs a')];
function route() {
  const id = decodeURIComponent(location.hash.slice(1)) || 'utama';
  let target = document.getElementById(id);
  let page = target && (target.classList.contains('page') ? target : target.closest('.page'));
  if (!page) { page = pages[0]; target = page; }
  pages.forEach(p => { p.hidden = p !== page; });
  tabLinks.forEach(a => a.classList.toggle('active', a.dataset.tab === page.id));
  const active = tabLinks.find(a => a.dataset.tab === page.id);
  if (active) active.scrollIntoView({ block: 'nearest', inline: 'center' });
  document.dispatchEvent(new CustomEvent('pageshown', { detail: page.id }));
  if (target === page) window.scrollTo({ top: 0, behavior: 'instant' });
  else requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}
window.addEventListener('hashchange', route);
route();

/* ---------- KARUSEL PENYATAAN MASALAH ---------- */
const slides = document.getElementById('slides');
const dotsBox = document.getElementById('dots');
const slideEls = [...slides.children];
let slideIdx = 0, slideTimer = null;
slideEls.forEach((_, i) => {
  const d = document.createElement('button');
  d.setAttribute('aria-label', `Slaid ${i + 1}`);
  d.addEventListener('click', () => { goSlide(i); restartSlides(); });
  dotsBox.append(d);
});
function paintDots() { [...dotsBox.children].forEach((d, i) => d.classList.toggle('on', i === slideIdx)); }
function goSlide(i) {
  slideIdx = (i + slideEls.length) % slideEls.length;
  slides.scrollTo({ left: slides.clientWidth * slideIdx });
  paintDots();
}
function restartSlides() {
  clearInterval(slideTimer);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(() => goSlide(slideIdx + 1), 5000);
}
slides.addEventListener('scroll', () => {
  const i = Math.round(slides.scrollLeft / slides.clientWidth);
  if (i !== slideIdx) { slideIdx = i; paintDots(); }
}, { passive: true });
slides.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { goSlide(slideIdx + 1); restartSlides(); }
  if (e.key === 'ArrowLeft') { goSlide(slideIdx - 1); restartSlides(); }
});
paintDots(); restartSlides();

/* ---------- TERMOMETER EMOSI ---------- */
const MOODS = [
  { e: '😄', t: 'Sangat baik', tip: 'Hebat! Kongsikan tenaga positif anda.', list: ['Tulis tiga perkara yang anda syukuri hari ini.', 'Bantu atau puji seorang rakan.'] },
  { e: '🙂', t: 'Baik', tip: 'Bagus! Kekalkan rutin yang sihat.', list: ['Pastikan tidur 8–10 jam malam ini.', 'Luangkan masa untuk hobi kegemaran.'] },
  { e: '😐', t: 'Biasa', tip: 'Tidak mengapa berasa biasa-biasa sahaja.', list: ['Bergerak sebentar: berjalan atau regangan 5 minit.', 'Minum air dan berehat seketika.'] },
  { e: '😟', t: 'Tertekan', tip: 'Cuba tenangkan diri dahulu.', list: ['Lakukan pernafasan kotak 4 kali (tab BBM).', 'Gunakan teknik BERHENTI sebelum bertindak.', 'Luahkan perasaan kepada orang yang dipercayai.'] },
  { e: '😢', t: 'Sangat tertekan', tip: 'Anda tidak keseorangan. Dapatkan sokongan hari ini.', list: ['Bercakap dengan ibu bapa, guru atau guru kaunseling.', 'Talian Kasih 15999 atau Talian HEAL 15555.', 'Lakukan pernafasan kotak sementara menunggu bantuan.'] }
];
const moodModal = document.getElementById('moodModal');
const moodsBox = document.getElementById('moods');
const moodTip = document.getElementById('moodTip');
MOODS.forEach((m, i) => {
  const b = document.createElement('button');
  b.className = 'mood';
  b.innerHTML = `<span>${m.e}</span>${m.t}`;
  b.addEventListener('click', () => {
    [...moodsBox.children].forEach(x => x.classList.toggle('on', x === b));
    moodTip.innerHTML = `<b>${m.tip}</b><ul>${m.list.map(l => `<li>${l}</li>`).join('')}</ul>`;
    moodTip.classList.remove('hidden');
  });
  moodsBox.append(b);
});
document.querySelectorAll('[data-open="mood"]').forEach(b => b.addEventListener('click', () => moodModal.classList.remove('hidden')));
moodModal.addEventListener('click', e => { if (e.target === moodModal || e.target.closest('[data-close]')) moodModal.classList.add('hidden'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') moodModal.classList.add('hidden'); });

/* ---------- VIDEO ----------
   Setiap .video-slot membaca data-src:
   - fail tempatan  : video/manual.mp4
   - pautan YouTube : https://www.youtube.com/watch?v=XXXX atau https://youtu.be/XXXX
*/
function youtubeId(url) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : null;
}
function emptyVideo(slot, src) {
  slot.innerHTML = `
    <div class="video-empty">
      <div class="ic">🎬</div>
      <b>${slot.dataset.label}</b>
      <span>Letakkan fail video di <code>${src}</code></span>
      <span class="small">atau tukar <code>data-src</code> dalam index.html kepada pautan YouTube</span>
    </div>`;
}
document.querySelectorAll('.video-slot').forEach(slot => {
  const src = (slot.dataset.src || '').trim();
  const yt = youtubeId(src);
  if (yt) {
    slot.innerHTML = `<iframe src="https://www.youtube.com/embed/${yt}" title="${slot.dataset.label}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    return;
  }
  if (!src) return emptyVideo(slot, 'video/nama-fail.mp4');
  const v = document.createElement('video');
  v.controls = true;
  v.preload = 'metadata';
  v.addEventListener('error', () => emptyVideo(slot, src));
  v.src = src;
  slot.appendChild(v);
});

/* ---------- LIGHTBOX GAMBAR ---------- */
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
document.querySelectorAll('.g-item[data-full]').forEach(item => {
  item.addEventListener('click', () => {
    lbImg.src = item.dataset.full;
    lbImg.alt = item.querySelector('img').alt;
    lb.classList.remove('hidden');
  });
});
lb.addEventListener('click', () => lb.classList.add('hidden'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.add('hidden'); });

/* ---------- PERNAFASAN KOTAK ---------- */
const bBox = document.querySelector('.breathe-box');
const bText = document.getElementById('breatheText');
const bBtn = document.getElementById('breatheBtn');
const phases = ['Tarik nafas…', 'Tahan…', 'Hembus…', 'Tahan…'];
let bTimer = null;
function stopBreathe() {
  clearInterval(bTimer);
  clearInterval(bCountdown);
  bTimer = null;
  bBox.classList.remove('run');
  bText.textContent = 'Sedia?';
  bBtn.textContent = 'Mula';
}
let bCountdown = null;
function showPhase(i) {
  let n = 4;
  bText.innerHTML = `${phases[i]}<br>${n}`;
  clearInterval(bCountdown);
  bCountdown = setInterval(() => {
    n--;
    if (n > 0) bText.innerHTML = `${phases[i]}<br>${n}`;
  }, 1000);
}
bBtn.addEventListener('click', () => {
  if (bTimer) return stopBreathe();
  let i = 0;
  bBox.classList.remove('run'); void bBox.offsetWidth; bBox.classList.add('run');
  showPhase(i);
  bTimer = setInterval(() => { i = (i + 1) % 4; showPhase(i); }, 4000);
  bBtn.textContent = 'Berhenti';
});

/* =========================================================
   KUIZ — 20 SOALAN
   a = indeks jawapan betul dalam senarai o (pilihan dirawakkan semasa main)
   ========================================================= */
const QUESTIONS = [
  {
    q: 'Apakah maksud kesihatan mental?',
    o: [
      'Keadaan tubuh badan yang bebas daripada penyakit',
      'Keadaan sejahtera apabila seseorang sedar kebolehan diri, boleh menghadapi tekanan biasa dan berfungsi dengan baik',
      'Keadaan seseorang yang sentiasa gembira setiap masa',
      'Kebolehan seseorang untuk menghafal dengan cepat'
    ],
    a: 1,
    e: 'Kesihatan mental ialah keadaan sejahtera — sedar kebolehan diri, mampu menghadapi tekanan hidup biasa, produktif dan menyumbang kepada masyarakat.'
  },
  {
    q: 'Emosi boleh ditakrifkan sebagai…',
    o: [
      'perasaan atau reaksi semula jadi seseorang terhadap sesuatu situasi',
      'penyakit yang memerlukan rawatan hospital',
      'tingkah laku yang hanya berlaku kepada kanak-kanak',
      'kemahiran yang dipelajari di sekolah sahaja'
    ],
    a: 0,
    e: 'Emosi ialah perasaan atau reaksi semula jadi seperti gembira, sedih, marah dan takut terhadap sesuatu situasi.'
  },
  {
    q: 'Antara berikut, yang manakah emosi positif?',
    o: ['Cemburu', 'Bimbang', 'Bersyukur', 'Kecewa'],
    a: 2,
    e: 'Bersyukur ialah emosi positif. Cemburu, bimbang dan kecewa ialah emosi negatif — normal, tetapi perlu diurus.'
  },
  {
    q: 'Stres yang memberi motivasi, contohnya rasa bersemangat sebelum pertandingan, dipanggil…',
    o: ['Distres', 'Eustres', 'Trauma', 'Fobia'],
    a: 1,
    e: 'Eustres ialah stres positif yang memberi tenaga dan motivasi. Distres ialah stres negatif yang membebankan.'
  },
  {
    q: 'Yang manakah tanda FIZIKAL seseorang sedang mengalami stres?',
    o: ['Mudah marah', 'Jantung berdebar dan sakit kepala', 'Suka menyendiri', 'Menangguhkan kerja'],
    a: 1,
    e: 'Jantung berdebar dan sakit kepala ialah tanda fizikal. Mudah marah ialah tanda emosi; menyendiri dan menangguh kerja ialah tanda tingkah laku.'
  },
  {
    q: 'Apakah langkah PERTAMA dalam mengurus emosi?',
    o: ['Memendam perasaan', 'Menyalahkan orang lain', 'Mengenal pasti dan menamakan emosi yang dirasai', 'Melupakan masalah'],
    a: 2,
    e: 'Kita perlu sedar dan namakan emosi dahulu (cth. “Saya sedang marah”) sebelum boleh mengurusnya.'
  },
  {
    q: 'Dalam teknik pernafasan kotak, berapa saatkah setiap langkah dilakukan?',
    o: ['1 saat', '4 saat', '10 saat', '30 saat'],
    a: 1,
    e: 'Pernafasan kotak: tarik nafas 4 saat, tahan 4 saat, hembus 4 saat, tahan 4 saat.'
  },
  {
    q: 'Ali berasa sangat marah apabila diejek oleh rakan sekelas. Apakah tindakan TERBAIK bagi Ali?',
    o: [
      'Membalas dengan memukul rakannya',
      'Berhenti seketika, tarik nafas dan bercakap dengan tenang atau beredar',
      'Menyebarkan cerita buruk tentang rakannya',
      'Memendam perasaan dan tidak memberitahu sesiapa'
    ],
    a: 1,
    e: 'Teknik BERHENTI — berhenti, tarik nafas, perhati perasaan, teruskan dengan bijak — membantu Ali bertindak tanpa menyakiti sesiapa.'
  },
  {
    q: 'Yang manakah mekanisme daya tindak yang SIHAT untuk mengatasi stres?',
    o: ['Merokok atau vape', 'Ponteng sekolah', 'Bersenam dan berbincang dengan orang dipercayai', 'Bermain permainan video sepanjang malam'],
    a: 2,
    e: 'Bersenam dan meluahkan perasaan kepada orang dipercayai ialah cara sihat. Pilihan lain hanya melarikan diri dan boleh memudaratkan.'
  },
  {
    q: 'Rakan anda kelihatan sedih dan menyendiri lebih daripada dua minggu. Apakah yang patut anda lakukan?',
    o: [
      'Biarkan sahaja kerana itu urusan peribadinya',
      'Mentertawakannya supaya dia ceria',
      'Dengar dengan prihatin dan galakkan dia berjumpa guru kaunseling',
      'Menceritakan masalahnya di media sosial'
    ],
    a: 2,
    e: 'Dengar tanpa menghakimi dan galakkan rakan mendapatkan bantuan orang dewasa yang dipercayai seperti guru kaunseling.'
  },
  {
    q: 'Apakah nombor Talian Kasih untuk mendapatkan sokongan emosi?',
    o: ['999', '15999', '112', '991'],
    a: 1,
    e: 'Talian Kasih boleh dihubungi di 15999. Nombor 999 dan 112 ialah talian kecemasan.'
  },
  {
    q: 'Bagaimanakah pengurusan masa dapat mengurangkan stres?',
    o: [
      'Dengan menyiapkan semua kerja pada saat akhir',
      'Dengan membuat jadual dan senarai keutamaan tugasan',
      'Dengan mengelak semua tugasan',
      'Dengan tidur lewat setiap malam'
    ],
    a: 1,
    e: 'Jadual dan senarai keutamaan membantu kerja siap mengikut masa dan mengurangkan rasa terbeban.'
  },
  {
    q: 'Berapa jamkah tidur yang disyorkan untuk remaja setiap malam?',
    o: ['4–5 jam', '6 jam', '8–10 jam', '12–14 jam'],
    a: 2,
    e: 'Remaja memerlukan 8–10 jam tidur setiap malam untuk kesihatan fizikal dan mental yang baik.'
  },
  {
    q: 'Contoh “bercakap positif dengan diri sendiri” (self-talk positif) ialah…',
    o: ['“Saya memang bodoh.”', '“Saya tak akan berjaya.”', '“Saya boleh cuba lagi dan belajar daripada kesilapan.”', '“Semua orang benci saya.”'],
    a: 2,
    e: 'Self-talk positif membina keyakinan dan membantu kita bangkit selepas kegagalan.'
  },
  {
    q: 'Yang manakah BUKAN punca stres dalam kalangan remaja?',
    o: ['Tekanan peperiksaan', 'Buli siber', 'Tidur yang cukup dan teratur', 'Konflik dengan keluarga'],
    a: 2,
    e: 'Tidur cukup dan teratur sebenarnya membantu mengurangkan stres, bukan puncanya.'
  },
  {
    q: 'Kecerdasan emosi (EQ) bermaksud…',
    o: [
      'kebolehan menyelesaikan soalan Matematik dengan cepat',
      'keupayaan mengenal, memahami dan mengawal emosi diri serta memahami emosi orang lain',
      'kebolehan menyembunyikan semua perasaan',
      'kepandaian dalam bersukan'
    ],
    a: 1,
    e: 'EQ melibatkan kesedaran dan kawalan emosi diri serta kepekaan terhadap emosi orang lain.'
  },
  {
    q: 'Empati bermaksud…',
    o: [
      'berasa kasihan dan menjauhkan diri',
      'kebolehan meletakkan diri di tempat orang lain dan memahami perasaan mereka',
      'memberi nasihat tanpa mendengar',
      'bersetuju dengan semua pendapat orang lain'
    ],
    a: 1,
    e: 'Empati ialah memahami perasaan orang lain daripada sudut pandangan mereka.'
  },
  {
    q: 'Apakah kesan jika emosi tidak diurus dengan baik?',
    o: [
      'Hubungan dengan orang lain bertambah erat',
      'Prestasi pelajaran meningkat',
      'Berlaku konflik, masalah kesihatan dan prestasi menurun',
      'Lebih mudah tidur'
    ],
    a: 2,
    e: 'Emosi yang tidak terurus boleh menjejaskan hubungan, kesihatan fizikal dan prestasi pelajaran.'
  },
  {
    q: '“Meminta bantuan kaunselor menunjukkan seseorang itu lemah.” Pernyataan ini…',
    o: [
      'Betul, kerana orang kuat tidak perlukan bantuan',
      'Salah, kerana meminta bantuan ialah tanda kekuatan dan keberanian',
      'Betul, kerana masalah perlu disimpan sendiri',
      'Salah, kerana kaunselor hanya untuk murid bermasalah disiplin'
    ],
    a: 1,
    e: 'Meminta bantuan ialah tanda kekuatan. Kaunselor membantu semua murid, bukan hanya yang bermasalah disiplin.'
  },
  {
    q: 'Di sekolah, siapakah orang yang paling sesuai dirujuk untuk masalah emosi?',
    o: ['Pengawal keselamatan', 'Pengusaha kantin', 'Guru bimbingan dan kaunseling', 'Rakan yang baru dikenali di media sosial'],
    a: 2,
    e: 'Guru bimbingan dan kaunseling terlatih untuk membantu murid menguruskan masalah emosi secara sulit.'
  }
];

const LETTERS = ['A', 'B', 'C', 'D'];
const $ = id => document.getElementById(id);
let order = [], idx = 0, score = 0, answers = [], playerName = '';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz() {
  playerName = $('qName').value.trim();
  // Soalan ikut turutan; pilihan jawapan dirawakkan
  order = QUESTIONS.map(item => {
    const opts = shuffle(item.o.map((text, i) => ({ text, correct: i === item.a })));
    return { ...item, opts };
  });
  idx = 0; score = 0; answers = [];
  $('qStart').classList.add('hidden');
  $('qResult').classList.add('hidden');
  $('qReview').classList.add('hidden');
  $('qPlay').classList.remove('hidden');
  showQuestion();
}

function showQuestion() {
  const item = order[idx];
  $('qCount').textContent = `Soalan ${idx + 1} / ${order.length}`;
  $('qScoreLive').textContent = `Markah: ${score}`;
  $('qBar').style.width = `${(idx / order.length) * 100}%`;
  $('qText').textContent = item.q;
  $('qFeedback').classList.add('hidden');
  $('qNext').classList.add('hidden');

  const box = $('qOptions');
  box.innerHTML = '';
  item.opts.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = `<span class="key">${LETTERS[i]}</span><span></span>`;
    b.lastChild.textContent = opt.text;
    b.addEventListener('click', () => choose(i));
    box.appendChild(b);
  });
}

function choose(i) {
  const item = order[idx];
  const buttons = [...$('qOptions').children];
  const correctIdx = item.opts.findIndex(o => o.correct);
  const ok = i === correctIdx;
  if (ok) score++;
  answers.push({ q: item.q, chosen: item.opts[i].text, right: item.opts[correctIdx].text, ok, e: item.e });

  buttons.forEach((b, k) => {
    b.disabled = true;
    if (k === correctIdx) b.classList.add('correct');
    else if (k === i) b.classList.add('wrong');
  });

  const fb = $('qFeedback');
  fb.className = 'feedback ' + (ok ? 'ok' : 'no');
  fb.innerHTML = `<b>${ok ? '✔ Betul!' : '✘ Kurang tepat.'}</b> `;
  fb.append(item.e);
  $('qScoreLive').textContent = `Markah: ${score}`;
  $('qNext').textContent = idx === order.length - 1 ? 'Lihat Keputusan →' : 'Seterusnya →';
  $('qNext').classList.remove('hidden');
  $('qNext').focus();
}

function next() {
  idx++;
  if (idx < order.length) showQuestion();
  else showResult();
}

function showResult() {
  $('qPlay').classList.add('hidden');
  $('qResult').classList.remove('hidden');
  const total = order.length;
  const pct = Math.round((score / total) * 100);
  $('rScore').textContent = score;
  document.querySelector('.ring small').textContent = '/' + total;
  document.querySelector('.ring').style.setProperty('--p', pct);

  let title, msg;
  if (pct >= 90)      { title = 'Cemerlang! 🌟'; msg = 'Anda sangat memahami cara mengurus mental dan emosi.'; }
  else if (pct >= 75) { title = 'Bagus! 👍';     msg = 'Kefahaman anda baik. Semak semula soalan yang salah.'; }
  else if (pct >= 50) { title = 'Memuaskan 🙂';  msg = 'Baca semula bahagian Nota dan cuba lagi.'; }
  else                { title = 'Jangan putus asa 💪'; msg = 'Ulang kaji bahagian Nota, kemudian cuba kuiz sekali lagi.'; }

  $('rTitle').textContent = (playerName ? playerName + ', ' : '') + title;
  $('rMsg').textContent = `${msg} (${pct}%)`;

  const rv = $('qReview');
  rv.innerHTML = '';
  answers.forEach((a, i) => {
    const d = document.createElement('div');
    d.className = 'rv ' + (a.ok ? 'ok' : 'no');
    const h = document.createElement('b');
    h.textContent = `${i + 1}. ${a.q}`;
    const p1 = document.createElement('p');
    p1.textContent = (a.ok ? '✔ Jawapan anda: ' : '✘ Jawapan anda: ') + a.chosen;
    d.append(h, p1);
    if (!a.ok) {
      const p2 = document.createElement('p');
      p2.innerHTML = '<b>Jawapan betul:</b> ';
      p2.append(a.right);
      d.append(p2);
    }
    rv.append(d);
  });
}

$('qStartBtn').addEventListener('click', startQuiz);
$('qName').addEventListener('keydown', e => { if (e.key === 'Enter') startQuiz(); });
$('qNext').addEventListener('click', next);
$('qRetry').addEventListener('click', startQuiz);
$('qReviewBtn').addEventListener('click', () => $('qReview').classList.toggle('hidden'));
