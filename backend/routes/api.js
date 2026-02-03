const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs').promises;
const documentParser = require('../services/document-parser');
const geminiGenerator = require('../services/gemini-website-generator');
const unsplashService = require('../services/unsplash-service');

router.post('/upload', async (req, res) => {
    try {
        if (!req.files || !req.files.document) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }

        const file = req.files.document;
        const fileExt = path.extname(file.name).toLowerCase();
        
        // Parse document
        const parsed = await documentParser.parseDocument(file.tempFilePath, fileExt);
        const cleanText = documentParser.cleanText(parsed.text);

        // Analyze content
        const analysis = await geminiGenerator.analyzeContent(cleanText);

        // Fetch images
        const keywords = analysis.themes || ['business', 'professional'];
        const images = await unsplashService.fetchImagesForContent(keywords);

        // Generate website
        const html = await geminiGenerator.generateWebsite(cleanText, images, parsed.metadata);

        // Save generated website
        const websiteId = Date.now().toString();
        const outputPath = path.join(__dirname, '../output', `website-${websiteId}.html`);
        await fs.writeFile(outputPath, html);

        res.json({
            success: true,
            websiteId,
            html,
            images,
            metadata: { ...parsed.metadata, analysis }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

router.get('/website/:id', async (req, res) => {
    try {
        const filepath = path.join(__dirname, '../output', `website-${req.params.id}.html`);
        const html = await fs.readFile(filepath, 'utf-8');
        res.json({ success: true, html });
    } catch (error) {
        res.status(404).json({ success: false, error: 'Website not found' });
    }
});

module.exports = router;