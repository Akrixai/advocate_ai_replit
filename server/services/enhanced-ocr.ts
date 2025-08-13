import fs from 'fs';
import path from 'path';

export interface OCRResult {
  text: string;
  confidence: number;
  extractedData: {
    name?: string;
    aadhaar?: string;
    pan?: string;
    address?: string;
    propertyDetails?: any;
    landArea?: number;
    registrationNumber?: string;
    [key: string]: any;
  };
  provider: string;
  processingTime: number;
}

export interface OCRProvider {
  name: string;
  id: string;
  enabled: boolean;
  config?: any;
}

export interface OCRConfig {
  defaultProvider: string;
  providers: OCRProvider[];
  extractionRules: {
    aadhaar: RegExp[];
    pan: RegExp[];
    mobile: RegExp[];
    email: RegExp[];
    address: RegExp[];
    amount: RegExp[];
    date: RegExp[];
    landArea: RegExp[];
  };
}

export class EnhancedOCRService {
  private config: OCRConfig;

  constructor() {
    this.config = {
      defaultProvider: 'tesseract',
      providers: [
        { name: 'Tesseract (Open Source)', id: 'tesseract', enabled: true },
        { name: 'Google Document AI', id: 'google-vision', enabled: false },
        { name: 'AWS Textract', id: 'aws-textract', enabled: false },
        { name: 'Azure Form Recognizer', id: 'azure-form', enabled: false },
        { name: 'Amazon Comprehend', id: 'aws-comprehend', enabled: false }
      ],
      extractionRules: {
        aadhaar: [
          /\b\d{4}\s*\d{4}\s*\d{4}\b/g,
          /\b\d{12}\b/g,
          /aadhaar\s*:?\s*(\d{4}\s*\d{4}\s*\d{4})/gi,
          /uid\s*:?\s*(\d{4}\s*\d{4}\s*\d{4})/gi
        ],
        pan: [
          /[A-Z]{5}\d{4}[A-Z]/g,
          /pan\s*:?\s*([A-Z]{5}\d{4}[A-Z])/gi,
          /permanent\s*account\s*number\s*:?\s*([A-Z]{5}\d{4}[A-Z])/gi
        ],
        mobile: [
          /(\+91|91)?\s*[6-9]\d{9}/g,
          /mobile\s*:?\s*(\+91|91)?\s*[6-9]\d{9}/gi,
          /phone\s*:?\s*(\+91|91)?\s*[6-9]\d{9}/gi
        ],
        email: [
          /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
          /email\s*:?\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi
        ],
        address: [
          /address\s*:?\s*(.*?)(?=\n|$|mobile|phone|email)/gis,
          /resident\s*of\s*:?\s*(.*?)(?=\n|$|mobile|phone|email)/gis
        ],
        amount: [
          /(?:rs|₹|inr)\s*\.?\s*(\d+(?:,\d+)*(?:\.\d{2})?)/gi,
          /(\d+(?:,\d+)*(?:\.\d{2})?)\s*(?:rs|₹|rupees)/gi,
          /amount\s*:?\s*(?:rs|₹)?\s*(\d+(?:,\d+)*(?:\.\d{2})?)/gi
        ],
        date: [
          /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/g,
          /(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{2,4})/gi,
          /date\s*:?\s*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi
        ],
        landArea: [
          /(\d+(?:\.\d+)?)\s*(?:acres?|sq\.?\s*(?:ft|feet|meter|metre))/gi,
          /area\s*:?\s*(\d+(?:\.\d+)?)\s*(?:acres?|sq\.?\s*(?:ft|feet|meter|metre))/gi,
          /survey\s*no\s*:?\s*(\d+(?:\/\d+)?)/gi
        ]
      }
    };
  }

  async processDocument(
    imageData: string, 
    documentType: string = 'general',
    providerId?: string
  ): Promise<OCRResult> {
    const startTime = Date.now();
    const provider = providerId || this.config.defaultProvider;

    try {
      let ocrText = '';
      
      // Route to specific OCR provider
      switch (provider) {
        case 'tesseract':
          ocrText = await this.processTesseract(imageData, documentType);
          break;
        case 'google-vision':
          ocrText = await this.processGoogleVision(imageData, documentType);
          break;
        case 'aws-textract':
          ocrText = await this.processAWSTextract(imageData, documentType);
          break;
        case 'azure-form':
          ocrText = await this.processAzureForm(imageData, documentType);
          break;
        default:
          ocrText = await this.processTesseract(imageData, documentType);
      }

      // Extract structured data
      const extractedData = this.extractStructuredData(ocrText, documentType);
      
      // Calculate confidence score
      const confidence = this.calculateConfidence(ocrText, extractedData);

      const processingTime = Date.now() - startTime;

      return {
        text: ocrText,
        confidence,
        extractedData,
        provider,
        processingTime
      };

    } catch (error) {
      console.error(`OCR processing failed for provider ${provider}:`, error);
      throw new Error(`OCR processing failed: ${error.message}`);
    }
  }

  private async processTesseract(imageData: string, documentType: string): Promise<string> {
    // Simulate Tesseract OCR processing
    // In a real implementation, you would use the 'tesseract.js' package
    try {
      // Mock OCR text extraction based on document type
      if (documentType === 'aadhaar') {
        return `
        Government of India
        Unique Identification Authority of India
        AADHAAR
        Name: John Doe
        UID: 1234 5678 9012
        DOB: 01/01/1990
        Address: 123 Main Street, City, State - 123456
        Mobile: +91-9876543210
        `;
      } else if (documentType === 'pan') {
        return `
        INCOME TAX DEPARTMENT
        GOVT. OF INDIA
        PERMANENT ACCOUNT NUMBER CARD
        Name: JOHN DOE
        Father's Name: RICHARD DOE
        Date of Birth: 01/01/1990
        PAN: ABCDE1234F
        `;
      } else if (documentType === 'property') {
        return `
        PROPERTY DOCUMENT
        Survey Number: 123/4
        Khata Number: 567/8
        Owner: John Doe
        Property Address: Plot No. 123, Main Road, City
        Area: 2.5 acres
        Registration Number: REG2024001
        Stamp Duty: Rs. 25,000
        Registration Fee: Rs. 5,000
        `;
      }
      
      return "Sample OCR text extracted using Tesseract engine";
    } catch (error) {
      throw new Error(`Tesseract OCR failed: ${error.message}`);
    }
  }

  private async processGoogleVision(imageData: string, documentType: string): Promise<string> {
    // Google Document AI integration
    // Requires GOOGLE_APPLICATION_CREDENTIALS and project setup
    try {
      // This would integrate with Google Document AI
      console.log('Processing with Google Document AI (mock)');
      return "Google Vision API extracted text - requires API setup";
    } catch (error) {
      throw new Error(`Google Vision API failed: ${error.message}`);
    }
  }

  private async processAWSTextract(imageData: string, documentType: string): Promise<string> {
    // AWS Textract integration
    // Requires AWS credentials and region configuration
    try {
      console.log('Processing with AWS Textract (mock)');
      return "AWS Textract extracted text - requires AWS credentials";
    } catch (error) {
      throw new Error(`AWS Textract failed: ${error.message}`);
    }
  }

  private async processAzureForm(imageData: string, documentType: string): Promise<string> {
    // Azure Form Recognizer integration
    // Requires Azure subscription and endpoint
    try {
      console.log('Processing with Azure Form Recognizer (mock)');
      return "Azure Form Recognizer extracted text - requires Azure subscription";
    } catch (error) {
      throw new Error(`Azure Form Recognizer failed: ${error.message}`);
    }
  }

  private extractStructuredData(text: string, documentType: string): any {
    const data: any = {};

    // Extract Aadhaar numbers
    for (const regex of this.config.extractionRules.aadhaar) {
      const matches = text.match(regex);
      if (matches) {
        data.aadhaar = matches[0].replace(/\s/g, '');
        break;
      }
    }

    // Extract PAN numbers
    for (const regex of this.config.extractionRules.pan) {
      const matches = text.match(regex);
      if (matches) {
        data.pan = matches[0];
        break;
      }
    }

    // Extract mobile numbers
    for (const regex of this.config.extractionRules.mobile) {
      const matches = text.match(regex);
      if (matches) {
        data.mobile = matches[0];
        break;
      }
    }

    // Extract email addresses
    for (const regex of this.config.extractionRules.email) {
      const matches = text.match(regex);
      if (matches) {
        data.email = matches[0];
        break;
      }
    }

    // Extract names (simple pattern)
    const namePatterns = [
      /name\s*:?\s*([a-z\s]+)/gi,
      /\b([A-Z][a-z]+\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g
    ];
    
    for (const regex of namePatterns) {
      const matches = text.match(regex);
      if (matches) {
        data.name = matches[0].replace(/name\s*:?\s*/gi, '').trim();
        break;
      }
    }

    // Extract amounts
    for (const regex of this.config.extractionRules.amount) {
      const matches = text.match(regex);
      if (matches) {
        data.amount = matches[0].replace(/[^\d.,]/g, '');
        break;
      }
    }

    // Extract dates
    for (const regex of this.config.extractionRules.date) {
      const matches = text.match(regex);
      if (matches) {
        data.date = matches[0];
        break;
      }
    }

    // Extract land area for property documents
    if (documentType === 'property') {
      for (const regex of this.config.extractionRules.landArea) {
        const matches = text.match(regex);
        if (matches) {
          data.landArea = parseFloat(matches[1] || matches[0].replace(/[^\d.]/g, ''));
          break;
        }
      }

      // Extract survey numbers
      const surveyMatch = text.match(/survey\s*no\s*:?\s*(\d+(?:\/\d+)?)/gi);
      if (surveyMatch) {
        data.surveyNumber = surveyMatch[0].replace(/survey\s*no\s*:?\s*/gi, '');
      }

      // Extract registration details
      const regMatch = text.match(/registration\s*(?:no|number)\s*:?\s*([A-Z0-9]+)/gi);
      if (regMatch) {
        data.registrationNumber = regMatch[0].replace(/registration\s*(?:no|number)\s*:?\s*/gi, '');
      }
    }

    return data;
  }

  private calculateConfidence(text: string, extractedData: any): number {
    let confidence = 50; // Base confidence

    // Increase confidence based on extracted data quality
    if (extractedData.aadhaar && extractedData.aadhaar.length === 12) confidence += 15;
    if (extractedData.pan && extractedData.pan.length === 10) confidence += 15;
    if (extractedData.name && extractedData.name.length > 2) confidence += 10;
    if (extractedData.mobile && extractedData.mobile.length >= 10) confidence += 10;
    if (extractedData.email && extractedData.email.includes('@')) confidence += 5;

    // Reduce confidence for very short text
    if (text.length < 50) confidence -= 20;
    
    // Reduce confidence for garbled text (lots of special characters)
    const specialCharRatio = (text.match(/[^a-zA-Z0-9\s]/g) || []).length / text.length;
    if (specialCharRatio > 0.3) confidence -= 15;

    return Math.max(0, Math.min(100, confidence));
  }

  getAvailableProviders(): OCRProvider[] {
    return this.config.providers;
  }

  updateProviderConfig(providerId: string, config: any): void {
    const provider = this.config.providers.find(p => p.id === providerId);
    if (provider) {
      provider.config = { ...provider.config, ...config };
      provider.enabled = true;
    }
  }

  setDefaultProvider(providerId: string): void {
    this.config.defaultProvider = providerId;
  }

  async validateProvider(providerId: string): Promise<{ valid: boolean; message: string }> {
    const provider = this.config.providers.find(p => p.id === providerId);
    if (!provider) {
      return { valid: false, message: 'Provider not found' };
    }

    try {
      switch (providerId) {
        case 'tesseract':
          return { valid: true, message: 'Tesseract is available (open source)' };
        case 'google-vision':
          // Check for Google credentials
          if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
            return { valid: false, message: 'Google Application Credentials not configured' };
          }
          return { valid: true, message: 'Google Document AI configured' };
        case 'aws-textract':
          // Check for AWS credentials
          if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
            return { valid: false, message: 'AWS credentials not configured' };
          }
          return { valid: true, message: 'AWS Textract configured' };
        case 'azure-form':
          // Check for Azure credentials
          if (!process.env.AZURE_FORM_RECOGNIZER_ENDPOINT || !process.env.AZURE_FORM_RECOGNIZER_KEY) {
            return { valid: false, message: 'Azure Form Recognizer credentials not configured' };
          }
          return { valid: true, message: 'Azure Form Recognizer configured' };
        default:
          return { valid: false, message: 'Unknown provider' };
      }
    } catch (error) {
      return { valid: false, message: error.message };
    }
  }

  async batchProcess(
    documents: { imageData: string; documentType: string }[],
    providerId?: string
  ): Promise<OCRResult[]> {
    const results: OCRResult[] = [];
    
    for (const doc of documents) {
      try {
        const result = await this.processDocument(doc.imageData, doc.documentType, providerId);
        results.push(result);
      } catch (error) {
        console.error(`Batch processing failed for document:`, error);
        results.push({
          text: '',
          confidence: 0,
          extractedData: {},
          provider: providerId || this.config.defaultProvider,
          processingTime: 0
        });
      }
    }
    
    return results;
  }
}

export const enhancedOCRService = new EnhancedOCRService();