require('dotenv').config({ path: './.env' })

const express = require('express')
const cors = require('cors')
const { HfInference } = require('@huggingface/inference')
const db = require('./db')
const authRoutes = require('./routes/auth')

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Load database
db

// Auth routes
app.use('/auth', authRoutes)

const client = new HfInference({ apiKey: process.env.HF_API_KEY || 'hf_dummy_key' })

// In-memory storage for peer forum
let posts = []
let postIdCounter = 1

// Expected topics for knowledge scoring
const expectedTopics = {
  'computer networks': ['flow control', 'congestion control', 'ACK', 'window size', 'TCP', 'UDP', 'IP', 'routing'],
  'algorithms': ['sorting', 'searching', 'time complexity', 'space complexity', 'recursion', 'dynamic programming'],
  'data structures': ['array', 'linked list', 'stack', 'queue', 'tree', 'graph', 'hash table']
}

// Helper functions
function extractTopics(text) {
  const allTopics = Object.values(expectedTopics).flat()
  return allTopics.filter(topic => text.toLowerCase().includes(topic.toLowerCase()))
}

function detectMissingTopics(extracted, subject) {
  if (!expectedTopics[subject]) return []
  return expectedTopics[subject].filter(topic => !extracted.includes(topic))
}

function calculateKnowledgeScore(found, total) {
  return total > 0 ? Math.round((found / total) * 100) : 0
}

function cleanText(text) {
  return text.trim().replace(/\s+/g, ' ')
}

async function callLLM(prompt) {
  try {
    const response = await client.textGeneration({
      model: 'Qwen/Qwen2.5-7B-Instruct',
      inputs: prompt,
      parameters: { max_new_tokens: 1000, temperature: 0.7 }
    })
    return response.generated_text || ''
  } catch (error) {
    console.error('LLM Error:', error)
    return ''
  }
}

function parseLLMResponse(text) {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error('Parse error:', e)
  }
  return null
}

// API Routes
app.post('/api/notes', async (req, res) => {
  try {
    const { text, userId } = req.body
    if (!text) return res.status(400).json({ error: 'Text required' })

    const cleanedText = cleanText(text)

    // Preprocess
    const subject = 'computer networks' // Simple assumption

    // LLM call
    const prompt = `Convert the following notes into structured format. Return ONLY valid JSON:
{
  "structured_notes": "detailed explanation here",
  "topics": ["topic1", "topic2"],
  "missing_context": ["missing1", "missing2"]
}

Notes: ${cleanedText}`

    const llmResponse = await callLLM(prompt)
    const parsed = parseLLMResponse(llmResponse)

    let structured_notes = parsed?.structured_notes || cleanedText
    let topics = parsed?.topics || extractTopics(cleanedText)
    let missing_context = parsed?.missing_context || []

    // Post-process
    const missingTopics = detectMissingTopics(topics, subject)
    missing_context = [...missing_context, ...missingTopics]

    const knowledge_score = calculateKnowledgeScore(topics.length, expectedTopics[subject].length)

    // Save to DB if userId
    if (userId) {
      db.run(
        'INSERT INTO notes (user_id, original_content, structured_content, topic) VALUES (?, ?, ?, ?)',
        [userId, text, structured_notes, topics.join(', ')],
        (err) => {
          if (err) console.error('DB save error:', err)
        }
      )
    }

    res.json({
      structured_notes,
      topics,
      missing_context,
      knowledge_score
    })
  } catch (error) {
    console.error('Notes API error:', error)
    res.status(500).json({ error: 'Processing failed' })
  }
})

app.post('/api/quiz', async (req, res) => {
  try {
    const { notes } = req.body
    if (!notes) return res.status(400).json({ error: 'Notes required' })

    const prompt = `Generate 5 multiple choice questions based on these notes. Return ONLY valid JSON array:
[
  {
    "question": "What is...?",
    "options": ["A", "B", "C", "D"],
    "correct": 0
  }
]

Notes: ${notes}`

    const llmResponse = await callLLM(prompt)
    const parsed = JSON.parse(llmResponse.match(/\[[\s\S]*\]/)[0])

    res.json({ questions: parsed })
  } catch (error) {
    console.error('Quiz API error:', error)
    res.status(500).json({ error: 'Quiz generation failed' })
  }
})

app.post('/api/posts', (req, res) => {
  const { content, userId } = req.body
  if (!content) return res.status(400).json({ error: 'Content required' })

  const post = { id: postIdCounter++, content, userId, replies: [] }
  posts.push(post)
  res.json(post)
})

app.get('/api/posts', (req, res) => {
  res.json(posts)
})

app.post('/api/reply', (req, res) => {
  const { postId, content } = req.body
  if (!postId || !content) return res.status(400).json({ error: 'Post ID and content required' })

  const post = posts.find(p => p.id === postId)
  if (!post) return res.status(404).json({ error: 'Post not found' })

  post.replies.push(content)
  res.json({ success: true })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})