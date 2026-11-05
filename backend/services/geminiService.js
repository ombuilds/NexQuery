
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const generateSQL = async (question, schema) => {
  try {
    const prompt = `
You are an expert MySQL query generator.

Convert the user's question into a valid MySQL SELECT query.

DATABASE SCHEMA:
${schema}

USER QUESTION:
${question}

RULES:
1. Generate only SELECT queries.
2. Use only tables and columns provided in the schema.
3. Never generate INSERT, UPDATE, DELETE, DROP,
   ALTER, CREATE or TRUNCATE statements.
4. Do not generate multiple SQL statements.
5. Return only SQL without markdown or explanations.
6. Add LIMIT 100 if no limit is specified.

SQL:
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const sql = response.text;

    if (!sql) {
      throw new Error("Gemini returned an empty response");
    }

    let cleanSQL = sql.trim();

// Remove Markdown code fences if Gemini returns them
cleanSQL = cleanSQL
  .replace(/^```(?:sql)?\s*/i, "")
  .replace(/\s*```$/i, "")
  .trim();

return cleanSQL;
  } catch (error) {
    console.error("Gemini SQL generation error:", error.message);
    throw error;
  }
};

module.exports = { generateSQL };
