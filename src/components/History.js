import { WORKOUTS } from "../data/workouts";

const T = "#1D9E75";
const T_LT = "#E1F5EE";
const T_DK = "#085041";

export default function History({ history }) {
  if (history.length === 0) {
    return (
      <div style={{ padding: "40px 16px", textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#1A1A1A", marginBottom: 8 }}>
          No sessions yet
        </div>
        <div style={{ fontSize: 13, color: "#888", lineHeight: 1.6 }}>
          Complete your first session to start building your history.
        </div>
      </div>
    );
  }

  // Build per-exercise progression data
  function getProgression(exerciseId) {
    const points = [];
    history.forEach(session => {
      const exLog = session.exercises?.[exerciseId];
      if (exLog?.sets?.length > 0) {
        const maxWeight = Math.max(...exLog.sets.map(s => s.weight || 0));
        const maxReps = Math.max(...exLog.sets.map(s => s.reps || 0));
        points.push({
          date: session.completedAt,
          weight: maxWeight,
          reps: maxReps,
          label: session.workoutLabel,
        });
      }
    });
    return points;
  }

  // Key exercises to highlight progress
  const highlights = [
    { id: "pullup", label: "Pull-up" },
    { id: "lateral_raise", label: "Lateral raise" },
    { id: "floor_press", label: "Floor press" },
    { id: "bent_over_row", label: "Bent-over row" },
    { id: "overhead_tricep", label: "Overhead tricep ext" },
    { id: "sumo_dl", label: "Sumo deadlift" },
  ];

  const accColors = { A: T, B: "#534AB7", C: "#A0560A" };

  return (
    <div style={{ padding: "16px", paddingBottom: 80 }}>

      <div style={{ fontSize: 18, fontWeight: 700, color: "#1A1A1A", marginBottom: 4 }}>
        Your progress
      </div>
      <div style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>
        {history.length} session{history.length !== 1 ? "s" : ""} completed
      </div>

      {/* Lift progression cards */}
      <div style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase",
        letterSpacing: "0.07em", marginBottom: 10 }}>
        Lift progression
      </div>
      {highlights.map(h => {
        const pts = getProgression(h.id);
        if (pts.length === 0) return null;
        const first = pts[0];
        const last = pts[pts.length - 1];
        const improved = last.weight > first.weight;
        const sameWeight = last.weight === first.weight;
        return (
          <div key={h.id} style={{
            background: "#fff", border: "0.5px solid #E8E8E4", borderRadius: 12,
            padding: "12px 14px", marginBottom: 8,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A1A" }}>{h.label}</div>
              <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
                {pts.length} session{pts.length !== 1 ? "s" : ""} logged
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              {last.weight > 0 ? (
                <div style={{ fontSize: 15, fontWeight: 700, color: improved ? T : "#1A1A1A" }}>
                  {last.weight} kg
                </div>
              ) : (
                <div style={{ fontSize: 13, fontWeight: 600, color: "#888" }}>
                  BW
                </div>
              )}
              {pts.length > 1 && last.weight > 0 && (
                <div style={{ fontSize: 11, color: improved ? T : sameWeight ? "#888" : "#E24B4A" }}>
                  {improved ? `+${last.weight - first.weight} kg` : sameWeight ? "same" : `${last.weight - first.weight} kg`}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Session history */}
      <div style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase",
        letterSpacing: "0.07em", margin: "20px 0 10px" }}>
        Session history
      </div>
      {[...history].reverse().map((session, i) => {
        const acc = accColors[session.workoutKey] || T;
        const date = session.completedAt ? new Date(session.completedAt).toLocaleDateString("en-GB", {
          day: "numeric", month: "short", year: "numeric"
        }) : "—";
        const totalSets = Object.values(session.exercises || {}).reduce(
          (a, ex) => a + (ex?.sets?.length || 0), 0
        );
        return (
          <div key={i} style={{
            background: "#fff", border: "0.5px solid #E8E8E4",
            borderLeft: `3px solid ${acc}`, borderRadius: 12,
            padding: "12px 14px", marginBottom: 8,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A1A" }}>
                {session.workoutLabel}
              </div>
              <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{date}</div>
            </div>
            <div style={{ fontSize: 12, color: "#888" }}>
              {totalSets} sets
            </div>
          </div>
        );
      })}
    </div>
  );
}
