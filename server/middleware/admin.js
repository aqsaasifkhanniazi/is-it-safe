const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    const me = await User.findById(req.user.id || req.user._id);
    if (!me || me.role !== 'admin') {
      return res.status(403).json({ message: 'Sirf admin ye kar sakta hai' });
    }
    next();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};