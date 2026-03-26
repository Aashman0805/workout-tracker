import { WORKOUTS, SESSION_ORDER, PROGRAMME_LENGTH } from "../data/workouts";

const T = "#1D9E75";
const T_LT = "#E1F5EE";
const T_DK = "#085041";
const P_MID = "#534AB7";
const P_LT = "#EEEDFE";
const AMB = "#A0560A";
const AMB_LT = "#FAEEDA";

const ACC = { A: { color: T, bg: T_LT, dark: T_DK }, B: { color: P_MID, bg: P_LT, dark: "#26215C" }, C: { color: AMB, bg: AMB_LT, dark: "#412402" } };

export default function Home({ history, onStartSession }) {
  // Work out next session
  const totalSessions = PROGRAMME_LENGTH * SESSION_ORDER.length; // 36
  const completedCount = history.length;
  const weekNum = Math.floor(completedCount / 3) + 1;
  const sessionInWeek = completedCount % 3;
  const nextKey = SESSION_ORDER[sessionInWeek];
  const nextWorkout = WORKOUTS[nextKey];
  const acc = ACC[nextKey];
  const programmeComplete = completedCount >= totalSessions;

  // Streak
  function getStreak() {
    if (history.length === 0) return 0;
    const now = Date.now();
    const DAY = 86400000;
    let streak = 0;
    const sorted = [...history].sort((a, b) => b.completedAt - a.completedAt);
    let expected = now;
    for (const s of sorted) {
      const diff = expected - s.completedAt;
      if (diff < DAY * 3) { streak++; expected = s.completedAt; }
      else break;
    }
    return streak;
  }

  return (
    <div style={{ padding: "16px", paddingBottom: 80 }}>

      {/* Header */}
      <div style={{
        background: T_DK, borderRadius: 16, padding: "20px 18px", marginBottom: 16,
      }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#E1F5EE", marginBottom: 4 }}>
          Your Workout
        </div>
        <div style={{ fontSize: 13, color: "#9FE1CB", lineHeight: 1.5 }}>
          V-shape · Bigger arms · Leaner body
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
          {[
            { label: "Sessions done", value: completedCount },
            { label: "Week", value: programmeComplete ? "Done" : weekNum },
            { label: "Streak", value: getStreak() },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 8px", textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#fff" }}>{s.value}</div>
              <div style={{ fontSize: 10, color: "#9FE1CB", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Programme progress bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#555" }}>12-week programme</span>
          <span style={{ fontSize: 12, color: T, fontWeight: 600 }}>{completedCount}/{totalSessions}</span>
        </div>
        <div style={{ height: 8, background: "#F0F0EC", borderRadius: 99 }}>
          <div style={{
            height: "100%", borderRadius: 99, background: T,
            width: `${(completedCount / totalSessions) * 100}%`,
            transition: "width 0.5s",
          }}/>
        </div>
      </div>

      {/* Next session card */}
      {!programmeComplete ? (
        <div style={{
          background: acc.bg, border: `1.5px solid ${acc.color}40`,
          borderLeft: `4px solid ${acc.color}`,
          borderRadius: 16, padding: "16px", marginBottom: 16,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: acc.dark, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
            Up next — Week {weekNum}
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: acc.dark, marginBottom: 4 }}>
            {nextWorkout.label}
          </div>
          <div style={{ fontSize: 13, color: acc.dark, opacity: 0.7, marginBottom: 14 }}>
            {nextWorkout.subtitle}
          </div>
          <div style={{ fontSize: 12, color: acc.dark, opacity: 0.6, marginBottom: 14, lineHeight: 1.5 }}>
            {nextWorkout.exercises.length} exercises · {nextWorkout.exercises.reduce((a,e)=>a+e.sets,0)} sets
          </div>
          <button onClick={() => onStartSession(nextKey)} style={{
            width: "100%", padding: "14px", borderRadius: 12,
            background: acc.color, color: "#fff", border: "none",
            fontSize: 16, fontWeight: 700, cursor: "pointer",
          }}>
            Start {nextWorkout.label}
          </button>
        </div>
      ) : (
        <div style={{
          background: T_LT, border: `1.5px solid ${T}`, borderRadius: 16,
          padding: 20, textAlign: "center", marginBottom: 16,
        }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: T_DK, marginBottom: 8 }}>
            12 weeks complete
          </div>
          <div style={{ fontSize: 14, color: "#0F6E56" }}>
            You finished the programme. Check your progress in the History tab.
          </div>
        </div>
      )}

      {/* This week's sessions */}
      <div style={{ fontSize: 12, fontWeight: 600, color: "#888", textTransform: "uppercase",
        letterSpacing: "0.07em", marginBottom: 10 }}>
        This week — Week {Math.min(weekNum, PROGRAMME_LENGTH)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
        {SESSION_ORDER.map((key, i) => {
          const sessionNum = (weekNum - 1) * 3 + i;
          const done = completedCount > sessionNum;
          const isCurrent = !programmeComplete && i === sessionInWeek;
          const a = ACC[key];
          return (
            <div key={key} style={{
              background: done ? a.bg : isCurrent ? a.bg : "#F5F5F2",
              border: `1px solid ${done ? a.color : isCurrent ? a.color + "80" : "#E0E0DA"}`,
              borderRadius: 10, padding: "12px 8px", textAlign: "center",
            }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: done ? a.dark : isCurrent ? a.color : "#888" }}>
                {done ? "✓" : key}
              </div>
              <div style={{ fontSize: 10, color: done ? a.dark : isCurrent ? a.color : "#888", marginTop: 4, opacity: 0.8 }}>
                {WORKOUTS[key].label.replace("Workout ", "W")}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cardio reminder */}
      <div style={{
        background: P_LT, borderLeft: `3px solid ${P_MID}`,
        borderRadius: 12, padding: "12px 14px",
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#26215C", marginBottom: 4 }}>
          Zone 2 cardio — rest days
        </div>
        <div style={{ fontSize: 12, color: "#3C3489", lineHeight: 1.6 }}>
          30–45 min stationary bike at conversational pace on Tuesday, Thursday, Saturday. This is what burns fat. Lifting builds the muscle — cardio reveals it.
        </div>
      </div>
    </div>
  );
}
