import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TimelineEvent {
  id: string;
  timestamp: string;
  headline: string;
  details: string;
  category: 'military' | 'diplomacy' | 'cyber' | 'other';
  imageKeyword: string;
  hasVideo?: boolean;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export async function fetchTimelineEvents(): Promise<{ events: TimelineEvent[], sources: GroundingChunk[] }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: "Search for the latest news on the US-Iran conflict/tensions today. Create a chronological timeline of the most recent events. Return a JSON array of objects, each with 'timestamp' (string, e.g., '10:00 AM' or '2小时前'), 'headline' (string, in Chinese), 'details' (string, detailed description in Chinese), 'category' (string: 'military', 'diplomacy', 'cyber', 'other'), and 'imageKeyword' (string: a single English word for an image search, e.g., 'military', 'tehran', 'washington', 'navy'). Sort from newest to oldest. Limit to 6-8 key events.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timestamp: { type: Type.STRING },
              headline: { type: Type.STRING },
              details: { type: Type.STRING },
              category: { type: Type.STRING },
              imageKeyword: { type: Type.STRING },
            },
            required: ["timestamp", "headline", "details", "category", "imageKeyword"]
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const rawEvents = JSON.parse(text);
    const events: TimelineEvent[] = rawEvents.map((e: any, i: number) => ({
      ...e,
      id: `evt-${i}-${Date.now()}`,
      hasVideo: i === 0 || i === 3 // Assign video to specific events for visual variety
    }));
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    return { events, sources };
  } catch (error) {
    console.error("Error fetching timeline:", error);
    throw error;
  }
}
