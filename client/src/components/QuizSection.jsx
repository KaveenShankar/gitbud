import { useState } from 'react'

function QuizSection() {
  const [notes, setNotes] = useState('')
  const [quiz, setQuiz] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      })
      const data = await response.json()
      setQuiz(data.questions)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Quiz Generation</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter notes or topics for quiz..."
          className="w-full h-24 p-3 bg-gray-700 border border-gray-600 rounded"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate Quiz'}
        </button>
      </form>
      {quiz && (
        <div className="mt-6 space-y-4">
          {quiz.map((q, i) => (
            <div key={i} className="bg-gray-700 p-4 rounded">
              <h3 className="font-semibold">{q.question}</h3>
              <div className="mt-2 space-y-1">
                {q.options.map((opt, j) => (
                  <div key={j} className={`p-2 rounded ${j === q.correct ? 'bg-green-600' : 'bg-gray-600'}`}>
                    {opt}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default QuizSection