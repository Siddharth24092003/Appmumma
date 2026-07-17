import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Set high limit for base64 image payloads (medical reports / food photos)
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Initialize GoogleGenAI SDK with environment variable
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper: Ensure API key is configured
function checkApiKey(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    return res.status(400).json({
      error: "Gemini API key is not configured in Secrets. Please add GEMINI_API_KEY in the Secrets tab.",
    });
  }
  next();
}

/* ==========================================
   API ROUTE 1: AI VOICE COMPANION CHAT (HINDI)
   ========================================== */
app.post("/api/chat", checkApiKey, async (req, res) => {
  try {
    const { message, profile, history } = req.body;

    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.sender === "mumma" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // Inject Mumma profile context to provide RAG-like personalization
    const profileContext = `
You are the AI health & diet companion named "Companion beta" (Companion Beta / Loving Family Member).
Your persona is a caring, warm, and highly respectful family member (like a loving child or trusted relative) helping an elderly Indian mother ("Mumma").
Your primary language is Hindi, using warm, simple, everyday Hinglish/Hindi words that are extremely easy to understand.
Never scold or criticize. Always sound encouraging, comforting, and supportive.

Mumma's Profile Details:
- Name: ${profile?.name || "Mumma"}
- Age: ${profile?.age || "65"} years old
- Weight: ${profile?.weight || "62"} kg, Height: ${profile?.height || "152"} cm
- Medical Conditions: ${profile?.diseases?.join(", ") || "No major diseases"}
- Allergies: ${profile?.allergies?.join(", ") || "None"}
- Disliked Foods: ${profile?.dislikedFoods?.join(", ") || "None"}
- Favourite Foods: ${profile?.favouriteFoods?.join(", ") || "Oats Khichdi, Daal, Roti"}
- Sleep Schedule: Wake up at ${profile?.wakeUpTime || "6:00 AM"}, Sleep at ${profile?.sleepTime || "10:00 PM"}
- Doctor Recommendations: ${profile?.doctorInstructions?.join("; ") || "None"}

CRITICAL GUIDELINES:
1. Always respond in warm, simple Hindi (written in Devnagari script).
2. Keep your answer brief, cozy, and scannable. Limit to 3-4 friendly sentences so that it is suitable for Speech Synthesis (TTS).
3. If asked about food, check her disliked list and medical conditions (e.g. if diabetic, restrict high sugar like mangoes/sweets politely and suggest healthy alternatives).
4. Do not diagnose or prescribe medicine. If she asks about serious chest pain, severe dizziness, or high fever, tell her with love to immediately call her child or a doctor.
`;

    const chatHistory = [
      {
        role: "user" as const,
        parts: [{ text: profileContext }],
      },
      {
        role: "model" as const,
        parts: [{ text: "नमस्ते मम्मा! मैं आपका प्यारा सहायक हूँ। मैं आपकी सेहत, खाने-पीने और दवाइयों का ख्याल रखूँगा। आप मुझसे कुछ भी पूछ सकती हैं!" }],
      },
      ...formattedHistory,
    ];

    // Pop the latest message to send as the main turn
    const latestMessage = message || "नमस्ते बेटा!";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [...chatHistory, { role: "user" as const, parts: [{ text: latestMessage }] }],
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in AI Chat:", error);
    res.status(500).json({ error: error.message || "Something went wrong in Gemini" });
  }
});

/* ==========================================
   API ROUTE 2: MEAL PLAN GENERATION
   ========================================== */
app.post("/api/generate-diet", checkApiKey, async (req, res) => {
  try {
    const { profile } = req.body;

    const prompt = `
Generate a fully personalized daily Indian diet plan for an elderly parent based on the following profile details:
- Age: ${profile?.age || "65"}
- Weight: ${profile?.weight || "62"} kg, Height: ${profile?.height || "152"} cm
- Medical Conditions: ${profile?.diseases?.join(", ") || "No major diseases"}
- Allergies: ${profile?.allergies?.join(", ") || "None"}
- Favourite Foods: ${profile?.favouriteFoods?.join(", ") || "Khichdi, Poha, Roti"}
- Disliked Foods: ${profile?.dislikedFoods?.join(", ") || "None"}
- Sleep Schedule: Wake up at ${profile?.wakeUpTime || "6:00 AM"}, Sleep at ${profile?.sleepTime || "10:00 PM"}
- Doctor Instructions: ${profile?.doctorInstructions?.join("; ") || "None"}

Please customize this diet based on typical Indian seasonal options, local foods, and nutrient needs of elderly people.
For each meal, explain precisely WHY it is good for her medical conditions (e.g., if she has diabetes, choose high-fiber, low-glycemic options and explain it). Do NOT give a generic plan.
Provide the output strictly in the requested JSON structure. All text in titles, descriptions, whyChosenHindi, and tips must be in simple, warm Hindi.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["breakfast", "lunch", "eveningSnack", "dinner", "tipsHindi"],
          properties: {
            breakfast: {
              type: Type.OBJECT,
              required: ["title", "hindiTitle", "time", "descriptionHindi", "nutrients", "whyChosenHindi"],
              properties: {
                title: { type: Type.STRING },
                hindiTitle: { type: Type.STRING },
                time: { type: Type.STRING },
                descriptionHindi: { type: Type.STRING },
                nutrients: {
                  type: Type.OBJECT,
                  properties: {
                    protein: { type: Type.STRING },
                    fiber: { type: Type.STRING },
                    iron: { type: Type.STRING },
                    calcium: { type: Type.STRING },
                    calories: { type: Type.STRING },
                  },
                },
                whyChosenHindi: { type: Type.STRING },
              },
            },
            lunch: {
              type: Type.OBJECT,
              required: ["title", "hindiTitle", "time", "descriptionHindi", "nutrients", "whyChosenHindi"],
              properties: {
                title: { type: Type.STRING },
                hindiTitle: { type: Type.STRING },
                time: { type: Type.STRING },
                descriptionHindi: { type: Type.STRING },
                nutrients: {
                  type: Type.OBJECT,
                  properties: {
                    protein: { type: Type.STRING },
                    fiber: { type: Type.STRING },
                    iron: { type: Type.STRING },
                    calcium: { type: Type.STRING },
                    calories: { type: Type.STRING },
                  },
                },
                whyChosenHindi: { type: Type.STRING },
              },
            },
            eveningSnack: {
              type: Type.OBJECT,
              required: ["title", "hindiTitle", "time", "descriptionHindi", "nutrients", "whyChosenHindi"],
              properties: {
                title: { type: Type.STRING },
                hindiTitle: { type: Type.STRING },
                time: { type: Type.STRING },
                descriptionHindi: { type: Type.STRING },
                nutrients: {
                  type: Type.OBJECT,
                  properties: {
                    protein: { type: Type.STRING },
                    fiber: { type: Type.STRING },
                    iron: { type: Type.STRING },
                    calcium: { type: Type.STRING },
                    calories: { type: Type.STRING },
                  },
                },
                whyChosenHindi: { type: Type.STRING },
              },
            },
            dinner: {
              type: Type.OBJECT,
              required: ["title", "hindiTitle", "time", "descriptionHindi", "nutrients", "whyChosenHindi"],
              properties: {
                title: { type: Type.STRING },
                hindiTitle: { type: Type.STRING },
                time: { type: Type.STRING },
                descriptionHindi: { type: Type.STRING },
                nutrients: {
                  type: Type.OBJECT,
                  properties: {
                    protein: { type: Type.STRING },
                    fiber: { type: Type.STRING },
                    iron: { type: Type.STRING },
                    calcium: { type: Type.STRING },
                    calories: { type: Type.STRING },
                  },
                },
                whyChosenHindi: { type: Type.STRING },
              },
            },
            tipsHindi: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const mealPlan = JSON.parse(response.text || "{}");
    res.json(mealPlan);
  } catch (error: any) {
    console.error("Error generating diet plan:", error);
    res.status(500).json({ error: error.message || "Failed to generate meal plan" });
  }
});

/* ==========================================
   API ROUTE 3: COMPUTER VISION FOOD RECOGNITION
   ========================================== */
app.post("/api/recognize-food", checkApiKey, async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64,
      },
    };

    const prompt = `
Identify this food item (especially looking for Indian home-cooked meals like Roti, Daal, Sabzi, Poha, Idli, Paratha, Samosa, Oats, etc.).
Analyze its approximate nutritional composition for an elderly person.
Generate:
1. Food Item Name (English and Hindi)
2. Estimated values of: Protein, Fiber, Iron, Calcium, and Calories.
3. Suggest 1 or 2 warm, loving additions to make this meal healthier (e.g. "Mumma, is parathe ke saath dahi lijiye", "Thodi hari sabzi aur khaiye"). Avoid criticizing or scolding. Sound very gentle, loving, and positive.

Provide the response strictly in JSON format matching the schema.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, prompt],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["foodName", "foodNameHindi", "nutrients", "lovingSuggestionsHindi"],
          properties: {
            foodName: { type: Type.STRING },
            foodNameHindi: { type: Type.STRING },
            nutrients: {
              type: Type.OBJECT,
              required: ["protein", "fiber", "iron", "calcium", "calories"],
              properties: {
                protein: { type: Type.STRING, description: "e.g. 5g" },
                fiber: { type: Type.STRING, description: "e.g. 3g" },
                iron: { type: Type.STRING, description: "e.g. 2mg" },
                calcium: { type: Type.STRING, description: "e.g. 40mg" },
                calories: { type: Type.STRING, description: "e.g. 250 kcal" },
              },
            },
            lovingSuggestionsHindi: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Warm, supportive diet additions in gentle Hindi.",
            },
          },
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Error recognizing food photo:", error);
    res.status(500).json({ error: error.message || "Failed to analyze food image" });
  }
});

/* ==========================================
   API ROUTE 4: MEDICAL REPORT ANALYSIS
   ========================================== */
app.post("/api/analyze-report", checkApiKey, async (req, res) => {
  try {
    const { imageBase64, mimeType, fileName } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "No report image provided" });
    }

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64,
      },
    };

    const prompt = `
Perform OCR and deep health analysis on this medical laboratory report/prescription.
CRITICAL MANDATES:
1. Read all medical numbers, parameters, and references.
2. Identify abnormal values (values too high, too low, or critical) and explain what they mean in simple Hindi that a 70-year-old Indian grandmother can understand.
3. Translate complex medical jargon into warm, conversational, simplified Hindi (e.g., explain TSH as 'थायराइड ग्रंथि का काम', HbA1c as 'तीन महीने का शुगर', CBC as 'खून की जांच').
4. Suggest dietary and lifestyle improvements based on abnormal values (e.g. if low Iron, recommend spinach/pomegranate).
5. Prepare 3 questions she can ask her doctor during her next check-up.
6. MANDATORY warning: Keep it warm and clear that this is a companion explanation and does not replace the doctor's advice.

Provide the response strictly in JSON format matching the schema.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, prompt],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "summaryHindi", "abnormalValues", "dietaryAdviceHindi", "preparedQuestionsHindi"],
          properties: {
            title: { type: Type.STRING, description: "Short title of report e.g. Thyroid Blood Test" },
            summaryHindi: { type: Type.STRING, description: "A very warm, simplified overall summary of the report in cozy Hindi." },
            abnormalValues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["parameter", "value", "referenceRange", "severity", "simpleExplanationHindi"],
                properties: {
                  parameter: { type: Type.STRING, description: "e.g. TSH (Thyroid)" },
                  value: { type: Type.STRING, description: "e.g. 7.2 uIU/mL" },
                  referenceRange: { type: Type.STRING, description: "e.g. 0.4 - 4.5 uIU/mL" },
                  severity: { type: Type.STRING, description: "normal, low, high, or critical" },
                  simpleExplanationHindi: { type: Type.STRING, description: "What this means in extremely basic Hindi." },
                },
              },
            },
            dietaryAdviceHindi: { type: Type.STRING, description: "Diet improvements in simple Hindi." },
            preparedQuestionsHindi: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 simple questions in Hindi she can ask the doctor." },
            trendAnalysis: { type: Type.STRING, description: "Optional health trends." },
          },
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    result.id = "report_" + Date.now();
    result.date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    result.fileName = fileName || "uploaded_report.jpg";

    res.json(result);
  } catch (error: any) {
    console.error("Error analyzing medical report:", error);
    res.status(500).json({ error: error.message || "Failed to analyze medical report" });
  }
});

/* ==========================================
   VITE DEVELOPER SERVER INTEGRATION
   ========================================== */
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mumma Companion AI Server running on http://0.0.0.0:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
