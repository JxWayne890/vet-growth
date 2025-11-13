
import { GoogleGenAI } from "@google/genai";
import type { Answers, ResultCategory, Question } from '../types';
import { QUIZ_QUESTIONS } from '../constants';

// This is a placeholder for the API key.
// In a real application, this should be handled securely.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY is not set. AI functionality will be disabled.");
}

export const generateAiStrategyPlan = async (
  answers: Answers,
  resultCategory: ResultCategory
): Promise<string> => {

  if (!API_KEY) {
    return Promise.resolve("AI functionality is currently unavailable. Please configure your API key.");
  }
  
  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const formattedAnswers = QUIZ_QUESTIONS.map(q => {
    const answer = answers[q.id];
    let displayAnswer: string;

    if (answer === undefined || answer === null) {
      displayAnswer = "Not answered";
    } else if (Array.isArray(answer)) {
      displayAnswer = answer.length > 0 ? answer.join(', ') : "None selected";
    } else if (q.options) {
      const option = q.options.find(opt => opt.value === answer);
      displayAnswer = option ? option.label : String(answer);
    } else {
      displayAnswer = String(answer);
    }
    return `- ${q.text}: ${displayAnswer}`;
  }).join('\n');

  const prompt = `
    You are an expert veterinary practice consultant specializing in AI and automation, writing for Vellum Agency.
    A clinic owner has just completed a diagnostic quiz. Based on their answers, their practice profile is: **${resultCategory.title}**.

    **Their Quiz Answers:**
    ${formattedAnswers}

    Please generate a custom, actionable **AI Strategy Plan** for them. The plan should be encouraging, professional, compassionate, and crystal clear. The tone should be premium and confidence-inspiring.

    Structure the plan with the following sections using markdown for formatting (headings, bold text, lists):

    ### 1. Executive Summary
    A brief, inspiring overview of their situation. Acknowledge their hard work and frame their challenges as opportunities. Reference their category: "${resultCategory.title}" and its description: "${resultCategory.description}".

    ### 2. Your Top 3 AI & Automation Priorities
    Based on their specific answers, identify the three most impactful areas to focus on first. For each priority:
    - Explain *why* it's critical for them.
    - Suggest specific tools or systems they can implement, drawing from this list: ${resultCategory.tools.join(', ')}.
    - Tie it back to a tangible outcome (e.g., "reclaim 5 hours per week," "reduce no-shows by 15%").

    ### 3. Your 90-Day Quick-Win Roadmap
    Provide a simple, actionable plan for the first 90 days to implement the top priorities. Break it down into phases:
    - **Days 1-30: Foundation & Quick Wins:** (e.g., "Activate automated reminders in your PMS.")
    - **Days 31-60: Implementation & Training:** (e.g., "Roll out online scheduling and train staff.")
    - **Days 61-90: Optimization & Measurement:** (e.g., "Review analytics and tweak reminder cadences.")

    ### 4. Your Practice, Transformed
    Briefly describe how these changes will transform their practice in the next 12-18 months. Focus on the positive outcomes: improved profitability, enhanced staff well-being, better work-life balance for the owner, and superior client satisfaction.

    End with the following call to action:
    "You’ve built a great practice. Now let’s make it run like one. Get your full implementation plan and reclaim your time with Vellum Agency."

    IMPORTANT: Begin your response *directly* with the '### 1. Executive Summary' heading. Do not include any introductory sentences or conversational text before it.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error generating AI strategy plan:", error);
    return "There was an error generating your AI strategy plan. Please try again later.";
  }
};
