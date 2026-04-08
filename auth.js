const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ExporterProfile = require('../models/ExporterProfile');
const BuyerProfile = require('../models/BuyerProfile');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretgenuine2026';

router.post('/signup', async (req, res) => {
  try {
    const { email, password, role, name, country, country_code, phone_number, hsn_code, product_category } = req.body;
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const mockOTP = Math.floor(100000 + Math.random() * 900000).toString(); // Generate 6-digit OTP
    console.log(`[SIMULATED SMS] Sending OTP ${mockOTP} to ${country_code} ${phone_number}`);
    
    const user = new User({ email, password: hashedPassword, role, name, country, country_code, phone_number, hsn_code, product_category, current_otp: mockOTP });
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user, message: 'OTP Sent successfully' });
  } catch (error) {
    console.error('Core Backend Error during Signup:', error);
    res.status(500).json({ error: error.message || 'Signup failed internally' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.is_banned) return res.status(403).json({ error: 'Account has been permanently banned.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    // Ensure OTP Verification
    if (user.role !== 'admin' && !user.phone_verified) {
       const mockOTP = Math.floor(100000 + Math.random() * 900000).toString();
       user.current_otp = mockOTP;
       await user.save();
       console.log(`[SIMULATED SMS] Re-sending OTP ${mockOTP} for login verification`);
       return res.status(403).json({ error: 'PHONE_NOT_VERIFIED', user_id: user._id });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({ token, user });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/verify-otp', async (req, res) => {
   try {
      const { user_id, otp } = req.body;
      const user = await User.findById(user_id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      if (user.current_otp !== otp) return res.status(400).json({ error: 'Invalid OTP Code' });
      
      user.phone_verified = true;
      user.current_otp = undefined; // clear
      await user.save();
      
      const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      res.status(200).json({ token, user });
   } catch(e) {
      res.status(500).json({ error: 'OTP Verification failed' });
   }
});

module.exports = router;
