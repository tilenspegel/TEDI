
import { GoogleGenAI, Type } from "@google/genai";
import { ColoringRegion, ProcessingResult, MarkerColor } from "../types";
import { MARKER_PALETTE, SYSTEM_PROMPT } from "../constants";

export const processSketch = async (base64Image: string): Promise<ProcessingResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const analysisResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: SYSTEM_PROMPT },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(',')[1] || base64Image,
              },
            },
            { text: "Analyze this sketch and provide the coloring guide in JSON format. Remember: ONLY flat colors, NO blending." }
          ],
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              region: { type: Type.STRING },
              colorId: { type: Type.NUMBER },
              reason: { type: Type.STRING },
            },
            required: ["region", "colorId", "reason"],
          },
        },
      },
    });

    const coloringGuide: ColoringRegion[] = JSON.parse(analysisResponse.text || "[]");

    const colorPrompt = `Color this line-art sketch as a "Color by Number" illustration. Use ONLY these marker colors: ${MARKER_PALETTE.map(m => m.name).join(', ')}. 

CRITICAL INSTRUCTIONS:
- Use strictly FLAT, SOLID COLORS only.
- NO blending, NO gradients, NO shading transitions.
- Each region must be a uniform block of color.
- Make the result look like a clean, finished page from a premium coloring book.
- Ensure every region is colored with one of the 24 specific colors.`;
    
    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: 'image/jpeg',
            },
          },
          { text: colorPrompt },
        ],
      },
    });

    let coloredImageUrl: string | null = null;
    if (imageResponse.candidates?.[0]?.content?.parts) {
      for (const part of imageResponse.candidates[0].content.parts) {
        if (part.inlineData) {
          coloredImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    return {
      coloredImageUrl,
      coloringGuide,
    };
  } catch (error) {
    console.error("Gemini processing failed:", error);
    throw error;
  }
};

export const generateVariant = async (base64Image: string, style: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const remixPrompt = `Take this colored drawing and transform it into a ${style} version. 

CRITICAL INSTRUCTIONS:
- Maintain STRICTLY FLAT, SOLID COLORS.
- Absolutely NO blending or gradients.
- Enhance the color selection to match the ${style} theme while keeping the regions solid.
- Maintain the basic lines and subject.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1] || base64Image,
            mimeType: 'image/jpeg',
          },
        },
        { text: remixPrompt },
      ],
    },
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("Failed to generate remix variant.");
};

export const generateLimitedPaletteVariant = async (base64Image: string, palette: MarkerColor[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const colorNames = palette.map(m => m.name).join(', ');
  const prompt = `Professional coloring task. Re-color this original sketch using STRICTLY ONLY these ${palette.length} colors: ${colorNames}. 

CRITICAL INSTRUCTIONS:
- Use strictly FLAT, SOLID COLORS only.
- NO blending, NO gradients, NO shading.
- Use these colors for everything as uniform blocks.
- Mimic a clean, flat-fill marker illustration.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1] || base64Image,
            mimeType: 'image/jpeg',
          },
        },
        { text: prompt },
      ],
    },
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("Failed to generate capsule variant.");
};

export const generateFinalFiveVariations = async (originalImage: string): Promise<string[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // 5 distinct color schemes but ALL must be flat/solid with NO blending.
  const themes = [
    "Vibrant Primary Flat: Use high-saturation reds, blues, and yellows (Colors 10, 15, 23). Strictly flat blocks.",
    "Soft Pastel Flat: Use exclusively light pinks, blues, and yellows (Colors 8, 22, 15). Strictly flat blocks.",
    "Moody Earthy Flat: Use deep greens, browns, and ochre (Colors 2, 3, 20). Strictly flat blocks.",
    "Neon Comic Flat: Use fluorescent yellow, magenta, and turquoise (Colors 16, 6, 21). Strictly flat blocks with black outlines.",
    "Vintage Monochrome Flat: Use shades of grey and black (Colors 1, 24). Strictly flat blocks with no gradients."
  ];

  const variationPromises = themes.map(async (theme) => {
    const prompt = `Color this line-art sketch. 
THEME: ${theme}. 

CRITICAL INSTRUCTIONS:
- NO BLENDING, NO GRADIENTS.
- Each region MUST be a solid, flat fill of one marker color.
- Professional flat illustration style only.
- Use the full 24 PINSELMALER marker palette where needed, but prioritize the theme colors.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: originalImage.split(',')[1] || originalImage,
              mimeType: 'image/jpeg',
            },
          },
          { text: prompt },
        ],
      },
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return "";
  });

  const results = await Promise.all(variationPromises);
  return results.filter(url => url !== "");
};
