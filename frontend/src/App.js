import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import TeacherDashboard from './TeacherDashboard';
import StudentDashboard from './StudentDashboard';
import RoleSelection from './RoleSelection';
import StudentIntro from './StudentIntro';
import './App.css';

function App() {
  const role = useSelector(state => state.poll.role);
  const [selected, setSelected] = useState(false);
  const [studentName, setStudentName] = useState('');

  if (!selected) {
    return <RoleSelection onContinue={() => setSelected(true)} />;
  }

  if (role === 'student' && !studentName) {
    return <StudentIntro onContinue={name => setStudentName(name)} />;
  }

  return (
    <div className="app-container">
      {role === 'teacher' ? <TeacherDashboard /> : <StudentDashboard studentName={studentName} />}
    </div>
  );
}

export default App;
