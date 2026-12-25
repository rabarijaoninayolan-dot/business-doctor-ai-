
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

type ChatMessage = {
  role: "user" | "model";
  content: string;
};

export default function Home() {
  const [mode, setMode] = useState<"assistant" | "diagnostic">("assistant");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatError, setChatError] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const [company, setCompany] = useState("");
  const [sector, setSector] = useState("Commerce");
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [diagnosticError, setDiagnosticError] = useState("");
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);

  const fieldStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    marginBottom: "18px",
    background: "#071426",
    color: "white",
    border: "1px solid #405675",
    borderRadius: "12px",
    fontSize: "16px",
    boxSizing: "border-box" as const,
  };

  const buttonStyle = {
    width: "100%",
    padding: "15px",
    background: "#2563EB",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "bold" as const,
  };

  async function sendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const message = chatInput.trim();
    if (!message || chatLoading) return;

    const history = messages;
    const updated = [...history, { role: "user" as const, content: message }];

    setMessages(updated);
    setChatInput("");
    setChatError("");
    setChatLoading(true);

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          messages: history,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error(data.error || "Erreur de communication avec l'assistant.");
      }

      if (typeof data.answer !== "string" || !data.answer.trim()) {
        throw new Error("Réponse invalide du serveur.");
      }

      setMessages([
        ...updated,
        { role: "model", content: data.answer },
      ]);
    } catch (error) {
      setChatError(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur."
      );
    } finally {
      setChatLoading(false);
    }
  }

  async function diagnose(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setDiagnosticError("");
    setResult(null);

    if (!company.trim() || !problem.trim()) {
      setDiagnosticError("Veuillez remplir tous les champs.");
      return;
    }

    setDiagnosticLoading(true);

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: company.trim(),
          sector,
          problem: problem.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error(data.error || "Erreur pendant le diagnostic.");
      }

      if (!data.result || typeof data.result !== "object") {
        throw new Error("Résultat du diagnostic invalide.");
      }

      setResult(data.result as DiagnosticResult);
    } catch (error) {
      setDiagnosticError(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur."
      );
    } finally {
      setDiagnosticLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#071426",
      color: "white",
      padding: "28px 16px",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ maxWidth: "780px", margin: "auto" }}>

        <header style={{ marginBottom: "28px" }}>
          <div style={{
            color: "#60A5FA",
            fontSize: "20px",
            fontWeight: "bold",
          }}>
            BUSINESS DOCTOR AI
          </div>

          <h1 style={{ fontSize: "36px" }}>
            Votre assistant intelligent
          </h1>

          <p style={{ color: "#AAB8CC", lineHeight: 1.6 }}>
            Votre partenaire pour réfléchir, apprendre,
            résoudre des problèmes et développer votre entreprise.
          </p>
        </header>

        <nav style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}>
          <button
            type="button"
            onClick={() => setMode("assistant")}
            style={{
              ...buttonStyle,
              flex: "1 1 180px",
              background: mode === "assistant" ? "#2563EB" : "#17304F",
            }}
          >
            Assistant général
          </button>

          <button
            type="button"
            onClick={() => setMode("diagnostic")}
            style={{
              ...buttonStyle,
              flex: "1 1 180px",
              background: mode === "diagnostic" ? "#2563EB" : "#17304F",
            }}
          >
            Diagnostic d'entreprise
          </button>
        </nav>

        {mode === "assistant" && (
          <section style={{
            background: "#10233D",
            padding: "20px",
            borderRadius: "18px",
            border: "1px solid #29476B",
          }}>
            <h2>Assistant général</h2>

            <p style={{ color: "#AAB8CC", lineHeight: 1.6 }}>
              Posez librement vos questions.
              BUSINESS DOCTOR AI vous accompagne dans vos recherches,
              vos projets et vos décisions.
            </p>

            <div
              aria-live="polite"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                minHeight: "120px",
                maxHeight: "450px",
                overflowY: "auto",
                padding: "10px 0",
              }}
            >
              {messages.length === 0 && (
                <p style={{
                  background: "#071426",
                  padding: "15px",
                  borderRadius: "12px",
                  color: "#AAB8CC",
                }}>
                  Bonjour ! Comment puis-je vous aider aujourd'hui ?
                </p>
              )}

              {messages.map((item, index) => (
                <div
                  key={index}
                  style={{
                    alignSelf: item.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "92%",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    background: item.role === "user" ? "#1D4ED8" : "#071426",
                    padding: "13px",
                    borderRadius: "13px",
                    lineHeight: 1.6,
                  }}
                >
                  <strong>
                    {item.role === "user" ? "Vous" : "BUSINESS DOCTOR AI"}
                  </strong>
                  <p>{item.content}</p>
                </div>
              ))}

              {chatLoading && (
                <p style={{ color: "#AAB8CC" }}>
                  Analyse en cours...
                </p>
              )}
            </div>

            {chatError && (
              <p role="alert" style={{ color: "#FCA5A5" }}>
                {chatError}
              </p>
            )}

            <form onSubmit={sendMessage}>
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Écrivez votre question ici..."
                rows={4}
                maxLength={12000}
                disabled={chatLoading}
                style={{ ...fieldStyle, resize: "vertical" }}
              />

              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                style={{
                  ...buttonStyle,
                  opacity: chatLoading || !chatInput.trim() ? 0.6 : 1,
                }}
              >
                {chatLoading ? "Envoi en cours..." : "Envoyer"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setChatError("");
              }}
              style={{
                ...buttonStyle,
                marginTop: "12px",
                background: "#17304F",
              }}
            >
              Nouvelle conversation
            </button>
          </section>
        )}

        {mode === "diagnostic" && (
          <section style={{
            background: "#10233D",
            padding: "22px",
            borderRadius: "18px",
            border: "1px solid #29476B",
          }}>
            <h2>Diagnostic d'entreprise</h2>

            <form onSubmit={diagnose}>
              <label htmlFor="company">
                Nom de votre entreprise
              </label>

              <input
                id="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Nom de l'entreprise"
                maxLength={200}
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
                maxLength={12000}
                style={{ ...fieldStyle, resize: "vertical" }}
                required
              />

              <button
                type="submit"
                disabled={diagnosticLoading}
                style={{
                  ...buttonStyle,
                  opacity: diagnosticLoading ? 0.6 : 1,
                }}
              >
                {diagnosticLoading
                  ? "Analyse en cours..."
                  : "Analyser mon entreprise"}
              </button>
            </form>

            {diagnosticError && (
              <p role="alert" style={{ color: "#FCA5A5" }}>
                {diagnosticError}
              </p>
            )}

            {result && (
              <div style={{
                marginTop: "25px",
                padding: "18px",
                background: "#071426",
                border: "1px solid #405675",
                borderRadius: "12px",
                lineHeight: 1.8,
                overflowWrap: "anywhere",
              }}>
                <h2 style={{ color: "#60A5FA" }}>
                  Résultat du diagnostic
                </h2>

                <p><strong>Entreprise :</strong> {result.company}</p>
                <p><strong>Secteur :</strong> {result.sector}</p>

                <h3>Diagnostic</h3>
                <ul>
                  {result.diagnosis?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>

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
                    <strong>
                      Étape {item.step} — {item.period} :
                    </strong>{" "}
                    {item.task}
                  </p>
                ))}

                <p style={{ color: "#AAB8CC" }}>
                  {result.note}
                </p>
              </div>
            )}
          </section>
        )}

        <footer style={{
          textAlign: "center",
          color: "#8799B1",
          marginTop: "45px",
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
