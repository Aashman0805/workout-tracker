import { useState, useEffect, useRef } from "react";

const T = "#1D9E75";
const T_LT = "#E1F5EE";
const T_DK = "#085041";

export default function RestTimer({ seconds, onDone }) {
  const [remaining, setRemaining] = useState(seconds);
  const [active, setActive] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setActive(false);
          onDone && onDone();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [active, onDone]);

  const pct = ((seconds - remaining) / seconds) * 100;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <div style={{
      background: remaining === 0 ? T_LT : "#fff",
      border: `1.5px solid ${remaining === 0 ? T : "#E0E0DA"}`,
      borderRadius: 12, padding: "1rem", textAlign: "center", marginTop: 8,
    }}>
      <div style={{ fontSize: 11, color: remaining === 0 ? T_DK : "#888", marginBottom: 8, fontWeight: 500 }}>
        {remaining === 0 ? "Rest done — start next set" : "Rest timer"}
      </div>

      {/* Progress ring */}
      <div style={{ position: "relative", width: 80, height: 80, margin: "0 auto 8px" }}>
        <svg viewBox="0 0 80 80" width="80" height="80">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#F0F0EC" strokeWidth="6"/>
          <circle cx="40" cy="40" r="34" fill="none"
            stroke={remaining === 0 ? T : "#1D9E75"}
            strokeWidth="6"
            strokeDasharray={`${2 * Math.PI * 34}`}
            strokeDashoffset={`${2 * Math.PI * 34 * (1 - pct / 100)}`}
            strokeLinecap="round"
            transform="rotate(-90 40 40)"
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          fontSize: remaining === 0 ? 18 : 22, fontWeight: 500,
          color: remaining === 0 ? T_DK : "#1A1A1A",
        }}>
          {remaining === 0 ? "Go" : `${mins}:${String(secs).padStart(2, "0")}`}
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
        <button onClick={() => { setRemaining(seconds); setActive(true); }}
          style={{
            fontSize: 12, padding: "5px 14px", borderRadius: 99,
            border: "0.5px solid #D0D0C8", background: "#F5F5F2",
            color: "#555", cursor: "pointer",
          }}>
          Reset
        </button>
        <button onClick={() => { clearInterval(intervalRef.current); setRemaining(0); setActive(false); onDone && onDone(); }}
          style={{
            fontSize: 12, padding: "5px 14px", borderRadius: 99,
            border: `0.5px solid ${T}`, background: T_LT,
            color: T_DK, cursor: "pointer",
          }}>
          Skip
        </button>
      </div>
    </div>
  );
}
