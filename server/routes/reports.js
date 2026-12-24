const express = require('express');
const Report = require('../models/Report');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');


const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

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
router.get('/stats/daynight', async (req, res) => {
  try {
    const reports = await Report.find();
    const score = { safe: 1, moderate: 0.5, unsafe: 0 };
    const calc = (time) => {
      const list = reports.filter((r) => r.timeOfDay === time);
      if (!list.length) return null;
      const total = list.reduce((s, r) => s + score[r.safetyLevel], 0);
      return Math.round((total / list.length) * 100);
    };
    res.json({ day: calc('day'), night: calc('night'), total: reports.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:id/verify', auth, admin, async (req, res) => {
  try {
    const r = await Report.findByIdAndUpdate(req.params.id, { verified: true }, { new: true });
    res.json(r);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, admin, async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;