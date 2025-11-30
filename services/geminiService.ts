
import { GoogleGenAI } from "@google/genai";
import { Subject, LessonContent, QuizQuestion } from "../types";
import { getLessonData } from "./lessonContent";
import { IMAGES } from "./imageAssets";

// Use a fallback key string if process.env.API_KEY is missing to prevent immediate crash, 
// though actual calls will fail and be caught by the try/catch blocks below.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "demo_key" });
const MODEL_NAME = "gemini-2.5-flash";

// --- CONTENT RETRIEVAL (HARDCODED) ---

export const getPredefinedTheory = (subject: Subject, lessonId: number) => {
  return getLessonData(subject, lessonId).theory;
};

export const getPredefinedQuiz = (subject: Subject, lessonId: number) => {
  return getLessonData(subject, lessonId).quiz;
};

// --- CUSTOM LESSON GENERATOR ---

export const generateCustomLesson = async (topic: string, language: 'es' | 'gn' = 'es'): Promise<{ theory: LessonContent, quiz: QuizQuestion[] } | null> => {
    
    const langInstruction = language === 'gn' 
        ? "IMPORTANTE: Genera TODO el contenido (títulos, explicaciones, tips, preguntas) en JOPARA (mezcla natural de Guaraní Paraguayo y Español)." 
        : "El idioma debe ser Español neutro.";

    const prompt = `
      Actúa como un profesor experto y crea una lección educativa gamificada sobre el tema: "${topic}".
      ${langInstruction}
      
      Debes generar un objeto JSON estricto con la siguiente estructura:
      {
        "slides": [
          { 
            "title": "Título Corto", 
            "content": "Explicación breve pero profunda (máximo 40 palabras). Usa **negritas** para conceptos clave.", 
            "fabiTip": "Un dato curioso o consejo rápido (15 palabras)." 
          }
        ],
        "quiz": [
          {
            "question": "Pregunta sobre lo enseñado",
            "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
            "correctAnswer": 0,
            "explanation": "Breve por qué"
          }
        ]
      }
      
      REGLAS:
      1. Genera exactamente 5 diapositivas (slides) que sigan una narrativa: Introducción -> Concepto Principal -> Mecanismo/Detalle -> Ejemplo Real -> Conclusión.
      2. Genera exactamente 4 preguntas de quiz (quiz) que evalúen el contenido de las diapositivas.
      3. El tono debe ser "Cyberpunk Educativo": entusiasta, futurista pero académico.
      4. IMPORTANTE: Devuelve SOLO el JSON crudo. No uses bloques de código \`\`\`json.
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
        });

        const text = response.text || "";
        // Clean markdown code blocks if present
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const data = JSON.parse(cleanedText);

        // Assign random abstract images to slides
        const slidesWithImages = data.slides.map((s: any) => ({
            ...s,
            imageUrl: IMAGES.custom.abstract[Math.floor(Math.random() * IMAGES.custom.abstract.length)]
        }));

        return {
            theory: { slides: slidesWithImages },
            quiz: data.quiz
        };

    } catch (error) {
        console.error("Error generating custom lesson:", error);
        return null;
    }
};

// --- CHATBOT ---

export const getInitialChatQuestion = async (subject: Subject, lessonTitle: string, language: 'es' | 'gn' = 'es'): Promise<string> => {
  if (subject === 'custom') {
      return language === 'gn' 
        ? `Iporãite! Reñemoarandu **${lessonTitle}** rehe. Mba'e iporãvéva retopa?`
        : `¡Interesante elección! Veo que has estudiado sobre **${lessonTitle}**. ¿Qué fue lo más sorprendente que descubriste en los datos?`;
  }

  const langPrompt = language === 'gn' 
    ? "La respuesta DEBE ser en Jopara (mezcla de Guaraní y Español), usando expresiones típicas de Paraguay como 'Mba'éichapa', 'Iporã', etc." 
    : "La respuesta debe ser en Español neutro y amigable.";

  const prompt = `Eres el Profesor Fabi10. Formula una pregunta corta, amigable y directa sobre "${lessonTitle}" para verificar si el estudiante entendió la lección de ${subject}. ${langPrompt} Termina la pregunta invitando a responder.`;
  
  try {
    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
    });
    return response.text || (language === 'gn' ? "Mba'éichapa! Mba'e reikuaaseve?" : "¿Qué fue lo más interesante que aprendiste hoy?");
  } catch (e: any) {
    if (e.message?.includes('429') || e.status === 'RESOURCE_EXHAUSTED' || e.message?.includes('quota')) {
        console.warn("Nexus Lab AI: Quota Limit Reached. Switching to Offline Mode.");
    } else {
        console.warn("Nexus Lab AI: Offline Mode active.", e);
    }

    if (language === 'gn') return "Mba'éichapa! Ijetu'u la tema, ajépa? Eimépa listo la ñeha'ãrã?";

    switch(subject) {
        case 'physics': return "¡Hola! La gravedad es un tema pesado 🍎, ¿verdad? ¿Listo para la prueba?";
        case 'math': return "¡Hola! ¿Todo claro con las coordenadas o necesitas repasar algún punto? 📐";
        case 'chemistry': return "¡Saludos! La química es explosiva. 💥 ¿Alguna duda antes de mezclar elementos?";
        case 'history': return "¡Bienvenido, gobernante! 🏛️ ¿Estás listo para tomar decisiones difíciles?";
        case 'global_perspective': return "¡Hola! Conectar el mundo es un gran desafío. 🌐 ¿Estás listo?";
        default: return "¡Hola! Soy Fabi10. ¿Listo para la simulación? 🚀";
    }
  }
};

export const chatWithTutor = async (history: {role: string, parts: {text: string}[]}[], message: string, subject: Subject, language: 'es' | 'gn' = 'es') => {
  try {
      const langContext = language === 'gn'
        ? "Habla EXCLUSIVAMENTE en Jopara (Guaraní Paraguayo mezclado con Español). Usa expresiones como 'Kóa ijetu'u', 'Eiporu', 'Aguyje'. Sé amable y motivador."
        : "Habla en Español. Tus respuestas son motivadoras, usas emojis y siempre intentas guiar al alumno hacia la simulación práctica.";

      const chat = ai.chats.create({
        model: MODEL_NAME,
        history: [
          { role: 'user', parts: [{ text: `Eres FABI10, un profesor experto de ${subject === 'custom' ? 'temas generales' : subject} en Nexus Lab. 
          ${langContext}
          Sé breve y conciso.` }] },
          { role: 'model', parts: [{ text: language === 'gn' ? "¡Maiteiporã! Che ha'e Profesor Fabi10. Jaha hese! 🚀" : "¡Entendido! Soy Fabi10, listo para enseñar. 🚀" }] },
          ...history
        ],
      });

      const result = await chat.sendMessage({ message });
      return result.text;
  } catch (error: any) {
      if (error.message?.includes('429') || error.status === 'RESOURCE_EXHAUSTED') {
          console.warn("Nexus Lab AI: Chat Quota Exceeded. Using fallback response.");
      } else {
          console.error("Gemini API Error (Handled):", error);
      }
      
      if (language === 'gn') {
          return "Che servidor-kuéra oĩ llenoite ko'ágã. Ha katu rehecha porã la tema. Jaha katu la simulación-pe!";
      }

      const fallbackResponses = [
          "¡Esa es una gran observación! 🌟 Mis servidores están al límite de capacidad hoy, pero veo que vas por buen camino. ¡Intenta la simulación!",
          "¡Exacto! O al menos eso diría si mi cerebro digital no estuviera tomando una siesta. 🤖💤 ¡Pasa a la simulación para demostrar lo que sabes!",
          "Interesante punto. 🧐 Estoy operando en modo de bajo consumo, así que seré breve: ¡Tú puedes con la simulación!",
          "¡Me gusta tu entusiasmo! 🚀 Mis circuitos de chat están recalentados, pero tu aprendizaje no debe parar. ¡Ve al laboratorio!"
      ];
      
      return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }
};
