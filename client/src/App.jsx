import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import NotesSection from './components/NotesSection'
import QuizSection from './components/QuizSection'
import PeerForum from './components/PeerForum'
import Login from './components/Login'
import Signup from './components/Signup'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900 text-white">
        <header className="bg-gray-800 p-4">
          <nav className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">AI Study Platform</h1>
            <div className="space-x-4">
              <Link to="/" className="hover:underline">Home</Link>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/signup" className="hover:underline">Sign Up</Link>
            </div>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={
            <main className="container mx-auto p-4 space-y-8">
              <NotesSection />
              <QuizSection />
              <PeerForum />
            </main>
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App