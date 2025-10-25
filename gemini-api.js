class GeminiAPI {
    constructor() {
        this.apiKey = null;
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';
    }

    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }

    async generateFlashcards(text, cardCount = null) {
        if (!this.apiKey) {
            throw new Error('API key not set');
        }

        const prompt = this.buildPrompt(text, cardCount);
        
        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            }
        };

        try {
            const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`API Error: ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            const generatedText = data.candidates[0].content.parts[0].text;
            
            return this.parseFlashcards(generatedText);
        } catch (error) {
            console.error('Error generating flashcards:', error);
            throw new Error(`Failed to generate flashcards: ${error.message}`);
        }
    }

    buildPrompt(text, cardCount) {
        const countInstruction = cardCount 
            ? `Generate exactly ${cardCount} flashcards.`
            : 'Generate an appropriate number of flashcards (typically 5-15) based on the content.';

        return `You are an expert educational content creator. Create high-quality flashcards from the provided text.

${countInstruction}

Instructions:
1. Create clear, concise questions and comprehensive answers
2. Focus on key concepts, facts, and important details
3. Make questions that test understanding, not just memorization
4. Ensure answers are accurate and educational
5. Vary question types (definition, explanation, application, etc.)

Return ONLY a valid JSON array in this exact format:
[
  {
    "question": "What is...?",
    "answer": "The answer is..."
  },
  {
    "question": "How does...?",
    "answer": "It works by..."
  }
]

Text content:
${text}

Generate flashcards now:`;
    }

    parseFlashcards(text) {
        try {
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            if (!jsonMatch) {
                throw new Error('No JSON array found in response');
            }

            const flashcards = JSON.parse(jsonMatch[0]);
            
            if (!Array.isArray(flashcards)) {
                throw new Error('Response is not an array');
            }

            const validCards = flashcards.filter(card => 
                card && 
                typeof card.question === 'string' && 
                typeof card.answer === 'string' &&
                card.question.trim().length > 0 &&
                card.answer.trim().length > 0
            );

            if (validCards.length === 0) {
                throw new Error('No valid flashcards found in response');
            }

            return validCards.map(card => ({
                question: card.question.trim(),
                answer: card.answer.trim()
            }));
        } catch (error) {
            console.error('Error parsing flashcards:', error);
            throw new Error(`Failed to parse flashcards: ${error.message}`);
        }
    }

    async testConnection() {
        if (!this.apiKey) {
            throw new Error('API key not set');
        }

        try {
            const testPrompt = 'Generate a simple test flashcard about JavaScript. Return only JSON: [{"question": "What is JavaScript?", "answer": "A programming language"}]';
            
            const requestBody = {
                contents: [{
                    parts: [{
                        text: testPrompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 100,
                }
            };

            const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`API Error: ${errorData.error?.message || 'Connection failed'}`);
            }

            return true;
        } catch (error) {
            console.error('API connection test failed:', error);
            throw new Error(`Connection test failed: ${error.message}`);
        }
    }

    validateApiKey(apiKey) {
        return apiKey && 
               typeof apiKey === 'string' && 
               apiKey.trim().length > 0 &&
               apiKey.startsWith('AI');
    }

    getEstimatedCost(text, cardCount) {
        const textLength = text.length;
        const estimatedCards = cardCount || Math.min(Math.max(Math.ceil(textLength / 500), 5), 15);
        const estimatedTokens = textLength + (estimatedCards * 100);
        
        return {
            estimatedCards,
            estimatedTokens,
            estimatedCost: (estimatedTokens / 1000) * 0.0001
        };
    }
}

const geminiAPI = new GeminiAPI();

