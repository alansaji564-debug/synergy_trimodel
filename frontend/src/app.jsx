import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://synergy-trimodel-7.onrender.com"
).replace(/\/$/, "");

async function safeJsonFetch(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();

  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        `Server returned non-JSON (${response.status}): ${text.slice(0, 120)}`
      );
    }
  }

  if (!response.ok) {
    throw new Error(data?.detail || `Request failed (${response.status})`);
  }

  if (!data) {
    throw new Error("Server returned an empty response.");
  }

  return data;
}

export default function App() {
  const [online, setOnline] = useState(false);
  const [drug1, setDrug1] = useState("");
  const [drug2, setDrug2] = useState("");
  const [cellLine, setCellLine] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function checkBackend() {
      try {
        await safeJsonFetch(`${API_URL}/health`);
        if (active) {
          setOnline(true);
        }
      } catch {
        if (active) {
          setOnline(false);
        }
      }
    }

    checkBackend();
    return () => {
      active = false;
    };
  }, []);

  async function handlePredict(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const data = await safeJsonFetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drug1: drug1.trim(),
          drug2: drug2.trim(),
          cell_line: cellLine.trim(),
        }),
      });
      setOnline(true);
      setResult(data);
    } catch (err) {
      setError(err.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: "2rem auto", padding: "1rem", fontFamily: "sans-serif" }}>
      <h1>Tri-Modal Oncology Synergy &amp; Safety</h1>

      <p>
        Status:{" "}
        <strong>
          {online ? "Online — Backend Connected" : "Offline — Start Uvicorn in Terminal"}
        </strong>
      </p>

      <form onSubmit={handlePredict} style={{ display: "grid", gap: "0.75rem" }}>
        <input
          type="text"
          placeholder="Drug A (e.g., Bortezomib)"
          value={drug1}
          onChange={(e) => setDrug1(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Drug B (e.g., Paclitaxel)"
          value={drug2}
          onChange={(e) => setDrug2(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Cell Line (e.g., A549)"
          value={cellLine}
          onChange={(e) => setCellLine(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Predicting..." : "Predict Synergy & Safety"}
        </button>
      </form>

      {error && (
        <p style={{ color: "#d9534f", marginTop: "1rem" }}>
          Error: {error}
        </p>
      )}

      {result && (
        <pre
          style={{
            marginTop: "1rem",
            padding: "1rem",
            background: "#111827",
            color: "#f9fafb",
            borderRadius: 8,
            overflowX: "auto",
          }}
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
