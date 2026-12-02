import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, AlertCircle, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Download, FileSearch,
  FileText, Filter, Github, GraduationCap, LayoutDashboard, Linkedin, MapPin, Menu,
  MoreHorizontal, Plus, Search, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, Trash2,
  Upload, Users, Workflow, X, Zap
} from "lucide-react";
import { readResumeFile, scoreCandidate } from "./lib/ats.js";

const KEY = "hireflow-workspace-v1";
const stages = ["New", "Screening", "Shortlisted", "Interview", "Offer", "Hired"];
const jobsSeed = [
  { id: "JOB-2401", title: "Product Designer", department: "Product & Design", location: "Jakarta, Indonesia", type: "Full-time", status: "Open", vacancies: 2, applicants: 28, minExperience: 3, educationLevel: "Bachelor's", requiredSkills: ["Figma", "UI/UX", "Design system", "Prototyping"], preferredSkills: ["User research", "HTML", "CSS"], description: "Design thoughtful product experiences from discovery to delivery." },
  { id: "JOB-2402", title: "Frontend Engineer", department: "Engineering", location: "Jakarta, Indonesia", type: "Full-time", status: "Open", vacancies: 3, applicants: 46, minExperience: 2, educationLevel: "Bachelor's", requiredSkills: ["React", "JavaScript", "CSS", "REST API"], preferredSkills: ["TypeScript", "Next.js", "Testing"], description: "Build reliable, accessible interfaces for our product suite." },
  { id: "JOB-2403", title: "Finance Analyst", department: "Finance", location: "Bekasi, Indonesia", type: "Full-time", status: "Open", vacancies: 1, applicants: 19, minExperience: 2, educationLevel: "Bachelor's", requiredSkills: ["Excel", "Financial analysis", "SQL"], preferredSkills: ["Power BI", "SAP", "Power Query"], description: "Turn financial and operational data into clear business insight." },
  { id: "JOB-2404", title: "HR Generalist", department: "People & Culture", location: "Jakarta, Indonesia", type: "Contract", status: "On hold", vacancies: 1, applicants: 12, minExperience: 2, educationLevel: "Bachelor's", requiredSkills: ["Recruitment", "Communication", "HR"], preferredSkills: ["HRIS", "Payroll", "Excel"], description: "Support people operations and a consistent employee experience." }
];
const candidatesSeed = [
  { id: "CAN-1001", name: "Nadia Putri", email: "nadia.putri@mail.com", phone: "+62 812 8821 1001", role: "Product Designer", location: "Jakarta", education: "Bachelor's", experienceYears: 4, skills: ["Figma", "UI/UX", "Prototyping", "User research", "HTML"], status: "Shortlisted", source: "LinkedIn", applied: "2026-11-29", completeness: 96, fileName: "nadia_putri_resume.pdf", summary: "Product designer focused on accessible digital products and design systems.", linkedin: "linkedin.com/in/nadiaputri", projectsText: "Design system and mobile product redesign", rawText: "Nadia Putri. Product Designer. 4 years experience. Figma, UI/UX, Prototyping, User research, HTML." },
  { id: "CAN-1002", name: "Rizky Ramadhan", email: "rizky.r@mail.com", phone: "+62 813 9001 1202", role: "Frontend Engineer", location: "Bandung", education: "Bachelor's", experienceYears: 3, skills: ["React", "JavaScript", "CSS", "REST API", "TypeScript", "Git"], status: "Interview", source: "Referral", applied: "2026-11-28", completeness: 100, fileName: "rizky_ramadhan_cv.pdf", summary: "Frontend engineer with experience building web applications using React.", github: "github.com/rizkyr", linkedin: "linkedin.com/in/rizkyr", projectsText: "E-commerce platform and analytics dashboard", rawText: "Rizky Ramadhan. Frontend Engineer. 3 years experience with React JavaScript CSS REST API TypeScript Git." },
  { id: "CAN-1003", name: "Dewi Anggraini", email: "dewi.a@mail.com", phone: "+62 812 7721 2233", role: "Finance Analyst", location: "Bekasi", education: "Bachelor's", experienceYears: 5, skills: ["Excel", "Financial analysis", "Power BI", "SQL", "SAP", "Power Query"], status: "New", source: "Job portal", applied: "2026-12-01", completeness: 92, fileName: "dewi_anggraini_cv.docx", summary: "Finance analyst experienced in reporting, reconciliation, and dashboard development.", linkedin: "linkedin.com/in/dewianggraini", projectsText: "Automated monthly financial reporting", rawText: "Dewi Anggraini. Finance Analyst. 5 years experience. Excel, Financial analysis, Power BI, SQL, SAP, Power Query." },
  { id: "CAN-1004", name: "Andi Pratama", email: "andi.pratama@mail.com", phone: "+62 811 2200 9911", role: "Frontend Engineer", location: "Jakarta", education: "Bachelor's", experienceYears: 2, skills: ["React", "JavaScript", "HTML", "CSS", "Node.js", "Git"], status: "Screening", source: "Careers page", applied: "2026-11-30", completeness: 88, fileName: "andi_pratama_resume.pdf", summary: "Frontend developer focused on responsive web interfaces and API integration.", github: "github.com/andipratama", projectsText: "Inventory dashboard and company profile", rawText: "Andi Pratama. Frontend Developer. 2 years experience. React, JavaScript, HTML, CSS, Node.js, Git." },
  { id: "CAN-1005", name: "Fajar Maulana", email: "fajar.m@mail.com", phone: "+62 813 8181 3111", role: "HR Generalist", location: "Tangerang", education: "Master's", experienceYears: 4, skills: ["Recruitment", "Communication", "Excel", "Payroll", "HRIS"], status: "Offer", source: "LinkedIn", applied: "2026-11-25", completeness: 98, fileName: "fajar_maulana_cv.pdf", summary: "HR generalist with full-cycle recruitment and HR operations experience.", linkedin: "linkedin.com/in/fajarmaulana", projectsText: "Recruitment process improvement", rawText: "Fajar Maulana. HR Generalist. 4 years experience in Recruitment, Communication, Excel, Payroll, HRIS." },
  { id: "CAN-1006", name: "Salsa Maharani", email: "salsa.m@mail.com", phone: "+62 812 1000 8821", role: "Product Designer", location: "Depok", education: "Bachelor's", experienceYears: 2, skills: ["Figma", "UI/UX", "Prototyping", "HTML", "CSS"], status: "New", source: "LinkedIn", applied: "2026-12-02", completeness: 90, fileName: "salsa_maharani_cv.pdf", summary: "Junior product designer with strong prototyping and UI foundations.", linkedin: "linkedin.com/in/salsam", projectsText: "Mobile banking prototype", rawText: "Salsa Maharani. Product Designer. 2 years experience with Figma UI/UX Prototyping HTML CSS." }
];
const interviewSeed = [
  { id: "INT-201", candidateId: "CAN-1002", role: "Frontend Engineer", round: "Technical interview", interviewer: "Kevin Hartono", date: "2026-12-03", time: "10:00", mode: "Google Meet", status: "Scheduled" },
  { id: "INT-202", candidateId: "CAN-1001", role: "Product Designer", round: "Hiring manager", interviewer: "Sarah Wijaya", date: "2026-12-04", time: "13:30", mode: "On-site", status: "Scheduled" },
  { id: "INT-203", candidateId: "CAN-1005", role: "HR Generalist", round: "HR interview", interviewer: "Maya Kusuma", date: "2026-12-05", time: "09:30", mode: "Google Meet", status: "Scheduled" }
];
const nav = [
  { group: "WORKSPACE", items: [["overview", "Overview", LayoutDashboard], ["jobs", "Job openings", BriefcaseBusiness], ["candidates", "Candidates", Users], ["screening", "CV screening", FileSearch], ["pipeline", "Pipeline", Workflow], ["interviews", "Interviews", CalendarDays]] },
  { group: "INSIGHTS", items: [["reports", "Reports", Activity]] },
  { group: "PREFERENCES", items: [["settings", "Settings", Settings2]] }
];
const initialData = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || { jobs: jobsSeed, candidates: candidatesSeed, interviews: interviewSeed }; }
  catch { return { jobs: jobsSeed, candidates: candidatesSeed, interviews: interviewSeed }; }
};
const initials = (name) => (name || "NA").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();
const badge = (value) => String(value || "").toLowerCase().replace(/[^a-z]+/g, "-");
const dateLabel = (value) => value ? new Date(value + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
const today = () => new Date().toISOString().slice(0, 10);

function Avatar({ name, size = "" }) {
  const colors = ["lavender", "mint", "peach", "sky", "rose"];
  return <div className={"avatar " + size + " " + colors[(name || "").length % colors.length]}>{initials(name)}</div>;
}
function Status({ value }) { return <span className={"status " + badge(value)}><i />{value}</span>; }
function Score({ value }) { return <span className={"score " + (value >= 80 ? "good" : value >= 60 ? "mid" : "low")}>{value}%</span>; }
function Modal({ title, subtitle, onClose, wide = false, children }) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className={"modal " + (wide ? "wide" : "")}><header className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-btn" onClick={onClose}><X size={18} /></button></header>{children}</section></div>;
}
function Empty({ title, detail }) { return <div className="empty"><FileSearch size={22} /><b>{title}</b><span>{detail}</span></div>; }

export default function App() {
  const [data, setData] = useState(initialData);
  const [page, setPage] = useState("overview");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [activeJobId, setActiveJobId] = useState("JOB-2402");
  const [modal, setModal] = useState("");
  const [editingJob, setEditingJob] = useState(null);
  const [selected, setSelected] = useState(null);
  const [queue, setQueue] = useState([]);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const fileRef = useRef(null);
  const activeJob = data.jobs.find((job) => job.id === activeJobId) || data.jobs[0];

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)); }, [data]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message) => setToast(message);
  const setStage = (id, status) => setData((current) => ({ ...current, candidates: current.candidates.map((candidate) => candidate.id === id ? { ...candidate, status } : candidate) }));
  const matchingScore = (candidate, job = activeJob) => scoreCandidate(candidate, job || {}).total;
  const filtered = useMemo(() => data.candidates.filter((candidate) => {
    const q = search.toLowerCase();
    const searchMatch = !q || [candidate.name, candidate.email, candidate.role, (candidate.skills || []).join(" ")].join(" ").toLowerCase().includes(q);
    return searchMatch && (filterStatus === "All" || candidate.status === filterStatus);
  }), [data.candidates, search, filterStatus]);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const items = files.map((file, index) => ({ id: String(Date.now()) + "-" + index, name: file.name, status: "queued", progress: 0, detail: "Waiting to process" }));
    setQueue((current) => [...items, ...current]);
    const added = [];
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const itemId = items[index].id;
      setQueue((current) => current.map((item) => item.id === itemId ? { ...item, status: "processing", detail: "Preparing document" } : item));
      try {
        const resume = await readResumeFile(file, (progress) => setQueue((current) => current.map((item) => item.id === itemId ? { ...item, progress: Math.round(progress.progress * 100), detail: progress.detail } : item)));
        const duplicate = data.candidates.find((person) => resume.email && person.email && person.email.toLowerCase() === resume.email.toLowerCase());
        if (duplicate) throw new Error("Email already exists in " + duplicate.name + "'s profile.");
        added.push({ ...resume, id: "CAN-" + String(Date.now()).slice(-7) + index, role: activeJob?.title || "Unassigned", location: "Not specified", status: "New", source: "CV upload", applied: today(), fileName: file.name, summary: resume.summary || "Resume uploaded for review." });
        setQueue((current) => current.map((item) => item.id === itemId ? { ...item, status: "done", progress: 100, detail: "Profile extracted" } : item));
      } catch (error) {
        setQueue((current) => current.map((item) => item.id === itemId ? { ...item, status: "error", detail: error.message || "Processing failed" } : item));
      }
    }
    if (added.length) {
      setData((current) => ({ ...current, candidates: [...added, ...current.candidates] }));
      notify(added.length + " candidate profile" + (added.length > 1 ? "s" : "") + " added");
    }
  };

  const openCandidate = (candidate) => { setSelected(candidate); setModal("candidate"); };
  const headings = {
    overview: ["Overview", "Here’s what’s happening across your hiring workspace."],
    jobs: ["Job openings", "Manage roles, requirements, and hiring progress."],
    candidates: ["Candidates", "Your searchable candidate database."],
    screening: ["CV screening", "Turn resumes into structured candidate profiles."],
    pipeline: ["Pipeline", "Track candidates from application to offer."],
    interviews: ["Interviews", "Coordinate conversations and hiring feedback."],
    reports: ["Reports & insights", "Understand hiring activity and funnel performance."],
    settings: ["Workspace settings", "Manage your recruitment workspace preferences."]
  };
  const go = (id) => { setPage(id); setSearch(""); setMobileNav(false); };

  return <div className="app">
    <aside className={"sidebar " + (mobileNav ? "show" : "")}>
      <div className="brand"><div className="brand-mark">H</div><div><strong>hireflow</strong><small>PEOPLE WORKSPACE</small></div><button className="close-nav icon-btn" onClick={() => setMobileNav(false)}><X size={18} /></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">N</div><div><b>Northstar Studio</b><span>Recruitment team</span></div><ChevronDown size={15} /></div>
      <nav>{nav.map((group) => <div className="nav-group" key={group.group}><div className="nav-label">{group.group}</div>{group.items.map(([id, label, Icon]) => <button className={"nav-item " + (page === id ? "active" : "")} key={id} onClick={() => go(id)}><Icon size={18} /><span>{label}</span>{id === "screening" && <em>ATS</em>}{id === "jobs" && <small>{data.jobs.filter((job) => job.status === "Open").length}</small>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div><CircleHelp size={17} /></div><b>Need a hand?</b><span>Explore the hiring workspace guide.</span><button onClick={() => notify("Help center is coming soon")}>Open help center <ArrowUpRight size={13} /></button></div><div className="profile-row"><Avatar name="Maya Kusuma" /><div><b>Maya Kusuma</b><span>HR Administrator</span></div><MoreHorizontal size={18} /></div></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
    <main className="main">
      <header className="topbar"><div className="crumb"><button className="mobile-menu icon-btn" onClick={() => setMobileNav(true)}><Menu size={19} /></button>Workspace <ChevronRight size={13} /> <b>{headings[page][0]}</b></div><div className="top-actions"><label className="global-search"><Search size={16} /><input value={search} onChange={(event) => { setSearch(event.target.value); if (page !== "candidates") setPage("candidates"); }} placeholder="Search candidates..." /><kbd>⌘ K</kbd></label><button className="icon-btn bell" onClick={() => notify("You’re all caught up")}><Bell size={18} /><i /></button><div className="divider-v" /><div className="user-top"><Avatar name="Maya Kusuma" /><div><b>Maya Kusuma</b><span>HR Admin</span></div><ChevronDown size={14} /></div></div></header>
      <div className="content">
        <div className="page-head"><div><div className="eyebrow">{page === "overview" ? "WEDNESDAY, DECEMBER 2, 2026" : "RECRUITMENT WORKSPACE"}</div><h1>{headings[page][0]}</h1><p>{headings[page][1]}</p></div><div className="head-buttons">{page === "overview" && <button className="btn secondary" onClick={() => go("reports")}><Activity size={15} /> View reports</button>}{page === "jobs" && <button className="btn primary" onClick={() => { setEditingJob(null); setModal("job"); }}><Plus size={16} /> Create opening</button>}{page === "screening" && <button className="btn primary" onClick={() => fileRef.current?.click()}><Upload size={15} /> Upload CVs</button>}</div></div>
        <input ref={fileRef} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple hidden onChange={(event) => { uploadFiles(event.target.files); event.target.value = ""; }} />
        {page === "overview" && <Overview data={data} getScore={matchingScore} onGo={go} onCandidate={openCandidate} onNewJob={() => { setEditingJob(null); setModal("job"); }} />}
        {page === "jobs" && <JobsPage jobs={data.jobs} candidates={data.candidates} onEdit={(job) => { setEditingJob(job); setModal("job"); }} onToggle={(job) => setData((current) => ({ ...current, jobs: current.jobs.map((item) => item.id === job.id ? { ...item, status: item.status === "Open" ? "Closed" : "Open" } : item) }))} />}
        {page === "candidates" && <CandidatesPage candidates={filtered} total={data.candidates.length} filter={filterStatus} setFilter={setFilterStatus} getScore={matchingScore} onOpen={openCandidate} onUpload={() => go("screening")} />}
        {page === "screening" && <ScreeningPage jobs={data.jobs} activeJobId={activeJobId} setActiveJobId={setActiveJobId} queue={queue} onUpload={uploadFiles} onClear={() => setQueue([])} candidates={data.candidates} getScore={matchingScore} onOpen={openCandidate} />}
        {page === "pipeline" && <PipelinePage candidates={data.candidates} onMove={setStage} onOpen={openCandidate} />}
        {page === "interviews" && <InterviewsPage interviews={data.interviews} candidates={data.candidates} onAdd={(item) => setData((current) => ({ ...current, interviews: [item, ...current.interviews] }))} />}
        {page === "reports" && <ReportsPage data={data} getScore={matchingScore} />}
        {page === "settings" && <SettingsPage onReset={() => { localStorage.removeItem(KEY); setData({ jobs: jobsSeed, candidates: candidatesSeed, interviews: interviewSeed }); setQueue([]); notify("Workspace restored to sample data"); }} />}
      </div>
    </main>
    {modal === "job" && <JobModal job={editingJob} onClose={() => setModal("")} onSave={(job) => { setData((current) => ({ ...current, jobs: editingJob ? current.jobs.map((item) => item.id === job.id ? job : item) : [job, ...current.jobs] })); setModal(""); notify(editingJob ? "Opening updated" : "New opening created"); }} />}
    {modal === "candidate" && selected && <CandidateModal candidate={selected} job={activeJob} score={matchingScore(selected)} onClose={() => setModal("")} onUpdate={(patch) => { setData((current) => ({ ...current, candidates: current.candidates.map((candidate) => candidate.id === selected.id ? { ...candidate, ...patch } : candidate) })); setSelected((current) => ({ ...current, ...patch })); }} />}
    {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
  </div>;
}

function Overview({ data, getScore, onGo, onCandidate, onNewJob }) {
  const { jobs, candidates, interviews } = data;
  const hired = candidates.filter((person) => person.status === "Hired").length;
  const stats = [
    ["Active openings", jobs.filter((job) => job.status === "Open").length, "+2 this month", BriefcaseBusiness, "blue"],
    ["Total candidates", candidates.length, "+18.4% vs last month", Users, "violet"],
    ["In review", candidates.filter((person) => ["New", "Screening"].includes(person.status)).length, "Need your attention", FileSearch, "amber"],
    ["Hired this month", hired, "Across all departments", CheckCircle2, "green"]
  ];
  const funnel = [
    ["Applied", candidates.length, "blue"],
    ["Screening", candidates.filter((person) => stages.indexOf(person.status) >= 1).length, "violet"],
    ["Interview", candidates.filter((person) => ["Interview", "Offer", "Hired"].includes(person.status)).length, "amber"],
    ["Hired", hired, "green"]
  ];
  return <div className="dashboard">
    <div className="stats">{stats.map(([label, value, note, Icon, tone]) => <article className="stat-card" key={label}><div className="stat-head"><span>{label}</span><i className={tone}><Icon size={18} /></i></div><strong>{String(value).padStart(2, "0")}</strong><small><ArrowUpRight size={13} />{note}</small></article>)}</div>
    <section className="panel"><div className="panel-head"><div><h2>Hiring funnel</h2><p>Candidate progression across all openings</p></div><button className="link-btn" onClick={() => onGo("pipeline")}>View pipeline <ArrowRight size={14} /></button></div><div className="funnel">{funnel.map(([label, value, color]) => <div className="funnel-row" key={label}><div><span>{label}</span><b>{value}</b></div><div className="track"><i className={color} style={{ width: (candidates.length ? Math.max(3, value / candidates.length * 100) : 0) + "%" }} /></div><small>{candidates.length ? Math.round(value / candidates.length * 100) : 0}%</small></div>)}</div><div className="legend"><span><i className="blue" />Applicants</span><span><i className="violet" />In progress</span><span><i className="green" />Hired</span></div></section>
    <section className="panel"><div className="panel-head"><div><h2>Application activity</h2><p>Incoming candidates over the last 7 days</p></div><span className="period">Last 7 days <ChevronDown size={13} /></span></div><div className="chart"><div className="y-axis"><span>12</span><span>8</span><span>4</span><span>0</span></div><div className="chart-main"><div className="gridlines"><i /><i /><i /><i /></div><svg viewBox="0 0 560 150" preserveAspectRatio="none"><defs><linearGradient id="flowGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#667ce9" stopOpacity=".22" /><stop offset="100%" stopColor="#667ce9" stopOpacity="0" /></linearGradient></defs><path d="M0 112 C38 110 47 77 88 91 S136 108 168 68 S226 60 250 76 S306 35 336 50 S386 77 418 38 S480 53 510 28 S542 38 560 12 L560 150 L0 150Z" fill="url(#flowGradient)" /><path d="M0 112 C38 110 47 77 88 91 S136 108 168 68 S226 60 250 76 S306 35 336 50 S386 77 418 38 S480 53 510 28 S542 38 560 12" fill="none" stroke="#667ce9" strokeWidth="3" strokeLinecap="round" /></svg><div className="x-axis"><span>Nov 26</span><span>Nov 27</span><span>Nov 28</span><span>Nov 29</span><span>Nov 30</span><span>Dec 01</span><span>Dec 02</span></div></div></div><div className="chart-footer"><span><i className="blue" />Applications</span><b>+18.4% <small>vs previous week</small></b></div></section>
    <section className="panel"><div className="panel-head"><div><h2>Active openings</h2><p>Roles currently accepting applications</p></div><button className="link-btn" onClick={() => onGo("jobs")}>See all <ArrowRight size={14} /></button></div><div className="opening-list">{jobs.filter((job) => job.status === "Open").slice(0, 4).map((job, index) => <div className="opening-row" key={job.id}><div className={"job-icon tone-" + index}><BriefcaseBusiness size={17} /></div><div className="opening-copy"><b>{job.title}</b><span>{job.department} · {job.location}</span></div><div className="opening-count"><b>{job.applicants}</b><span>applicants</span></div><ChevronRight size={16} /></div>)}</div><button className="btn ghost full" onClick={onNewJob}><Plus size={15} /> Add a new opening</button></section>
    <section className="panel"><div className="panel-head"><div><h2>Recent candidates</h2><p>Latest profiles added to your workspace</p></div><button className="link-btn" onClick={() => onGo("candidates")}>View all <ArrowRight size={14} /></button></div><div className="mini-list">{candidates.slice(0, 5).map((person) => <button className="mini-row" key={person.id} onClick={() => onCandidate(person)}><Avatar name={person.name} /><div><b>{person.name}</b><span>{person.role}</span></div><div className="mini-score"><Score value={getScore(person)} /><span>{dateLabel(person.applied)}</span></div></button>)}</div></section>
    <section className="panel"><div className="panel-head"><div><h2>Upcoming interviews</h2><p>Your next conversations</p></div><button className="link-btn" onClick={() => onGo("interviews")}>View calendar <ArrowRight size={14} /></button></div><div className="interview-preview">{interviews.slice(0, 3).map((item) => { const candidate = candidates.find((person) => person.id === item.candidateId); return <div className="interview-preview-row" key={item.id}><div className="date-tile"><b>{new Date(item.date + "T00:00:00").getDate()}</b><span>{new Date(item.date + "T00:00:00").toLocaleDateString("en-US", { month: "short" })}</span></div><div><b>{candidate?.name || "Candidate"}</b><span>{item.round} · {item.time}</span></div><small>{item.mode}</small></div>; })}</div></section>
  </div>;
}

function JobsPage({ jobs, candidates, onEdit, onToggle }) {
  return <><div className="toolbar"><span><b>{jobs.length}</b> openings · {jobs.filter((job) => job.status === "Open").length} accepting applications</span><div><button className="btn secondary small"><Filter size={14} /> Filter</button><button className="btn secondary small"><SlidersHorizontal size={14} /> Sort</button></div></div><div className="jobs-grid">{jobs.map((job, index) => <article className="job-card" key={job.id}><div className="job-card-top"><div className={"job-icon tone-" + index}><BriefcaseBusiness size={19} /></div><button className="icon-btn" onClick={() => onEdit(job)}><MoreHorizontal size={18} /></button></div><div className="job-title"><h3>{job.title}</h3><Status value={job.status} /></div><div className="job-meta"><span><BriefcaseBusiness size={13} />{job.department}</span><span><MapPin size={13} />{job.location}</span></div><p>{job.description}</p><div className="tags">{job.requiredSkills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div><div className="job-footer"><div><b>{candidates.filter((person) => person.role === job.title).length || job.applicants}</b><span>Applicants</span></div><div><b>{job.vacancies}</b><span>Positions</span></div><button className="btn secondary small" onClick={() => onToggle(job)}>{job.status === "Open" ? "Close role" : "Reopen"}</button></div></article>)}</div></>;
}

function CandidatesPage({ candidates, total, filter, setFilter, getScore, onOpen, onUpload }) {
  return <><div className="toolbar"><span><b>{total}</b> candidate profiles · {candidates.length} shown</span><div><select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option>{stages.map((stage) => <option key={stage}>{stage}</option>)}<option>Rejected</option><option>Withdrawn</option></select><button className="btn primary small" onClick={onUpload}><Upload size={14} /> Upload CV</button></div></div><section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>Candidate</th><th>Applied for</th><th>Experience</th><th>Skills</th><th>ATS match</th><th>Status</th><th>Applied date</th></tr></thead><tbody>{candidates.map((person) => <tr key={person.id} onClick={() => onOpen(person)}><td><div className="person-cell"><Avatar name={person.name} /><div><b>{person.name}</b><span>{person.email || "Email not found"}</span></div></div></td><td><b>{person.role}</b><small>{person.source}</small></td><td><b>{person.experienceYears || 0} years</b><small>{person.education}</small></td><td><div className="table-tags">{(person.skills || []).slice(0, 2).map((skill) => <span key={skill}>{skill}</span>)}{person.skills?.length > 2 && <small>+{person.skills.length - 2}</small>}</div></td><td><Score value={getScore(person)} /></td><td><Status value={person.status} /></td><td>{dateLabel(person.applied)}</td></tr>)}</tbody></table></div>{!candidates.length && <Empty title="No candidates found" detail="Try changing your search or filters." />}</section></>;
}

function ScreeningPage({ jobs, activeJobId, setActiveJobId, queue, onUpload, onClear, candidates, getScore, onOpen }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  return <div className="screening-layout"><div className="screening-main"><section className="panel"><div className="panel-head"><div><h2>Resume intake</h2><p>Upload resumes and structure candidate data automatically.</p></div><span className="private-label"><ShieldCheck size={13} /> Private by default</span></div><div className={"dropzone " + (dragging ? "drag" : "")} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); onUpload(event.dataTransfer.files); }} onClick={() => input.current?.click()} role="button" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && input.current?.click()}><input ref={input} hidden type="file" multiple accept=".pdf,.docx" onChange={(event) => { onUpload(event.target.files); event.target.value = ""; }} /><div className="upload-icon"><Upload size={23} /></div><h3>Drop your resumes here</h3><p>or <b>browse files</b> from your computer</p><div className="formats"><span>PDF</span><span>DOCX</span><i /> Max 12 MB per file</div></div><div className="target-select"><div><b>Target opening</b><span>Profiles will be matched against this role.</span></div><select value={activeJobId} onChange={(event) => setActiveJobId(event.target.value)}>{jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}</select></div></section><section className="panel"><div className="panel-head"><div><h2>Processing queue</h2><p>{queue.length ? queue.length + " files in this session" : "Your uploaded files will appear here."}</p></div>{queue.length > 0 && <button className="link-btn muted" onClick={onClear}><Trash2 size={13} /> Clear queue</button>}</div>{queue.length ? <div className="queue-list">{queue.map((item) => <div className="queue-row" key={item.id}><div className="queue-file"><FileText size={18} /></div><div className="queue-copy"><b>{item.name}</b><span>{item.detail}</span>{item.status === "processing" && <i className="progress"><em style={{ width: item.progress + "%" }} /></i>}</div><span className={"queue-state " + item.status}>{item.status === "done" ? <CheckCircle2 size={15} /> : item.status === "error" ? <AlertCircle size={15} /> : <Clock3 size={15} />}{item.status}</span></div>)}</div> : <div className="queue-empty"><FileSearch size={19} /> No files are being processed</div>}</section><section className="panel"><div className="panel-head"><div><h2>Recently parsed profiles</h2><p>Candidate records from your latest intake</p></div><span className="soft-count">{candidates.length} total</span></div><div className="parsed-list">{candidates.slice(0, 6).map((person) => <button className="parsed-row" key={person.id} onClick={() => onOpen(person)}><Avatar name={person.name} /><div><b>{person.name}</b><span>{person.fileName || "Candidate record"} · {person.skills?.length || 0} skills detected</span></div><Score value={getScore(person)} /><ChevronRight size={15} /></button>)}</div></section></div><aside className="screening-aside"><section className="panel criteria"><div className="criteria-title"><i><Sparkles size={17} /></i><div><b>ATS criteria</b><span>Current matching profile</span></div></div><h3>{jobs.find((job) => job.id === activeJobId)?.title || "Select an opening"}</h3><p>{jobs.find((job) => job.id === activeJobId)?.department}</p><div className="criteria-line" /><div className="criteria-group"><div><span>Required skills</span><b>{jobs.find((job) => job.id === activeJobId)?.requiredSkills.length || 0}</b></div><div className="tags">{(jobs.find((job) => job.id === activeJobId)?.requiredSkills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><div><span>Preferred skills</span><b>{jobs.find((job) => job.id === activeJobId)?.preferredSkills.length || 0}</b></div><div className="tags">{(jobs.find((job) => job.id === activeJobId)?.preferredSkills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><div><span>Experience</span><b>{jobs.find((job) => job.id === activeJobId)?.minExperience || 0}+ years</b></div><div><span>Education</span><b>{jobs.find((job) => job.id === activeJobId)?.educationLevel || "Any"}</b></div></div><div className="criteria-note"><ShieldCheck size={14} /> Match scores are recommendations, not hiring decisions.</div></section><section className="tips"><div><Zap size={16} /></div><b>Better parsing, better matches</b><p>Text-based PDFs produce the fastest results. Scanned PDFs use OCR and may take longer.</p><span>SUPPORTED <strong>PDF · DOCX</strong></span></section></aside></div>;
}

function PipelinePage({ candidates, onMove, onOpen }) {
  return <><div className="pipeline-note"><span><b>{candidates.length}</b> candidates across <b>{stages.length}</b> stages</span><small>Move candidates between stages using the status menu.</small></div><div className="kanban">{stages.map((stage) => { const people = candidates.filter((person) => person.status === stage); return <section className="kanban-col" key={stage}><div className="kanban-head"><i className={badge(stage)} /><b>{stage}</b><span>{people.length}</span></div><div className="kanban-list">{people.map((person) => <article className="kanban-card" key={person.id}><button className="kanban-person" onClick={() => onOpen(person)}><Avatar name={person.name} size="sm" /><span><b>{person.name}</b><small>{person.role}</small></span></button><div className="kanban-meta"><span>{person.source}</span><Score value={scoreCandidate(person, { requiredSkills: [] }).total} /></div><div className="kanban-foot"><small>{dateLabel(person.applied)}</small><select aria-label={"Move " + person.name} value={person.status} onChange={(event) => onMove(person.id, event.target.value)}>{stages.map((item) => <option key={item}>{item}</option>)}<option>Rejected</option><option>Withdrawn</option></select></div></article>)}</div></section>; })}</div></>;
}

function InterviewsPage({ interviews, candidates, onAdd }) {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ candidateId: candidates[0]?.id || "", round: "HR interview", interviewer: "", date: "", time: "10:00", mode: "Google Meet" });
  const submit = (event) => {
    event.preventDefault();
    const candidate = candidates.find((person) => person.id === form.candidateId);
    if (!candidate || !form.date || !form.interviewer.trim()) return;
    onAdd({ ...form, id: "INT-" + Date.now(), role: candidate.role, status: "Scheduled" });
    setShow(false);
  };
  return <><div className="toolbar"><span><b>{interviews.length}</b> scheduled interviews</span><button className="btn primary small" onClick={() => setShow(!show)}><CalendarDays size={14} /> Schedule interview</button></div>{show && <section className="panel schedule-form"><form className="form-grid" onSubmit={submit}><label>Candidate<select value={form.candidateId} onChange={(event) => setForm({ ...form, candidateId: event.target.value })}>{candidates.map((person) => <option key={person.id} value={person.id}>{person.name} · {person.role}</option>)}</select></label><label>Interview round<select value={form.round} onChange={(event) => setForm({ ...form, round: event.target.value })}><option>HR interview</option><option>Technical interview</option><option>Hiring manager</option><option>Final interview</option></select></label><label>Interviewer<input required value={form.interviewer} onChange={(event) => setForm({ ...form, interviewer: event.target.value })} placeholder="Interviewer name" /></label><label>Date<input required type="date" min={today()} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label><label>Time<input required type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} /></label><label>Location / mode<select value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value })}><option>Google Meet</option><option>Microsoft Teams</option><option>On-site</option><option>Phone call</option></select></label><div className="form-actions"><button type="button" className="btn secondary" onClick={() => setShow(false)}>Cancel</button><button className="btn primary">Save interview</button></div></form></section>}<section className="panel table-panel"><div className="panel-head"><div><h2>Interview schedule</h2><p>Upcoming candidate conversations</p></div><span className="soft-count">{interviews.filter((item) => item.status === "Scheduled").length} upcoming</span></div><div className="table-scroll"><table><thead><tr><th>Candidate</th><th>Interview</th><th>Interviewer</th><th>Date & time</th><th>Format</th><th>Status</th></tr></thead><tbody>{[...interviews].sort((a,b) => a.date.localeCompare(b.date)).map((item) => { const person = candidates.find((candidate) => candidate.id === item.candidateId); return <tr key={item.id}><td><div className="person-cell"><Avatar name={person?.name || "Candidate"} /><div><b>{person?.name || "Candidate"}</b><span>{item.role}</span></div></div></td><td>{item.round}</td><td>{item.interviewer}</td><td>{dateLabel(item.date)}<small>{item.time}</small></td><td>{item.mode}</td><td><Status value={item.status} /></td></tr>; })}</tbody></table></div></section></>;
}

function ReportsPage({ data, getScore }) {
  const { jobs, candidates } = data;
  const hired = candidates.filter((person) => person.status === "Hired").length;
  const inProgress = candidates.filter((person) => !["Rejected", "Withdrawn", "Hired"].includes(person.status)).length;
  const average = candidates.length ? Math.round(candidates.reduce((sum, person) => sum + getScore(person), 0) / candidates.length) : 0;
  const metrics = [["Total applicants", candidates.length], ["Average match score", average + "%"], ["In progress", inProgress], ["Hired", hired]];
  const exportCsv = () => {
    const rows = [["Candidate", "Email", "Role", "Status", "Experience years", "Skills", "ATS match", "Applied date"], ...candidates.map((person) => [person.name, person.email, person.role, person.status, person.experienceYears, (person.skills || []).join("; "), getScore(person), person.applied])];
    const csv = rows.map((row) => row.map((cell) => '"' + String(cell ?? "").replace(/"/g, '""') + '"').join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "hireflow-candidates.csv"; anchor.click(); URL.revokeObjectURL(url);
  };
  return <><div className="report-stats">{metrics.map(([label, value]) => <div className="report-stat" key={label}><span>{label}</span><b>{value}</b></div>)}</div><div className="reports-grid"><section className="panel"><div className="panel-head"><div><h2>Pipeline distribution</h2><p>Candidate count by recruitment stage</p></div></div><div className="report-bars">{[...stages, "Rejected"].map((stage) => { const count = candidates.filter((person) => person.status === stage).length; return <div key={stage}><span>{stage}</span><i><em style={{ width: (candidates.length ? count / candidates.length * 100 : 0) + "%" }} /></i><b>{count}</b></div>; })}</div></section><section className="panel"><div className="panel-head"><div><h2>Open roles</h2><p>Applicants by active opening</p></div></div><div className="role-report">{jobs.filter((job) => job.status === "Open").map((job) => <div key={job.id}><span><b>{job.title}</b><small>{job.department}</small></span><strong>{candidates.filter((person) => person.role === job.title).length || job.applicants}</strong></div>)}</div><button className="btn secondary full" onClick={exportCsv}><Download size={15} /> Export candidate data</button></section></div><div className="report-note"><ShieldCheck size={15} /> Exported candidate data should be handled according to your organization’s privacy policy.</div></>;
}

function SettingsPage({ onReset }) {
  return <div className="settings-stack"><section className="panel"><div className="panel-head"><div><h2>Workspace profile</h2><p>Basic information for this recruitment workspace</p></div></div><div className="setting-row"><div className="workspace-avatar large">N</div><span><b>Northstar Studio</b><small>Recruitment workspace · Asia/Jakarta</small></span><button className="btn secondary small">Edit profile</button></div><div className="setting-row"><div className="setting-icon"><ShieldCheck size={18} /></div><span><b>Candidate data privacy</b><small>Resume text and candidate records are stored in this browser’s local storage.</small></span><Status value="Local workspace" /></div><div className="setting-row"><div className="setting-icon"><Users size={18} /></div><span><b>Workspace access</b><small>Current session is configured as an HR Administrator.</small></span><b className="role-label">Administrator</b></div></section><section className="panel danger"><div className="panel-head"><div><h2>Workspace data</h2><p>Manage locally stored recruitment records</p></div></div><div className="setting-row"><span><b>Reset sample workspace</b><small>Restore the original sample candidates, openings, and interviews. Uploaded candidate records will be removed.</small></span><button className="btn danger-btn small" onClick={onReset}><Trash2 size={14} /> Reset data</button></div></section></div>;
}

function JobModal({ job, onClose, onSave }) {
  const [form, setForm] = useState(job || { title: "", department: "Engineering", location: "Jakarta, Indonesia", type: "Full-time", status: "Open", vacancies: 1, applicants: 0, minExperience: 1, educationLevel: "Bachelor's", requiredSkills: [], preferredSkills: [], description: "" });
  const [required, setRequired] = useState((job?.requiredSkills || []).join(", "));
  const [preferred, setPreferred] = useState((job?.preferredSkills || []).join(", "));
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    onSave({ ...form, id: job?.id || "JOB-" + Date.now(), requiredSkills: required.split(",").map((item) => item.trim()).filter(Boolean), preferredSkills: preferred.split(",").map((item) => item.trim()).filter(Boolean), vacancies: Number(form.vacancies), minExperience: Number(form.minExperience) });
  };
  return <Modal title={job ? "Edit job opening" : "Create job opening"} subtitle="Define the role and skills used by candidate matching." onClose={onClose} wide><form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Job title<input required autoFocus value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Backend Engineer" /></label><label>Department<select value={form.department} onChange={(event) => update("department", event.target.value)}>{["Engineering", "Product & Design", "Finance", "People & Culture", "Operations", "Sales & Marketing"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Location<input value={form.location} onChange={(event) => update("location", event.target.value)} /></label><label>Employment type<select value={form.type} onChange={(event) => update("type", event.target.value)}><option>Full-time</option><option>Contract</option><option>Internship</option><option>Part-time</option></select></label><label>Vacancies<input type="number" min="1" value={form.vacancies} onChange={(event) => update("vacancies", event.target.value)} /></label><label>Minimum experience (years)<input type="number" min="0" value={form.minExperience} onChange={(event) => update("minExperience", event.target.value)} /></label><label>Minimum education<select value={form.educationLevel} onChange={(event) => update("educationLevel", event.target.value)}>{["Any", "High School", "Diploma", "Bachelor's", "Master's", "PhD"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Status<select value={form.status} onChange={(event) => update("status", event.target.value)}><option>Open</option><option>On hold</option><option>Closed</option></select></label><label className="field-full">Required skills<input value={required} onChange={(event) => setRequired(event.target.value)} placeholder="React, JavaScript, SQL" /><small>Separate skills with commas.</small></label><label className="field-full">Preferred skills<input value={preferred} onChange={(event) => setPreferred(event.target.value)} placeholder="Node.js, Docker, AWS" /></label><label className="field-full">Role description<textarea rows="3" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Describe the role and key responsibilities." /></label></div><div className="form-actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary">{job ? "Save changes" : "Create opening"}</button></div></form></Modal>;
}

function CandidateModal({ candidate, job, score, onClose, onUpdate }) {
  const result = scoreCandidate(candidate, job || {});
  return <Modal title="Candidate profile" subtitle={candidate.fileName || "Candidate record"} onClose={onClose} wide><div className="candidate-detail"><div className="candidate-hero"><Avatar name={candidate.name} size="xl" /><div className="identity"><h3>{candidate.name}</h3><span>{candidate.role}</span><div className="contact">{candidate.email && <span>{candidate.email}</span>}{candidate.phone && <span>{candidate.phone}</span>}</div></div><div className="candidate-score"><Score value={score} /><small>Match score</small></div></div><div className="detail-status"><Status value={candidate.status} /><span>Applied {dateLabel(candidate.applied)}</span><span>Source: {candidate.source}</span></div><div className="detail-grid"><section><h4>Professional summary</h4><p>{candidate.summary || "No professional summary found in the resume."}</p><h4>Skills detected</h4><div className="detail-tags">{(candidate.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><h4>Work experience</h4><p className="preserve">{candidate.experienceText || (candidate.experienceYears || 0) + " years of experience detected."}</p><h4>Education</h4><p>{candidate.education} {candidate.educationText || ""}</p><h4>Extracted text preview</h4><pre>{candidate.rawText || "No extracted text available."}</pre></section><aside><div className="match-card"><h4>ATS match analysis</h4><b className="large-score">{score}%</b><div className="breakdown">{result.breakdown.map((item) => <div key={item.label}><span>{item.label}</span><b>{item.score}%</b><i><em style={{ width: item.score + "%" }} /></i></div>)}</div><div className="evidence"><b>Matched skills</b><div className="detail-tags positive">{result.matchedSkills.length ? result.matchedSkills.map((skill) => <span key={skill}><Check size={11} />{skill}</span>) : <small>No direct skill match found.</small>}</div><b>Missing required skills</b><div className="detail-tags missing">{result.missingSkills.length ? result.missingSkills.map((skill) => <span key={skill}>{skill}</span>) : <small>All required skills were found.</small>}</div></div></div><label className="stage-select">Recruitment stage<select value={candidate.status} onChange={(event) => onUpdate({ status: event.target.value })}>{stages.map((stage) => <option key={stage}>{stage}</option>)}<option>Rejected</option><option>Withdrawn</option></select></label><button className="btn secondary full" onClick={() => navigator.clipboard?.writeText(candidate.rawText || "")}>Copy extracted text</button></aside></div></div></Modal>;
}
