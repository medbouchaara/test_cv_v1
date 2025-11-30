import { GoogleGenAI } from "@google/genai";

// Ensure API Key is available
const apiKey = process.env.API_KEY;

const ai = new GoogleGenAI({ apiKey: apiKey });

export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing via process.env.API_KEY");
  }

  // Strip the prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Data = base64Image.split(',')[1] || base64Image;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/jpeg', 
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Parse response to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("لم يتم إنشاء أي صورة، يرجى المحاولة مرة أخرى.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
