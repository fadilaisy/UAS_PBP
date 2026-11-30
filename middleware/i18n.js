// ============================================================
// middleware/i18n.js
// Language switcher Indonesia / Inggris.
// Bahasa yang dipilih disimpan di session. Di file tampilan (EJS)
// kita cukup menulis <%= t('menu.home') %> untuk menampilkan teks.
// ============================================================

const languages = {
  id: require('../lang/id.json'),
  en: require('../lang/en.json')
};

// Ambil teks berdasarkan "kunci", contoh: translate('id', 'menu.home')
// {nama} di dalam teks akan diganti dengan nilai dari params.
function translate(lang, key, params = {}) {
  const dict = languages[lang] || languages.id;
  const value = key.split('.').reduce((obj, k) => (obj ? obj[k] : undefined), dict);
  if (typeof value !== 'string') return key; // kalau belum diterjemahkan, tampilkan kuncinya
  return value.replace(/\{(\w+)\}/g, (_, p) => (params[p] !== undefined ? params[p] : ''));
}

function i18n(req, res, next) {
  const lang = req.session.lang || 'id';
  res.locals.lang = lang;
  res.locals.t = (key, params) => translate(lang, key, params);
  next();
}

module.exports = { i18n, translate };
