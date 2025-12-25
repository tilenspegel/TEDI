
import { MarkerColor } from './types';

const getTutorialLink = (name: string, technique: string) => 
  `https://www.youtube.com/results?search_query=brush+pen+${name.toLowerCase().replace(/\s+/g, '+')}+${technique.split(' ')[0].toLowerCase()}+technique`;

export const MARKER_PALETTE: MarkerColor[] = [
  { 
    id: 1, name: "Grey", hex: "#a9a9a9", textColor: "white", 
    technique: "Solid fill for shadows and industrial surfaces.", 
    blending: "Fade into #24 for hard shadows or soften with #22 for chrome effects.",
    primaryUses: ["Stone textures", "Metallic surfaces", "Shadow regions", "Monochrome details"],
    tutorialLink: getTutorialLink("Grey", "solid")
  },
  { 
    id: 2, name: "Dark Brown", hex: "#5d4037", textColor: "white", 
    technique: "Solid fill for dark wood and hair.", 
    blending: "Layer over #3 for rich wood grain or blend edges with #9.",
    primaryUses: ["Tree trunks", "Dark hair/fur", "Deep crevices", "Soil"],
    tutorialLink: getTutorialLink("Dark Brown", "solid")
  },
  { 
    id: 3, name: "Light Brown / Ochre", hex: "#c6a664", textColor: "black", 
    technique: "Warm solid base for sand or skin.", 
    blending: "Shadow with #2 or create sun-bleached effects by blending into #14.",
    primaryUses: ["Sand", "Warm tones", "Autumn leaves", "Antique paper"],
    tutorialLink: getTutorialLink("Ochre", "solid")
  },
  { 
    id: 4, name: "Indigo", hex: "#3f51b5", textColor: "white", 
    technique: "Deep solid cool tone.", 
    blending: "Transition into #5 for mystical skies or deepen with #24.",
    primaryUses: ["Night skies", "Denim", "Deep water", "Velvet"],
    tutorialLink: getTutorialLink("Indigo", "solid")
  },
  { 
    id: 5, name: "Purple", hex: "#9c27b0", textColor: "white", 
    technique: "Vibrant solid purple.", 
    blending: "Mix with #6 for orchid tones or cool down using #4.",
    primaryUses: ["Flowers", "Galaxy art", "Royalty", "Rich shadows"],
    tutorialLink: getTutorialLink("Purple", "solid")
  },
  { 
    id: 6, name: "Magenta", hex: "#e91e63", textColor: "white", 
    technique: "High saturation solid magenta.", 
    blending: "Gradient into #7 for floral petals or pop against #5.",
    primaryUses: ["Petals", "Fruit", "Bright clothing", "Graphic highlights"],
    tutorialLink: getTutorialLink("Magenta", "solid")
  },
  { 
    id: 7, name: "Pink", hex: "#f06292", textColor: "white", 
    technique: "Sweet solid pink.", 
    blending: "Soften edges with #8 or create depth using #6.",
    primaryUses: ["Cheeks", "Candy", "Sunset clouds", "Blossoms"],
    tutorialLink: getTutorialLink("Pink", "solid")
  },
  { 
    id: 8, name: "Light Pink", hex: "#f8bbd0", textColor: "black", 
    technique: "Soft solid pastel pink.", 
    blending: "Base for skin tones when layered with #9. Highlight with #15.",
    primaryUses: ["Soft highlights", "Peach fuzz", "Mist", "Petals"],
    tutorialLink: getTutorialLink("Light Pink", "solid")
  },
  { 
    id: 9, name: "Salmon / Peach", hex: "#ffab91", textColor: "black", 
    technique: "Warm solid peach base.", 
    blending: "Excellent mid-tone for #3 and #8 blending sequences.",
    primaryUses: ["Skin base", "Warm dawn", "Organic textures", "Salmon"],
    tutorialLink: getTutorialLink("Peach", "solid")
  },
  { 
    id: 10, name: "Red", hex: "#f44336", textColor: "white", 
    technique: "Bold primary solid red.", 
    blending: "Deepen with #11 or transition to warmth using #12.",
    primaryUses: ["Fruit", "Hearts", "Graphics", "Clothing"],
    tutorialLink: getTutorialLink("Red", "solid")
  },
  { 
    id: 11, name: "Bright Red", hex: "#d32f2f", textColor: "white", 
    technique: "Deep solid cherry red.", 
    blending: "Use as a shadow for #10. Blends well into #2 for mahogany tones.",
    primaryUses: ["Roses", "Deep shadows in red", "Bricks", "Rubies"],
    tutorialLink: getTutorialLink("Bright Red", "solid")
  },
  { 
    id: 12, name: "Orange", hex: "#ff9800", textColor: "white", 
    technique: "Vibrant solid orange.", 
    blending: "Merge with #10 for fire or brighten into #13.",
    primaryUses: ["Citrus", "Foxes", "Autumn", "Fire effects"],
    tutorialLink: getTutorialLink("Orange", "solid")
  },
  { 
    id: 13, name: "Light Orange", hex: "#ffcc80", textColor: "black", 
    technique: "Soft solid glow orange.", 
    blending: "Blends into #14 for golden hour glows. Pairs with #9.",
    primaryUses: ["Candlelight", "Reflections", "Warm heat", "Gold base"],
    tutorialLink: getTutorialLink("Light Orange", "solid")
  },
  { 
    id: 14, name: "Golden Yellow", hex: "#ffca28", textColor: "black", 
    technique: "Rich solid golden yellow.", 
    blending: "Classic transition between #12 and #15 for metallic gold.",
    primaryUses: ["Jewelry", "Sunlight", "Wheat", "Shiny surfaces"],
    tutorialLink: getTutorialLink("Gold", "solid")
  },
  { 
    id: 15, name: "Yellow", hex: "#fff176", textColor: "black", 
    technique: "Classic solid yellow.", 
    blending: "Highlight for #14 or mix with #17 for neon greenery.",
    primaryUses: ["Primary highlights", "Stars", "Lemons", "Bright accents"],
    tutorialLink: getTutorialLink("Yellow", "solid")
  },
  { 
    id: 16, name: "Neon Yellow", hex: "#eeff41", textColor: "black", 
    technique: "Fluorescent solid yellow.", 
    blending: "Extreme highlight over #15 or #17. Creates 'glow' effects.",
    primaryUses: ["Sci-fi glows", "High-visibility", "Toxic accents", "Solar glare"],
    tutorialLink: getTutorialLink("Neon Yellow", "solid")
  },
  { 
    id: 17, name: "Lime Green", hex: "#b2ff59", textColor: "black", 
    technique: "Fresh solid lime green.", 
    blending: "Layer with #19 for vibrant foliage or #16 for highlights.",
    primaryUses: ["Grass", "Frogs", "Young leaves", "Lime fruit"],
    tutorialLink: getTutorialLink("Lime Green", "solid")
  },
  { 
    id: 18, name: "Olive Green", hex: "#9e9d24", textColor: "white", 
    technique: "Earthy solid olive.", 
    blending: "Shadow for #17. Transition into #2 or #20 for forest depth.",
    primaryUses: ["Moss", "Camouflage", "Evergreen", "Natural shadows"],
    tutorialLink: getTutorialLink("Olive Green", "solid")
  },
  { 
    id: 19, name: "Medium Green", hex: "#4caf50", textColor: "white", 
    technique: "Universal solid green.", 
    blending: "Standard mid-tone between #17 and #20.",
    primaryUses: ["Foliage", "Emeralds", "Vegetables", "Lawns"],
    tutorialLink: getTutorialLink("Green", "solid")
  },
  { 
    id: 20, name: "Dark Green", hex: "#1b5e20", textColor: "white", 
    technique: "Deep solid forest green.", 
    blending: "Shadow with #24 or #18. Mix with #21 for teal sea-shades.",
    primaryUses: ["Pine trees", "Jungle shadows", "Drapery", "Algae"],
    tutorialLink: getTutorialLink("Dark Green", "solid")
  },
  { 
    id: 21, name: "Turquoise", hex: "#26a69a", textColor: "white", 
    technique: "Vibrant solid teal.", 
    blending: "Mix with #22 for crystal water or #19 for jungle hues.",
    primaryUses: ["Tropical water", "Feathers", "Patina", "Teal glass"],
    tutorialLink: getTutorialLink("Turquoise", "solid")
  },
  { 
    id: 22, name: "Light Blue", hex: "#4fc3f7", textColor: "black", 
    technique: "Sky-tone solid blue.", 
    blending: "Base for #23. Soften with #1 or brighten with #15 for highlights.",
    primaryUses: ["Clear sky", "Ice", "Reflections", "Light fabric"],
    tutorialLink: getTutorialLink("Light Blue", "solid")
  },
  { 
    id: 23, name: "Dark Blue", hex: "#1565c0", textColor: "white", 
    technique: "Strong solid royal blue.", 
    blending: "Shadow with #4 or #24. Blend into #22 for deep water gradients.",
    primaryUses: ["Ocean", "Uniforms", "Blueberries", "Deep blue shadows"],
    tutorialLink: getTutorialLink("Dark Blue", "solid")
  },
  { 
    id: 24, name: "Black", hex: "#212121", textColor: "white", 
    technique: "Solid black for voids and thick lines.", 
    blending: "Use sparingly to deepen #1, #4, or #20. Not for light colors.",
    primaryUses: ["Outlines", "Lettering", "Deepest shadows", "Void"],
    tutorialLink: getTutorialLink("Black", "solid")
  }
];

export const SYSTEM_PROMPT = `You are an expert coloring consultant specializing in PINSELMALER Brushliners. 
I am providing you with a black and white line-art sketch. 
Your task is to analyze the sketch and suggest how to color it using ONLY the 24 PINSELMALER marker palette.

IMPORTANT: Use strictly solid, flat colors. No blending, no gradients, and no soft transitions. Each region must be colored as a distinct block of color, mimicking a classic "Color by Number" style.

Palette:
${MARKER_PALETTE.map(m => `${m.id}. ${m.name}`).join('\n')}

Output requirements:
1. Provide a JSON list of regions in the drawing and their suggested marker IDs (1-24).
2. Briefly explain why that color was chosen for that region.
3. Your JSON should be an array of objects with keys: "region", "colorId", "reason".`;
