import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const handleSignup = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    const { error } = await supabase.auth.signUp({
      email,
      password
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Tjek din email for at bekræfte kontoen.')
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSignup} className="max-w-sm mx-auto p-4 bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-4">Opret konto</h2>
      {message && <p className="text-sm text-red-500 mb-2">{message}</p>}
      <input
        type="email"
        placeholder="Email"
        className="w-full p-2 mb-2 border rounded"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Adgangskode"
        className="w-full p-2 mb-4 border rounded"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
      >
        {loading ? 'Opretter...' : 'Opret konto'}
      </button>
    </form>
  )
}
