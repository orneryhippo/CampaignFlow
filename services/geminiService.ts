
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { CampaignContent, ImageSize, AspectRatio } from "../types";

export class GeminiService {
  /**
   * Always create a new instance of GoogleGenAI right before making an API call 
   * to ensure it uses the most up-to-date API key from the environment.
   */
  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  static async generateCampaignText(prompt: string, tone: string): Promise<CampaignContent> {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Generate a professional email marketing campaign based on the following prompt: "${prompt}". 
      Tone of voice: ${tone}. 
      Include 3 creative subject line options, a compelling body copy with placeholders for personalization like [Name], and a primary Call to Action (CTA) button text.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjectLines: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of 3 subject line options."
            },
            body: {
              type: Type.STRING,
              description: "The main body content of the email in markdown format."
            },
            ctaText: {
              type: Type.STRING,
              description: "The text for the primary call to action button."
            }
          },
          required: ["subjectLines", "body", "ctaText"],
          propertyOrdering: ["subjectLines", "body", "ctaText"]
        }
      }
    });

    try {
      const text = response.text;
      if (!text) throw new Error("Empty response from AI");
      return JSON.parse(text.trim());
    } catch (e) {
      console.error("Failed to parse campaign JSON", e);
      throw new Error("Invalid response from AI");
    }
  }

  static async generateCampaignImage(prompt: string, size: ImageSize, ratio: AspectRatio): Promise<string> {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          { text: `A professional marketing visual for an email campaign: ${prompt}. High quality, commercial aesthetic.` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: ratio,
          imageSize: size
        }
      }
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("No image generated");
    }

    // Find the image part in the response parts
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  }

  static async chat(messages: { role: 'user' | 'model', text: string }[]): Promise<string> {
    const ai = this.getClient();
    // Using generateContent with full history to provide context for the conversation
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      })),
      config: {
        systemInstruction: "You are an expert marketing consultant assistant. Help the user refine their marketing campaigns, give advice on copy, strategy, and design."
      }
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  }
}
