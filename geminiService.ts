
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getMoleWisdom(score: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The game is over. The player (The Little Mole / Krtek) collected ${score} sweet potatoes. Write a short, whimsical, and encouraging message in the style of a Czech children's book. Mention the "garden" or "sunshine". Max 2 sentences.`,
      config: {
        temperature: 0.8,
      },
    });
    return response.text || "Oh, what a lovely day in the garden! Keep digging, little friend!";
  } catch (error) {
    console.error("Error fetching mole wisdom:", error);
    return "The garden is always waiting for your return!";
  }
}
