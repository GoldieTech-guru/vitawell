'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import { ArrowLeft, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react'

interface Message {
  id: string
  text: string
  from: 'user' | 'bot'
  timestamp: Date
}

const suggestions = [
  'What are common causes of headaches?',
  'Tips for better sleep',
  'Healthy Nigerian meal ideas',
  'How much exercise do I need weekly?',
  'Ways to reduce stress',
  'What are malaria symptoms?',
]

export default function AIChatbotPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m VitaWell AI, your health assistant. I can provide general health information, wellness tips, and answer your questions about fitness, nutrition, and more. How can I help you today? 💚',
      from: 'bot',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
  }, [user, loading])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const messageText = text || input
    if (!messageText.trim() || sending) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText.trim(),
      from: 'user',
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setSending(true)

    try {
      const { data } = await api.post('/chatbot/chat', { message: messageText.trim() })
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.data.reply,
        from: 'bot',
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I\'m having trouble responding. Please try again.',
        from: 'bot',
        timestamp: new Date(),
      }])
    }
    setSending(false)
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard" className="p-1.5 hover:bg-gray-100 rounded-xl">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 text-sm">VitaWell AI</h1>
            <p className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Online
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-2 max-w-[80%] ${msg.from === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.from === 'user' ? 'bg-gray-200' : 'bg-gradient-to-br from-emerald-500 to-teal-600'
              }`}>
                {msg.from === 'user' 
                  ? <User className="w-4 h-4 text-gray-600" />
                  : <Bot className="w-4 h-4 text-white" />
                }
              </div>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.from === 'user' 
                  ? 'bg-gray-900 text-white rounded-br-md' 
                  : 'bg-white border border-gray-200 text-gray-700 rounded-bl-md shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-400 mb-2 font-medium">SUGGESTED QUESTIONS</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => sendMessage(s)}
                className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask me anything about health..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm"
            disabled={sending}
          />
          <button onClick={() => sendMessage()} disabled={sending || !input.trim()}
            className="bg-gray-900 text-white px-4 py-3 rounded-xl hover:bg-gray-800 disabled:opacity-30 transition-colors">
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          AI can make mistakes. Always consult a doctor for medical advice.
        </p>
      </div>
    </div>
  )
}