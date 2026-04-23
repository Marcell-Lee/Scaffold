import { useState, useRef, useEffect } from 'react'
import './App.css'

const API_BASE = 'http://localhost:3000/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
  image?: string
}

function App() {
  const [image, setImage] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [inputText, setInputText] = useState('')
  const [sessionId] = useState(() => `session-${Date.now()}`)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setImage(url)
      setImageFile(file)
    }
  }

  const handleUpload = async () => {
    if (!imageFile) return

    setLoading(true)
    const formData = new FormData()
    formData.append('image', imageFile)

    try {
      // OCR识别
      const res = await fetch(`${API_BASE}/ocr`, {
        method: 'POST',
        body: formData
      })
      const data = await res.json()

      if (data.success) {
        const questionText = data.data.text
        setMessages(prev => [...prev, {
          role: 'user',
          content: `题目：\n${questionText}`,
          image: `http://localhost:3000${data.data.url}`
        }])

        // 清空预览
        setImage(null)
        setImageFile(null)

        // 自动调用AI对话
        const chatRes = await fetch(`${API_BASE}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            message: `请帮我解答这道题目：\n${questionText}`
          })
        })
        const chatData = await chatRes.json()

        if (chatData.success) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: chatData.data.reply
          }])
        }
      } else {
        alert('识别失败: ' + data.error)
      }
    } catch (err) {
      alert('请求失败，请检查服务器是否启动')
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!inputText.trim() || loading) return

    const userMessage = inputText.trim()
    setInputText('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: userMessage })
      })
      const data = await res.json()

      if (data.success) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.data.reply
        }])
      } else {
        alert('发送失败: ' + data.error)
      }
    } catch (err) {
      alert('发送失败，请检查服务器')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setImage(null)
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="app">
      <h1>AI个性化家教</h1>

      <div className="chat-container">
        {messages.length === 0 ? (
          <p className="placeholder">拍照搜题，开始学习</p>
        ) : (
          <div className="messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                {msg.image && <img src={msg.image} alt="题目" className="msg-image" />}
                <p>{msg.content}</p>
              </div>
            ))}
            {loading && <div className="message assistant loading">思考中...</div>}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="input-section">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="输入你的回答或问题..."
          className="chat-input"
        />
        <button onClick={handleSendMessage} className="send-btn" disabled={loading}>
          发送
        </button>
      </div>

      <div className="camera-section">
        {image && (
          <div className="preview-container">
            <img src={image} alt="预览" className="preview" />
            <div className="preview-actions">
              <button onClick={handleCancel} className="btn-cancel">取消</button>
              <button onClick={handleUpload} className="btn-submit" disabled={loading}>
                {loading ? '识别中...' : '确认识别'}
              </button>
            </div>
          </div>
        )}

        <label className="camera-btn">
          📷 拍照搜题
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleCapture}
            hidden
          />
        </label>
      </div>
    </div>
  )
}

export default App