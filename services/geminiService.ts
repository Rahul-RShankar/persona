
import { GoogleGenAI, Type } from "@google/genai";
import { WorkPreference, Timeframe } from "../types.ts";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateMoneyMission(
  goal: number,
  timeframe: Timeframe,
  preference: WorkPreference,
  difficultyAdj: 'low' | 'normal' | 'high' = 'normal',
  identityState: 'SURVIVAL' | 'STABILIZE' | 'SCALE' = 'SURVIVAL',
  behaviorSignals: string[] = []
) {
  // Logic to select Path based on identityState and difficulty
  let path: 'A' | 'B' | 'C' | 'D' = 'A';
  if (identityState === 'SCALE') path = 'D';
  else if (difficultyAdj === 'low') path = 'A';
  else {
    const paths: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
    path = paths[Math.floor(Math.random() * 3)];
  }

  const prompt = `You are Scrappy, a brutalist-lite wealth generator for a "Scrappy Builder" persona.
  Generate a Money Mission for Path ${path}.
  
  User context:
  - Needs: ₹${goal}
  - Speed: ${timeframe}
  - Prefer: ${preference}
  - State: ${identityState}
  - Energy: ${difficultyAdj === 'low' ? 'FATIGUED' : 'Standard'}.
  - Behavior signals: ${behaviorSignals.length > 0 ? behaviorSignals.join(' ') : 'None yet.'}

  Path Definitions:
  - Path A (Fast Cash - No Skill): Reselling, arbitrage, micro-tasks.
  - Path B (Skill-on-the-go): AI content cleanup, resume building, caption writing. (Teaches skill inside task).
  - Path C (Tool Leverage): Using Canva, ChatGPT, or No-Code tools for specific results.
  - Path D (Long Game): Digital products, guides, freelancing profiles (Higher value, longer payoff).

  Rules:
  1. No theory. No courses. 
  2. Steps must be actionable within 30-90 minutes.
  3. The finish line must result in a request for payment or a lead.
  4. Include a daily target, a clear "done when" finish line, a simple script, and where to post.
  
  Format: JSON with title, path (must be "${path}"), steps array, scripts array, channels array, dailyTarget string, doneWhen string, estimatedEffortMinutes number.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          path: { type: Type.STRING },
          scripts: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          channels: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          dailyTarget: { type: Type.STRING },
          doneWhen: { type: Type.STRING },
          estimatedEffortMinutes: { type: Type.NUMBER },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "path", "steps", "scripts", "channels", "dailyTarget", "doneWhen", "estimatedEffortMinutes"]
      }
    }
  });

  const resultText = response.text || '{}';
  return JSON.parse(resultText);
}
