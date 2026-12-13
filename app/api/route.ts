import { NextResponse } from "next/server";

type DiagnosticResult = {
  company: string;
  sector: string;
  diagnosis: string[];
  causes: string[];
  solutions: string[];
  actionPlan: {
    step: number;
    task: string;
    period: string;
  }[];
  note: string;
};

export async function POST(request: Request) {
  try {
    const { company, sector, problem } = await request.json();

    if (
      typeof company !== "string" ||
      typeof sector !== "string" ||
      typeof problem !== "string" ||
      !company.trim() ||
      !sector.trim() ||
      !problem.trim()
    ) {
      return NextResponse.json(
        { success: false, error: "Veuillez remplir tous les champs." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "La clé GEMINI_API_KEY est absente de la configuration Vercel." },
        { status: 500 }
      );
    }

    const prompt = `
Tu es Business Doctor AI, un consultant spécialisé dans le diagnostic
et l'amélioration des petites et moyennes entreprises.

Analyse les informations suivantes :
Entreprise : ${company}
Secteur : ${sector}
Problème : ${problem}

Fournis un diagnostic professionnel, concret et compréhensible en français.
Ne présente pas les hypothèses comme des faits certains.

Réponds uniquement avec un objet JSON ayant exactement cette structure :
{
  "company": "nom de l'entreprise",
  "sector": "secteur",
  "diagnosis": ["diagnostic 1", "diagnostic 2"],
  "causes": ["cause 1", "cause 2"],
  "solutions": ["solution 1", "solution 2"],
  "actionPlan": [
    { "step": 1, "task": "action concrète", "period": "Délai" },
    { "step": 2, "task": "action concrète", "period": "Délai" },
    { "step": 3, "task": "action concrète", "period": "Délai" }
  ],
  "note": "conseil final"
}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return NextResponse.json(
        {
          success: false,
          error: data?.error?.message || "Le service Gemini a refusé la requête.",
        },
        { status: 502 }
      );
    }

    const text = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("");

    if (!text) {
      return NextResponse.json(
        { success: false, error: "Gemini n'a retourné aucun diagnostic." },
        { status: 502 }
      );
    }

    const result = JSON.parse(text) as DiagnosticResult;

    if (
      !Array.isArray(result.diagnosis) ||
      !Array.isArray(result.causes) ||
      !Array.isArray(result.solutions) ||
      !Array.isArray(result.actionPlan)
    ) {
      throw new Error("Format de diagnostic invalide.");
    }

    return NextResponse.json({
      success: true,
      result: {
        ...result,
        company,
        sector,
      },
    });
  } catch (error) {
    console.error("Diagnostic API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Impossible de générer le diagnostic. Vérifiez la configuration et réessayez.",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Business Doctor AI API is running.",
  });
}