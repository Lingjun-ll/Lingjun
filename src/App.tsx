import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Trash2, 
  Inbox, 
  Layers, 
  Check, 
  Copy, 
  Smartphone, 
  Monitor, 
  Palette, 
  Share2, 
  Send, 
  Lightbulb, 
  Info, 
  Eye, 
  BookOpen, 
  Code, 
  Clock, 
  CheckCircle,
  RefreshCw,
  Zap,
  Tag,
  Mail,
  Sliders,
  ChevronRight,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Campaign, GeneratorInput, EmailContent } from "./types";
import { compileEmailHTML } from "./utils/htmlCompiler";

const PRESET_TEMPLATES: Array<{
  name: string;
  description: string;
  input: GeneratorInput;
}> = [
  {
    name: "🌸 Sunset Beauty Seasonal Sale",
    description: "Launch promotion for an organic skincare cosmetics brand.",
    input: {
      name: "Sol Botanical Skincare",
      industry: "Cosmetics & Wellness",
      goal: "Promote our Summer Solstice organic facial serum bundle",
      targetAudience: "Environmentally conscious skincare enthusiast females aged 20-45",
      tone: "Warm, aesthetic, luxurious",
      coreOffer: "Get our special golden hour botanical collection at 20% off with premium packaging included.",
      discountCode: "GOLDENSERUM",
      discountAmount: "20% Off",
      ctaUrl: "https://solskincare-example.com/summer-launch"
    }
  },
  {
    name: "🤖 SaaS Platform Product Launch",
    description: "Announcing a new AI automation tool to busy freelancers.",
    input: {
      name: "TaskSync AI",
      industry: "Productivity Software",
      goal: "Announce our automated invoice and project follow-up dashboard launch",
      targetAudience: "Busy freelancers, consultants, and micro-agency founders",
      tone: "Confident, professional, time-saving",
      coreOffer: "Get early founder pricing for our TaskSync dashboard - 30 days free, then premium tools starting at only $9/mo.",
      discountCode: "FOUNDERFREE",
      discountAmount: "30-Day Free Trial",
      ctaUrl: "https://tasksync-example.com/founders"
    }
  },
  {
    name: "☕ Artisan Coffee Shop Newsletter",
    description: "Weekly behind-the-scenes roaster notes with a customer gift.",
    input: {
      name: "Groundwork Brews",
      industry: "Food & Beverage",
      goal: "Educate on our new single-origin Ethiopia roast and drive weekend shop visits",
      targetAudience: "Local city coffee connoisseurs and remote workers and food bloggers",
      tone: "Cozy, friendly, educational",
      coreOffer: "Complimentary handcrafted chocolate-chip cookie with any order of our brand new single-origin batch this Saturday-Sunday.",
      discountCode: "ROASTERSNOTE",
      discountAmount: "Free Weekend Pastry",
      ctaUrl: "https://groundworkcoffee-example.com/roaster-notes"
    }
  },
  {
    name: "👟 Premium Athletic Brand Launch",
    description: "Blast to community subscribers offering elite pre-order access.",
    input: {
      name: "Apex Velocity Athletic",
      industry: "Activewear & Fashion",
      goal: "Drive high-intent pre-orders for our new Carbon-Fiber lightweight track shoes",
      targetAudience: "Marathon runners, high-intensity cross-fit trainers, and fitness athletes",
      tone: "Empowering, high-energy, technical",
      coreOffer: "Exclusive early pre-order access window closed to general public with a complimentary pair of breathable athletic running compression socks.",
      discountCode: "APEXRUN",
      discountAmount: "Free Elite Socks with Pre-order",
      ctaUrl: "https://apexrun-example.com/velocity"
    }
  }
];

export default function App() {
  // Campaign database state
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeCampaignId, setActiveCampaignId] = useState<string>("");
  
  // Custom inputs state
  const [inputs, setInputs] = useState<GeneratorInput>({
    name: "",
    industry: "",
    goal: "",
    targetAudience: "",
    tone: "Witty & Relaxed",
    coreOffer: "",
    discountCode: "",
    discountAmount: "",
    ctaUrl: "https://mybrand.example.com/campaign"
  });

  // Generator workflow states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generationStage, setGenerationStage] = useState<string>("");
  const [imageLoading, setImageLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'insights' | 'html' | 'text'>('preview');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  
  // Interactive customizer states
  const [selectedSubjectIdx, setSelectedSubjectIdx] = useState<number>(0);
  const [selectedPreheaderIdx, setSelectedPreheaderIdx] = useState<number>(0);
  const [copiedText, setCopiedText] = useState<string>("");
  const [personalization, setPersonalization] = useState({
    subscriberName: "Sarah",
    discountCode: ""
  });
  const [customColors, setCustomColors] = useState({
    primary: "",
    secondary: "",
    text: ""
  });

  // Visual/Stock Category selection fallback
  const stockThemes = [
    { name: "Neutral Minimal", seed: "office", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80" },
    { name: "Cosmetics & Wellness", seed: "spa", url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80" },
    { name: "Tech / Software", seed: "software", url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80" },
    { name: "Wellness & Food", seed: "coffee", url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80" },
    { name: "Athletic & Running", seed: "fitness", url: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=600&q=80" }
  ];
  const [selectedStockThemeIdx, setSelectedStockThemeIdx] = useState<number>(0);

  // Load from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("email_marketing_campaigns");
      if (stored) {
        const parsed: Campaign[] = JSON.parse(stored);
        setCampaigns(parsed);
        if (parsed.length > 0) {
          setActiveCampaignId(parsed[0].id);
        }
      }
    } catch (e) {
      console.error("Local storage read failure", e);
    }
  }, []);

  // Sync to database
  const saveCampaignsArr = (arr: Campaign[]) => {
    setCampaigns(arr);
    localStorage.setItem("email_marketing_campaigns", JSON.stringify(arr));
  };

  const getActiveCampaign = (): Campaign | undefined => {
    return campaigns.find(c => c.id === activeCampaignId);
  };

  const selectPreset = (preset: typeof PRESET_TEMPLATES[0]) => {
    setInputs(preset.input);
  };

  // Generate complete email materials from back-end server endpoint
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputs.name || !inputs.goal || !inputs.coreOffer) {
      alert("Please provide at least a brand name, campaign goal, and core offer specifics.");
      return;
    }

    setIsLoading(true);
    setGenerationStage("Connecting with Copywriter Agent...");

    const stages = [
      "Analyzing market positioning...",
      "Drafting click-enticing subject lines...",
      "Penning persuasive body paragraphs...",
      "Setting high-converting CTA structure...",
      "Developing audience segment recommendations..."
    ];

    let currentStageIdx = 0;
    const interval = setInterval(() => {
      if (currentStageIdx < stages.length) {
        setGenerationStage(stages[currentStageIdx]);
        currentStageIdx++;
      }
    }, 1500);

    try {
      const response = await fetch("/api/campaign/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs),
      });

      clearInterval(interval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Generation endpoint returned failure");
      }

      const campaignResult = await response.json();

      // Clean default personalization parameters
      setPersonalization({
        subscriberName: "Sarah",
        discountCode: inputs.discountCode || campaignResult.couponCode || ""
      });

      // Synchronize generation color themes
      setCustomColors({
        primary: campaignResult.primaryColor,
        secondary: campaignResult.secondaryColor,
        text: campaignResult.textColor
      });

      const newCampaign: Campaign = {
        id: "camp_" + Date.now(),
        name: `${inputs.name} - ${inputs.goal.slice(0, 30)}...`,
        prompt: JSON.stringify(inputs),
        goal: inputs.goal,
        industry: inputs.industry || "General Retail",
        targetAudience: inputs.targetAudience || "General List",
        tone: inputs.tone,
        emailContent: campaignResult,
        campaignAnalysis: campaignResult.campaignAnalysis,
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })
      };

      const updated = [newCampaign, ...campaigns];
      saveCampaignsArr(updated);
      setActiveCampaignId(newCampaign.id);
      setSelectedSubjectIdx(0);
      setSelectedPreheaderIdx(0);
      setActiveTab('preview');
    } catch (err: any) {
      alert(`Error during copy design: ${err.message || "Please check that your GEMINI_API_KEY is properly set up in settings."}`);
    } finally {
      clearInterval(interval);
      setIsLoading(false);
      setGenerationStage("");
    }
  };

  // Generate dynamic banner on the backend via Gemini 2.5 Image
  const handleGenerateAiImage = async () => {
    const activeCamp = getActiveCampaign();
    if (!activeCamp) return;

    setImageLoading(true);
    try {
      const resp = await fetch("/api/campaign/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: activeCamp.emailContent.heroImagePrompt })
      });

      if (!resp.ok) {
        const errorData = await resp.json();
        throw new Error(errorData.error || "Visual generation endpoint returned service issue.");
      }

      const data = await resp.json();
      if (data.imageUrl) {
        const updated = campaigns.map((c) => {
          if (c.id === activeCamp.id) {
            return { ...c, aiImageUrl: data.imageUrl };
          }
          return c;
        });
        saveCampaignsArr(updated);
      }
    } catch (e: any) {
      console.error(e);
      alert(`Failed to auto-generate image design: ${e.message}. Gracefully utilizing high-contrast curated photography placeholders instead.`);
    } finally {
      setImageLoading(false);
    }
  };

  const handleDeleteCampaign = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = campaigns.filter(c => c.id !== id);
    saveCampaignsArr(updated);
    if (activeCampaignId === id) {
      if (updated.length > 0) {
        setActiveCampaignId(updated[0].id);
      } else {
        setActiveCampaignId("");
      }
    }
  };

  // Compile active variables
  const activeCamp = getActiveCampaign();
  
  // Read current layout variables
  const currentSubjectObj = activeCamp?.emailContent.subjectLines[selectedSubjectIdx] || activeCamp?.emailContent.subjectLines[0];
  const currentSubject = currentSubjectObj ? currentSubjectObj.text : "Special Announcement Inside";
  const currentPreheader = activeCamp?.emailContent.preheaders[selectedPreheaderIdx] || activeCamp?.emailContent.preheaders[0] || "Don't miss this opportunity";

  // Editable email values state
  const handleEditField = (path: 'heroTitle' | 'heroSub' | 'ctaText' | 'headerText', newValue: string) => {
    if (!activeCamp) return;
    const updated = campaigns.map((c) => {
      if (c.id === activeCamp.id) {
        return {
          ...c,
          emailContent: {
            ...c.emailContent,
            [path]: newValue
          }
        };
      }
      return c;
    });
    saveCampaignsArr(updated);
  };

  const handleEditParagraph = (idx: number, text: string) => {
    if (!activeCamp) return;
    const updated = campaigns.map((c) => {
      if (c.id === activeCamp.id) {
        const sectionsCopy = [...c.emailContent.bodySections];
        sectionsCopy[idx] = { ...sectionsCopy[idx], paragraph: text };
        return {
          ...c,
          emailContent: {
            ...c.emailContent,
            bodySections: sectionsCopy
          }
        };
      }
      return c;
    });
    saveCampaignsArr(updated);
  };

  // Compile dynamic preview code
  const compiledHtmlCode = activeCamp ? compileEmailHTML(
    {
      ...activeCamp.emailContent,
      primaryColor: customColors.primary || activeCamp.emailContent.primaryColor,
      secondaryColor: customColors.secondary || activeCamp.emailContent.secondaryColor,
      textColor: customColors.text || activeCamp.emailContent.textColor,
    },
    currentSubject,
    currentPreheader,
    personalization
  ) : "";

  // Plain Text Version builder
  const compiledPlainText = activeCamp ? `
Subject: ${currentSubject}
Preheader/Preview Text: ${currentPreheader}
---------------------------------------------------------
[ ${activeCamp.emailContent.headerText} ]

${activeCamp.emailContent.heroTitle}
${activeCamp.emailContent.heroSub}

${activeCamp.emailContent.bodySections.map(s => `${s.heading ? `${s.heading}\n` : ""}${s.paragraph}`).join("\n\n")}

${personalization.discountCode ? `Your Promo Coupon Code: [ ${personalization.discountCode} ] (${activeCamp.emailContent.discountPercentage || 'Special Reward'})` : ""}

CTA Action Link: ${activeCamp.emailContent.ctaText} -> ${activeCamp.emailContent.ctaUrl || 'See website'}

---------------------------------------------------------
${activeCamp.emailContent.footerText}
` : "";

  const handleCopyClipboard = (text: string, typeLabel: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(typeLabel);
    setTimeout(() => setCopiedText(""), 2000);
  };

  return (
    <div id="app-root" className="min-h-screen bg-neutral-50 text-neutral-800 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. Header Navigation Bar */}
      <nav id="top-navigation" className="bg-white border-b border-neutral-200 sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-md text-white">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <h1 id="app-title" className="text-xl font-bold Tracking-tight text-neutral-900 flex items-center gap-2">
                Email Marketing Campaign Generator
                <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full border border-indigo-100">
                  Powered by Gemini 3.5
                </span>
              </h1>
              <p className="text-xs text-neutral-500">Draft click-worthy subject lines, sales copy, and interactive HTML previews instantly.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5">
            <div className="text-right hidden lg:block">
              <p className="text-xs font-medium text-neutral-600">Saved Campaigns</p>
              <p className="text-xs text-neutral-400 font-mono italic">{campaigns.length} total drafts</p>
            </div>
            <div className="h-8 w-[1px] bg-neutral-200 hidden lg:block" />
            
            {/* Quick Presets selector info badge */}
            <div className="flex items-center gap-2 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-200">
              <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
              <span className="text-xs text-neutral-600 font-medium font-mono">Campaign workspace</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Body Grid Layout */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT AREA: GENERATOR ENGINE & INPUT CONTROLS (5-cols) */}
          <section id="builder-sidebar" className="lg:col-span-5 space-y-6">
            
            {/* Template Presets Quick Slider Accent */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Select a Campaign Preset Template
                </h3>
              </div>
              <p className="text-xs text-neutral-500 mb-4">Click a preset below to instantly populate parameters for high-converting marketing campaigns.</p>
              
              <div className="grid grid-cols-2 gap-2">
                {PRESET_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectPreset(tmpl)}
                    className="p-2.5 text-left text-xs bg-neutral-50 hover:bg-neutral-100 hover:border-neutral-300 border border-neutral-200 rounded-xl transition-all duration-150 flex flex-col justify-between task-preset-button group"
                  >
                    <span className="font-semibold text-neutral-800 line-clamp-1 group-hover:text-blue-600">{tmpl.name}</span>
                    <span className="text-[10px] text-neutral-400 line-clamp-1 mt-1">{tmpl.description}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Interactive parameters form */}
            <form onSubmit={handleGenerate} className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-5">
              <div className="border-b border-neutral-100 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-blue-600" />
                  <h3 className="font-bold text-sm text-neutral-800">Campaign Specifications</h3>
                </div>
                <span className="text-[10px] font-mono text-neutral-400">INPUT ENGINE</span>
              </div>

              {/* Company Info row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="input-brand-name" className="block text-xs font-semibold text-neutral-700">Brand / Brand Name *</label>
                  <input
                    id="input-brand-name"
                    type="text"
                    required
                    value={inputs.name}
                    onChange={(e) => setInputs({ ...inputs, name: e.target.value })}
                    placeholder="e.g., GlowLabs Beauty"
                    className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl transition-all font-medium placeholder:text-neutral-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="input-industry" className="block text-xs font-semibold text-neutral-700">Industry / Niche</label>
                  <input
                    id="input-industry"
                    type="text"
                    value={inputs.industry}
                    onChange={(e) => setInputs({ ...inputs, industry: e.target.value })}
                    placeholder="e.g., Cosmetics & Wellness"
                    className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl transition-all font-medium placeholder:text-neutral-400"
                  />
                </div>
              </div>

              {/* Goal parameters */}
              <div className="space-y-1.5">
                <label htmlFor="input-campaign-goal" className="block text-xs font-semibold text-neutral-700">What is the Campaign Goal? *</label>
                <input
                  id="input-campaign-goal"
                  type="text"
                  required
                  value={inputs.goal}
                  onChange={(e) => setInputs({ ...inputs, goal: e.target.value })}
                  placeholder="e.g., Launch our Summer Solstice organic face serum"
                  className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl transition-all font-medium placeholder:text-neutral-400"
                />
              </div>

              {/* Audience Specific parameters */}
              <div className="space-y-1.5">
                <label htmlFor="input-target-audience" className="block text-xs font-semibold text-neutral-700">Target Audience Description</label>
                <input
                  id="input-target-audience"
                  type="text"
                  value={inputs.targetAudience}
                  onChange={(e) => setInputs({ ...inputs, targetAudience: e.target.value })}
                  placeholder="e.g., Environmentally conscious females aged 20-45"
                  className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl transition-all font-medium placeholder:text-neutral-400"
                />
              </div>

              {/* Tone selection & Core Offer */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="input-tone" className="block text-xs font-semibold text-neutral-700">Tone of Voice</label>
                  <select
                    id="input-tone"
                    value={inputs.tone}
                    onChange={(e) => setInputs({ ...inputs, tone: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-blue-500 rounded-xl transition-all font-medium text-neutral-700"
                  >
                    <option value="Warm, aesthetic, luxurious">Warm & Luxurious</option>
                    <option value="Professional & Educational">Professional & Technical</option>
                    <option value="Empowering & High-Energy">High-Energy & Motivating</option>
                    <option value="Witty, Casual, Friendly">Witty & Playful</option>
                    <option value="Bold & Urgency Scarcity">Urgent & Direct Response</option>
                  </select>
                </div>
                
                <div className="space-y-1.5">
                  <label htmlFor="input-cta-url" className="block text-xs font-semibold text-neutral-700">Destination CTA Link</label>
                  <input
                    id="input-cta-url"
                    type="url"
                    required
                    value={inputs.ctaUrl}
                    onChange={(e) => setInputs({ ...inputs, ctaUrl: e.target.value })}
                    placeholder="https://mysite.com/sale"
                    className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 rounded-xl transition-all font-mono text-neutral-600 text-[11px]"
                  />
                </div>
              </div>

              {/* Core Offer detail description - critical for great copywriting */}
              <div className="space-y-1.5">
                <label htmlFor="input-core-offer" className="block text-xs font-semibold text-neutral-700">What is the Core Offer or Details? *</label>
                <textarea
                  id="input-core-offer"
                  required
                  rows={4}
                  value={inputs.coreOffer}
                  onChange={(e) => setInputs({ ...inputs, coreOffer: e.target.value })}
                  placeholder="Describe your special offer. For example: 20% off all bundles plus free skin consultation card with every bottle."
                  className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 rounded-xl transition-all font-medium placeholder:text-neutral-400"
                />
              </div>

              {/* Optional incentives (promo codes, discount percentage badges) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="input-discount-code" className="block text-xs font-semibold text-neutral-700">Coupon Promo Code (Optional)</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-3 h-3.5 w-3.5 text-neutral-400" />
                    <input
                      id="input-discount-code"
                      type="text"
                      value={inputs.discountCode}
                      onChange={(e) => setInputs({ ...inputs, discountCode: e.target.value })}
                      placeholder="e.g., SOLGOLDEN"
                      className="w-full text-xs pl-9 pr-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 rounded-xl font-mono uppercase text-neutral-800 placeholder:normal-case placeholder:font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="input-discount-amount" className="block text-xs font-semibold text-neutral-700">Discount Amount / Value (Optional)</label>
                  <input
                    id="input-discount-amount"
                    type="text"
                    value={inputs.discountAmount}
                    onChange={(e) => setInputs({ ...inputs, discountAmount: e.target.value })}
                    placeholder="e.g., 20% Off, Free Gift"
                    className="w-full text-xs px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-blue-500 focus:ring-1 focus:focus:ring-blue-500 rounded-xl transition-all font-medium placeholder:text-neutral-400"
                  />
                </div>
              </div>

              {/* Click submission trigger action */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 text-xs shadow-md shadow-blue-200 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                    <span>Analyzing & Designing Copy...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 fill-white" />
                    <span>Generate Email Campaign Materials</span>
                  </>
                )}
              </button>

              {/* Generation Logging stage updates */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-blue-50 text-blue-800 p-3 rounded-xl border border-blue-100 text-xs flex items-center gap-2.5 mt-2 overflow-hidden"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1.5 font-semibold text-blue-900">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        Campaign Synthesizer Online
                      </div>
                      <span className="text-blue-600 text-[11px] font-mono leading-tight">{generationStage}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </form>

            {/* Campaign draft list manager section (DURABLE CLOUD-LIKE STORAGE) */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-1.5">
                  <Inbox className="h-4 w-4 text-neutral-500" />
                  Your Drafts History ({campaigns.length})
                </h3>
                {campaigns.length > 0 && (
                  <button 
                    type="button"
                    onClick={() => {
                      if (confirm("Clear all campaign drafts from your list?")) {
                        saveCampaignsArr([]);
                        setActiveCampaignId("");
                      }
                    }}
                    className="text-[10px] text-rose-600 hover:underline flex items-center gap-0.5 font-semibold"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {campaigns.length === 0 ? (
                <div className="p-8 text-center bg-neutral-50 rounded-xl border border-dashed border-neutral-200 text-xs text-neutral-400 font-mono">
                  No campaigns generated yet.<br />Submit the form above to start.
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {campaigns.map((c) => {
                    const isActive = c.id === activeCampaignId;
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setActiveCampaignId(c.id);
                          // Initialize customization state corresponding to selected campaign attributes
                          setPersonalization({
                            subscriberName: "Sarah",
                            discountCode: c.emailContent.couponCode || ""
                          });
                          setCustomColors({
                            primary: c.emailContent.primaryColor,
                            secondary: c.emailContent.secondaryColor,
                            text: c.emailContent.textColor
                          });
                          setSelectedSubjectIdx(0);
                          setSelectedPreheaderIdx(0);
                        }}
                        className={`p-3 text-left rounded-xl text-xs cursor-pointer border transition-all flex items-center justify-between gap-3 group relative overflow-hidden ${
                          isActive 
                            ? 'bg-blue-50/70 border-blue-200 shadow-sm' 
                            : 'bg-white hover:bg-neutral-50 border-neutral-100'
                        }`}
                      >
                        <div className="space-y-1 overflow-hidden">
                          <p className="font-bold text-neutral-800 truncate">{c.emailContent.headerText || c.name}</p>
                          <div className="flex items-center gap-2 text-[10px] text-neutral-400">
                            <span className="font-mono bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[9px] truncate">{c.industry}</span>
                            <span className="truncate flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{c.createdAt}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteCampaign(c.id, e)}
                          title="Delete draft"
                          className="text-neutral-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </section>

          {/* RIGHT AREA: CAMPAIGN OUTPUTS DISPLAY (7-cols) */}
          <section id="campaign-viewers" className="lg:col-span-12 xl:col-span-7 space-y-6">
            
            {!activeCamp ? (
              /* EMPTY PLACEHOLDER SCREEN */
              <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center shadow-sm space-y-6 flex flex-col items-center justify-center min-h-[500px]">
                <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <Mail className="h-8 w-8 animate-pulse" />
                </div>
                <div className="max-w-md mx-auto space-y-2">
                  <h2 className="text-lg font-bold text-neutral-900 font-display">Your Campaign Workspace Awaits</h2>
                  <p className="text-xs text-neutral-500 font-medium leading-relaxed">
                    Instantly draft fully styled, beautiful sales emails. Fill out the settings form on the left or select a template to generate complete campaign blueprints, visuals recommendations, target demographics, and customizable templates.
                  </p>
                </div>
                
                {/* Visual template helpers */}
                <div className="text-xs font-mono text-neutral-400 flex items-center gap-2 mt-4 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-100">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  Tip: Choose Sol Skincare template for a gorgeous live demo!
                </div>
              </div>
            ) : (
              /* CAMPAIGN WORKSPACE LAYOUT */
              <div className="space-y-6">
                
                {/* Workspace Title bar */}
                <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 font-mono tracking-wider uppercase">Active Draft Workspace</span>
                    <h2 className="text-base font-bold text-neutral-900 line-clamp-1">
                      {activeCamp.emailContent.headerText} - {activeCamp.emailContent.heroTitle}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyClipboard(compiledHtmlCode, "HTML Code")}
                      className="px-3 py-1.5 text-xs bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-all flex items-center gap-1.5"
                    >
                      <Code className="h-3.5 w-3.5" />
                      <span>{copiedText === "HTML Code" ? "Copied HTML!" : "Get HTML Code"}</span>
                    </button>
                  </div>
                </div>

                {/* Sub-Selection Panel: Subject Lines Testing & Preheaders */}
                <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-4">
                  <div className="border-b border-neutral-100 pb-3">
                    <h3 className="text-xs font-bold text-neutral-800 uppercase tracking-wide flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-indigo-600" />
                      Subject Line Optimization & Testing
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Select a drafted angle variation below to preview and package in the compiled campaign template</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    
                    {/* Subject lines list */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest leading-none">Subject Line Variant (A/B Tests)</p>
                      <div className="space-y-1.5">
                        {activeCamp.emailContent.subjectLines.slice(0, 4).map((sj, idx) => {
                          const isSel = idx === selectedSubjectIdx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedSubjectIdx(idx)}
                              className={`w-full text-left p-2.5 rounded-xl text-xs border transition-all text-neutral-700 flex flex-col gap-1 ${
                                isSel 
                                  ? 'bg-blue-50/50 border-blue-400 ring-1 ring-blue-400' 
                                  : 'bg-neutral-50 hover:bg-neutral-100/50 border-neutral-200'
                              }`}
                            >
                              <span className="text-[9px] font-bold text-blue-600 font-mono">{sj.type} Angle</span>
                              <span className="font-semibold line-clamp-2 leading-snug">"{sj.text}"</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Preheaders Options list */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest leading-none">Preheader / Preview text</p>
                      <div className="space-y-1.5">
                        {activeCamp.emailContent.preheaders.slice(0, 2).map((ph, idx) => {
                          const isSel = idx === selectedPreheaderIdx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedPreheaderIdx(idx)}
                              className={`w-full text-left p-3 rounded-xl text-xs border transition-all text-neutral-700 flex flex-col gap-1 ${
                                isSel 
                                  ? 'bg-blue-50/50 border-blue-400 ring-1 ring-blue-400' 
                                  : 'bg-neutral-50 hover:bg-neutral-100/50 border-neutral-200'
                              }`}
                            >
                              <span className="text-[9px] font-bold text-indigo-600 font-mono">Option {idx + 1}</span>
                              <span className="font-medium line-clamp-2 leading-relaxed italic">"{ph}"</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Display current configured metadata */}
                      <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 text-xs text-neutral-500 space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 font-mono uppercase">
                          <span>Payload Preview Info</span>
                        </div>
                        <p className="line-clamp-1 leading-snug"><span className="font-semibold text-neutral-700">Subj:</span> {currentSubject}</p>
                        <p className="line-clamp-1 leading-snug"><span className="font-semibold text-neutral-700">Prehead:</span> {currentPreheader}</p>
                      </div>

                    </div>

                  </div>
                </div>

                {/* Primary Working Tab Sections layout */}
                <div className="space-y-4">
                  
                  {/* Working tabs select bar */}
                  <div className="border-b border-neutral-200 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className={`pb-3 px-3.5 font-bold text-xs transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
                        activeTab === 'preview' 
                          ? 'border-blue-600 text-blue-600' 
                          : 'border-transparent text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      <Eye className="h-4 w-4" />
                      Live Customizer Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('insights')}
                      className={`pb-3 px-3.5 font-bold text-xs transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
                        activeTab === 'insights' 
                          ? 'border-blue-600 text-blue-600' 
                          : 'border-transparent text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      <BookOpen className="h-4 w-4" />
                      Target Strategy & Segments
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('html')}
                      className={`pb-3 px-3.5 font-bold text-xs transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
                        activeTab === 'html' 
                          ? 'border-blue-600 text-blue-600' 
                          : 'border-transparent text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      <Code className="h-4 w-4" />
                      Raw Export HTML Code
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('text')}
                      className={`pb-3 px-3.5 font-bold text-xs transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
                        activeTab === 'text' 
                          ? 'border-blue-600 text-blue-600' 
                          : 'border-transparent text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      <FileText className="h-4 w-4" />
                      Plain text Alternate
                    </button>
                  </div>

                  {/* TAB 1: LIVE INTERACTIVE EMAIL CUSTOMIZER AND WRITING CANVAS */}
                  {activeTab === 'preview' && (
                    <div className="space-y-4">
                      
                      {/* Personalizer parameters and viewport switcher control panel */}
                      <div className="bg-white p-4 rounded-xl border border-neutral-200 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                        
                        {/* Dynamic customizer values overrides */}
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-bold text-neutral-500 uppercase font-mono mr-1">Variable test:</span>
                            <input
                              type="text"
                              value={personalization.subscriberName}
                              onChange={(e) => setPersonalization({ ...personalization, subscriberName: e.target.value })}
                              placeholder="Sarah"
                              title="Mock subscriber name"
                              className="px-2.5 py-1 text-xs border border-neutral-200 focus:border-blue-500 bg-neutral-50 hover:bg-neutral-100 focus:bg-white rounded-lg w-24 font-semibold text-neutral-700"
                            />
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Coupon:</span>
                            <input
                              type="text"
                              value={personalization.discountCode}
                              onChange={(e) => setPersonalization({ ...personalization, discountCode: e.target.value })}
                              placeholder="Discount Code"
                              title="Dynamic Coupon code placeholder"
                              className="px-2.5 py-1 text-xs border border-neutral-200 focus:border-blue-500 bg-neutral-50 hover:bg-neutral-100 focus:bg-white rounded-lg w-28 font-mono text-[11px]"
                            />
                          </div>
                        </div>

                        {/* Viewport resizing helper and color palette customize */}
                        <div className="flex items-center justify-between w-full md:w-auto gap-4">
                          
                          {/* Simulating color customized overrides */}
                          <div className="flex items-center gap-1.5">
                            <Palette className="h-3.5 w-3.5 text-neutral-400" />
                            <select
                              value={customColors.primary}
                              onChange={(e) => setCustomColors({ ...customColors, primary: e.target.value })}
                              title="Primary Brand Theme Color"
                              className="px-2 py-1 text-xs border border-neutral-200 font-mono rounded-lg text-neutral-600 bg-neutral-50 hover:bg-neutral-100 text-[10px]"
                            >
                              <option value="">Default AI Theme</option>
                              <option value="#3b82f6" style={{color: '#3b82f6'}}>Blue</option>
                              <option value="#10b981" style={{color: '#10b981'}}>Emerald Green</option>
                              <option value="#ec4899" style={{color: '#ec4899'}}>Pink</option>
                              <option value="#f97316" style={{color: '#f97316'}}>Orange</option>
                              <option value="#1e293b" style={{color: '#1e293b'}}>Deep Slate</option>
                              <option value="#8b5cf6" style={{color: '#8b5cf6'}}>Purple</option>
                              <option value="#be185d" style={{color: '#be185d'}}>Ruby Red</option>
                            </select>
                          </div>
                          
                          <div className="flex items-center bg-neutral-100 p-0.5 rounded-lg border border-neutral-200">
                            <button
                              type="button"
                              onClick={() => setPreviewViewport('desktop')}
                              title="Desktop View"
                              className={`p-1 rounded-md transition-all ${
                                previewViewport === 'desktop' ? 'bg-white text-slate-800 shadow-xs' : 'text-neutral-400 hover:text-neutral-700'
                              }`}
                            >
                              <Monitor className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewViewport('mobile')}
                              title="Mobile View"
                              className={`p-1 rounded-md transition-all ${
                                previewViewport === 'mobile' ? 'bg-white text-slate-800 shadow-xs' : 'text-neutral-400 hover:text-neutral-700'
                              }`}
                            >
                              <Smartphone className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Interactive Live simulated Email Client Previewer */}
                      <div className="flex justify-center transition-all duration-300">
                        <div 
                          className={`bg-neutral-100 border border-neutral-200 p-4 rounded-2xl w-full shadow-inner relative transition-all duration-300 ${
                            previewViewport === 'mobile' ? 'max-w-sm' : 'max-w-3xl'
                          }`}
                        >
                          
                          {/* Responsive phone notch frame if mobile viewport selected */}
                          {previewViewport === 'mobile' && (
                            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full z-10 flex items-center justify-center">
                              <span className="w-1.5 h-1.5 bg-slate-800 rounded-full"></span>
                            </div>
                          )}

                          {/* Top Simulated Client Envelope */}
                          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-neutral-200">
                            
                            <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-100 text-[11px] text-neutral-500 space-y-1 font-mono">
                              <div className="flex justify-between items-center text-neutral-400">
                                <span>Simulated Inbox Client</span>
                                <span className="bg-indigo-50 text-indigo-600 px-1.5 py-0.2 rounded font-semibold text-[9px] uppercase">Interactive Live Edit</span>
                              </div>
                              <p><span className="font-bold text-neutral-700">From:</span> {activeCamp.emailContent.headerText} &lt;newsletter@smartbrand.com&gt;</p>
                              <p><span className="font-bold text-neutral-700">To:</span> {personalization.subscriberName || "Subscriber"} &lt;recipient@example.com&gt;</p>
                              <p><span className="font-bold text-neutral-700">Subject:</span> <span className="text-indigo-600 font-semibold italic">"{currentSubject}"</span></p>
                            </div>

                            {/* EMAIL TEMPLATE BODY INTERACTIVE CONTAINER */}
                            <div className="p-4 sm:p-6 bg-[#F9FAFB]">
                              <div className="bg-white rounded-xl border border-neutral-100 overflow-hidden shadow-xs max-w-lg mx-auto">
                                
                                {/* Header */}
                                <div className="p-4 text-center border-b border-neutral-100 bg-white">
                                  <input
                                    type="text"
                                    value={activeCamp.emailContent.headerText}
                                    onChange={(e) => handleEditField('headerText', e.target.value)}
                                    title="Edit Header text"
                                    className="font-bold text-neutral-800 text-center uppercase tracking-wider text-xs focus:bg-amber-50 rounded px-1 max-w-full text-blue-600 border border-dashed border-neutral-200"
                                  />
                                </div>

                                {/* Banner Visual & Hero Header area */}
                                <div 
                                  style={{ backgroundColor: customColors.primary || activeCamp.emailContent.primaryColor }}
                                  className="p-8 text-center text-white relative group"
                                >
                                  
                                  {/* Title & subtitle copy */}
                                  <div className="relative z-10 space-y-2">
                                    <textarea
                                      rows={2}
                                      value={activeCamp.emailContent.heroTitle}
                                      onChange={(e) => handleEditField('heroTitle', e.target.value)}
                                      title="Click to edit headline"
                                      className="font-extrabold text-lg sm:text-2xl leading-tight text-white border border-dashed border-white/20 focus:border-white text-center w-full bg-transparent focus:bg-black/20 rounded resize-none"
                                    />
                                    <textarea
                                      rows={2}
                                      value={activeCamp.emailContent.heroSub}
                                      onChange={(e) => handleEditField('heroSub', e.target.value)}
                                      title="Click to edit subhead"
                                      className="text-xs sm:text-sm text-white/95 border border-dashed border-white/20 focus:border-white text-center w-full bg-transparent focus:bg-black/20 rounded resize-none mt-1"
                                    />
                                  </div>

                                  {/* Dynamic stock imagery section inside preview */}
                                  <div className="mt-5 relative h-36 rounded-lg overflow-hidden border border-white/10 shadow-sm group">
                                    
                                    {imageLoading ? (
                                      <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center gap-1 text-white z-10">
                                        <RefreshCw className="h-5 w-5 animate-spin" />
                                        <span className="text-[10px] font-mono">Synthesizing AI Graphics...</span>
                                      </div>
                                    ) : null}

                                    <img 
                                      src={activeCamp.aiImageUrl || stockThemes[selectedStockThemeIdx].url} 
                                      alt="Campaign promo illustration" 
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                                    />
                                    
                                    {/* Action button overlay to trigger server-side Gemini 2.5 flash image generation */}
                                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-1.5 p-2 text-center text-white">
                                      <p className="text-[9px] text-neutral-200">Suggested: "{activeCamp.emailContent.heroImagePrompt.slice(0, 50)}..."</p>
                                      
                                      <button
                                        type="button"
                                        onClick={handleGenerateAiImage}
                                        disabled={imageLoading}
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[9px] px-2.5 py-1 rounded shadow-md flex items-center gap-1 transition-all"
                                      >
                                        <Sparkles className="h-2.5 w-2.5" />
                                        <span>Generate AI Promo Graphic</span>
                                      </button>
                                    </div>

                                  </div>
                                  
                                  {/* Alternate category images selector */}
                                  <div className="mt-3.5 flex flex-wrap gap-1 items-center justify-center relative z-10">
                                    <span className="text-[9px] text-white/80 font-mono">Change Stock Concept:</span>
                                    {stockThemes.map((st, i) => (
                                      <button
                                        key={i}
                                        type="button"
                                        onClick={() => {
                                          setSelectedStockThemeIdx(i);
                                          // reset customized AI design to toggle theme
                                          if (activeCamp.aiImageUrl) {
                                            const updated = campaigns.map(c => c.id === activeCamp.id ? { ...c, aiImageUrl: undefined } : c);
                                            saveCampaignsArr(updated);
                                          }
                                        }}
                                        className={`px-1.5 py-0.5 rounded text-[8px] border transition-all ${
                                          i === selectedStockThemeIdx && !activeCamp.aiImageUrl
                                            ? "bg-white text-neutral-800 border-white"
                                            : "bg-transparent text-white border-white/20 hover:border-white"
                                        }`}
                                      >
                                        {st.name}
                                      </button>
                                    ))}
                                  </div>

                                </div>

                                {/* Body Sections Copy */}
                                <div className="p-5 sm:p-6 space-y-4 bg-white text-xs text-neutral-600 leading-relaxed text-left">
                                  {activeCamp.emailContent.bodySections.map((sec, idx) => (
                                    <div key={idx} className="space-y-1 block border border-dashed border-neutral-100 p-2 hover:border-blue-300 rounded group">
                                      <span className="text-[8px] font-mono text-neutral-400 uppercase">Section Paragraph {idx + 1}</span>
                                      {sec.heading && (
                                        <p className="font-bold text-neutral-800 text-sm">{sec.heading}</p>
                                      )}
                                      <textarea
                                        rows={3}
                                        value={sec.paragraph}
                                        onChange={(e) => handleEditParagraph(idx, e.target.value)}
                                        className="w-full text-xs text-neutral-600 bg-transparent border-0 focus:bg-neutral-50/50 outline-none p-1 resize-none"
                                        title="Click to write custom edits"
                                      />
                                    </div>
                                  ))}

                                  {/* Interactive Custom Coupon Promo Box if discount settings exist */}
                                  {personalization.discountCode && (
                                    <div className="bg-neutral-50 border-2 border-dashed rounded-xl p-4 text-center space-y-1.5" style={{ borderColor: customColors.secondary || activeCamp.emailContent.secondaryColor }}>
                                      <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Use Coupon Promo Code</p>
                                      <span className="inline-block text-lg font-mono font-black py-1 px-3 bg-white border border-neutral-200 rounded text-neutral-800">
                                        {personalization.discountCode}
                                      </span>
                                      {activeCamp.emailContent.discountPercentage && (
                                        <p className="text-[10px] text-neutral-500 font-medium font-mono">Special Reward: {activeCamp.emailContent.discountPercentage}</p>
                                      )}
                                    </div>
                                  )}

                                  {/* Call to action element preview button */}
                                  <div className="text-center pt-4">
                                    <input
                                      type="text"
                                      value={activeCamp.emailContent.ctaText}
                                      onChange={(e) => handleEditField('ctaText', e.target.value)}
                                      style={{ backgroundColor: customColors.primary || activeCamp.emailContent.primaryColor }}
                                      title="Edit CTA text value"
                                      className="inline-block text-white font-bold text-xs px-6 py-2.5 rounded-lg shadow-sm hover:opacity-95 text-center cursor-pointer border border-dashed border-transparent focus:border-white focus:bg-slate-900 w-auto text-ellipsis"
                                    />
                                    <p className="text-[10px] text-neutral-400 mt-1 italic font-mono truncate">{activeCamp.emailContent.ctaUrl}</p>
                                  </div>

                                </div>

                                {/* Footer Block */}
                                <div className="p-6 bg-neutral-50 border-t border-neutral-100 text-center text-[10px] text-neutral-400 space-y-2">
                                  <p className="leading-relaxed">
                                    {activeCamp.emailContent.footerText.replace(/\[Subscriber Name\]/g, 'Subscriber')}
                                  </p>
                                  <p className="text-[9px]">
                                    You received this message from digital subscriptions list. <br />
                                    <span className="underline cursor-pointer hover:text-neutral-600 mr-2">Unsubscribe</span> | <span className="underline cursor-pointer hover:text-neutral-600">Preferences</span>
                                  </p>
                                </div>

                              </div>
                            </div>

                          </div>

                        </div>
                      </div>

                    </div>
                  )}

                  {/* TAB 2: AUDIENCE RE-TARGETING SEGMENTS AND SEND METRICS (BENTO GRID) */}
                  {activeTab === 'insights' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Audiences Segment targets */}
                      <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm space-y-3">
                        <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Suggested Target List Segments</h4>
                        <div className="space-y-2">
                          {activeCamp.campaignAnalysis.suggestedSegmentList.map((seg, i) => (
                            <div key={i} className="flex gap-2.5 items-start text-xs bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                              <span className="flex items-center justify-center p-1 bg-blue-100 text-blue-700 font-black text-[9px] rounded-full h-5 w-5">
                                {i+1}
                              </span>
                              <p className="font-semibold text-neutral-700 leading-snug">{seg}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Best timing suggestions */}
                      <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Suggested Broadcast Launch Time</h4>
                          <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 flex gap-3 items-start text-xs">
                            <Clock className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-amber-900">Optimal Send Times</p>
                              <p className="text-neutral-600 mt-1">{activeCamp.campaignAnalysis.bestTimeToSend}</p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-1 text-xs">
                          <p className="font-bold text-neutral-800">Direct Value Proposition</p>
                          <p className="italic text-neutral-500">"{activeCamp.campaignAnalysis.valueProposition}"</p>
                        </div>
                      </div>

                      {/* Audience fit assessment analysis */}
                      <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm space-y-2 md:col-span-2">
                        <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Copywriter Audience fit Assessment</h4>
                        <p className="text-xs text-neutral-600 leading-relaxed font-semibold">
                          {activeCamp.campaignAnalysis.targetAudience}
                        </p>
                        <p className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
                          <span className="font-bold text-neutral-500">Suggested Campaign Strategy:</span> {activeCamp.campaignAnalysis.sendingStrategy}
                        </p>
                      </div>

                    </div>
                  )}

                  {/* TAB 3: MARKETING INTEGRATION EXPORTER RAW HTML SCREEN */}
                  {activeTab === 'html' && (
                    <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-neutral-800">Responsive Email HTML Output</h4>
                          <p className="text-xs text-neutral-500">Copy the compiled inline-styled code below. Ready for Mailchimp, Klaviyo, SendGrid etc.</p>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => handleCopyClipboard(compiledHtmlCode, "Live HTML Code")}
                          className="px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 text-white rounded-lg hover:bg-slate-800 transition-all font-semibold flex items-center gap-1.5"
                        >
                          {copiedText === "Live HTML Code" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy HTML Code</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="relative">
                        <textarea
                          readOnly
                          rows={14}
                          value={compiledHtmlCode}
                          className="w-full bg-slate-950 text-emerald-400 font-mono text-[10.5px] p-4 rounded-xl border border-neutral-800/80 outline-none leading-relaxed"
                          title="HTML payload block"
                        />
                        <div className="absolute bottom-3 right-3 bg-slate-900 text-[10px] text-slate-400 px-2 py-1 rounded font-mono select-none">
                          {compiledHtmlCode.length.toLocaleString()} characters
                        </div>
                      </div>

                      <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-2 text-xs">
                        <p className="font-bold text-neutral-800 flex items-center gap-1">
                          <Info className="h-4 w-4 text-blue-500" />
                          How to Import This Into Your Platform
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-neutral-600 leading-normal text-[11px]">
                          <li><span className="font-bold text-neutral-700">Mailchimp:</span> Choose "Code Your Own" &gt; "Paste In HTML" when designing your campaign email.</li>
                          <li><span className="font-bold text-neutral-700">Klaviyo:</span> Select "HTML / Drag and Drop" &gt; "Use Plain HTML Code Editor" when building template modules.</li>
                          <li><span className="font-bold text-neutral-700">Gmail Outreach:</span> Paste the direct generated layout preview directly into draft body blocks seamlessly.</li>
                        </ul>
                      </div>

                    </div>
                  )}

                  {/* TAB 4: PLAIN TEXT ALTERNATE VIEW */}
                  {activeTab === 'text' && (
                    <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-neutral-800">Plain-Text Alternative Copy</h4>
                          <p className="text-xs text-neutral-500">Perfect for quick fallback mail setups or simple direct outreach outreach.</p>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => handleCopyClipboard(compiledPlainText, "Plain text Code")}
                          className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all font-semibold flex items-center gap-1.5"
                        >
                          {copiedText === "Plain text Code" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Plain Text</span>
                            </>
                          )}
                        </button>
                      </div>

                      <textarea
                        readOnly
                        rows={14}
                        value={compiledPlainText}
                        className="w-full bg-slate-50 text-slate-700 font-mono text-[11px] p-4 rounded-xl border border-neutral-200 outline-none leading-relaxed"
                        title="Plain-text representation block"
                      />
                    </div>
                  )}

                </div>

              </div>
            )}

          </section>

        </div>
      </main>

      {/* Persistent global footer credits */}
      <footer id="app-footer" className="mt-16 bg-white border-t border-neutral-200 py-8 px-6 text-center text-xs text-neutral-500 font-mono">
        <p>© 2026 Email Marketing Campaign Generator. All rights reserved.</p>
        <p className="mt-1 text-neutral-400">Crafted with modern direct-response strategies & Server-side Gemini intelligence.</p>
      </footer>

    </div>
  );
}
