import React, { useState, useEffect } from 'react';
import PollHistory from './PollHistory';
import { useDispatch, useSelector } from 'react-redux';
import socket from './socket';
import { setPoll, setParticipants, addChat, setBuffer, addPollHistory } from './pollSlice';

function StudentDashboard({ studentName }) {
  const dispatch = useDispatch();
  const poll = useSelector(state => state.poll.poll);
  const pollHistory = useSelector(state => state.poll.pollHistory || []);
  const chat = useSelector(state => state.poll.chat);
  const participants = useSelector(state => state.poll.participants);
  const buffer = useSelector(state => state.poll.buffer);
  const [showHistory, setShowHistory] = useState(false);
  const [selected, setSelected] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [kicked, setKicked] = useState(false);

  useEffect(() => {
    socket.on('poll', data => {
      dispatch(setPoll(data));
      dispatch(addPollHistory(data));
    });
    socket.on('participants', data => dispatch(setParticipants(data)));
    socket.on('chat', data => dispatch(addChat(data[data.length-1])));
    socket.on('kicked', () => setKicked(true));
    socket.emit('join', { name: studentName, role: 'student' });
    return () => {
      socket.off('poll');
      socket.off('participants');
      socket.off('chat');
      socket.off('kicked');
    };
  }, [dispatch, studentName]);

  // Track last poll id to avoid repeated answering
  const [lastPollId, setLastPollId] = useState(null);
  useEffect(() => {
    if (poll && poll.question && poll.question !== lastPollId) {
      setLastPollId(poll.question);
      setShowResults(false);
      setSelected(null);
    }
  }, [poll]);

  const handleSendChat = () => {
    if (chatMsg.trim()) {
      socket.emit('send_chat', { sender: studentName, text: chatMsg });
      setChatMsg('');
    }
  };

  // Timer logic
  const [timeLeft, setTimeLeft] = useState(poll && poll.timer ? poll.timer : 0);
  const [answeredPolls, setAnsweredPolls] = useState([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (poll && poll.timer) {
      setTimeLeft(poll.timer);
      const interval = setInterval(() => {
        setTimeLeft(t => t > 0 ? t - 1 : 0);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [poll]);

  // When poll changes, reset answer/result state
  useEffect(() => {
    setSelected(null);
    setShowResults(false);
  }, [poll]);

  // Calculate poll results
  const getResults = () => {
    if (!poll || !poll.answers || poll.answers.length === 0) return Array(poll.options.length).fill(0);
    const counts = Array(poll.options.length).fill(0);
    poll.answers.forEach(a => {
      if (typeof a.option === 'number' && a.option >= 0 && a.option < poll.options.length) {
        counts[a.option]++;
      }
    });
    const total = poll.answers.length;
    return counts.map(c => total ? Math.round((c/total)*100) : 0);
  };

  // Only allow answer if not already answered for this poll
  const handleAnswer = () => {
    if (selected !== null && !showResults) {
      dispatch(setBuffer(true));
      setTimeout(() => {
        socket.emit('answer_poll', { option: selected, name: studentName });
        dispatch(setBuffer(false));
        setShowResults(true);
        setAnsweredPolls(prev => [...prev, { ...poll, selected }]);
      }, 1200);
    }
  };

  // Show Figma-matching kicked message
  if (kicked) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
        <div style={{ marginBottom: 24 }}>
          <span style={{ background: '#7c3aed', color: '#fff', borderRadius: 16, padding: '8px 28px', fontWeight: 600, fontSize: 18, boxShadow: '0 2px 8px #e0e0e0' }}>✦ Intervue Poll</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: 48, marginBottom: 16, textAlign: 'center' }}>You’ve been Kicked out !</div>
        <div style={{ color: '#888', fontWeight: 500, fontSize: 22, textAlign: 'center', maxWidth: 600, lineHeight: 1.3 }}>
          Looks like the teacher had removed you from the poll system. Please<br />Try again sometime.
        </div>
      </div>
    );
  }

  return (
    <div className="student-dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
      {/* Show previous answered polls below */}
      {answeredPolls.map((ap, idx) => (
        <div key={idx} style={{ width: 600, marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 28 }}>Question {idx+1}</div>
          </div>
          <div style={{ background: 'linear-gradient(90deg, #444 0%, #888 100%)', color: '#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: '16px 24px', fontWeight: 700, fontSize: 20 }}>
            {ap.question}
          </div>
          <div style={{ border: '2px solid #a78bfa', borderRadius: 12, borderTop: 'none', padding: 24, background: '#fafafa' }}>
            {ap.options.map((opt, i) => {
              // Calculate results for this answered poll
              const counts = Array(ap.options.length).fill(0);
              if (ap.answers) {
                ap.answers.forEach(a => {
                  if (typeof a.option === 'number' && a.option >= 0 && a.option < ap.options.length) {
                    counts[a.option]++;
                  }
                });
              }
              const total = ap.answers ? ap.answers.length : 0;
              const percent = total ? Math.round((counts[i]/total)*100) : 0;
              return (
                <div key={i} style={{ marginBottom: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #a78bfa', borderRadius: 8, background: '#f5f5f5', position: 'relative', height: 48 }}>
                    <div style={{ width: 32, height: 32, background: '#7c3aed', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, marginLeft: 12, marginRight: 16 }}>{i+1}</div>
                    <span style={{ fontWeight: 600, fontSize: 18 }}>{opt}</span>
                    <div style={{ position: 'absolute', left: 80, top: 8, height: '32px', background: '#7c3aed', borderRadius: 8, opacity: 0.7, width: `calc(${percent}% - 100px)`, zIndex: 0, maxWidth: 'calc(100% - 100px)', minWidth: percent > 0 ? '40px' : '0' }} />
                    <span style={{ position: 'absolute', right: 18, fontWeight: 700, fontSize: 18, color: '#222', zIndex: 1 }}>{percent}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Main poll area */}

        {/* Main poll area */}
        {(!poll || showResults || answeredPolls.some(ap => ap.question === poll?.question)) ? (
          <>
            <div style={{ marginBottom: 24 }}>
              <span style={{ background: '#6366f1', color: '#fff', borderRadius: 16, padding: '6px 18px', fontWeight: 600, fontSize: 16 }}>✦ Intervue Poll</span>
            </div>
            {poll && showResults ? (
              <div style={{ width: 600 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 28 }}>Question {answeredPolls.length+1}</div>
                  <div style={{ marginLeft: 24, display: 'flex', alignItems: 'center', fontWeight: 600, fontSize: 18 }}>
                    <span style={{ marginRight: 6 }}>⏱</span>
                    <span style={{ color: timeLeft <= 10 ? '#ef4444' : '#222', fontWeight: 700 }}>00:{String(timeLeft).padStart(2, '0')}</span>
                  </div>
                </div>
                <div style={{ background: 'linear-gradient(90deg, #444 0%, #888 100%)', color: '#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: '16px 24px', fontWeight: 700, fontSize: 20 }}>
                  {poll.question}
                </div>
                <div style={{ border: '2px solid #a78bfa', borderRadius: 12, borderTop: 'none', padding: 24, background: '#fafafa' }}>
                  {poll.options.map((opt, idx) => {
                    const results = getResults();
                    return (
                      <div key={idx} style={{ marginBottom: 18 }}>
                        <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #a78bfa', borderRadius: 8, background: '#f5f5f5', position: 'relative', height: 48 }}>
                          <div style={{ width: 32, height: 32, background: '#7c3aed', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, marginLeft: 12, marginRight: 16 }}>{idx+1}</div>
                          <span style={{ fontWeight: 600, fontSize: 18 }}>{opt}</span>
                          <div style={{ position: 'absolute', left: 80, top: 8, height: '32px', background: '#7c3aed', borderRadius: 8, opacity: 0.7, width: `calc(${results[idx]}% - 100px)`, zIndex: 0, maxWidth: 'calc(100% - 100px)', minWidth: results[idx] > 0 ? '40px' : '0' }} />
                          <span style={{ position: 'absolute', right: 18, fontWeight: 700, fontSize: 18, color: '#222', zIndex: 1 }}>{results[idx]}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ fontWeight: 700, fontSize: 24, marginTop: 32, textAlign: 'center' }}>Wait for the teacher to ask a new question..</div>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 60 }}>
                    <div style={{ width: 48, height: 48, border: '6px solid #7c3aed', borderTop: '6px solid #e0e0e0', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 32, marginBottom: 8, textAlign: 'center' }}>Wait for the teacher to ask a new question...</div>
                </div>
              </>
            )}
          </>
        ) : (
          <div style={{ width: 600 }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 28 }}>Question {answeredPolls.length+1}</div>
              <div style={{ marginLeft: 24, display: 'flex', alignItems: 'center', fontWeight: 600, fontSize: 18 }}>
                <span style={{ marginRight: 6 }}>⏱</span>
                <span style={{ color: timeLeft <= 10 ? '#ef4444' : '#222', fontWeight: 700 }}>00:{String(timeLeft).padStart(2, '0')}</span>
              </div>
            </div>
            <div style={{ background: 'linear-gradient(90deg, #444 0%, #888 100%)', color: '#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: '16px 24px', fontWeight: 700, fontSize: 20 }}>
              {poll.question}
            </div>
            <div style={{ border: '2px solid #a78bfa', borderRadius: 12, borderTop: 'none', padding: 24, background: '#fafafa' }}>
              {poll.options.map((opt, idx) => (
                <div key={idx} style={{ marginBottom: 18 }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', border: selected === idx ? '2px solid #7c3aed' : '1px solid #e0e0e0', borderRadius: 8, background: selected === idx ? '#ede9fe' : '#f5f5f5', padding: '12px 18px', fontWeight: selected === idx ? 700 : 500, fontSize: 18 }}>
                    <div style={{ width: 32, height: 32, background: selected === idx ? '#7c3aed' : '#e0e0e0', color: selected === idx ? '#fff' : '#888', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, marginRight: 16 }}>{idx+1}</div>
                    <input
                      type="radio"
                      name="poll"
                      checked={selected === idx}
                      onChange={() => setSelected(idx)}
                      style={{ marginRight: 12, accentColor: '#7c3aed' }}
                    />
                    <span>{opt}</span>
                  </label>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  style={{ background: 'linear-gradient(90deg, #6366f1 0%, #7c3aed 100%)', color: '#fff', fontWeight: 600, border: 'none', borderRadius: 32, padding: '16px 64px', fontSize: 22, cursor: 'pointer', boxShadow: '0 2px 8px #e0e0e0' }}
                  onClick={handleAnswer}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

      {buffer && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 24 }}>
          <div style={{ width: 32, height: 32, border: '4px solid #6366f1', borderTop: '4px solid #e0e0e0', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      <button
        style={{ position: 'fixed', top: 32, right: 32, background: '#a78bfa', color: '#fff', borderRadius: 32, padding: '12px 36px', fontWeight: 600, fontSize: 22, border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px #e0e0e0', display: 'flex', alignItems: 'center', gap: 10 }}
        onClick={() => setShowHistory(true)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ marginRight: 10 }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
        View Poll history
      </button>
      <button
        style={{ position: 'fixed', bottom: 32, right: 32, background: '#6366f1', color: '#fff', borderRadius: '50%', width: 56, height: 56, border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        onClick={() => setShowChat(true)}
        aria-label="Open chat"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 11h8M8 15h6"/></svg>
      </button>

      {showChat && (
        <div style={{ position: 'fixed', bottom: 100, right: 32, width: 380, height: 440, background: '#fff', borderRadius: 16, boxShadow: '0 2px 16px #e0e0e0', display: 'flex', flexDirection: 'column', zIndex: 100 }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
            <div
              style={{ flex: 1, padding: 16, fontWeight: 600, fontSize: 18, cursor: 'pointer', borderBottom: '3px solid', borderColor: showChat === 'chat' || showChat === true ? '#a78bfa' : 'transparent', textAlign: 'center' }}
              onClick={() => setShowChat('chat')}
            >Chat</div>
            <div
              style={{ flex: 1, padding: 16, fontWeight: 600, fontSize: 18, cursor: 'pointer', borderBottom: '3px solid', borderColor: showChat === 'participants' ? '#a78bfa' : 'transparent', textAlign: 'center' }}
              onClick={() => setShowChat('participants')}
            >Participants</div>
          </div>
          {showChat === 'participants' ? (
            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12, color: '#888' }}>Name</div>
              {participants.filter(p => p.role === 'student').map((p, idx) => (
                <div key={idx} style={{ fontWeight: 700, fontSize: 17, marginBottom: 10 }}>{p.name}</div>
              ))}
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
              {chat.map((msg, idx) => (
                <div key={idx} style={{ marginBottom: 12, textAlign: msg.sender === studentName ? 'right' : 'left' }}>
                  <span style={{ display: 'inline-block', background: msg.sender === studentName ? '#6366f1' : '#222', color: msg.sender === studentName ? '#fff' : '#fff', borderRadius: 12, padding: '8px 16px', fontSize: 15, maxWidth: '80%' }}>
                    <b>{msg.sender}:</b> {msg.text}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', padding: 12, borderTop: '1px solid #e0e0e0' }}>
            {showChat === 'chat' || showChat === true ? (
              <>
                <input
                  style={{ flex: 1, padding: 8, fontSize: 15, borderRadius: 8, border: '1px solid #e0e0e0' }}
                  placeholder="Type a message..."
                  value={chatMsg}
                  onChange={e => setChatMsg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                />
                <button style={{ marginLeft: 8, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, cursor: 'pointer' }} onClick={handleSendChat}>Send</button>
                <button style={{ marginLeft: 8, background: '#e0e0e0', color: '#222', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 600, cursor: 'pointer' }} onClick={() => setShowChat(false)}>Close</button>
              </>
            ) : (
              <button style={{ marginLeft: 'auto', background: '#e0e0e0', color: '#222', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, fontSize: 16, cursor: 'pointer' }} onClick={() => setShowChat(false)}>Close</button>
            )}
          </div>
        </div>
      )}
      {showHistory && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(255,255,255,0.98)', zIndex: 200, overflowY: 'auto' }}>
          <div style={{ position: 'absolute', top: 32, right: 32 }}>
            <button style={{ background: '#e0e0e0', color: '#222', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, fontSize: 18, cursor: 'pointer' }} onClick={() => setShowHistory(false)}>Close</button>
          </div>
          <div style={{ marginTop: 80 }}>
            <PollHistory history={pollHistory} />
          </div>
        </div>
      )}
    </div>
   );
  }
  export default StudentDashboard;
