import { GoogleGenAI } from "@google/genai";

// Using a default if not present, but normally this should be robustly handled
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateMissionBriefing = async (): Promise<string> => {
  if (!apiKey) return "System Offline. Manual Override engaged. \n\nObjective: Locate the exit (Yellow Wall). Eliminate hostiles.";

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the AI computer of a futuristic space marine armor suit. 
      The marine has just landed on a demon-infested Mars base, Sector 7.
      Generate a very short, intense, retro-style mission briefing (max 50 words).
      Use uppercase for emphasis. Style it like a terminal output.
      The objective is to find the Gold Exit Gate.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "CONNECTION INTERRUPTED...";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "UAC NETWORK UNREACHABLE. \n\nTACTICAL UPDATE: SURVIVE. FIND THE EXIT.";
  }
};

export const generateMissionDebrief = async (victory: boolean, kills: number): Promise<string> => {
  if (!apiKey) return victory ? "Mission Accomplished." : "K.I.A.";

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the AI computer of a space marine.
      The mission status is: ${victory ? "VICTORY" : "FAILURE (DEATH)"}.
      Enemies neutralized: ${kills}.
      Generate a short, sarcastic or gritty status report (max 30 words).
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "TRANSMISSION ENDED.";
  } catch (error) {
    return "DATA LOGGED.";
  }
};