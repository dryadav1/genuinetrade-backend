const express = require('express');
const router = express.Router();
const RFQ = require('../models/RFQ');
const auth = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'buyer') return res.status(403).json({ error: 'Only buyers can send RFQs' });
  
  try {
    const rfq = new RFQ({
      buyer_id: req.user.id,
      product: req.body.product,
      quantity: req.body.quantity,
      details: req.body.details,
    });
    await rfq.save();
    res.status(201).json(rfq);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create RFQ' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    let rfqs;
    if (req.user.role === 'buyer') {
      rfqs = await RFQ.find({ buyer_id: req.user.id }).populate('buyer_id', 'name email');
    } else if (req.user.role === 'admin' || req.user.role === 'exporter') {
      // Exporters can see all pending RFQs in a real system this might be targeted
      rfqs = await RFQ.find().populate('buyer_id', 'name email');
    }
    res.json(rfqs);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:id/status', auth, async (req, res) => {
  if (req.user.role !== 'exporter' && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  
  try {
    const rfq = await RFQ.findById(req.params.id);
    if (!rfq) return res.status(404).json({ error: 'Not found' });
    
    rfq.status = req.body.status;
    await rfq.save();
    res.json(rfq);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
