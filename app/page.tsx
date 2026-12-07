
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
        "Diagnostic initial : votre problème nécessite une analyse approfondie. Commencez par identifier les causes principales, examiner vos indicateurs de performance et établir un plan d'action mesurable. Cette démonstration ne constitue pas encore une analyse par IA."
      );
      setLoading(false);
    }, 1000);
  }

  return (
    <main>
      <div className="layout">
        <aside className="sidebar">
          <div className="logo">
            <span className="logoIcon">✦</span>
            <span>BUSINESS<br />DOCTOR <b>AI</b></span>
          </div>

          <p className="menuTitle">MENU PRINCIPAL</p>
          <div className="menu active">▦ &nbsp; Dashboard</div>
          <div className="menu">⌕ &nbsp; Diagnostic IA</div>
          <div className="menu">◈ &nbsp; Solutions</div>
          <div className="menu">▤ &nbsp; Rapports</div>
          <div className="menu">◷ &nbsp; Historique</div>

          <div className="sidebarBottom">
            <div className="menu">⚙ &nbsp; Paramètres</div>
            <div className="profile">
              <div className="avatar">BD</div>
              <div>
                <b>Business Admin</b>
                <small>Compte entreprise</small>
              </div>
            </div>
          </div>
        </aside>

        <section className="main">
          <header>
            <div>
              <span className="welcome">ESPACE ENTREPRISE</span>
              <h1>Dashboard</h1>
              <p>Bienvenue dans votre centre d'intelligence business.</p>
            </div>
            <div className="status">● Système opérationnel</div>
          </header>

          <div className="hero">
            <div>
              <span className="tag">✦ BUSINESS INTELLIGENCE</span>
              <h2>Votre entreprise.<br />Notre intelligence.</h2>
              <p>
                Détectez les problèmes, identifiez les opportunités
                et développez votre entreprise avec l'intelligence artificielle.
              </p>
              <a href="#diagnostic">Commencer un diagnostic →</a>
            </div>
            <div className="heroIcon">✦</div>
          </div>

          <h3>Vue générale</h3>

          <div className="stats">
            <div className="stat">
              <span>Diagnostics réalisés</span>
              <strong>00</strong>
              <small>Analyses enregistrées</small>
            </div>
            <div className="stat">
              <span>Problèmes identifiés</span>
              <strong>00</strong>
              <small>À analyser</small>
            </div>
            <div className="stat">
              <span>Solutions proposées</span>
              <strong>00</strong>
              <small>Recommandations</small>
            </div>
            <div className="stat">
              <span>État du système</span>
              <strong className="green">Prêt</strong>
              <small>Interface de démonstration</small>
            </div>
          </div>

          <div id="diagnostic" className="diagnostic">
            <div className="sectionHeader">
              <div>
                <span className="tag">INTELLIGENCE ARTIFICIELLE</span>
                <h3>Diagnostic de votre entreprise</h3>
                <p>Décrivez votre situation pour commencer une analyse.</p>
              </div>
              <div className="brain">✧</div>
            </div>

            <label>Nom de votre entreprise</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Ex : Mon entreprise"
            />

            <label>Secteur d'activité</label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
            >
              <option>Commerce</option>
              <option>Technologie</option>
              <option>Finance</option>
              <option>Agriculture</option>
              <option>Industrie</option>
              <option>Services</option>
              <option>Éducation</option>
              <option>Santé</option>
              <option>Autre</option>
            </select>

            <label>Quel est le problème de votre entreprise ?</label>
            <textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Décrivez votre problème : ventes faibles, dépenses élevées, manque de clients, gestion difficile..."
              rows={5}
            />

            <button onClick={diagnose} disabled={loading}>
              {loading ? "Analyse en cours..." : "✦ Lancer le diagnostic"}
            </button>

            {result && (
              <div className="result">
                <h3>Résultat du diagnostic</h3>
                <p><b>Entreprise :</b> {company}</p>
                <p><b>Secteur :</b> {sector}</p>
                <p>{result}</p>
              </div>
            )}
          </div>

          <div className="bottomGrid">
            <div className="panel">
              <h3>Solutions intelligentes</h3>
              <p>Des recommandations adaptées aux défis de votre entreprise.</p>
              <div className="feature">✦ Analyse des performances</div>
              <div className="feature">✦ Identification des risques</div>
              <div className="feature">✦ Optimisation de la gestion</div>
              <div className="feature">✦ Opportunités de croissance</div>
            </div>

            <div className="panel">
              <h3>Votre espace de travail</h3>
              <p>Centralisez vos futures analyses et rapports.</p>
              <div className="empty">
                <span>▤</span>
                <p>Aucun rapport disponible pour le moment.</p>
              </div>
            </div>
          </div>

          <footer>
            BUSINESS DOCTOR AI © 2026 · YOUR BUSINESS. OUR INTELLIGENCE.
          </footer>
        </section>
      </div>

      <style jsx>{`
        * { box-sizing: border-box; }
        .layout {
          min-height: 100vh;
          background: #080f20;
          color: #f4f7ff;
          font-family: Arial, sans-serif;
          display: flex;
        }
        .sidebar {
          width: 245px;
          flex-shrink: 0;
          background: #0c1529;
          border-right: 1px solid #202d45;
          padding: 30px 18px;
          display: flex;
          flex-direction: column;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 17px;
          font-weight: bold;
          line-height: 1.35;
          margin-bottom: 55px;
        }
        .logo b { color: #60a5fa; }
        .logoIcon {
          background: #2563eb;
          padding: 12px;
          border-radius: 12px;
          font-size: 24px;
        }
        .menuTitle {
          color: #74839d;
          font-size: 11px;
          letter-spacing: 2px;
          margin-bottom: 15px;
        }
        .menu {
          padding: 14px;
          color: #aab6ca;
          border-radius: 9px;
          margin-bottom: 7px;
          font-size: 14px;
        }
        .active { background: #1b3155; color: #70b4ff; }
        .sidebarBottom { margin-top: auto; }
        .profile {
          display: flex;
          gap: 10px;
          align-items: center;
          border-top: 1px solid #26334b;
          padding-top: 20px;
          margin-top: 20px;
          font-size: 12px;
        }
        .profile small { display: block; color: #8190a9; margin-top: 5px; }
        .avatar {
          background: #2563eb;
          padding: 12px;
          border-radius: 50%;
        }
        .main { flex: 1; min-width: 0; padding: 35px; }
        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 28px;
        }
        .welcome, .tag {
          color: #60a5fa;
          font-size: 11px;
          letter-spacing: 2px;
          font-weight: bold;
        }
        h1 { font-size: 29px; margin: 9px 0; }
        header p, .sectionHeader p, .panel p {
          color: #91a0b8;
          font-size: 13px;
          line-height: 1.7;
        }
        .status {
          background: #102b2a;
          color: #4ade80;
          border: 1px solid #20534a;
          padding: 10px 14px;
          border-radius: 20px;
          font-size: 11px;
        }
        .hero {
          background: linear-gradient(120deg, #173e79, #102342 70%, #142c50);
          border: 1px solid #315c91;
          border-radius: 18px;
          padding: 35px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 35px;
        }
        .hero h2 { font-size: 31px; line-height: 1.3; margin: 15px 0; }
        .hero p { color: #c3d4ed; font-size: 14px; line-height: 1.8; max-width: 520px; }
        .hero a {
          display: inline-block;
          background: #60a5fa;
          color: #071426;
          padding: 13px 18px;
          text-decoration: none;
          border-radius: 8px;
          font-weight: bold;
          font-size: 13px;
          margin-top: 12px;
        }
        .heroIcon { font-size: 100px; color: #82baff; opacity: .6; }
        h3 { font-size: 18px; margin: 0 0 17px; }
        .stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 35px;
        }
        .stat, .panel, .diagnostic {
          background: #101b30;
          border: 1px solid #263753;
          border-radius: 13px;
          padding: 20px;
        }
        .stat span, .stat small { display: block; color: #91a0b8; font-size: 12px; }
        .stat strong { display: block; font-size: 29px; margin: 16px 0 9px; }
        .stat small { font-size: 11px; }
        .green { color: #4ade80; font-size: 20px !important; }
        .diagnostic { padding: 28px; margin-bottom: 25px; }
        .sectionHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }
        .sectionHeader h3 { margin: 10px 0 0; }
        .brain { font-size: 55px; color: #60a5fa; }
        label { display: block; font-size: 13px; margin: 18px 0 9px; color: #dce7f7; }
        input, select, textarea {
          width: 100%;
          padding: 14px;
          background: #091326;
          color: white;
          border: 1px solid #344561;
          border-radius: 8px;
          font-size: 14px;
          font-family: Arial, sans-serif;
        }
        textarea { resize: vertical; }
        input:focus, select:focus, textarea:focus {
          outline: 1px solid #60a5fa;
          border-color: #60a5fa;
        }
        button {
          margin-top: 22px;
          padding: 15px 22px;
          background: #2563eb;
          border: 0;
          border-radius: 8px;
          color: white;
          font-weight: bold;
          font-size: 14px;
          cursor: pointer;
          width: 100%;
        }
        button:disabled { opacity: .6; }
        .result {
          margin-top: 22px;
          padding: 20px;
          background: #132b48;
          border: 1px solid #3b6da8;
          border-radius: 10px;
          line-height: 1.8;
          font-size: 13px;
          overflow-wrap: anywhere;
        }
        .bottomGrid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
        .feature { padding: 12px 0; border-bottom: 1px solid #263753; font-size: 13px; color: #c6d6ed; }
        .empty {
          text-align: center;
          padding: 20px;
          color: #91a0b8;
          font-size: 13px;
        }
        .empty span { font-size: 35px; }
        footer {
          text-align: center;
          color: #71809a;
          font-size: 10px;
          letter-spacing: 1px;
          margin-top: 40px;
          padding-bottom: 15px;
        }
        @media(max-width: 850px) {
          .sidebar { width: 190px; }
          .main { padding: 22px; }
          .stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media(max-width: 600px) {
          .layout { display: block; }
          .sidebar { width: 100%; padding: 15px; }
          .logo { margin-bottom: 15px; }
          .menuTitle, .sidebarBottom { display: none; }
          .menu { display: inline-block; padding: 9px; font-size: 11px; margin: 2px; }
          .main { padding: 16px; }
          header { align-items: flex-start; flex-direction: column; }
          .hero { padding: 22px; }
          .hero h2 { font-size: 25px; }
          .heroIcon { display: none; }
          .stats { grid-template-columns: repeat(2, 1fr); gap: 9px; }
          .stat { padding: 13px; }
          .stat strong { font-size: 24px; }
          .diagnostic { padding: 18px; }
          .bottomGrid { grid-template-columns: 1fr; }
        }
      `}</style>
    </main>
  );
}
