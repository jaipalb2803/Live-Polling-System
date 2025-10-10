import React, { useState } from 'react';

function StudentIntro({ onContinue }) {
  const [name, setName] = useState('');

  const handleContinue = () => {
    if (name.trim() && onContinue) {
      onContinue(name.trim());
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f7f8fa' }}>
      <div style={{ marginBottom: 24 }}>
        <span style={{ background: '#6366f1', color: '#fff', borderRadius: 16, padding: '6px 18px', fontWeight: 600, fontSize: 16 }}>✦ Intervue Poll</span>
      </div>
      <h1 style={{ fontWeight: 700, fontSize: 40, marginBottom: 8, textAlign: 'center' }}>
        Let’s <span style={{ color: '#6366f1' }}>Get Started</span>
      </h1>
      <div style={{ color: '#888', fontSize: 20, marginBottom: 40, textAlign: 'center' }}>
        If you’re a student, you’ll be able to <b>submit your answers</b>, participate in live polls, and see how your responses compare with your classmates
      </div>
      <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 12, textAlign: 'left', width: 400 }}>Enter your Name</div>
      <input
        style={{ width: 400, fontSize: 20, borderRadius: 8, border: 'none', background: '#f5f5f5', padding: '14px 18px', marginBottom: 40 }}
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Enter your name"
      />
      <button
        style={{ background: 'linear-gradient(90deg, #6366f1 0%, #7c3aed 100%)', color: '#fff', fontWeight: 600, border: 'none', borderRadius: 32, padding: '16px 64px', fontSize: 22, cursor: 'pointer', boxShadow: '0 2px 8px #e0e0e0' }}
        onClick={handleContinue}
      >
        Continue
      </button>
    </div>
  );
}

export default StudentIntro;
