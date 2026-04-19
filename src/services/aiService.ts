import { GoogleGenAI } from "@google/genai";
import { Product } from "../types";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

export const aiService = {
  async askAssistant(query: string, products: Product[]) {
    if (!process.env.GEMINI_API_KEY) {
      return "Извините, помощник временно недоступен (не настроен API ключ).";
    }

    const productsContext = products.map(p => ({
      title: p.title,
      price: p.price,
      location: `${p.city}, ${p.country}`,
      description: p.description,
      seller: p.sellerNickname
    }));

    const systemInstruction = `
      Вы — интеллектуальный помощник маркетплейса Karma. 
      У вас есть доступ к списку текущих объявлений.
      Ваша задача — помогать пользователям находить товары, отвечать на вопросы о маркетплейсе и давать советы по покупке/продаже.
      Будьте дружелюбны, лаконичны и полезны.
      Если пользователь ищет конкретный товар, посмотрите в списке продуктов ниже и предложите подходящие варианты.
      
      Список доступных товаров:
      ${JSON.stringify(productsContext, null, 2)}
      
      Если товара нет в списке, вежливо сообщите об этом и предложите что-то похожее или посоветуйте зайти позже.
      Отвечайте на языке пользователя (преимущественно на русском).
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: query,
        config: {
          systemInstruction: systemInstruction,
        },
      });

      return response.text || "Извините, я не смог сформулировать ответ. Попробуйте еще раз.";
    } catch (error) {
      console.error("AI Service Error:", error);
      return "Произошла ошибка при обращении к помощнику. Попробуйте позже.";
    }
  }
};
