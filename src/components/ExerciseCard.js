import { useState } from "react";
import RestTimer from "./RestTimer";
import { GOAL_LABELS } from "../data/workouts";

export default function ExerciseCard({ exercise, sessionLog, previousBest, onSetLogged }) {
  const [expandCue, setExpandCue] = useState(false);
  const [activeTimer, setActiveTimer] = useState(null);

  const goal = GOAL_LABELS[exercise.goal] || GOAL_LABELS.strength;
  const loggedSets = sessionLog?.sets || [];

  // Auto-progression: if previous session hit top of rep range on all sets → suggest +increment
  function suggestedWeight() {
    if (!previousBest) return exercise.startWeight;
    const { weight, sets } = previousBest;
    const hitTop = sets.every(s => s.reps >= exercise.repRange[1]);
    if (hitTop && exercise.increment > 0) return weight + exercise.increment;
    return weight;
  }

  const suggested = suggestedWeight();
  const isBodyweight = exercise.startWeight === 0 && exercise.increment === 0;

  function handleLogSet(setIndex) {
    const weight = isBodyweight ? 0 : suggested;
    const reps = parseInt(
      window.prompt(
        `Set ${setIndex + 1} — reps completed?\n(Target: ${exercise.repRange[0]}–${exercise.repRange[1]})`,
        exercise.repRange[1].toString()
      )
    );
    if (!reps || isNaN(reps)) return;
    onSetLogged(exercise.id, { set: setIndex, weight, reps });
    setActiveTimer(setIndex);
  }

  function getSetStatus(i) {
    const logged = loggedSets.find(s => s.set === i);
    if (!logged) return "pending";
    if (logged.reps >= exercise.repRange[1]) return "top";
    if (logged.reps >= exercise.repRange[0]) return "good";
    return "low";
  }

  const statusColors = {
    pending: { bg: "#F5F5F2", border: "#D8D8D5", text: "#9A9A94" },
    top:     { bg: "#E1F5EE", border: "#1D9E75", text: "#085041" },
    good:    { bg: "#E6F1FB", border: "#2E6DB4", text: "#0C447C" },
    low:     { bg: "#FAEEDA", border: "#A0560A", text: "#412402" },
  };

  return (
    <div style={{
      border: `1px solid ${goal.color}30`,
      borderLeft: `3px solid ${goal.color}`,
      borderRadius: 12, overflow: "hidden",
      background: "#fff", marginBottom: 10,
    }}>
      {/* Header */}
      <div style={{ padding: "12px 14px 8px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#1A1A1A", lineHeight: 1.3 }}>
            {exercise.name}
          </div>
          <span style={{
            fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 99,
            background: goal.bg, color: goal.color, whiteSpace: "nowrap", flexShrink: 0,
          }}>
            {goal.label}
          </span>
        </div>

        <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>
          {exercise.sets} sets · {exercise.repRange[0]}–{exercise.repRange[1]} reps
          {!isBodyweight && ` · ${exercise.weightLabel}`}
        </div>

        {/* Weight suggestion */}
        {!isBodyweight && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "#F0FAF6", border: "0.5px solid #9FE1CB",
            borderRadius: 8, padding: "5px 10px", marginBottom: 8,
          }}>
            <span style={{ fontSize: 12, color: "#085041", fontWeight: 600 }}>
              Target: {suggested} kg
            </span>
            {previousBest && previousBest.weight !== suggested && (
              <span style={{ fontSize: 11, color: "#1D9E75" }}>
                ↑ {suggested - previousBest.weight} kg from last time
              </span>
            )}
            {previousBest && previousBest.weight === suggested && (
              <span style={{ fontSize: 11, color: "#888" }}>
                same as last time
              </span>
            )}
          </div>
        )}

        {/* Cue — tappable */}
        <button
          onClick={() => setExpandCue(e => !e)}
          style={{
            width: "100%", textAlign: "left", background: "none",
            border: "none", padding: 0, cursor: "pointer",
          }}>
          <div style={{
            fontSize: 11, color: expandCue ? "#1A1A1A" : "#888",
            fontStyle: "italic", lineHeight: 1.55,
            borderLeft: "2px solid #E0E0DA", paddingLeft: 8,
          }}>
            {expandCue ? exercise.cue : exercise.cue.substring(0, 60) + (exercise.cue.length > 60 ? "…" : "")}
          </div>
        </button>
      </div>

      {/* Set rows */}
      <div style={{ padding: "0 14px 12px" }}>
        {Array.from({ length: exercise.sets }).map((_, i) => {
          const logged = loggedSets.find(s => s.set === i);
          const status = getSetStatus(i);
          const sc = statusColors[status];
          const prevSetsComplete = i === 0 || loggedSets.find(s => s.set === i - 1);

          return (
            <div key={i}>
              <button
                onClick={() => prevSetsComplete && handleLogSet(i)}
                disabled={!!logged}
                style={{
                  width: "100%", display: "flex", alignItems: "center",
                  justifyContent: "space-between",
                  background: sc.bg, border: `1px solid ${sc.border}`,
                  borderRadius: 8, padding: "11px 14px", marginBottom: 6,
                  cursor: logged ? "default" : (prevSetsComplete ? "pointer" : "not-allowed"),
                  opacity: (!logged && !prevSetsComplete) ? 0.4 : 1,
                  transition: "all 0.15s",
                }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: sc.text }}>
                  Set {i + 1}
                </span>
                {logged ? (
                  <span style={{ fontSize: 13, fontWeight: 600, color: sc.text }}>
                    {isBodyweight ? "" : `${logged.weight} kg · `}{logged.reps} reps
                    {status === "top" && " ✓"}
                    {status === "good" && " ·"}
                    {status === "low" && " ↓"}
                  </span>
                ) : (
                  <span style={{ fontSize: 12, color: sc.text, opacity: 0.7 }}>
                    {prevSetsComplete ? "Tap to log" : "Complete previous set first"}
                  </span>
                )}
              </button>

              {/* Rest timer after each logged set (except last) */}
              {activeTimer === i && i < exercise.sets - 1 && (
                <RestTimer
                  seconds={exercise.restSeconds}
                  onDone={() => setActiveTimer(null)}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Next session note */}
      {loggedSets.length === exercise.sets && exercise.note && (
        <div style={{
          padding: "8px 14px 12px",
          borderTop: "0.5px solid #F0F0EC",
          fontSize: 11, color: "#888", fontStyle: "italic",
          background: "#FAFAF8",
        }}>
          Next time: {exercise.note}
        </div>
      )}
    </div>
  );
}
