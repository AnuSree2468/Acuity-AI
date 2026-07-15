/**
 * Analyzes Resume and Job Description using Gemini API or falls back to mock generation.
 * @param {string} resumeText - Candidate resume text
 * @param {string} jdText - Job description text
 * @param {string} focusArea - Focus of generation (all, technical, behavior, projects, gaps)
 * @param {string} apiKey - Gemini API Key (optional)
 * @returns {Promise<{alignmentScore: number, strengths: string[], gaps: string[], questions: object[]}>}
 */
async function analyzeResumeAndJD(resumeText, jdText, focusArea = "all", apiKey = "") {
  // If no API key is provided, run fallback mock generation
  if (!apiKey || apiKey.trim() === "") {
    console.log("No API Key provided. Running fallback local analysis...");
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(generateMockReport(resumeText, jdText));
      }, 1500); // Simulate network latency for rich feel
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const promptText = `
Candidate Resume:
---
${resumeText}
---

Job Description:
---
${jdText}
---

Generate a comprehensive interview plan prioritizing this focus: "${focusArea}".
1. Extract candidate strengths relevant to the job, attaching a confidence score (40% to 100%) showing how explicitly it is supported by the resume.
2. Extract missing or unclear skills/requirements, attaching a confidence score (40% to 100%) indicating how critical/unclear the technology is.
3. Compute an overall Alignment Score based on skill matching, experience matches, project relevance, and missing critical penalties.
4. Recommend exactly 5 non-duplicate questions. Questions must be specific, non-generic, and target missing required skills, technical depth, projects, system designs, or production problems. Avoid duplicate or highly similar questions.
  `;

  const requestBody = {
    contents: [
      {
        role: "user",
        parts: [{ text: promptText }]
      }
    ],
    systemInstruction: {
      parts: [
        {
          text: `You are an expert technical interviewer. Perform a deep, structured comparison between Candidate Resume and Job Description.
Evaluate years of experience, projects, skills, education, and certifications.
Provide:
1. 'alignmentScore': An integer between 0 and 100 representing job alignment (weighted by matching skills, years of experience, and project overlaps).
2. 'strengths': 3-4 strings highlighting skills supported by the resume. Append confidence inline, e.g. "React development (Confidence: 95%)".
3. 'gaps': 3-4 strings highlighting missing technologies from the JD. Append confidence inline, e.g. "Docker containerization (Confidence: 85%)".
4. 'questions': Exactly 5 non-duplicate questions, categorized under:
   - 'technical': Core technical skills.
   - 'gap': Missing required skill validation.
   - 'experience': Project experience verification.
   - 'system-design': Distributed architectures.
   - 'problem-solving': Practical troubleshooting scenarios.

Each question must be customized and specific (e.g. mention technologies and libraries from the JD/resume rather than generic text).
Provide 4-6 specific expected points that the candidate should mention in a good response.
Explain the clear reason why the question is recommended.`
        }
      ]
    },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          alignmentScore: {
            type: "INTEGER",
            description: "Computed alignment score (0-100) based on skill matching, experience years, and project relevance."
          },
          strengths: {
            type: "ARRAY",
            items: { type: "STRING" },
            description: "Candidate strengths, with confidence levels appended (e.g., 'Django REST APIs (Confidence: 95%)')."
          },
          gaps: {
            type: "ARRAY",
            items: { type: "STRING" },
            description: "Missing or weak technologies from the JD, with confidence levels appended (e.g., 'Celery Workers (Confidence: 90%)')."
          },
          questions: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING", description: "Unique string key, e.g., gemini-q1." },
                text: { type: "STRING", description: "The customized interview question." },
                difficulty: { type: "STRING", enum: ["Easy", "Medium", "Hard"] },
                type: { type: "STRING", enum: ["technical", "gap", "experience", "system-design", "problem-solving"] },
                expectedPoints: {
                  type: "ARRAY",
                  items: { type: "STRING" },
                  description: "4-6 detailed technical key points expected in a correct answer."
                },
                reason: { type: "STRING", description: "Short explanation of why this question is recommended." }
              },
              required: ["id", "text", "difficulty", "type", "expectedPoints", "reason"]
            }
          }
        },
        required: ["alignmentScore", "strengths", "gaps", "questions"]
      }
    }
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errDetails = await response.text();
      throw new Error(`API error: ${response.status} - ${errDetails}`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!responseText) {
      throw new Error("Empty response received from Gemini API");
    }

    const parsedData = JSON.parse(responseText);
    
    // Safety identifier mapper
    if (parsedData.questions && Array.isArray(parsedData.questions)) {
      parsedData.questions = parsedData.questions.map((q, idx) => {
        if (!q.id) q.id = `gemini-q-${idx}-${Date.now()}`;
        return q;
      });
    }

    return parsedData;
  } catch (error) {
    console.error("Gemini API call failed, using fallback mock report...", error);
    return generateMockReport(resumeText, jdText);
  }
}

/**
 * Request a single replacement question for a rejected one.
 * @param {string} resumeText - Candidate resume text
 * @param {string} jdText - Job description text
 * @param {object[]} existingQuestions - Already generated questions (to avoid duplicates)
 * @param {string} apiKey - API Key
 * @returns {Promise<object>} A single question object
 */
async function regenerateSingleQuestion(resumeText, jdText, existingQuestions = [], apiKey = "") {
  if (!apiKey || apiKey.trim() === "") {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockQuestions = generateMockReport(resumeText, jdText).questions;
        const existingTexts = existingQuestions.map(q => q.text.toLowerCase());
        const fresh = mockQuestions.find(mq => !existingTexts.includes(mq.text.toLowerCase())) || mockQuestions[0];
        resolve({
          ...fresh,
          id: `mock-regen-${Date.now()}`
        });
      }, 1000);
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const existingList = existingQuestions.map(q => `- "${q.text}"`).join("\n");

  const promptText = `
Candidate Resume:
${resumeText}

Job Description:
${jdText}

We already have these questions:
${existingList}

Generate exactly ONE NEW interview question that does NOT overlap with the existing ones.
  `;

  const requestBody = {
    contents: [{ role: "user", parts: [{ text: promptText }] }],
    systemInstruction: {
      parts: [{
        text: `You are an expert technical interviewer. Generate exactly ONE interview question. Return a JSON object matching this schema:
{
  "id": "string",
  "text": "string",
  "difficulty": "Easy" | "Medium" | "Hard",
  "type": "technical" | "gap" | "experience" | "system-design" | "problem-solving",
  "expectedPoints": ["point 1", "point 2", ...],
  "reason": "string"
}
Ensure the question does not duplicate the existing list, targets required skills, and contains detailed answer rubrics.`
      }]
    },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          text: { type: "STRING" },
          difficulty: { type: "STRING", enum: ["Easy", "Medium", "Hard"] },
          type: { type: "STRING", enum: ["technical", "gap", "experience", "system-design", "problem-solving"] },
          expectedPoints: { type: "ARRAY", items: { type: "STRING" } },
          reason: { type: "STRING" }
        },
        required: ["id", "text", "difficulty", "type", "expectedPoints", "reason"]
      }
    }
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) throw new Error(`API error: ${response.status}`);
    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsedQuestion = JSON.parse(responseText);
    parsedQuestion.id = `gemini-regen-${Date.now()}`;
    return parsedQuestion;
  } catch (error) {
    console.error("Failed to regenerate single question, using local fallback...", error);
    const mockQuestions = generateMockReport(resumeText, jdText).questions;
    const existingTexts = existingQuestions.map(q => q.text.toLowerCase());
    const fresh = mockQuestions.find(mq => !existingTexts.includes(mq.text.toLowerCase())) || mockQuestions[0];
    return {
      ...fresh,
      id: `mock-regen-${Date.now()}`
    };
  }
}
