
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

type Role = "user" | "model";

type Message = {
  role: Role;
  content: string;
};

type GeminiContent = {
  role: Role;
  parts: { text: string }[];
};

type ActionStep = {
  step: number;
  task: string;
  period: string;
};

type Diagnostic = {
  company: string;
  sector: string;
  diagnosis: string[];
  causes: string[];
  solutions: string[];
  actionPlan: ActionStep[];
  note: string;
};

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMessage(value: unknown): value is Message {
  return (
    isRecord(value) &&
    (value.role === "user" || value.role === "model") &&
    typeof value.content === "string"
  );
}

function isDiagnostic(value: unknown): value is Diagnostic {
  if (!isRecord(value)) return false;

  const stringArray = (v: unknown) =>
    Array.isArray(v) && v.every(x => typeof x === "string");

  const steps =
    Array.isArray(value.actionPlan) &&
    value.actionPlan.length > 0 &&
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
    stringArray(value.diagnosis) &&
    stringArray(value.causes) &&
    stringArray(value.solutions) &&
    steps &&
    typeof value.note === "string"
  );
}

const SYSTEM_PROMPT = `
Tu es BUSINESS DOCTOR AI, un assistant intelligent,
polyvalent, professionnel et fiable.

TES DOMAINES :
- Entrepreneuriat et développement des entreprises.
- Gestion, commerce et marketing.
- Finance générale et organisation.
- Technologie et informatique.
- Éducation et apprentissage.
- Sciences et culture générale.
- Rédaction et communication.
- Traduction et langues.
- Analyse et résolution de problèmes.
- Créativité et développement de projets.

TA SPÉCIALITÉ PRINCIPALE :
Le diagnostic, la stratégie et le développement
des entreprises.

RÈGLES :
1. Réponds dans la langue de l'utilisateur.
2. Comprends la demande avant de répondre.
3. Donne des réponses claires et structurées.
4. Explique les sujets complexes simplement.
5. Propose des solutions concrètes et réalistes.
6. Distingue les faits des hypothèses.
7. Ne fabrique jamais de chiffres ou de sources.
8. Signale les informations manquantes.
9. Respecte la sécurité et la confidentialité.
10. Reconnais tes limites et tes incertitudes.
11. Ne prétends pas avoir effectué une action
    que tu n'as pas réellement effectuée.

Tu es un assistant généraliste avec une expertise
particulière dans l'accompagnement des entreprises.
`;

function normalizeHistory(
  input: unknown,
  currentMessage: string
): GeminiContent[] {
  const messages: Message[] = Array.isArray(input)
    ? input.filter(isMessage).slice(-20).map(item => ({
        role: item.role,
        content: item.content.slice(0, 8000)
      }))
    : [];

  while (messages.length && messages[0].role !== "user") {
    messages.shift();
  }

  const last = messages[messages.length - 1];

  if (
    !last ||
    last.role !== "user" ||
    last.content !== currentMessage
  ) {
    messages.push({
      role: "user",
      content: currentMessage
    });
  }

  const normalized: GeminiContent[] = [];

  for (const message of messages) {
    const previous = normalized[normalized.length - 1];

    if (previous && previous.role === message.role) {
      previous.parts[0].text += "\n" + message.content;
    } else {
      normalized.push({
        role: message.role,
        parts: [{ text: message.content }]
      });
    }
  }

  return normalized;
}

async function callGemini(
  contents: GeminiContent[],
  jsonMode = false
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new ApiError(
      "La clé GEMINI_API_KEY est absente des variables Vercel.",
      500
    );
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    let response: Response;

    try {
      response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents,
          generationConfig: {
            temperature: jsonMode ? 0.2 : 0.7,
            maxOutputTokens: 4096,
            ...(jsonMode
              ? { responseMimeType: "application/json" }
              : {})
          }
        })
      });
    } catch (error) {
      console.error(
        "Gemini network error:",
        error instanceof Error ? error.message : "Network error"
      );

      if (attempt === 3) {
        throw new ApiError(
          "Impossible de contacter Gemini après plusieurs tentatives.",
          503
        );
      }

      await new Promise(resolve =>
        setTimeout(resolve, 700 * attempt)
      );

      continue;
    }

    if (!response.ok) {
      const data: unknown = await response.json().catch(() => null);

      const message =
        isRecord(data) &&
        isRecord(data.error) &&
        typeof data.error.message === "string"
          ? data.error.message
          : `Erreur Gemini HTTP ${response.status}`;

      console.error("Gemini API error:", {
        status: response.status,
        message
      });

      const retryable =
        [408, 429, 500, 502, 503, 504].includes(response.status);

      if (retryable && attempt < 3) {
        await new Promise(resolve =>
          setTimeout(resolve, 700 * attempt)
        );
        continue;
      }

      if (response.status === 429) {
        throw new ApiError(
          "Limite temporaire Gemini atteinte. Réessayez plus tard.",
          503
        );
      }

      if ([401, 403].includes(response.status)) {
        throw new ApiError(
          "Clé API Gemini refusée ou accès non autorisé.",
          502
        );
      }

      if ([500, 502, 503, 504].includes(response.status)) {
        throw new ApiError(
          "Le service Gemini est momentanément indisponible.",
          503
        );
      }

      throw new ApiError(message, 502);
    }

    const data: unknown = await response.json().catch(() => null);

    if (isRecord(data) && Array.isArray(data.candidates)) {
      const candidate = data.candidates[0];

      if (isRecord(candidate) && isRecord(candidate.content)) {
        const parts = candidate.content.parts;

        if (Array.isArray(parts)) {
          const answer = parts
            .map((part: unknown) =>
              isRecord(part) && typeof part.text === "string"
                ? part.text
                : ""
            )
            .join("")
            .trim();

          if (answer) return answer;
        }
      }
    }

    throw new ApiError(
      "Gemini n'a retourné aucune réponse exploitable.",
      502
    );
  }

  throw new ApiError("Service Gemini indisponible.", 503);
}

function parseJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(cleaned);
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);

    if (!isRecord(body)) {
      throw new ApiError("Demande JSON invalide.", 400);
    }

    // MODE ASSISTANT GÉNÉRAL

    if (typeof body.message === "string" && body.message.trim()) {
      const message = body.message.trim();

      if (message.length > 12000) {
        throw new ApiError("Message trop long.", 400);
      }

      const contents = normalizeHistory(body.messages, message);
      const answer = await callGemini(contents);

      return NextResponse.json({
        success: true,
        answer
      });
    }

    // MODE DIAGNOSTIC D'ENTREPRISE

    const company =
      typeof body.company === "string" ? body.company.trim() : "";

    const sector =
      typeof body.sector === "string" ? body.sector.trim() : "";

    const problem =
      typeof body.problem === "string" ? body.problem.trim() : "";

    if (!company || !sector || !problem) {
      throw new ApiError(
        "Veuillez remplir tous les champs obligatoires.",
        400
      );
    }

    if (
      company.length > 200 ||
      sector.length > 120 ||
      problem.length > 12000
    ) {
      throw new ApiError("Un champ dépasse la longueur autorisée.", 400);
    }

    const prompt = `
Réalise un diagnostic professionnel et approfondi.

ENTREPRISE : ${company}
SECTEUR : ${sector}
PROBLÈME : ${problem}

Analyse :
1. Les problèmes principaux.
2. Les causes possibles.
3. Les conséquences pour l'entreprise.
4. Les solutions concrètes et adaptées.
5. Un plan d'action priorisé avec des délais.
6. Les informations manquantes pour confirmer l'analyse.

Ne présente pas les hypothèses comme des faits.
N'invente aucun chiffre ni aucune information.
Réponds dans la langue de l'utilisateur.

Retourne uniquement un JSON valide avec cette structure :

{
  "company": "Nom de l'entreprise",
  "sector": "Secteur d'activité",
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
  "note": "Conseil final et limites de l'analyse"
}
`;

    const generated = await callGemini(
      [{ role: "user", parts: [{ text: prompt }] }],
      true
    );

    let result: unknown;

    try {
      result = parseJson(generated);
    } catch {
      throw new ApiError(
        "Le diagnostic généré n'est pas un JSON valide.",
        502
      );
    }

    if (!isDiagnostic(result)) {
      throw new ApiError(
        "Le diagnostic reçu est incomplet ou invalide.",
        502
      );
    }

    return NextResponse.json({
      success: true,
      result: {
        ...result,
        company,
        sector
      }
    });

  } catch (error) {
    console.error("BUSINESS DOCTOR AI ERROR:", error);

    const status =
      error instanceof ApiError ? error.status : 500;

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
