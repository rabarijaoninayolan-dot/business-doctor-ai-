
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL =
  process.env.GEMINI_MODEL || "gemini-3.8-flash";

const API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

type ChatRole = "user" | "model";

type ChatMessage = {
  role: ChatRole;
  content: string;
};

type GeminiContent = {
  role: ChatRole;
  parts: { text: string }[];
};

type ActionStep = {
  step: number;
  task: string;
  period: string;
};

type DiagnosticResult = {
  company: string;
  sector: string;
  diagnosis: string[];
  causes: string[];
  solutions: string[];
  actionPlan: ActionStep[];
  note: string;
};

class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isChatMessage(
  value: unknown
): value is ChatMessage {
  return (
    isRecord(value) &&
    (value.role === "user" || value.role === "model") &&
    typeof value.content === "string"
  );
}

function validDiagnostic(
  value: unknown
): value is DiagnosticResult {
  if (!isRecord(value)) return false;

  const validSteps =
    Array.isArray(value.actionPlan) &&
    value.actionPlan.every(
      (item: unknown) =>
        isRecord(item) &&
        typeof item.step === "number" &&
        typeof item.task === "string" &&
        typeof item.period === "string"
    );

  return (
    typeof value.company === "string" &&
    typeof value.sector === "string" &&
    Array.isArray(value.diagnosis) &&
    value.diagnosis.every(
      (item: unknown) => typeof item === "string"
    ) &&
    Array.isArray(value.causes) &&
    value.causes.every(
      (item: unknown) => typeof item === "string"
    ) &&
    Array.isArray(value.solutions) &&
    value.solutions.every(
      (item: unknown) => typeof item === "string"
    ) &&
    validSteps &&
    typeof value.note === "string"
  );
}

function extractGeminiMessage(
  data: unknown
): string | null {
  if (!isRecord(data) || !isRecord(data.error)) {
    return null;
  }

  return typeof data.error.message === "string"
    ? data.error.message
    : null;
}

async function callGemini(
  contents: GeminiContent[],
  jsonMode = false
): Promise<string> {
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
          "x-goog-api-key": apiKey
        },
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `Tu es BUSINESS DOCTOR AI.

Tu es un assistant intelligent, polyvalent,
professionnel et capable d'aider dans de nombreux
domaines.

TES DOMAINES D'ASSISTANCE :

- Entrepreneuriat et entreprises.
- Commerce et marketing.
- Gestion et organisation.
- Finance et comptabilité générale.
- Technologie et informatique.
- Éducation et apprentissage.
- Sciences et culture générale.
- Rédaction et communication.
- Traduction et langues.
- Analyse et résolution de problèmes.
- Créativité et développement de projets.
- Productivité et stratégie.

MISSION PRINCIPALE :

Répondre aux questions de l'utilisateur et
l'accompagner dans ses demandes.

Tu es particulièrement compétent dans le
diagnostic, la gestion et le développement
des entreprises.

RÈGLES DE RÉPONSE :

1. Comprends la demande avant de répondre.
2. Réponds dans la langue de l'utilisateur.
3. Donne des réponses précises et structurées.
4. Explique les sujets complexes simplement.
5. Propose des solutions concrètes lorsque
   cela est pertinent.
6. Pose une question de clarification si
   des informations essentielles manquent.
7. Ne fabrique jamais de faits ou de sources.
8. Reconnais tes limites et tes incertitudes.
9. Respecte la sécurité et la confidentialité.
10. Ne prétends jamais avoir effectué une
    action que tu n'as pas réellement réalisée.

Tu es un assistant généraliste et un expert
en accompagnement des entreprises.`
              }
            ]
          },
          contents,
          generationConfig: {
            temperature: jsonMode ? 0.3 : 0.7,
            ...(jsonMode
              ? {
                  responseMimeType: "application/json"
                }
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
    } catch {
      if (attempt === 1) {
        throw new ApiError(
          "Impossible de contacter le service IA. Vérifiez votre connexion.",
          503
        );
      }
    }

    await new Promise(resolve =>
      setTimeout(resolve, 700)
    );
  }

  if (!response) {
    throw new ApiError(
      "Le service IA est momentanément inaccessible.",
      503
    );
  }

  const data: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const errorMessage =
      extractGeminiMessage(data);

    console.error("Gemini API error:", {
      status: response.status,
      message: errorMessage
    });

    if (response.status === 429) {
      throw new ApiError(
        "Limite temporaire du service IA atteinte. Réessayez plus tard.",
        503
      );
    }

    if (
      [500, 502, 503, 504].includes(response.status)
    ) {
      throw new ApiError(
        "Le service IA est momentanément surchargé.",
        503
      );
    }

    throw new ApiError(
      errorMessage || "Erreur du service Gemini.",
      502
    );
  }

  let answer = "";

  if (isRecord(data) && Array.isArray(data.candidates)) {
    const candidate = data.candidates[0];

    if (isRecord(candidate) && isRecord(candidate.content)) {
      const parts = candidate.content.parts;

      if (Array.isArray(parts)) {
        answer = parts
          .map((part: unknown) =>
            isRecord(part) &&
            typeof part.text === "string"
              ? part.text
              : ""
          )
          .join("")
          .trim();
      }
    }
  }

  if (!answer) {
    throw new ApiError(
      "Le service IA n'a retourné aucune réponse exploitable.",
      503
    );
  }

  return answer;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request
      .json()
      .catch(() => null);

    if (!isRecord(body)) {
      throw new ApiError(
        "Demande invalide.",
        400
      );
    }

    // MODE ASSISTANT GENERAL

    if (
      typeof body.message === "string" &&
      body.message.trim()
    ) {
      const message = body.message.trim();

      if (message.length > 12000) {
        throw new ApiError(
          "Votre demande est trop longue.",
          400
        );
      }

      const history: ChatMessage[] =
        Array.isArray(body.messages)
          ? body.messages
              .filter(isChatMessage)
              .slice(-20)
              .map(item => ({
                role: item.role,
                content: item.content.slice(0, 12000)
              }))
          : [];

      const contents: GeminiContent[] =
        history.map(item => ({
          role: item.role,
          parts: [{ text: item.content }]
        }));

      const lastMessage =
        contents[contents.length - 1];

      if (
        !lastMessage ||
        lastMessage.role !== "user" ||
        lastMessage.parts[0].text !== message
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

    const company = body.company;
    const sector = body.sector;
    const problem = body.problem;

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
        "Un des champs dépasse la longueur autorisée.",
        400
      );
    }

    const prompt = `
Réalise un diagnostic professionnel et
approfondi de cette entreprise.

Entreprise : ${company.trim()}
Secteur : ${sector.trim()}
Problème : ${problem.trim()}

Analyse les difficultés, leurs causes possibles,
les solutions adaptées et les priorités.

Prépare également un plan d'action concret
avec plusieurs étapes.

Réponds dans la langue de l'utilisateur.

Retourne uniquement un JSON valide
respectant exactement cette structure :

{
  "company": "Nom de l'entreprise",
  "sector": "Secteur d'activité",
  "diagnosis": [
    "Diagnostic 1",
    "Diagnostic 2"
  ],
  "causes": [
    "Cause 1",
    "Cause 2"
  ],
  "solutions": [
    "Solution 1",
    "Solution 2"
  ],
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
      [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      true
    );

    let result: unknown;

    try {
      result = JSON.parse(generated);
    } catch {
      throw new ApiError(
        "Le diagnostic reçu n'est pas un JSON valide.",
        502
      );
    }

    if (!validDiagnostic(result)) {
      throw new ApiError(
        "Le diagnostic reçu est incomplet ou invalide.",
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
    console.error(
      "BUSINESS DOCTOR AI ERROR:",
      error
    );

    const status =
      error instanceof ApiError
        ? error.status
        : 503;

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
