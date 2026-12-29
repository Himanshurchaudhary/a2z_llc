const { pool } = require('../../config/db');

const ensureBannerTable = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS banners (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            bannerImage VARCHAR(500) NOT NULL,
            videoUrl VARCHAR(500) NULL DEFAULT NULL,
            link VARCHAR(500) NULL DEFAULT NULL,
            isOwnShop BOOLEAN DEFAULT false,
            status ENUM('Active', 'Inactive') DEFAULT 'Active',
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `);

    // Purani tables mein naye columns add karo
    for (const [name, after] of [['link', 'bannerImage'], ['videoUrl', 'bannerImage']]) {
        const [cols] = await pool.query(`SHOW COLUMNS FROM banners LIKE '${name}'`);
        if (cols.length === 0) {
            await pool.query(`ALTER TABLE banners ADD COLUMN ${name} VARCHAR(500) NULL DEFAULT NULL AFTER ${after}`);
        }
    }
};

ensureBannerTable().catch((err) =>
    console.error('Banner table setup failed:', err.message)
);

const Banner = {
    create: async ({ title, bannerImage, videoUrl, link, isOwnShop }) => {
        const [result] = await pool.query(
            `INSERT INTO banners (title, bannerImage, videoUrl, link, isOwnShop) VALUES (?, ?, ?, ?, ?)`,
            [title, bannerImage, videoUrl || null, link || null, isOwnShop ?? false]
        );
        const [rows] = await pool.query(`SELECT * FROM banners WHERE id = ?`, [result.insertId]);
        return rows[0];
    },

    find: async () => {
        const [rows] = await pool.query(`SELECT * FROM banners ORDER BY createdAt DESC`);
        return rows;
    },

    findByIdAndDelete: async (id) => {
        const [result] = await pool.query(`DELETE FROM banners WHERE id = ?`, [id]);
        return result;
    }
};

module.exports = Banner;