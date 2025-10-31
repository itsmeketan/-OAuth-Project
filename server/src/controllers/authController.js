export const status = (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    const { _id, name, email, provider, avatar, createdAt } = req.user || {};
    return res.json({ isAuthenticated: true, user: { _id, name, email, provider, avatar, createdAt } });
  }
  return res.json({ isAuthenticated: false, user: null });
};

export const logout = (req, res) => {
  // Passport 0.6 requires a callback for logout
  req.logout(function (err) {
    if (err) {
      return res.status(500).json({ message: 'Logout error', error: err.message });
    }
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      const redirect = process.env.CLIENT_URL || 'http://localhost:5173';
      res.redirect(redirect);
    });
  });
};
