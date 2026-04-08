const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    // Return all users (Usually for admin or search)
    if (req.user.role === 'admin') {
      const users = await User.find().select('-password');
      return res.json(users);
    }
    
    // For buyers searching exporters
    if (req.user.role === 'buyer') {
       const exporters = await User.find({ role: 'exporter' }).select('name email verification_status trust_level');
       // In real app, we'd join with ExporterProfile
       return res.json(exporters);
    }
    
    res.status(403).json({ error: 'Forbidden' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin advanced user update (Ban, Suspend, Verify, Edit)
router.patch('/admin-action/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  
  try {
    const { status, trust_level, is_suspended, is_banned, subscription_plan } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (status !== undefined) user.verification_status = status;
    if (trust_level !== undefined) user.trust_level = trust_level;
    if (is_suspended !== undefined) user.is_suspended = is_suspended;
    if (is_banned !== undefined) user.is_banned = is_banned;
    if (subscription_plan !== undefined) user.subscription_plan = subscription_plan;
    
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin exact delete
router.delete('/admin-action/:id', auth, async (req, res) => {
   if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
   try {
     await User.findByIdAndDelete(req.params.id);
     res.json({ success: true });
   } catch(e) {
     res.status(500).json({ error: 'Server error' });
   }
});

const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Document Upload (Cloudinary Cloud Storage Integration)
router.post('/upload-document', auth, async (req, res) => {
  try {
     const { document_type, file_data, file_name } = req.body;
     const user = await User.findById(req.user.id);
     if (!user) return res.status(404).json({ error: 'User not found' });
     
     // 🚀 Upload the Base64 String to Cloudinary directly!
     const uploadRes = await cloudinary.uploader.upload(file_data, {
        folder: 'genuinetrade_docs'
     });
     
     user.documents.push({
        document_type,
        file_data: uploadRes.secure_url, // Save the tiny URL string, NOT the Base64 string!
        file_name,
        status: 'Pending'
     });
     
     await user.save();
     res.json(user);
  } catch (error) {
     console.error("Cloudinary Integration Error:", error);
     res.status(500).json({ error: 'Upload to Cloud failed' });
  }
});

// Admin Document Verification
router.patch('/admin-document-action/:userId/:docId', auth, async (req, res) => {
   if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
   try {
      const { status } = req.body; // 'Approved' or 'Rejected'
      const user = await User.findById(req.params.userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      const doc = user.documents.id(req.params.docId);
      if(!doc) return res.status(404).json({ error: 'Doc not found' });
      
      doc.status = status;
      
      // Auto-trust integration: If all documents are approved and user isn't verified yet...
      if (status === 'Approved') {
         const allDocsApproved = user.documents.every(d => d.status === 'Approved');
         if (allDocsApproved) {
             user.verification_status = 'Verified';
             if (user.trust_level === 'New') user.trust_level = 'Verified';
         }
      }
      
      await user.save();
      res.json(user);
   } catch(e) {
      res.status(500).json({ error: 'Server error' });
   }
});

module.exports = router;
