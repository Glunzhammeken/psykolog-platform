import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function QuestionnaireNew({ user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return alert("Titel skal udfyldes");
    setLoading(true);

    const { data, error } = await supabase
      .from("questionnaires")
      .insert({
        title,
        description,
        created_by: user.id
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      console.error("Fejl ved oprettelse:", error);
      alert("Der opstod en fejl. Prøv igen.");
    } else {
      navigate(`/questionnaires/${data.id}/edit`);
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Opret nyt spørgeskema</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-semibold">Titel</label>
          <input
            type="text"
            className="border p-2 rounded w-full"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="block font-semibold">Beskrivelse</label>
          <textarea
            className="border p-2 rounded w-full"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? "Opretter..." : "Opret spørgeskema"}
        </button>
      </form>
    </div>
  );
}
