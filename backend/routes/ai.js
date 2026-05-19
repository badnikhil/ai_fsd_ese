const express = require("express");
const router = express.Router();
const { GoogleGenAI } = require("@google/genai");

// AI Complaint Analyzer
// POST /api/ai/analyze
router.post("/analyze", async (req, res) => {
  try {
    const { description, category } = req.body;

    if (!description) {
      return res.status(400).json({ msg: "Description is required for analysis" });
    }

    let priority = "Medium";
    let department = "General Support";
    let summary = description;
    let responseMessage = "Your complaint has been received and is being processed.";

    // Simple mock logic as a fallback if API key is not present
    if (category === "Water Supply" || description.toLowerCase().includes("leak")) {
        department = "Water & Sanitation Department";
        priority = "High";
        responseMessage = "We have received your water-related complaint. A technician will be assigned shortly.";
        summary = "Issue regarding water supply/leakage.";
    } else if (category === "Electricity" || description.toLowerCase().includes("power")) {
        department = "Electricity Board";
        priority = "High";
        responseMessage = "We have received your electricity complaint. Power should be restored soon.";
        summary = "Power outage or electrical issue.";
    }

    if (process.env.GEMINI_API_KEY) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
            const prompt = `Analyze the following complaint and provide a JSON response with 'priority' (High, Medium, Low), 'department' (suggested responsible department), 'summary' (a brief 1 sentence summary), and 'responseMessage' (an auto-generated polite response to the user). Complaint: "${description}" Category: "${category}"`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                }
            });
            
            const aiData = JSON.parse(response.text);
            priority = aiData.priority || priority;
            department = aiData.department || department;
            summary = aiData.summary || summary;
            responseMessage = aiData.responseMessage || responseMessage;
        } catch (e) {
            console.error("AI API Error:", e.message);
            // Fallback to mock logic
        }
    }

    res.json({
      priority,
      department,
      summary,
      responseMessage
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
