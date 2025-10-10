

import React, { useState, useEffect } from 'react';
import PollHistory from './PollHistory';
import { useDispatch, useSelector } from 'react-redux';
import socket from './socket';
import { setPoll, setParticipants, addChat, addPollHistory } from './pollSlice';

function TeacherDashboard() {
  const dispatch = useDispatch();
  const poll = useSelector(state => state.poll.poll);
  const pollHistory = useSelector(state => state.poll.pollHistory || []);
  const participants = useSelector(state => state.poll.participants);
  const chat = useSelector(state => state.poll.chat);
  const [showHistory, setShowHistory] = useState(false);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [correct, setCorrect] = useState([false, false]);
  const [showChat, setShowChat] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    socket.on('poll', data => {
      dispatch(setPoll(data));
      dispatch(addPollHistory(data));
    });
    socket.on('participants', data => dispatch(setParticipants(data)));
    socket.on('chat', data => dispatch(addChat(data[data.length-1])));
    socket.emit('join', { name: 'Teacher', role: 'teacher' });
    return () => {
      socket.off('poll');
      socket.off('participants');
      socket.off('chat');
    };
  }, [dispatch]);

  const handleCreatePoll = () => {
    if (question && options.every(opt => opt)) {
      socket.emit('create_poll', {
        question,
        options,
        correct,
        timer,
        answers: [],
      });
      setQuestion('');
      setOptions(['', '']);
      setCorrect([false, false]);
    }
  };

  const handleKick = (id) => {
    socket.emit('kick', id);
  };

  const handleSendChat = () => {
    if (chatMsg.trim()) {
      socket.emit('send_chat', { sender: 'Teacher', text: chatMsg });
      setChatMsg('');
    }
  };

  const handleOptionChange = (idx, value) => {
    const newOpts = [...options];
    newOpts[idx] = value;
    setOptions(newOpts);
  };

  const handleCorrectChange = (idx, val) => {
    const newCorrect = [...correct];
    newCorrect[idx] = val;
    setCorrect(newCorrect);
  };

  const handleAddOption = () => {
    setOptions([...options, '']);
    setCorrect([...correct, false]);
  };

  return (
    <div style={{ maxWidth: 700, margin: 'auto', background: '#fff', borderRadius: 16, boxShadow: '0 2px 16px #e0e0e0', padding: 40 }}>
      <div style={{ marginBottom: 24 }}>
        <span style={{ background: '#6366f1', color: '#fff', borderRadius: 16, padding: '6px 18px', fontWeight: 600, fontSize: 16 }}>✦ Intervue Poll</span>
      </div>
      <h1 style={{ fontWeight: 700, fontSize: 36, marginBottom: 8 }}>
        Let’s <span style={{ color: '#6366f1' }}>Get Started</span>
      </h1>
      <div style={{ color: '#888', fontSize: 18, marginBottom: 32 }}>
        you’ll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
      </div>
      <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 12 }}>Enter your question</div>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
        <textarea
          style={{ width: '100%', minHeight: 80, fontSize: 18, borderRadius: 12, border: 'none', background: '#f5f5f5', padding: 16, resize: 'none', marginRight: 16 }}
          maxLength={100}
          value={question}
          onChange={e => setQuestion(e.target.value)}
        />
        <select value={timer} onChange={e => setTimer(Number(e.target.value))} style={{ fontSize: 16, borderRadius: 8, border: '1px solid #e0e0e0', padding: '8px 16px', background: '#f5f5f5', fontWeight: 600 }}>
          <option value={30}>30 seconds</option>
          <option value={60}>60 seconds</option>
          <option value={90}>90 seconds</option>
        </select>
      </div>
      <div style={{ textAlign: 'right', color: '#888', fontSize: 15, marginBottom: 24 }}>{question.length}/100</div>
      <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 12 }}>Edit Options</div>
      <div style={{ display: 'flex', fontWeight: 600, fontSize: 17, marginBottom: 8 }}>
        <div style={{ flex: 1 }}> </div>
        <div style={{ width: 120, textAlign: 'center' }}>Is it Correct?</div>
      </div>
      {options.map((opt, idx) => (
        <div key={idx} style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ width: 32, height: 32, background: '#ede9fe', color: '#7c3aed', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, marginRight: 12 }}>{idx+1}</div>
          <input
            style={{ flex: 1, fontSize: 17, borderRadius: 8, border: 'none', background: '#f5f5f5', padding: '10px 16px', marginRight: 16 }}
            value={opt}
            onChange={e => handleOptionChange(idx, e.target.value)}
          />
          <div style={{ width: 120, display: 'flex', justifyContent: 'center', gap: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', fontWeight: 500, fontSize: 16, color: '#7c3aed' }}>
              <input type="radio" checked={correct[idx] === true} onChange={() => handleCorrectChange(idx, true)} style={{ accentColor: '#7c3aed', marginRight: 6 }} /> Yes
            </label>
            <label style={{ display: 'flex', alignItems: 'center', fontWeight: 500, fontSize: 16, color: '#888' }}>
              <input type="radio" checked={correct[idx] === false} onChange={() => handleCorrectChange(idx, false)} style={{ accentColor: '#888', marginRight: 6 }} /> No
            </label>
          </div>
        </div>
      ))}
      <button onClick={handleAddOption} style={{ background: 'none', border: '1.5px solid #7c3aed', color: '#7c3aed', borderRadius: 8, padding: '8px 18px', fontWeight: 600, fontSize: 16, marginBottom: 24, cursor: 'pointer' }}>+ Add More option</button>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          style={{ background: 'linear-gradient(90deg, #6366f1 0%, #7c3aed 100%)', color: '#fff', fontWeight: 600, border: 'none', borderRadius: 32, padding: '16px 64px', fontSize: 22, cursor: 'pointer', boxShadow: '0 2px 8px #e0e0e0' }}
          onClick={handleCreatePoll}
        >
          Ask Question
        </button>
      </div>

      {/* ...existing code... */}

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
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12, color: '#888', display: 'flex', justifyContent: 'space-between' }}>
                <span>Name</span>
                <span>Action</span>
              </div>
              {participants.filter(p => p.role === 'student').map((p, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: 17, flex: 1 }}>{p.name}</span>
                  <button style={{ background: 'none', color: '#2563eb', border: 'none', fontWeight: 600, fontSize: 16, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => handleKick(p.id)}>Kick out</button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
              {chat.map((msg, idx) => (
                <div key={idx} style={{ marginBottom: 12, textAlign: msg.sender === 'Teacher' ? 'right' : 'left' }}>
                  <span style={{ display: 'inline-block', background: msg.sender === 'Teacher' ? '#6366f1' : '#222', color: msg.sender === 'Teacher' ? '#fff' : '#fff', borderRadius: 12, padding: '8px 16px', fontSize: 15, maxWidth: '80%' }}>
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

export default TeacherDashboard;
