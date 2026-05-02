"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ── Reusable components ────────────────────────────────────────────────────

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: "var(--surface2)",
      border: "1px solid var(--border)",
      borderTop: `2px solid ${color || "var(--amber)"}`,
      padding: "16px 20px",
      flex: 1, minWidth: 120,
    }}>
      <div style={{ fontFamily: "var(--mono)", fontSize: 26, fontWeight: 700, color: color || "var(--amber)", lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {label}
      </div>
    </div>
  );
}

function Corner({ children, style }) {
  const c = { position: "absolute", width: 12, height: 12, borderColor: "var(--amber)", borderStyle: "solid", borderWidth: 0 };
  return (
    <div style={{ position: "relative", ...style }}>
      <div style={{ ...c, top: 0, left: 0,  borderTopWidth: 2, borderLeftWidth: 2 }} />
      <div style={{ ...c, top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 }} />
      <div style={{ ...c, bottom: 0, left: 0,  borderBottomWidth: 2, borderLeftWidth: 2 }} />
      <div style={{ ...c, bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 }} />
      {children}
    </div>
  );
}

function Spinner({ label }) {
  const [dots, setDots] = useState(".");
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 420);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "52px 40px" }}>
      <div style={{ position: "relative", width: 72, height: 72 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid var(--border)", borderTop: "2px solid var(--amber)", animation: "spin 0.8s linear infinite" }} />
        <div style={{ position: "absolute", inset: 12, borderRadius: "50%", border: "1px solid transparent", borderRight: "1px solid var(--amber)", animation: "spin 1.3s linear infinite reverse" }} />
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "var(--mono)", color: "var(--amber)", fontSize: 12, letterSpacing: "0.12em" }}>
          RUNNING YOLO11{dots}
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 6 }}>{label}</div>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function severityColor(n) {
  if (n === 0) return "var(--green)";
  if (n <= 2)  return "var(--amber)";
  return "var(--red)";
}
function severityLabel(n) {
  if (n === 0) return "CLEAR";
  if (n <= 2)  return "LOW";
  return "HIGH";
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function Home() {
  const [mode, setMode]           = useState("image");
  const [dragging, setDragging]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [result, setResult]       = useState(null);
  const [status, setStatus]       = useState(null); // {model_found, python_ok}
  const [filename, setFilename]   = useState("");
  const inputRef = useRef(null);

  // Health check on load
  useEffect(() => {
    fetch("/api/health")
      .then(r => r.json())
      .then(d => setStatus(d))
      .catch(() => setStatus(null));
  }, []);

  const reset = () => { setResult(null); setError(null); setFilename(""); };

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    reset();
    setFilename(file.name);
    setLoading(true);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/detect", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Detection failed");
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const accept = mode === "image" ? ".jpg,.jpeg,.png,.bmp,.webp" : ".mp4,.avi,.mov,.mkv";

  // ── Status bar derived values
  const backendReady = status?.model_found && status?.python_ok;
  const backendLabel = !status ? "CHECKING" : !status.python_ok ? "NO PYTHON" : !status.model_found ? "NO MODEL" : "READY";
  const backendBadge = !status ? "badge-amber" : backendReady ? "badge-green" : "badge-red";

  return (
    <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }}>

      {/* ── Header ── */}
      <header style={{
        borderBottom: "1px solid var(--border)", height: 60,
        padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(10,11,13,0.96)", backdropFilter: "blur(10px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, border: "1px solid var(--amber)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <div style={{ position: "absolute", inset: 3, background: "var(--amber)", opacity: 0.15 }} />
            <span style={{ fontFamily: "var(--mono)", color: "var(--amber)", fontSize: 14 }}>⬡</span>
          </div>
          <div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 15, letterSpacing: "0.06em" }}>
              POTHOLE<span style={{ color: "var(--amber)" }}>AI</span>
            </div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 9, color: "var(--text-muted)", letterSpacing: "0.1em" }}>
              YOLO11 // REAL-TIME ROAD DAMAGE DETECTION
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)" }}>STATUS:</span>
          <span className={`badge ${backendBadge}`}>
            {backendLabel === "READY" ? "● " : ""}{backendLabel}
          </span>
          {status && !status.python_ok && (
            <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--red)" }}>
              pip install ultralytics
            </span>
          )}
          {status && status.python_ok && !status.model_found && (
            <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--red)" }}>
              best.pt missing
            </span>
          )}
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: 980, margin: "0 auto", width: "100%", padding: "44px 24px 60px" }}>

        {/* ── Hero ── */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--amber)", letterSpacing: "0.15em", marginBottom: 10 }}>
            // SYSTEM ACTIVE — YOLO11s MODEL
          </div>
          <h1 style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.025em" }}>
            Road Damage<br />
            <span style={{ color: "var(--amber)" }}>Detection System</span>
          </h1>
          <p style={{ color: "var(--text-muted)", marginTop: 14, fontSize: 15, maxWidth: 520, lineHeight: 1.6 }}>
            Upload any road photo or video. YOLO11 will detect and annotate every pothole, returning bounding boxes and confidence scores.
          </p>
        </div>

        {/* ── Features ── */}
        <div style={{ display: "flex", gap: "20px", marginBottom: "40px", flexWrap: "wrap" }} className="animate-fade-up">
          <div className="glass-panel" style={{ flex: 1, padding: "20px", minWidth: "200px" }}>
            <h3 style={{ color: "var(--amber)", marginBottom: "8px", fontSize: "16px" }}>⚡ Hardware Optimization</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>CUDA/TensorRT execution for 60+ FPS real-time processing.</p>
          </div>
          <div className="glass-panel" style={{ flex: 1, padding: "20px", minWidth: "200px" }}>
            <h3 style={{ color: "var(--amber)", marginBottom: "8px", fontSize: "16px" }}>📱 System Integration</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Edge-device ready for dashboard cameras and mobile apps.</p>
          </div>
          <div className="glass-panel" style={{ flex: 1, padding: "20px", minWidth: "200px" }}>
            <h3 style={{ color: "var(--amber)", marginBottom: "8px", fontSize: "16px" }}>🎯 1024 Images</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Trained on an enhanced dataset for superior weather robustness.</p>
          </div>
        </div>

        {/* ── Mode Toggle ── */}
        <div style={{ display: "flex", marginBottom: 28, border: "1px solid var(--border)", width: "fit-content" }}>
          {["image", "video"].map(m => (
            <button key={m} onClick={() => { setMode(m); reset(); }}
              style={{
                padding: "10px 32px", border: "none", cursor: "pointer",
                background: mode === m ? "var(--amber)" : "transparent",
                color: mode === m ? "#0a0b0d" : "var(--text-muted)",
                fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "0.1em",
                textTransform: "uppercase", fontWeight: mode === m ? 700 : 400, transition: "all 0.15s",
              }}>
              {m === "image" ? "📷  Image" : "🎬  Video"}
            </button>
          ))}
        </div>

        {/* ── Drop Zone ── */}
        {!loading && !result && (
          <Corner style={{ marginBottom: 28 }}>
            <div
              className="glass-panel"
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              style={{
                border: `1px dashed ${dragging ? "var(--amber)" : "var(--border)"}`,
                padding: "72px 48px", cursor: "pointer", textAlign: "center",
                background: dragging ? "var(--amber-glow)" : "var(--surface)",
              }}>
              <div style={{ fontSize: 48, marginBottom: 18 }}>{mode === "image" ? "🛣️" : "📹"}</div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 15, color: dragging ? "var(--amber)" : "var(--text)", marginBottom: 8 }}>
                {dragging ? "RELEASE TO ANALYZE" : `DROP ${mode === "image" ? "IMAGE" : "VIDEO"} HERE`}
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 14 }}>or click to browse files</div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)" }}>
                {mode === "image" ? "JPG  ·  PNG  ·  BMP  ·  WEBP" : "MP4  ·  AVI  ·  MOV  ·  MKV"}
              </div>
            </div>
          </Corner>
        )}

        <input ref={inputRef} type="file" accept={accept} style={{ display: "none" }} onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />

        {/* ── Loading ── */}
        {loading && (
          <Corner style={{ marginBottom: 28 }}>
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <Spinner label={filename} />
            </div>
          </Corner>
        )}

        {/* ── Error ── */}
        {error && (
          <div style={{ background: "rgba(255,71,87,0.08)", border: "1px solid rgba(255,71,87,0.3)", padding: "16px 20px", marginBottom: 24, display: "flex", gap: 14, alignItems: "flex-start" }}>
            <span style={{ color: "var(--red)", fontSize: 18, lineHeight: 1 }}>✕</span>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--red)", marginBottom: 6 }}>DETECTION FAILED</div>
              <div style={{ color: "var(--text-dim)", fontSize: 13, lineHeight: 1.5 }}>{error}</div>
            </div>
          </div>
        )}

        {/* ── Image Result ── */}
        {result && result.type === "image" && (
          <div className="animate-fade-up">
            {/* Stats */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
              <StatCard label="Potholes Found"   value={result.pothole_count}                      color={severityColor(result.pothole_count)} />
              <StatCard label="Severity"         value={severityLabel(result.pothole_count)}       color={severityColor(result.pothole_count)} />
              <StatCard label="Avg Confidence"   value={
                result.detections.length
                  ? (result.detections.reduce((s, d) => s + d.confidence, 0) / result.detections.length * 100).toFixed(1) + "%"
                  : "—"
              } color="var(--text-dim)" />
              <StatCard label="Model" value="YOLO11s" color="var(--text-dim)" />
            </div>

            {/* Annotated image */}
            <Corner style={{ marginBottom: 20 }}>
              <div style={{ background: "var(--surface)", border: "1px solid var(--border)", overflow: "hidden" }}>
                <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--amber)", letterSpacing: "0.08em" }}>ANNOTATED OUTPUT</span>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)" }}>{result.filename}</span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={result.annotated_image} alt="Annotated" style={{ width: "100%", display: "block", maxHeight: 620, objectFit: "contain", background: "#000" }} />
              </div>
            </Corner>

            {/* Detection table */}
            {result.detections.length > 0 && (
              <div style={{ background: "var(--surface)", border: "1px solid var(--border)", marginBottom: 24, overflow: "hidden" }}>
                <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.08em" }}>
                    DETECTION LOG — {result.detections.length} OBJECT{result.detections.length !== 1 ? "S" : ""}
                  </span>
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--mono)", fontSize: 12 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--border)" }}>
                        {["#", "CLASS", "CONFIDENCE", "BOUNDING BOX"].map(h => (
                          <th key={h} style={{ padding: "9px 16px", textAlign: "left", color: "var(--text-muted)", fontWeight: 400, letterSpacing: "0.06em" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.detections.map((d, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid var(--border)", background: i % 2 ? "var(--surface2)" : "transparent" }}>
                          <td style={{ padding: "9px 16px", color: "var(--text-muted)" }}>{String(i + 1).padStart(2, "0")}</td>
                          <td style={{ padding: "9px 16px", color: "var(--amber)" }}>POTHOLE</td>
                          <td style={{ padding: "9px 16px", color: d.confidence > 0.7 ? "var(--green)" : d.confidence > 0.5 ? "var(--amber)" : "var(--red)" }}>
                            {(d.confidence * 100).toFixed(1)}%
                          </td>
                          <td style={{ padding: "9px 16px", color: "var(--text-dim)" }}>
                            ({d.x1}, {d.y1}) → ({d.x2}, {d.y2})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.pothole_count === 0 && (
              <div style={{ background: "rgba(57,217,138,0.08)", border: "1px solid rgba(57,217,138,0.25)", padding: "16px 20px", marginBottom: 24, fontFamily: "var(--mono)", fontSize: 13, color: "var(--green)" }}>
                ✓ No potholes detected — road surface appears clear.
              </div>
            )}

            <button onClick={() => { reset(); inputRef.current.value = ""; }}
              style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text-muted)", padding: "10px 24px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "0.08em", transition: "all 0.15s" }}
              onMouseOver={e => { e.currentTarget.style.borderColor = "var(--amber)"; e.currentTarget.style.color = "var(--amber)"; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}>
              ← ANALYZE ANOTHER IMAGE
            </button>
          </div>
        )}

        {/* ── Video Result ── */}
   {/* ── Video Result ── */}
{result && result.type === "video" && (
  <div className="animate-fade-up">

    <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
      <StatCard label="Total Frames" value={result.total_frames} />
      <StatCard label="Frames w/ Potholes" value={result.frames_with_potholes} color="var(--red)" />
      <StatCard label="Total Detections" value={result.total_detections} color="var(--red)" />
      <StatCard
        label="Detection Rate"
        value={
          result.total_frames > 0
            ? ((result.frames_with_potholes / result.total_frames) * 100).toFixed(1) + "%"
            : "—"
        }
        color="var(--amber)"
      />
    </div>

    {result.video_path ? (
      <Corner style={{ marginBottom: 24 }}>
        <div style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          overflow: "hidden"
        }}>

          <div style={{
            padding: "10px 16px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between"
          }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--amber)" }}>
              ANNOTATED VIDEO
            </span>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)" }}>
              {result.filename}
            </span>
          </div>

          <video controls style={{ width: "100%", maxHeight: 520, background: "#000" }}>
            <source
              src={`/api/video?path=${encodeURIComponent(result.video_path)}`}
              type="video/mp4"
            />
          </video>

        </div>
      </Corner>
    ) : (
      <div style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        padding: 24,
        marginBottom: 24,
        fontFamily: "var(--mono)",
        fontSize: 12,
        color: "var(--text-muted)"
      }}>
        Processing complete. Stats above reflect all detected potholes across the video.
      </div>
    )}

    <button
      onClick={() => { reset(); inputRef.current.value = ""; }}
      style={{
        background: "transparent",
        border: "1px solid var(--border)",
        color: "var(--text-muted)",
        padding: "10px 24px",
        cursor: "pointer",
        fontFamily: "var(--mono)",
        fontSize: 12,
        letterSpacing: "0.08em"
      }}>
      ← ANALYZE ANOTHER VIDEO
    </button>
 
  </div>
)}

      </main>

      {/* ── Footer ── */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "16px 32px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)" }}>YOLO11  ·  1024 ANNOTATED IMAGES  ·  mAP@50 ~87%</span>
        <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-muted)" }}>MAJOR PROJECT  //  DEEP LEARNING</span>
      </footer>
    </div>
  );
}
