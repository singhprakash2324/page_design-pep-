const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

class SecureConfig {
    constructor() {
        this.validate();
        this.ensureDirectories();
    }

    validate() {
        const required = ['GEMINI_API_KEY', 'UNSPLASH_ACCESS_KEY'];
        const missing = required.filter(key => !process.env[key]);
        if (missing.length > 0) {
            throw new Error(`Missing: ${missing.join(', ')}`);
        }
    }

    ensureDirectories() {
        ['../assets/images', '../uploads', '../output'].forEach(dir => {
            const fullPath = path.resolve(__dirname, dir);
            if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
        });
    }

    get geminiApiKey() { return process.env.GEMINI_API_KEY; }
    get unsplashAccessKey() { return process.env.UNSPLASH_ACCESS_KEY; }
    get port() { return parseInt(process.env.PORT || '3000', 10); }
    get maxFileSize() { return 10485760; }
    get allowedFileTypes() { return ['.pdf', '.doc', '.docx']; }
    get assetsDir() { return path.resolve(__dirname, '../assets/images'); }
    get rateLimitWindowMs() { return 900000; }
    get rateLimitMaxRequests() { return 50; }
}

module.exports = new SecureConfig();