// Facts taken from the original czr.com.ua (contacts page, header, footer).
export const site = {
  url: 'https://czr.com.ua',
  name: 'Центр здоров’я родини Людмили Лотоцької-Волкової',
  short: 'Центр здоров’я родини',
  city: 'Львів',
  address: 'вул. Олександра Кониського 9/2а',
  addressFull: 'Україна, Львів, вул. Олександра Кониського 9/2а',
  mapQuery: 'Львів, вулиця Олександра Кониського, 9/2а',
  founded: 2007,
  phones: [
    { label: '0 800 331 903', tel: '+380800331903', note: 'безкоштовно по Україні' },
    { label: '+38 032 276 47 06', tel: '+380322764706', note: 'міський' },
    { label: '+38 067 370 84 04', tel: '+380673708404', note: 'Viber, Telegram' },
  ],
  emails: ['info@czr.com.ua', 'clinic@czr.com.ua', 'doctor@czr.com.ua'],
  hours: [
    { d: 'Понеділок', short: 'Пн', from: '09:00', to: '19:00' },
    { d: 'Вівторок', short: 'Вт', from: '09:00', to: '19:00' },
    { d: 'Середа', short: 'Ср', from: '09:00', to: '19:00' },
    { d: 'Четвер', short: 'Чт', from: '09:00', to: '19:00' },
    { d: 'П’ятниця', short: 'Пт', from: '09:00', to: '19:00' },
    { d: 'Субота', short: 'Сб', from: '09:00', to: '15:00' },
    { d: 'Неділя', short: 'Нд', from: null, to: null },
  ],
  social: {
    facebook: 'https://www.facebook.com/%D0%A6%D0%B5%D0%BD%D1%82%D1%80-%D0%B7%D0%B4%D0%BE%D1%80%D0%BE%D0%B2%D1%8F-%D1%80%D0%BE%D0%B4%D0%B8%D0%BD%D0%B8-%D0%9B%D1%8E%D0%B4%D0%BC%D0%B8%D0%BB%D0%B8-%D0%9B%D0%BE%D1%82%D0%BE%D1%86%D1%8C%D0%BA%D0%BE%D1%97-%D0%92%D0%BE%D0%BB%D0%BA%D0%BE%D0%B2%D0%BE%D1%97-1878858289041842/',
    instagram: 'https://www.instagram.com/centr_zdorovya_rodyny/',
    viber: 'viber://chat?number=%2B380673708404',
    telegram: 'https://t.me/+380673708404',
  },
  // Options of the original booking form ("Вибрати консультацію в:")
  bookingOptions: ['Генетика', 'Гінеколога', 'Ендокринолога', 'Педіатра', 'Ревматолога', 'Судинного хірурга', 'Уролога', 'Ультразвукова діагностика', 'Ведення вагітності'],
  formEndpoint: '/api/send.php',
};

// direction id -> booking option + icon + doctor tag
export const directionMeta = {
  pregnancy: { icon: 'pregnancy', booking: 'Ведення вагітності', doctorTag: 'gynecology' },
  genetics: { icon: 'dna', booking: 'Генетика', doctorTag: 'genetics' },
  gynecology: { icon: 'gyn', booking: 'Гінеколога', doctorTag: 'gynecology' },
  ultrasound: { icon: 'ultrasound', booking: 'Ультразвукова діагностика', doctorTag: 'ultrasound' },
  endocrinology: { icon: 'thyroid', booking: 'Ендокринолога', doctorTag: 'endocrinology' },
  rheumatology: { icon: 'joint', booking: 'Ревматолога', doctorTag: 'rheumatology' },
  urology: { icon: 'kidney', booking: 'Уролога', doctorTag: null },
};

export const tagLabels = {
  ultrasound: 'УЗД',
  gynecology: 'Акушер-гінеколог',
  genetics: 'Генетик',
  rheumatology: 'Ревматолог',
  endocrinology: 'Ендокринолог',
};

// Price rows (from the clinic price list) relevant to each service page.
export const servicePriceMatch = {
  '/folikulometriia-u-lvovi/': /Фолікулометрія/,
  '/services/ultrazvukova-diagnostyka/uzd-molochnykh-zaloz/': /грудних залоз/,
  '/services/ultrazvukova-diagnostyka/uzd-shchytovydnoi-zalozy/': /щитовидної/,
  '/services/ultrazvukova-diagnostyka/uzd-v-hinekolohii/': /жіночих статевих органів|Комплексне гінекологічне/,
  '/uzd-prostaty-peredmikhurovoi-zalozy-u-lvovi/': /простати/,
  '/services/ultrazvukova-diagnostyka/uzd-v-urolohii/': /нирок|сечового міхура|калитки/,
  '/services/ultrazvukova-diagnostyka/uzd-vnutrishnikh-orhaniv-vazhlyvyj-napriam-diialnosti-tsentru-zdorov-ia-rodyny/': /^Ультразвукова діагностика (органів черевної|печінки|наднирників|нирок)|лімфатичних/,
  '/services/uzd-dytyny-nejrosonohrafiia-kulshovi-suhloby-kolinni-suhloby/': /Нейросонографія|черевної порожнини дитини/,
  '/services/ultrazvukova-diagnostyka/': /^Ультразвукова діагностика органів черевної|щитовидної залози$|грудних залоз|Комплексне гінекологічне|плода експертне\(11|плода експертне \(18-40 тижнів\)\s*з/,
  '/doplerometriia-pry-vahitnosti/': /Доплерометрія/,
  '/services/ultrazvukova-diagnostyka/biofizychnyj-profil-plodu/': /Біофізичний/,
  '/services/tservikometriia-uzd-shyjky-matky-pry-vahitnosti/': /Цервікометрія/,
  '/kardiotokohrafiia-plodu-kth/': /Кардіотокографія/,
  '/services/uzd-skryninh-tretoho-trymestru/': /18-40 тижнів/,
  '/diahnostyka-vahitnosti/': /до 10 тижнів/,
  '/services/vedennia-vahitnosti/': /перед постановкою|Постановка на облік|Патронаж|декретної|Кардіотокографія/,
  '/services/konsultatsiya-ginekologa/vedennia-vahitnosti/': /перед постановкою|Постановка на облік|Патронаж|декретної/,
  '/services/konsultatsiya-genetyka/': /Консультація лікаря – генетика/,
  '/services/medyko-henetychna-konsultatsiia/': /Консультація лікаря – генетика|Каріотипування плоду$/,
  '/services/prenatalna-diahnostyka/': /Інвазивна|Каріотипування|FISH|Неінвазивна|Ді-Джорджі|резус|муковісцидозу|СМА|Дюшенна/,
  '/amniotsentez/': /Інвазивна|Каріотипування|FISH –/,
  '/services/biopsiia-khorionu/': /Інвазивна|Каріотипування|FISH –/,
  '/services/konsultatsiya-genetyka/planuvannia-vahitnosti/': /Консультація лікаря – генетика|Первинна консультація$/,
  '/services/revmatolog/': /ревматолога/,
  '/likuvannia-revmatoidnoho-artrytu/': /ревматолога/,
  '/likuvannia-reaktyvnoho-artrytu/': /ревматолога/,
  '/likuvannia-osteoartrozu/': /ревматолога/,
  '/konsultatsiia-endokrynoloha/': /ендокринолога/,
  '/services/konsultatsiya-ginekologa/kolposkopiia/': /кольпоскопія/i,
  '/services/konsultatsiya-ginekologa/biopsiia-shyjky-matky/': /Біопсія шийки/,
  '/2000-2/': /ПАП-тест|рідинна цитологія \(C002\)/i,
  '/services/vvedennia-ta-vydalennia-spirali-u-lvovi/': /спіралі/,
  '/services/lazerne-vydalennia-kondylom/': /кондилом/,
  '/services/konsultatsiya-ginekologa/profilaktychnyj-ohliad-v-hinekoloha/': /Консультація гінеколога\+огляд|Огляд гінеколога на кріслі|Пакет №1:|Пакет №7|Пакет №9/,
  '/likuvannia-dysplazii-shyjky-matky/': /Лазерне лікування патології шийки|Біопсія шийки матки з вишкрібанням стінок цервікального каналу$/,
  '/likuvannia-virusu-papilomy-liudyny/': /ВПЛ \(14|ВПЛ 28|Пакет №3/,
  '/likuvannia-zakhvoriuvan-shcho-peredaiutsia-statevym-shliakhom/': /ІПСШ/,
  '/likuvannia-bakterialnoho-vahinozu/': /Пакет №5|Пакет №8/,
  '/likuvannia-kolpitu/': /Пакет №5|Пакет №8/,
  '/likuvannia-endometriozu/': /^Первинна консультація$|Комплексне гінекологічне/,
  '/likuvannia-kisty-iaiechnyka/': /^Первинна консультація$|Комплексне гінекологічне/,
  '/likuvannia-porushennia-menstrualnoho-tsyklu/': /^Первинна консультація$|Комплексне гінекологічне/,
};

// Key prices on the home page (exact names from the price list)
export const homePrices = [
  'Консультація лікаря – генетика',
  'Первинна консультація',
  'Ультразвукове обстеження плода експертне(11 — 17 тижнів)',
  'Ультразвукове обстеження плода експертне (18-40 тижнів) з доплерометрією',
  'Комплексне гінекологічне ультразвукове обстеження (трансабдомінально та трансвагінально)',
  'Ультразвукова діагностика щитовидної залози',
  'Консультація лікаря – ревматолога',
  'Консультація лікаря – ендокринолога',
];
