
import { useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://synergy-trimodel-7.onrender.com"
).replace(/\/$/, "");

export default function App() {
  const [drug1, setDrug1] = useState("");
  const [drug2, setDrug2] = useState("");
  const [cellLine, setCellLine] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePredict(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          drug1,
          drug2,
          cell_line: cellLine,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `Request failed (${response.status})`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Failed to fetch prediction.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "540px", margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Drug Synergy Predictor</h1>

      <form onSubmit={handlePredict} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <label>
          Drug 1
          <input
            type="text"
            value={drug1}
            onChange={(e) => setDrug1(e.target.value)}
            placeholder="e.g., Bortezomib"
            required
          />
        </label>

        <label>
          Drug 2
          <input
            type="text"
            value={drug2}
            onChange={(e) => setDrug2(e.target.value)}
            placeholder="e.g., Gefitinib"
            required
          />
        </label>

        <label>
          Cell Line
          <input
            type="text"
            value={cellLine}
            onChange={(e) => setCellLine(e.target.value)}
            placeholder="e.g., A549"
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Predicting..." : "Predict Synergy"}
        </button>
      </form>

      {error && (
        <p style={{ color: "crimson", marginTop: "1rem" }}>
          Error: {error}
        </p>
      )}

      {result && (
        <pre style={{ background: "#111", color: "#eee", padding: "1rem", marginTop: "1rem", overflowX: "auto" }}>
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </main>
  );
}
