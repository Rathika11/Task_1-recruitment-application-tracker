import React, {useEffect, useState} from 'react';

export default function ApplyForm({api}){
  const [jobs,setJobs] = useState([]);
  const [jobId,setJobId] = useState('');
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [phone,setPhone] = useState('');
  const [cv,setCv] = useState(null);
  const [msg,setMsg] = useState('');

  useEffect(() => {
    fetch(api + '/jobs')
      .then(r => r.json())
      .then(data => {
        setJobs(data);
        if (data[0]) setJobId(data[0].id);
      });
  }, []); // FIXED
  

  function submit(e){
    e.preventDefault();
    if(!jobId || !name || !email) return alert('job, name and email required');

    const fd = new FormData();
    fd.append('job_id', jobId);
    fd.append('name', name);
    fd.append('email', email);
    fd.append('phone', phone);
    if(cv) fd.append('cv', cv);

    fetch(api + '/applications', { method:'POST', body: fd })
      .then(r => r.json())
      .then(j=>{
        setMsg('Application submitted!');
        setName('');
        setEmail('');
        setPhone('');
        setCv(null);
      })
      .catch(err => {
        console.error(err);
        alert('Error');
      });
  }

  return (<div className="card">

      <h3>Apply for a Job</h3>
      <form onSubmit={submit}>
        <div className="form-row">
          <label>Job</label>
          <select value={jobId} onChange={e=>setJobId(e.target.value)}>
            {jobs.map(j=> <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </div>

        <div className="form-row"><label>Name</label>
          <input value={name} onChange={e=>setName(e.target.value)} />
        </div>

        <div className="form-row"><label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} />
        </div>

        <div className="form-row"><label>Phone</label>
          <input value={phone} onChange={e=>setPhone(e.target.value)} />
        </div>

        <div className="form-row">
          <label>Upload CV (pdf/doc)</label>
          <input type="file" onChange={e=>setCv(e.target.files[0])} />
        </div>

        <button className="button" type="submit">Submit Application</button>
      </form>

      {msg && <div style={{marginTop:8,color:'green'}}>{msg}</div>}
    </div>
  );
}
