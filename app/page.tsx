
"use client";

import { useState } from "react";

export default function Home() {
  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("Commerce");
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  function diagnose() {
    if (!company.trim() || !problem.trim()) {
      setResult("Veuillez remplir le nom de votre entreprise et décrire son problème.");
      return;
    }

    setLoading(true);
    setResult("");

    setTimeout(() => {
      setResult(
        "Diagnostic initial : votre entreprise doit analyser ce problème en détail. Identifiez sa cause, évaluez son impact financier et établissez un plan d'action mesurable. Cette analyse est une première orientation, pas un diagnostic professionnel vérifié."
      );
      setLoading(false);
    }, 1200);
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#071426",
      color: "white",
      padding: "28px 18px",
      fontFamily: "Arial, sans-serif"
    }}>
      <header style={{ marginBottom: 35 }}>
        <div style={{ color: "#60A5FA", fontWeight: "bold" }}>
          BUSINESS DOCTOR AI
        </div>
        <h1 style={{ fontSize: 30 }}>
          Votre entreprise, notre priorité.
        </h1>
        <p style={{ color: "#AAB8CC" }}>
          Détectez les problèmes et découvrez des pistes de solutions intelligentes.
        </p>
      </header>

      <section style={{
        background: "#10233D",
        padding: 20,
        borderRadius: 16,
        border: "1px solid #29476B"
      }}>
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
          <option>Services</option>
          <option>Agriculture</option>
          <option>Autre</option>
        </select>

        <label>Décrivez votre problème</label>
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="Quel problème rencontre votre entreprise ?"
          rows={5}
          style={fieldStyle}
        />

        <button
          onClick={diagnose}
          disabled={loading}
          style={{
            width: "100%",
            padding: 16,
            background: "#2563EB",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontSize: 16,
            fontWeight: "bold",
            marginTop: 18
          }}
        >
          {loading ? "Analyse en cours..." : "Analyser mon entreprise"}
        </button>

        {result && (
          <div style={{
            background: "#193653",
            padding: 16,
            borderRadius: 10,
            marginTop: 20,
            lineHeight: 1.7
          }}>
            <h3>Résultat de l'analyse</h3>
            <p>{result}</p>
          </div>
        )}
      </section>

      <footer style={{
        textAlign: "center",
        color: "#8295AD",
        marginTop: 35
      }}>
        BUSINESS DOCTOR AI © 2026
        <p>Intelligence au service des entreprises du monde entier.</p>
      </footer>
    </main>
  );
}

const fieldStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  padding: 13,
  marginTop: 9,
  marginBottom: 20,
  borderRadius: 8,
  border: "1px solid #45617F",
  background: "#071426",
  color: "white",
  fontSize: 16
};
