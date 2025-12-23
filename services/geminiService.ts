import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { CLEAN_NEST_SYSTEM_PROMPT } from '../constants';
import { CleanNestState } from '../types';

// Use Chat instead of deprecated or incorrect types
let chatSession: Chat | null = null;

const getChatSession = (): Chat => {
  if (!chatSession) {
    // Correct initialization using named parameter and process.env.API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: CLEAN_NEST_SYSTEM_PROMPT,
        temperature: 0.3, // Lower temperature for more consistent state management
      },
    });
  }
  return chatSession;
};

interface ChatResponse {
  text: string;
  state: CleanNestState | null;
}

export const sendMessage = async (userMessage: string): Promise<ChatResponse> => {
  const session = getChatSession();

  const hiddenInstruction = `
    
    (IMPORTANT: As soon as you know if the user is a CUSTOMER or a CLEANER, you MUST include the full JSON state block in your response. Ensure 'actor_type' is set correctly. Output the JSON inside a \`\`\`json block at the end of your message.)
  `;

  try {
    // chat.sendMessage only accepts the message parameter
    const result: GenerateContentResponse = await session.sendMessage({
      message: userMessage + hiddenInstruction
    });
    
    // Access the text property directly on GenerateContentResponse (do not call as a method)
    const fullText = result.text || "";
    const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
    const match = fullText.match(jsonRegex);

    let cleanText = fullText;
    let extractedState: CleanNestState | null = null;

    if (match && match[1]) {
      try {
        extractedState = JSON.parse(match[1]);
        cleanText = fullText.replace(match[0], '').trim();
      } catch (e) {
        console.error("Failed to parse JSON", e);
      }
    }

    return {
      text: cleanText,
      state: extractedState
    };

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      text: "I'm having a momentary lapse in memory. Could you repeat that?",
      state: null
    };
  }
};

export const resetChat = () => {
  chatSession = null;
};