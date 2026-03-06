import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface NewsItem {
  headline: string;
  url: string;
  summary: string;
  keyPoints: string[];
  source: string;
  category: string;
}

export interface NewsResponse {
  news: NewsItem[];
  timestamp: number;
}

const CACHE_KEY = "hassiehond_news_cache";
const UPDATE_INTERVAL = 8 * 60 * 60 * 1000; // 8 hours in milliseconds

export async function getTopNews(forceRefresh = false): Promise<NewsResponse> {
  // Check cache first
  const cached = localStorage.getItem(CACHE_KEY);
  if (cached && !forceRefresh) {
    const parsedCache: NewsResponse = JSON.parse(cached);
    const now = Date.now();
    // If cache is fresh (less than 8 hours old), return it
    if (now - parsedCache.timestamp < UPDATE_INTERVAL) {
      console.log("Returning cached news");
      return parsedCache;
    }
  }

  console.log("Fetching fresh news from Gemini...");

  try {
    const model = "gemini-3-flash-preview";
    const prompt = `
      Find the top 5 most important news headlines right now globally.
      For each news item, provide:
      1. The headline
      2. The direct URL to the article (if available from search grounding, otherwise use the source name)
      3. A short summary (2-3 sentences)
      4. 3 key bullet points
      5. The source name
      6. A category (one of: 'World News', 'Technology', 'Sports', 'Entertainment', 'Business', 'Science', 'Health')

      Return the response in JSON format.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            news: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  url: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  keyPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  source: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
                required: ["headline", "url", "summary", "keyPoints", "source", "category"],
              },
            },
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    const data = JSON.parse(text);
    const newsResponse: NewsResponse = {
      news: data.news || [],
      timestamp: Date.now(),
    };

    // Save to cache
    localStorage.setItem(CACHE_KEY, JSON.stringify(newsResponse));
    
    return newsResponse;

  } catch (error) {
    console.error("Error fetching news:", error);
    // If fetch fails, try to return cached data even if old
    if (cached) {
      return JSON.parse(cached);
    }
    throw error;
  }
}
