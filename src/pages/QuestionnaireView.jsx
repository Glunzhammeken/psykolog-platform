import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function QuestionnaireView() {
  const { id } = useParams();
  const [questionnaire, setQuestionnaire] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setError(null);

      // 1. Tjek om bruger er logget ind
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Du skal være logget ind for at se dette spørgeskema.");
        setLoading(false);
        return;
      }

      // 2. Hent spørgeskema
      const { data, error } = await supabase
        .from("questionnaires")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        setError("Spørgeskema ikke fundet.");
        setLoading(false);
        return;
      }

      // 3. Tjek om brugerens ID er i sent_to array
      if (!data.sent_to?.includes(user.id)) {
        setError("Du har ikke adgang til dette spørgeskema.");
        setLoading(false);
        return;
      }

      setQuestionnaire(data);
      setLoading(false);
    };

    fetchData();
  }, [id]);

  if (loading) return <p>Indlæser...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-2">{questionnaire.title}</h1>
      <p className="mb-4">{questionnaire.description}</p>
      {/* Her kan vi senere tilføje formular til at svare */}
    </div>
  );
}
