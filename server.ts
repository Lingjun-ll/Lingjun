import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Validate API Key
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is missing. AI features will require custom setting or will fail.");
}

// Lazy init SDK as recommended
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing. Please add it to your secrets or environment configuration.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. Generate core campaign materials
app.post("/api/campaign/generate", async (req, res) => {
  try {
    const { name, industry, goal, targetAudience, tone, coreOffer, discountCode, discountAmount, ctaUrl } = req.body;

    if (!name || !goal || !coreOffer) {
      return res.status(400).json({ error: "Missing required fields (brand name, campaign goal, or core offer Details)." });
    }

    const ai = getAi();

    const campaignSchema = {
      type: Type.OBJECT,
      properties: {
        subjectLines: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: "Type of subject line (e.g., Benefit-Driven, Curiosity Gap, Urgency/Scarcity, Friendly/Personal)" },
              text: { type: Type.STRING, description: "The actual email subject line draft." }
            },
            required: ["type", "text"]
          }
        },
        preheaders: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2 custom-crafted catchy preheader subtexts (preview text) accompanying the subject line."
        },
        primaryColor: { type: Type.STRING, description: "Suggested primary brand/CTA hex color code that fits the tone (e.g. '#2563EB')." },
        secondaryColor: { type: Type.STRING, description: "Suggested accent hex color code for buttons or highlights (e.g. '#10B981')." },
        textColor: { type: Type.STRING, description: "Suggested high contrast body text hex color (neutral dark, e.g. '#1F2937')." },
        headerText: { type: Type.STRING, description: "Short header text representing the store/brand (usually brand name or logo text, e.g., 'GlowLabs Beauty')." },
        heroTitle: { type: Type.STRING, description: "Big, bold, highly engaging headline for the email hero banner (e.g., 'Unlock Your Best Skin Yet 🌟')." },
        heroSub: { type: Type.STRING, description: "Strong subheadline under the hero title that clarifies the offer (e.g., 'Get 20% off our best selling botanical serums. Limited time offer.')." },
        heroImagePrompt: { type: Type.STRING, description: "Rich, descriptive prompt suitable for an AI Image Generator to create a promotional email banner. (e.g., 'A luxurious close-up of amber skincare bottles resting on stone with botanical green leaves surrounding them, professional product photography, golden lighting')." },
        heroImageKeyword: { type: Type.STRING, description: "A simple 1-2 word noun keyword matching the product/style to fetch general photography placeholder (e.g., 'cosmetics', 'wellness')." },
        bodySections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              heading: { type: Type.STRING, description: "Optional section heading (e.g., 'Why choose natural ingredients?')" },
              paragraph: { type: Type.STRING, description: "Rich copy paragraph, written directly to the subscriber. Uses natural, high-converting language. Must support placeholders like [Subscriber Name] or specific discount specifics seamlessly." }
            },
            required: ["paragraph"]
          }
        },
        ctaText: { type: Type.STRING, description: "Clear, action-oriented call to action text (e.g., 'Shop the Sale Now')." },
        footerText: { type: Type.STRING, description: "Custom professional footer text detailing unsubscribe notice, company physical address placeholder, copyright, etc." },
        campaignAnalysis: {
          type: Type.OBJECT,
          properties: {
            targetAudience: { type: Type.STRING, description: "Brief analysis describing why the campaign appeals to this audience." },
            sendingStrategy: { type: Type.STRING, description: "Suggested launch strategy (e.g., send window, follow-up cycle)." },
            suggestedSegmentList: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Suggested lists/segments to send this to (e.g., 'Highly engaged buyers', 'Lapsed customers 60d')."
            },
            bestTimeToSend: { type: Type.STRING, description: "Optimal days and times to run the broadcast for best open rates." },
            valueProposition: { type: Type.STRING, description: "Underlying emotional or economic hook used in this campaign copy." }
          },
          required: ["targetAudience", "sendingStrategy", "suggestedSegmentList", "bestTimeToSend", "valueProposition"]
        }
      },
      required: [
        "subjectLines",
        "preheaders",
        "primaryColor",
        "secondaryColor",
        "textColor",
        "headerText",
        "heroTitle",
        "heroSub",
        "heroImagePrompt",
        "heroImageKeyword",
        "bodySections",
        "ctaText",
        "footerText",
        "campaignAnalysis"
      ]
    };

    const promptText = `
      You are an elite, world-class copywriter and email marketer. Generate a complete marketing email broadcast campaign based on the following brand context and campaign parameters:
      - Brand/Company Name: "${name}"
      - Industry/Niche: "${industry || 'General retail'}"
      - Campaign Core Goal: "${goal}"
      - Core Offer or Promotion: "${coreOffer}"
      - Target Audience: "${targetAudience || 'Subscribers and customers'}"
      - Desired Tone of Voice: "${tone || 'Friendly & Professional'}"
      ${discountCode ? `- Discount Code: "${discountCode}"` : ''}
      ${discountAmount ? `- Discount Offer Value: "${discountAmount}"` : ''}
      ${ctaUrl ? `- Destination CTA Link: "${ctaUrl}"` : ''}

      Craft compelling, highly personalized email copy designed for high engagement and conversion rates. Keep body text punchy, readable, and structured nicely into sections. Incorporate any discounts gracefully. Use placeholders like [Subscriber Name] naturally so keys can be replaced.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: campaignSchema,
        systemInstruction: "You are an expert direct-response copywriter and marketing planner. Your task is to output perfect marketing campaigns fitting the provided database structure.",
      }
    });

    const bodyText = response.text;
    if (!bodyText) {
      throw new Error("No response received from the campaign generation model.");
    }

    const campaignResult = JSON.parse(bodyText.trim());
    return res.json(campaignResult);
  } catch (error: any) {
    console.error("Error generating campaign:", error);
    return res.status(500).json({ error: error.message || "Failed to generate campaign" });
  }
});

// 2. Optional visual generation endpoint (Gemini 2.5 Image generation)
app.post("/api/campaign/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "No prompt provided for visual generation." });
    }

    const ai = getAi();
    console.log(`Generating banner image for prompt: "${prompt}"...`);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: `${prompt}, modern design, vibrant colors, marketing banner, high quality photography` },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      },
    });

    // Find the image part to send back
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Bytes = part.inlineData.data;
          return res.json({ imageUrl: `data:image/png;base64,${base64Bytes}` });
        }
      }
    }

    throw new Error("The image generation model completed but did not return any image bytes.");
  } catch (error: any) {
    console.error("Error creating AI visual:", error);
    return res.status(500).json({ error: error.message || "Failed to generate AI visual" });
  }
});

// Server boot and Vite dev-mode setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Email campaign manager server online at http://0.0.0.0:${PORT}`);
  });
}

startServer();
