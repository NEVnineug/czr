import { icon, arcs } from './icons.mjs';
import { site, directionMeta, tagLabels } from './site.mjs';

/* ------------------------------------------------------------------ utils */
export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = esc;
export const stripEmoji = (s = '') => s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B50}\u{2B06}\u{2194}-\u{21FF}\u{261D}\u{2705}\u{2611}]/gu, '').replace(/\s{2,}/g, ' ').trim();
const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? few : many; };
export { plural };

let DATA = null;
export const setData = (d) => { DATA = d; };

/** Responsive image from the optimised set (falls back to the original URL). */
export function img(url, { alt = '', sizes = '100vw', cls = '', eager = false, w, h } = {}) {
  const m = DATA.images[url];
  if (!m) return `<img src="${attr(url)}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async">`;
  const srcset = m.srcset.map(([p, w]) => `${p} ${w}w`).join(', ');
  return `<img src="${m.src}" srcset="${srcset}" sizes="${sizes}" width="${w || m.w}" height="${h || m.h}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

const initials = (name) => name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
export const stars = (n, label = true) => `<span class="stars"${label ? ` role="img" aria-label="Оцінка ${n} з 5"` : ' aria-hidden="true"'}>${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? '' : 'off'}">${icon.star}</span>`).join('')}</span>`;

/* ------------------------------------------------------------------ layout */
function topbar() {
  return `<div class="topbar" role="region" aria-label="Контакти та графік роботи">
  <div class="container">
    <div class="topbar__group">
      <span class="topbar__item">${icon.pin}<a href="/contact/">${site.city}, ${site.address}</a></span>
      <span class="topbar__item topbar__hide-md">${icon.clock}<span class="open-status" data-open-status>Пн–Пт 09:00–19:00, Сб 09:00–15:00</span></span>
    </div>
    <div class="topbar__group">
      <a class="topbar__item topbar__hide-md" href="tel:${site.phones[1].tel}">${site.phones[1].label}</a>
      <a class="topbar__item" href="tel:${site.phones[2].tel}">${site.phones[2].label}</a>
      <a class="topbar__item topbar__hide-md" href="mailto:${site.emails[1]}">${site.emails[1]}</a>
      <a class="topbar__item" href="${site.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon.instagram}</a>
      <a class="topbar__item" href="${site.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon.facebook}</a>
    </div>
  </div>
</div>`;
}

function megaMenu() {
  const D = DATA.directionsById;
  const col = (id, wide = false) => {
    const d = D[id];
    return `<div class="mega__col${wide ? ' mega__col--wide' : ''}">
      <h3><a href="${d.hub}">${esc(d.title)}</a></h3>
      <ul>${d.services.filter((s) => !s.hiddenInNav).map((s) => `<li><a href="${s.path}">${esc(s.label)}</a></li>`).join('')}</ul>
    </div>`;
  };
  return `<div class="dropdown mega" id="mega-services" role="region" aria-label="Послуги">
    <div class="mega__inner">
      <div class="mega__aside">
        <span class="eyebrow">Послуги</span>
        <p class="h3" style="color:var(--ink)">${DATA.services.length} послуг у ${DATA.directions.length} напрямах</p>
        <p>Генетика, експертне УЗД, гінекологія та ведення вагітності — в одній клініці.</p>
        <a class="link-arrow" href="/services/">Усі послуги ${icon.arrow}</a>
        <a class="link-arrow" href="/price/">Ціни на послуги ${icon.arrow}</a>
        <button class="btn btn--sm" type="button" data-book style="margin-top:auto">Записатися на прийом</button>
      </div>
      <div class="mega__cols">
        ${col('pregnancy')}${col('genetics')}${col('gynecology', true)}
        ${col('ultrasound', true)}${col('rheumatology')}
        <div class="mega__col" style="display:grid;gap:1.5rem;align-content:start">${['endocrinology', 'urology'].map((id) => `<div><h3><a href="${D[id].hub}">${esc(D[id].title)}</a></h3><ul>${D[id].services.map((s) => `<li><a href="${s.path}">${esc(s.label)}</a></li>`).join('')}</ul></div>`).join('')}</div>
      </div>
    </div>
  </div>`;
}

const ABOUT_LINKS = [
  ['/pro-kliniku/', 'Про клініку', 'Історія, команда та підхід'],
  ['/vidhuky/', 'Відгуки', 'Що кажуть пацієнти'],
  ['/fotohalereia/', 'Фотогалерея', 'Як виглядає клініка'],
  ['/blog/', 'Блог', 'Статті наших лікарів'],
];

function header(active) {
  const is = (k) => (active === k ? ' is-active' : '');
  return `<a class="skip-link" href="#main">Перейти до змісту</a>
${topbar()}
<header class="header" id="header">
  <div class="container header__inner">
    <a class="logo" href="/" aria-label="${esc(site.name)} — на головну"><img src="/img/logo.svg" alt="${esc(site.name)}" width="246" height="54"></a>
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">
        <li class="nav__item" data-dropdown>
          <button class="nav__link${is('services')}" type="button" aria-expanded="false" aria-controls="mega-services">Послуги ${icon.chevron}</button>
          ${megaMenu()}
        </li>
        <li class="nav__item"><a class="nav__link${is('doctors')}" href="/doctors/">Лікарі</a></li>
        <li class="nav__item"><a class="nav__link${is('price')}" href="/price/">Ціни</a></li>
        <li class="nav__item" data-dropdown>
          <button class="nav__link${is('about')}" type="button" aria-expanded="false" aria-controls="dd-about">Про клініку ${icon.chevron}</button>
          <div class="dropdown" id="dd-about">${ABOUT_LINKS.map(([h, t, s]) => `<a href="${h}">${t}<small>${s}</small></a>`).join('')}</div>
        </li>
        <li class="nav__item"><a class="nav__link${is('contact')}" href="/contact/">Контакти</a></li>
      </ul>
    </nav>
    <div class="header__actions">
      <a class="header__phone" href="tel:${site.phones[0].tel}">${site.phones[0].label}<small>${site.phones[0].note}</small></a>
      <button class="btn" type="button" data-book>Записатися</button>
      <a class="icon-btn only-mobile" href="tel:${site.phones[0].tel}" aria-label="Зателефонувати ${site.phones[0].label}">${icon.phone}</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Меню"><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" aria-label="Мобільне меню">
  <div class="drawer__inner">
    <ul class="drawer__nav">
      <li><details><summary>Послуги ${icon.chevron}</summary>
        <ul class="drawer__sub">
          <li><a class="drawer__dir" href="/services/">Усі послуги</a></li>
          ${DATA.directions.map((d) => `<li><a class="drawer__dir" href="${d.hub}">${esc(d.title)}</a></li>`).join('')}
        </ul></details></li>
      <li><a href="/doctors/">Лікарі ${icon.arrow}</a></li>
      <li><a href="/price/">Ціни ${icon.arrow}</a></li>
      <li><details><summary>Про клініку ${icon.chevron}</summary>
        <ul class="drawer__sub">${ABOUT_LINKS.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></details></li>
      <li><a href="/contact/">Контакти ${icon.arrow}</a></li>
    </ul>
    <button class="btn btn--lg btn--block" type="button" data-book>Записатися на прийом</button>
    <div class="drawer__contacts">
      ${site.phones.map((p) => `<a href="tel:${p.tel}">${p.label}</a>`).join('')}
      <span class="muted" style="font-size:.875rem">${site.city}, ${site.address}<br>Пн–Пт 09:00–19:00, Сб 09:00–15:00</span>
      <div class="messengers"><a href="${site.social.viber}">${icon.viber} Viber</a><a href="${site.social.telegram}" target="_blank" rel="noopener">${icon.telegram} Telegram</a></div>
    </div>
  </div>
</div>`;
}

function footer() {
  return `<footer class="footer">
  ${arcs('arcs')}
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <a href="/" aria-label="На головну"><img src="/img/logo-white.svg" alt="${esc(site.name)}" width="228" height="50" loading="lazy"></a>
        <p>Сучасна клініка європейського рівня у Львові: генетика, експертна ультразвукова діагностика, гінекологія та ведення вагітності. Працюємо з ${site.founded} року.</p>
        <div class="socials">
          <a href="${site.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon.facebook}</a>
          <a href="${site.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon.instagram}</a>
          <a href="${site.social.viber}" aria-label="Viber">${icon.viber}</a>
          <a href="${site.social.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${icon.telegram}</a>
        </div>
      </div>
      <nav aria-label="Напрями">
        <h2>Напрями</h2>
        <ul>${DATA.directions.map((d) => `<li><a href="${d.hub}">${esc(d.title)}</a></li>`).join('')}</ul>
      </nav>
      <nav aria-label="Клініка">
        <h2>Пацієнтам</h2>
        <ul>
          <li><a href="/services/">Усі послуги</a></li><li><a href="/doctors/">Лікарі</a></li><li><a href="/price/">Ціни</a></li>
          ${ABOUT_LINKS.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="/contact/">Контакти</a></li>
        </ul>
      </nav>
      <div class="footer__contacts">
        <h2>Контакти</h2>
        <div><b>${site.address}</b>${site.city}</div>
        <div>${site.phones.map((p) => `<b><a href="tel:${p.tel}">${p.label}</a></b>`).join('')}</div>
        <div>${site.emails.map((e) => `<a href="mailto:${e}">${e}</a>`).join('<br>')}</div>
        <div>Пн–Пт: 09:00–19:00<br>Сб: 09:00–15:00 · Нд: вихідний</div>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© ${site.founded}–${new Date().getFullYear()} ${esc(site.name)}</span>
      <span>Медичні статті мають ознайомчий характер і не замінюють консультацію лікаря.</span>
    </div>
  </div>
</footer>`;
}

function bookingModal() {
  return `<div class="modal" id="booking" role="dialog" aria-modal="true" aria-labelledby="booking-title" hidden>
  <div class="modal__dialog">
    <button class="modal__close" type="button" data-close aria-label="Закрити">${icon.close}</button>
    <div class="modal__head">
      <span class="eyebrow">Онлайн-запис</span>
      <h2 id="booking-title">Записатися на прийом</h2>
      <p>Залиште контакти — адміністратор зателефонує, щоб підібрати лікаря та зручний час.</p>
    </div>
    <div class="modal__body">${bookingForm('modal')}</div>
    <div class="modal__alt">Або зателефонуйте: <a href="tel:${site.phones[0].tel}">${site.phones[0].label}</a><a href="tel:${site.phones[2].tel}">${site.phones[2].label}</a></div>
  </div>
</div>`;
}

export function bookingForm(id = 'page', { compact = false } = {}) {
  return `<form class="form" data-form="booking" action="${site.formEndpoint}" method="post" novalidate>
  <input type="hidden" name="type" value="booking">
  <input type="hidden" name="page" value="">
  <div class="sr-only" aria-hidden="true"><label>Не заповнюйте це поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="form-row">
    <div class="field"><label for="${id}-name">Ваше ім’я <span class="req" aria-hidden="true">*</span></label>
      <input id="${id}-name" name="name" type="text" autocomplete="name" required maxlength="80"><span class="field__error" role="alert"></span></div>
    <div class="field"><label for="${id}-phone">Телефон <span class="req" aria-hidden="true">*</span></label>
      <input id="${id}-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+38 0__ ___ __ __" required><span class="field__error" role="alert"></span></div>
  </div>
  <div class="field"><label for="${id}-service">Консультація / послуга</label>
    <select id="${id}-service" name="service"><option value="">Оберіть (необов’язково)</option>${site.bookingOptions.map((o) => `<option>${o}</option>`).join('')}</select></div>
  <div class="field" data-doctor-field hidden><label for="${id}-doctor">Лікар</label>
    <input id="${id}-doctor" name="doctor" type="text" readonly></div>
  ${compact ? '' : `<div class="field"><label for="${id}-email">E-mail</label><input id="${id}-email" name="email" type="email" autocomplete="email"><span class="field__error" role="alert"></span></div>`}
  <div class="field"><label for="${id}-msg">Коментар</label>
    <textarea id="${id}-msg" name="message" rows="3" maxlength="1500" placeholder="Наприклад: термін вагітності або зручний час для дзвінка"></textarea></div>
  <label class="check"><input type="checkbox" name="consent" required> <span>Погоджуюсь на обробку персональних даних для зворотного зв’язку</span></label>
  <span class="field__error" data-consent-error role="alert"></span>
  <button class="btn btn--lg btn--block" type="submit">Надіслати заявку ${icon.arrow.replace('<svg', '<svg class="arrow"')}</button>
  <div class="form-status" role="status" aria-live="polite"></div>
</form>`;
}

function mobileBar() {
  return `<div class="mobile-bar" data-mobile-bar>
  <a class="btn btn--ghost" href="tel:${site.phones[0].tel}">${icon.phone} Подзвонити</a>
  <button class="btn" type="button" data-book>Записатися</button>
</div>`;
}

/** Full HTML document */
export function layout({ path, title, description, body, active = '', jsonld = [], ogImage = '/img/og.jpg', noindex = false, ogType = 'website' }) {
  const canonical = site.url + path;
  const ld = jsonld.filter(Boolean).map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="uk" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#1f2b22">
<meta property="og:locale" content="uk_UA">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${attr(site.name)}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/montserrat-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/open-sans-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/main.css?v=${DATA.version}">
<script>document.documentElement.classList.replace('no-js','js')</script>
${ld}
</head>
<body>
${header(active)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
${mobileBar()}
${bookingModal()}
<script src="/assets/main.js?v=${DATA.version}" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ components */
export function crumbs(items) {
  // items: [[label, href?], ...]; first is Home
  const all = [['Головна', '/'], ...items];
  const html = `<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>${all.map(([l, h], i) => i === all.length - 1 ? `<li><span aria-current="page">${esc(l)}</span></li>` : `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ol></nav>`;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map(([l, h], i) => ({ '@type': 'ListItem', position: i + 1, name: l, ...(h ? { item: site.url + h } : {}) })) };
  return { html, ld };
}

export function pageHero({ crumbsHtml, eyebrow, title, lead, aside = '', extra = '' }) {
  return `<section class="page-hero">
  ${arcs('arcs')}
  <div class="container">
    ${crumbsHtml}
    <div class="page-hero__grid">
      <div class="page-hero__content">
        ${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}
        <h1>${esc(title)}</h1>
        ${lead ? `<p class="lead">${lead}</p>` : ''}
        ${extra}
      </div>
      ${aside ? `<div class="page-hero__aside">${aside}</div>` : ''}
    </div>
  </div>
</section>`;
}

export function faqBlock(items, { id = 'faq' } = {}) {
  return `<div class="faq" id="${id}">${items.map((f) => `<details>
    <summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary>
    <div class="faq__answer">${f.a}</div>
  </details>`).join('')}</div>`;
}
export const faqLd = (items) => items.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })) } : null;

const fmtPrice = (p) => {
  if (!p) return '';
  if (/[а-яієїґ]/i.test(p) && !/^від/.test(p)) return esc(p);
  return esc(p).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ') + (/євро/.test(p) ? '' : ' <small>грн</small>');
};
export function priceRows(rows) {
  return rows.map((r) => `<div class="price-row" data-search="${attr((r.name + ' ' + (r.sub || []).map((s) => s.name).join(' ')).toLowerCase())}">
    <span class="price-row__name">${esc(r.name)}</span>
    <span class="price-row__price">${fmtPrice(r.price)}</span>
    ${r.sub ? `<div class="price-row__sub">${r.sub.map((s) => `<div><span>${esc(s.name)}</span><b>${fmtPrice(s.price)}</b></div>`).join('')}</div>` : ''}
  </div>`).join('');
}
export const minPrice = (rows) => {
  const nums = rows.flatMap((r) => [r.price, ...(r.sub || []).map((s) => s.price)]).filter((p) => p && !/євро/.test(p)).map((p) => parseInt(String(p).replace(/[^\d/]/g, '').split('/')[0], 10)).filter((n) => n > 0);
  return nums.length ? Math.min(...nums) : null;
};

export function doctorCard(d, { sizes = '(min-width: 1100px) 290px, (min-width: 640px) 45vw, 80vw' } = {}) {
  return `<article class="doc-card" data-tags="${d.tags.join(' ')}">
    <div class="doc-card__photo">${img(d.photo, { alt: d.name, sizes })}
      <div class="doc-card__tags">${d.tags.slice(0, 2).map((t) => `<span>${tagLabels[t]}</span>`).join('')}</div></div>
    <h3><a href="${d.path}">${esc(d.name)}</a></h3>
    <p>${esc(d.headline || d.role)}</p>
  </article>`;
}

export function postCard(p, { feature = false } = {}) {
  const ex = p.lead?.[0] || stripEmoji(p.metaDesc || '');
  return `<article class="post-card${feature ? ' post-card--feature' : ''}" data-search="${attr((p.title + ' ' + ex).toLowerCase())}">
    <div class="post-card__img">${p.thumb ? img(p.thumb, { alt: '', sizes: feature ? '(min-width: 760px) 55vw, 100vw' : '(min-width: 1100px) 380px, (min-width: 640px) 45vw, 100vw' }) : ''}</div>
    <div class="stack" style="--stack:.6rem">
      <h3><a href="${p.path}">${esc(p.title)}</a></h3>
      ${ex ? `<p>${esc(ex)}</p>` : ''}
    </div>
  </article>`;
}

export function reviewCard(r, { clamp = true } = {}) {
  const long = r.text.join(' ').length > 360;
  return `<article class="review" data-rating="${r.rating}">
    <div class="review__head">
      <span class="review__avatar" aria-hidden="true">${esc(initials(r.name))}</span>
      <div class="review__who"><b>${esc(r.name)}</b><time datetime="${r.date}">${fmtDate(r.date)}</time></div>
      ${stars(r.rating)}
    </div>
    <div class="review__body${clamp && long ? ' is-clamped' : ''}">${r.text.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    ${clamp && long ? '<button class="review__more" type="button" data-expand>Читати повністю</button>' : ''}
  </article>`;
}

export function ctaBand({ title = 'Запишіться на консультацію', text = 'Адміністратор допоможе обрати лікаря та зручний час. Без направлення — достатньо попереднього запису.', service = '' } = {}) {
  return `<section class="section section--tight"><div class="container">
  <div class="cta-band reveal">
    ${arcs('arcs')}
    <div><h2>${esc(title)}</h2><p>${esc(text)}</p></div>
    <div class="btn-row">
      <button class="btn btn--lg" type="button" data-book${service ? ` data-service="${attr(service)}"` : ''}>Записатися ${icon.arrow.replace('<svg', '<svg class="arrow"')}</button>
      <a class="btn btn--lg btn--ghost" href="tel:${site.phones[0].tel}">${icon.phone} ${site.phones[0].label}</a>
    </div>
  </div>
</div></section>`;
}

export function bookCard({ service = '', doctor = '', title = 'Запис на прийом', text = 'Залиште заявку онлайн або зателефонуйте — підберемо лікаря та зручний час.' } = {}) {
  return `<div class="book-card">
    ${arcs('arcs')}
    <h2>${esc(title)}</h2>
    <p>${esc(text)}</p>
    <button class="btn btn--block" type="button" data-book${service ? ` data-service="${attr(service)}"` : ''}${doctor ? ` data-doctor="${attr(doctor)}"` : ''}>Записатися онлайн</button>
    <div class="book-card__phones">
      ${site.phones.map((p) => `<a href="tel:${p.tel}">${p.label}</a>`).join('')}
      <small>Пн–Пт 09:00–19:00 · Сб 09:00–15:00</small>
    </div>
  </div>`;
}

export const contactItems = () => `<div class="contact-list">
  <div class="contact-item"><span class="contact-item__icon">${icon.pin}</span><div><h3>Адреса</h3><p>${site.address}</p><span class="sub">${site.city}, Україна</span></div></div>
  <div class="contact-item"><span class="contact-item__icon">${icon.phone}</span><div><h3>Телефони</h3>${site.phones.map((p) => `<p><a href="tel:${p.tel}">${p.label}</a> <span class="sub">${p.note}</span></p>`).join('')}
    <div class="messengers"><a href="${site.social.viber}">${icon.viber} Viber</a><a href="${site.social.telegram}" target="_blank" rel="noopener">${icon.telegram} Telegram</a></div></div></div>
  <div class="contact-item"><span class="contact-item__icon">${icon.clock}</span><div><h3>Години роботи</h3>
    <div class="hours" data-hours>${site.hours.map((h, i) => `<div data-day="${(i + 1) % 7}"><span>${h.d}</span><span>${h.from ? `${h.from} – ${h.to}` : 'вихідний'}</span></div>`).join('')}</div></div></div>
  <div class="contact-item"><span class="contact-item__icon">${icon.mail}</span><div><h3>E-mail</h3>${site.emails.map((e) => `<p><a href="mailto:${e}">${e}</a></p>`).join('')}</div></div>
</div>`;

export function mapBlock() {
  const q = encodeURIComponent(site.mapQuery);
  return `<div class="map" data-map="https://maps.google.com/maps?q=${q}&amp;hl=uk&amp;z=16&amp;output=embed">
    <div class="map__placeholder"><div>
      <span class="map__pin">${icon.pin}</span>
      <p><b style="font-family:var(--font-display);color:var(--ink)">${site.address}</b><br><span class="muted">${site.city}</span></p>
      <div class="btn-row" style="justify-content:center">
        <button class="btn btn--sm btn--dark" type="button" data-map-load>Показати карту</button>
        <a class="btn btn--sm btn--ghost" href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener">Маршрут у Google Maps</a>
      </div>
    </div></div>
  </div>`;
}

export const clinicLd = (extra = {}) => ({
  '@context': 'https://schema.org',
  '@type': 'MedicalClinic',
  '@id': site.url + '/#clinic',
  name: site.name,
  alternateName: 'Центр здоров’я родини Лотоцьких',
  url: site.url + '/',
  logo: site.url + '/img/logo.svg',
  image: site.url + '/img/og.jpg',
  telephone: site.phones.map((p) => p.tel),
  email: site.emails[0],
  foundingDate: String(site.founded),
  address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Львів', addressCountry: 'UA' },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '15:00' },
  ],
  sameAs: [site.social.facebook, site.social.instagram],
  aggregateRating: { '@type': 'AggregateRating', ratingValue: DATA.rating.avg.toFixed(2), reviewCount: DATA.rating.count, bestRating: 5, worstRating: 1 },
  medicalSpecialty: ['Gynecologic', 'Obstetric', 'Genetic', 'Radiography', 'Endocrine', 'Rheumatologic', 'Urologic'],
  ...extra,
});

export { icon, arcs, site, directionMeta, tagLabels, fmtDate };
