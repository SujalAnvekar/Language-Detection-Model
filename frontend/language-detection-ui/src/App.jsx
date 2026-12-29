import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "https://language-detection-model-1.onrender.com";
const MAX = 5000;

const examples = [
  {
    language: "English",
    flag: "🇬🇧",
    text: "Machine learning is transforming the way we interact with technology.",
  },
  {
    language: "Hindi",
    flag: "🇮🇳",
    text: "नमस्ते! आप कैसे हैं? आज का दिन बहुत अच्छा है।",
  },
  {
    language: "French",
    flag: "🇫🇷",
    text: "Bonjour! Comment allez-vous aujourd'hui? Je suis très heureux.",
  },
  {
    language: "Spanish",
    flag: "🇪🇸",
    text: "Hola, ¿cómo estás? Espero que tengas un día maravilloso.",
  },
  {
    language: "Japanese",
    flag: "🇯🇵",
    text: "こんにちは！今日はとても良い天気ですね。",
  },
  {
    language: "Arabic",
    flag: "🇸🇦",
    text: "مرحبا! كيف حالك اليوم؟ أتمنى لك يوماً سعيداً.",
  },
];

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  const handleChange = (e) => {
    setText(e.target.value.slice(0, MAX));
    setResult(null);
    setError("");
  };

  const detectLanguage = async () => {
    if (loading || !text.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const { data } = await axios.post(
        `${API_URL}/predict`,
        { text: text.trim() }
      );

      setResult(data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to detect language. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearText = () => {
    setText("");
    setResult(null);
    setError("");
  };

  const copyResult = async () => {
    if (!result) return;

    const output = `Detected Language: ${result.predicted_language}
Confidence: ${result.confidence}%
Top Predictions:
${result.top_predictions
  .map((item) => `${item.language}: ${item.confidence}%`)
  .join("\n")}`;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the result.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      detectLanguage();
    }
  };

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <div className="brand-icon">文</div>
          <span>Lingua<span className="brand-highlight">AI</span></span>
        </div>

        <div className="nav-right">
          <span className="status-dot"></span>
          <span>AI Language Detection</span>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-container">

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-badge">
            ✨ Powered by Machine Learning
          </div>

          <h1>
            Discover Any Language
            <br />
            <span>Instantly.</span>
          </h1>

          <p>
            Enter your text and let AI identify its language
            within seconds. Simple, fast and accurate.
          </p>
        </section>

        {/* Detection Card */}
        <section className="detection-card">

          <div className="card-header">
            <div>
              <h2>Language Detector</h2>
              <p>Enter or paste your text below</p>
            </div>

            <div className="language-count">
              🌍 22 Languages
            </div>
          </div>

          {/* Text Input */}
          <div className="textarea-wrapper">
            <textarea
              value={text}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="Start typing or paste your text here..."
              maxLength={MAX}
            />

            <div className="textarea-footer">
              <span>
                {text.length} / {MAX} characters
              </span>

              <span>
                {wordCount} words
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="action-buttons">
            <button
              className="clear-btn"
              onClick={clearText}
              disabled={!text && !result}
            >
              ✕ Clear
            </button>

            <button
              className="detect-btn"
              onClick={detectLanguage}
              disabled={!text.trim() || loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Detecting...
                </>
              ) : (
                <>
                  Detect Language <span>→</span>
                </>
              )}
            </button>
          </div>

          <div className="keyboard-hint">
            Tip: Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to detect
          </div>

          {/* Error */}
          {error && (
            <div className="error-message">
              <span>⚠️</span>
              {error}
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="result-section">

              <div className="result-heading">
                <div>
                  <span className="result-label">
                    DETECTION RESULT
                  </span>

                  <h2>Your text is in...</h2>
                </div>

                <button
                  className="copy-btn"
                  onClick={copyResult}
                >
                  {copied ? "✓ Copied" : "⧉ Copy Result"}
                </button>
              </div>

              {/* Main Result */}
              <div className="primary-result">
                <div className="result-icon">🌐</div>

                <div className="result-language">
                  <h3>{result.predicted_language}</h3>
                  <p>Detected Language</p>
                </div>

                <div className="confidence">
                  <strong>{result.confidence}%</strong>
                  <span>Confidence</span>
                </div>
              </div>

              {/* Top Predictions */}
              <div className="predictions">
                <h3>Top Predictions</h3>

                {result.top_predictions.map((item, index) => (
                  <div className="prediction-item" key={item.language}>

                    <div className="prediction-info">
                      <span className="prediction-rank">
                        #{index + 1}
                      </span>

                      <span className="prediction-name">
                        {item.language}
                      </span>

                      <span className="prediction-percentage">
                        {item.confidence}%
                      </span>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${item.confidence}%`,
                        }}
                      ></div>
                    </div>

                  </div>
                ))}
              </div>

              <div className="success-message">
                ✓ Language successfully detected
              </div>

            </div>
          )}

        </section>

        {/* Examples */}
        <section className="examples-section">
          <div className="examples-heading">
            <h3>Try an example</h3>
            <span>Click to explore</span>
          </div>

          <div className="examples-grid">
            {examples.map((example) => (
              <button
                key={example.language}
                className="example-btn"
                onClick={() => {
                  setText(example.text);
                  setResult(null);
                  setError("");
                }}
              >
                <span>{example.flag}</span>
                {example.language}
                <span className="example-arrow">↗</span>
              </button>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="features-section">

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Fast Detection</h3>
            <p>Get language predictions within seconds.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>ML Powered</h3>
            <p>Uses a trained machine learning model.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🌍</div>
            <h3>Multilingual</h3>
            <p>Supports 22 different languages.</p>
          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-brand">
          <span>文</span> LinguaAI
        </div>

        <p>
          Built with React, FastAPI & Machine Learning.
        </p>

        <span className="footer-copy">
          © 2026 LinguaAI
        </span>
      </footer>

    </div>
  );
}

export default App;