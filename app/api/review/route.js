import { NextResponse } from "next/server";
import pdfParse from "pdf-parse";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "nodejs";

// --- Utils ---
function short(str = "", n = 600) {
  if (typeof str !== "string") str = String(str);
  return str.length > n ? str.slice(0, n) + "...(truncated)" : str;
}

// --- PDF Helper ---
async function extractPdfText(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (err) {
    throw new Error("PDF parsing failed: " + err.message);
  }
}

// --- Main Route ---
export async function POST(req) {
  let stage = "start";
  const stagesCompleted = [];

  try {
    console.log("=== Resume review: START ===");

    // 1) Parse formData
    stage = "parseFormData";
    const formData = await req.formData();
    stagesCompleted.push(stage);
    console.log(
      `[${stage}] formData parsed. keys ->`,
      Array.from(formData.keys())
    );

    // 2) Extract fields
    stage = "extractFields";
    const yearsOfExperience = formData.get("years") ?? "";
    const file = formData.get("resume");
    if (!file) {
      return NextResponse.json(
        { error: "No resume file uploaded", stage, stagesCompleted },
        { status: 400 }
      );
    }
    stagesCompleted.push(stage);

    const fileInfo = {
      name: file?.name ?? "(no-name)",
      type: file?.type ?? "(no-type)",
      size: file?.size ?? "(no-size)",
    };
    console.log(`[${stage}] File info:`, fileInfo);

    // 3) Validate file type
    stage = "validateFileType";
    if (
      fileInfo.type !== "application/pdf" &&
      !fileInfo.name?.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        {
          error: "Uploaded file is not a PDF",
          stage,
          fileInfo,
          stagesCompleted,
        },
        { status: 400 }
      );
    }
    stagesCompleted.push(stage);

    // 4) Convert to Buffer
    stage = "toBuffer";
    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    stagesCompleted.push(stage);
    console.log(`[${stage}] Converted uploaded file to Buffer`);

    // 5) Parse PDF
    stage = "parsePdf";
    const textContent = await extractPdfText(pdfBuffer);
    stagesCompleted.push(stage);
    console.log(
      `[${stage}] PDF parsed successfully, text length=${textContent.length}`
    );

    if (!textContent || textContent.length < 20) {
      return NextResponse.json(
        { error: "PDF text is empty or too short", stage, stagesCompleted },
        { status: 400 }
      );
    }

    // 6) Check Gemini API key
    stage = "checkGeminiKey";
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured", stage, stagesCompleted },
        { status: 500 }
      );
    }
    stagesCompleted.push(stage);

    // 7) Initialize Gemini
    stage = "initGemini";
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    stagesCompleted.push(stage);
    console.log(`[${stage}] Gemini initialized`);

    // 8) Prepare prompt
    stage = "preparePrompt";
    const MAX_PROMPT = 50000;
    const trimmedText =
      textContent.length > MAX_PROMPT
        ? textContent.slice(0, MAX_PROMPT)
        : textContent;

    const prompt = `
You are an expert technical recruiter and career advisor. Analyze the following resume and return a JSON with:
1. "stars": A star rating out of 10
2. "strongPoints": List of top 3 strong points
3. "improvements": List of top 3 areas for improvement
4. "expectedSalary": Suggested salary range (INR) for ${yearsOfExperience} years of experience
5. "companies": List of 5 companies suitable for this candidate
6. "percentile": Percentile ranking (0-100) compared to peers with ${yearsOfExperience} years of experience

Resume content:
${trimmedText}

Only return a valid JSON object with no additional commentary.
`;
    stagesCompleted.push(stage);

    // 9) Generate response
    stage = "generateContent";
    const result = await model.generateContent(prompt);
    let aiText = await result.response.text();
    stagesCompleted.push(stage);
    console.log(`[${stage}] Gemini returned response`);

    // 10) Parse JSON safely
    stage = "parseAIJson";
    let analysis;
    const firstIdx = aiText.indexOf("{");
    const lastIdx = aiText.lastIndexOf("}");
    if (firstIdx >= 0 && lastIdx > firstIdx) {
      aiText = aiText.slice(firstIdx, lastIdx + 1);
    }
    analysis = JSON.parse(aiText);
    stagesCompleted.push(stage);

    console.log("=== Resume review: SUCCESS ===");
    return NextResponse.json({
      success: true,
      stagesCompleted,
      analysis,
    });
  } catch (err) {
    console.error(`[unexpected] ${stage}`, err);
    return NextResponse.json(
      { error: "Unexpected server error", stage, detail: err.message },
      { status: 500 }
    );
  }
}
