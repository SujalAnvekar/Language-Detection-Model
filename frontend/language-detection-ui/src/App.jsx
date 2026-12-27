import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";
const MAX = 5000;

const examples = [
  { language: "English", code: "en", text: "Hello! How are you doing today? I hope everything is going well." },
  { language: "Hindi", code: "hi", text: "आज मौसम बहुत अच्छा है। मैं नई चीजें सीखना पसंद करता हूँ।" },
  { language: "French", code: "fr", text: "Bonjour! Comment allez-vous aujourd'hui? Je suis très heureux." },
  { language: "Spanish", code: "es", text: "Hola, ¿cómo estás? Me alegra mucho conocerte." },
  { language: "Japanese", code: "ja", text: "こんにちは！今日はとても良い天気ですね。" },
  { language: "Arabic", code: "ar", text: "مرحبا، كيف حالك اليوم؟ أتمنى أن تكون بخير." },
];

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const update = (value) => {
    setText(value);
    setResult(null);
    setError("");
    setCopied(false);
  };

  const detectLanguage = async () => {
    if (loading || !text.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await axios.post(`${API_URL}/predict`, { text: text.trim() });
      setResult(data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Couldn’t get a result. Check that the backend is running, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) detectLanguage();
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(
        `Detected language: ${result.predicted_language}\nConfidence: ${result.confidence}%`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn’t copy the result.");
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <span className="brand-logo">文</span>
          LinguaAI
        </div>
        <span className="nav-note">22 languages</span>
      </header>

      <main className="main">
        <div className="greetings" aria-hidden="true">
          {["Hello", "नमस्ते", "Bonjour", "こんにちは", "مرحبا", "Hola"].map((word) => (
            <span key={word}>{word}</span>
          ))}
        </div>
        <h1>What language is this?</h1>
        <p className="lede">Paste or type some text and find out.</p>

        <div className="workbench">
          <section className="editor">
            <textarea
              aria-label="Text to identify"
              dir="auto"
              value={text}
              readOnly={loading}
              maxLength={MAX}
              placeholder="Type or paste your text here"
              onChange={(e) => update(e.target.value)}
              onKeyDown={onKeyDown}
            />
            <div className="editor-meta">
              <span>{wordCount} words, {text.length}/{MAX} characters</span>
              <button className="link-btn" onClick={() => update("")} disabled={!text || loading}>
                Clear
              </button>
            </div>
            <div className="editor-actions">
              <span className="hint">Ctrl or ⌘ + Enter</span>
              <button className="primary-btn" onClick={detectLanguage} disabled={loading || !text.trim()}>
                {loading ? "Detecting…" : "Detect language"}
              </button>
            </div>
          </section>

          <section className="result" aria-live="polite">
            {error && <p className="error" role="alert">{error}</p>}

            {result ? (
              <>
                <p className="muted">Most likely</p>
                <h2>{result.predicted_language}</h2>
                <p className="score">{result.confidence}% confidence</p>

                <ul className="predictions">
                  {result.top_predictions.map((item) => (
                    <li key={item.language}>
                      <span>{item.language}</span>
                      <span>{item.confidence}%</span>
                      <div className="bar">
                        <div style={{ width: `${item.confidence}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>

                <button className="secondary-btn" onClick={copyResult}>
                  {copied ? "Copied" : "Copy result"}
                </button>
                <p className="muted small">Scores are model estimates and can be wrong.</p>
              </>
            ) : (
              !error && (
                <div className="empty">
                  <span aria-hidden="true">{loading ? "…" : "A अ あ ع"}</span>
                  <p>{loading ? "Reading your text" : "Your result will appear here."}</p>
                </div>
              )
            )}
          </section>
        </div>

        <div className="examples">
          <span className="muted">Try an example</span>
          {examples.map((ex) => (
            <button key={ex.code} disabled={loading} onClick={() => update(ex.text)}>
              {ex.language}
            </button>
          ))}
        </div>
      </main>

      <footer className="footer">Built with React, FastAPI and machine learning</footer>
    </div>
  );
}

export default App;