const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const config = require('../config/secure-config');

const securityHeaders = helmet();

const apiRateLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMaxRequests,
    message: { error: 'Too many requests' }
});

const validateFileUpload = (req, res, next) => {
    if (!req.files || !req.files.document) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const file = req.files.document;
    const ext = require('path').extname(file.name).toLowerCase();
    
    if (!config.allowedFileTypes.includes(ext)) {
        return res.status(400).json({ error: 'Invalid file type' });
    }
    
    if (file.size > config.maxFileSize) {
        return res.status(400).json({ error: 'File too large' });
    }
    
    next();
};

module.exports = { securityHeaders, apiRateLimiter, validateFileUpload };