import { GoogleGenAI, Type } from "@google/genai";
import { ExamLevel, ExamBoard, Paper, Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generatePracticePaper = async (
  level: ExamLevel,
  board: ExamBoard,
  subject: string,
  difficulty: string,
  paperName?: string,
  selectedTopics?: string[],
  difficultyDist?: { easy: number; medium: number; hard: number }
): Promise<Paper> => {
  const isComputerScience = subject.toLowerCase().includes("computer science");
  const isPaper2EdexcelCS = isComputerScience && board === ExamBoard.EDEXCEL && level === ExamLevel.IGCSE && (paperName?.includes("Paper 2") || paperName?.includes("Practical"));
  
  const distPrompt = difficulty === "Mixed" && difficultyDist 
    ? `Difficulty distribution: ${difficultyDist.easy}% Easy, ${difficultyDist.medium}% Medium, ${difficultyDist.hard}% Hard.`
    : `Overall Difficulty: ${difficulty}.`;

  const prompt = `Generate a realistic ${board} ${level} ${subject} practice paper.
  ${paperName ? `Specific Paper: ${paperName}.` : ""}
  ${distPrompt}
  ${selectedTopics?.length ? `Focus ONLY on topics: ${selectedTopics.join(", ")}.` : ""}
  
  ${isPaper2EdexcelCS ? `This is a PRACTICAL CODING paper (Paper 2). 
  Include questions that require writing Python code. 
  For each coding question, provide 'starterCode' and optional 'dataFiles' (array of {name, content}).
  The questions should be algorithmic and follow the style of sub-section 2 of the Edexcel CS specification.` : ""}

  Use British English spelling and conventions (e.g., "Mathematics" instead of "Math", "Mark Scheme").
  The paper should be structured like a real exam released by the exam board.
  
  For Edexcel IGCSE Computer Science Paper 1, use exactly 0.6666666667 minutes per mark in your duration calculation.
  
  Provide a total mark count and duration.
  Generate each question with a text, mark count, and a comprehensive model answer/mark scheme for AI grading later.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          totalMarks: { type: Type.INTEGER },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                marks: { type: Type.INTEGER },
                type: { type: Type.STRING, enum: ["short", "extended", "multiple-choice", "calculation", "coding"] },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                modelAnswer: { type: Type.STRING },
                markScheme: { type: Type.STRING },
                starterCode: { type: Type.STRING },
                dataFiles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      content: { type: Type.STRING }
                    }
                  }
                }
              },
              required: ["id", "text", "marks", "type", "modelAnswer", "markScheme"],
            },
          },
        },
        required: ["title", "durationMinutes", "totalMarks", "questions"],
      },
    },
  });

  const rawPaper = JSON.parse(response.text || "{}");
  
  // Custom duration logic for Edexcel IGCSE CS P1 as requested
  if (isComputerScience && board === ExamBoard.EDEXCEL && level === ExamLevel.IGCSE && (paperName?.includes("Paper 1") || !paperName)) {
    rawPaper.durationMinutes = Math.ceil(rawPaper.totalMarks * 0.6666666667);
  }

  return {
    ...rawPaper,
    id: crypto.randomUUID(),
    level,
    board,
    subject,
    paperName,
    difficulty: difficulty as any,
    paperType: isPaper2EdexcelCS ? "Practical" : "Theory"
  };
};

export const gradeAnswer = async (
  question: Question,
  userAnswer: string
): Promise<{ score: number; feedback: string }> => {
  const prompt = `You are a professional examiner for ${question.text.includes('math') ? 'Mathematics' : 'this subject'}.
  Mark the following student answer according to the provided mark scheme.
  
  Question: ${question.text}
  Marks available: ${question.marks}
  Mark Scheme: ${question.markScheme}
  Model Answer: ${question.modelAnswer}
  Student Answer: ${userAnswer}
  
  Provide a numerical score out of ${question.marks} and construct a constructive feedback paragraph in British English.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
        },
        required: ["score", "feedback"],
      },
    },
  });

  return JSON.parse(response.text || '{"score": 0, "feedback": "Error grading."}');
};
