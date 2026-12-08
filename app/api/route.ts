
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { company, sector, problem } =
      await request.json();

    if (!company || !problem) {
      return NextResponse.json(
        { error: "Veuillez remplir les informations." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Configuration IA manquante." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          messages: [
            {
              role: "system",
              content:
                "Tu es BUSINESS DOCTOR AI, un assistant spécialisé dans le diagnostic et l'amélioration des entreprises. Analyse les problèmes, identifie les causes possibles et propose des solutions concrètes, des priorités et des indicateurs de suivi. Ne présente pas tes hypothèses comme des faits."
            },
            {
              role: "user",
              content: `Entreprise : ${company}
Secteur : ${sector}
Problème : ${problem}`
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "Erreur pendant le diagnostic IA." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      result:
        data.choices?.[0]?.message?.content ||
        "Aucun diagnostic disponible."
    });

  } catch {
    return NextResponse.json(
      { error: "Erreur du serveur." },
      { status: 500 }
    );
  }
}
