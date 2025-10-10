import React from "react";

const PollHistory = ({ history }) => {
  return (
    <div style={{ maxWidth: 800, margin: "40px auto", padding: 24 }}>
      <div style={{ fontWeight: 700, fontSize: 38, marginBottom: 32 }}>
        View <span style={{ color: "#7c3aed" }}>Poll History</span>
      </div>
      {history && history.length > 0 ? (
        (() => {
          // Filter out duplicate questions
          const uniquePolls = [];
          const seenQuestions = new Set();
          history.forEach(poll => {
            if (!seenQuestions.has(poll.question)) {
              uniquePolls.push(poll);
              seenQuestions.add(poll.question);
            }
          });
          return uniquePolls.map((poll, idx) => {
            // Find selected answers for this poll
            let answerList = [];
            if (poll.answers && poll.answers.length > 0) {
              answerList = poll.answers.map(a => {
                if (typeof a.option === 'number' && poll.options[a.option]) {
                  return poll.options[a.option];
                }
                return null;
              }).filter(Boolean);
            }
            // Find correct answers (teacher's answer)
            let correctList = [];
            if (poll.correct && Array.isArray(poll.correct)) {
              correctList = poll.correct
                .map((isCorrect, i) => isCorrect ? poll.options[i] : null)
                .filter(Boolean);
            }
            return (
              <div key={idx} style={{ marginBottom: 48 }}>
                <div style={{ fontWeight: 700, fontSize: 26, marginBottom: 12 }}>Question {idx + 1}</div>
                <div style={{ background: "linear-gradient(90deg, #444 0%, #888 100%)", color: "#fff", borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: "16px 24px", fontWeight: 700, fontSize: 20 }}>
                  {poll.question}
                </div>
                <div style={{ border: "2px solid #a78bfa", borderRadius: 12, borderTop: "none", padding: 24, background: "#fafafa" }}>
                  {poll.options.map((opt, i) => {
                    const counts = Array(poll.options.length).fill(0);
                    if (poll.answers) {
                      poll.answers.forEach(a => {
                        if (typeof a.option === "number" && a.option >= 0 && a.option < poll.options.length) {
                          counts[a.option]++;
                        }
                      });
                    }
                    const total = poll.answers ? poll.answers.length : 0;
                    const percent = total ? Math.round((counts[i] / total) * 100) : 0;
                    // Highlight correct answer bar
                    const isCorrect = poll.correct && poll.correct[i];
                    return (
                      <div key={i} style={{ marginBottom: 18 }}>
                        <div style={{ display: "flex", alignItems: "center", border: isCorrect ? '2.5px solid #6366f1' : '1.5px solid #a78bfa', borderRadius: 8, background: isCorrect ? '#ede9fe' : '#f5f5f5', position: "relative", height: 48 }}>
                          <div style={{ width: 32, height: 32, background: isCorrect ? '#6366f1' : '#7c3aed', color: "#fff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, marginLeft: 12, marginRight: 16 }}>{i + 1}</div>
                          <span style={{ fontWeight: 600, fontSize: 18 }}>{opt}</span>
                          <div style={{ position: "absolute", left: 80, top: 8, height: "32px", background: isCorrect ? '#6366f1' : '#7c3aed', borderRadius: 8, opacity: 0.7, width: `calc(${percent}% - 100px)`, zIndex: 0, maxWidth: "calc(100% - 100px)", minWidth: percent > 0 ? "40px" : "0" }} />
                          <span style={{ position: "absolute", right: 18, fontWeight: 700, fontSize: 18, color: "#222", zIndex: 1 }}>{percent}%</span>
                        </div>
                      </div>
                    );
                  })}
                  {correctList.length > 0 && (
                    <div style={{ marginTop: 12, fontWeight: 600, fontSize: 18, color: '#10b981' }}>
                      Correct Answer(s):&nbsp;
                      {correctList.join(', ')}
                    </div>
                  )}
                  {answerList.length > 0 && (
                    <div style={{ marginTop: 8, fontWeight: 600, fontSize: 18, color: '#6366f1' }}>
                      Answers:&nbsp;
                      {answerList.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            );
          });
        })()
      ) : (
        <div style={{ color: "#888", fontWeight: 500, fontSize: 22, textAlign: "center", marginTop: 48 }}>
          No poll history available.
        </div>
      )}
    </div>
  );
};

export default PollHistory;
