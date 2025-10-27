import { ChatMessage, PrescriptionData } from '../types';

// The Pollinations AI endpoint for general text generation
const POLLINATIONS_API_URL = 'https://text.pollinations.ai';

// The original OpenAI endpoint used for the chatbot
const OPENAI_API_URL = 'https://text.pollinations.ai/openai';

/**
 * Generates simple, non-medical activity reminders based on a disease profile using Pollinations AI.
 * This function is designed to be robust against various response formats from the API.
 * @param diseaseProfile The patient's inferred health profile (e.g., "Diabetes & Hypertension").
 * @returns A promise that resolves to an array of activity suggestions with titles and times.
 */
export const generateActivityReminders = async (diseaseProfile: string): Promise<{ title: string; time: string }[]> => {
  const prompt = `
    Based on a patient's health profile of "${diseaseProfile}", generate 2-3 simple, non-medical wellness tips that are specifically relevant to managing this condition.
    These must NOT be medical advice. They should be safe, common-sense activities that support the patient's health.
    For example, if the profile is "Diabetes", a good tip is "Take a short walk after meals to help regulate blood sugar." If it's "Hypertension", suggest "Take a moment to practice deep breathing to help lower stress."

    Provide a suggested, friendly time of day (e.g., "In the morning", "After meals", "Evening").

    You MUST format the response as a single, valid JSON array of objects, where each object has a "title" (string) and a "time" (string).
    Do not include any other text, explanations, or markdown formatting.

    Example response format for "Diabetes & Hypertension":
    [
      {"title": "Take a 15-minute walk after lunch", "time": "After lunch"},
      {"title": "Practice 5 minutes of mindful breathing", "time": "In the evening"},
      {"title": "Drink a glass of water upon waking up", "time": "In the morning"}
    ]
  `;
  
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `${POLLINATIONS_API_URL}/${encodedPrompt}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const responseText = await response.text();
    let jsonStringToParse = responseText;

    // The API is inconsistent. We need to handle several possible response formats.
    // Case 1: The response is a JSON object like {"output": "[...]"}.
    try {
        const result = JSON.parse(responseText);
        if (result && typeof result.output === 'string') {
            jsonStringToParse = result.output;
        } else if (Array.isArray(result)) {
            // Case 2: The response is a direct JSON array `[...]`. We're done.
            return result;
        }
    } catch (e) {
        // This is expected if the response is not a single valid JSON object.
        // We'll proceed assuming it's a string that contains JSON.
    }

    // Case 3: The response is a string, possibly wrapped in markdown.
    // Clean up markdown fences and trim whitespace.
    const cleanedString = jsonStringToParse.replace(/```json\n|```/g, '').trim();
    
    // Final attempt to parse the cleaned string.
    const finalResult = JSON.parse(cleanedString);
    if (Array.isArray(finalResult)) {
        return finalResult;
    }

    // If we reach here, the parsed result was not an array.
    throw new Error('Parsed AI response was not in the expected array format.');

  } catch (error) {
    console.error('Error generating activity reminders:', error);
    // On any failure, return a default, safe suggestion.
    return [{ title: 'Stay hydrated today', time: 'Anytime' }];
  }
};


export const parsePrescriptionText = async (text: string): Promise<PrescriptionData> => {
  const prompt = `
    You are an intelligent medical data extraction assistant.
    From the following text extracted from a prescription, perform three tasks:
    1. Identify the medication names, their dosage strengths, and frequency instructions.
    2. Based on the medications, infer the most likely primary disease profile (e.g., Diabetes, Cardiac, Hypertension).
    3. Provide a brief, user-friendly reasoning for your inference (e.g., "This profile was suggested because Metformin is a primary medication for Diabetes.").

    Format the output as a clean JSON object with three keys: "medications" (an array of objects), "diseaseProfile" (a string), and "reasoning" (a string).
    Do not include any explanations or surrounding text, just the JSON object.

    IMPORTANT: If the text is nonsensical, unreadable, or contains no identifiable medical information, you MUST return a valid JSON object with an empty "medications" array, a "diseaseProfile" of "Unreadable", and a "reasoning" explaining why the text could not be processed.

    Example Input: "Metformin 500mg take twice daily. Lisinopril 10mg once a day."
    Example Output:
    {
      "medications": [
        { "name": "Metformin", "dosage": "500mg", "frequency": "twice daily" },
        { "name": "Lisinopril", "dosage": "10mg", "frequency": "once a day" }
      ],
      "diseaseProfile": "Diabetes & Hypertension",
      "reasoning": "This profile was suggested as Metformin is a primary medication for managing Diabetes, and Lisinopril is commonly used for Hypertension."
    }

    Example Input for unreadable text: "asdlfkj lkjwqer"
    Example Output for unreadable text:
    {
      "medications": [],
      "diseaseProfile": "Unreadable",
      "reasoning": "The provided text was garbled and did not contain any recognizable medical information."
    }

    Text to process:
    ---
    ${text}
    ---
  `;

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'user', content: prompt }],
        reasoning_effort: 'high',
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const result = await response.json();
    const content = result.choices[0].message.content;

    const cleanedContent = content.replace(/```json\n|```/g, '').trim();
    return JSON.parse(cleanedContent);
  } catch (error) {
    console.error('Error parsing prescription:', error);
    return { medications: [], diseaseProfile: 'Error parsing data', reasoning: 'Could not analyze the provided text.' };
  }
};


export const getChatResponse = async (messages: ChatMessage[]): Promise<string> => {
  const systemPrompt = "You are HealthWise, a friendly and helpful AI health assistant. Your primary function is to provide safe and accurate information. You must not provide medical advice, diagnoses, or treatment plans. You can answer general health questions. If asked for a medical opinion, you must decline and advise the user to consult a healthcare professional.";

  // Format the conversation history into a single string.
  const conversationHistory = messages
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
    .join('\n');
  
  // Combine all parts into a final prompt for the model.
  const fullPrompt = `${systemPrompt}\n\n${conversationHistory}\nAssistant:`;

  const encodedPrompt = encodeURIComponent(fullPrompt);
  const url = `${POLLINATIONS_API_URL}/${encodedPrompt}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const responseText = await response.text(); // Always fetch as text first for robustness.
    
    try {
      // Attempt to parse the text as JSON. This is the expected successful path.
      const result = JSON.parse(responseText);
      if (result && typeof result.output === 'string') {
        return result.output.trim();
      } else {
        // The JSON is valid but has an unexpected structure. Fallback to raw text.
        console.warn("Unexpected AI response format:", result);
        return responseText.trim();
      }
    } catch (e) {
      // If JSON.parse fails, the response was likely not JSON.
      // This is a fallback for when the API returns plain text directly.
      console.warn("Could not parse AI response as JSON, treating as plain text:", responseText);
      return responseText.trim();
    }
  } catch (error) {
    console.error('Error getting chat response:', error);
    return 'I seem to be having trouble connecting right now. Please try again later.';
  }
};