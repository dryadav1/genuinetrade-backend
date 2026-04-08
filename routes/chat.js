const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const msg = new Message({
      sender_id: req.user.id,
      receiver_id: req.body.receiver_id,
      message: req.body.message
    });
    await msg.save();
    res.status(201).json(msg);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send msg' });
  }
});

router.get('/:peerId', auth, async (req, res) => {
  if (req.params.peerId === 'admin') return; // protect route collision
  try {
    const messages = await Message.find({
      $or: [
        { sender_id: req.user.id, receiver_id: req.params.peerId },
        { sender_id: req.params.peerId, receiver_id: req.user.id }
      ]
    }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});

router.get('/admin/all', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  try {
    const messages = await Message.find()
      .populate('sender_id', 'name email')
      .populate('receiver_id', 'name email')
      .sort({ timestamp: -1 })
      .limit(100);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});

module.exports = router;
