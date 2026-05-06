'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import {
  Heart, Activity, UtensilsCrossed, Brain, Calendar,
  LogOut, Home, User, Plus, TrendingUp, Droplets,
  Award, Zap, Bot, Smile, Stethoscope, Frown, Meh, BookOpen, Angry, Laugh, Minus,
  Cross,
} from 'lucide-react'

interface DashboardStats {
  steps: number; stepsTarget: number;
  calories: number; caloriesTarget: number;
  water: number; waterTarget: number;
  mood: string | null; moodNote: string;
  streak: number;
}

const moodOptions = [
  { value: 'great', label: 'Great', icon: Laugh, color: 'text-green-500', bg: 'bg-green-50' },
  { value: 'good', label: 'Good', icon: Smile, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { value: 'okay', label: 'Okay', icon: Meh, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  { value: 'bad', label: 'Bad', icon: Frown, color: 'text-orange-500', bg: 'bg-orange-50' },
  { value: 'terrible', label: 'Terrible', icon: Angry, color: 'text-red-500', bg: 'bg-red-50' },
]

export default function DashboardPage() {
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const [greeting, setGreeting] = useState('')
  const [stats, setStats] = useState<DashboardStats>({
    steps: 0, stepsTarget: 10000,
    calories: 0, caloriesTarget: 2000,
    water: 0, waterTarget: 8,
    mood: null, moodNote: '', streak: 0,
  })
  const [showMoodPicker, setShowMoodPicker] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
      return
    }

    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good Morning')
    else if (hour < 17) setGreeting('Good Afternoon')
    else setGreeting('Good Evening')

    if (user) fetchDashboardData()
  }, [user, loading])

  const fetchDashboardData = async () => {
    try {
      const { data } = await api.get('/health-stats/dashboard')
      if (data.success) setStats(data.data)
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

const updateSteps = async (action: string, amount: number) => {
    // Optimistic update - change UI immediately
    setStats(prev => ({
      ...prev,
      steps: action === 'add' ? prev.steps + amount : Math.max(0, prev.steps - amount),
    }))
    
    try {
      await api.put('/health-stats/steps', { steps: amount, action })
    } catch (error) {
      // Revert on error
      await fetchDashboardData()
    }
  }

const updateWater = async (action: string, amount: number) => {
    setStats(prev => ({
      ...prev,
      water: action === 'add' ? prev.water + amount : Math.max(0, prev.water - amount),
    }))
    
    try {
      await api.put('/health-stats/water', { glasses: amount, action })
    } catch (error) {
      await fetchDashboardData()
    }
  }

const updateCalories = async (action: string, amount: number) => {
    setStats(prev => ({
      ...prev,
      calories: action === 'add' ? prev.calories + amount : Math.max(0, prev.calories - amount),
    }))
    
    try {
      await api.put('/health-stats/calories', { calories: amount, action })
    } catch (error) {
      await fetchDashboardData()
    }
  }
const updateMood = async (mood: string) => {
    setStats(prev => ({ ...prev, mood }))
    setShowMoodPicker(false)
    
    try {
      await api.put('/health-stats/mood', { mood, note: '' })
    } catch (error) {
      await fetchDashboardData()
    }
  }

  const getCurrentMood = () => {
    return moodOptions.find(m => m.value === stats.mood) || null
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  const currentMood = getCurrentMood()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 pb-20 md:pb-0">
      {/* Top Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Link href="/dashboard">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
              </Link>
              <span className="text-xl font-bold hidden sm:block">Vita<span className="text-green-500">Well</span></span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-xl transition-colors text-gray-400 hover:text-red-500" title="Logout">
                <LogOut className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-green-600">{user.fullName?.charAt(0)?.toUpperCase()}</span>
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{user.fullName}</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-8 animate-fadeIn">
          <h1 className="text-3xl font-bold text-gray-900">{greeting}, {user.fullName?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 mt-1">Here's your health overview for today</p>
          {stats.streak > 0 && (
            <div className="inline-flex items-center gap-2 mt-2 bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">🔥 {stats.streak} Day Streak!</div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {/* Steps */}
          <div className="card hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center"><Activity className="w-5 h-5 text-green-500" /></div>
              <span className="text-sm text-gray-500">Steps</span>
            </div>
<div className="text-2xl font-bold text-gray-900">{stats.steps.toLocaleString()}</div>            <div className="text-xs text-gray-400">Target: {stats.stepsTarget.toLocaleString()}</div>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
              <div className="bg-green-500 h-1.5 rounded-full transition-all" style={{ width: `${Math.min((stats.steps / stats.stepsTarget) * 100, 100)}%` }} />
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => updateSteps('add', 500)} className="flex-1 py-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors">+500</button>
              <button onClick={() => updateSteps('subtract', 500)} className="flex-1 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">-500</button>
            </div>
          </div>

          {/* Calories */}
          <div className="card hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center"><UtensilsCrossed className="w-5 h-5 text-orange-500" /></div>
              <span className="text-sm text-gray-500">Calories</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.calories.toLocaleString()}</div>
            <div className="text-xs text-gray-400">Target: {stats.caloriesTarget.toLocaleString()}</div>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
              <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${Math.min((stats.calories / stats.caloriesTarget) * 100, 100)}%` }} />
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => updateCalories('add', 100)} className="flex-1 py-1.5 bg-orange-50 text-orange-600 rounded-lg text-xs font-medium hover:bg-orange-100 transition-colors">+100</button>
              <button onClick={() => updateCalories('subtract', 100)} className="flex-1 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">-100</button>
            </div>
          </div>

          {/* Water */}
          <div className="card hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center"><Droplets className="w-5 h-5 text-blue-500" /></div>
              <span className="text-sm text-gray-500">Water</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.water}</div>
            <div className="text-xs text-gray-400">Target: {stats.waterTarget} glasses</div>
            <div className="flex gap-1 mt-2">
              {[...Array(stats.waterTarget)].map((_, i) => (
                <div key={i} className={`flex-1 h-2 rounded-full transition-all ${i < stats.water ? 'bg-blue-500' : 'bg-gray-200'}`} />
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => updateWater('add', 1)} className="flex-1 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100">+1</button>
              <button onClick={() => updateWater('subtract', 1)} className="flex-1 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100">-1</button>
            </div>
          </div>

          {/* Mood */}
          <div className="card hover:shadow-md transition-all relative">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center"><Brain className="w-5 h-5 text-purple-500" /></div>
              <span className="text-sm text-gray-500">Mood</span>
            </div>
            <button onClick={() => setShowMoodPicker(!showMoodPicker)} className="w-full text-left">
              {currentMood ? (
                <div className="flex items-center gap-2">
                  <currentMood.icon className={`w-8 h-8 ${currentMood.color}`} />
                  <span className="text-lg font-semibold text-gray-900">{currentMood.label}</span>
                </div>
              ) : (
                <div className="text-lg text-gray-400">Tap to set mood</div>
              )}
            </button>
            {showMoodPicker && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 p-3 z-50 animate-fadeIn">
                <div className="flex justify-between gap-1">
                  {moodOptions.map((mood) => (
                    <button key={mood.value} onClick={() => updateMood(mood.value)} className={`flex flex-col items-center gap-1 p-2 rounded-xl hover:${mood.bg} transition-colors ${stats.mood === mood.value ? mood.bg : ''}`}>
                      <mood.icon className={`w-7 h-7 ${mood.color}`} />
                      <span className="text-[10px] font-medium text-gray-600">{mood.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Module Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Activity, title: 'Fitness', desc: 'Log workouts & track progress', href: '/fitness', color: 'text-green-500', bg: 'bg-green-50' },
            { icon: UtensilsCrossed, title: 'Nutrition', desc: 'Track meals & get meal plans', href: '/nutrition', color: 'text-orange-500', bg: 'bg-orange-50' },
            { icon: Brain, title: 'Wellness', desc: 'Meditate & track your mood', href: '/wellness', color: 'text-purple-500', bg: 'bg-purple-50' },
            { icon: Calendar, title: 'Telehealth', desc: 'Book consultations', href: '/appointments', color: 'text-blue-500', bg: 'bg-blue-50' },
            { icon: BookOpen, title: 'Health Topics', desc: 'Browse health articles', href: '/health-topics', color: 'text-teal-500', bg: 'bg-teal-50' },
            { icon: Stethoscope, title: 'Symptom Checker', desc: 'Check your symptoms', href: '/symptom-checker', color: 'text-red-500', bg: 'bg-red-50' },
            { icon: Bot, title: 'AI Chatbot', desc: 'Ask health questions', href: '/ai-chatbot', color: 'text-violet-500', bg: 'bg-violet-50' },
            { icon: Cross, title: 'Emergency', desc: 'Find help near you', href: '/emergency', color: 'text-red-500', bg: 'bg-red-50' },
          ].map((module, i) => (
            <Link key={i} href={module.href} className="card hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
              <div className={`w-14 h-14 ${module.bg} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <module.icon className={`w-7 h-7 ${module.color}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">{module.title}</h3>
              <p className="text-gray-500 text-sm">{module.desc}</p>
            </Link>
          ))}
        </div>

        {/* AI Card */}
        <div className="card-gradient rounded-3xl mb-8 animate-fadeIn">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2"><Zap className="w-5 h-5 text-yellow-300" /><span className="text-sm font-semibold text-green-100">AI RECOMMENDATION</span></div>
              <h3 className="text-xl font-bold text-white mb-2">{stats.steps === 0 ? 'Start Your Health Journey!' : 'Keep Up the Great Work!'}</h3>
              <p className="text-green-100">{stats.steps === 0 ? 'Track your steps, calories, water, and mood to get personalized AI recommendations.' : "You're making progress! Continue logging for better AI insights."}</p>
            </div>
            <Award className="w-12 h-12 text-white/30 hidden sm:block" />
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex justify-around items-center h-16">
          {[
            { icon: Home, label: 'Home', href: '/dashboard', active: true },
            { icon: Activity, label: 'Fitness', href: '/fitness' },
            { icon: Brain, label: 'Wellness', href: '/wellness' },
            { icon: User, label: 'Profile', href: '/settings' },
          ].map((item, i) => (
            <Link key={i} href={item.href} className={`flex flex-col items-center gap-1 px-3 py-1 ${item.active ? 'text-green-500' : 'text-gray-400'}`}>
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}