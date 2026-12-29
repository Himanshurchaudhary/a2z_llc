// config/bannerUpload.js
const os = require('os');
const fs = require('fs/promises');
const multer = require('multer');
require('./cloudinary'); // aapka existing cloudinary config load hota hai
const cloudinary = require('cloudinary').v2;

// Bina audio wala MP4. c_limit kabhi upscale nahi karta, sirf bade video ko chhota karta hai
const VIDEO = 'c_limit,w_1920/q_auto:good,vc_h264,ac_none';
const VIDEO_MOBILE = 'c_limit,w_1280/q_auto:good,vc_h264,ac_none'; // phone screens 2x-3x density ki hoti hain
// Poster: 2.3 sec ka frame, taaki intro animation ka khali pehla frame na dikhe
const POSTER = 'so_2.3,c_limit,w_1920,q_auto:good';

const upload = multer({
    dest: os.tmpdir(),
    limits: { fileSize: 30 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ok = /^(image\/(jpe?g|png|webp)|video\/(mp4|webm|quicktime))$/.test(file.mimetype);
        cb(ok ? null : new Error('Only JPG, PNG, WEBP, MP4, WEBM or MOV allowed'), ok);
    }
}).single('bannerImage');

const receive = (req, res, next) =>
    upload(req, res, (err) =>
        err ? res.status(400).json({ success: false, message: err.message }) : next()
    );

const toCloudinary = async (req, res, next) => {
    if (!req.file) return next();
    try {
        const isVideo = req.file.mimetype.startsWith('video/');
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'ReadyGrocery/Banners',
            resource_type: isVideo ? 'video' : 'image',
            ...(isVideo
                ? {
                    // Upload ke time hi optimized version bana do
                    eager: [VIDEO, VIDEO_MOBILE].map((t) => ({ raw_transformation: t, format: 'mp4' })),
                    eager_async: true
                }
                : { transformation: [{ width: 1920, crop: 'limit', quality: 'auto:good' }] })
        });

        const make = (t, ext) => {
            const url = result.secure_url.replace('/upload/', `/upload/${t}/`);
            return ext ? url.replace(/\.\w+$/, `.${ext}`) : url;
        };

        req.media = isVideo
            ? { videoUrl: make(VIDEO, 'mp4'), bannerImage: make(POSTER, 'jpg') }
            : { videoUrl: null, bannerImage: make('f_auto,q_auto:good') };
        next();
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    } finally {
        fs.unlink(req.file.path).catch(() => {});
    }
};

module.exports = [receive, toCloudinary];