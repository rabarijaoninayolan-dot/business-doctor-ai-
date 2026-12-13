
import { NextResponse } from "next/server";

type Rule = {
  name: string;
  keywords: string[];
  diagnosis: string;
  causes: string[];
  solutions: string[];
  priority: string;
};

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const rules: Rule[] = [
  {
    name: "Ventes et clients",
    keywords: ["vente", "ventes", "client", "clients", "chiffre", "baisse des ventes"],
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
    keywords: ["argent", "finance", "financier", "budget", "tresorerie", "depenses", "dette", "perte"],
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
    keywords: ["employe", "employes", "personnel", "equipe", "salarie", "recrutement"],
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
    keywords: ["marketing", "publicite", "visibilite", "reseaux sociaux", "communication", "promotion"],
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
    keywords: ["organisation", "retard", "production", "stock", "livraison", "gestion", "processus"],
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
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Format de requête invalide." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { success: false, error: "Données invalides." },
      { status: 400 }
    );
  }

  const data = body as Record<string, unknown>;

  const company =
    typeof data.company === "string" ? data.company.trim() : "";

  const problem =
    typeof data.problem === "string" ? data.problem.trim() : "";

  const sector =
    typeof data.sector === "string" && data.sector.trim()
      ? data.sector.trim()
      : "Non précisé";

  if (!company || !problem) {
    return NextResponse.json(
      {
        success: false,
        error: "Veuillez renseigner le nom de l'entreprise et décrire son problème."
      },
      { status: 400 }
    );
  }

  if (company.length > 120 || problem.length > 5000) {
    return NextResponse.json(
      {
        success: false,
        error: "Le nom de l'entreprise ou la description est trop long."
      },
      { status: 400 }
    );
  }

  try {
    const normalizedProblem = normalize(problem);

    const detected = rules.filter((rule) =>
      rule.keywords.some((keyword) =>
        normalizedProblem.includes(normalize(keyword))
      )
    );

    const problems = detected.length > 0 ? detected : [
      {
        name: "Gestion générale",
        diagnosis: "Problème général de gestion à approfondir",
        causes: [
          "Les informations fournies ne permettent pas encore d'identifier une cause précise",
          "Les processus internes doivent être examinés"
        ],
        solutions: [
          "Décrire les conséquences concrètes du problème",
          "Examiner les données commerciales, financières et opérationnelles",
          "Définir un objectif mesurable"
        ],
        priority: "À évaluer"
      }
    ];

    const causes = Array.from(
      new Set(problems.flatMap((item) => item.causes))
    );

    const solutions = Array.from(
      new Set(problems.flatMap((item) => item.solutions))
    );

    const actionPlan = [
      {
        step: 1,
        task: "Rassembler les informations et confirmer les problèmes.",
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
        company,
        sector,
        diagnosis: problems.map((item) => item.diagnosis),
        causes,
        solutions,
        actionPlan,
        note: "Diagnostic automatisé préliminaire basé sur les informations fournies. Vérifiez les causes avec les données réelles de l'entreprise."
      }
    });

  } catch (error) {
    console.error("Diagnostic error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Une erreur inattendue est survenue pendant le diagnostic."
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Business Doctor AI API fonctionne."
  });
}
