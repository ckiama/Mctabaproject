const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const uploadToCloud = require('../config/cloudinary');
const optimizeImage = require('../utils/optimizeImage');

// Single file upload
router.post('/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

  res.json({
    message: 'Avatar uploaded successfully',
    file: {
      originalName: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      url: fileUrl,
    }
  });
});

// Multiple file upload (up to 5 images)
router.post('/gallery', upload.array('photos', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const files = req.files.map(file => ({
    originalName: file.originalname,
    filename: file.filename,
    size: file.size,
    url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
  }));

  res.json({
    message: `${files.length} file(s) uploaded successfully`,
    files: files,
  });
});

// Cloud upload endpoint (Cloudinary)
router.post('/avatar/cloud', uploadToCloud.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  res.json({
    message: 'Avatar uploaded to Cloudinary',
    file: {
      url: req.file.path,          // Cloudinary URL
      publicId: req.file.filename,  // Cloudinary public ID
    }
  });
});

// Optimized avatar upload using sharp
router.post('/avatar/optimized', upload.single('avatar'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    // Optimize the uploaded image
    const optimized = await optimizeImage(req.file.path, 'uploads/', {
      width: 400,
      quality: 80,
      format: 'webp',
    });

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${optimized.filename}`;

    res.json({
      message: 'Avatar uploaded and optimized',
      file: {
        original: req.file.originalname,
        optimized: optimized.filename,
        url: fileUrl,
      }
    });
  } catch (err) {
    console.error('Image optimization failed:', err);
    res.status(500).json({ error: 'Failed to optimize image' });
  }
});

module.exports = router;

