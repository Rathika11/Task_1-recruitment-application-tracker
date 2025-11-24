import React, { useEffect, useState } from "react";

export default function JobList({ api }) {
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  useEffect(() => {
    fetchJobs();
  }, []);

  function fetchJobs() {
    fetch(api + "/jobs")
      .then((r) => r.json())
      .then(setJobs)
      .catch(console.error);
  }

  function createJob() {
    if (!title) return alert("Title required");

    fetch(api + "/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: desc }),
    })
      .then((r) => r.json())
      .then(() => {
        setTitle("");
        setDesc("");
        fetchJobs();
      });
  }

  return (
    <div className="card">
      <h3 style={{ color: "#58a6ff", marginBottom: "20px" }}>Available Jobs</h3>

      {/* CREATE JOB FORM */}
      <div className="card" style={{ padding: "15px", marginBottom: "20px" }}>
        <div className="form-row">
          <label>Job Title</label>
          <input
            placeholder="Job title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Description</label>
          <textarea
            placeholder="Job description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="textarea"
          />
        </div>

        <button className="button" onClick={createJob}>
          Post Job
        </button>
      </div>

      {/* JOB LIST */}
      {jobs.length === 0 && (
        <div style={{ color: "#8b949e", textAlign: "center" }}>
          No jobs yet. Create one above.
        </div>
      )}

      {jobs.map((j) => (
        <div key={j.id} className="card" style={{ marginBottom: "15px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "6px",
            }}
          >
            <strong style={{ fontSize: "18px" }}>{j.title}</strong>
            <span className="small" style={{ color: "#8b949e" }}>
              {new Date(j.created_at).toLocaleString()}
            </span>
          </div>

          <div style={{ color: "#c9d1d9" }}>{j.description}</div>
        </div>
      ))}
    </div>
  );
}
