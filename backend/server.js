const express = require('express');
const fileUpload = require('express-fileupload');
const cors = require('cors');
const path = require('path');
const config = require('./config/secure-config');
const apiRoutes = require('./routes/api');
const { securityHeaders, apiRateLimiter } = require('./middleware/security');

const app = express();

app.use(securityHeaders);
app.use(cors());
app.use(express.json());
app.use(apiRateLimiter);

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: '/tmp/',
    limits: { fileSize: config.maxFileSize }
}));

// Serve static assets
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// API routes
app.use('/api', apiRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'healthy' });
});

app.listen(config.port, () => {
    console.log(`🚀 Server running on port ${config.port}`);
});