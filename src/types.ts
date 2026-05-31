export interface EmailContent {
  subjectLines: Array<{
    type: string; // e.g., Benefit-Driven, Curiosity, Urgency, Friendly
    text: string;
  }>;
  preheaders: string[];
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  headerText: string;
  heroTitle: string;
  heroSub: string;
  heroImagePrompt: string; // Used if generating Gemini image
  heroImageKeyword: string; // Used for Unsplash/Picsum fallback
  bodySections: Array<{
    heading?: string;
    paragraph: string;
  }>;
  ctaText: string;
  ctaUrl: string;
  couponCode?: string;
  discountPercentage?: string;
  socialLinks: {
    twitter?: string;
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
  footerText: string;
}

export interface CampaignAnalysis {
  targetAudience: string;
  sendingStrategy: string;
  suggestedSegmentList: string[];
  bestTimeToSend: string;
  valueProposition: string;
}

export interface Campaign {
  id: string;
  name: string;
  prompt: string;
  goal: string;
  industry: string;
  targetAudience: string;
  tone: string;
  emailContent: EmailContent;
  campaignAnalysis: CampaignAnalysis;
  aiImageUrl?: string;
  createdAt: string;
}

export interface GeneratorInput {
  name: string;
  industry: string;
  goal: string;
  targetAudience: string;
  tone: string;
  coreOffer: string;
  discountCode?: string;
  discountAmount?: string;
  ctaUrl?: string;
}
