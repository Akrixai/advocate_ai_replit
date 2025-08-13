import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "sk-your-key-here"
});

export class OpenAIService {
  async generateLegalDraft(prompt: string, draftType: string, context?: any): Promise<string> {
    try {
      const systemPrompt = `You are an expert legal AI assistant specializing in Indian law. Generate professional legal documents based on the provided requirements. Ensure proper legal formatting, cite relevant sections when applicable, and maintain formal legal language.

Draft Type: ${draftType}
Context: ${context ? JSON.stringify(context) : 'None provided'}

Generate a complete, properly formatted legal document.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        max_tokens: 3000,
        temperature: 0.3, // Lower temperature for legal documents
      });

      return response.choices[0].message.content || "";
    } catch (error) {
      console.error("OpenAI draft generation error:", error);
      throw new Error("Failed to generate legal draft");
    }
  }

  async checkCompliance(content: string, draftType: string): Promise<any> {
    try {
      const systemPrompt = `You are a legal compliance expert for Indian law. Analyze the provided legal document and check for compliance issues, missing mandatory clauses, formatting problems, and suggest improvements.

Return a JSON response with the following structure:
{
  "score": number (0-100),
  "issues": [{"type": "error|warning", "message": "description", "section": "section name"}],
  "suggestions": ["improvement suggestions"],
  "missingClauses": ["list of missing mandatory clauses"],
  "overallAssessment": "summary of compliance status"
}

Draft Type: ${draftType}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: content }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Compliance check error:", error);
      throw new Error("Failed to check compliance");
    }
  }

  async analyzeJudge(judgeName: string, caseData: any): Promise<any> {
    try {
      const systemPrompt = `You are a legal analytics expert. Analyze the provided judge information and case data to provide insights about the judge's patterns, preferences, and recommendations for legal arguments.

Return a JSON response with:
{
  "patterns": {"decision_tendencies": [], "preferred_arguments": [], "common_concerns": []},
  "successRate": number,
  "recommendedArguments": ["list of recommended argument strategies"],
  "riskFactors": ["potential risk areas"],
  "confidence": number (0-100)
}

Judge: ${judgeName}
Case Data: ${JSON.stringify(caseData)}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze judge ${judgeName} based on the provided case data and historical patterns.` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Judge analysis error:", error);
      throw new Error("Failed to analyze judge");
    }
  }

  async predictWinProbability(caseDetails: any, judgeData?: any): Promise<any> {
    try {
      const systemPrompt = `You are a legal outcome prediction expert. Analyze the case details and predict the probability of winning based on facts, legal precedents, judge patterns (if available), and case strength.

Return a JSON response with:
{
  "winProbability": number (0-100),
  "confidenceLevel": number (0-100),
  "riskFactors": ["list of factors that could negatively impact the case"],
  "mitigationStrategies": ["strategies to address risk factors"],
  "strengthFactors": ["positive factors supporting the case"],
  "aiModel": "gpt-4o",
  "reasoning": "detailed explanation of the prediction"
}`;

      const prompt = `Case Details: ${JSON.stringify(caseDetails)}
Judge Data: ${judgeData ? JSON.stringify(judgeData) : 'Not available'}

Provide a comprehensive win probability analysis.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Win prediction error:", error);
      throw new Error("Failed to predict win probability");
    }
  }

  async generateArguments(caseData: any, judgeAnalysis?: any): Promise<string[]> {
    try {
      const systemPrompt = `You are a senior advocate specializing in crafting winning legal arguments. Based on the case data and judge analysis, generate persuasive arguments that are likely to succeed in court.

Return a JSON response with:
{
  "arguments": ["list of compelling legal arguments"],
  "citations": ["relevant legal citations and precedents"],
  "strategy": "overall argument strategy"
}`;

      const prompt = `Case Data: ${JSON.stringify(caseData)}
Judge Analysis: ${judgeAnalysis ? JSON.stringify(judgeAnalysis) : 'Not available'}

Generate strategic legal arguments.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.4,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return result.arguments || [];
    } catch (error) {
      console.error("Argument generation error:", error);
      throw new Error("Failed to generate arguments");
    }
  }

  async extractDocumentData(text: string, documentType: string): Promise<any> {
    try {
      const systemPrompt = `You are an expert document data extractor for legal documents. Extract structured data from the provided text based on the document type.

Document Type: ${documentType}

Return a JSON response with extracted data fields relevant to the document type. For property documents, include:
{
  "names": ["buyer names", "seller names"],
  "addresses": ["addresses"],
  "landDetails": {"area": "", "surveyNumber": "", "khataNumber": ""},
  "dates": ["relevant dates"],
  "amounts": ["monetary values mentioned"],
  "otherDetails": {"key": "value pairs of other relevant information"}
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1, // Very low temperature for data extraction
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Document extraction error:", error);
      throw new Error("Failed to extract document data");
    }
  }
}

export const openaiService = new OpenAIService();
