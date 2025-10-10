import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setRole } from './pollSlice';

const cardStyle = (selected) => ({
  flex: 1,
  background: '#fff',
  borderRadius: 16,
  boxShadow: '0 2px 16px #e0e0e0',
  padding: '32px 24px',
  margin: '0 12px',
  border: selected ? '3px solid #6366f1' : '1px solid #e0e0e0',
  cursor: 'pointer',
  transition: 'border 0.2s',
});

function RoleSelection({ onContinue }) {
  const [selected, setSelected] = useState('student');
  const dispatch = useDispatch();

  const handleContinue = () => {
    dispatch(setRole(selected));
    if (onContinue) onContinue();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f7f8fa' }}>
      <div style={{ marginBottom: 24 }}>
        <span style={{ background: '#6366f1', color: '#fff', borderRadius: 16, padding: '6px 18px', fontWeight: 600, fontSize: 16 }}>✦ Intervue Poll</span>
      </div>
      <h1 style={{ fontWeight: 700, fontSize: 40, marginBottom: 8, textAlign: 'center' }}>
        Welcome to the <span style={{ color: '#6366f1' }}>Live Polling System</span>
      </h1>
      <div style={{ color: '#888', fontSize: 20, marginBottom: 40, textAlign: 'center' }}>
        Please select the role that best describes you to begin using the live polling system
      </div>
      <div style={{ display: 'flex', width: 600, marginBottom: 40 }}>
        <div style={cardStyle(selected === 'student')} onClick={() => setSelected('student')}>
          <div style={{ fontWeight: 700, fontSize: 26, marginBottom: 8 }}>I’m a Student</div>
          <div style={{ color: '#444', fontSize: 17 }}>
            Lorem Ipsum is simply dummy text of the printing and typesetting industry
          </div>
        </div>
        <div style={cardStyle(selected === 'teacher')} onClick={() => setSelected('teacher')}>
          <div style={{ fontWeight: 700, fontSize: 26, marginBottom: 8 }}>I’m a Teacher</div>
          <div style={{ color: '#444', fontSize: 17 }}>
            Submit answers and view live poll results in real-time.
          </div>
        </div>
      </div>
      <button
        style={{ background: 'linear-gradient(90deg, #6366f1 0%, #7c3aed 100%)', color: '#fff', fontWeight: 600, border: 'none', borderRadius: 32, padding: '16px 64px', fontSize: 22, cursor: 'pointer', boxShadow: '0 2px 8px #e0e0e0' }}
        onClick={handleContinue}
      >
        Continue
      </button>
    </div>
  );
}

export default RoleSelection;
