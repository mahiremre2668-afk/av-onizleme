// Site davranışı: menü, başvuru yolu, yazı süzgeci, iletişim formu (WhatsApp / e-posta), harita (tıklayınca), hareket.
document.documentElement.classList.add('js');
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const EN = document.documentElement.lang === 'en';

// Telefon menüsü
const ust = $('.ust'), ac = $('.menu-ac');
if (ac) ac.addEventListener('click', () => {
  const acik = ust.classList.toggle('acik');
  ac.setAttribute('aria-expanded', acik); ac.textContent = acik ? (EN ? 'CLOSE' : 'KAPAT') : (EN ? 'MENU' : 'MENÜ');
  document.body.style.overflow = acik ? 'hidden' : '';
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ust?.classList.contains('acik')) ac.click(); });

// Başvuru yolu: basamak seç → nerede olduğun, süre ve sıradaki adım
const yol = $('#yol');
if (yol) {
  const veri = JSON.parse($('#yol-veri').textContent);
  let iz = Object.keys(veri)[0], sec = 0;
  const liste = $('.basamaklar', yol), kart = $('.yol-kart', yol);
  const ciz = () => {
    const b = veri[iz];
    liste.innerHTML = b.map((x, i) => `<li class="basamak ${i < sec ? 'gecti' : ''} ${i === sec ? 'secili' : ''}"><button type="button" data-i="${i}" aria-pressed="${i === sec}"><span class="nokta">${i + 1}</span>${x.ad}${i === sec ? `<span class="durum">${EN ? 'You are here' : 'Buradasınız'}</span>` : ''}</button></li>`).join('');
    const x = b[sec], s = b[sec + 1];
    kart.innerHTML = `<p class="etiket">${x.ad}</p><p class="sure">${x.sure}</p><p class="sure-alt">${x.sureAlt}</p><p>${x.not}</p>` +
      (s ? `<p class="sonraki">${EN ? 'Next step' : 'Sıradaki adım'}: <b>${s.ad}</b></p>` : `<p class="sonraki">${EN ? 'This is the last step of the application route.' : 'Bu, başvuru yolunun son basamağıdır.'}</p>`);
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(kart.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45, stagger: .05, ease: 'power2.out' });
  };
  liste.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sec = +b.dataset.i; ciz(); } });
  $$('.yol-sekme button', yol).forEach(b => b.addEventListener('click', () => {
    iz = b.dataset.iz; sec = 0; $$('.yol-sekme button', yol).forEach(x => x.setAttribute('aria-selected', x === b)); ciz();
  }));
  ciz();
}

// Yazı süzgeci
const filtre = $('.filtre');
if (filtre) filtre.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', filtre).forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.yazi-kart').forEach(k => { k.hidden = !(b.dataset.alan === 'hepsi' || k.dataset.alan === b.dataset.alan); });
});

// İletişim / randevu formu: veri sitede saklanmaz; WhatsApp ya da e-posta ile iletilir
const form = $('#randevu');
if (form) {
  const tel = form.dataset.wa, posta = form.dataset.posta;
  const mesaj = () => {
    const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
    return [EN ? 'Appointment / contact request' : 'Randevu / iletişim talebi',
      `${EN ? 'Name' : 'Ad soyad'}: ${g('ad')}`, `${EN ? 'Phone' : 'Telefon'}: ${g('telefon')}`, g('eposta') && `E-posta: ${g('eposta')}`,
      `${EN ? 'Subject' : 'Konu'}: ${g('konu')}`, g('gun') && `${EN ? 'Preferred day/time' : 'Tercih edilen gün/saat'}: ${g('gun')}`,
      g('not') && `${EN ? 'Note' : 'Not'}: ${g('not')}`].filter(Boolean).join('\n');
  };
  const denetle = () => {
    const h = $('.hata', form); h.textContent = '';
    if (!form.ad.value.trim() || !form.telefon.value.trim()) { h.textContent = EN ? 'Please enter your name and phone number.' : 'Lütfen ad soyad ve telefon alanlarını doldurun.'; return false; }
    if (!form.kvkk.checked) { h.textContent = EN ? 'Please confirm that you have read the privacy notice.' : 'Lütfen aydınlatma metnini okuduğunuzu onaylayın.'; form.kvkk.focus(); return false; }
    return true;
  };
  form.addEventListener('submit', e => { e.preventDefault(); if (denetle()) window.open(`https://wa.me/${tel}?text=${encodeURIComponent(mesaj())}`, '_blank', 'noopener'); });
  $('#eposta-gonder', form)?.addEventListener('click', () => { if (denetle()) location.href = `mailto:${posta}?subject=${encodeURIComponent(EN ? 'Appointment request' : 'Randevu talebi')}&body=${encodeURIComponent(mesaj())}`; });
}

// Harita: yalnız tıklayınca Google'dan yüklenir (çerez ve veri aktarımı ziyaretçinin onayıyla)
$$('.harita button').forEach(b => b.addEventListener('click', () => {
  const k = b.closest('.harita');
  k.innerHTML = `<iframe title="${EN ? 'Office location map' : 'Büro konumu haritası'}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(k.dataset.adres)}&output=embed"></iframe>`;
}));

// Hareket: ölçülü belirme + mühür
if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero .etiket, .hero h1, .hero .giris, .hero-alt', { opacity: 0, y: 24, duration: 1, stagger: .12, ease: 'power3.out' });
  gsap.from('.muhur', { opacity: 0, scale: .94, rotate: -8, duration: 1.6, ease: 'power3.out', delay: .2 });
  gsap.to('.muhur svg.yazi', { rotate: 360, duration: 120, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
}
// Belirme: IntersectionObserver + CSS geçişi (GSAP gelmese de çalışır)
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gorundu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
$$('.belir').forEach(el => io ? io.observe(el) : el.classList.add('gorundu'));
