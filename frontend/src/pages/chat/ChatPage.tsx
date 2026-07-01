import { useState, useRef, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import toast from 'react-hot-toast'
import { Send, MessageSquare, Bot, User, Trash2, Lightbulb } from 'lucide-react'
import { chatApi } from '../../api'
import { ChatMessage } from '../../types'
import { PageHeader, Spinner } from '../../components/common'

const SUGGESTED_PROMPTS = [
  'What is Boundary Value Analysis? Give me an example.',
  'How do I write a good bug report?',
  'Explain Equivalence Partitioning with an example.',
  'What test cases should I write for a login form?',
  'What is the difference between severity and priority?',
  'How should I approach regression testing for a new release?',
  'What accessibility tests should every web app have?',
  'Explain decision table testing with an example.',
]

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isUser ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
      }`}>
        {isUser
          ? <User size={15} className="text-white" />
          : <Bot size={15} className="text-gray-600 dark:text-gray-300" />
        }
      </div>
      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
        isUser
          ? 'bg-primary-600 text-white rounded-tr-sm'
          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm'
      }`}>
        {/* Render markdown-like formatting */}
        {msg.content.split('\n').map((line, i) => {
          if (line.startsWith('### ')) return <h4 key={i} className="font-bold mt-2 mb-0.5">{line.slice(4)}</h4>
          if (line.startsWith('## ')) return <h3 key={i} className="font-bold text-base mt-2 mb-0.5">{line.slice(3)}</h3>
          if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} className="block mt-1">{line.slice(2, -2)}</strong>
          if (line.startsWith('- ') || line.startsWith('• ')) return <li key={i} className="ml-4 list-disc">{line.slice(2)}</li>
          if (line.match(/^\d+\. /)) return <li key={i} className="ml-4 list-decimal">{line.replace(/^\d+\. /, '')}</li>
          if (line === '') return <br key={i} />
          return <span key={i} className="block">{line}</span>
        })}
      </div>
    </div>
  )
}

export default function ChatPage() {
  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem('chatSessionId')
    if (stored) return stored
    const id = uuidv4()
    sessionStorage.setItem('chatSessionId', id)
    return id
  })
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    // Load history
    chatApi.getHistory(sessionId)
      .then(r => {
        if (r.data.data?.length > 0) {
          setMessages(r.data.data.map((m: { role: string; content: string }) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          })))
        }
      })
      .catch(() => {})
  }, [sessionId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const userMsg: ChatMessage = { role: 'user', content: trimmed }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await chatApi.send(trimmed, sessionId)
      const reply = res.data.data.message
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      toast.error('Failed to get response')
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const clearChat = () => {
    sessionStorage.removeItem('chatSessionId')
    setMessages([])
    window.location.reload()
  }

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="flex items-start justify-between mb-4">
        <PageHeader
          title="AI QA Assistant"
          subtitle="Ask anything about testing techniques, bug writing, or test design"
        />
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn-secondary py-1.5 px-3 text-xs text-gray-500">
            <Trash2 size={13} /> Clear
          </button>
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto card p-4 mb-4 space-y-4 min-h-0">
        {/* Welcome */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-4">
              <Bot size={28} className="text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Your QA Assistant</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Ask me about testing techniques, how to write bug reports, test design, equivalence partitioning, and more.
            </p>
            {/* Suggested Prompts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {SUGGESTED_PROMPTS.slice(0, 6).map(prompt => (
                <button
                  key={prompt}
                  onClick={() => send(prompt)}
                  className="text-left text-xs bg-gray-50 dark:bg-gray-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 border border-gray-200 dark:border-gray-700 hover:border-primary-300 rounded-xl px-3 py-2.5 transition-colors text-gray-700 dark:text-gray-300 flex items-start gap-2"
                >
                  <Lightbulb size={12} className="text-primary-500 mt-0.5 shrink-0" />
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} />
        ))}

        {/* Loading indicator */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shrink-0">
              <Bot size={15} className="text-gray-600 dark:text-gray-300" />
            </div>
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="card p-3 flex items-end gap-3">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about testing techniques, bug writing, test design… (Enter to send, Shift+Enter for new line)"
          rows={2}
          className="flex-1 resize-none bg-transparent border-0 outline-none text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 min-h-[48px] max-h-32"
        />
        <button
          onClick={() => send(input)}
          disabled={!input.trim() || loading}
          className="p-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-colors shrink-0"
        >
          {loading ? <Spinner size={18} /> : <Send size={18} />}
        </button>
      </div>
    </div>
  )
}
