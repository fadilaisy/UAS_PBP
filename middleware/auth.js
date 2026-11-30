// ============================================================
// middleware/auth.js
// "Penjaga pintu" halaman: memastikan pengguna sudah login
// dan punya hak akses (role) yang sesuai.
// ============================================================

// Wajib login
function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', msg: res.locals.t('flash.loginFirst') };
    return res.redirect('/login');
  }
  next();
}

// Wajib role tertentu, contoh: requireRole('admin')
function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (req.session.user.role !== role) {
      return res.status(403).render('error', { title: '403', message: res.locals.t('error.forbidden') });
    }
    next();
  };
}

module.exports = { requireLogin, requireRole };
