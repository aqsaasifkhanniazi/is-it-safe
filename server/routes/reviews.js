const express = require('express');
const Review = require('../models/Review');
const User = require('../models/User');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

router.get('/:reportId', async (req, res) => {
  try {
    const reviews = await Review.find({ report: req.params.reportId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    const { report, rating, comment } = req.body;
    if (!report || !rating) return res.status(400).json({ message: 'Rating zaroori hai' });
    const user = await User.findById(req.user.id);
    const review = await Review.create({
      report,
      user: req.user.id,
      userName: user ? user.name : '',
      rating,
      comment,
    });
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review nahi mila' });
    res.json({ message: 'Review delete ho gaya' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;