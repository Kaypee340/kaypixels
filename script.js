// EDIT THESE with your real details
const CONFIG = {
  whatsapp: 'https://wa.me/2349133044787',                      // international format, digits only, e.g. 234XXXXXXXXXX
  email: 'kparohwoubiako@gmail.com',
  tiktok: 'https://www.tiktok.com/@kaypee10_official?_r=1&_t=ZS-9CT3XCnwqud'  // add your handle
};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const waURL = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

$$('[data-link]').forEach(a => {
  a.href = { tiktok: CONFIG.tiktok, whatsapp: waURL('Hello KayPixels, I would like to book a photoshoot.'), email: `mailto:${CONFIG.email}` }[a.dataset.link];
});
$('#year').textContent = new Date().getFullYear();

// Mobile menu
const burger = $('.burger'), menu = $('#menu');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Portfolio filters
$$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
  $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  $$('.shot').forEach(s => s.hidden = btn.dataset.filter !== 'all' && s.dataset.cat !== btn.dataset.filter);
}));

// Lightbox (Escape closes it; arrow keys and swipe move between photos)
if ($('.shot')) {
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<div class="top"><button class="btn" data-x>Close</button></div><img alt=""><div><button class="btn" data-step="-1">Previous</button><button class="btn" data-step="1">Next</button></div>';
  document.body.append(box);
  let list = [], i = 0, startX = 0;
  const show = n => { i = (n + list.length) % list.length; const src = $('img', list[i]); $('img', box).src = src.src; $('img', box).alt = src.alt; };
  document.addEventListener('click', e => { const s = e.target.closest('.shot'); if (!s) return; list = $$('.shot:not([hidden])'); show(list.indexOf(s)); box.showModal(); });
  $('[data-x]', box).addEventListener('click', () => box.close());
  $$('[data-step]', box).forEach(b => b.addEventListener('click', () => show(i + +b.dataset.step)));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  box.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
  box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - startX; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); });
}

// Enquiry form
const form = $('#form');
if (form) {
  const status = $('#status'), type = new URLSearchParams(location.search).get('type');
  if (type) form.elements.type.value = type;
  const d = new Date();
  form.elements.date.min = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (form.action.includes('YOUR_FORM_ID')) {   // Formspree not set up yet: open an email draft
      const body = [...data].map(([k, v]) => `${k}: ${v}`).join('\n');
      location.href = `mailto:${CONFIG.email}?subject=Photoshoot enquiry&body=${encodeURIComponent(body)}`;
      status.textContent = 'An email draft should open. Press send there to complete your enquiry.';
      return;
    }
    const button = $('button', form);
    button.disabled = true; status.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error();
      form.reset(); status.textContent = 'Enquiry sent. Thank you!';
    } catch {
      status.textContent = 'Your enquiry was not sent. Please try again or use WhatsApp.';
    }
    button.disabled = false;
  });
}

// Photos uploaded through admin.html appear first in the portfolio
if ($('.filters') && typeof db !== 'undefined' && db) {
  Object.entries(FOLDERS).forEach(async ([folder, label]) => {
    try {
      for (const p of (await listPhotos(folder)).reverse()) {
        const b = document.createElement('button'), img = new Image(), tag = document.createElement('span');
        b.className = 'shot'; b.dataset.cat = folder; b.setAttribute('aria-label', `Enlarge ${label} photo`);
        img.loading = 'lazy'; img.alt = `${label} photograph`; img.src = p.url; tag.textContent = label;
        const active = $('[data-filter][aria-pressed=true]').dataset.filter;
        b.hidden = active !== 'all' && active !== folder;
        b.append(img, tag); $('.grid').prepend(b);
      }
    } catch (err) { console.error(err); }
  });
}
