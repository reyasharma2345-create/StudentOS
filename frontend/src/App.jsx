import "./App.css";

import {
  useEffect,
  useState,
} from "react";

import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  CalendarDays,
  Sparkles,
  BarChart3,
  Settings as SettingsIcon,
  Search,
  Bell,
  Plus,
  FlaskConical,
} from "lucide-react";

import {
  NavLink,
  Routes,
  Route,
} from "react-router-dom";

import Subjects from "./Subjects.jsx";
import SubjectDetails from "./SubjectDetails.jsx";
import Syllabus from "./Syllabus.jsx";
import Tasks from "./Tasks.jsx";
import StudyPlanner from "./StudyPlanner.jsx";
import AIAssistant from "./AIAssistant.jsx";
import Analytics from "./Analytics.jsx";
import Settings from "./Settings.jsx";
import ResearchHub from "./ResearchHub.jsx";


const student=()=>window.prefs.profile?.name || window.student.email.split("@")[0];
function Sidebar() {

  const navItems = [
    {
      path: "/",
      label: "Dashboard",
      icon: LayoutDashboard,
    },

    {
      path: "/subjects",
      label: "Subjects",
      icon: BookOpen,
    },

    {
      path: "/syllabus",
      label: "Syllabus",
      icon: BookOpen,
    },

    {
      path: "/tasks",
      label: "Tasks",
      icon: CheckSquare,
    },

    {
      path: "/planner",
      label: "Study Planner",
      icon: CalendarDays,
    },

    {
      path: "/ai",
      label: "AI Assistant",
      icon: Sparkles,
    },

    {
      path: "/research",
      label: "Research Hub",
      icon: FlaskConical,
    },

    {
      path: "/analytics",
      label: "Analytics",
      icon: BarChart3,
    },
  ];


  return (

    <aside className="sidebar">

      <div className="brand">

        <div className="brand-mark">
          S
        </div>

        <div>

          <h1>
            StudentOS
          </h1>

          <span>
            STUDY SPACE
          </span>

        </div>

      </div>


      <nav className="sidebar-nav">

        {navItems.map((item) => {

          const Icon = item.icon;

          return (

            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${
                  isActive ? "active" : ""
                }`
              }
            >

              <Icon
                className="nav-icon"
                size={18}
              />

              <span>
                {item.label}
              </span>

            </NavLink>

          );

        })}

      </nav>


      <div className="sidebar-bottom">

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-item ${
              isActive ? "active" : ""
            }`
          }
        >

          <SettingsIcon
            className="nav-icon"
            size={18}
          />

          <span>
            Settings
          </span>

        </NavLink>


        <div className="sidebar-profile">

          <div className="profile-avatar">
            {student()[0]?.toUpperCase()}
          </div>

          <div className="profile-info">

            <strong>
              {student()}
            </strong>

            <span>
              Student
            </span>

          </div>

        </div>

      </div>

    </aside>

  );

}


function Topbar() {

  return (

    <header className="topbar">

      <div className="page-heading">

        <span className="eyebrow">
          STUDENTOS
        </span>

        <h2>
          Student Workspace
        </h2>

      </div>


      <div className="topbar-actions">

        <button className="secondary-button" onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});location.replace("/") ;location.reload()}}>Sign out</button>
        <div className="top-profile">

          <div className="profile-avatar">
            {student()[0]?.toUpperCase()}
          </div>

          <div>

            <strong>
              {student()}
            </strong>

            <span>
              Student
            </span>

          </div>

        </div>

      </div>

    </header>

  );

}


function Dashboard() {
  const [sessions,setSessions]=useState([])
  const [tasks,setTasks]=useState([])
  const [subjects,setSubjects]=useState([])
  useEffect(()=>{
    fetch("/api/study-sessions").then(r=>r.json()).then(setSessions)
    fetch("/api/tasks").then(r=>r.json()).then(t=>setTasks(t.filter(x=>x.status!=="Completed")))
    fetch("/api/subjects").then(r=>r.json()).then(setSubjects)
  },[])
  const prefs=window.prefs.notifications||{}
  const now=Date.now(), day=86400000
  const next=tasks[0]
  const upcoming=sessions.filter(s=>new Date(s.start_time)>=now && new Date(s.start_time)-now<day).reverse()[0]
  const minutes=sessions.filter(s=>new Date(s.end_time)<=now && now-new Date(s.end_time)<7*day).reduce((n,s)=>n+s.duration_minutes,0)
  const focus=subjects.find(s=>s.progress<100)


  const [academicProgress, setAcademicProgress] = useState(0);

  const [progressLoading, setProgressLoading] =
    useState(true);


  useEffect(() => {

    let isMounted = true;


    async function loadProgress() {

      try {

        setProgressLoading(true);


        const response = await fetch(
          "/api/progress"
        );


        if (!response.ok) {

          throw new Error(
            "Failed to load learning progress."
          );

        }


        const data = await response.json();


        const progress = Number(
          data?.progress ?? 0
        );


        const safeProgress = Math.min(
          100,
          Math.max(
            0,
            Number.isFinite(progress)
              ? progress
              : 0
          )
        );


        if (isMounted) {

          setAcademicProgress(
            safeProgress
          );

        }

      } catch (error) {

        console.error(
          "Error loading dashboard progress:",
          error
        );


        if (isMounted) {

          setAcademicProgress(0);

        }

      } finally {

        if (isMounted) {

          setProgressLoading(false);

        }

      }

    }


    loadProgress();


    return () => {

      isMounted = false;

    };

  }, []);


  return (

    <section className="dashboard-content">

      <div className="welcome-section">

        <div>

          <span className="eyebrow">
            {new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}
          </span>

          <h1>
            Welcome, {student()}.
          </h1>

          <p>
            Let's make today's study session count.
          </p>

        </div>


        <button className="primary-button" onClick={()=>location.hash="/tasks?new=1"}>

          <Plus size={16} />

          Add Task

        </button>

      </div>


      <div style={{display:"flex",flexWrap:"wrap",gap:18,marginBottom:20,fontSize:14}}>
        {prefs.weeklySummary!==false&&<span>Past 7 days · {minutes} min logged</span>}
        {prefs.deadlines!==false&&next?.due_date&&new Date(next.due_date)-now<2*day&&<a href="#/tasks">Deadline · {next.title} · {next.due_date.slice(0,10)}</a>}
        {prefs.studyReminders!==false&&upcoming&&<a href="#/planner">Next session · {upcoming.topic||upcoming.subject_name} · {new Date(upcoming.start_time).toLocaleString()}</a>}
      </div>
      <div className="dashboard-grid">


        <div className="dashboard-card focus-card">

          <span className="card-label">
            TODAY'S FOCUS
          </span>

          <h3>
            {focus?.name || "Plan your studies"}
          </h3>

          <p>
            {focus ? (focus.syllabus_topics-focus.completed_topics)+" topics left" : "Add a subject and its topics to start tracking progress."}
          </p>

          <button className="secondary-button" onClick={()=>location.hash="/syllabus"}>
            Open syllabus
          </button>

        </div>



        <div className="dashboard-card progress-card">

          <span className="card-label">
            LEARNING PROGRESS
          </span>


          <div className="progress-number">

            {progressLoading
              ? "—"
              : `${academicProgress}%`}

          </div>


          <p>
            Overall learning progress
          </p>


          <div className="progress-track">

            <div
              className="progress-fill"
              style={{
                width: `${academicProgress}%`,
              }}
            ></div>

          </div>

        </div>



        <div className="dashboard-card">

          <span className="card-label">
            UPCOMING
          </span>

          <h3>
            {tasks.length} pending
          </h3>

          <p>
            {next ? next.title + (next.due_date ? " · "+next.due_date.slice(0,10) : "") : "All caught up."}
          </p>

          <a href="#/tasks" className="card-accent">
            View tasks →
          </a>

        </div>



        <div className="dashboard-card ai-card">

          <span className="card-label">
            STUDY PLANNER
          </span>

          <h3>
            Plan a session
          </h3>

          <p>
            Set aside time for your next topic.
          </p>

          <a href="#/planner" className="card-accent">
            Open planner →
          </a>

        </div>


      </div>

    </section>

  );

}


function App() {
  const [,refresh]=useState(0)
  useEffect(()=>{const update=()=>refresh(x=>x+1);window.addEventListener("profile",update);return ()=>window.removeEventListener("profile",update)},[])

  return (

    <div className="app-shell">

      <Sidebar />

      <main className="main-content">

        <Topbar />

        <Routes>

          <Route
            path="/"
            element={<Dashboard />}
          />


          <Route
            path="/subjects"
            element={<Subjects />}
          />


          <Route
            path="/subjects/:subjectId"
            element={<SubjectDetails />}
          />


          <Route
            path="/syllabus"
            element={<Syllabus />}
          />


          <Route
            path="/tasks"
            element={<Tasks />}
          />


          <Route
            path="/planner"
            element={<StudyPlanner />}
          />


          <Route
            path="/ai"
            element={<AIAssistant />}
          />


          <Route
            path="/research"
            element={<ResearchHub />}
          />


          <Route
            path="/analytics"
            element={<Analytics />}
          />


          <Route
            path="/settings"
            element={<Settings />}
          />

        </Routes>

      </main>

    </div>

  );

}


export default App;