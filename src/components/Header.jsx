import { Link } from "react-router-dom"

export default function Header({ user }) {
  return (
    <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
      <h1 className="text-lg font-bold">Psykolog Platform</h1>
      <nav className="space-x-4">
        {!user ? (
          <>
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/register" className="hover:underline">Register</Link>
          </>
        ) : (
          <Link to="/dashboard" className="hover:underline">Dashboard</Link>
        )}
      </nav>
    </header>
  )
}
