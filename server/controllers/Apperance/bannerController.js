const Banner = require('../../models/Apperance/Banner');

// 1. Add New Banner (image ya video)
exports.addBanner = async (req, res) => {
    try {
        const { title, link, isOwnShop } = req.body;

        if (!req.media) {
            return res.status(400).json({ success: false, message: "Banner image or video is required" });
        }

        const banner = await Banner.create({
            title,
            link: typeof link === 'string' && link.trim() ? link.trim() : null,
            isOwnShop: isOwnShop === 'true' || isOwnShop === true,
            ...req.media
        });

        res.status(201).json({ success: true, data: banner });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 2. Get All Banners
exports.getBanners = async (req, res) => {
    try {
        const banners = await Banner.find();
        res.status(200).json({ success: true, data: banners });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 3. Delete Banner
exports.deleteBanner = async (req, res) => {
    try {
        await Banner.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Banner deleted" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};