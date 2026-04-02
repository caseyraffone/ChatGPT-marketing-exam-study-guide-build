const express = require("express");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function buildQuizPrompt({ topic, difficulty, count }) {
  const topicText = topic === "All Topics" ? "all three topics evenly" : topic;

  return `
You are generating a marketing exam practice quiz.

Requirements:
- Topic focus: ${topicText}
- Difficulty: ${difficulty}
- Number of questions: ${count}
- Produce only valid JSON.
- Return a JSON array with exactly ${count} objects.
- Each object must follow this shape:
  {
    "question": "string",
    "choices": {
      "A": "string",
      "B": "string",
      "C": "string",
      "D": "string"
    },
    "correctAnswer": "A | B | C | D",
    "explanation": "1-2 sentence explanation",
    "topic": "Consumer Behavior | Product Management | Marketing Research"
  }
- Questions must be factual, classroom-appropriate, and based only on these course areas:
  Consumer Behavior: consumer decision process, perception, JND/Weber's Law, learning, Maslow, attitudes, culture, subcultures, reference groups, family roles, evoked set, involvement, cognitive dissonance, hedonic vs utilitarian needs.
  Product Management: service characteristics, product line depth, product mix width, SKU, cannibalization, product life cycle, new product development, brand equity, packaging.
  Marketing Research: research process, primary vs secondary, qualitative vs quantitative, McDonald's All-Day Breakfast case, sampling, scales, validity vs reliability, A/B testing, perceptual mapping, conjoint analysis.
- Make the distractors plausible.
- Vary question style and avoid duplicates.

Return only the JSON array. No markdown fences.
  `.trim();
}

function quizSchema(count) {
  return {
    type: "object",
    additionalProperties: false,
    properties: {
      questions: {
        type: "array",
        minItems: count,
        maxItems: count,
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            question: { type: "string" },
            choices: {
              type: "object",
              additionalProperties: false,
              properties: {
                A: { type: "string" },
                B: { type: "string" },
                C: { type: "string" },
                D: { type: "string" }
              },
              required: ["A", "B", "C", "D"]
            },
            correctAnswer: {
              type: "string",
              enum: ["A", "B", "C", "D"]
            },
            explanation: { type: "string" },
            topic: {
              type: "string",
              enum: [
                "Consumer Behavior",
                "Product Management",
                "Marketing Research"
              ]
            }
          },
          required: [
            "question",
            "choices",
            "correctAnswer",
            "explanation",
            "topic"
          ]
        }
      }
    },
    required: ["questions"]
  };
}

app.post("/api/quiz", async (req, res) => {
  const { topic, difficulty, count } = req.body || {};
  const normalizedCount = Number(count);

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: "OPENAI_API_KEY is missing. Add it to your .env file or Render environment variables."
    });
  }

  if (
    typeof topic !== "string" ||
    typeof difficulty !== "string" ||
    !Number.isInteger(normalizedCount) ||
    normalizedCount < 3 ||
    normalizedCount > 15
  ) {
    return res.status(400).json({
      error: "Invalid quiz options. Topic, difficulty, and question count are required."
    });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        temperature: 0.4,
        messages: [
          {
            role: "system",
            content:
              "You generate accurate undergraduate marketing exam practice questions and must follow the provided JSON schema exactly."
          },
          {
            role: "user",
            content: buildQuizPrompt({
              topic,
              difficulty,
              count: normalizedCount
            })
          }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "marketing_quiz",
            strict: true,
            schema: quizSchema(normalizedCount)
          }
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (typeof content !== "string") {
      throw new Error("Model response did not include structured JSON content.");
    }

    const parsed = JSON.parse(content);

    if (!Array.isArray(parsed.questions)) {
      throw new Error("Model response did not include a questions array.");
    }

    const sanitized = parsed.questions
      .slice(0, normalizedCount)
      .map((item, index) => ({
      id: index + 1,
      question: item.question,
      choices: item.choices,
      correctAnswer: item.correctAnswer,
      explanation: item.explanation,
      topic: item.topic || topic
      }));

    return res.json({ questions: sanitized });
  } catch (error) {
    console.error("Quiz generation failed:", error);
    return res.status(500).json({
      error: "Quiz generation failed. Check your OpenAI API key and try again."
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
