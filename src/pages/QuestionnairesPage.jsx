import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import QuestionnaireList from "../components/QuestionnaireList";
import SendQuestionnaireForm from "../components/SendQuestionnaireForm";

export default function QuestionnairesPage({ user }) {
  const [questionnaires, setQuestionnaires] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingIds, setLoadingIds] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setError(null);

      // Get logged-in user
      const {
        data: { user: currentUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !currentUser) {
        setError("Kunne ikke hente brugeroplysninger.");
        return;
      }

      // Get role
      let role = "user";
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .single();

      if (profile?.role === "admin") role = "admin";
      setIsAdmin(role === "admin");

      // Get questionnaires
      let query = supabase.from("questionnaires").select("*");
      if (role !== "admin") {
        query = query.contains("sent_to", [currentUser.id]);
      }

      const { data, error } = await query;
      if (error) {
        setError("Kunne ikke hente spørgeskemaer.");
      } else {
        setQuestionnaires(data);
      }
    };

    fetchData();
  }, []);

  const handleDelete = async (id) => {
    setLoadingIds((prev) => [...prev, id]);
    const oldList = questionnaires;
    setQuestionnaires((prev) => prev.filter((q) => q.id !== id));

    const { error } = await supabase
      .from("questionnaires")
      .delete()
      .eq("id", id);

    setLoadingIds((prev) => prev.filter((loadingId) => loadingId !== id));

    if (error) {
      setError("Kunne ikke slette spørgeskemaet.");
      setQuestionnaires(oldList);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Spørgeskemaer</h1>

      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* Only admins can send */}
      {isAdmin && questionnaires.length > 0 && (
        <SendQuestionnaireForm questionnaires={questionnaires} />
      )}

      {/* This is your list */}
      <QuestionnaireList
        questionnaires={questionnaires}
        isAdmin={isAdmin}
        onDelete={handleDelete}
        loadingIds={loadingIds}
      />
    </div>
  );
}
