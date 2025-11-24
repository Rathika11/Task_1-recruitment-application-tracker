import React, { useEffect, useState } from "react";

export default function AdminDashboard({ api }) {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
    fetchApps();
  }, []);

  function fetchJobs() {
    fetch(api + "/jobs")
      .then((r) => r.json())
      .then(setJobs);
  }

  function fetchApps() {
    fetch(api + "/applications")
      .then((r) => r.json())
      .then(setApplications);
  }

  function updateStatus(id, status) {
    fetch(api + "/applications/" + id + "/status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then(() => fetchApps());
  }

  return (
    <div className="card">
      <h3 style={{ color: "#58a6ff", marginBottom: "10px" }}>
        Admin Dashboard
      </h3>
      <div className="small" style={{ color: "#8b949e" }}>
        Manage all applications
      </div>

      <div style={{ marginTop: "20px" }}>
        {applications.map((a) => (
          <div key={a.id} className="card" style={{ marginBottom: "18px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              {/* LEFT SECTION */}
              <div>
                <strong style={{ fontSize: "18px", color: "#ddd" }}>
                  {a.name}
                </strong>
                <div className="small" style={{ color: "#8b949e" }}>
                  applied for
                </div>
                <div style={{ color: "#c9d1d9", fontWeight: 500 }}>
                  {jobs.find((j) => j.id === a.job_id)?.title || "—"}
                </div>
              </div>

              {/* RIGHT SECTION */}
              <div style={{ textAlign: "right" }}>
                <div
                  className="status"
                  style={{
                    padding: "3px 10px",
                    borderRadius: "8px",
                    background: "#21262d",
                    border: "1px solid #30363d",
                    color: "#58a6ff",
                    display: "inline-block",
                    marginBottom: "6px",
                  }}
                >
                  {a.status}
                </div>

                <div className="small" style={{ color: "#8b949e" }}>
                  {new Date(a.created_at).toLocaleString()}
                </div>

                {a.cv_filename && (
                  <div style={{ marginTop: 6 }}>
                    <a
                      href={api + "/uploads/" + a.cv_filename}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#58a6ff" }}
                    >
                      Download CV
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div
              style={{
                marginTop: "10px",
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button
                className="button"
                style={{ background: "#238636" }}
                onClick={() => updateStatus(a.id, "Reviewed")}
              >
                Reviewed
              </button>

              <button
                className="button"
                style={{ background: "#1f6feb" }}
                onClick={() => updateStatus(a.id, "Shortlisted")}
              >
                Shortlist
              </button>

              <button
                className="button"
                style={{ background: "#da3633" }}
                onClick={() => updateStatus(a.id, "Rejected")}
              >
                Reject
              </button>
            </div>
          </div>
        ))}

        {applications.length === 0 && (
          <div className="small" style={{ color: "#8b949e" }}>
            No applications yet.
          </div>
        )}
      </div>
    </div>
  );
}
