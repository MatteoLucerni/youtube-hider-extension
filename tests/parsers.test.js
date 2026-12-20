'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
  extractVideoIdFromHref,
  extractViewCount,
  extractUploadAgeDays,
  resolveUploadAgeFromSpans,
  parseWatchProgressCache,
  isPastStreamDateText,
  findPastStreamSpan,
} = require('../content/parsers.js');

// resolveUploadAgeFromSpans reads span.textContent, so plain objects suffice.
const spans = (...texts) => texts.map(textContent => ({ textContent }));

// Helper: extractViewCount returns { views, confidence } on success, or NaN.
function views(text) {
  const result = extractViewCount(text);
  return result && typeof result === 'object' ? result.views : result;
}

test('regression: full-form counts must not be read as decimals (the reported bug)', () => {
  // Locale with "." as thousands separator (DE/IT/ES/PT-BR...).
  assert.equal(views('98.756 visualizzazioni'), 98756);
  assert.equal(views('1.234 Aufrufe'), 1234);
  assert.equal(views('99.999'), 99999);
  // Locale with "," as thousands separator (e.g. English full numbers).
  assert.equal(views('98,756 views'), 98756);
  assert.equal(views('1,234 views'), 1234);
});

test('with a 100-view threshold, a 98k video is no longer hidden', () => {
  const THRESHOLD = 100;
  // Hiding condition in filters.js is `views < threshold`.
  assert.ok(views('98.756 visualizzazioni') >= THRESHOLD);
  assert.ok(views('98,756 views') >= THRESHOLD);
});

test('regression: Japanese full-form view counts use the exact YouTube label', () => {
  assert.equal(views('1526 回視聴'), 1526);
  assert.equal(views('9,999 回視聴'), 9999);
  assert.equal(views('10,000 回視聴'), 10000);
  assert.equal(views('1万 回視聴'), 10000);
  assert.equal(views('9.5万 回視聴'), 95000);

  assert.ok(Number.isNaN(views('1526 日前')));
  assert.ok(Number.isNaN(views('1526 コメント')));
});

test('with a 10k-view threshold, Japanese full-form counts filter correctly', () => {
  const THRESHOLD = 10000;
  assert.ok(views('1526 回視聴') < THRESHOLD);
  assert.ok(views('9.5万 回視聴') >= THRESHOLD);
});

test('abbreviated formats keep working (must not regress)', () => {
  assert.equal(views('98K views'), 98000);
  assert.equal(views('1.2M views'), 1200000);
  assert.equal(views('1.5K'), 1500);
  assert.equal(views('1,2 Mn'), 1200000); // comma-decimal abbreviation
  assert.equal(views('3B views'), 3000000000);
});

test('multiple grouping separators', () => {
  assert.equal(views('1.234.567'), 1234567); // dot grouping
  assert.equal(views('1,234,567'), 1234567); // comma grouping
  assert.equal(views('1 234 567 views'), 1234567); // space grouping
});

test('small numbers and edge cases', () => {
  assert.equal(views('847 views'), 847);
  assert.equal(views('100'), 100);
  assert.equal(views('0 views'), 0);
  assert.ok(Number.isNaN(views('no digits here')));
});

test('upload-age: valid relative dates across languages (must not regress)', () => {
  assert.equal(extractUploadAgeDays('2 days ago'), 2);
  assert.equal(extractUploadAgeDays('3 weeks ago'), 21);
  assert.equal(extractUploadAgeDays('vor 2 Tagen'), 2);
  assert.equal(extractUploadAgeDays('il y a 3 jours'), 3);
  assert.equal(extractUploadAgeDays('hace 5 días'), 5);
  assert.equal(extractUploadAgeDays('2 giorni fa'), 2);
  assert.equal(extractUploadAgeDays('2일 전'), 2);
  assert.equal(extractUploadAgeDays('2 日前'), 2);
  assert.equal(extractUploadAgeDays('2 дня назад'), 2);
  assert.equal(extractUploadAgeDays('2 dias atrás'), 2);
  assert.equal(extractUploadAgeDays('Streamed 2 days ago'), 2);
  // Spanish/Portuguese plural "minutos" must be recognized like English plural.
  assert.equal(extractUploadAgeDays('hace 5 minutos'), extractUploadAgeDays('5 minutes ago'));
  assert.equal(extractUploadAgeDays('há 5 minutos'), extractUploadAgeDays('5 minutes ago'));
});

test('upload-age: non-date text is not read as an age (the contamination bug)', () => {
  // Channel/title names with <number><unit> patterns.
  assert.ok(Number.isNaN(extractUploadAgeDays('5-Minute Crafts')));
  assert.ok(Number.isNaN(extractUploadAgeDays('7-Second Riddles')));
  assert.ok(Number.isNaN(extractUploadAgeDays('5 Minute Crafts KIDS')));
  // View counts must not be read as dates either.
  assert.ok(Number.isNaN(extractUploadAgeDays('1.2M views')));
  assert.ok(Number.isNaN(extractUploadAgeDays('8,3K visualizzazioni')));
  assert.ok(Number.isNaN(extractUploadAgeDays('98,756 views')));
});

test('upload-age: abbreviated units used in the new YouTube UI (regression for #50)', () => {
  // Single-letter and short abbreviations that YouTube now uses on desktop/mobile.
  assert.equal(extractUploadAgeDays('7y ago'), 365 * 7);
  assert.equal(extractUploadAgeDays('11y ago'), 365 * 11);
  assert.equal(extractUploadAgeDays('1y ago'), 365);
  assert.equal(extractUploadAgeDays('6yr ago'), 365 * 6);
  assert.equal(extractUploadAgeDays('3yrs ago'), 365 * 3);
  assert.equal(extractUploadAgeDays('3mo ago'), 90);
  assert.equal(extractUploadAgeDays('4mos ago'), 120);
  assert.equal(extractUploadAgeDays('2wk ago'), 14);
  assert.equal(extractUploadAgeDays('3w ago'), 21);
  assert.equal(extractUploadAgeDays('5d ago'), 5);
  assert.equal(extractUploadAgeDays('12hr ago'), 0.5);
  assert.equal(extractUploadAgeDays('2h ago'), 2 / 24);

  // Channel names that use the same short letters must NOT be parsed as ages,
  // because a real date span ends with "ago" (or an equivalent marker).
  assert.ok(Number.isNaN(extractUploadAgeDays('3d Printing Tips')));
  assert.ok(Number.isNaN(extractUploadAgeDays('3y Fest')));
});

test('regression: compact upload dates in the lockup metadata row, read through the page locale', () => {
  const cases = [
    ['it-IT', '13 gg fa', 13],
    ['it-IT', '2 sett. fa', 14],
    ['it-IT', '1 g fa', 1],
    ['it-IT', '34 min fa', 34 / 1440],
    ['it-IT', 'Trasmesso in streaming 2 h fa', 2 / 24],
    ['de-DE', 'vor 2 Std.', 2 / 24],
    ['fr-FR', 'il y a 3 sem.', 21],
    ['es-ES', 'hace 2 m', 60],
    ['ru-RU', '39 мин. назад', 39 / 1440],
    ['ru-RU', '1 ч назад', 1 / 24],
    ['tr-TR', '1 sa. önce', 1 / 24],
    ['hu-HU', '12 napja', 12],
    ['id-ID', '12 h lalu', 12],
    ['sw-TZ', 'saa 2 zilizopita', 2 / 24],
    ['he-IL', 'לפני שעתיים (2)', 2 / 24],
    ['pl-PL', '1 godz. temu', 1 / 24],
    ['vi-VN', '38 phút trước', 38 / 1440],
    ['th-TH', '1 ชม. ที่แล้ว', 1 / 24],
  ];
  for (const [locale, text, expected] of cases) {
    assert.equal(extractUploadAgeDays(text, locale), expected, `${locale} ${text}`);
  }
});

test('regression: the same abbreviation means a different unit in a different locale', () => {
  assert.equal(extractUploadAgeDays('1 h fa', 'it-IT'), 1 / 24);
  assert.equal(extractUploadAgeDays('1 h lalu', 'id-ID'), 1);
  assert.equal(extractUploadAgeDays('hace 1 m', 'es-ES'), 30);
});

test('regression: Arabic writes counts of one and two without digits', () => {
  assert.equal(extractUploadAgeDays('قبل ساعتين', 'ar'), 2 / 24);
  assert.equal(extractUploadAgeDays('قبل سنتين', 'ar'), 730);
});

test('regression: lockup row resolves the date with the page locale', () => {
  assert.equal(
    resolveUploadAgeFromSpans(spans('Barbascura X', 'e Barbascura eXtra', '996K', '2 sett. fa'), 'it-IT').ageDays,
    14,
  );
});

test('upload-age: a locale table never turns non-date text into an age', () => {
  assert.ok(Number.isNaN(extractUploadAgeDays('5-Minute Crafts', 'en')));
  assert.ok(Number.isNaN(extractUploadAgeDays('3d Printing Tips', 'en')));
  assert.ok(Number.isNaN(extractUploadAgeDays('3 settings', 'it-IT')));
  assert.ok(Number.isNaN(extractUploadAgeDays('8,3K visualizzazioni', 'it-IT')));
});

test('upload-age: without a matching locale the original parser still applies', () => {
  assert.equal(extractUploadAgeDays('2 days ago', ''), 2);
  assert.equal(extractUploadAgeDays('2 giorni fa', 'xx-XX'), 2);
  assert.equal(extractUploadAgeDays('2 days ago', 'en'), 2);
});

test('regression: compact view counts in the lockup metadata row, read through the page locale', () => {
  const cases = [
    ['pl-PL', '1,3 tys.', 1300],
    ['cs-CZ', '1,2 tis.', 1200],
    ['ar', '1.3 ألف', 1300],
    ['hi-IN', '1.5 लाख', 150000],
    ['sw-TZ', 'elfu 1.3', 1300],
    ['he-IL', '‫1.3K‏‬', 1300],
    ['ja-JP', '3.9万', 39000],
    ['it-IT', '1,3K', 1300],
  ];
  for (const [locale, text, expected] of cases) {
    const result = extractViewCount(text, locale);
    assert.equal(result.views, expected, `${locale} ${text}`);
    assert.equal(result.confidence, 'high', `${locale} ${text}`);
  }
});

test('regression: compact view suffixes that the original parser misread', () => {
  assert.equal(extractViewCount('1,3 B', 'tr-TR').views, 1300);
  assert.equal(extractViewCount('1,3 N', 'vi-VN').views, 1300);
  assert.equal(extractViewCount('1,3 E', 'hu-HU').views, 1300);
  assert.equal(extractViewCount('1,3 ming', 'uz-Latn-UZ').views, 1300);
});

test('upload-age: resolving spans prefers the real date (last valid)', () => {
  // Channel name first, real date last → date wins.
  assert.equal(
    resolveUploadAgeFromSpans(spans('5-Minute Crafts', '1.2M views', '2 years ago')).ageDays,
    730,
  );
  // "60 Minutes" parses as an age on its own, but the later date overrides it.
  assert.equal(
    resolveUploadAgeFromSpans(spans('60 Minutes', '1M views', '3 days ago')).ageDays,
    3,
  );
  // Single concatenated span: split on separators pairs the right number+unit.
  assert.equal(
    resolveUploadAgeFromSpans(spans('Canale • 1.2M views • 2 years ago')).ageDays,
    730,
  );
});

test('regression: full view counts in the locales YouTube does not write in Latin script', () => {
  const cases = [
    ['am', '220 ዕይታዎች', 220],
    ['ar', '36 مشاهدة', 36],
    ['ar', '9,704 مشاهدات', 9704],
    ['as', '28টা ভিউ', 28],
    ['be', '1741 прагляд', 1741],
    ['be', '28 праглядаў', 28],
    ['be', '9002 прагляды', 9002],
    ['bg', '36 показвания', 36],
    ['bn', '104টি ভিউ', 104],
    ['el', '36 προβολές', 36],
    ['fa', '\u200f36 بازدید', 36],
    ['gu', '182 જોવાયાની સંખ્યા', 182],
    ['hi', '36 व्यू', 36],
    ['hy', '44 դիտում', 44],
    ['id', '235 x ditonton', 235],
    ['iw', '36 צפיות', 36],
    ['ka', '337 ნახვა', 337],
    ['kk', '239 рет көрілді', 239],
    ['km', 'ចំនួនមើល 553', 553],
    ['kn', '239 ವೀಕ್ಷಣೆಗಳು', 239],
    ['ko', '조회수 36회', 36],
    ['ky', '28 жолу көрүлдү', 28],
    ['lo', 'ຍອດເບິ່ງ 686 ເທື່ອ', 686],
    ['mk', '36 прегледи', 36],
    ['ml', '21 കാഴ്‌ച', 21],
    ['mn', '380 үзэлт', 380],
    ['mr', '235 व्ह्यू', 235],
    ['my', 'ကြည့်ရှုမှု 104', 104],
    ['ne', '36 भ्यु', 36],
    ['or', '28ଟି\u00a0ଭ୍ୟୁ', 28],
    ['pa', '337 ਵਾਰ ਦੇਖਿਆ', 337],
    ['ro', '36 de vizionări', 36],
    ['ru', '64 просмотра', 64],
    ['ru', '36 просмотров', 36],
    ['ru', '102\u00a0991 просмотр', 102991],
    ['si', 'බැලීම් 10', 10],
    ['sr', '36 прегледа', 36],
    ['sr', '691.701 преглед', 691701],
    ['sw', 'Kutazamwa:\n36', 36],
    ['ta', '29 பார்வைகள்', 29],
    ['te', '28 వీక్షణలు', 28],
    ['th', 'การดู 104 ครั้ง', 104],
    ['uk', '36 переглядів', 36],
    ['uk', '1\u00a0193 перегляди', 1193],
    ['uk', '439\u00a0491 перегляд', 439491],
    ['ur', '337 ملاحظات', 337],
    ['vi', '36 lượt xem', 36],
    ['zh-CN', '36次观看', 36],
    ['zh-HK', '收看次數：36 次', 36],
    ['zh-TW', '觀看次數：36次', 36],
  ];

  for (const [locale, text, expected] of cases) {
    assert.equal(views(text), expected, locale + ': ' + text);
  }
});

test('regression: localized upload dates are never read as a view count', () => {
  const rejected = [
    ['ru', '1 год назад'],
    ['ru', '2 дня назад'],
    ['uk', '1 рік тому'],
    ['uk', '4 дні тому'],
    ['ja', '1 年前'],
    ['ja', '2 日前'],
    ['ko', '1년 전'],
    ['ko', '1일 전'],
    ['zh-CN', '1年前'],
    ['zh-CN', '3周前'],
    ['zh-TW', '1 年前'],
    ['zh-TW', '2 天前'],
    ['th', '1 ปีที่แล้ว'],
    ['th', '2 วันที่ผ่านมา'],
    ['ar', 'قبل 11 سنة'],
    ['ar', 'قبل 3 أشهر'],
    ['iw', 'לפני 3 ימים'],
    ['iw', 'לפני 3 שנים'],
    ['hi', '1 माह पहले'],
    ['hi', '4 दिन पहले'],
    ['el', 'πριν από 2 έτη'],
    ['el', 'πριν από 1 έτος'],
    ['vi', '1 năm trước'],
    ['vi', '14 giờ trước'],
    ['id', '2 jam yang lalu'],
    ['id', '2 hari yang lalu'],
    ['ro', 'acum 1 an'],
    ['ro', 'acum 1 zi'],
    ['fa', '1 روز پیش'],
    ['fa', '1 سال پیش'],
    ['sr', 'пре 1 дана'],
    ['sr', 'пре 7 сати'],
    ['bg', 'преди 1 ден'],
    ['bg', 'преди 2 дни'],
  ];

  for (const [locale, text] of rejected) {
    assert.ok(Number.isNaN(views(text)), locale + ': ' + text);
  }
});

test('extractVideoIdFromHref: reads the id from real search result links (2026-10-31, /results?search_query=lofi+mix)', () => {
  assert.equal(extractVideoIdFromHref('/watch?v=1Tl2FtV06qo&pp=ygUIbG9maSBtaXg%3D'), '1Tl2FtV06qo');
  assert.equal(
    extractVideoIdFromHref('/watch?v=-zWP3XVLvJU&pp=YAHIAQHwAQG6AwIYAqIGFQGodqkzc-vlJnFFGIegMstlnAN5LpAHAg%3D%3D'),
    '-zWP3XVLvJU',
  );
  assert.equal(extractVideoIdFromHref('/watch?v=1Tl2FtV06qo'), '1Tl2FtV06qo');
  assert.equal(extractVideoIdFromHref('/shorts/l9plo_h4fMQ'), 'l9plo_h4fMQ');
  assert.equal(extractVideoIdFromHref('https://www.youtube.com/watch?v=1Tl2FtV06qo&t=42s'), '1Tl2FtV06qo');
  assert.equal(extractVideoIdFromHref('https://m.youtube.com/shorts/l9plo_h4fMQ'), 'l9plo_h4fMQ');
});

test('extractVideoIdFromHref: a Mix link is not a single video (2026-10-31, /results?search_query=lofi+mix)', () => {
  assert.equal(
    extractVideoIdFromHref('/watch?v=1J4a9cT2lkw&list=RD1J4a9cT2lkw&start_radio=1&pp=ygUIbG9maSBtaXigBwE%3D'),
    null,
  );
});

test('extractVideoIdFromHref: rejects links that do not point to one video (2026-10-31, /results?search_query=lofi+mix)', () => {
  assert.equal(extractVideoIdFromHref('/@LofiShop24h'), null);
  assert.equal(extractVideoIdFromHref('/watch?v=RDATfcbG9maQ'), null);
  assert.equal(extractVideoIdFromHref(''), null);
  assert.equal(extractVideoIdFromHref(null), null);
});

test('parseWatchProgressCache: keeps the watched percentages page-bridge.js publishes (2026-12-11, startPercent 26 on Home, percentDurationWatched 72 on /results)', () => {
  assert.deepEqual(
    parseWatchProgressCache('{"DxLLvVy_Sn8":26,"fomI1hQJmgI":72}'),
    { DxLLvVy_Sn8: 26, fomI1hQJmgI: 72 },
  );
});

test('parseWatchProgressCache: drops playlist ids, zero, non-numeric and malformed values', () => {
  assert.deepEqual(
    parseWatchProgressCache('{"PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG":50,"DxLLvVy_Sn8":0,"fomI1hQJmgI":"72","RLv6Hl67I7Y":140}'),
    { RLv6Hl67I7Y: 100 },
  );
  assert.deepEqual(parseWatchProgressCache('not json'), {});
  assert.deepEqual(parseWatchProgressCache('["DxLLvVy_Sn8"]'), {});
  assert.deepEqual(parseWatchProgressCache(null), {});
});

const PAST_STREAM_CASES = [
    ['af-ZA', 'Gestroom 3 dae gelede', 'Gestroom 3 md. gelede', '1 dag gelede'],
    ['az-Latn-AZ', 'Yayım vaxtı: 3 gün əvvəl', 'Yayım vaxtı: 3 ay əvvəl', '10 gün əvvəl'],
    ['id-ID', 'Streaming 1 jam lalu', 'Streaming 1 thn lalu', '1 h lalu'],
    ['ms-MY', 'Distrim pada 1 jam lalu', 'Distrim pada 3 bln lalu', '1 hari lalu'],
    ['bs-Latn-BA', 'Preneseno prije 4 dana', 'Preneseno prije 3 mj.', 'prije 10 dana'],
    ['ca-ES', 'Emès fa 3 dies', 'Emès fa 3 mesos', 'fa 1 dia'],
    ['cs-CZ', 'Vysíláno před 1 h', 'Vysíláno před 3 měs.', 'před 6 dny'],
    ['da-DK', 'Blev streamet 1 time siden', 'Blev streamet 1 år siden', '6 dage siden'],
    ['de-DE', 'vor 1 Std. gestreamt', 'vor 3\u00a0Monaten gestreamt', 'vor 6 Tagen'],
    ['et-EE', 'Otseülekanne toimus 3 p eest', 'Otseülekanne toimus 3 kuu eest', '6 p eest'],
    ['en-GB', 'Streamed 1 hr ago', 'Streamed 3 mo ago', '6 days ago'],
    ['en', 'Streamed 1h ago', 'Streamed 3mo ago', '6d ago'],
    ['es-ES', 'Emitido hace 1 h', 'Emitido hace 3 m', 'hace 10 d'],
    ['es-419', 'Transmitido hace 1 h', 'Transmitido hace 3 m', 'hace 10 días'],
    ['eu-ES', 'duela 3 egun igorri zen zuzenean', 'duela 3 hilabete igorri zen zuzenean', 'duela 6 egun'],
    ['fil-PH', 'Nai-stream 1 oras ang nakalipas', 'Nai-stream 3 buwan ang nakalipas', '6 (na) araw ang nakalipas'],
    ['fr-FR', 'Diffusé il y a 3\u00a0j', 'Diffusé il y a 3 m.', 'il y a 6\u00a0j'],
    ['gl-ES', 'Emitiuse hai 3 días', 'Emitiuse hai 3 meses', 'hai 6 días'],
    ['hr-HR', 'Vrijeme streaminga: prije 3 dana', 'Vrijeme streaminga: prije 3 mj.', 'prije 6 dana'],
    ['zu-ZA', 'Kusakazwe 3 izinsuku ezedlule', 'Kusakazwe 3 izinyanga ezedlule', '6 izinsuku ezedlule'],
    ['is-IS', 'Streymt fyrir 3 dögum', 'Streymt fyrir 3 mán.', 'fyrir 6 dögum'],
    ['it-IT', 'Trasmesso in streaming 1 h fa', 'Trasmesso in streaming 3 mesi fa', '10 gg fa'],
    ['sw-TZ', 'Ilitiririshwa siku 4 zilizopita', 'Ilitiririshwa miezi 3 iliyopita', 'siku 6 zilizopita'],
    ['lv-LV', 'Straumēts: pirms 4 d.', 'Straumēts: pirms 3 mēn.', 'pirms 6 d.'],
    ['lt-LT', 'Perduota srautu prieš 4 d.', 'Perduota srautu prieš 3 mėn.', 'prieš 6 d.'],
    ['hu-HU', 'Streamelve 4 napja', 'Streamelve 3 hónappal ezelőtt', '6 napja'],
    ['nl-NL', 'Gestreamd: 1 uur geleden', 'Gestreamd: 3 maanden geleden', '6 dgn geleden'],
    ['nb-NO', 'Strømmet for 1 t siden', 'Strømmet for 3 md. siden', 'for 1 d. siden'],
    ['uz-Latn-UZ', 'Translatsiya 3 kun oldin tugagan', 'Translatsiya 3 oy oldin tugagan', '6 kun oldin'],
    ['pl-PL', 'Transmisja odbyła się 1 godz. temu', 'Transmisja odbyła się 3 mies. temu', '6 dni temu'],
    ['pt-PT', 'Transmitido há 3 dias', 'Transmitido há 3 meses', 'há 6 dias'],
    ['pt-BR', 'Transmitido há 1 h', 'Transmitido há 3 meses', 'há 6 dias'],
    ['ro-RO', 'Transmis live acum 1 h', 'Transmis live acum 3 luni', 'acum 6 zile'],
    ['sq-AL', 'Transmetuar 3 ditë më parë', 'Transmetuar 3 muaj më parë', '6 ditë më parë'],
    ['sk-SK', 'Streamované pred 4 d.', 'Streamované pred 3 mes.', 'pred 6 d.'],
    ['sl-SI', 'Pretočno predvajano pred 3 dnevi', 'Pretočno predvajano pred 3 mes.', 'pred 6 dnevi'],
    ['sr-Latn-RS', 'Strimovano: pre 3 d.', 'Strimovano: pre 3 god.', 'pre 10 d.'],
    ['fi-FI', 'Striimattu 3 pv sitten', 'Striimattu 1 v sitten', '6 pv sitten'],
    ['sv-SE', 'Streamat för 1 tim sedan', 'Streamat för 3 mån. sen', 'för\u00a06\u00a0d sedan'],
    ['vi-VN', 'Phát trực tiếp 1 giờ trước', 'Phát trực tiếp 3 tháng trước', '6 ngày trước'],
    ['tr-TR', '3 gün önce yayınlandı', '3 ay önce yayınlandı', '6 gün önce'],
    ['be-BY', 'Трансляцыя адбывалася 3 дні таму', 'Трансляцыя адбывалася 3 мес. таму', '10 дзён таму'],
    ['bg-BG', 'Предавано поточно преди 3 дни', 'Предавано поточно преди 3 м.', 'преди 6 дни'],
    ['ky-KG', '3 күн мурун көрсөтүлдү', '3 ай мурун көрсөтүлдү', '6 күн мурун'],
    ['kk-KZ', 'Көрсетілген уақыты: 3 күн бұрын', 'Көрсетілген уақыты: 3 ай бұрын', '10 күн бұрын'],
    ['mk-MK', 'Стримувано пред 3 дена', 'Стримувано пред 3 месеци', 'пред 6 дена'],
    ['mn-MN', '1 ц өмнө дамжууллаа', '3 сарын өмнө дамжууллаа', '6 өдрийн өмнө'],
    ['ru-RU', 'Трансляция закончилась 1 ч назад', 'Трансляция закончилась 3 мес. назад', '10 дн. назад'],
    ['sr-Cyrl-RS', 'Стримовано: пре 3 д.', 'Стримовано: пре 1 год.', 'пре 6 д.'],
    ['uk-UA', 'Трансляція відбулася 3 дн. тому', 'Трансляція відбулася 3 міс. тому', '6 дн. тому'],
    ['el-GR', 'Μεταδόθηκε πριν από 4 ημ.', 'Μεταδόθηκε πριν από 3 μήνες', 'πριν από 6 ημ.'],
    ['hy-AM', 'Հեռարձակումն ավարտվել է 3 օր առաջ', 'Հեռարձակումն ավարտվել է 3 ամիս առաջ', '6 օր առաջ'],
    ['he-IL', 'שודר לפני 3 ימים', 'שודר לפני 3 חודשים', 'לפני 6 ימים'],
    ['ur-PK', 'سلسلہ بندی کا وقت 3 دن پہلے', 'سلسلہ بندی کا وقت 3 ماہ قبل', '6 دن پہلے'],
    ['ar', 'تم البث قبل ساعة واحدة', 'تم البث خلال 3 أشهر', 'قبل 10 أيام'],
    ['fa-IR', 'پخش جریانی 4 روز پیش انجام شد', 'پخش جریانی 3 ماه پیش انجام شد', '6 روز پیش'],
    ['ne-NP', '3 दिन पहिले स्ट्रिम गरिएको', '3 महिना पहिले स्ट्रिम गरिएको', '6 दिन पहिले'],
    ['mr-IN', '3 दिवसांपूर्वी वाजता प्रवाहित केला', '3 महिन्यांपूर्वी वाजता प्रवाहित केला', '6 दिवसांपूर्वी'],
    ['hi-IN', '1 घं॰ पहले स्ट्रीम किया गया', '3 माह पहले स्ट्रीम किया गया', '6 दिन पहले'],
    ['as-IN', '3 দিন পূৰ্বেত ষ্ট্ৰীম কৰা হৈছিল', '3 মাহ পূৰ্বেত ষ্ট্ৰীম কৰা হৈছিল', '6 দিন পূৰ্বে'],
    ['bn-BD', '4 দিন আগে এ স্ট্রীম হয়েছে', '3 মাস আগে এ স্ট্রীম হয়েছে', '6 দিন আগে'],
    ['pa-Guru-IN', '3 ਦਿਨ ਪਹਿਲਾਂ ਸਟ੍ਰੀਮ ਕੀਤਾ ਗਿਆ', '3 ਮਹੀਨੇ ਪਹਿਲਾਂ ਸਟ੍ਰੀਮ ਕੀਤਾ ਗਿਆ', '6 ਦਿਨ ਪਹਿਲਾਂ'],
    ['gu-IN', '3 દિવસ પહેલાં સ્ટ્રીમ કરાયેલો', '3 મહિના પહેલાં સ્ટ્રીમ કરાયેલો', '6 દિવસ પહેલાં'],
    ['or-IN', '3 ଦିନ ପୂର୍ବେରେ ଷ୍ଟ୍ରିମ୍ ହେଉଛି', '3 ମା. ପୂର୍ବେରେ ଷ୍ଟ୍ରିମ୍ ହେଉଛି', '6 ଦିନ ପୂର୍ବେ'],
    ['ta-IN', 'ஸ்ட்ரீம் செய்யப்பட்டது: 3 நாட்களுக்கு முன்', 'ஸ்ட்ரீம் செய்யப்பட்டது: 3 மாத. முன்', '6 நாட்களுக்கு முன்'],
    ['te-IN', '3 రోజుల క్రితం స్ట్రీమ్ అయ్యింది', '3 నెలల క్రితం స్ట్రీమ్ అయ్యింది', '6 రోజుల క్రితం'],
    ['kn-IN', '3 ದಿನಗಳ ಹಿಂದೆ ಸ್ಟ್ರೀಮ್ ಮಾಡಲಾಗಿದೆ', '3 ತಿಂಗಳುಗಳ ಹಿಂದೆ ಸ್ಟ್ರೀಮ್ ಮಾಡಲಾಗಿದೆ', '6 ದಿನಗಳ ಹಿಂದೆ'],
    ['ml-IN', '3 ദിവസം മുമ്പ് സ്\u200cട്രീം ചെയ്തു', '3 മാസം മുമ്പ് സ്\u200cട്രീം ചെയ്തു', '6 ദിവസം മുമ്പ്'],
    ['si-LK', 'ප්\u200dරවාහය කළේ දින 3කට පෙර', 'ප්\u200dරවාහය කළේ වසර 1කට පෙර', 'දින 6කට පෙර'],
    ['th-TH', 'สตรีมแล้วเมื่อ 1 ชม. ที่แล้ว', 'สตรีมแล้วเมื่อ 3 เดือนที่แล้ว', '6 วันที่แล้ว'],
    ['lo-LA', 'ຖ່າຍທອດເມື່ອ 3 ມື້ກ່ອນ', 'ຖ່າຍທອດເມື່ອ 3 ດ. ກ່ອນ', '6 ມື້ກ່ອນ'],
    ['my-MM', 'ပြီးခဲ့သည့် 3 ရက် က ထုတ်လွှင့်ခဲ့သည်', 'ပြီးခဲ့သည့် 3 လ က ထုတ်လွှင့်ခဲ့သည်', 'ပြီးခဲ့သည့် 6 ရက်'],
    ['ka-GE', 'სტრიმინგი შესრულდა 4 დღის წინ', 'სტრიმინგი შესრულდა 3 თვის წინ', '6 დღის წინ'],
    ['am-ET', 'የተለቀቀው ከ3 ቀኖች በፊት', 'የተለቀቀው ከ3 ወራት በፊት', 'ከ6 ቀኖች በፊት'],
    ['km-KH', 'បាន\u200bផ្សាយផ្ទាល់ 4 ថ្ងៃ\u200b\u200bមុន', 'បាន\u200bផ្សាយផ្ទាល់ 3 ខែមុន', '6 ថ្ងៃ\u200b\u200bមុន'],
    ['zh-Hans-CN', '直播时间：1小时前', '直播时间：3个月前', '6天前'],
    ['zh-Hant-TW', '直播時間：3 天前', '直播時間：3 個月前', '6 天前'],
    ['zh-Hant-HK', '4 日前曾經串流', '3 個月前曾經串流', '6 日前'],
    ['ja-JP', '3 日前 に配信済み', '3 か月前 に配信済み', '6 日前'],
    ['ko-KR', '스트리밍 시간: 3일 전', '스트리밍 시간: 3개월 전', '6일 전'],
];

test('past live streams are recognized in every interface language', () => {
  for (const [locale, recent, older, upload] of PAST_STREAM_CASES) {
    assert.equal(isPastStreamDateText(recent, locale), true, `${locale}: ${recent}`);
    assert.equal(isPastStreamDateText(older, locale), true, `${locale}: ${older}`);
    assert.equal(isPastStreamDateText(upload, locale), false, `${locale}: ${upload}`);
  }
});

test('a regular upload date never matches the past stream marker of any language', () => {
  for (const [, , , upload] of PAST_STREAM_CASES) {
    assert.equal(isPastStreamDateText(upload, 'xx'), false, upload);
  }
});

test('past live streams are recognized when the page locale has no table', () => {
  assert.equal(isPastStreamDateText('Streamed 3mo ago', ''), true);
  assert.equal(isPastStreamDateText('Trasmesso in streaming 1 h fa', 'xx-YY'), true);
  assert.equal(isPastStreamDateText('Transmitido hace 3 m', 'es-MX'), true);
});

test('only the date part of the metadata is checked for a past stream', () => {
  assert.equal(
    findPastStreamSpan(spans('Streamed Highlights', '1.5M views', '3mo ago'), 'en'),
    null,
  );
  assert.equal(findPastStreamSpan(spans('Streaming Bola', '3 bln lalu'), 'id-ID'), null);
  const metadata = spans('Linus Tech Tips', '1.5M views', 'Streamed 3mo ago');
  assert.equal(findPastStreamSpan(metadata, 'en'), metadata[2]);
  const byline = spans('Linus Tech Tips · 226K views · Streamed 1 day ago');
  assert.equal(findPastStreamSpan(byline, 'en'), byline[0]);
});

test('the bare marker without a date is not a past stream', () => {
  assert.equal(isPastStreamDateText('Streamed', 'en'), false);
  assert.equal(isPastStreamDateText('', 'en'), false);
});
