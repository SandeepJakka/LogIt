import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Check,
  CheckCircle2, ChevronDown, CircleHelp, CirclePlus, Command, Compass,
  Flame, FolderKanban, Goal, LayoutDashboard, Menu, MoreHorizontal,
  Plus, Search, Settings2, Sparkles, Target, X
} from 'lucide-react';
import './style.css';

const seed = {
  tasks: [
    { id: 't1', title: 'Finish API authentication flow', project: 'Personal API', due: 'Today', priority: 'High', done: false },
    { id: 't2', title: 'Review React server components', project: 'Frontend craft', due: 'Today', priority: 'Medium', done: false },
    { id: 't3', title: 'Write deployment notes', project: 'Personal API', due: 'Tomorrow', priority: 'Low', done: false },
    { id: 't4', title: 'Set up PostgreSQL locally', project: 'Personal API', due: 'Yesterday', priority: 'Medium', done: true },
  ],
  logs: [
    { id: 'l1', title: 'Learned how refresh tokens rotate', detail: 'Added a small flow diagram to my auth notes.', topic: 'Backend', at: 'Today, 9:40 AM' },
    { id: 'l2', title: 'Built the first settings screen', detail: 'Got the form state and validation working.', topic: 'Frontend', at: 'Yesterday' },
    { id: 'l3', title: 'Read about database indexes', detail: 'B-tree indexes make sense now; next, test query plans.', topic: 'Database', at: 'Mon, Jun 10' },
  ],
  goals: [
    { id: 'g1', title: 'Ship a full-stack portfolio project', category: 'BUILD', progress: 62, color: 'blue', next: 'Connect the auth flow' },
    { id: 'g2', title: 'Get comfortable with PostgreSQL', category: 'LEARN', progress: 38, color: 'mint', next: 'Practice joins and indexes' },
  ],
  projects: [
    { id: 'p1', title: 'Personal API', description: 'A clean, documented API for my next project.', status: 'In progress', progress: 68, color: 'blue' },
    { id: 'p2', title: 'Frontend craft', description: 'Build fluency with modern React patterns.', status: 'In progress', progress: 34, color: 'purple' },
  ],
  events: [
    { id: 'e1', type: 'learn', title: 'Learned how refresh tokens rotate', meta: 'Learning · Backend', time: '9:40 AM' },
    { id: 'e2', type: 'task', title: 'Set up PostgreSQL locally', meta: 'Task completed · Personal API', time: 'Yesterday' },
    { id: 'e3', type: 'project', title: 'Settings screen moved forward', meta: 'Project update · Frontend craft', time: 'Yesterday' },
  ]
};
const nav = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckCircle2 },
  { id: 'learning', label: 'Learning journal', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'activity', label: 'Activity', icon: Activity },
];
const read = () => {
  try { return { ...seed, ...JSON.parse(localStorage.getItem('logit-state') || '{}') }; }
  catch { return seed; }
};
const dateLabel = () => new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());

function App() {
  const [data, setData] = useState(read);
  const [page, setPage] = useState('overview');
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState('');
  useEffect(() => localStorage.setItem('logit-state', JSON.stringify(data)), [data]);
  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(''), 2600); return () => clearTimeout(id); } }, [toast]);
  const pending = data.tasks.filter(t => !t.done);
  const completed = data.tasks.filter(t => t.done).length;
  const filteredTasks = useMemo(() => data.tasks.filter(t => `${t.title} ${t.project} ${t.priority}`.toLowerCase().includes(query.toLowerCase())), [data.tasks, query]);

  const addTask = (title, project, priority) => {
    const task = { id: crypto.randomUUID(), title, project: project || 'Personal', due: 'Today', priority, done: false };
    setData(d => ({ ...d, tasks: [task, ...d.tasks], events: [{ id: crypto.randomUUID(), type: 'task', title: `Added task: ${title}`, meta: `Task · ${task.project}`, time: 'Just now' }, ...d.events] }));
    setPage('tasks'); setModal(null); setToast('Task added to your day');
  };
  const addLog = (title, detail, topic) => {
    const log = { id: crypto.randomUUID(), title, detail, topic: topic || 'Learning', at: 'Just now' };
    setData(d => ({ ...d, logs: [log, ...d.logs], events: [{ id: crypto.randomUUID(), type: 'learn', title, meta: `Learning · ${log.topic}`, time: 'Just now' }, ...d.events] }));
    setPage('learning'); setModal(null); setToast('Learning note saved');
  };
  const toggleTask = id => setData(d => {
    const tasks = d.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    const task = tasks.find(t => t.id === id);
    const events = task.done ? [{ id: crypto.randomUUID(), type: 'task', title: `Completed ${task.title}`, meta: `Task · ${task.project}`, time: 'Just now' }, ...d.events] : d.events;
    return { ...d, tasks, events };
  });
  const setProgress = (id, delta) => setData(d => ({ ...d, goals: d.goals.map(g => g.id === id ? { ...g, progress: Math.max(0, Math.min(100, g.progress + delta)) } : g) }));

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><span>l</span></div><div><strong>logit</strong><small>PERSONAL WORKSPACE</small></div><button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">S</div><div className="workspace-name"><b>Sandeep’s space</b><small>Personal workspace</small></div><ChevronDown size={15}/></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setMobileOpen(false); }}><Icon size={18} strokeWidth={1.8}/><span>{item.label}</span>{item.id === 'tasks' && pending.length > 0 && <em>{pending.length}</em>}</button>; })}</nav>
      <div className="side-spacer"/>
      <div className="sidebar-note"><div className="note-icon"><Sparkles size={15}/></div><p><b>Small steps add up.</b><br/>Your progress is yours to shape.</p><ArrowRight size={14}/></div>
      <button className="nav-item subtle"><Settings2 size={18}/><span>Settings</span></button>
      <div className="profile"><div className="profile-pic">SJ</div><div><b>Sandeep Jakka</b><small>Free plan</small></div><MoreHorizontal size={18}/></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="crumb">Workspace <span>/</span> <b>{nav.find(n => n.id === page)?.label}</b></div><div className="top-actions"><label className="search"><Search size={16}/><input aria-label="Search" placeholder="Search anything..." value={query} onChange={e => setQuery(e.target.value)}/><kbd><Command size={11}/> K</kbd></label><button className="icon-button help" title="Help"><CircleHelp size={18}/></button><button className="capture-button" onClick={() => setModal('capture')}><Plus size={16}/> Quick capture</button></div></header>
      <div className="content">
        {page === 'overview' && <Overview data={data} pending={pending} completed={completed} toggleTask={toggleTask} setPage={setPage} openModal={setModal} setProgress={setProgress}/>}
        {page === 'tasks' && <TasksPage tasks={filteredTasks} query={query} toggleTask={toggleTask} openModal={setModal}/>}
        {page === 'learning' && <LearningPage logs={data.logs} query={query} openModal={setModal}/>}
        {page === 'projects' && <ProjectsPage projects={data.projects}/>}
        {page === 'goals' && <GoalsPage goals={data.goals} setProgress={setProgress}/>}
        {page === 'activity' && <ActivityPage events={data.events} query={query}/>}
      </div>
    </main>
    {modal && <EntryModal mode={modal} close={() => setModal(null)} addTask={addTask} addLog={addLog}/>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}

function PageHeading({ eyebrow, title, subtitle, action }) { return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>; }
function Overview({ data, pending, completed, toggleTask, setPage, openModal, setProgress }) {
  const doneToday = data.tasks.filter(t => t.done).length;
  const ratio = data.tasks.length ? Math.round(doneToday / data.tasks.length * 100) : 0;
  return <>
    <div className="welcome-row"><div><div className="eyebrow">{dateLabel().toUpperCase()}</div><h1>Your progress, in focus.</h1><p>A little structure for the things you’re working toward.</p></div><button className="primary-button" onClick={() => openModal('capture')}><CirclePlus size={17}/> Add an entry</button></div>
    <div className="metric-grid">
      <Metric icon={<CheckCircle2/>} label="Tasks completed" value={`${completed}`} suffix={`of ${data.tasks.length}`} trend="A good rhythm" tint="blue"/>
      <Metric icon={<BookOpen/>} label="Learning notes" value={`${data.logs.length}`} suffix="this week" trend="Keep exploring" tint="peach"/>
      <Metric icon={<Goal/>} label="Active goals" value={`${data.goals.length}`} suffix="in motion" trend="One step at a time" tint="mint"/>
      <Metric icon={<Flame/>} label="Current streak" value="4" suffix="days" trend="You’re showing up" tint="lilac"/>
    </div>
    <div className="dashboard-grid">
      <section className="card today-card">
        <div className="section-head"><div><div className="section-title">Today’s focus <span className="count-pill">{pending.length} open</span></div><p>Make room for what matters.</p></div><button className="text-button" onClick={() => setPage('tasks')}>All tasks <ArrowRight size={14}/></button></div>
        <div className="task-list">{pending.slice(0, 4).map(t => <TaskRow key={t.id} task={t} toggle={toggleTask}/>)}{pending.length === 0 && <div className="empty-state"><CheckCircle2 size={22}/><b>You’re clear for today.</b><span>Capture a new task whenever you’re ready.</span></div>}</div>
        <button className="add-inline" onClick={() => openModal('task')}><Plus size={15}/> Add a task</button>
      </section>
      <section className="card progress-card">
        <div className="section-head"><div><div className="section-title">Your goals</div><p>Progress that adds up over time.</p></div><button className="round-action" onClick={() => setPage('goals')} aria-label="View goals"><ArrowRight size={16}/></button></div>
        <div className="goal-list">{data.goals.slice(0, 2).map(g => <GoalRow key={g.id} goal={g} setProgress={setProgress}/>)}</div>
        <button className="outline-button full" onClick={() => setPage('goals')}>See all goals</button>
      </section>
      <section className="card trend-card">
        <div className="section-head"><div><div className="section-title">A week in motion</div><p>Days you recorded meaningful progress.</p></div><span className="mini-badge"><ArrowUpRight size={13}/> +2 days</span></div>
        <div className="weekly-chart" aria-label="Activity across the last seven days">{[{d:'M',h:26},{d:'T',h:44},{d:'W',h:36},{d:'T',h:70},{d:'F',h:52},{d:'S',h:85},{d:'S',h:58}].map((x,i)=><div className="bar-day" key={i}><div className="bar-track"><span style={{height:`${x.h}%`}} className={i===5?'bar active-bar':'bar'}/></div><small>{x.d}</small></div>)}</div>
        <div className="chart-caption"><span><i/> Recorded activity</span><b>4 of 7 days</b></div>
      </section>
      <section className="card recent-card">
        <div className="section-head"><div><div className="section-title">Recently logged</div><p>Your work and learning, together.</p></div><button className="text-button" onClick={() => setPage('activity')}>Timeline <ArrowRight size={14}/></button></div>
        <div className="activity-list">{data.events.slice(0,3).map(e => <ActivityRow key={e.id} event={e}/>)}</div>
      </section>
    </div>
    <section className="learning-nudge"><div className="nudge-symbol"><BookOpen size={19}/></div><div><b>Make learning visible.</b><span>A quick note today can become a useful reflection next month.</span></div><button className="text-button" onClick={() => openModal('learning')}>Log what you learned <ArrowRight size={14}/></button></section>
  </>;
}
function Metric({icon,label,value,suffix,trend,tint}) { return <div className="metric-card"><div className={`metric-icon ${tint}`}>{React.cloneElement(icon,{size:18,strokeWidth:1.8})}</div><div className="metric-label">{label}</div><div className="metric-value">{value}<span>{suffix}</span></div><div className="metric-trend"><span className="trend-dot"/>{trend}</div></div>; }
function TaskRow({task,toggle}) { return <div className={`task-row ${task.done?'is-done':''}`}><button className={`check-control ${task.done?'checked':''}`} onClick={()=>toggle(task.id)} aria-label={task.done?'Mark incomplete':'Complete task'}>{task.done&&<Check size={13}/>}</button><div className="task-copy"><b>{task.title}</b><span><FolderKanban size={12}/>{task.project}</span></div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><span className={`due ${task.due==='Yesterday'?'overdue':''}`}>{task.due}</span></div>; }
function GoalRow({goal,setProgress}) { return <div className="goal-row"><div className="goal-top"><div><span className="goal-category">{goal.category}</span><b>{goal.title}</b></div><span className="goal-percent">{goal.progress}%</span></div><div className="progress-track"><span className={goal.color} style={{width:`${goal.progress}%`}}/></div><div className="goal-bottom"><span>Next: {goal.next}</span><button onClick={()=>setProgress(goal.id,5)} title="Record a small step"><Plus size={13}/> progress</button></div></div>; }
function ActivityRow({event}) { const Icon = event.type==='learn'?BookOpen:event.type==='task'?CheckCircle2:FolderKanban; return <div className="activity-row"><div className={`activity-icon ${event.type}`}><Icon size={15}/></div><div className="activity-copy"><b>{event.title}</b><span>{event.meta}</span></div><time>{event.time}</time></div>; }
function TasksPage({tasks,query,toggleTask,openModal}) { return <><PageHeading eyebrow="MAKE SPACE FOR THE WORK" title="Tasks" subtitle="A clear view of what you’re taking on." action={<button className="primary-button" onClick={()=>openModal('task')}><Plus size={16}/> New task</button>}/><div className="page-card card"><div className="section-head"><div><div className="section-title">Your task list <span className="count-pill">{tasks.filter(t=>!t.done).length} open</span></div><p>{query ? `Matching “${query}”` : 'Tasks you can move forward today.'}</p></div><button className="filter-button"><Settings2 size={15}/> Filter</button></div><div className="task-list roomy">{tasks.map(t=><TaskRow key={t.id} task={t} toggle={toggleTask}/>)}{tasks.length===0&&<div className="empty-state"><Search size={21}/><b>No matching tasks</b><span>Try another search or add a new task.</span></div>}</div></div></>; }
function LearningPage({logs,query,openModal}) { const filtered=logs.filter(x=>`${x.title} ${x.detail} ${x.topic}`.toLowerCase().includes(query.toLowerCase())); return <><PageHeading eyebrow="NOTICE WHAT YOU’RE LEARNING" title="Learning journal" subtitle="Small notes become a record of how far you’ve come." action={<button className="primary-button" onClick={()=>openModal('learning')}><Plus size={16}/> New learning note</button>}/><div className="journal-summary"><div className="summary-block"><BookOpen size={17}/><span><b>{logs.length} notes</b><small>saved in your journal</small></span></div><div className="summary-block"><Compass size={17}/><span><b>{[...new Set(logs.map(l=>l.topic))].length} topics</b><small>explored so far</small></span></div><div className="journal-prompt"><Sparkles size={16}/><span>What’s one thing you understand better today?</span></div></div><div className="journal-list">{filtered.map(l=><article className="journal-card card" key={l.id}><div className="journal-line"><span className="journal-dot"/><time>{l.at}</time><span className="topic-tag">{l.topic}</span></div><h2>{l.title}</h2><p>{l.detail}</p><button className="quiet-link">Open entry <ArrowRight size={13}/></button></article>)}{filtered.length===0&&<div className="card empty-state"><Search size={20}/><b>No journal notes found</b><span>Try another search or save a new learning note.</span></div>}</div></>; }
function ProjectsPage({projects}) { return <><PageHeading eyebrow="BUILD WITH INTENTION" title="Projects" subtitle="Keep the work connected to what you’re trying to achieve." action={<button className="primary-button" onClick={()=>{}}><Plus size={16}/> New project</button>}/><div className="project-grid">{projects.map(p=><article className="card project-card" key={p.id}><div className={`project-art ${p.color}`}><div className="project-art-mark"><FolderKanban size={23}/></div><span>{p.status}</span><MoreHorizontal size={17}/></div><div className="project-body"><h2>{p.title}</h2><p>{p.description}</p><div className="project-progress-label"><span>Project progress</span><b>{p.progress}%</b></div><div className="progress-track"><span className={p.color} style={{width:`${p.progress}%`}}/></div><div className="project-footer"><span><i className="small-avatar">SJ</i> Personal project</span><button className="quiet-link">Open project <ArrowRight size={13}/></button></div></div></article>)}<button className="new-project-card"><CirclePlus size={22}/><b>Start something new</b><span>Bring a goal to life with a project.</span></button></div></>; }
function GoalsPage({goals,setProgress}) { return <><PageHeading eyebrow="AIM FOR WHAT MATTERS" title="Goals" subtitle="Define the direction. Log the steps you take along the way." action={<button className="primary-button"><Plus size={16}/> New goal</button>}/><div className="goal-page-grid">{goals.map(g=><article className="card big-goal" key={g.id}><div className="big-goal-head"><div className={`goal-emblem ${g.color}`}><Target size={20}/></div><span className="goal-category">{g.category} GOAL</span><MoreHorizontal size={18}/></div><h2>{g.title}</h2><p>Showing up consistently is the work. Keep building evidence of progress.</p><div className="big-progress"><div><span>Overall progress</span><b>{g.progress}%</b></div><div className="progress-track"><span className={g.color} style={{width:`${g.progress}%`}}/></div></div><div className="goal-next"><div><small>NEXT STEP</small><b>{g.next}</b></div><button className="outline-button" onClick={()=>setProgress(g.id,5)}><Plus size={14}/> Log progress</button></div></article>)}<button className="new-project-card"><CirclePlus size={22}/><b>Set a new direction</b><span>Choose something you want to make happen.</span></button></div></>; }
function ActivityPage({events,query}) { const filtered=events.filter(e=>`${e.title} ${e.meta}`.toLowerCase().includes(query.toLowerCase())); return <><PageHeading eyebrow="YOUR PROGRESS, OVER TIME" title="Activity" subtitle="A reliable record of what you did, learned, and moved forward." action={<button className="outline-button"><ArrowDownRight size={15}/> Export</button>}/><div className="activity-page card"><div className="section-head"><div><div className="section-title">Recent activity</div><p>Every meaningful step has a place here.</p></div><button className="filter-button"><Settings2 size={15}/> All activity <ChevronDown size={13}/></button></div><div className="timeline">{filtered.map((e,i)=><div className="timeline-item" key={e.id}><div className="timeline-rail"><ActivityRow event={e}/>{i<filtered.length-1&&<span className="timeline-stem"/>}</div></div>)}{filtered.length===0&&<div className="empty-state"><Search size={20}/><b>No activity found</b><span>Try a different search.</span></div>}</div></div></>; }
function EntryModal({mode,close,addTask,addLog}) { const [title,setTitle]=useState(''); const [detail,setDetail]=useState(''); const [topic,setTopic]=useState(''); const [project,setProject]=useState('Personal API'); const [priority,setPriority]=useState('Medium'); const isTask=mode==='task'; const isCapture=mode==='capture'; const [kind,setKind]=useState('task'); const actualTask=isTask||(isCapture&&kind==='task'); const heading=actualTask?'Capture a task':'Save a learning note'; const submit=e=>{e.preventDefault();if(!title.trim())return;actualTask?addTask(title.trim(),project,priority):addLog(title.trim(),detail.trim(),topic.trim()||'Learning');}; return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><form className="entry-modal" onSubmit={submit}><div className="modal-head"><div><div className="eyebrow">QUICK CAPTURE</div><h2>{isCapture?'Get it out of your head.':heading}</h2></div><button type="button" className="icon-button" onClick={close} aria-label="Close"><X size={18}/></button></div>{isCapture&&<div className="capture-tabs"><button type="button" className={kind==='task'?'selected':''} onClick={()=>setKind('task')}><CheckCircle2 size={15}/> Task</button><button type="button" className={kind==='learning'?'selected':''} onClick={()=>setKind('learning')}><BookOpen size={15}/> Learning note</button></div>}<label className="field-label">{actualTask?'What needs doing?':'What did you learn?' }<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder={actualTask?'e.g. Sketch the project settings page':'e.g. How token refresh works'} required/></label>{actualTask?<div className="field-row"><label className="field-label">Project<select value={project} onChange={e=>setProject(e.target.value)}><option>Personal API</option><option>Frontend craft</option><option>Personal</option></select></label><label className="field-label">Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label></div>:<><label className="field-label">A little more context<textarea value={detail} onChange={e=>setDetail(e.target.value)} placeholder="Key takeaway, question, or what you want to try next…" rows="3"/></label><label className="field-label">Topic<input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. Backend, design, communication"/></label></>}<div className="modal-foot"><span><Command size={12}/> Enter to save</span><button type="button" className="outline-button" onClick={close}>Cancel</button><button type="submit" className="primary-button" disabled={!title.trim()}><Check size={15}/> Save entry</button></div></form></div>; }

createRoot(document.getElementById('root')).render(<App/>);
