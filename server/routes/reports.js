const express = require('express');
const Report = require('../models/Report');
const auth = require('../middleware/auth');

const router = express.Router();

// Sab reports (map ke liye)
router.get('/', async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Nayi report (login zaroori)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, safetyLevel, timeOfDay, lat, lng } = req.body;
    if (!title || !safetyLevel || !timeOfDay || lat == null || lng == null) {
      return res.status(400).json({ message: 'Zaroori fields missing hain' });
    }
    const report = await Report.create({
      user: req.user.id,
      title, description, category, safetyLevel, timeOfDay, lat, lng,
    });
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;