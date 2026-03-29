import { useState, useEffect } from 'react'

function PeerForum({ userId }) {
  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [replyText, setReplyText] = useState('')

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts')
      const data = await response.json()
      setPosts(data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  const handlePost = async (e) => {
    e.preventDefault()
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newPost, userId })
      })
      setNewPost('')
      fetchPosts()
    } catch (error) {
      console.error('Error posting:', error)
    }
  }

  const handleReply = async (e) => {
    e.preventDefault()
    try {
      await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: replyTo, content: replyText })
      })
      setReplyTo(null)
      setReplyText('')
      fetchPosts()
    } catch (error) {
      console.error('Error replying:', error)
    }
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Peer Forum</h2>
      <form onSubmit={handlePost} className="mb-6">
        <textarea
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Share your thoughts..."
          className="w-full h-20 p-3 bg-gray-700 border border-gray-600 rounded"
          required
        />
        <button type="submit" className="mt-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded">
          Post
        </button>
      </form>
      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-gray-700 p-4 rounded">
            <p>{post.content}</p>
            <button
              onClick={() => setReplyTo(post.id)}
              className="mt-2 text-blue-400 hover:text-blue-300"
            >
              Reply
            </button>
            {replyTo === post.id && (
              <form onSubmit={handleReply} className="mt-2">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Your reply..."
                  className="w-full h-16 p-2 bg-gray-600 border border-gray-500 rounded"
                  required
                />
                <button type="submit" className="mt-1 bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="mt-1 ml-2 bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-sm"
                >
                  Cancel
                </button>
              </form>
            )}
            {post.replies && post.replies.map((reply, i) => (
              <div key={i} className="mt-2 ml-4 bg-gray-600 p-2 rounded">
                {reply}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default PeerForum