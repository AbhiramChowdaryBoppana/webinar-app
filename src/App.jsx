import React, { useEffect, useMemo, useState } from "react";

export default function App() {
  const initialWebinars = [
    { id: 1, title: "Introduction to Machine Learning", description: "Learn the fundamentals of machine learning and its applications", speaker: "Dr. Sarah Johnson", speakerBio: "AI researcher with 10+ years experience", date: "2025-11-15", time: "14:00", duration: 120, category: "Technology", status: "upcoming", registeredUsers: 45, materials: [] },
    { id: 2, title: "Web Development Best Practices", description: "Master modern web development techniques and frameworks", speaker: "Prof. John Smith", speakerBio: "Full-stack developer and educator", date: "2025-11-20", time: "10:00", duration: 90, category: "Web Development", status: "upcoming", registeredUsers: 32, materials: [] },
    { id: 3, title: "Data Science Fundamentals", description: "Explore data analysis, visualization, and interpretation", speaker: "Dr. Emily Chen", speakerBio: "Data scientist with Fortune 500 experience", date: "2025-11-10", time: "16:00", duration: 100, category: "Data Science", status: "upcoming", registeredUsers: 58, materials: [] },
    { id: 4, title: "Cybersecurity Essentials", description: "Understand security threats and defensive strategies", speaker: "Mr. Alex Rodriguez", speakerBio: "Cybersecurity expert and certified trainer", date: "2025-11-25", time: "15:00", duration: 110, category: "Security", status: "upcoming", registeredUsers: 27, materials: [] },
    { id: 5, title: "Cloud Computing Basics", description: "Introduction to AWS, Azure, and Google Cloud platforms", speaker: "Ms. Lisa Wang", speakerBio: "Cloud architect and DevOps specialist", date: "2025-11-12", time: "11:00", duration: 95, category: "Cloud", status: "upcoming", registeredUsers: 41, materials: [] }
  ];

  const [webinars, setWebinars] = useState(() => {
    const stored = localStorage.getItem("webinars_v1");
    return stored ? JSON.parse(stored) : initialWebinars;
  });

  const adminAccounts = useMemo(() => ({ "123": "123", admin: "password" }), []);
  const userAccounts = useMemo(() => ({ "2400080163": "123", user1: "password" }), []);

  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState("roleSelection");
  const [userRegistrations, setUserRegistrations] = useState(() => {
    const s = localStorage.getItem("userRegs_v1");
    return s ? JSON.parse(s) : [];
  });

  const [filter, setFilter] = useState({ q: "", category: "" });
  const [modals, setModals] = useState({ register: false, details: false });
  const [activeWebinarId, setActiveWebinarId] = useState(null);

  useEffect(() => {
    localStorage.setItem("webinars_v1", JSON.stringify(webinars));
  }, [webinars]);

  useEffect(() => {
    localStorage.setItem("userRegs_v1", JSON.stringify(userRegistrations));
  }, [userRegistrations]);

  function resetToRoleSelection() {
    setCurrentUser(null);
    setPage("roleSelection");
    setUserRegistrations([]);
    setModals({ register: false, details: false });
    setActiveWebinarId(null);
  }

  function loginAdmin(id, pwd) {
    if (adminAccounts[id] && adminAccounts[id] === pwd) {
      setCurrentUser({ type: "admin", id });
      setPage("adminDashboard");
    } else {
      alert("Invalid Admin ID or Password");
    }
  }

  function loginUser(id, pwd) {
    if (userAccounts[id] && userAccounts[id] === pwd) {
      setCurrentUser({ type: "user", id });
      setPage("userDashboard");
    } else alert("Invalid User ID or Password");
  }

  function addWebinar(webinar) {
    setWebinars(w => [...w, { ...webinar, id: Math.max(0, ...w.map(x => x.id)) + 1, registeredUsers: 0, status: "upcoming", materials: [] }]);
    alert("Webinar created successfully!");
  }

  function deleteWebinar(id) {
    if (confirm("Are you sure you want to delete this webinar?")) {
      setWebinars(w => w.filter(x => x.id !== id));
      alert("Webinar deleted successfully!");
    }
  }

  function openRegisterModal(id) {
    setActiveWebinarId(id);
    setModals(m => ({ ...m, register: true }));
  }

  function closeRegisterModal() {
    setModals(m => ({ ...m, register: false }));
    setActiveWebinarId(null);
  }

  function submitRegistration(reg) {
    setUserRegistrations(r => [...r, reg]);
    setWebinars(ws => ws.map(w => w.id === reg.webinarId ? { ...w, registeredUsers: w.registeredUsers + 1 } : w));
    closeRegisterModal();
    alert("Registration successful!");
  }

  function unregister(webinarId, email) {
    if (!confirm("Are you sure you want to unregister for this event?")) return;
    setUserRegistrations(r => r.filter(rr => !(rr.webinarId === webinarId && rr.email === email)));
    setWebinars(ws => ws.map(w => w.id === webinarId ? { ...w, registeredUsers: Math.max(0, w.registeredUsers - 1) } : w));
    alert("You have unregistered from the event.");
  }

  function viewDetails(id) {
    setActiveWebinarId(id);
    setModals(m => ({ ...m, details: true }));
  }

  function closeDetails() {
    setModals(m => ({ ...m, details: false }));
    setActiveWebinarId(null);
  }

  const filteredWebinars = webinars.filter(w => {
    const q = filter.q.trim().toLowerCase();
    const matchesQ = q === "" || w.title.toLowerCase().includes(q) || w.description.toLowerCase().includes(q);
    const matchesCat = filter.category === "" || w.category === filter.category;
    return matchesQ && matchesCat;
  });

  function Header() {
    return (
      <header className="header">
        <div className="containerHeader">
          <h1>🎓 Student Webinar Platform</h1>
          <div className="userInfo">{currentUser ? (currentUser.type === "admin" ? `👨‍💼 Admin: ${currentUser.id}` : `👤 User ID: ${currentUser.id}`) : ''}</div>
          <nav style={{ display: currentUser ? 'flex' : 'none' }}>
            <button className="btnPrev" onClick={() => setPage('roleSelection')}>Previous Page</button>
            <button className="btnPrev" onClick={resetToRoleSelection}>Logout</button>
          </nav>
        </div>
      </header>
    );
  }

  function RoleSelection() {
    return (
      <div className="centerCard">
        <h2>Select Your Role</h2>
        <div className="roleButtons">
          <button onClick={() => setPage('adminLogin')}>👨‍💼 Admin</button>
          <button onClick={() => setPage('userLogin')}>👤 User</button>
        </div>
      </div>
    );
  }

  function AdminLogin() {
    const [id, setId] = useState('');
    const [pwd, setPwd] = useState('');
    return (
      <div className="centerCard">
        <h2>Admin Login</h2>
        <div className="formGroup"><label>Admin ID:</label><input value={id} onChange={e => setId(e.target.value)} /></div>
        <div className="formGroup"><label>Password:</label><input type="password" value={pwd} onChange={e => setPwd(e.target.value)} /></div>
        <div className="btnRow">
          <button className="btnPrimary" onClick={() => loginAdmin(id, pwd)}>Login</button>
          <button onClick={() => setPage('roleSelection')}>Back</button>
        </div>
      </div>
    );
  }

  function UserLogin() {
    const [id, setId] = useState('');
    const [pwd, setPwd] = useState('');
    return (
      <div className="centerCard">
        <h2>User Login</h2>
        <div className="formGroup"><label>User ID:</label><input value={id} onChange={e => setId(e.target.value)} /></div>
        <div className="formGroup"><label>Password:</label><input type="password" value={pwd} onChange={e => setPwd(e.target.value)} /></div>
        <div className="btnRow">
          <button className="btnPrimary" onClick={() => loginUser(id, pwd)}>Login</button>
          <button onClick={() => setPage('roleSelection')}>Back</button>
        </div>
      </div>
    );
  }

  function AdminDashboard() {
    return (
      <div>
        <div className="stats">
          <div className="statCard"><h3>{webinars.length}</h3><p>Total Webinars</p></div>
          <div className="statCard"><h3>{webinars.reduce((s, w) => s + w.registeredUsers, 0)}</h3><p>Total Registrations</p></div>
          <div className="statCard"><h3>{webinars.filter(w => w.status === 'upcoming').length}</h3><p>Upcoming Events</p></div>
        </div>

        <div className="dashboard">
          <h2>Create New Webinar</h2>
          <CreateWebinarForm onCreate={addWebinar} />
        </div>

        <div className="dashboard">
          <h2>Manage Webinars</h2>
          <div className="webinarGrid">
            {webinars.map(w => (
              <div key={w.id} className="webinarCard">
                <div className="webinarHeader"><h3>{w.title}</h3><span className="cat">{w.category}</span></div>
                <div className="webinarBody">
                  <p>{w.description}</p>
                  <div className="meta">
                    <div><strong>Speaker:</strong> {w.speaker}</div>
                    <div><strong>Date:</strong> {w.date} at {w.time}</div>
                    <div><strong>Duration:</strong> {w.duration} min</div>
                    <div><strong>Registrations:</strong> {w.registeredUsers}</div>
                    <div><strong>Status:</strong> {w.status}</div>
                  </div>
                </div>
                <div className="footerRow">
                  <button onClick={() => alert('Edit feature - Webinar ID: ' + w.id)}>Edit</button>
                  <button className="danger" onClick={() => deleteWebinar(w.id)}>Delete</button>
                  <button onClick={() => viewDetails(w.id)}>Details</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function UserDashboard() {
    return (
      <div>
        <div className="dashboard">
          <h2>Available Webinars</h2>
          <div className="filterSection">
            <input placeholder="Search webinars..." value={filter.q} onChange={e => setFilter(f => ({ ...f, q: e.target.value }))} />
            <select value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))}>
              <option value="">All Categories</option>
              <option>Technology</option>
              <option>Web Development</option>
              <option>Data Science</option>
              <option>Security</option>
              <option>Cloud</option>
            </select>
          </div>

          <div className="webinarGrid">
            {filteredWebinars.length === 0 ? <div className="empty">No webinars found</div> : filteredWebinars.map(w => (
              <div key={w.id} className="webinarCard">
                <div className="webinarHeader"><h3>{w.title}</h3><span className="cat">{w.category}</span></div>
                <div className="webinarBody">
                  <p>{w.description}</p>
                  <div className="meta">
                    <div><strong>Speaker:</strong> {w.speaker}</div>
                    <div><strong>Date:</strong> {w.date}</div>
                    <div><strong>Time:</strong> {w.time}</div>
                    <div><strong>Duration:</strong> {w.duration} min</div>
                    <div><strong>Registered:</strong> {w.registeredUsers} participants</div>
                  </div>
                </div>
                <div className="footerRow">
                  <button onClick={() => openRegisterModal(w.id)}>Register</button>
                  <button onClick={() => viewDetails(w.id)}>Details</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard">
          <h2>My Registrations</h2>
          <div className="webinarGrid">
            {userRegistrations.length === 0 ? <div className="empty">No registrations yet</div> : userRegistrations.map((reg, i) => {
              const w = webinars.find(x => x.id === reg.webinarId);
              return (
                <div key={i} className="webinarCard">
                  <div className="webinarHeader"><h3>{w.title}</h3><span className="cat">{w.category}</span></div>
                  <div className="webinarBody">
                    <div className="meta">
                      <div><strong>Your Name:</strong> {reg.name}</div>
                      <div><strong>Email:</strong> {reg.email}</div>
                      <div><strong>Organization:</strong> {reg.organization}</div>
                      <div><strong>Registered:</strong> {reg.registrationDate}</div>
                      <div><strong>Event Date:</strong> {w.date} at {w.time}</div>
                      <div><strong>Duration:</strong> {w.duration} min</div>
                    </div>
                  </div>
                  <div className="footerRow">
                    <button className="danger" onClick={() => unregister(reg.webinarId, reg.email)}>Unregister</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="appRoot">
      <StyleBlock />
      <Header />
      <main className="containerMain">
        {page === 'roleSelection' && <RoleSelection />}
        {page === 'adminLogin' && <AdminLogin />}
        {page === 'userLogin' && <UserLogin />}
        {page === 'adminDashboard' && currentUser && <AdminDashboard />}
        {page === 'userDashboard' && currentUser && <UserDashboard />}
      </main>

      {modals.register && <RegistrationModal webinar={webinars.find(x => x.id === activeWebinarId)} onClose={closeRegisterModal} onSubmit={submitRegistration} />}
      {modals.details && <DetailsModal webinar={webinars.find(x => x.id === activeWebinarId)} onClose={closeDetails} />}
    </div>
  );
}

function CreateWebinarForm({ onCreate }) {
  const [form, setForm] = useState({ title: '', description: '', speaker: '', speakerBio: '', category: '', date: '', time: '', duration: 30 });
  function submit(e) {
    e.preventDefault();
    if (!form.title) return alert('Title required');
    onCreate(form);
    setForm({ title: '', description: '', speaker: '', speakerBio: '', category: '', date: '', time: '', duration: 30 });
  }
  return (
    <form className="createForm" onSubmit={submit}>
      <input placeholder="Webinar Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
      <textarea placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
      <input placeholder="Speaker Name" value={form.speaker} onChange={e => setForm(f => ({ ...f, speaker: e.target.value }))} required />
      <textarea placeholder="Speaker Bio" value={form.speakerBio} onChange={e => setForm(f => ({ ...f, speakerBio: e.target.value }))} required />
      <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required>
        <option value="">Select Category</option>
        <option>Technology</option>
        <option>Web Development</option>
        <option>Data Science</option>
        <option>Security</option>
        <option>Cloud</option>
      </select>
      <div className="row">
        <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
        <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} required />
      </div>
      <input type="number" min={30} value={form.duration} onChange={e => setForm(f => ({ ...f, duration: Number(e.target.value) }))} required />
      <div className="formActions">
        <button type="submit" className="btnPrimary">Create Webinar</button>
      </div>
    </form>
  );
}

function RegistrationModal({ webinar, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', organization: '' });
  function submit(e) {
    e.preventDefault();
    if (!webinar) return;
    onSubmit({ webinarId: webinar.id, name: form.name, email: form.email, organization: form.organization, registrationDate: new Date().toLocaleDateString() });
    setForm({ name: '', email: '', organization: '' });
  }
  return (
    <div className="modalWrap" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modalContent">
        <div className="modalHeader"><h2>Register for Webinar</h2><button onClick={onClose} className="closeBtn">×</button></div>
        <form onSubmit={submit}>
          <input placeholder="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          <input placeholder="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          <input placeholder="Organization" value={form.organization} onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} required />
          <div className="modalActions"><button type="submit" className="btnPrimary">Register</button><button type="button" onClick={onClose}>Cancel</button></div>
        </form>
      </div>
    </div>
  );
}

function DetailsModal({ webinar, onClose }) {
  if (!webinar) return null;
  return (
    <div className="modalWrap" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modalContent">
        <div className="modalHeader"><h2>{webinar.title}</h2><button onClick={onClose} className="closeBtn">×</button></div>
        <div className="details">
          <div><strong>Category:</strong> {webinar.category}</div>
          <div><strong>Description:</strong><p>{webinar.description}</p></div>
          <div><strong>Speaker:</strong> {webinar.speaker}</div>
          <div><strong>Speaker Bio:</strong><p>{webinar.speakerBio}</p></div>
          <div><strong>Date:</strong> {webinar.date}</div>
          <div><strong>Time:</strong> {webinar.time}</div>
          <div><strong>Duration:</strong> {webinar.duration} minutes</div>
          <div><strong>Registered Participants:</strong> {webinar.registeredUsers}</div>
        </div>
      </div>
    </div>
  );
}

function StyleBlock() {
  const css = `
  *{box-sizing:border-box;margin:0;padding:0}
  body,html,#root{height:100%}
  .appRoot{min-height:100vh;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:#333;font-family:Segoe UI, Tahoma, Geneva, Verdana, sans-serif;padding:20px}
  .containerMain{max-width:1200px;margin:0 auto}
  header{background:white;padding:20px;border-radius:10px;margin-bottom:20px;box-shadow:0 2px 10px rgba(0,0,0,0.08)}
  header h1{color:#667eea}
  .userInfo{color:#764ba2;margin-top:8px}
  nav{display:flex;gap:10px;justify-content:flex-end;margin-top:10px}
  .btnPrev{padding:8px 12px;border-radius:6px;border:2px solid #667eea;background:#fff;color:#0f1324;cursor:pointer}
  .centerCard{background:white;padding:40px;border-radius:10px;max-width:600px;margin:30px auto;box-shadow:0 10px 40px rgba(0,0,0,0.15);text-align:center}
  .roleButtons{display:flex;gap:20px;justify-content:center;margin-top:20px}
  .roleButtons button{flex:1;padding:16px;border-radius:8px;border:2px solid #667eea;background:white;color:#667eea;cursor:pointer}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:15px;margin-bottom:20px}
  .statCard{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:#fff;padding:20px;border-radius:8px;text-align:center}
  .dashboard{background:white;padding:20px;border-radius:10px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.06)}
  .webinarGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;margin-top:12px}
  .webinarCard{background:white;border-radius:8px;border:1px solid #eee;box-shadow:0 2px 6px rgba(0,0,0,0.06);overflow:hidden}
  .webinarHeader{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px;display:flex;justify-content:space-between;align-items:center}
  .webinarBody{padding:14px}
  .meta{background:#f5f5f5;padding:10px;border-radius:6px;margin-top:10px}
  .footerRow{display:flex;gap:8px;padding:12px;flex-wrap:wrap}
  .footerRow button{padding:8px 10px;border-radius:6px;border:none;cursor:pointer}
  .danger{background:#dc3545;color:white}
  .btnPrimary{background:#667eea;color:white;border:none;padding:10px 14px;border-radius:6px;cursor:pointer}
  .filterSection{display:flex;gap:12px}
  .filterSection input,.filterSection select{padding:10px;border-radius:6px;border:1px solid #ddd}
  .createForm{display:grid;gap:8px}
  .createForm input,.createForm textarea,.createForm select{padding:10px;border-radius:6px;border:1px solid #ddd}
  .row{display:flex;gap:8px}
  .modalWrap{position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000}
  .modalContent{background:white;padding:20px;border-radius:8px;min-width:320px;max-width:600px}
  .modalHeader{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
  .closeBtn{background:none;border:none;font-size:22px;cursor:pointer}
  .empty{padding:30px;text-align:center;color:#999}
  .formGroup{margin:8px 0}
  textarea{min-height:100px}
  `;
  return <style>{css}</style>;
}
