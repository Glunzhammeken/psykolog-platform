import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";

import Header from "./components/Header";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import QuestionnairesPage from "./pages/QuestionnairesPage";
import QuestionnaireNew from "./pages/QuestionnaireNew";       // NY SIDE
import QuestionnaireEdit from "./pages/QuestionnaireEdit";     // NY SIDE
import QuestionnaireView from "./pages/QuestionnaireView";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
  }, []);

  return (
    <Router>
      <Header user={user} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard user={user} />} />
        
        {/* Spørgeskemaer */}
        <Route path="/questionnaires" element={<QuestionnairesPage user={user} />} />
<Route path="/questionnaires/new" element={<QuestionnaireNew user={user} />} />
<Route path="/questionnaires/:id/edit" element={<QuestionnaireEdit user={user} />} />
<Route path="/questionnaires/:id/view" element={<QuestionnaireView />} />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
