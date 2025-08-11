// src/pages/QuestionnaireEdit.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function QuestionnaireEdit({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questionnaire, setQuestionnaire] = useState(null);
  const [loading, setLoading] = useState(true);

  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newQuestionType, setNewQuestionType] = useState("text");

  // Hent spørgeskema + spørgsmål
  useEffect(() => {
    loadQuestionnaire();
    loadQuestions();
  }, [id]);

  async function loadQuestionnaire() {
    const { data, error } = await supabase
      .from("questionnaires")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Fejl ved hentning af spørgeskema:", error);
    } else {
      setQuestionnaire(data);
    }
    setLoading(false);
  }

  async function loadQuestions() {
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .eq("questionnaire_id", id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Fejl ved hentning af spørgsmål:", error);
    } else {
      setQuestions(data);
    }
  }

  async function addQuestion() {
    if (!newQuestionText.trim()) return;

    const { error } = await supabase
      .from("questions")
      .insert({
        questionnaire_id: id,
        question_text: newQuestionText,
        question_type: newQuestionType
      });

    if (error) {
      console.error("Fejl ved oprettelse af spørgsmål:", error);
    } else {
      setNewQuestionText("");
      setNewQuestionType("text");
      loadQuestions();
    }
  }

  async function deleteQuestion(qId) {
    const { error } = await supabase
      .from("questions")
      .delete()
      .eq("id", qId);

    if (error) {
      console.error("Fejl ved sletning:", error);
    } else {
      loadQuestions();
    }
  }

  if (loading) return <p>Indlæser...</p>;
  if (!questionnaire) return <p>Spørgeskema ikke fundet</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Tilføj spørgsmål til spørgeskema</h1>

      {/* Titel (kun visning) */}
      <h2 className="text-xl font-semibold mb-2">{questionnaire.title}</h2>

      {/* Beskrivelse (kun visning) */}
      {questionnaire.description && (
        <p className="mb-6 text-gray-700">{questionnaire.description}</p>
      )}

      {/* Tilføj spørgsmål */}
      <h3 className="text-lg font-bold mb-2">Spørgsmål</h3>
      <div className="flex gap-2 mb-4">
        <input
          className="border p-2 rounded flex-1"
          placeholder="Skriv dit spørgsmål her..."
          value={newQuestionText}
          onChange={(e) => setNewQuestionText(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={newQuestionType}
          onChange={(e) => setNewQuestionType(e.target.value)}
        >
          <option value="text">Tekst</option>
          <option value="multiple_choice">Multiple choice</option>
        </select>
        <button
          onClick={addQuestion}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Tilføj
        </button>
      </div>

      {/* Liste over spørgsmål */}
      {questions.length === 0 ? (
        <p>Ingen spørgsmål tilføjet endnu.</p>
      ) : (
        <ul className="space-y-2">
          {questions.map((q) => (
            <li
              key={q.id}
              className="border p-3 rounded flex justify-between items-center"
            >
              <div>
                <p className="font-semibold">{q.question_text}</p>
                <p className="text-sm text-gray-500">Type: {q.question_type}</p>
              </div>
              <button
                onClick={() => deleteQuestion(q.id)}
                className="text-red-500 hover:underline"
              >
                Slet
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Tilbage-knap */}
      <button
        onClick={() => navigate("/questionnaires")}
        className="mt-6 bg-gray-300 px-4 py-2 rounded"
      >
        Tilbage til oversigten
      </button>
    </div>
  );
}
