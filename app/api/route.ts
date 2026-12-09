
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { company, sector, problem } = await request.json();

    if (!company || !problem) {
      return NextResponse.json(
        { error: "Veuillez remplir les informations." },
        { status: 400 }
      );
    }

    const text = String(problem).toLowerCase();

    let diagnosis = "Problème général de gestion";
    let causes = "Organisation et processus internes à examiner.";
    let solutions = [
      "Analyser la situation de l'entreprise.",
      "Identifier les causes principales.",
      "Établir un plan d'action.",
    ];

    if (
      text.includes("vente") ||
      text.includes("client") ||
      text.includes("chiffre")
    ) {
      diagnosis = "Baisse des ventes";
      causes = "Stratégie commerciale ou acquisition de clients insuffisante.";
      solutions = [
        "Analyser les besoins des clients.",
        "Améliorer la stratégie marketing.",
        "Développer la fidélisation des clients.",
      ];
    } else if (
      text.includes("argent") ||
      text.includes("finance") ||
      text.includes("budget") ||
      text.includes("trésorerie")
    ) {
      diagnosis = "Difficulté financière";
      causes = "Gestion des dépenses ou des flux de trésorerie à améliorer.";
      solutions = [
        "Analyser les dépenses.",
        "Préparer un budget prévisionnel.",
        "Suivre les entrées et sorties d'argent.",
      ];
    } else if (
      text.includes("employé") ||
      text.includes("personnel") ||
      text.includes("équipe")
    ) {
      diagnosis = "Problème de gestion du personnel";
      causes = "Communication ou organisation de l'équipe à améliorer.";
      solutions = [
        "Clarifier les responsabilités.",
        "Améliorer la communication interne.",
        "Mettre en place des objectifs mesurables.",
      ];
    }

    return NextResponse.json({
      success: true,
      result: {
        company,
        sector: sector || "Non précisé",
        diagnosis,
        causes,
        solutions,
        note: "Diagnostic préliminaire automatisé. Les résultats doivent être vérifiés."
      }
    });

  } catch {
    return NextResponse.json(
      { error: "Erreur du serveur." },
      { status: 500 }
    );
  }
}
