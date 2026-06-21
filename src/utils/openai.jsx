import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_KEY } from "./constants";

// Initialize the Google Generative AI SDK with the Gemini API key
if (!GEMINI_KEY || GEMINI_KEY === "your_openai_api_key_here") {
  console.warn("WARNING: Gemini API Key is not set or is still the default placeholder in .env!");
} else {
  console.log("Gemini SDK initialized with key: " + GEMINI_KEY.substring(0, 5) + "..." + GEMINI_KEY.slice(-4));
}
const genAI = new GoogleGenerativeAI(GEMINI_KEY);

const openai = {
  chat: {
    completions: {
      create: async ({ messages }) => {
        try {
          // Extract the prompt from messages
          const userMessage = messages.find(m => m.role === "user");
          const prompt = userMessage ? userMessage.content : "";

          let responseText = "";
          try {
            // Try gemini-2.5-flash first (latest fast model, supported by newer keys)
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            responseText = response.text();
          } catch (zeroError) {
            console.warn("gemini-2.5-flash failed or not found, falling back to gemini-1.5-flash...", zeroError);
            try {
              // Try gemini-1.5-flash next
              const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
              const result = await model.generateContent(prompt);
              const response = await result.response;
              responseText = response.text();
            } catch (firstError) {
              console.warn("gemini-1.5-flash failed or not found, falling back to gemini-pro...", firstError);
              try {
                // Fallback to gemini-pro (legacy v1beta pro model, highly compatible)
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                responseText = response.text();
              } catch (secondError) {
                console.warn("gemini-pro failed, falling back to gemini-1.0-pro...", secondError);
                try {
                  // Fallback to gemini-1.0-pro (explicit legacy)
                  const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
                  const result = await model.generateContent(prompt);
                  const response = await result.response;
                  responseText = response.text();
                } catch (thirdError) {
                  console.error("All Gemini model fallbacks failed.", thirdError);
                  throw thirdError;
                }
              }
            }
          }

          // Mock OpenAI structure
          return {
            choices: [
              {
                message: {
                  content: responseText,
                },
              },
            ],
          };
        } catch (error) {
          console.error("Gemini API Error after all fallbacks:", error);
          throw error;
        }
      },
    },
  },
};

export default openai;