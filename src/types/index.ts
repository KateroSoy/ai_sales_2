// Core domain types for Tokofile AI Sales Operating System

export type Role = "Owner" | "Sales Admin" | "Sales Operator" | "Admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string; // initials-based avatar color seed
}

export type LeadStatus =
  | "New"
  | "Qualified"
  | "Email Sent"
  | "WhatsApp Sent"
  | "Warm Lead"
  | "Hot Lead"
  | "Meeting"
  | "Deal"
  | "Lost"
  | "Not Interested";

export type LeadSource =
  | "Google Maps"
  | "Google Search"
  | "LinkedIn"
  | "Company Website"
  | "Online Directory"
  | "Internal Database"
  | "Manual Upload";

export interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  whatsapp: string;
  phone: string;
  website: string;
  city: string;
  industry: string;
  source: LeadSource;
  score: number; // 0 - 100
  status: LeadStatus;
  aiSummary: string;
  scoreReason: string;
  suggestedNextAction: string;
  contactConfidence: number; // 0 - 100
  owner: string; // user name
  lastContactAt: string | null;
  nextFollowUpAt: string | null;
  createdAt: string;
  updatedAt: string;
  notes: string;
}

export type Channel = "Email" | "WhatsApp";

export type MessageStatus =
  | "Draft"
  | "Waiting Approval"
  | "Approved"
  | "Simulated Sent"
  | "Failed"
  | "Replied"
  | "Cancelled";

export interface Message {
  id: string;
  leadId: string;
  channel: Channel;
  subject: string;
  body: string;
  status: MessageStatus;
  goal: string;
  tone: string;
  personalizationNotes: string;
  scheduledAt: string | null;
  sentAt: string | null;
  approvedAt: string | null;
  createdBy: string;
  createdAt: string;
}

export type ActivityType =
  | "message_generated"
  | "message_approved"
  | "message_sent"
  | "status_change"
  | "follow_up"
  | "reply_received"
  | "reply_classified"
  | "lead_added"
  | "note";

export interface Activity {
  id: string;
  leadId: string;
  type: ActivityType;
  description: string;
  createdAt: string;
}

export type ReplyClassification =
  | "Interested"
  | "Hot Lead"
  | "Warm Lead"
  | "Price Question"
  | "Meeting Request"
  | "Proposal Request"
  | "Not Interested"
  | "Objection"
  | "Wrong Contact";

export type Sentiment = "Positive" | "Neutral" | "Negative";

export interface Reply {
  id: string;
  leadId: string;
  channel: Channel;
  body: string;
  classification: ReplyClassification;
  sentiment: Sentiment;
  suggestedResponse: string;
  needsAction: boolean;
  read: boolean;
  createdAt: string;
}

export type CampaignStatus = "Active" | "Completed" | "Draft";

export interface Campaign {
  id: string;
  name: string;
  offer: string;
  targetIndustry: string;
  targetLocation: string;
  status: CampaignStatus;
  leadsFound: number;
  createdAt: string;
}

export interface Settings {
  workspaceProfile: {
    workspaceName: string;
    businessType: string;
    timezone: string;
    language: string;
  };
  companyProfile: {
    companyName: string;
    industry: string;
    website: string;
    description: string;
    targetMarket: string;
  };
  offerProfile: {
    offerName: string;
    priceRange: string;
    benefits: string;
    painPoints: string;
    cta: string;
    caseStudy: string;
  };
  outreachRules: {
    maxMessagesPerDay: number;
    workingHours: string;
    followUpInterval: string;
    stopCondition: string;
    approvalRequired: boolean;
  };
  aiBehavior: {
    tone: string;
    messageLength: string;
    personalizationDepth: string;
    brandVoice: string;
    forbiddenWords: string;
    softCta: boolean;
  };
  complianceRules: {
    humanApproval: boolean;
    consentReminder: boolean;
    stopIfNotInterested: boolean;
    doNotContact: boolean;
    optOutDetection: boolean;
    demoMode: boolean;
  };
  apiConfig: ApiIntegration[];
}

export interface ApiIntegration {
  id: string;
  name: string;
  description: string;
  status: "Not Connected" | "Demo Mode";
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning" | "error";
}

export interface LeadCriteria {
  campaignName: string;
  targetIndustry: string;
  location: string;
  businessType: string;
  leadSource: LeadSource;
  minimumScore: number;
  numberOfLeads: number;
  assignOwner: string;
  notes: string;
}
