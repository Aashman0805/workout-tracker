import { useState } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { WORKOUTS } from "./data/workouts";
import Home from "./components/Home";
import Session from "./components/Session";
import History from "./components/History";

const T = "#1D9E75";
const P_MID = "#534AB7";
const AMB = "#A0560A";

export default function App() {
  const [tab, setTab] = useState("home"); // home | session | history
  const [history, setHistory] = useLocalStorage("wt_history", []);
  const [activeSession, setActiveSession] = useLocalStorage("wt_active_session", null);
  const [activeWorkoutKey, setActiveWorkoutKey] = useState(null);

  function startSession(workoutKey) {
    const sessionId = `${workoutKey}_${Date.now()}`;
    const session = {
      sessionId,
      workoutKey,
      workoutLabel: WORKOUTS[workoutKey].label,
      startedAt: Date.now(),
      completedAt: null,
      exercises: {},
    };
    setActiveSession(session);
    setActiveWorkoutKey(workoutKey);
    setTab("session");
  }

  function updateSetLog(exerciseId, setData) {
    setActiveSession(prev => {
      const exLog = prev.exercises[exerciseId] || { sets: [] };
      const existing = exLog.sets.findIndex(s => s.set === setData.set);
      const updatedSets = existing >= 0
        ? exLog.sets.map((s, i) => i === existing ? setData : s)
        : [...exLog.sets, setData];
      return {
        ...prev,
        exercises: {
          ...prev.exercises,
          [exerciseId]: { ...exLog, sets: updatedSets },
        },
      };
    });
  }

  function finishSession() {
    const completed = { ...activeSession, completedAt: Date.now() };
    setHistory(prev => [...prev, completed]);
    setActiveSession(null);
    setActiveWorkoutKey(null);
    setTab("home");
  }

  function goBack() {
    // Keep session in progress, just navigate away
    setTab("home");
  }

  // If there's an active session in progress and user navigates to session tab
  function resumeSession() {
    if (activeSession) {
      setActiveWorkoutKey(activeSession.workoutKey);
      setTab("session");
    }
  }

  const tabItems = [
    { key: "home",    label: "Home",    icon: "⊙" },
    { key: "history", label: "Progress",icon: "↗" },
  ];

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: "#FAFAF8", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif" }}>

      {tab === "session" && activeSession ? (
        <Session
          workout={WORKOUTS[activeWorkoutKey]}
          sessionKey={{ workoutKey: activeWorkoutKey, sessionId: activeSession.sessionId }}
          sessionLog={activeSession}
          history={history}
          onUpdateLog={updateSetLog}
          onFinish={finishSession}
          onBack={goBack}
        />
      ) : (
        <>
          {/* Active session banner */}
          {activeSession && tab !== "session" && (
            <button onClick={resumeSession} style={{
              width: "100%", padding: "10px 16px",
              background: T, color: "#fff", border: "none",
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <span>Session in progress — {activeSession.workoutLabel}</span>
              <span>Resume →</span>
            </button>
          )}

          {tab === "home" && (
            <Home
              history={history}
              onStartSession={startSession}
            />
          )}
          {tab === "history" && (
            <History history={history} />
          )}

          {/* Bottom nav */}
          <div style={{
            position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
            width: "100%", maxWidth: 480,
            background: "#fff", borderTop: "0.5px solid #E8E8E4",
            display: "flex",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}>
            {tabItems.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                flex: 1, padding: "12px 8px 10px",
                background: "none", border: "none", cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              }}>
                <span style={{ fontSize: 18, lineHeight: 1, color: tab === t.key ? T : "#888" }}>
                  {t.icon}
                </span>
                <span style={{ fontSize: 10, fontWeight: tab === t.key ? 600 : 400, color: tab === t.key ? T : "#888" }}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
