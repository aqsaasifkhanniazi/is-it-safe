const express = require('express');
const Review = require('../models/Review');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Kisi report ke saare reviews
router.get('/:reportId', async (req, res) => {
  try {
    const reviews = await Review.find({ report: req.params.reportId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Naya review (login zaroori)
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

module.exports = router;