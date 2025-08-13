export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'lawyer' | 'user';
  crnNumber?: string;
  fullName: string;
  phone?: string;
  isActive: boolean;
  subscriptionPlan: string;
  subscriptionExpiry?: string;
  trialUsed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  category: string;
  content: string;
  placeholders?: any[];
  requiredDocuments?: string[];
  language: string;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  state: string;
  district: string;
  circleRate: string;
  isActive: boolean;
  updatedBy?: string;
  updatedAt: string;
}

export interface DocumentAutomation {
  id: string;
  userId: string;
  templateId: string;
  locationId?: string;
  extractedData?: any;
  processedData?: any;
  landArea?: string;
  malkiyatValue?: string;
  stampDuty?: string;
  registrationFee?: string;
  status: string;
  documents?: string[];
  generatedDocument?: string;
  digitalSignature?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Case {
  id: string;
  userId: string;
  caseNumber: string;
  title: string;
  stage?: string;
  judgeName?: string;
  nextHearing?: string;
  courtName?: string;
  partyDetails?: any;
  caseStatus?: string;
  ecourtData?: any;
  aiInsights?: any;
  createdAt: string;
  updatedAt: string;
}

export interface Draft {
  id: string;
  userId: string;
  caseId?: string;
  title: string;
  content: string;
  draftType?: string;
  aiGenerated: boolean;
  complianceCheck?: any;
  citations?: any;
  isTemplate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WinPrediction {
  id: string;
  userId: string;
  caseId?: string;
  caseDetails?: any;
  judgeAnalysisId?: string;
  winProbability?: string;
  riskFactors?: any;
  mitigationStrategies?: any;
  confidenceLevel?: string;
  aiModel?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  status: string;
  scheduledFor?: string;
  sentAt?: string;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
