const fs = require('fs').promises;
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

class DocumentParser {
    async parseDocument(filePath, fileType) {
        switch (fileType.toLowerCase()) {
            case '.pdf':
                return await this.parsePDF(filePath);
            case '.docx':
            case '.doc':
                return await this.parseDOCX(filePath);
            default:
                throw new Error(`Unsupported: ${fileType}`);
        }
    }

    async parsePDF(filePath) {
        const data = await fs.readFile(filePath);
        const pdf = await pdfParse(data);
        return {
            text: pdf.text,
            metadata: { pages: pdf.numpages, wordCount: pdf.text.split(/\s+/).length },
            success: true
        };
    }

    async parseDOCX(filePath) {
        const buffer = await fs.readFile(filePath);
        const result = await mammoth.extractRawText({ buffer });
        return {
            text: result.value,
            metadata: { wordCount: result.value.split(/\s+/).length },
            success: true
        };
    }

    cleanText(text) {
        return text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    }
}

module.exports = new DocumentParser();