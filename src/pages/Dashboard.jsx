import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom" // 👈 import
import { supabase } from "../lib/supabaseClient"
import LogoutButton from "../components/LogoutButton"

export default function Dashboard({ user }) {
  const [profile, setProfile] = useState(null)
  const navigate = useNavigate() // 👈 hook

  useEffect(() => {
    const fetchProfile = async () => {
      console.log("Attempting to fetch profile for user:", user.id)
      
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      console.log("Supabase response:", { data, error })

      if (error) {
        console.error("Error fetching profile:", error)
        if (error.code === 'PGRST116') {
          console.log("Profile not found, creating new profile...")
          const { data: newProfile, error: createError } = await supabase
            .from("profiles")
            .insert({
              id: user.id,
              email: user.email,
              role: "user",
              admin_request: false
            })
            .select()
            .single()

          if (createError) {
            console.error("Error creating profile:", createError)
          } else {
            console.log("Created new profile:", newProfile)
            setProfile(newProfile)
          }
        }
      } else {
        console.log("Fetched profile:", data)
        setProfile(data)
      }
    }

    if (user) {
      fetchProfile()
    }
  }, [user])

  const requestAdminAccess = async () => {
    const { error } = await supabase
      .from("profiles")
      .update({ admin_request: true })
      .eq("id", user.id)

    if (error) {
      alert(error.message)
    } else {
      alert("Din anmodning er sendt!")
      setProfile((prev) => ({ ...prev, admin_request: true }))
    }
  }

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">Hej, {user?.email}</h2>
      <LogoutButton />

      
      {profile?.role === "user" && !profile?.admin_request && (
        <div className="mt-4">
          <button
            onClick={requestAdminAccess}
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
          >
            Anmod om admin-adgang
          </button>
        </div>
      )}

      {profile?.admin_request && (
        <p className="mt-4 text-gray-600">
          Du har allerede sendt en anmodning om admin-adgang.
        </p>
      )}

      <div className="mt-6 flex gap-4">
        {/* Link til spørgeskemaer */}
        <button
          onClick={() => navigate("/questionnaires")}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Gå til spørgeskemaer
        </button>
      </div>
    </div>
  )
}
