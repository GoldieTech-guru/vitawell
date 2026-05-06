'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import {
  ArrowLeft, Play, Pause, Heart, BookOpen, Wind, Moon, Sun, Brain,
  Clock, Check, ChevronRight, Sparkles, Smile, Music, StopCircle
} from 'lucide-react'

export default function WellnessPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  const [activeTab, setActiveTab] = useState('meditate')
  const [meditations, setMeditations] = useState<any[]>([])
  const [breathing, setBreathing] = useState<any[]>([])
  const [prompts, setPrompts] = useState<any>({ prompts: [], daily: '' })
  const [tips, setTips] = useState<any[]>([])
  const [stats, setStats] = useState({ meditationMinutes: 0, totalSessions: 0, journalEntries: 0 })
  const [selectedMeditation, setSelectedMeditation] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timer, setTimer] = useState(0)
  const [breathActive, setBreathActive] = useState<any>(null)
  const [breathPhase, setBreathPhase] = useState('inhale')
  const [breathCount, setBreathCount] = useState(0)
  const [journalContent, setJournalContent] = useState('')
  const [journalMood, setJournalMood] = useState('')
  const [journalEntries, setJournalEntries] = useState<any[]>([])
  const [successMsg, setSuccessMsg] = useState('')
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
    if (user) {
      loadMeditations()
      loadBreathing()
      loadPrompts()
      loadTips()
      loadStats()
      loadJournal()
    }
    return () => { if (audio) { audio.pause(); audio.src = '' } }
  }, [user, loading])

  const loadMeditations = async () => {
    const { data } = await api.get('/wellness/meditations')
    if (data.success) setMeditations(data.data)
  }
  const loadBreathing = async () => {
    const { data } = await api.get('/wellness/breathing')
    if (data.success) setBreathing(data.data)
  }
  const loadPrompts = async () => {
    const { data } = await api.get('/wellness/prompts')
    if (data.success) setPrompts(data.data)
  }
  const loadTips = async () => {
    const { data } = await api.get('/wellness/tips')
    if (data.success) setTips(data.data)
  }
  const loadStats = async () => {
    const { data } = await api.get('/wellness/stats')
    if (data.success) setStats(data.data)
  }
  const loadJournal = async () => {
    const { data } = await api.get('/wellness/journal')
    if (data.success) setJournalEntries(data.data)
  }

  // Meditation player
  const startMeditation = (med: any) => {
    if (audio) { audio.pause(); audio.src = '' }
    const newAudio = new Audio(med.audioUrl)
    setAudio(newAudio)
    setSelectedMeditation(med)
    setTimer(med.duration * 60)
    setIsPlaying(true)
    newAudio.play()
    newAudio.onended = async () => {
      setIsPlaying(false)
      await api.post('/wellness/meditate', { meditationId: med.id, duration: med.duration, completed: true })
      loadStats()
      setSuccessMsg('Meditation complete! 🧘✨')
      setTimeout(() => setSuccessMsg(''), 4000)
    }
  }

  const togglePlay = () => {
    if (!audio) return
    if (isPlaying) { audio.pause(); setIsPlaying(false) }
    else { audio.play(); setIsPlaying(true) }
  }

  const stopMeditation = () => {
    if (audio) { audio.pause(); audio.src = '' }
    setIsPlaying(false)
    setSelectedMeditation(null)
    setTimer(0)
  }

  // Timer countdown
  useEffect(() => {
    if (!isPlaying || timer <= 0) return
    const interval = setInterval(() => setTimer(t => t - 1), 1000)
    return () => clearInterval(interval)
  }, [isPlaying, timer])

  // Breathing exercise
  const startBreathing = (exercise: any) => {
    setBreathActive(exercise)
    setBreathCount(0)
    runBreathCycle(exercise, 0)
  }

  const runBreathCycle = (exercise: any, count: number) => {
    if (count >= exercise.rounds) { setBreathActive(null); return }
    
    const { inhale, hold1, exhale, hold2 } = exercise.pattern
    setBreathPhase('inhale')
    setTimeout(() => {
      if (hold1 > 0) { setBreathPhase('hold'); setTimeout(() => {
        setBreathPhase('exhale'); setTimeout(() => {
          if (hold2 > 0) { setBreathPhase('rest'); setTimeout(() => {
            setBreathCount(count + 1); runBreathCycle(exercise, count + 1)
          }, hold2 * 1000) }
          else { setBreathCount(count + 1); runBreathCycle(exercise, count + 1) }
        }, exhale * 1000)
      }, hold1 * 1000) }
      else {
        setBreathPhase('exhale'); setTimeout(() => {
          setBreathCount(count + 1); runBreathCycle(exercise, count + 1)
        }, exhale * 1000)
      }
    }, inhale * 1000)
  }

  // Journal
  const saveJournal = async () => {
    if (!journalContent.trim()) return
    try {
      await api.post('/wellness/journal', { content: journalContent, mood: journalMood })
      setJournalContent('')
      setJournalMood('')
      loadJournal()
      loadStats()
      setSuccessMsg('Journal entry saved! 📝')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return null

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 pb-24">
      <div className="max-w-4xl mx-auto px-4 py-6">
        
        {/* Success Toast */}
        {successMsg && (
          <div className="fixed top-4 right-4 bg-purple-500 text-white px-5 py-3 rounded-2xl shadow-xl z-50 animate-fadeIn font-semibold text-sm">
            {successMsg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard" className="p-2.5 hover:bg-white rounded-xl transition-colors shadow-sm">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Mental Wellness 🧘</h1>
            <p className="text-gray-500 text-sm">{stats.meditationMinutes} mins meditated • {stats.journalEntries} journal entries</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-white rounded-2xl p-1.5 mb-6 shadow-sm border border-gray-100">
          {[
            { id: 'meditate', label: 'Meditate', icon: Music },
            { id: 'breathe', label: 'Breathe', icon: Wind },
            { id: 'journal', label: 'Journal', icon: BookOpen },
            { id: 'tips', label: 'Self-Care', icon: Heart },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition-all ${
                activeTab === tab.id ? 'bg-purple-500 text-white shadow-lg' : 'text-gray-500 hover:text-purple-500'
              }`}>
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {/* ===== MEDITATION TAB ===== */}
        {activeTab === 'meditate' && (
          <>
            {selectedMeditation ? (
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 text-center animate-fadeIn">
                <div className="w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  {isPlaying ? <Music className="w-16 h-16 text-white animate-pulse" /> : <Play className="w-16 h-16 text-white ml-2" />}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{selectedMeditation.title}</h2>
                <p className="text-4xl font-extrabold text-purple-500 my-4">{formatTime(timer)}</p>
                <div className="flex justify-center gap-4 mb-4">
                  <button onClick={togglePlay} className="w-16 h-16 bg-purple-500 text-white rounded-full flex items-center justify-center hover:bg-purple-600 transition-all shadow-lg">
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                  </button>
                  <button onClick={stopMeditation} className="w-16 h-16 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-all shadow-lg">
                    <StopCircle className="w-6 h-6" />
                  </button>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line bg-gray-50 rounded-xl p-4">{selectedMeditation.steps}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {meditations.map(med => (
                  <div key={med.id} onClick={() => startMeditation(med)}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all">
                    <div className="h-32 overflow-hidden relative">
                      <img src={med.image} alt={med.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <span className="absolute top-2 left-2 bg-white/90 px-2 py-1 rounded-lg text-xs font-bold">{med.duration} min</span>
                      <span className="absolute bottom-2 left-2 text-white font-bold text-sm">{med.title}</span>
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-gray-500">{med.description}</p>
                      <button className="mt-2 w-full bg-purple-500 text-white py-2 rounded-xl font-semibold text-sm hover:bg-purple-600 transition-colors flex items-center justify-center gap-1">
                        <Play className="w-3 h-3" /> Start
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== BREATHING TAB ===== */}
        {activeTab === 'breathe' && (
          <>
            {breathActive ? (
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 text-center animate-fadeIn">
                <h2 className="text-xl font-bold text-gray-900 mb-2">{breathActive.title}</h2>
                <p className="text-gray-500 mb-6">Round {breathCount + 1} of {breathActive.rounds}</p>
                
                <div className={`w-48 h-48 rounded-full flex items-center justify-center mx-auto mb-6 transition-all duration-300 shadow-2xl ${
                  breathPhase === 'inhale' ? 'bg-gradient-to-br from-blue-300 to-blue-500 scale-110' :
                  breathPhase === 'hold' ? 'bg-gradient-to-br from-purple-300 to-purple-500 scale-100' :
                  breathPhase === 'exhale' ? 'bg-gradient-to-br from-pink-300 to-pink-500 scale-90' :
                  'bg-gradient-to-br from-gray-300 to-gray-500 scale-100'
                }`}>
                  <span className="text-4xl font-extrabold text-white">
                    {breathPhase === 'inhale' ? '🫁' : breathPhase === 'hold' ? '⏸️' : breathPhase === 'exhale' ? '💨' : '😌'}
                  </span>
                </div>
                
                <div className="text-3xl font-extrabold text-purple-600 uppercase mb-2">{breathPhase}</div>
                <p className="text-gray-500 text-sm mb-6">Follow the circle</p>
                
                <button onClick={() => setBreathActive(null)} className="bg-red-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-600 transition-colors">
                  End Session
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {breathing.map(ex => (
                  <div key={ex.id} onClick={() => startBreathing(ex)}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center text-2xl shadow-md">{ex.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{ex.title}</h3>
                      <p className="text-sm text-gray-500">{ex.description}</p>
                      <p className="text-xs text-purple-500 mt-1">{ex.rounds} rounds</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== JOURNAL TAB ===== */}
        {activeTab === 'journal' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-5 border border-purple-100">
              <p className="text-sm text-purple-600 font-medium mb-1">📝 Daily Prompt</p>
              <p className="text-gray-800 font-semibold">{prompts.daily}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <textarea value={journalContent} onChange={(e) => setJournalContent(e.target.value)}
                placeholder="Write your thoughts here..."
                rows={5}
                className="w-full border-none outline-none resize-none text-gray-700 placeholder-gray-400" />
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div className="flex gap-2">
                  {['😊', '😐', '😔', '😤', '🥰', '😴'].map(emoji => (
                    <button key={emoji} onClick={() => setJournalMood(emoji)}
                      className={`text-2xl p-1.5 rounded-xl transition-all ${journalMood === emoji ? 'bg-purple-100 scale-125' : 'hover:bg-gray-100'}`}>
                      {emoji}
                    </button>
                  ))}
                </div>
                <button onClick={saveJournal} disabled={!journalContent.trim()}
                  className="bg-purple-500 text-white px-5 py-2 rounded-xl font-semibold hover:bg-purple-600 transition-colors disabled:opacity-50">
                  Save Entry
                </button>
              </div>
            </div>

            {journalEntries.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Recent Entries</h3>
                <div className="space-y-2">
                  {journalEntries.slice(0, 5).map((entry: any, i: number) => (
                    <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                      <p className="text-gray-700 text-sm">{entry.content}</p>
                      <div className="flex justify-between mt-2">
                        <span className="text-lg">{entry.mood || '📝'}</span>
                        <span className="text-xs text-gray-400">{new Date(entry.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== SELF-CARE TIPS ===== */}
        {activeTab === 'tips' && (
          <div className="space-y-3">
            {tips.map((tip, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4 hover:shadow-md transition-all">
                <div className="text-4xl">{tip.emoji}</div>
                <div>
                  <h3 className="font-bold text-gray-900">{tip.title}</h3>
                  <p className="text-sm text-gray-500">{tip.description}</p>
                </div>
                <Check className="w-5 h-5 text-green-500 ml-auto" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}