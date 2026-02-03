const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/secure-config');

class GeminiWebsiteGenerator {
    constructor() {
        this.genAI = new GoogleGenerativeAI(config.geminiApiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    }

    async analyzeContent(content) {
        try {
            const result = await this.model.generateContent(
                `Extract 3 keywords from: ${content.substring(0, 1000)}. Return JSON: {"themes":["word1","word2","word3"]}`
            );
            const text = result.response.text();
            const match = text.match(/\{[\s\S]*\}/);
            return match ? JSON.parse(match[0]) : { themes: ['business', 'professional', 'modern'] };
        } catch (e) {
            return { themes: ['business', 'professional', 'modern'] };
        }
    }

    async generateWebsite(content, images) {
        const prompt = `Create a beautiful single-file HTML website with embedded CSS.
Content: ${content.substring(0, 2500)}
Use IMAGE_PLACEHOLDER_0, IMAGE_PLACEHOLDER_1, etc for ${images.length} images.
Requirements: Modern design, responsive, Google Fonts, animations.
Return ONLY complete HTML code.`;

        const result = await this.model.generateContent(prompt);
        let html = result.response.text();
        
        const match = html.match(/```html\n([\s\S]*?)\n```/);
        if (match) html = match[1];
        
        images.forEach((img, i) => {
            const tag = `<img src="${img.localPath}" alt="${img.description || 'Image'}" style="max-width:100%;height:auto;" />`;
            html = html.replace(new RegExp(`IMAGE_PLACEHOLDER_${i}`, 'g'), tag);
        });
        
        return html;
    }
}

module.exports = new GeminiWebsiteGenerator();