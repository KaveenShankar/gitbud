import { useState } from 'react'

function NotesSection({ userId }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: input, userId })
      })
      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Notes Processing</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste your messy notes here..."
          className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Generate Notes'}
        </button>
      </form>
      {result && (
        <div className="mt-6 space-y-4">
          <div>
            <h3 className="font-semibold">Structured Notes:</h3>
            <p className="bg-gray-700 p-3 rounded mt-2">{result.structured_notes}</p>
          </div>
          <div>
            <h3 className="font-semibold">Missing Context:</h3>
            <ul className="bg-gray-700 p-3 rounded mt-2 list-disc list-inside">
              {result.missing_context.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Topics:</h3>
            <div className="bg-gray-700 p-3 rounded mt-2 flex flex-wrap gap-2">
              {result.topics.map((topic, i) => (
                <span key={i} className="bg-blue-600 px-2 py-1 rounded text-sm">{topic}</span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold">Knowledge Score: {result.knowledge_score}%</h3>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotesSection