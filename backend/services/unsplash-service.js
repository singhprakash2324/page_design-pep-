const { createApi } = require('unsplash-js');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');
const config = require('../config/secure-config');

class UnsplashService {
    constructor() {
        this.unsplash = createApi({ accessKey: config.unsplashAccessKey });
    }

    async searchImages(query, count = 3) {
        try {
            const result = await this.unsplash.search.getPhotos({ query, perPage: count });
            return result.response.results.map(p => ({
                url: p.urls.regular,
                description: p.description || p.alt_description,
                photographer: p.user.name
            }));
        } catch (e) {
            return [];
        }
    }

    async downloadImage(imageUrl, filename) {
        const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        const buffer = await sharp(Buffer.from(response.data))
            .resize(1920, 1080, { fit: 'inside' })
            .jpeg({ quality: 85 })
            .toBuffer();
        const filepath = path.join(config.assetsDir, filename);
        await fs.writeFile(filepath, buffer);
        return filepath;
    }

    async fetchImagesForContent(keywords) {
        const images = [];
        for (let i = 0; i < Math.min(keywords.length, 3); i++) {
            try {
                const results = await this.searchImages(keywords[i], 1);
                if (results.length > 0) {
                    const filename = `img-${Date.now()}-${i}.jpg`;
                    await this.downloadImage(results[0].url, filename);
                    images.push({
                        localPath: `/assets/images/${filename}`,
                        description: results[0].description,
                        photographer: results[0].photographer
                    });
                }
            } catch (e) { console.log('Image fetch failed:', e.message); }
        }
        return images;
    }
}

module.exports = new UnsplashService();