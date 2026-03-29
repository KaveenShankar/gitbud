import { useState } from 'react'

function AuthSection({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({ name: '', username: '', password: '' })
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup'
      const body = isLogin
        ? { username: formData.username, password: formData.password }
        : formData

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const data = await response.json()

      if (data.success) {
        if (isLogin) {
          onLogin({ ...data.user, streak: data.streak })
        }
        setMessage(data.message)
        setFormData({ name: '', username: '', password: '' })
      } else {
        setMessage(data.message)
      }
    } catch (error) {
      setMessage('Error occurred')
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="flex space-x-4">
      <form onSubmit={handleSubmit} className="flex space-x-2">
        {!isLogin && (
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            className="px-3 py-2 bg-gray-700 border border-gray-600 rounded"
            required
          />
        )}
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          className="px-3 py-2 bg-gray-700 border border-gray-600 rounded"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="px-3 py-2 bg-gray-700 border border-gray-600 rounded"
          required
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded">
          {isLogin ? 'Login' : 'Signup'}
        </button>
      </form>
      <button
        onClick={() => setIsLogin(!isLogin)}
        className="text-blue-400 hover:text-blue-300"
      >
        {isLogin ? 'Need account?' : 'Have account?'}
      </button>
      {message && <p className="text-yellow-400">{message}</p>}
    </div>
  )
}

export default AuthSection