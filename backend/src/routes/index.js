const express = require('express');
const authRoutes = require('./authRoutes');
const videoRoutes = require('./videoRoutes');
const userRoutes = require('./userRoutes');
const paymentRoutes = require('./paymentRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/videos', videoRoutes);
router.use('/users', userRoutes);
router.use('/payments', paymentRoutes);

module.exports = router;
