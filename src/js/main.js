/* Центр здоров'я родини — site interactions (no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------------------------------------------------------- header */
  const header = $('#header');
  const mobileBar = $('[data-mobile-bar]');
  const setMegaTop = () => { if (header) document.documentElement.style.setProperty('--mega-top', header.getBoundingClientRect().bottom + 'px'); };
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    mobileBar?.classList.toggle('is-visible', y > 420);
    setMegaTop();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', setMegaTop);
  onScroll();

  /* ---------------------------------------------------------------- dropdowns / mega menu */
  const dropdowns = $$('[data-dropdown]');
  const closeAll = (except) => dropdowns.forEach((d) => { if (d !== except) { d.classList.remove('is-open'); $('button', d).setAttribute('aria-expanded', 'false'); } });
  dropdowns.forEach((item) => {
    const btn = $('button', item);
    let t;
    const open = () => { clearTimeout(t); setMegaTop(); closeAll(item); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => (item.classList.contains('is-open') ? close() : open()));
    if (finePointer) {
      item.addEventListener('mouseenter', () => { t = setTimeout(open, 90); });
      item.addEventListener('mouseleave', () => { clearTimeout(t); t = setTimeout(close, 180); });
    }
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) close(); });
    item.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); btn.focus(); } });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-dropdown]')) closeAll(); });

  /* ---------------------------------------------------------------- mobile drawer */
  const burger = $('.burger');
  const drawer = $('#drawer');
  const setDrawer = (open) => {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Меню');
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  };
  burger?.addEventListener('click', () => setDrawer(burger.getAttribute('aria-expanded') !== 'true'));
  drawer?.addEventListener('click', (e) => { if (e.target.closest('a')) setDrawer(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer?.classList.contains('is-open')) { setDrawer(false); burger.focus(); } });
  matchMedia('(min-width: 1025px)').addEventListener('change', (m) => { if (m.matches) setDrawer(false); });

  /* ---------------------------------------------------------------- opening hours (Europe/Kyiv) */
  const HOURS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 15], 0: null };
  const DAYS = ['неділю', 'понеділок', 'вівторок', 'середу', 'четвер', 'п’ятницю', 'суботу'];
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const mins = +get('hour') * 60 + +get('minute');
    const today = HOURS[day];
    let text, open = false;
    if (today && mins >= today[0] * 60 && mins < today[1] * 60) { open = true; text = `Відчинено зараз · до ${today[1]}:00`; }
    else if (today && mins < today[0] * 60) text = `Зачинено · відкриємо о 0${today[0]}:00`;
    else { let n = (day + 1) % 7; while (!HOURS[n]) n = (n + 1) % 7; text = `Зачинено · відкриємо ${n === (day + 1) % 7 ? 'завтра' : 'у ' + DAYS[n]} о 0${HOURS[n][0]}:00`; }
    $$('[data-open-status]').forEach((el) => { el.textContent = text; el.classList.toggle('is-open', open); });
    $$('[data-hours] [data-day]').forEach((row) => row.classList.toggle('is-today', +row.dataset.day === day));
  } catch (_) { /* keep static text */ }

  /* ---------------------------------------------------------------- reveal on scroll */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------------------------------------------------------------- modal (booking) */
  const modal = $('#booking');
  let lastFocus = null;
  const focusables = (root) => $$('a[href], button:not([disabled]), input:not([type=hidden]):not([tabindex="-1"]), select, textarea', root).filter((el) => el.offsetParent !== null);
  const openModal = (trigger) => {
    if (!modal) return;
    lastFocus = trigger || document.activeElement;
    const form = $('form', modal);
    resetStatus(form);
    const svc = trigger?.dataset.service || '';
    const doc = trigger?.dataset.doctor || '';
    const select = $('select[name=service]', form);
    if (select && svc) select.value = svc;
    const docField = $('[data-doctor-field]', form);
    $('input[name=doctor]', form).value = doc;
    docField.hidden = !doc;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.classList.add('is-locked');
    setTimeout(() => $('input[name=name]', form)?.focus(), 60);
  };
  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { modal.hidden = true; }, reduceMotion ? 0 : 250);
    lastFocus?.focus?.();
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-book]');
    if (t) { e.preventDefault(); setDrawer(false); closeAll(); openModal(t); }
  });
  modal?.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  modal?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {
      const f = focusables(modal); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------------------------------------------------------- forms */
  const PHONE_FALLBACK = '<a href="tel:+380800331903">0 800 331 903</a>';
  function resetStatus(form) {
    if (!form) return;
    const st = $('.form-status', form);
    st.className = 'form-status'; st.innerHTML = '';
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
    $$('.field__error', form).forEach((e) => { e.textContent = ''; });
  }
  const setError = (input, msg) => {
    const field = input.closest('.field');
    if (field) { field.classList.add('is-invalid'); const er = $('.field__error', field); if (er) er.textContent = msg; }
    input.setAttribute('aria-invalid', 'true');
  };
  const clearError = (input) => {
    const field = input.closest('.field');
    if (field) { field.classList.remove('is-invalid'); const er = $('.field__error', field); if (er) er.textContent = ''; }
    input.removeAttribute('aria-invalid');
  };
  const validate = (form) => {
    let firstBad = null;
    $$('input, textarea, select', form).forEach((el) => {
      if (el.type === 'hidden' || el.name === 'website' || el.type === 'radio') return;
      clearError(el);
      const v = el.value.trim();
      let msg = '';
      if (el.type === 'checkbox') {
        if (el.required && !el.checked) { msg = 'Потрібна ваша згода'; const ce = $('[data-consent-error]', form); if (ce) ce.textContent = msg; }
        else { const ce = $('[data-consent-error]', form); if (ce) ce.textContent = ''; }
        if (msg && !firstBad) firstBad = el;
        return;
      }
      if (el.required && !v) msg = 'Заповніть це поле';
      else if (el.type === 'tel' && v && v.replace(/\D/g, '').length < 10) msg = 'Вкажіть номер повністю, напр. +38 067 123 45 67';
      else if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Перевірте e-mail';
      else if (el.name === 'name' && v && v.length < 2) msg = 'Вкажіть ім’я';
      if (msg) { setError(el, msg); if (!firstBad) firstBad = el; }
    });
    firstBad?.focus();
    return !firstBad;
  };
  $$('form[data-form]').forEach((form) => {
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid')) clearError(e.target); });
    // gentle phone formatting: keep digits, ensure +38 prefix when starting with 0
    $$('input[type=tel]', form).forEach((inp) => inp.addEventListener('blur', () => {
      let d = inp.value.replace(/\D/g, '');
      if (d.length === 10 && d.startsWith('0')) d = '38' + d;
      if (d.length === 12 && d.startsWith('380')) inp.value = `+${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
    }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      resetStatus(form);
      if (!validate(form)) return;
      const btn = $('button[type=submit]', form);
      const st = $('.form-status', form);
      const page = $('input[name=page]', form); if (page) page.value = location.href;
      if (document.documentElement.hasAttribute('data-demo')) {
        // GitHub Pages demo: static hosting can't send e-mail, so say so honestly instead of faking success
        st.className = 'form-status is-success';
        st.innerHTML = `Форма заповнена правильно. Це демо-версія сайту, тому заявку звідси не надіслано. Для запису зателефонуйте: ${PHONE_FALLBACK}.`;
        return;
      }
      btn.setAttribute('aria-busy', 'true');
      try {
        const res = await fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || res.status);
        const kind = form.dataset.form;
        st.className = 'form-status is-success';
        st.textContent = kind === 'review' ? 'Дякуємо! Відгук надіслано — він з’явиться на сайті після перевірки.'
          : kind === 'contact' ? 'Дякуємо! Повідомлення надіслано, ми відповімо найближчим часом.'
          : 'Дякуємо! Заявку прийнято — адміністратор зателефонує вам найближчим часом.';
        form.reset();
        $$('[data-doctor-field]', form).forEach((f) => { f.hidden = true; });
      } catch (err) {
        st.className = 'form-status is-error';
        st.innerHTML = `Не вдалося надіслати форму. Будь ласка, зателефонуйте нам: ${PHONE_FALLBACK} або спробуйте пізніше.`;
      } finally { btn.removeAttribute('aria-busy'); }
    });
  });

  /* ---------------------------------------------------------------- pagination ("show more") */
  const paginate = (list) => {
    const step = +list.dataset.paginate;
    const items = [...list.children];
    let shown = +list.dataset.shown || step;
    const btn = list.parentElement.querySelector('[data-load-more]');
    const apply = () => {
      if (list.dataset.filtering) return;
      items.forEach((el, i) => { el.hidden = i >= shown; });
      if (btn) btn.parentElement.hidden = shown >= items.length;
    };
    btn?.addEventListener('click', () => {
      const firstNew = items[shown];
      shown += step; list.dataset.shown = shown; apply();
      firstNew?.querySelector('a, button')?.focus({ preventScroll: true });
    });
    list._apply = apply;
    apply();
  };
  $$('[data-paginate]').forEach(paginate);

  /* ---------------------------------------------------------------- search filters */
  $$('[data-filter-input]').forEach((input) => {
    const scope = $(`[data-filter-scope="${input.dataset.filterInput}"]`);
    if (!scope) return;
    const items = $$('[data-search]', scope);
    const groups = $$('[data-group]', scope);
    const empty = $('[data-empty]', scope);
    const pag = $('[data-paginate]', scope);
    const run = () => {
      const q = input.value.trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      let any = 0;
      if (pag) { if (q) pag.dataset.filtering = '1'; else delete pag.dataset.filtering; }
      items.forEach((el) => {
        const hit = !terms.length || terms.every((t) => el.dataset.search.includes(t));
        el.hidden = !hit; if (hit) any++;
        // highlight price matches
        const name = el.querySelector('.price-row__name');
        if (name) { const txt = name.textContent; name.innerHTML = terms.length && hit ? txt.replace(new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'), '<mark>$1</mark>') : txt.replace(/</g, '&lt;'); }
      });
      groups.forEach((g) => { g.hidden = !$$('[data-search]', g).some((el) => !el.hidden); });
      if (empty) empty.hidden = any > 0;
      if (pag && !q) pag._apply?.();
      if (pag) { const lm = pag.parentElement.querySelector('[data-load-more]'); if (lm && q) lm.parentElement.hidden = true; }
    };
    input.addEventListener('input', run);
  });

  /* ---------------------------------------------------------------- doctors filter */
  const docFilter = $('[data-doctor-filter]');
  if (docFilter) {
    const cards = $$('[data-doctor-grid] .doc-card');
    docFilter.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', docFilter).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const tag = b.dataset.tag;
      cards.forEach((c) => { c.hidden = !!tag && !c.dataset.tags.split(' ').includes(tag); });
    });
  }

  /* ---------------------------------------------------------------- horizontal rail */
  $$('[data-rail-nav]').forEach((nav) => {
    const rail = document.getElementById(nav.dataset.railNav);
    if (!rail) return;
    const [prev, next] = $$('button', nav);
    const update = () => { prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8; };
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const card = rail.firstElementChild; const step = card ? card.getBoundingClientRect().width + 16 : 300;
      rail.scrollBy({ left: +b.dataset.dir * step * (innerWidth > 1100 ? 2 : 1), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    rail.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });

  /* ---------------------------------------------------------------- reviews: expand */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-expand]'); if (!b) return;
    const body = b.previousElementSibling;
    const clamped = body.classList.toggle('is-clamped');
    b.textContent = clamped ? 'Читати повністю' : 'Згорнути';
  });

  /* ---------------------------------------------------------------- scrollspy (TOC + price nav) */
  const spy = (links) => {
    const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
    if (!targets.length || !('IntersectionObserver' in window)) return;
    const visible = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      let current = null;
      for (const t of targets) { const v = visible.get(t.id); if (v !== null && v !== undefined) { current = t.id; break; } }
      if (!current) { // fall back to the last heading above the viewport
        for (const t of targets) if (t.getBoundingClientRect().top < innerHeight * 0.3) current = t.id;
      }
      links.forEach((a) => a.classList.toggle('is-active', a.hash.slice(1) === current));
    }, { rootMargin: '-90px 0px -55% 0px' });
    targets.forEach((t) => io.observe(t));
  };
  const tocLinks = $$('.toc a'); if (tocLinks.length) spy(tocLinks);
  const priceLinks = $$('[data-spy-nav] a'); if (priceLinks.length) spy(priceLinks);

  /* ---------------------------------------------------------------- map (load on demand) */
  $$('[data-map-load]').forEach((b) => b.addEventListener('click', () => {
    const box = b.closest('[data-map]');
    const f = document.createElement('iframe');
    f.src = box.dataset.map; f.title = 'Карта: як дістатися до клініки'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    box.innerHTML = ''; box.appendChild(f);
  }));

  /* ---------------------------------------------------------------- gallery lightbox */
  $$('[data-gallery]').forEach((gal) => {
    const links = $$('a', gal);
    let idx = 0, box = null, startX = 0;
    const show = () => {
      const a = links[idx];
      $('img', box).src = a.getAttribute('href');
      $('img', box).alt = $('img', a).alt;
      $('.lb-count', box).textContent = `${idx + 1} / ${links.length}`;
    };
    const close = () => { box?.remove(); box = null; document.body.classList.remove('is-locked'); links[idx].focus(); };
    const go = (d) => { idx = (idx + d + links.length) % links.length; show(); };
    links.forEach((a, i) => a.addEventListener('click', (e) => {
      e.preventDefault(); idx = i;
      box = document.createElement('div');
      box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Перегляд фото');
      box.innerHTML = `<img alt=""><button class="lb-close" type="button" aria-label="Закрити">${$('.modal__close svg')?.outerHTML || '×'}</button>
        <button class="lb-prev" type="button" aria-label="Попереднє фото">‹</button><button class="lb-next" type="button" aria-label="Наступне фото">›</button><span class="lb-count"></span>`;
      document.body.appendChild(box); document.body.classList.add('is-locked');
      show();
      $('.lb-close', box).focus();
      box.addEventListener('click', (ev) => {
        if (ev.target.closest('.lb-close') || ev.target === box) close();
        else if (ev.target.closest('.lb-prev')) go(-1);
        else if (ev.target.closest('.lb-next')) go(1);
      });
      box.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') close();
        if (ev.key === 'ArrowLeft') go(-1);
        if (ev.key === 'ArrowRight') go(1);
        if (ev.key === 'Tab') { const f = $$('button', box); const k = f.indexOf(document.activeElement); ev.preventDefault(); f[(k + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      });
      box.addEventListener('touchstart', (ev) => { startX = ev.touches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', (ev) => { const dx = ev.changedTouches[0].clientX - startX; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
    }));
  });
})();
