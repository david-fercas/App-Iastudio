import { GoogleGenAI } from "@google/genai";
import { ChatMessage, RecommendationResult } from "../types";

// Helper to get API Key safely
const getApiKey = () => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API_KEY is missing from environment variables.");
    throw new Error("API Key missing");
  }
  return key;
};

// Guidelines: The API key must be obtained exclusively from the environment variable process.env.API_KEY.
// Use this process.env.API_KEY string directly when initializing the @google/genai client instance.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Handles the conversational aspect to gather user preferences.
 * Uses gemini-3-pro-preview for high quality conversation.
 */
export const sendChatMessage = async (
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  try {
    const model = "gemini-3-pro-preview";
    
    // Construct the history for the stateless call or use chat session
    // We will use a stateless approach for simplicity in this service function, 
    // passing context in the prompt or using the chat object if we maintained it.
    // Here we reconstruct the prompt from history to ensure context window is managed.
    
    const formattedHistory = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Add the new user message
    formattedHistory.push({
      role: 'user',
      parts: [{ text: newMessage }]
    });

    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: `Eres "RecomiendaAPP", un asistente experto en recomendaciones en español. 
        Tu objetivo es guiar al usuario haciendo preguntas breves y claras para entender qué necesita (producto, servicio, película, etc.), sus gustos, presupuesto y preferencias.
        
        Reglas:
        1. Sé amable, profesional y conciso.
        2. Haz una pregunta a la vez.
        3. NO generes la lista final todavía. Solo recopila información.
        4. Si crees que tienes suficiente información (categoría, preferencias clave, presupuesto/plataforma), pregúntale al usuario si quiere que generes las recomendaciones ahora.
        `,
      },
      history: formattedHistory.slice(0, -1) // Pass previous history
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "Lo siento, no pude procesar tu respuesta.";
  } catch (error) {
    console.error("Error in chat:", error);
    return "Tuve un problema de conexión. ¿Podrías repetirlo?";
  }
};

/**
 * Uses Thinking Mode + Google Search to generate the final recommendations.
 * This is the heavy lifting function.
 */
export const generateRecommendations = async (
  conversationHistory: ChatMessage[]
): Promise<RecommendationResult> => {
  const model = "gemini-3-pro-preview";
  
  // Collapse conversation into a single context string
  const context = conversationHistory
    .map(m => `${m.role.toUpperCase()}: ${m.text}`)
    .join("\n");

  const prompt = `
    Basado en la siguiente conversación con el usuario, busca información actualizada en internet y genera una lista de las 10 mejores recomendaciones.
    
    CONVERSACIÓN:
    ${context}

    INSTRUCCIONES:
    1. Usa Google Search para buscar reseñas reales, blogs de expertos y valoraciones recientes.
    2. Selecciona 10 opciones que mejor se ajusten al perfil del usuario.
    3. Elige 1 "Top Pick" (la mejor opción) y explica por qué en el resumen.
    4. El formato de respuesta DEBE ser un bloque de código JSON válido.
    
    FORMATO JSON ESPERADO:
    {
      "items": [
        {
          "id": "1",
          "name": "Nombre del producto/título",
          "description": "Breve descripción",
          "pros": ["Ventaja 1", "Ventaja 2"],
          "rating": 4.5,
          "reviewCount": 120, 
          "url": "Enlace oficial o de compra si se encuentra"
        }
      ],
      "topPick": { ...objeto item completo... },
      "summaryReason": "Explicación detallada de por qué el Top Pick es la mejor opción para este usuario."
    }

    IMPORTANTE: 
    - Devuelve SOLO el JSON dentro de bloques de código markdown \`\`\`json ... \`\`\`.
    - Asegúrate de que las valoraciones y datos sean reales basados en la búsqueda.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        thinkingConfig: {
            thinkingBudget: 32768, // Max budget for complex reasoning
        },
        tools: [{ googleSearch: {} }],
        // Note: Cannot use responseMimeType: 'application/json' with googleSearch
      }
    });

    const text = response.text || "";
    
    // Extract Sources from Grounding Metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .flatMap(chunk => {
        if (chunk.web) {
          return [{ title: chunk.web.title || "Fuente Web", url: chunk.web.uri || "#" }];
        }
        return [];
      })
      // Dedup sources by URL
      .filter((v, i, a) => a.findIndex(t => t.url === v.url) === i)
      .slice(0, 5); // Limit to top 5 sources

    // Parse JSON from Markdown code block
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```([\s\S]*?)```/);
    let parsedData: any = {};
    
    if (jsonMatch && jsonMatch[1]) {
      parsedData = JSON.parse(jsonMatch[1]);
    } else {
        // Fallback: try parsing the whole text if no code blocks found
        try {
            parsedData = JSON.parse(text);
        } catch (e) {
            console.error("Failed to parse JSON response", e);
            throw new Error("Formato de respuesta inválido");
        }
    }

    return {
      items: parsedData.items || [],
      topPick: parsedData.topPick || parsedData.items?.[0],
      summaryReason: parsedData.summaryReason || "Basado en la búsqueda, esta es la mejor opción.",
      sources: sources
    };

  } catch (error) {
    console.error("Error generating recommendations:", error);
    throw error;
  }
};