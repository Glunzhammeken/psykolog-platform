import { useState } from "react";
import emailjs from "emailjs-com";
import { supabase } from "../lib/supabaseClient";

export default function SendQuestionnaireForm({ questionnaires }) {
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState("");
  const [emailAddresses, setEmailAddresses] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!selectedQuestionnaire || !emailAddresses.trim()) {
      setStatus("Vælg spørgeskema og indtast mindst én email-adresse");
      return;
    }

    // Split emails op
    const emails = emailAddresses
      .split(/[,\n]/)
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email && email.includes("@"));

    if (emails.length === 0) {
      setStatus("Ingen gyldige email-adresser fundet");
      return;
    }

    setLoading(true);
    setStatus("Sender invitationer...");

    try {
      const selectedQ = questionnaires.find((q) => q.id === selectedQuestionnaire);
      const questionnaireLink = `${window.location.origin}/questionnaires/${selectedQuestionnaire}`;

      // 1️⃣ Gem assignments i Supabase
      const assignments = emails.map((email) => ({
        email, // Vi gemmer email direkte, i stedet for user_id
        questionnaire_id: selectedQuestionnaire,
        assigned_at: new Date(),
      }));

      const { error: assignError } = await supabase
        .from("questionnaire_assignments")
        .insert(assignments);

      if (assignError) throw assignError;

      // 2️⃣ Send emails via EmailJS
      for (const email of emails) {
        await emailjs.send(
          "service_s6r2b1m",
          "template_x8oze56lJS",
          {
            to_email: email,
            title: selectedQ?.title,
            link: questionnaireLink,
          },
          "jMTA0g3WD3-yINK3uJS"
        );
      }

      setStatus(`Invitationer sendt til ${emails.length} modtagere!`);
      setEmailAddresses("");
      setSelectedQuestionnaire("");
    } catch (error) {
  console.error("Fejl ved afsendelse:", error?.text || error?.message || error);
  setStatus(`Fejl: ${error?.text || error?.message || "Ukendt fejl"}`);
}
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="border p-4 rounded mb-6">
      <h2 className="font-bold mb-2">Send spørgeskema-invitation via email</h2>

      {/* Vælg spørgeskema */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Vælg spørgeskema:</label>
        <select
          value={selectedQuestionnaire}
          onChange={(e) => setSelectedQuestionnaire(e.target.value)}
          className="border p-2 rounded w-full"
        >
          <option value="">Vælg spørgeskema</option>
          {questionnaires.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title}
            </option>
          ))}
        </select>
      </div>

      {/* Email adresser */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Email-adresser:</label>
        <textarea
          value={emailAddresses}
          onChange={(e) => setEmailAddresses(e.target.value)}
          placeholder="Indtast email-adresser (adskilt med komma eller ny linje)"
          className="border p-2 rounded w-full h-24 resize-none"
        />
        <p className="text-sm text-gray-600 mt-1">
          Du kan indtaste flere emails adskilt med komma eller på separate linjer
        </p>
      </div>

      {/* Preview af link */}
      {selectedQuestionnaire && (
        <div className="mb-4 p-2 bg-gray-100 rounded">
          <p className="text-sm font-semibold">Link der sendes:</p>
          <p className="text-sm text-blue-600 break-all">
            {window.location.origin}/questionnaires/{selectedQuestionnaire}
          </p>
        </div>
      )}

      <button
        onClick={handleSend}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Sender..." : "Send invitationer"}
      </button>

      {status && (
        <p
          className={`mt-2 text-sm ${
            status.includes("Fejl") ? "text-red-600" : "text-green-600"
          }`}
        >
          {status}
        </p>
      )}
    </div>
  );
}
