
"use client";

import { useState } from "react";

export default function Home() {
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("Commerce");
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function diagnose() {
    if (!company.trim() || !problem.trim()) {
      setResult(
        "Veuillez remplir le nom de votre entreprise et décrire son problème."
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
          company,
          sector,
          problem,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Une erreur est survenue."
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
            data.causes,
            "",
            "SOLUTIONS :",
            data.solutions,
            "",
            data.note || "",
          ]
            .filter(Boolean)
            .join("\n")
        );
      } else {
        setResult(
          "Analyse reçue, mais le résultat est incomplet."
        );
      }
    } catch (error) {
      setResult(
        error instanceof Error
          ? error.message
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

          <h1 style={{ fontSize: "36px", lineHeight: 1.2 }}>
            Votre entreprise, notre priorité.
          </h1>

          <p
            style={{
              color: "#AAB8CC",
              fontSize: "18px",
              lineHeight: 1.6,
            }}
          >
            Détectez les problèmes et découvrez des
            pistes de solutions intelligentes.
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

          <label>Nom de votre entreprise</label>

          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Nom de l'entreprise"
            style={fieldStyle}
          />

          <label>Secteur d'activité</label>

          <select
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

          <label>Décrivez votre problème</label>

          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="Quel problème rencontre votre entreprise ?"
            rows={6}
            style={{
              ...fieldStyle,
              resize: "vertical",
            }}
          />

          <button
            onClick={diagnose}
            disabled={loading}
            style={{
              width: "100%",
              padding: "19px",
              background: loading ? "#526987" : "#2563EB",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "18px",
              fontWeight: "bold",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading
              ? "Analyse en cours..."
              : "Analyser mon entreprise"}
          </button>

          {result && (
            <div
              style={{
                marginTop: "25px",
                padding: "22px",
                background: "#193955",
                borderRadius: "14px",
                lineHeight: 1.8,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
              }}
            >
              <h3>Résultat de l'analyse</h3>
              {result}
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
