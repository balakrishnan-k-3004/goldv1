
import { GoogleGenAI, Type } from "@google/genai";
import type { AIAnalysisResult } from '../types';
import { AiMaterial } from '../types';

// IMPORTANT: This key is read from environment variables. 
// The app will function in a mock mode if the key is not present.
const API_KEY = process.env.API_KEY;

const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    material: {
      type: Type.STRING,
      enum: [AiMaterial.GOLD, AiMaterial.SILVER, AiMaterial.FAKE],
      description: 'The primary material of the jewelry.'
    },
    confidence: {
      type: Type.NUMBER,
      description: 'A confidence score from 0 to 100.'
    },
  },
  required: ['material', 'confidence'],
};


export const analyzeJewelryImage = async (images: { imageBase64: string; mimeType: string }[]): Promise<AIAnalysisResult> => {
  if (!ai) {
    console.warn("Gemini API key not found. Using mock data.");
    // Simulate API call delay and return a mock response
    return new Promise(resolve => {
      setTimeout(() => {
        const random = Math.random();
        if (random < 0.7) {
          resolve({ material: AiMaterial.GOLD, confidence: 92.5 });
        } else if (random < 0.9) {
          resolve({ material: AiMaterial.SILVER, confidence: 88.1 });
        } else {
          resolve({ material: AiMaterial.FAKE, confidence: 95.8 });
        }
      }, 1500);
    });
  }
  
  if (images.length === 0) {
    throw new Error("No images provided for analysis.");
  }

  const imageParts = images.map(image => ({
    inlineData: {
      mimeType: image.mimeType,
      data: image.imageBase64,
    },
  }));


  const textPart = {
    text: "Analyze the jewelry in these images. Determine if the primary material is Gold, Silver, or if it appears to be fake/costume jewelry. Provide a single combined analysis in JSON format according to the provided schema.",
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [...imageParts, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (result && typeof result.material === 'string' && typeof result.confidence === 'number') {
      return result as AIAnalysisResult;
    } else {
      throw new Error("Invalid JSON structure received from API.");
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze the image. The AI model might be temporarily unavailable.");
  }
};