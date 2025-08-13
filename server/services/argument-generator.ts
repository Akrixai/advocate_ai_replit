import { OpenAIService } from './openai';
import fs from 'fs';
import path from 'path';

export interface ArgumentInput {
  caseType: string;
  caseTitle: string;
  facts: string;
  legalIssues: string[];
  precedents?: string[];
  opposingArguments?: string[];
  desiredOutcome: string;
  jurisdiction: string;
  judgeInformation?: string;
  clientInformation: string;
  documentType: 'json' | 'pdf' | 'text';
  fileContent?: string;
}

export interface GeneratedArgument {
  id: string;
  title: string;
  introduction: string;
  legalFramework: string;
  factualArguments: string;
  precedentAnalysis: string;
  counterArguments: string;
  conclusion: string;
  citations: string[];
  strategicPoints: string[];
  documentationNeeded: string[];
  timelineArguments: string[];
  strengthsWeaknesses: {
    strengths: string[];
    weaknesses: string[];
    mitigationStrategies: string[];
  };
  courtStrategy: string;
  estimatedSuccess: number;
  createdAt: Date;
}

export class ArgumentGeneratorService {
  private openaiService: OpenAIService;

  constructor() {
    this.openaiService = new OpenAIService();
  }

  async generateArguments(input: ArgumentInput): Promise<GeneratedArgument> {
    try {
      // Parse the input based on document type
      const parsedData = await this.parseInputData(input);
      
      // Generate comprehensive legal arguments
      const argumentStructure = await this.buildArgumentStructure(parsedData);
      
      // Generate specific sections
      const [
        introduction,
        legalFramework,
        factualArguments,
        precedentAnalysis,
        counterArguments,
        conclusion,
        strategicPoints,
        courtStrategy
      ] = await Promise.all([
        this.generateIntroduction(parsedData),
        this.generateLegalFramework(parsedData),
        this.generateFactualArguments(parsedData),
        this.generatePrecedentAnalysis(parsedData),
        this.generateCounterArguments(parsedData),
        this.generateConclusion(parsedData),
        this.generateStrategicPoints(parsedData),
        this.generateCourtStrategy(parsedData)
      ]);

      // Analyze strengths and weaknesses
      const strengthsWeaknesses = await this.analyzeStrengthsWeaknesses(parsedData);
      
      // Estimate success probability
      const estimatedSuccess = await this.estimateSuccessProbability(parsedData);

      // Extract citations
      const citations = this.extractCitations([
        legalFramework,
        precedentAnalysis,
        factualArguments
      ]);

      return {
        id: `arg_${Date.now()}`,
        title: `Legal Arguments for ${input.caseTitle}`,
        introduction,
        legalFramework,
        factualArguments,
        precedentAnalysis,
        counterArguments,
        conclusion,
        citations,
        strategicPoints,
        documentationNeeded: await this.identifyRequiredDocuments(parsedData),
        timelineArguments: await this.generateTimelineArguments(parsedData),
        strengthsWeaknesses,
        courtStrategy,
        estimatedSuccess,
        createdAt: new Date()
      };

    } catch (error) {
      console.error('Argument generation failed:', error);
      throw new Error(`Failed to generate arguments: ${error.message}`);
    }
  }

  private async parseInputData(input: ArgumentInput): Promise<any> {
    let parsedData = { ...input };

    if (input.fileContent) {
      switch (input.documentType) {
        case 'json':
          try {
            const jsonData = JSON.parse(input.fileContent);
            parsedData = { ...parsedData, ...jsonData };
          } catch (error) {
            throw new Error('Invalid JSON format in uploaded file');
          }
          break;
        
        case 'pdf':
          // For PDF, we would use a PDF parser like pdf-parse
          // For now, treating as plain text
          parsedData.extractedText = input.fileContent;
          break;
        
        case 'text':
          parsedData.extractedText = input.fileContent;
          break;
      }
    }

    return parsedData;
  }

  private async buildArgumentStructure(data: any): Promise<string> {
    const prompt = `
Based on the following case information, create a structured legal argument framework:

Case Type: ${data.caseType}
Case Title: ${data.caseTitle}
Facts: ${data.facts}
Legal Issues: ${data.legalIssues?.join(', ')}
Jurisdiction: ${data.jurisdiction}
Desired Outcome: ${data.desiredOutcome}

Create a logical argument structure with:
1. Key legal principles to establish
2. Order of arguments for maximum impact
3. Evidence hierarchy
4. Procedural considerations

Respond with a structured analysis in JSON format.
`;

    return await this.openaiService.generateLegalDraft(prompt, data.caseType || 'general');
  }

  private async generateIntroduction(data: any): Promise<string> {
    const prompt = `
Write a compelling legal argument introduction for the following case:

Case: ${data.caseTitle}
Type: ${data.caseType}
Facts: ${data.facts}
Jurisdiction: ${data.jurisdiction}

The introduction should:
- Clearly state the legal issues
- Establish the stakes
- Preview the argument structure
- Assert the client's position confidently
- Reference key legal principles

Write in formal legal language appropriate for ${data.jurisdiction} courts.
`;

    return await this.openaiService.generateLegalDraft(prompt, 'introduction');
  }

  private async generateLegalFramework(data: any): Promise<string> {
    const prompt = `
Develop the legal framework section for this case:

Case Type: ${data.caseType}
Legal Issues: ${data.legalIssues?.join(', ')}
Jurisdiction: ${data.jurisdiction}
Facts: ${data.facts}

Include:
- Applicable statutes and regulations
- Constitutional provisions if relevant
- Established legal principles
- Burden of proof requirements
- Standard of review
- Relevant case law categories

Cite specific legal authorities where possible for ${data.jurisdiction}.
`;

    return await this.openaiService.generateLegalDraft(prompt, 'legal-framework');
  }

  private async generateFactualArguments(data: any): Promise<string> {
    const prompt = `
Construct factual arguments based on:

Facts: ${data.facts}
Client Information: ${data.clientInformation}
Case Type: ${data.caseType}
Desired Outcome: ${data.desiredOutcome}

Structure the factual arguments to:
- Present facts in chronological order
- Highlight favorable evidence
- Address potential weaknesses proactively
- Connect facts to legal standards
- Use persuasive narrative techniques

Focus on facts that support the desired outcome: ${data.desiredOutcome}
`;

    return await this.openaiService.generateLegalDraft(prompt, 'factual-arguments');
  }

  private async generatePrecedentAnalysis(data: any): Promise<string> {
    const prompt = `
Analyze relevant precedents for this case:

Case Type: ${data.caseType}
Legal Issues: ${data.legalIssues?.join(', ')}
Jurisdiction: ${data.jurisdiction}
Known Precedents: ${data.precedents?.join(', ') || 'None provided'}

Research and analyze:
- Binding precedents from superior courts
- Persuasive precedents from other jurisdictions
- Recent developments in case law
- Distinguishing unfavorable cases
- Analogizing favorable cases

Provide specific case citations and explanations of their relevance.
`;

    return await this.openaiService.generateLegalDraft(prompt, 'precedent-analysis');
  }

  private async generateCounterArguments(data: any): Promise<string> {
    const prompt = `
Anticipate and address counterarguments:

Opposing Arguments: ${data.opposingArguments?.join(', ') || 'To be anticipated'}
Case Facts: ${data.facts}
Legal Issues: ${data.legalIssues?.join(', ')}

For each potential counterargument:
- State the opposing position clearly
- Acknowledge any valid points
- Provide strong rebuttals with evidence
- Distinguish unfavorable precedents
- Redirect to supporting arguments

Be thorough but concise in addressing weaknesses.
`;

    return await this.openaiService.generateLegalDraft(prompt, 'counter-arguments');
  }

  private async generateConclusion(data: any): Promise<string> {
    const prompt = `
Write a powerful conclusion for this legal argument:

Case: ${data.caseTitle}
Desired Outcome: ${data.desiredOutcome}
Key Arguments: Based on facts - ${data.facts}

The conclusion should:
- Summarize the strongest arguments
- Reinforce the legal standard
- Request specific relief
- Express confidence in the outcome
- End with a call to action for the court

Make it persuasive and decisive.
`;

    return await this.openaiService.generateLegalDraft(prompt, 'conclusion');
  }

  private async generateStrategicPoints(data: any): Promise<string[]> {
    const prompt = `
Identify strategic points for courtroom presentation:

Case Type: ${data.caseType}
Judge Information: ${data.judgeInformation || 'None provided'}
Facts: ${data.facts}
Jurisdiction: ${data.jurisdiction}

Provide strategic recommendations for:
- Opening statement emphasis
- Evidence presentation order
- Witness examination strategy
- Courtroom demeanor
- Time allocation
- Visual aids recommendations

Return as a JSON array of strategic points.
`;

    const response = await this.openaiService.generateLegalDraft(prompt, 'strategy');
    try {
      return JSON.parse(response);
    } catch {
      return response.split('\n').filter(line => line.trim().length > 0);
    }
  }

  private async generateCourtStrategy(data: any): Promise<string> {
    const prompt = `
Develop a comprehensive court strategy:

Case Type: ${data.caseType}
Judge Information: ${data.judgeInformation || 'Research required'}
Jurisdiction: ${data.jurisdiction}
Case Complexity: Based on facts - ${data.facts}

Include strategy for:
- Pre-trial motions
- Discovery approach
- Settlement negotiations
- Trial presentation
- Appeal considerations
- Timeline management

Provide a detailed strategic roadmap.
`;

    return await this.openaiService.generateLegalDraft(prompt, 'court-strategy');
  }

  private async analyzeStrengthsWeaknesses(data: any): Promise<{
    strengths: string[];
    weaknesses: string[];
    mitigationStrategies: string[];
  }> {
    const prompt = `
Analyze the strengths and weaknesses of this case:

Facts: ${data.facts}
Legal Issues: ${data.legalIssues?.join(', ')}
Case Type: ${data.caseType}
Opposing Arguments: ${data.opposingArguments?.join(', ') || 'Unknown'}

Provide:
1. Key strengths of the case
2. Potential weaknesses or vulnerabilities
3. Specific mitigation strategies for each weakness

Return as JSON with arrays for strengths, weaknesses, and mitigationStrategies.
`;

    const response = await this.openaiService.generateLegalDraft(prompt, 'analysis');
    try {
      return JSON.parse(response);
    } catch {
      return {
        strengths: ['Analysis pending'],
        weaknesses: ['Requires detailed review'],
        mitigationStrategies: ['Comprehensive strategy needed']
      };
    }
  }

  private async estimateSuccessProbability(data: any): Promise<number> {
    const prompt = `
Estimate the probability of success for this case:

Case Type: ${data.caseType}
Facts: ${data.facts}
Legal Issues: ${data.legalIssues?.join(', ')}
Jurisdiction: ${data.jurisdiction}
Precedents: ${data.precedents?.join(', ') || 'None provided'}

Consider:
- Strength of legal arguments
- Quality of evidence
- Precedent support
- Factual advantages
- Procedural position
- Jurisdiction tendencies

Provide a percentage (0-100) representing likelihood of achieving the desired outcome.
Respond with just the number.
`;

    try {
      const response = await this.openaiService.generateLegalDraft(prompt, 'analysis');
      const percentage = parseInt(response.match(/\d+/)?.[0] || '50');
      return Math.max(0, Math.min(100, percentage));
    } catch {
      return 50; // Default moderate confidence
    }
  }

  private async identifyRequiredDocuments(data: any): Promise<string[]> {
    const prompt = `
Identify documents needed to support this case:

Case Type: ${data.caseType}
Facts: ${data.facts}
Legal Issues: ${data.legalIssues?.join(', ')}

List specific documents required for:
- Evidence gathering
- Legal proof
- Procedural compliance
- Expert testimony support

Return as JSON array of document names.
`;

    const response = await this.openaiService.generateLegalDraft(prompt, 'documents');
    try {
      return JSON.parse(response);
    } catch {
      return [
        'Case file documents',
        'Evidence collection',
        'Witness statements',
        'Expert reports'
      ];
    }
  }

  private async generateTimelineArguments(data: any): Promise<string[]> {
    const prompt = `
Create timeline-based arguments:

Facts: ${data.facts}
Case Type: ${data.caseType}

Develop chronological arguments showing:
- Sequence of events
- Causation chains
- Timeline inconsistencies in opposing case
- Statute of limitations considerations
- Critical timing issues

Return as JSON array of timeline arguments.
`;

    const response = await this.openaiService.generateLegalDraft(prompt, 'timeline');
    try {
      return JSON.parse(response);
    } catch {
      return [
        'Chronological analysis required',
        'Timeline verification needed',
        'Causation sequence to establish'
      ];
    }
  }

  private extractCitations(texts: string[]): string[] {
    const citations: Set<string> = new Set();
    const citationPatterns = [
      /\d+\s+U\.S\.\s+\d+/g,
      /\d+\s+S\.Ct\.\s+\d+/g,
      /\d+\s+F\.\d+d\s+\d+/g,
      /\d+\s+S\.C\.R\.\s+\d+/g,
      /\(\d{4}\)\s+\d+\s+SCC\s+\d+/g,
      /AIR\s+\d{4}\s+SC\s+\d+/g
    ];

    texts.forEach(text => {
      citationPatterns.forEach(pattern => {
        const matches = text.match(pattern);
        if (matches) {
          matches.forEach(match => citations.add(match));
        }
      });
    });

    return Array.from(citations);
  }

  async saveArgumentToDatabase(argument: GeneratedArgument, userId: string, caseId?: string): Promise<string> {
    // This would save to the database using the storage service
    // For now, returning a mock ID
    return `saved_${argument.id}`;
  }

  async exportArgumentToPDF(argument: GeneratedArgument): Promise<Buffer> {
    // This would generate a PDF version of the argument
    // Using a library like puppeteer or jsPDF
    throw new Error('PDF export not implemented yet');
  }

  async exportArgumentToWord(argument: GeneratedArgument): Promise<Buffer> {
    // This would generate a Word document version
    // Using a library like docx
    throw new Error('Word export not implemented yet');
  }
}

export const argumentGeneratorService = new ArgumentGeneratorService();