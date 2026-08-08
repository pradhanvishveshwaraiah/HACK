const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzeEmergency = async (description) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `
      You are an emergency analysis AI. Analyze the following emergency description and return a structured JSON response.
      Do not include markdown blocks, just return raw JSON.
      
      Fields required:
      - disaster (string): The type of disaster (e.g. Flood, Fire, Earthquake, Accident, Medical)
      - severity (string): 'Low', 'Moderate', 'High', or 'Critical'
      - medical (boolean): Is it a medical emergency?
      - elderly (boolean): Are elderly people involved?
      - child (boolean): Are children involved?
      - disabled (boolean): Are disabled people involved?
      - priority (number): 1 (Highest) to 5 (Lowest)
      
      Emergency Description: "${description}"
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    
    // Clean up markdown if the model includes it
    let jsonStr = text;
    if (jsonStr.startsWith('\`\`\`json')) {
      jsonStr = jsonStr.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
    }
    
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini AI Error:", error);
    // Fallback response if AI fails
    return {
      disaster: "Unknown Emergency",
      severity: "Moderate",
      medical: false,
      elderly: false,
      child: false,
      disabled: false,
      priority: 3
    };
  }
};

module.exports = { analyzeEmergency };
