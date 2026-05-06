'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import { ArrowLeft, Search, ExternalLink, Sparkles, Loader2, TrendingUp, Bookmark, Flame, X } from 'lucide-react'

// Curated recommended topics (shown before search)
const recommendedTopics = [
  { title: 'Diabetes', category: 'Endocrine', icon: '🩸', url: 'https://medlineplus.gov/diabetes.html', summary: 'Understanding blood sugar, types of diabetes, and management' },
  { title: 'Hypertension', category: 'Cardiovascular', icon: '💓', url: 'https://medlineplus.gov/highbloodpressure.html', summary: 'Causes, prevention, and treatment of high blood pressure' },
  { title: 'Mental Health', category: 'Mental Health', icon: '🧠', url: 'https://medlineplus.gov/mentalhealth.html', summary: 'Resources for anxiety, depression, and emotional wellness' },
  { title: 'Nutrition', category: 'Lifestyle', icon: '🥗', url: 'https://medlineplus.gov/nutrition.html', summary: 'Healthy eating, vitamins, and dietary guidelines' },
  { title: 'Exercise', category: 'Fitness', icon: '🏃', url: 'https://medlineplus.gov/exerciseandphysicalfitness.html', summary: 'Benefits of physical activity and workout tips' },
  { title: 'Sleep Disorders', category: 'Lifestyle', icon: '😴', url: 'https://medlineplus.gov/sleepdisorders.html', summary: 'Insomnia, sleep apnea, and better sleep habits' },
  { title: 'Back Pain', category: 'Musculoskeletal', icon: '🦴', url: 'https://medlineplus.gov/backpain.html', summary: 'Causes, relief, and prevention of back pain' },
  { title: 'COVID-19', category: 'Infectious', icon: '🦠', url: 'https://medlineplus.gov/covid19.html', summary: 'Latest updates on coronavirus and vaccination' },
  { title: 'Pregnancy', category: 'Reproductive', icon: '🤰', url: 'https://medlineplus.gov/pregnancy.html', summary: 'Prenatal care, stages, and healthy pregnancy' },
  { title: 'Asthma', category: 'Respiratory', icon: '🫁', url: 'https://medlineplus.gov/asthma.html', summary: 'Symptoms, triggers, and asthma management' },
  { title: 'Arthritis', category: 'Musculoskeletal', icon: '🦵', url: 'https://medlineplus.gov/arthritis.html', summary: 'Joint pain, types of arthritis, and treatments' },
  { title: 'Heart Disease', category: 'Cardiovascular', icon: '❤️', url: 'https://medlineplus.gov/heartdisease.html', summary: 'Prevention, symptoms, and heart health' },
]

const popularSearches = ['diabetes', 'hypertension', 'malaria', 'headache', 'anxiety', 'asthma', 'pregnancy', 'back pain']

export default function HealthTopicsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<any[]>([])
  const [searched, setSearched] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState<any>(null)
  const [links, setLinks] = useState<any[]>([])
  const searchRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
  }, [user, loading])

  // Close suggestions on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Live search suggestions with debounce
  const handleInput = (value: string) => {
    setSearchQuery(value)
    setSelectedTopic(null)
    setSearched(false)

    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (value.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    setShowSuggestions(true)
    setSearching(true)

    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await api.get(`/health-topics/search?q=${encodeURIComponent(value.trim())}`)
        if (data.success) {
          setSuggestions(data.data.slice(0, 8))
        }
      } catch (error) { console.error(error) }
      setSearching(false)
    }, 300)
  }

  const handleSearch = async (query?: string) => {
    const q = query || searchQuery
    if (!q.trim() || q.trim().length < 2) return
    
    setSearching(true)
    setSearched(true)
    setShowSuggestions(false)
    try {
      const { data } = await api.get(`/health-topics/search?q=${encodeURIComponent(q.trim())}`)
      if (data.success) setResults(data.data)
    } catch (error) { console.error(error) }
    setSearching(false)
  }

  const handleViewLinks = async (topic: any) => {
    setSelectedTopic(topic)
    try {
      const { data } = await api.get(`/health-topics/links/${topic.id}`)
      if (data.success) setLinks(data.data)
    } catch (error) { console.error(error) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard" className="p-2 hover:bg-white rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Health Topics</h1>
            <p className="text-sm text-gray-500">Search trusted information from MedlinePlus</p>
          </div>
        </div>

        {/* Search Bar with Live Suggestions */}
        <div className="relative mb-6" ref={searchRef}>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                onFocus={() => searchQuery.trim().length < 2 && setShowSuggestions(true)}
                placeholder="Search any health topic..."
                className="w-full pl-12 pr-10 py-3.5 rounded-2xl border border-gray-200 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-gray-900"
              />
              {searchQuery && (
                <button onClick={() => { setSearchQuery(''); setSuggestions([]); setShowSuggestions(false) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <button onClick={() => handleSearch()} disabled={searching} className="bg-gray-900 text-white px-6 py-3.5 rounded-2xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50">
              {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
            </button>
          </div>

          {/* Live Suggestions Dropdown */}
          {showSuggestions && (
            <div className="absolute left-0 right-20 top-full mt-2 bg-white rounded-2xl shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto animate-fadeIn">
              {searching && (
                <div className="p-4 text-center text-gray-400 text-sm">
                  <Loader2 className="w-5 h-5 animate-spin inline mr-2" /> Searching...
                </div>
              )}

              {/* Show suggestions from API */}
              {!searching && suggestions.length > 0 && (
                <div>
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <span className="text-xs font-bold text-gray-400 uppercase">Suggestions</span>
                  </div>
                  {suggestions.map((topic, i) => (
                    <button key={i} onClick={() => { setSearchQuery(topic.title); handleSearch(topic.title) }}
                      className="w-full text-left px-4 py-3 hover:bg-emerald-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-b-0">
                      <Search className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{topic.title}</div>
                        <div className="text-xs text-gray-500 truncate">{topic.summary || topic.snippet}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Show popular searches when no query */}
              {!searchQuery && !searching && (
                <div>
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <span className="text-xs font-bold text-gray-400 uppercase flex items-center gap-1">
                      <Flame className="w-3 h-3" /> Popular Searches
                    </span>
                  </div>
                  <div className="p-2">
                    <div className="flex flex-wrap gap-2">
                      {popularSearches.map((term, i) => (
                        <button key={i} onClick={() => { setSearchQuery(term); handleSearch(term) }}
                          className="px-3 py-1.5 bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg text-sm font-medium transition-colors">
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Selected Topic Detail */}
        {selectedTopic && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-4 animate-fadeIn">
            <button onClick={() => setSelectedTopic(null)} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h2 className="text-xl font-extrabold text-gray-900 mb-2">{selectedTopic.title}</h2>
            <p className="text-gray-500 text-sm mb-4">{selectedTopic.summary}</p>
            <div className="space-y-2">
              {links.length > 0 ? links.map((link, i) => (
                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl text-emerald-700 hover:bg-emerald-100 transition-colors text-sm font-medium">
                  <ExternalLink className="w-4 h-4 flex-shrink-0" /> {link.title}
                </a>
              )) : (
                <a href={selectedTopic.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl text-emerald-700 hover:bg-emerald-100 transition-colors text-sm font-medium">
                  <ExternalLink className="w-4 h-4" /> View full article on MedlinePlus
                </a>
              )}
            </div>
          </div>
        )}

        {/* Search Results */}
        {searched && !selectedTopic && (
          <div className="space-y-3">
            {results.length === 0 && !searching && (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-semibold">No results found</p>
                <p className="text-gray-400 text-sm">Try a different search term</p>
              </div>
            )}
            {results.map((topic, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all">
                <h3 className="font-bold text-gray-900 mb-1">{topic.title}</h3>
                <p className="text-sm text-gray-500 mb-3">{topic.summary || topic.snippet}</p>
                <div className="flex gap-2">
                  <a href={topic.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-100 transition-colors">
                    <ExternalLink className="w-4 h-4" /> Read More
                  </a>
                  <button onClick={() => handleViewLinks(topic)}
                    className="flex items-center gap-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">
                    <Sparkles className="w-4 h-4" /> Related
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recommended Topics (shown before any search) */}
        {!searched && !selectedTopic && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-extrabold text-gray-900">Recommended Topics</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendedTopics.map((topic, i) => (
                <div key={i} onClick={() => setSearchQuery(topic.title)} 
                  className="bg-white rounded-2xl border border-gray-100 p-4 cursor-pointer hover:shadow-md hover:border-emerald-200 transition-all flex items-start gap-3 group">
                  <div className="text-3xl">{topic.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900 text-sm group-hover:text-emerald-700 transition-colors">{topic.title}</h3>
                      <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{topic.category}</span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">{topic.summary}</p>
                  </div>
                  <Bookmark className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition-colors flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}