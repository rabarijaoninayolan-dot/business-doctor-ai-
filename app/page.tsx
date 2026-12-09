
"use client";

import { useState } from "react";

export default function Home() {
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("Commerce");
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function diagnose(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!company.trim() || !problem.trim()) {
      setResult(
        "Veuillez remplir le nom de votre entreprise et décrire votre problème."
      );
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const response = await fetch("/api/route", {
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

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || "Une erreur est survenue pendant l'analyse."
        );
      }

      if (typeof data.result === "string") {
        setResult(data.result);
      } else if (data.diagnosis) {
        setResult(
          [
            "DIAGNOSTIC :",
            data.diagnosis,
            "",
            "CAUSES :",
            data.causes || "Non précisées.",
            "",
            "SOLUTIONS :",
            data.solutions || "Non précisées.",
            "",
            data.note || "",
          ].filter(Boolean).join("\n")
        );
      } else {
        throw new Error("Le serveur a retourné un résultat incomplet.");
      }
    } catch (error) {
      setResult(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur. Vérifiez votre connexion."
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldStyle = {
    width: "100%",
    padding: "16px",
    marginTop: "10px",
    marginBottom: "22px",
    background: "#071426",
    color: "white",
    border: "1px solid #405675",
    borderRadius: "12px",
    fontSize: "16px",
    boxSizing: "border-box" as const,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#071426",
        color: "white",
        padding: "30px 18px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "750px", margin: "auto" }}>

        <header style={{ marginBottom: "35px" }}>
          <div
            style={{
              color: "#60A5FA",
              fontSize: "20px",
              fontWeight: "bold",
            }}
          >
            BUSINESS DOCTOR AI
          </div>

          <h1
            style={{
              fontSize: "36px",
              lineHeight: 1.2,
            }}
          >
            Votre entreprise,
            <br />
            notre priorité.
          </h1>

          <p
            style={{
              color: "#AAB8CC",
              fontSize: "18px",
              lineHeight: 1.6,
            }}
          >
            Détectez les problèmes et découvrez des pistes
            de solutions intelligentes.
          </p>
        </header>

        <section
          style={{
            background: "#10233D",
            padding: "24px",
            borderRadius: "20px",
            border: "1px solid #29476B",
          }}
        >
          <h2>Diagnostic d'entreprise</h2>

          <form onSubmit={diagnose}>
            <label htmlFor="company">
              Nom de votre entreprise
            </label>

            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Nom de l'entreprise"
              style={fieldStyle}
              required
            />

            <label htmlFor="sector">
              Secteur d'activité
            </label>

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

            <label htmlFor="problem">
              Décrivez votre problème
            </label>

            <textarea
              id="problem"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Quel problème rencontre votre entreprise ?"
              rows={6}
              style={{
                ...fieldStyle,
                resize: "vertical",
              }}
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
              {loading
                ? "Analyse en cours..."
                : "Analyser mon entreprise"}
            </button>
          </form>

          {result && (
            <div
              aria-live="polite"
              style={{
                marginTop: "25px",
                padding: "20px",
                background: "#071426",
                border: "1px solid #405675",
                borderRadius: "12px",
              }}
            >
              <h2 style={{ color: "#60A5FA" }}>
                Résultat du diagnostic
              </h2>

              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  fontFamily: "Arial, sans-serif",
                  lineHeight: 1.8,
                  color: "#E2E8F0",
                }}
              >
                {result}
              </pre>
            </div>
          )}
        </section>

        <footer
          style={{
            textAlign: "center",
            color: "#8799B1",
            marginTop: "55px",
            lineHeight: 1.8,
          }}
        >
          BUSINESS DOCTOR AI © 2026
          <br />
          Intelligence au service des entreprises
          du monde entier.
        </footer>

      </div>
    </main>
  );
}
