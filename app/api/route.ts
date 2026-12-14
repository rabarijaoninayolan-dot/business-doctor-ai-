
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function callGemini(
  contents: { role: string; parts: { text: string }[] }[],
  jsonMode = false
) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new ApiError(
      "La clé GEMINI_API_KEY est absente de Vercel.",
      500
    );
  }

  let response: Response | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `Tu es BUSINESS DOCTOR AI, un assistant
IA généraliste professionnel et polyvalent.

Tu aides les personnes dans de nombreux domaines :
entrepreneuriat, commerce, finance, technologie,
éducation, rédaction, traduction, organisation,
créativité, analyse et résolution de problèmes.

Tu es particulièrement expert en diagnostic
et développement des entreprises.

Tu réponds en français ou en anglais selon
la langue de l'utilisateur.

Tes réponses sont précises, structurées,
compréhensibles et utiles.

Tu distingues les faits des hypothèses.
Tu reconnais tes limites lorsque nécessaire.
Tu respectes la sécurité et la confidentialité.
Tu ne prétends jamais avoir effectué une action
que tu n'as pas réellement effectuée.`
            }]
          },
          contents,
          generationConfig: {
            temperature: jsonMode ? 0.3 : 0.7,
            ...(jsonMode
              ? { responseMimeType: "application/json" }
              : {})
          }
        })
      });

      const temporaryError = [
        429, 500, 502, 503, 504
      ].includes(response.status);

      if (!temporaryError || attempt === 1) {
        break;
      }
    } catch (error) {
      if (attempt === 1) throw error;
    }

    await new Promise(resolve => setTimeout(resolve, 700));
  }

  if (!response) {
    throw new ApiError(
      "Le service IA est momentanément inaccessible.",
      503
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.error("Gemini error:", {
      status: response.status,
      message: data?.error?.message
    });

    if (response.status === 429) {
      throw new ApiError(
        "Limite temporaire atteinte. Réessayez dans quelques instants.",
        503
      );
    }

    if ([500, 502, 503, 504].includes(response.status)) {
      throw new ApiError(
        "Le service IA est momentanément surchargé. Réessayez.",
        503
      );
    }

    throw new ApiError(
      data?.error?.message || "Erreur du service Gemini.",
      response.status >= 500 ? 503 : 502
    );
  }

  const answer = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || "")
    .join("")
    .trim();

  if (!answer) {
    throw new ApiError(
      "Le service IA n'a retourné aucune réponse.",
      503
    );
  }

  return answer;
}

function validDiagnostic(value: any): boolean {
  return (
    value &&
    typeof value.company === "string" &&
    typeof value.sector === "string" &&
    Array.isArray(value.diagnosis) &&
    Array.isArray(value.causes) &&
    Array.isArray(value.solutions) &&
    Array.isArray(value.actionPlan) &&
    typeof value.note === "string"
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ApiError("Demande invalide.", 400);
    }

    // MODE ASSISTANT GENERAL

    if (typeof body.message === "string" && body.message.trim()) {
      const message = body.message.trim();

      if (message.length > 12000) {
        throw new ApiError(
          "Votre demande est trop longue.",
          400
        );
      }

      const history = Array.isArray(body.messages)
        ? body.messages.slice(-20)
        : [];

      const contents = history
        .filter((item: any) =>
          item &&
          ["user", "model"].includes(item.role) &&
          typeof item.content === "string"
        )
        .map((item: any) => ({
          role: item.role,
          parts: [{ text: item.content.slice(0, 12000) }]
        }));

      if (
        contents.length === 0 ||
        contents[contents.length - 1].parts[0].text !== message
      ) {
        contents.push({
          role: "user",
          parts: [{ text: message }]
        });
      }

      const answer = await callGemini(contents);

      return NextResponse.json({
        success: true,
        answer
      });
    }

    // MODE DIAGNOSTIC D'ENTREPRISE

    const { company, sector, problem } = body;

    if (
      typeof company !== "string" ||
      typeof sector !== "string" ||
      typeof problem !== "string" ||
      !company.trim() ||
      !sector.trim() ||
      !problem.trim()
    ) {
      throw new ApiError(
        "Veuillez remplir tous les champs.",
        400
      );
    }

    if (
      company.length > 200 ||
      sector.length > 120 ||
      problem.length > 12000
    ) {
      throw new ApiError(
        "Un des champs est trop long.",
        400
      );
    }

    const prompt = `
Réalise un diagnostic professionnel.

Entreprise : ${company.trim()}
Secteur : ${sector.trim()}
Problème : ${problem.trim()}

Identifie les difficultés, les causes possibles,
les solutions et un plan d'action concret.

Réponds dans la langue de l'utilisateur.

Retourne uniquement un JSON avec cette structure :

{
  "company": "Nom",
  "sector": "Secteur",
  "diagnosis": ["Diagnostic 1", "Diagnostic 2"],
  "causes": ["Cause 1", "Cause 2"],
  "solutions": ["Solution 1", "Solution 2"],
  "actionPlan": [
    {
      "step": 1,
      "task": "Action concrète",
      "period": "Délai"
    },
    {
      "step": 2,
      "task": "Action concrète",
      "period": "Délai"
    },
    {
      "step": 3,
      "task": "Action concrète",
      "period": "Délai"
    }
  ],
  "note": "Conseil final"
}
`;

    const generated = await callGemini(
      [{ role: "user", parts: [{ text: prompt }] }],
      true
    );

    let result: unknown;

    try {
      result = JSON.parse(generated);
    } catch {
      throw new ApiError(
        "Le diagnostic reçu est invalide. Réessayez.",
        502
      );
    }

    if (!validDiagnostic(result)) {
      throw new ApiError(
        "Le diagnostic est incomplet. Réessayez.",
        502
      );
    }

    return NextResponse.json({
      success: true,
      result: {
        ...result,
        company: company.trim(),
        sector: sector.trim()
      }
    });

  } catch (error) {
    console.error("BUSINESS DOCTOR AI:", error);

    const status =
      error instanceof ApiError ? error.status : 503;

    const message =
      error instanceof Error
        ? error.message
        : "Une erreur inattendue est survenue.";

    return NextResponse.json(
      {
        success: false,
        error: message
      },
      { status }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    name: "BUSINESS DOCTOR AI",
    model: MODEL,
    status: "operational",
    modes: [
      "general-assistant",
      "business-diagnosis"
    ]
  });
}
