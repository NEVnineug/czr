import {
  esc, img, layout, crumbs, pageHero, faqBlock, faqLd, priceRows, minPrice, doctorCard, postCard, reviewCard,
  ctaBand, bookCard, contactItems, mapBlock, clinicLd, bookingForm, stars, stripEmoji, plural,
  icon, arcs, site, directionMeta, tagLabels,
} from './render.mjs';

const A = (cls = 'arrow') => icon.arrow.replace('<svg', `<svg class="${cls}"`);
const R = (i) => ` reveal" style="--d:${(i * 0.06).toFixed(2)}s`;

/* =================================================================== HOME */
export function homePage(D) {
  const photo = (n) => D.galleryByName[n];
  const dirCard = (d, i, cls = '') => {
    const m = directionMeta[d.id];
    const feature = cls.includes('feature');
    return `<article class="dir ${cls}${R(i)}">
      ${feature ? arcs('arcs') : ''}
      <span class="dir__icon">${icon[m.icon]}</span>
      <div class="stack" style="--stack:.5rem"><h3><a href="${d.hub}">${esc(d.title)}</a></h3><p>${esc(d.lead)}</p></div>
      <ul class="dir__links">${(d.services.length > 1 ? d.services.filter((s) => s.path !== d.hub && !s.hiddenInNav) : d.services).slice(0, feature ? 5 : 3).map((s) => `<li><a href="${s.path}">${esc(s.label)}</a></li>`).join('')}</ul>
      <div class="dir__meta"><span>${d.services.length} ${plural(d.services.length, 'послуга', 'послуги', 'послуг')}</span><span class="dir__go" aria-hidden="true">${icon.arrow}</span></div>
    </article>`;
  };
  const byId = D.directionsById;
  const topReviews = D.reviews.filter((r) => r.rating === 5 && r.text.join(' ').length > 140 && r.text.join(' ').length < 700).slice(0, 6);
  const priceRowsHome = D.homePriceRows;
  const latest = D.blog.slice(0, 3);
  const founder = D.doctors[0];
  const homeSeo = D.extra.homeSections;

  const body = `
<section class="hero">
  <div class="container hero__grid">
    <div class="hero__content">
      <span class="eyebrow">Приватна клініка у Львові · з ${site.founded} року</span>
      <h1 class="hero__title"><span class="sr-only">Центр здоров’я родини Лотоцьких — </span>Від планування вагітності до <em>народження здорової дитини</em></h1>
      <p class="hero__lead lead">Команда генетиків, акушерів-гінекологів та експертів ультразвукової діагностики з 20–30-річним досвідом. Лікарі УЗД мають сертифікати Fetal Medicine Foundation і щороку їх підтверджують.</p>
      <div class="btn-row">
        <button class="btn btn--lg" type="button" data-book>Записатися на прийом ${A()}</button>
        <a class="btn btn--lg btn--ghost" href="/services/">Обрати послугу</a>
      </div>
      <div class="hero__proof">
        <a class="proof" href="/vidhuky/" style="text-decoration:none"><b>${D.rating.avg.toFixed(1).replace('.', ',')} <span class="star">${icon.star}</span></b><span>середня оцінка, ${D.rating.count} ${plural(D.rating.count, 'відгук', 'відгуки', 'відгуків')} пацієнтів</span></a>
        <div class="proof"><b>${D.doctors.length}</b><span>лікарів: генетики, гінекологи, лікарі УЗД</span></div>
        <div class="proof"><b>${D.services.length}</b><span>послуг у ${D.directions.length} медичних напрямах</span></div>
      </div>
    </div>
    <div class="hero__visual">
      ${arcs('arcs', 1.4)}
      <div class="arch">${img(photo('img_9040-min'), { alt: 'Рецепція Центру здоров’я родини Людмили Лотоцької-Волкової', sizes: '(min-width: 960px) 520px, 90vw', eager: true })}</div>
      <div class="hero-card hero-card--status" data-open-card>
        <span class="open-status" data-open-status>Пн–Пт 09:00–19:00</span>
        <b>${site.address}</b>
        <span class="muted">Сб 09:00–15:00 · Нд вихідний</span>
      </div>
      <div class="hero-card hero-card--fmf"><span class="badge">${icon.shield}</span><span><b>Сертифікати FMF</b><br><span class="muted">щорічний аудит</span></span></div>
    </div>
  </div>
</section>

<section class="section" id="napriamy">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="stack"><span class="eyebrow">Напрями</span><h2 class="h2">Допомога, яку шукають у нас найчастіше</h2></div>
      <p style="max-width:30rem">Пріоритети клініки — експертна ультразвукова діагностика вагітності та профілактика генетичних патологій.</p>
    </div>
    <div class="directions">
      ${dirCard(byId.pregnancy, 0, 'dir--feature')}
      ${dirCard(byId.genetics, 1, 'dir--feature dir--alt')}
      ${dirCard(byId.gynecology, 2)}${dirCard(byId.ultrasound, 3)}${dirCard(byId.endocrinology, 4)}
      ${dirCard(byId.rheumatology, 5).replace('class="dir ', 'class="dir dir--half ')}${dirCard(byId.urology, 6).replace('class="dir ', 'class="dir dir--half ')}
    </div>
  </div>
</section>

<section class="section section--night" id="uzd-vahitnosti">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="stack"><span class="eyebrow">Експертне УЗД вагітності</span><h2 class="h2">Три ключові ультразвукові дослідження під час вагітності</h2></div>
      <p style="max-width:28rem">Рекомендоване динамічне ультразвукове спостереження — у 12–13, 20–21 та 30–32 тижні. З використанням 3D/4D технологій, допплерометрії та біофізичного профілю плода.</p>
    </div>
    <ol class="timeline" style="list-style:none">
      <li class="tl-step${R(0)}"><span class="tl-step__weeks">12–13 <small>тижнів</small></span><span class="tl-step__dot"></span>
        <h3>Перший скринінг</h3><p>Експертна оцінка та вимірювання комірцевого простору, носової кісточки, кровоплину у венозній протоці.</p>
        <a class="link-arrow" href="/services/ultrazvukova-diagnostyka/uzd-pid-chas-vahitnosti-ta-osoblyvosti-kombinovanoho-prenatalnoho-skryninhu/">УЗД при вагітності ${icon.arrow}</a></li>
      <li class="tl-step${R(1)}"><span class="tl-step__weeks">20–21 <small>тиждень</small></span><span class="tl-step__dot"></span>
        <h3>Анатомія плода</h3><p>Експертно оцінюються всі внутрішні органи плоду, прицільно — серце та магістральні судини.</p>
        <a class="link-arrow" href="/services/prenatalna-diahnostyka/">Пренатальна діагностика ${icon.arrow}</a></li>
      <li class="tl-step${R(2)}"><span class="tl-step__weeks">30–32 <small>тижні</small></span><span class="tl-step__dot"></span>
        <h3>Доплерометрія</h3><p>Кровоплин у судинах плода, матки та плаценти; оцінка функціонального стану плода й ризиків затримки розвитку та прееклампсії.</p>
        <a class="link-arrow" href="/doplerometriia-pry-vahitnosti/">Доплерометрія ${icon.arrow}</a></li>
    </ol>
    <div class="btn-row" style="margin-top:3.5rem">
      <button class="btn btn--lg" type="button" data-book data-service="Ультразвукова діагностика">Записатися на УЗД ${A()}</button>
      <a class="btn btn--lg btn--ghost" href="/services/vedennia-vahitnosti/">Ведення вагітності</a>
    </div>
  </div>
</section>

<section class="section" id="pro-kliniku">
  <div class="container about">
    <div class="about__media reveal">
      <figure class="m1">${img(photo('img_9008-min'), { alt: 'Команда Центру здоров’я родини', sizes: '(min-width: 900px) 330px, 55vw' })}</figure>
      <figure class="m2">${img(photo('img_8731-min'), { alt: 'Логотип клініки на стіні рецепції', sizes: '(min-width: 900px) 240px, 40vw' })}</figure>
      <figure class="m3">${img(photo('img_8769-min'), { alt: 'Зона очікування для пацієнтів', sizes: '(min-width: 900px) 240px, 40vw' })}</figure>
    </div>
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Про клініку</span>
      <h2 class="h2">Сучасна клініка європейського рівня — і команда однодумців</h2>
      <p class="lead">Лікарі нашого центру — кандидати медичних наук, професіонали з багаторічним досвідом у пренатальній діагностиці, лікуванні репродуктивних порушень, веденні вагітних з обтяженим акушерським анамнезом та спадковими патологіями.</p>
      <p>Ми розширились, оновили апаратуру, збільшили обсяг послуг, які надаємо вагітним і тим, хто хоче стати батьками. Кожна програма обстеження створюється індивідуально — з урахуванням персонального та сімейного анамнезу.</p>
      <div class="facts">
        <div class="fact"><b>${site.founded}</b><span>рік заснування клініки</span></div>
        <div class="fact"><b>20–30</b><span>років досвіду лікарів у пренатальній діагностиці</span></div>
        <div class="fact"><b>FMF</b><span>сертифікати Fetal Medicine Foundation, щорічний аудит</span></div>
        <div class="fact"><b>3D/4D</b><span>УЗД, допплерометрія та біофізичний профіль плода</span></div>
      </div>
      <a class="link-arrow" href="/pro-kliniku/">Детальніше про клініку ${icon.arrow}</a>
    </div>
  </div>
</section>

<section class="section section--cream">
  <div class="container founder">
    <div class="founder__photo reveal">${arcs('arcs')}<div class="arch">${img(founder.photo, { alt: founder.name, sizes: '(min-width: 820px) 380px, 80vw' })}</div></div>
    <div class="stack" style="--stack:1.4rem">
      <span class="eyebrow">Головний лікар і засновниця</span>
      <h2 class="h2">Людмила Іванівна Лотоцька-Волкова</h2>
      <p class="founder__statement">Наставник, ідейний натхненник та керівник клініки. У ${site.founded} році створила і очолила «Центр здоров’я родини».</p>
      <ul class="creds">
        <li>Лікар ультразвукової діагностики вищої категорії, експерт зі спадкової та вродженої патології плода</li>
        <li>Працює в ДУ «Інститут спадкової патології НАМН України»</li>
        <li>Асистент кафедри променевої діагностики ФПДО ЛНМУ ім. Д. Галицького — підготувала сотні лікарів УЗД</li>
        <li>З 2010 року — міжнародна сертифікація FMF у галузі фетальної медицини, програма «ASTRAIA»</li>
      </ul>
      <div class="btn-row">
        <button class="btn" type="button" data-book data-doctor="${esc(founder.name)}" data-service="Ультразвукова діагностика">Записатися до лікаря</button>
        <a class="link-arrow" href="${founder.path}">Профіль лікаря ${icon.arrow}</a>
      </div>
    </div>
  </div>
</section>

<section class="section" id="likari">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="stack"><span class="eyebrow">Лікарі</span><h2 class="h2">Команда, якій довіряють найважливіше</h2></div>
      <div class="btn-row"><a class="link-arrow" href="/doctors/">Усі лікарі ${icon.arrow}</a>
        <div class="rail-nav" data-rail-nav="doctors-rail"><button type="button" data-dir="-1" aria-label="Попередні лікарі">${icon.arrowLeft}</button><button type="button" data-dir="1" aria-label="Наступні лікарі">${icon.arrow}</button></div></div>
    </div>
    <div class="doctors-rail" id="doctors-rail" tabindex="0" aria-label="Лікарі клініки">${D.doctors.map((d) => doctorCard(d)).join('')}</div>
  </div>
</section>

<section class="section section--cream" id="vidhuky">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="stack"><span class="eyebrow">Відгуки</span><h2 class="h2">Що кажуть пацієнти</h2></div>
      <div class="rating-summary"><span class="rating-summary__score">${D.rating.avg.toFixed(1).replace('.', ',')}</span><div>${stars(Math.round(D.rating.avg))}<p class="muted" style="font-size:.875rem">${D.rating.count} ${plural(D.rating.count, 'відгук', 'відгуки', 'відгуків')} на сайті клініки</p></div></div>
    </div>
    <div class="reviews-grid">${topReviews.map((r) => reviewCard(r)).join('')}</div>
    <div class="btn-row" style="justify-content:center;margin-top:1rem"><a class="btn btn--ghost" href="/vidhuky/">Усі відгуки</a><a class="btn btn--ghost" href="/vidhuky/#zalyshyty-vidguk">Залишити відгук</a></div>
  </div>
</section>

<section class="section" id="ciny">
  <div class="container price-teaser">
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Ціни</span>
      <h2 class="h2">Вартість послуг — заздалегідь і без сюрпризів</h2>
      <p class="lead">Повний прейскурант: ${D.priceCount} позицій у ${D.prices.length} розділах — УЗД, гінекологія, генетичні дослідження та консультації вузьких спеціалістів.</p>
      <div class="btn-row"><a class="btn" href="/price/">Усі ціни ${A()}</a><button class="btn btn--ghost" type="button" data-book>Записатися</button></div>
    </div>
    <div class="price-card reveal">${priceRows(priceRowsHome)}</div>
  </div>
</section>

<section class="section section--cream" id="faq">
  <div class="container faq-layout">
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Питання та відповіді</span>
      <h2 class="h2">Часті запитання</h2>
      <p class="muted">Не знайшли відповіді? Зателефонуйте — адміністратор підкаже, до якого лікаря звернутися.</p>
      <a class="btn btn--ghost" href="tel:${site.phones[0].tel}" style="justify-self:start">${icon.phone} ${site.phones[0].label}</a>
    </div>
    ${faqBlock(D.homeFaq)}
  </div>
</section>

<section class="section" id="blog">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="stack"><span class="eyebrow">Блог</span><h2 class="h2">Корисне від наших лікарів</h2></div>
      <a class="link-arrow" href="/blog/">Усі статті ${icon.arrow}</a>
    </div>
    <div class="posts">${latest.map((p) => postCard(p)).join('')}</div>
  </div>
</section>

<section class="section section--night" id="kontakty">
  <div class="container contact-grid">
    <div class="stack" style="--stack:1.5rem">
      <span class="eyebrow">Контакти</span>
      <h2 class="h2">Чекаємо на вас у Львові</h2>
      ${contactItems()}
      <a class="link-arrow" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.mapQuery)}" target="_blank" rel="noopener">Прокласти маршрут ${icon.arrow}</a>
    </div>
    <div class="form-card" style="color:var(--text)">
      <h2>Онлайн-запис</h2>
      <p>Адміністратор зателефонує, щоб узгодити лікаря та час візиту.</p>
      ${bookingForm('home')}
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="container container--narrow">
    <details class="more-text">
      <summary>Детальніше про Центр здоров’я родини Лотоцьких ${icon.chevron}</summary>
      <div class="prose">${homeSeo}</div>
    </details>
  </div>
</section>`;

  return layout({
    path: '/', active: 'home',
    title: 'Центр здоров’я родини Людмили Лотоцької - Приватна клініка у Львові',
    description: 'Центр здоров’я родини - Приватна медична клініка Лотоцьких у Львові - сучасне обладнання, доступні ціни, висококваліфіковані лікарі вже чекають на Вас.',
    body, jsonld: [clinicLd(), faqLd(D.homeFaq), { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/', inLanguage: 'uk' }],
  });
}

/* =================================================================== SERVICES HUB */
export function servicesHub(D) {
  const c = crumbs([['Послуги']]);
  const body = `
${pageHero({
    crumbsHtml: c.html, eyebrow: `${D.services.length} послуг · ${D.directions.length} напрямів`,
    title: 'Послуги Центру здоров’я родини Лотоцьких',
    lead: 'Генетичне консультування, експертне УЗД, гінекологія, ведення вагітності, ендокринологія, ревматологія та урологія. Оберіть напрям або знайдіть послугу за назвою.',
    extra: `<div class="search" style="max-width:560px;margin-top:.5rem">${icon.search}<label class="sr-only" for="svc-search">Пошук послуги</label><input id="svc-search" type="search" placeholder="Наприклад: кольпоскопія, УЗД щитовидної…" data-filter-input="services" autocomplete="off"></div>
      <div class="hub-index" style="margin-top:.5rem">${D.directions.map((d) => `<a class="chip chip--plain" href="#${d.id}">${esc(d.title)}</a>`).join('')}</div>`,
  })}
<section class="section">
  <div class="container" data-filter-scope="services">
    ${D.directions.map((d) => `<div class="hub-group" id="${d.id}" data-group>
      <div class="hub-group__head">
        <span class="dir__icon">${icon[directionMeta[d.id].icon]}</span>
        <h2>${esc(d.title)}</h2>
        <p>${esc(d.lead)}</p>
        <button class="btn btn--sm btn--ghost" type="button" data-book data-service="${esc(directionMeta[d.id].booking)}" style="justify-self:start">Записатися</button>
      </div>
      <ul class="svc-list">${d.services.map((s) => `<li class="${s.path === d.hub ? 'is-main' : ''}" data-search="${esc((s.label + ' ' + s.h1).toLowerCase())}"><a href="${s.path}">${esc(s.label)} ${icon.arrow}</a></li>`).join('')}</ul>
    </div>`).join('')}
    <p class="empty-state" data-empty hidden>Нічого не знайдено. Спробуйте інший запит або <a href="tel:${site.phones[0].tel}">зателефонуйте нам</a>.</p>
  </div>
</section>
<section class="section section--cream">
  <div class="container article-layout">
    <div>
      <span class="eyebrow">Детально</span>
      <h2 class="h2" style="margin:.75rem 0 2rem">Покази до обстежень і консультацій</h2>
      <div class="prose">${D.extra.servicesHtml}</div>
    </div>
    <aside class="sidebar">${bookCard()}</aside>
  </div>
</section>
${ctaBand()}`;
  return layout({ path: '/services/', active: 'services', title: 'Послуги - Центр здоров’я родини Лотоцьких', description: 'Послуги Центру здоров’я родини Лотоцьких у Львові: консультації генетика, гінеколога, ендокринолога, ревматолога, уролога, ультразвукова діагностика, ведення вагітності.', body, jsonld: [c.ld] });
}

/* =================================================================== SERVICE PAGE */
export function servicePage(D, s) {
  const d = D.directionsById[s.direction];
  const meta = directionMeta[s.direction];
  const isHub = s.path === d.hub;
  const c = crumbs(isHub ? [['Послуги', '/services/'], [s.label]] : [['Послуги', '/services/'], [d.title, d.hub], [s.label]]);
  const prices = s.priceRows;
  const from = minPrice(prices);
  const docs = s.doctorList;
  const lead = s.lead[0] || stripEmoji(s.metaDesc);
  const restLead = s.lead.slice(1).map((p) => `<p class="lead-p">${esc(p)}</p>`).join('');
  const siblings = d.services.filter((x) => x.path !== s.path && !x.hiddenInNav);
  const blocks = [];
  if (prices.length) blocks.push(['prices', 'Вартість']);
  if (docs.length) blocks.push(['doctors', 'Лікарі']);
  if (s.faq.length) blocks.push(['faq', 'Часті запитання']);
  const toc = [...s.toc.map((t) => [t.id, t.text]), ...blocks];
  const showToc = toc.length >= 3;

  // Insert a booking callout before the 3rd section heading of long articles
  let html = s.bodyHtml;
  const h2s = [...html.matchAll(/<h2 id="s\d+">/g)];
  if (h2s.length >= 3) {
    const at = h2s[2].index;
    html = html.slice(0, at) + `<div class="callout"><p>Потрібна консультація спеціаліста?<small>Запишіться онлайн — адміністратор зателефонує та підбере зручний час.</small></p><button class="btn" type="button" data-book data-service="${esc(meta.booking)}">Записатися</button></div>` + html.slice(at);
  }

  const body = `
${pageHero({
    crumbsHtml: c.html, eyebrow: esc(d.title), title: s.h1, lead: esc(lead),
    extra: `${from || docs.length ? `<dl class="quick-facts">${from ? `<div><dt>Вартість</dt><dd>від ${from.toLocaleString('uk-UA')} грн</dd></div>` : ''}${docs.length ? `<div><dt>Лікарі напряму</dt><dd>${docs.length} ${plural(docs.length, 'спеціаліст', 'спеціалісти', 'спеціалістів')}</dd></div>` : ''}<div><dt>Направлення</dt><dd>не потрібне</dd></div></dl>` : ''}
    <div class="btn-row" style="margin-top:.5rem"><button class="btn btn--lg" type="button" data-book data-service="${esc(meta.booking)}">Записатися ${A()}</button><a class="btn btn--lg btn--ghost" href="tel:${site.phones[0].tel}">${icon.phone} ${site.phones[0].label}</a></div>`,
  })}
<section class="section" style="padding-top:clamp(2.5rem,2rem + 2vw,4rem)">
  <div class="container article-layout${showToc ? ' article-layout--toc' : ''}">
    ${showToc ? `<nav class="toc" aria-label="Зміст сторінки"><p class="toc__title">Зміст</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : ''}
    <div>
      ${s.image ? `<figure style="margin:0 0 2rem">${img(s.image.src, { alt: s.image.alt || s.h1, sizes: '(min-width: 960px) 720px, 100vw' })}</figure>` : ''}
      <div class="prose">${restLead}${html}</div>
      ${prices.length ? `<section class="content-block" id="prices"><div class="block-title"><h2>Вартість</h2><a class="link-arrow" href="/price/">Усі ціни ${icon.arrow}</a></div>
        <div class="price-list">${priceRows(prices)}</div>
        <p class="muted" style="font-size:.875rem;margin-top:1rem">Ціни вказані згідно з прейскурантом клініки. Остаточна вартість залежить від обсягу обстеження — уточнюйте в адміністратора.</p></section>` : ''}
      ${docs.length ? `<section class="content-block" id="doctors"><div class="block-title"><h2>Лікарі</h2><a class="link-arrow" href="/doctors/">Усі лікарі ${icon.arrow}</a></div>
        <div class="doctors-grid">${docs.slice(0, 6).map((x) => doctorCard(x, { sizes: '(min-width: 960px) 220px, 45vw' })).join('')}</div></section>` : ''}
      ${s.faq.length ? `<section class="content-block" id="faq"><div class="block-title"><h2>Часті запитання</h2></div>${faqBlock(s.faq, { id: 'faq-list' })}</section>` : ''}
    </div>
    <aside class="sidebar">
      ${bookCard({ service: meta.booking })}
      ${siblings.length ? `<div class="side-card"><h3>${esc(d.title)}</h3><ul>${(isHub ? siblings : [d.services.find((x) => x.path === d.hub), ...siblings.filter((x) => x.path !== d.hub)]).slice(0, 10).map((x) => `<li><a href="${x.path}">${esc(x.label)}</a></li>`).join('')}</ul>${siblings.length > 10 ? `<a class="link-arrow" href="/services/#${d.id}">Усі послуги напряму ${icon.arrow}</a>` : ''}</div>` : ''}
    </aside>
  </div>
</section>
${siblings.length ? `<section class="section section--cream section--tight"><div class="container">
  <div class="block-title"><h2>Інші послуги: ${esc(d.title.toLowerCase())}</h2><a class="link-arrow" href="/services/">Усі послуги ${icon.arrow}</a></div>
  <ul class="svc-list">${siblings.slice(0, 9).map((x) => `<li><a href="${x.path}">${esc(x.label)} ${icon.arrow}</a></li>`).join('')}</ul>
</div></section>` : ''}
${ctaBand({ title: `Запис: ${s.label}`, service: meta.booking })}`;

  const ld = [c.ld, faqLd(s.faq), {
    '@context': 'https://schema.org', '@type': 'MedicalWebPage', name: s.h1, url: site.url + s.path, inLanguage: 'uk',
    about: { '@type': 'MedicalProcedure', name: s.label }, provider: { '@id': site.url + '/#clinic' },
    ...(from ? { offers: { '@type': 'Offer', priceCurrency: 'UAH', price: from } } : {}),
  }];
  return layout({ path: s.path, active: 'services', title: s.metaTitle || s.h1, description: s.metaDesc || lead, body, jsonld: ld });
}

/* =================================================================== DOCTORS */
export function doctorsPage(D) {
  const c = crumbs([['Лікарі']]);
  const counts = {};
  D.doctors.forEach((d) => d.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
  const body = `
${pageHero({
    crumbsHtml: c.html, eyebrow: `${D.doctors.length} лікарів`, title: 'Лікарі',
    lead: 'Кандидати медичних наук і лікарі вищої категорії з 20–30-річним досвідом: генетики, акушери-гінекологи, лікарі ультразвукової діагностики, ендокринолог та ревматологи.',
  })}
<section class="section" style="padding-top:clamp(2rem,1.5rem + 2vw,3rem)">
  <div class="container">
    <h2 class="sr-only">Команда клініки</h2>
    <div class="filter-bar" role="group" aria-label="Фільтр за спеціалізацією" data-doctor-filter style="margin-bottom:2rem">
      <button type="button" aria-pressed="true" data-tag="">Усі<span class="count">${D.doctors.length}</span></button>
      ${Object.keys(tagLabels).filter((t) => counts[t]).map((t) => `<button type="button" aria-pressed="false" data-tag="${t}">${tagLabels[t]}<span class="count">${counts[t]}</span></button>`).join('')}
    </div>
    <div class="doctors-grid" data-doctor-grid>${D.doctors.map((d) => doctorCard(d, { sizes: '(min-width: 1100px) 290px, (min-width: 560px) 45vw, 90vw' })).join('')}</div>
  </div>
</section>
${ctaBand({ title: 'Не знаєте, до якого лікаря звернутися?', text: 'Зателефонуйте або залиште заявку — адміністратор допоможе обрати спеціаліста відповідно до вашого запиту.' })}`;
  return layout({ path: '/doctors/', active: 'doctors', title: 'Лікарі - Центр здоров’я родини', description: 'Лікарі Центру здоров’я родини Лотоцьких у Львові: генетики, акушери-гінекологи, лікарі ультразвукової діагностики, ендокринолог, ревматологи.', body, jsonld: [c.ld] });
}

export function doctorPage(D, d) {
  const c = crumbs([['Лікарі', '/doctors/'], [d.name]]);
  const firstTag = d.tags[0];
  const service = { ultrasound: 'Ультразвукова діагностика', gynecology: 'Гінеколога', genetics: 'Генетика', rheumatology: 'Ревматолога', endocrinology: 'Ендокринолога' }[firstTag] || '';
  const dirs = D.directions.filter((x) => d.tags.includes(directionMeta[x.id].doctorTag) || (x.id === 'pregnancy' && d.tags.includes('gynecology')));
  const others = D.doctors.filter((x) => x.path !== d.path && x.tags.some((t) => d.tags.includes(t))).slice(0, 4);
  const body = `
<section class="page-hero" style="padding-bottom:clamp(2.5rem,1.5rem + 4vw,5rem)">
  ${arcs('arcs')}
  <div class="container">
    ${c.html}
    <div class="doctor-hero">
      <div class="doctor-hero__photo">${img(d.photo, { alt: d.name, sizes: '(min-width: 820px) 400px, 80vw', eager: true })}</div>
      <div class="doctor-hero__content">
        <span class="eyebrow">${esc(d.role.charAt(0).toUpperCase() + d.role.slice(1))}</span>
        <h1 class="h1">${esc(d.name)}</h1>
        ${d.headline ? `<p class="lead">${esc(d.headline)}</p>` : ''}
        <div class="doctor-hero__tags">${d.tags.map((t) => `<span class="chip">${tagLabels[t]}</span>`).join('')}</div>
        <div class="btn-row"><button class="btn btn--lg" type="button" data-book data-doctor="${esc(d.name)}" data-service="${service}">Записатися до лікаря ${A()}</button>
          <a class="btn btn--lg btn--ghost" href="tel:${site.phones[0].tel}">${icon.phone} ${site.phones[0].label}</a></div>
      </div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container article-layout">
    <div>
      <h2 class="h3" style="margin-bottom:1rem">Про лікаря</h2>
      <div class="prose bio">${d.bioHtml || '<p>Детальна інформація про лікаря незабаром з’явиться на сайті.</p>'}</div>
    </div>
    <aside class="sidebar">
      ${bookCard({ service, doctor: d.name, title: 'Запис до лікаря', text: `Залиште заявку на прийом до лікаря ${d.name.split(' ').slice(1).join(' ')} — адміністратор зателефонує для узгодження часу.` })}
      ${dirs.length ? `<div class="side-card"><h3>Напрями</h3><ul>${dirs.map((x) => `<li><a href="${x.hub}">${esc(x.title)}</a></li>`).join('')}</ul></div>` : ''}
    </aside>
  </div>
</section>
${others.length ? `<section class="section section--cream"><div class="container">
  <div class="block-title"><h2>Інші лікарі</h2><a class="link-arrow" href="/doctors/">Усі лікарі ${icon.arrow}</a></div>
  <div class="doctors-grid">${others.map((x) => doctorCard(x)).join('')}</div>
</div></section>` : ''}`;
  const ld = [c.ld, { '@context': 'https://schema.org', '@type': 'Physician', name: d.name, description: d.headline, image: site.url + D.images[d.photo]?.src, url: site.url + d.path, worksFor: { '@id': site.url + '/#clinic' }, address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Львів', addressCountry: 'UA' } }];
  return layout({ path: d.path, active: 'doctors', title: d.metaTitle || `${d.name} - Центр здоров’я родини`, description: d.metaDesc || `${d.name} — ${d.headline}. Запис на прийом у Центрі здоров’я родини Лотоцьких, Львів.`, body, jsonld: ld, ogImage: D.images[d.photo]?.srcset?.at(-1)?.[0] });
}

/* =================================================================== PRICES */
export function pricePage(D) {
  const c = crumbs([['Ціни']]);
  const ids = ['uzd', 'ginekologiia', 'genetyka', 'konsultatsii'];
  const body = `
${pageHero({
    crumbsHtml: c.html, eyebrow: 'Прейскурант', title: 'Ціни',
    lead: `Актуальний прейскурант клініки: ${D.priceCount} позицій. Вартість може залежати від складності консультації та додаткових процедур — уточнюйте в адміністратора.`,
    extra: `<div class="search" style="max-width:560px;margin-top:.5rem">${icon.search}<label class="sr-only" for="price-search">Пошук у прейскуранті</label><input id="price-search" type="search" placeholder="Знайти послугу, напр. «щитовидної» або «ВПЛ»" data-filter-input="prices" autocomplete="off"></div>`,
  })}
<section class="section" style="padding-top:clamp(2rem,1.5rem + 2vw,3.5rem)">
  <div class="container price-page">
    <nav class="price-nav" aria-label="Розділи прейскуранту" data-spy-nav>${D.prices.map((p, i) => `<a href="#${ids[i]}">${esc(p.title)}<span>${p.rows.length}</span></a>`).join('')}</nav>
    <div data-filter-scope="prices">
      ${D.prices.map((p, i) => `<section class="price-group" id="${ids[i]}" data-group>
        <h2>${esc(p.title)}</h2>${p.note ? `<p class="price-group__note">${esc(p.note)}</p>` : ''}
        <div class="price-list">${priceRows(p.rows)}</div>
      </section>`).join('')}
      <p class="empty-state" data-empty hidden>За запитом нічого не знайдено. Зателефонуйте <a href="tel:${site.phones[0].tel}">${site.phones[0].label}</a> — підкажемо вартість.</p>
      <div class="callout"><p>Не знайшли потрібну послугу?<small>Зателефонуйте — адміністратор підкаже вартість і підбере лікаря.</small></p><a class="btn" href="tel:${site.phones[0].tel}">${icon.phone} ${site.phones[0].label}</a></div>
    </div>
  </div>
</section>
${ctaBand()}`;
  return layout({ path: '/price/', active: 'price', title: 'Ціни - Центр здоров’я родини', description: 'Ціни на послуги Центру здоров’я родини Лотоцьких у Львові: ультразвукова діагностика, кабінет гінеколога, генетичні дослідження, консультації вузьких спеціалістів.', body, jsonld: [c.ld] });
}

/* =================================================================== REVIEWS */
export function reviewsPage(D) {
  const c = crumbs([['Про клініку', '/pro-kliniku/'], ['Відгуки']]);
  const dist = [5, 4, 3, 2, 1].map((n) => [n, D.reviews.filter((r) => r.rating === n).length]);
  const body = `
${pageHero({
    crumbsHtml: c.html, eyebrow: 'Відгуки пацієнтів', title: 'Відгуки',
    lead: 'Чесні відгуки пацієнтів про лікарів і клініку. Поділіться і ви своїм досвідом — це допомагає нам ставати кращими.',
    aside: `<div class="rating-summary"><span class="rating-summary__score">${D.rating.avg.toFixed(1).replace('.', ',')}</span><div>${stars(Math.round(D.rating.avg))}<p class="muted" style="font-size:.875rem">${D.rating.count} ${plural(D.rating.count, 'відгук', 'відгуки', 'відгуків')}</p></div>
      <div class="rating-bars" aria-label="Розподіл оцінок">${dist.map(([n, k]) => `<div><span>${n}★</span><i style="--w:${(k / D.reviews.length * 100).toFixed(1)}%"></i><span>${k}</span></div>`).join('')}</div></div>
      <a class="btn" href="#zalyshyty-vidguk">Залишити відгук</a>`,
  })}
<section class="section" style="padding-top:clamp(2rem,1.5rem + 2vw,3.5rem)">
  <div class="container">
    <div class="reviews-grid" data-paginate="12">${D.reviews.map((r) => reviewCard(r)).join('')}</div>
    <div class="load-more"><button class="btn btn--ghost" type="button" data-load-more>Показати ще</button></div>
  </div>
</section>
<section class="section section--cream" id="zalyshyty-vidguk">
  <div class="container contact-grid">
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Ваш досвід</span>
      <h2 class="h2">Залиште відгук</h2>
      <p class="lead">Розкажіть, як пройшов ваш візит. Відгук з’явиться на сайті після перевірки адміністратором.</p>
    </div>
    <div class="form-card">
      <form class="form" data-form="review" action="${site.formEndpoint}" method="post" novalidate>
        <input type="hidden" name="type" value="review">
        <div class="sr-only" aria-hidden="true"><label>Не заповнюйте це поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="field"><label for="rv-name">Ваше ім’я <span class="req" aria-hidden="true">*</span></label><input id="rv-name" name="name" required maxlength="80" autocomplete="name"><span class="field__error" role="alert"></span></div>
        <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font:600 .875rem/1.3 var(--font-display);color:var(--ink);margin-bottom:.4rem">Оцінка</legend>
          <div class="rating-input">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="rv-r${n}" name="rating" value="${n}"${n === 5 ? ' checked' : ''}><label for="rv-r${n}" title="${n}">${icon.star}<span class="sr-only">${n} з 5</span></label>`).join('')}</div></fieldset>
        <div class="field"><label for="rv-text">Відгук <span class="req" aria-hidden="true">*</span></label><textarea id="rv-text" name="message" rows="5" required maxlength="3000"></textarea><span class="field__error" role="alert"></span></div>
        <label class="check"><input type="checkbox" name="consent" required> <span>Погоджуюсь на публікацію відгуку та обробку персональних даних</span></label>
        <span class="field__error" data-consent-error role="alert"></span>
        <button class="btn btn--lg btn--block" type="submit">Надіслати відгук</button>
        <div class="form-status" role="status" aria-live="polite"></div>
      </form>
    </div>
  </div>
</section>`;
  const ld = [c.ld, clinicLd({ review: D.reviews.slice(0, 10).map((r) => ({ '@type': 'Review', author: { '@type': 'Person', name: r.name }, datePublished: r.date, reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 }, reviewBody: r.text.join(' ') })) })];
  return layout({ path: '/vidhuky/', active: 'about', title: 'Відгуки - Центр здоров’я родини', description: `Відгуки пацієнтів про Центр здоров’я родини Лотоцьких у Львові: середня оцінка ${D.rating.avg.toFixed(1)} з 5 (${D.rating.count} відгуків).`, body, jsonld: ld });
}

/* =================================================================== BLOG */
export function blogPage(D) {
  const c = crumbs([['Блог']]);
  const [first, ...rest] = D.blog;
  const body = `
${pageHero({
    crumbsHtml: c.html, eyebrow: `${D.blog.length} статей`, title: 'Блог',
    lead: 'Статті лікарів Центру здоров’я родини про вагітність, гінекологію, генетику та ультразвукову діагностику.',
    extra: `<div class="search" style="max-width:560px;margin-top:.5rem">${icon.search}<label class="sr-only" for="blog-search">Пошук статей</label><input id="blog-search" type="search" placeholder="Пошук за темою, напр. «вагітність»" data-filter-input="blog" autocomplete="off"></div>`,
  })}
<section class="section" style="padding-top:clamp(2rem,1.5rem + 2vw,3.5rem)">
  <div class="container" data-filter-scope="blog">
    <h2 class="sr-only">Статті</h2>
    <div class="posts" data-paginate="12" data-shown="13">${postCard(first, { feature: true })}${rest.map((p) => postCard(p)).join('')}</div>
    <p class="empty-state" data-empty hidden>Статей за запитом не знайдено.</p>
    <div class="load-more"><button class="btn btn--ghost" type="button" data-load-more>Показати ще</button></div>
  </div>
</section>
${ctaBand()}`;
  return layout({ path: '/blog/', active: 'about', title: 'Блог - Центр здоров’я родини', description: 'Блог Центру здоров’я родини Лотоцьких: корисні статті про вагітність, УЗД, гінекологію та генетику від лікарів клініки у Львові.', body, jsonld: [c.ld] });
}

export function postPage(D, p, i) {
  const c = crumbs([['Блог', '/blog/'], [p.title]]);
  const related = [...D.blog.slice(i + 1), ...D.blog.slice(0, i)].slice(0, 3);
  const toc = [...p.toc.map((t) => [t.id, t.text]), ...(p.faq.length ? [['faq', 'Часті запитання']] : [])];
  const showToc = toc.length >= 3;
  const lead = p.lead[0] || '';
  const body = `
${pageHero({ crumbsHtml: c.html, eyebrow: 'Блог', title: p.h1 || p.title, lead: lead ? esc(lead) : '' })}
<section class="section" style="padding-top:clamp(2.5rem,2rem + 2vw,4rem)">
  <div class="container article-layout${showToc ? ' article-layout--toc' : ''}">
    ${showToc ? `<nav class="toc" aria-label="Зміст статті"><p class="toc__title">Зміст</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : ''}
    <article>
      ${p.thumb ? `<figure style="margin:0 0 2.25rem;border-radius:var(--r-lg);overflow:hidden;background:var(--cream-2)">${img(p.thumb, { alt: p.title, sizes: '(min-width: 1200px) 720px, (min-width: 960px) 60vw, 100vw', eager: true })}</figure>` : ''}
      <div class="prose">${p.lead.slice(1).map((x) => `<p class="lead-p">${esc(x)}</p>`).join('')}${p.bodyHtml}</div>
      ${p.faq.length ? `<section class="content-block" id="faq"><div class="block-title"><h2>Часті запитання</h2></div>${faqBlock(p.faq, { id: 'faq-list' })}</section>` : ''}
      <p class="muted" style="font-size:.875rem;margin-top:2.5rem;padding-top:1.25rem;border-top:1px solid var(--line)">Матеріал має ознайомчий характер і не замінює консультацію лікаря. Не займайтеся самолікуванням.</p>
    </article>
    <aside class="sidebar">
      ${bookCard({ title: 'Консультація лікаря', text: 'Маєте запитання щодо свого здоров’я? Запишіться на прийом — лікар відповість на консультації.' })}
      <div class="side-card"><h3>Популярні послуги</h3><ul>${D.popular.map((x) => `<li><a href="${x.path}">${esc(x.label)}</a></li>`).join('')}</ul></div>
    </aside>
  </div>
</section>
<section class="section section--cream"><div class="container">
  <div class="block-title"><h2>Читайте також</h2><a class="link-arrow" href="/blog/">Усі статті ${icon.arrow}</a></div>
  <div class="posts">${related.map((x) => postCard(x)).join('')}</div>
</div></section>`;
  const ld = [c.ld, faqLd(p.faq), { '@context': 'https://schema.org', '@type': 'Article', headline: p.h1 || p.title, description: p.metaDesc, image: p.thumb ? site.url + D.images[p.thumb]?.srcset?.at(-1)?.[0] : undefined, inLanguage: 'uk', mainEntityOfPage: site.url + p.path, publisher: { '@id': site.url + '/#clinic' } }];
  return layout({ path: p.path, active: 'about', title: p.metaTitle || p.title, description: p.metaDesc || lead, body, jsonld: ld, ogType: 'article', ogImage: p.thumb ? D.images[p.thumb]?.srcset?.at(-1)?.[0] : undefined });
}

/* =================================================================== CONTACT */
export function contactPage(D) {
  const c = crumbs([['Контакти']]);
  const body = `
${pageHero({ crumbsHtml: c.html, eyebrow: 'Контакти', title: 'Контакти', lead: `${site.addressFull}. Працюємо з понеділка по суботу — запишіться заздалегідь, щоб прийти у зручний час.` })}
<section class="section" style="padding-top:clamp(2rem,1.5rem + 2vw,3.5rem)">
  <div class="container contact-grid">
    <div><h2 class="sr-only">Контактна інформація</h2>${contactItems()}</div>
    <div class="stack">${mapBlock()}<p class="muted" style="font-size:.875rem">Карта завантажується з Google Maps після натискання кнопки.</p></div>
  </div>
</section>
<section class="section section--cream">
  <div class="container contact-grid">
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Зворотний зв’язок</span>
      <h2 class="h2">У вас є запитання чи ідеї? Не соромтеся зв’язатися з нами!</h2>
      <p class="lead">Напишіть нам — відповімо на e-mail або зателефонуємо. Для запису на прийом скористайтеся онлайн-записом.</p>
      <button class="btn btn--ghost" type="button" data-book style="justify-self:start">Онлайн-запис на прийом</button>
    </div>
    <div class="form-card">
      <form class="form" data-form="contact" action="${site.formEndpoint}" method="post" novalidate>
        <input type="hidden" name="type" value="contact">
        <div class="sr-only" aria-hidden="true"><label>Не заповнюйте це поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="form-row">
          <div class="field"><label for="ct-name">Ім’я <span class="req" aria-hidden="true">*</span></label><input id="ct-name" name="name" required maxlength="80" autocomplete="name"><span class="field__error" role="alert"></span></div>
          <div class="field"><label for="ct-email">E-mail <span class="req" aria-hidden="true">*</span></label><input id="ct-email" name="email" type="email" required autocomplete="email"><span class="field__error" role="alert"></span></div>
        </div>
        <div class="field"><label for="ct-phone">Телефон</label><input id="ct-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 0__ ___ __ __"><span class="field__error" role="alert"></span></div>
        <div class="field"><label for="ct-msg">Повідомлення <span class="req" aria-hidden="true">*</span></label><textarea id="ct-msg" name="message" rows="5" required maxlength="3000"></textarea><span class="field__error" role="alert"></span></div>
        <label class="check"><input type="checkbox" name="consent" required> <span>Погоджуюсь на обробку персональних даних для зворотного зв’язку</span></label>
        <span class="field__error" data-consent-error role="alert"></span>
        <button class="btn btn--lg btn--block" type="submit">Відправити повідомлення</button>
        <div class="form-status" role="status" aria-live="polite"></div>
      </form>
    </div>
  </div>
</section>`;
  return layout({ path: '/contact/', active: 'contact', title: 'Контакти - Центр здоров’я родини', description: `Контакти Центру здоров’я родини Лотоцьких: ${site.addressFull}. Телефони ${site.phones.map((p) => p.label).join(', ')}. Графік роботи: Пн–Пт 09:00–19:00, Сб 09:00–15:00.`, body, jsonld: [c.ld, clinicLd()] });
}

/* =================================================================== GALLERY */
export function galleryPage(D) {
  const c = crumbs([['Про клініку', '/pro-kliniku/'], ['Фотогалерея']]);
  const body = `
${pageHero({ crumbsHtml: c.html, eyebrow: 'Клініка зсередини', title: 'Фотогалерея', lead: 'Рецепція, кабінети та зона очікування Центру здоров’я родини Людмили Лотоцької-Волкової.' })}
<section class="section" style="padding-top:clamp(2rem,1.5rem + 2vw,3.5rem)">
  <div class="container">
    <div class="gallery" data-gallery>${D.gallery.map((g, i) => `<a href="${D.images[g.src].srcset.at(-1)[0]}" data-index="${i}" aria-label="Відкрити фото ${i + 1} з ${D.gallery.length}">${img(g.src, { alt: g.alt, sizes: '(min-width: 1100px) 400px, (min-width: 640px) 45vw, 100vw' })}</a>`).join('')}</div>
  </div>
</section>
${ctaBand({ title: 'Приходьте познайомитися особисто', text: `${site.addressFull}. Пн–Пт 09:00–19:00, Сб 09:00–15:00.` })}`;
  return layout({ path: '/fotohalereia/', active: 'about', title: 'Фотогалерея - Центр здоров’я родини', description: 'Фотогалерея Центру здоров’я родини Лотоцьких у Львові: рецепція, кабінети, зона очікування.', body, jsonld: [c.ld] });
}

/* =================================================================== ABOUT */
export function aboutPage(D) {
  const c = crumbs([['Про клініку']]);
  const founder = D.doctors[0];
  const photo = (n) => D.galleryByName[n];
  const body = `
${pageHero({ crumbsHtml: c.html, eyebrow: `Працюємо з ${site.founded} року`, title: 'Про клініку', lead: '«Центр здоров’я родини» — сучасна клініка європейського рівня, де працює команда однодумців: висококваліфікованих генетиків, акушерів-гінекологів та експертів ультразвукової діагностики.' })}
<section class="section">
  <div class="container about">
    <div class="about__media reveal">
      <figure class="m1">${img(photo('img_9048-min'), { alt: 'Рецепція клініки', sizes: '(min-width: 900px) 330px, 55vw' })}</figure>
      <figure class="m2">${img(photo('img_8830-min'), { alt: 'Адміністратори клініки', sizes: '(min-width: 900px) 240px, 40vw' })}</figure>
      <figure class="m3">${img(photo('img_8627-min'), { alt: 'Кабінет клініки', sizes: '(min-width: 900px) 240px, 40vw' })}</figure>
    </div>
    <div class="stack" style="--stack:1.25rem">
      <h2 class="h2">Здоров’я пацієнтів — передусім</h2>
      <p class="lead">Клініка обладнана сучасною апаратурою та працює згідно з європейськими стандартами.</p>
      <p>Лікарі ультразвукової діагностики мають сертифікати спеціалістів від Міжнародного Фонду Медицини Плоду (Fetal Medicine Foundation) та щороку підтверджують їх. Наші лікарі постійно беруть участь у міжнародних науково-практичних конференціях і медичних з’їздах.</p>
      <ul class="checklist">
        <li>використання актуальних методик;</li>
        <li>застосування останніх технологій у сфері ультразвукової діагностики та репродуктивної медицини;</li>
        <li>індивідуальна програма обстеження з урахуванням персонального та сімейного анамнезу.</li>
      </ul>
      <div class="facts">
        <div class="fact"><b>${site.founded}</b><span>рік заснування клініки</span></div>
        <div class="fact"><b>${D.doctors.length}</b><span>лікарів у команді</span></div>
        <div class="fact"><b>${D.rating.avg.toFixed(1).replace('.', ',')}★</b><span>середня оцінка в ${D.rating.count} відгуках</span></div>
        <div class="fact"><b>${D.services.length}</b><span>послуг у ${D.directions.length} напрямах</span></div>
      </div>
    </div>
  </div>
</section>
<section class="section section--cream">
  <div class="container founder">
    <div class="founder__photo reveal">${arcs('arcs')}<div class="arch">${img(founder.photo, { alt: founder.name, sizes: '(min-width: 820px) 380px, 80vw' })}</div></div>
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Головний лікар</span>
      <h2 class="h2">Людмила Іванівна Лотоцька-Волкова</h2>
      <p class="lead">Лікар ультразвукової діагностики вищої категорії зі значним досвідом роботи та експерт зі спадкової та вродженої патології плода.</p>
      <p>Працює в «Інституті спадкової патології Національної академії медичних наук України», є асистентом кафедри променевої діагностики ФПДО Львівського національного медичного університету ім. Д. Галицького. Пройшла міжнародну сертифікацію FMF у галузі фетальної медицини, щорічно проходить аудит і підтверджує сертифікат. Авторка багатьох наукових статей.</p>
      <div class="btn-row"><a class="btn" href="${founder.path}">Профіль лікаря</a><a class="link-arrow" href="/doctors/">Уся команда ${icon.arrow}</a></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container container--narrow"><div class="prose">${D.extra.homeSections}</div></div>
</section>
<section class="section section--cream">
  <div class="container">
    <div class="block-title"><h2>Клініка зсередини</h2><a class="link-arrow" href="/fotohalereia/">Уся фотогалерея ${icon.arrow}</a></div>
    <div class="gallery gallery--grid" data-gallery>${D.gallery.slice(0, 6).map((g, i) => `<a href="${D.images[g.src].srcset.at(-1)[0]}" data-index="${i}" aria-label="Відкрити фото ${i + 1}">${img(g.src, { alt: g.alt, sizes: '(min-width: 1100px) 400px, (min-width: 640px) 45vw, 100vw' })}</a>`).join('')}</div>
  </div>
</section>
${ctaBand()}`;
  return layout({ path: '/pro-kliniku/', active: 'about', title: 'Про клініку - Центр здоров’я родини Лотоцьких', description: 'Центр здоров’я родини Людмили Лотоцької-Волкової — сучасна клініка європейського рівня у Львові: генетики, акушери-гінекологи та експерти ультразвукової діагностики.', body, jsonld: [c.ld, clinicLd()] });
}

/* =================================================================== 404 */
export function notFoundPage(D) {
  const body = `<section class="section notfound"><div class="container stack" style="--stack:1.25rem;justify-items:center">
    <p class="display">404</p><h1 class="h2">Сторінку не знайдено</h1>
    <p class="lead muted" style="max-width:34rem">Можливо, її перенесли або адреса введена з помилкою. Скористайтеся меню або перейдіть до розділів нижче.</p>
    <div class="btn-row" style="justify-content:center"><a class="btn" href="/">На головну</a><a class="btn btn--ghost" href="/services/">Послуги</a><a class="btn btn--ghost" href="/doctors/">Лікарі</a><a class="btn btn--ghost" href="/contact/">Контакти</a></div>
  </div></section>`;
  return layout({ path: '/404.html', title: 'Сторінку не знайдено - Центр здоров’я родини', description: 'Сторінку не знайдено.', body, noindex: true });
}
