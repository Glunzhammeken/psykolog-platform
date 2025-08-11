import { Link } from "react-router-dom";

export default function QuestionnaireList({ questionnaires = [], isAdmin, onDelete, loadingIds = [] }) {
  return (
    <div className="space-y-4">
      {isAdmin && (
        <div>
          <Link
            to="/questionnaires/new"
            className="inline-block bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
          >
            ➕ Opret spørgeskema
          </Link>
        </div>
      )}

      {questionnaires.length > 0 ? (
        <ul className="space-y-3">
          {questionnaires.map((q) => {
            const isDeleting = loadingIds.includes(q.id);

            return (
              <li
                key={q.id}
                className="border border-gray-200 p-4 rounded shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="font-bold text-lg">{q.title}</h3>
                {q.description && (
                  <p className="text-sm text-gray-600 mt-1">{q.description}</p>
                )}

                {isAdmin && (
                  <div className="mt-2 flex items-center gap-3">
                    <Link
                      to={`/questionnaires/${q.id}/edit`}
                      className="text-blue-500 hover:text-blue-600 underline"
                    >
                      ✏️ Rediger
                    </Link>

                    <button
                      onClick={() => onDelete(q.id)}
                      disabled={isDeleting}
                      className={`px-3 py-1 rounded text-white ${
                        isDeleting
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-red-500 hover:bg-red-600"
                      }`}
                    >
                      {isDeleting ? "Sletter..." : "🗑️ Slet"}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-gray-500 italic">Ingen spørgeskemaer fundet.</p>
      )}
    </div>
  );
}
