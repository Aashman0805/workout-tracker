import { useState } from "react";
import ExerciseCard from "./ExerciseCard";

const T = "#1D9E75";
const T_LT = "#E1F5EE";
const T_DK = "#085041";
const AMB = "#A0560A";
const AMB_LT = "#FAEEDA";

export default function Session({ workout, sessionKey, sessionLog, history, onUpdateLog, onFinish, onBack }) {
  const [phase, setPhase] = useState("warmup"); // warmup | main | finisher | done
  const [elapsed, setElapsed] = useState(0);
  const [startTime] = useState(Date.now());

  function handleSetLogged(exerciseId, setData) {
    onUpdateLog(exerciseId, setData);
  }

  function getPreviousBest(exerciseId) {
    // Find the most recent session of the same workout type with data for this exercise
    const sameWorkout = history.filter(h => h.workoutKey === sessionKey.workoutKey && h.sessionId !== sessionKey.sessionId);
    for (let i = sameWorkout.length - 1; i >= 0; i--) {
      const s = sameWorkout[i];
      const exLog = s.exercises?.[exerciseId];
      if (exLog?.sets?.length > 0) {
        return {
          weight: exLog.sets[0]?.weight || 0,
          sets: exLog.sets,
        };
      }
    }
    return null;
  }

  const totalSets = workout.exercises.reduce((a, e) => a + e.sets, 0);
  const loggedSets = Object.values(sessionLog?.exercises || {}).reduce(
    (a, ex) => a + (ex?.sets?.length || 0), 0
  );
  const progress = Math.round((loggedSets / totalSets) * 100);

  const goalColors = { vshape: T, arms: "#534AB7", abs: "#3C3489", strength: "#2E6DB4" };

  return (
    <div style={{ minHeight: "100vh", background: "#FAFAF8", paddingBottom: 80 }}>

      {/* Top bar */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: "#fff", borderBottom: "0.5px solid #E8E8E4",
        padding: "12px 16px",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <button onClick={onBack} style={{
          background: "none", border: "none", fontSize: 20, cursor: "pointer",
          color: "#888", padding: "0 4px",
        }}>←</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#1A1A1A" }}>{workout.label}</div>
          <div style={{ fontSize: 11, color: "#888" }}>{workout.subtitle}</div>
        </div>
        <div style={{ fontSize: 12, color: T, fontWeight: 600 }}>{progress}%</div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: "#F0F0EC" }}>
        <div style={{ height: "100%", width: `${progress}%`, background: T, transition: "width 0.3s" }}/>
      </div>

      <div style={{ padding: "16px 16px 0" }}>

        {/* PHASE: WARMUP */}
        {phase === "warmup" && (
          <div>
            <div style={{
              background: T_LT, borderRadius: 12, padding: "14px 16px", marginBottom: 16,
              borderLeft: `3px solid ${T}`,
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: T_DK, marginBottom: 6 }}>
                Warm-up — do this first
              </div>
              <div style={{ fontSize: 13, color: "#0F6E56", lineHeight: 1.7 }}>
                {workout.warmup}
              </div>
            </div>
            <button onClick={() => setPhase("main")} style={{
              width: "100%", padding: 14, borderRadius: 12,
              background: T, color: "#fff", border: "none",
              fontSize: 15, fontWeight: 600, cursor: "pointer",
            }}>
              Warm-up done — start exercises
            </button>
          </div>
        )}

        {/* PHASE: MAIN */}
        {phase === "main" && (
          <div>
            {workout.exercises.map(exercise => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                sessionLog={sessionLog?.exercises?.[exercise.id]}
                previousBest={getPreviousBest(exercise.id)}
                onSetLogged={handleSetLogged}
              />
            ))}

            {loggedSets === totalSets && (
              <button onClick={() => setPhase("finisher")} style={{
                width: "100%", padding: 14, borderRadius: 12, marginTop: 8,
                background: AMB, color: "#fff", border: "none",
                fontSize: 15, fontWeight: 600, cursor: "pointer",
              }}>
                All sets done — Finisher
              </button>
            )}
          </div>
        )}

        {/* PHASE: FINISHER */}
        {phase === "finisher" && (
          <div>
            <div style={{
              background: AMB_LT, borderRadius: 12, padding: "14px 16px", marginBottom: 16,
              borderLeft: `3px solid ${AMB}`,
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: AMB, marginBottom: 6 }}>
                {workout.finisher.title}
              </div>
              <div style={{ fontSize: 13, color: "#633806", lineHeight: 1.7 }}>
                {workout.finisher.instructions}
              </div>
            </div>
            <button onClick={() => setPhase("done")} style={{
              width: "100%", padding: 14, borderRadius: 12,
              background: T, color: "#fff", border: "none",
              fontSize: 15, fontWeight: 600, cursor: "pointer",
            }}>
              Finisher done
            </button>
          </div>
        )}

        {/* PHASE: DONE */}
        {phase === "done" && (
          <div>
            <div style={{
              background: T_LT, borderRadius: 12, padding: "14px 16px", marginBottom: 16,
              borderLeft: `3px solid ${T}`,
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: T_DK, marginBottom: 6 }}>
                Cool-down
              </div>
              <div style={{ fontSize: 13, color: "#0F6E56", lineHeight: 1.7 }}>
                {workout.cooldown}
              </div>
            </div>

            <div style={{
              background: "#fff", border: "1px solid #E8E8E4", borderRadius: 12,
              padding: "16px", marginBottom: 16, textAlign: "center",
            }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: T, marginBottom: 4 }}>
                Session complete
              </div>
              <div style={{ fontSize: 13, color: "#888" }}>
                {totalSets} sets logged · {workout.exercises.length} exercises
              </div>
            </div>

            <button onClick={onFinish} style={{
              width: "100%", padding: 14, borderRadius: 12,
              background: T_DK, color: "#fff", border: "none",
              fontSize: 15, fontWeight: 600, cursor: "pointer",
            }}>
              Save and finish
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
