// Site davranışı: menü, başvuru yolu, yazı süzgeci, iletişim formu (WhatsApp / e-posta), harita (tıklayınca), hareket.
document.documentElement.classList.add('js');
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const EN = document.documentElement.lang === 'en';

// Basılı kalan düğme önlemi (Mahir 5276): WhatsApp/telefon uygulamasından ya da geri tuşuyla dönünce odak ve basılı görünüm sıfırlanır
const sifirla = () => { const a = document.activeElement; if (a && a !== document.body && a.matches('a,button')) a.blur(); };
addEventListener('pageshow', sifirla);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sifirla(); });

// Başvuru yolu: basamak seç → nerede olduğun, süre ve sıradaki adım
const yol = $('#yol');
if (yol) {
  const veri = JSON.parse($('#yol-veri').textContent);
  let iz = Object.keys(veri)[0], sec = 0;
  const liste = $('.basamaklar', yol), kart = $('.yol-kart', yol);
  const ciz = () => {
    const b = veri[iz];
    liste.innerHTML = b.map((x, i) => `<li class="basamak ${i < sec ? 'gecti' : ''} ${i === sec ? 'secili' : ''}"><button type="button" data-i="${i}" aria-pressed="${i === sec}"><span class="nokta">${i < sec ? '✓' : i + 1}</span>${x.ad}${i === sec ? `<span class="durum">${EN ? 'Your file is here' : 'Dosyanız burada'}</span>` : ''}</button></li>`).join('');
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
  $$('.yazi-satir').forEach(k => { k.hidden = !(b.dataset.alan === 'hepsi' || k.dataset.alan === b.dataset.alan); });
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
    // Hata mesajı her zaman görünür yere kaydırılır (yapışkan başlığın altında kalmaz)
    const goster = (m, alan) => { h.textContent = m; h.scrollIntoView({ block: 'center', behavior: 'smooth' }); alan?.focus({ preventScroll: true }); return false; };
    if (!form.ad.value.trim() || !form.telefon.value.trim()) return goster(EN ? 'Please enter your name and phone number.' : 'Lütfen ad soyad ve telefon alanlarını doldurun.', !form.ad.value.trim() ? form.ad : form.telefon);
    if (form.telefon.value.replace(/\D/g, '').length < 10) return goster(EN ? 'Please enter a phone number with at least 10 digits.' : 'Lütfen en az 10 haneli bir telefon numarası yazın.', form.telefon);
    if (!form.kvkk.checked) return goster(EN ? 'Please confirm that you have read the privacy notice.' : 'Lütfen aydınlatma metnini okuduğunuzu onaylayın.', form.kvkk);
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

// Hareket: ölçülü belirme
if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero .etiket, .hero h1, .hero .giris', { opacity: 0, y: 24, duration: 1, stagger: .12, ease: 'power3.out' });
}

// İMZA — dosyanın yolu: bölümler durak; sol kenardaki çizgi kaydırdıkça dolar, bulunduğunuz durak yazılır.
// Yalnız gösterge (tıklanmaz; sayfa içi kaydırma bağlantısı yok). Üst barın alt çizgisi de aynı ilerlemeyi gösterir.
const duraklar = $$('[data-durak]');
const ilerleme = $('.ilerleme');
if (duraklar.length > 1) {
  const ray = document.createElement('div'); ray.className = 'ray'; ray.setAttribute('aria-hidden', 'true');
  ray.innerHTML = `<ol><span class="dolu"></span>${duraklar.map((d, i) => `<li><i></i><span>${['I', 'II', 'III', 'IV', 'V'][i]}<em> · ${d.dataset.durak}</em></span></li>`).join('')}</ol>`;
  document.body.appendChild(ray);
  const li = $$('li', ray), dolu = $('.dolu', ray);
  let bekliyor = false;
  const guncelle = () => {
    bekliyor = false;
    const H = document.documentElement.scrollHeight - innerHeight, o = H > 0 ? Math.min(1, scrollY / H) : 0;
    let n = 0; duraklar.forEach((d, i) => { if (d.getBoundingClientRect().top < innerHeight * .6) n = i; });
    if (o > .985) n = duraklar.length - 1;
    li.forEach((x, i) => { x.classList.toggle('gecti', i < n); x.classList.toggle('burada', i === n); });
    dolu.style.transform = `scaleY(${li.length > 1 ? n / (li.length - 1) : 0})`;
    if (ilerleme) ilerleme.style.transform = `scaleX(${o})`;
  };
  addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }, { passive: true });
  addEventListener('resize', guncelle); guncelle();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) dolu.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)';
}
// Belirme: IntersectionObserver + CSS geçişi (GSAP gelmese de çalışır)
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gorundu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
$$('.belir').forEach(el => io ? io.observe(el) : el.classList.add('gorundu'));
