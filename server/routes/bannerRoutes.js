const express = require('express');
const router = express.Router();
const { compressAndUpload } = require('../config/cloudinary');
const { addBanner, getBanners, deleteBanner } = require('../controllers/Apperance/bannerController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

// Public: used by the homepage
router.get('/list', getBanners);

// Admin only
router.get('/admin/list', protect, isAdmin, getBanners);
router.post('/add', protect, isAdmin, ...compressAndUpload('bannerImage', 'ReadyGrocery/Banners'), addBanner);
router.delete('/:id', protect, isAdmin, deleteBanner);

module.exports = router;