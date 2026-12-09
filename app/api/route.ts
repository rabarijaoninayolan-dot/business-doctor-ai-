
import { NextResponse } from "next/server";

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const rules = [
  {
    name: "Ventes et clients",
    keywords: [
      "vente", "ventes", "client", "clients",
      "chiffre", "baisse des ventes", "manque de clients"
    ],
    diagnosis: "Difficultés commerciales",
    causes: [
      "Stratégie commerciale insuffisante",
      "Manque de fidélisation des clients",
      "Offre commerciale à améliorer"
    ],
    solutions: [
      "Étudier les besoins des clients",
      "Améliorer la qualité des produits et services",
      "Mettre en place une stratégie de fidélisation"
    ],
    priority: "Haute"
  },
  {
    name: "Finances",
    keywords: [
      "argent", "finance", "financier", "budget",
      "tresorerie", "depenses", "dette", "perte"
    ],
    diagnosis: "Difficultés financières",
    causes: [
      "Mauvaise maîtrise des dépenses",
      "Revenus insuffisants",
      "Manque de suivi financier"
    ],
    solutions: [
      "Analyser les dépenses",
      "Préparer un budget prévisionnel",
      "Suivre les entrées et sorties d'argent"
    ],
    priority: "Très haute"
  },
  {
    name: "Personnel",
    keywords: [
      "employe", "employes", "personnel",
      "equipe", "salarie", "recrutement"
    ],
    diagnosis: "Problème de gestion du personnel",
    causes: [
      "Communication interne insuffisante",
      "Mauvaise répartition des responsabilités",
      "Manque de formation"
    ],
    solutions: [
      "Clarifier les responsabilités",
      "Améliorer la communication interne",
      "Développer les compétences de l'équipe"
    ],
    priority: "Haute"
  },
  {
    name: "Marketing",
    keywords: [
      "marketing", "publicite", "visibilite",
      "reseaux sociaux", "communication", "promotion"
    ],
    diagnosis: "Faiblesse de la stratégie marketing",
    causes: [
      "Visibilité insuffisante",
      "Communication commerciale peu efficace",
      "Ciblage des clients à améliorer"
    ],
    solutions: [
      "Définir les clients cibles",
      "Améliorer la communication",
      "Créer un calendrier marketing"
    ],
    priority: "Haute"
  },
  {
    name: "Organisation",
    keywords: [
      "organisation", "retard", "production",
      "stock", "livraison", "gestion", "processus"
    ],
    diagnosis: "Problème d'organisation interne",
    causes: [
      "Processus de travail inefficaces",
      "Manque de planification",
      "Suivi opérationnel insuffisant"
    ],
    solutions: [
      "Organiser les tâches",
      "Améliorer les procédures internes",
      "Suivre les résultats régulièrement"
    ],
    priority: "Moyenne"
  }
];

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const company = body.company;
    const sector = body.sector;
    const problem = body.problem;

    if (
      typeof company !== "string" ||
      typeof problem !== "string" ||
      !company.trim() ||
      !problem.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Veuillez renseigner le nom de l'entreprise et son problème."
        },
        { status: 400 }
      );
    }

    const text = normalize(problem);

    const detected = rules.filter(rule =>
      rule.keywords.some(keyword =>
        text.includes(normalize(keyword))
      )
    );

    const problems = detected.length > 0
      ? detected
      : [{
          name: "Gestion générale",
          diagnosis: "Problème général de gestion",
          causes: [
            "Organisation et processus internes à examiner",
            "Informations supplémentaires nécessaires"
          ],
          solutions: [
            "Analyser la situation de l'entreprise",
            "Identifier les causes principales",
            "Établir un plan d'action mesurable"
          ],
          priority: "À évaluer"
        }];

    const causes = Array.from(
      new Set(problems.flatMap(item => item.causes))
    );

    const solutions = Array.from(
      new Set(problems.flatMap(item => item.solutions))
    );

    const actionPlan = [
      {
        step: 1,
        task: "Identifier et confirmer les problèmes.",
        period: "Semaine 1"
      },
      {
        step: 2,
        task: "Mettre en œuvre les solutions prioritaires.",
        period: "Semaines 2 à 3"
      },
      {
        step: 3,
        task: "Mesurer les résultats et ajuster les actions.",
        period: "Semaine 4"
      }
    ];

    return NextResponse.json({
      success: true,
      result: {
        company: company.trim(),
        sector: typeof sector === "string"
          ? sector
          : "Non précisé",
        diagnosis: problems.map(item => item.diagnosis),
        problems,
        causes,
        solutions,
        actionPlan,
        note: "Diagnostic automatisé préliminaire. Les causes et les impacts financiers doivent être vérifiés avec les données réelles de l'entreprise."
      }
    });

  } catch (error) {
    console.error("Diagnostic error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Erreur du serveur. Veuillez réessayer."
      },
      { status: 500 }
    );
  }
}
