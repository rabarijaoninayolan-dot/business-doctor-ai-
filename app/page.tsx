
"use client";

import { useState, type FormEvent } from "react";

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

export default function Home() {
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("Commerce");
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function diagnose(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!company.trim() || !problem.trim()) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company: company.trim(),
          sector,
          problem: problem.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Erreur pendant le diagnostic.");
      }

      if (!data.result || typeof data.result !== "object") {
        throw new Error("Résultat du diagnostic invalide.");
      }

      setResult(data.result as DiagnosticResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de contacter le serveur."
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldStyle = {
    width: "100%",
    padding: "15px",
    marginTop: "10px",
    marginBottom: "20px",
    background: "#071426",
    color: "white",
    border: "1px solid #405675",
    borderRadius: "12px",
    fontSize: "16px",
    boxSizing: "border-box" as const,
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#071426",
      color: "white",
      padding: "30px 18px",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ maxWidth: "750px", margin: "auto" }}>
        <header style={{ marginBottom: "35px" }}>
          <div style={{
            color: "#60A5FA",
            fontSize: "20px",
            fontWeight: "bold",
          }}>
            BUSINESS DOCTOR AI
          </div>

          <h1 style={{ fontSize: "36px", lineHeight: 1.2 }}>
            Votre entreprise,
            <br />
            notre priorité.
          </h1>

          <p style={{ color: "#AAB8CC", fontSize: "18px", lineHeight: 1.6 }}>
            Détectez les problèmes et découvrez des pistes
            de solutions intelligentes.
          </p>
        </header>

        <section style={{
          background: "#10233D",
          padding: "24px",
          borderRadius: "20px",
          border: "1px solid #29476B",
        }}>
          <h2>Diagnostic d'entreprise</h2>

          <form onSubmit={diagnose}>
            <label htmlFor="company">Nom de votre entreprise</label>
            <input
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Nom de l'entreprise"
              style={fieldStyle}
              required
            />

            <label htmlFor="sector">Secteur d'activité</label>
            <select
              id="sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              style={fieldStyle}
            >
              <option>Commerce</option>
              <option>Technologie</option>
              <option>Finance</option>
              <option>Industrie</option>
              <option>Restauration</option>
              <option>Transport</option>
              <option>Tourisme</option>
              <option>Agriculture</option>
              <option>Services</option>
              <option>Autre</option>
            </select>

            <label htmlFor="problem">Décrivez votre problème</label>
            <textarea
              id="problem"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Quel problème rencontre votre entreprise ?"
              rows={6}
              style={{ ...fieldStyle, resize: "vertical" }}
              required
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "20px",
                background: loading ? "#4569B8" : "#2563EB",
                color: "white",
                border: "none",
                borderRadius: "14px",
                fontSize: "18px",
                fontWeight: "bold",
                cursor: loading ? "wait" : "pointer",
              }}
            >
              {loading ? "Analyse en cours..." : "Analyser mon entreprise"}
            </button>
          </form>

          {error && (
            <p style={{ color: "#FCA5A5", marginTop: "20px" }}>
              {error}
            </p>
          )}

          {result && (
            <div style={{
              marginTop: "25px",
              padding: "20px",
              background: "#071426",
              border: "1px solid #405675",
              borderRadius: "12px",
              lineHeight: 1.8,
            }}>
              <h2 style={{ color: "#60A5FA" }}>
                Résultat du diagnostic
              </h2>

              <p><strong>Entreprise :</strong> {result.company}</p>
              <p><strong>Secteur :</strong> {result.sector}</p>

              <h3>Diagnostic</h3>
              {result.diagnosis?.map((item, index) => (
                <p key={index}>{item}</p>
              ))}

              <h3>Causes identifiées</h3>
              <ul>
                {result.causes?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>

              <h3>Solutions proposées</h3>
              <ul>
                {result.solutions?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>

              <h3>Plan d'action</h3>
              {result.actionPlan?.map((item) => (
                <p key={item.step}>
                  <strong>Étape {item.step} — {item.period} :</strong>
                  {" "}{item.task}
                </p>
              ))}

              <p style={{ color: "#AAB8CC", marginTop: "20px" }}>
                {result.note}
              </p>
            </div>
          )}
        </section>

        <footer style={{
          textAlign: "center",
          color: "#8799B1",
          marginTop: "55px",
          lineHeight: 1.8,
        }}>
          BUSINESS DOCTOR AI © 2026
          <br />
          Intelligence au service des entreprises du monde entier.
        </footer>
      </div>
    </main>
  );
}
