import React, {useEffect, useState} from 'react';
import JobList from './components/JobList';
import ApplyForm from './components/ApplyForm';
import AdminDashboard from './components/AdminDashboard';

const API = process.env.REACT_APP_API || 'http://localhost:4000';

export default function App(){
  const [view, setView] = useState('home');
  return (
    <div className="container">
      <div className="header">
        <h2>Recruitment Application Tracker</h2>
        <div className="flex">
          <button className="button" onClick={()=>setView('home')}>Home</button>
          <button className="button" onClick={()=>setView('apply')}>Apply</button>
          <button className="button" onClick={()=>setView('admin')}>Admin</button>
        </div>
      </div>

      {view==='home' && <JobList api={API} />}
      {view==='apply' && <ApplyForm api={API} />}
      {view==='admin' && <AdminDashboard api={API} />}
    </div>
  );
}
