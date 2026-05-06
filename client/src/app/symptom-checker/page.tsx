'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import { ArrowLeft, AlertTriangle, Check, ChevronRight, Shield, Stethoscope, X } from 'lucide-react'

const severityColors: Record<string, string> = {
  'Emergency': 'bg-red-600 text-white',
  'Serious': 'bg-red-100 text-red-700 border-red-200',
  'Moderate': 'bg-amber-100 text-amber-700 border-amber-200',
  'Mild': 'bg-green-100 text-green-700 border-green-200',
}

const severityIcons: Record<string, string> = {
  'Emergency': '🚨',
  'Serious': '⚠️',
  'Moderate': '💊',
  'Mild': '✅',
}

export default function SymptomCheckerPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [symptoms, setSymptoms] = useState<any[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [results, setResults] = useState<any>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
    if (user) fetchSymptoms()
  }, [user, loading])

  const fetchSymptoms = async () => {
    try {
      const { data } = await api.get('/symptoms/list')
      if (data.success) {
        setSymptoms(data.data)
        setCategories(data.categories)
      }
    } catch (error) { console.error(error) }
  }

  const toggleSymptom = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
    setResults(null)
  }

  const handleCheck = async () => {
    if (selectedIds.length === 0) return
    setChecking(true)
    try {
      const { data } = await api.post('/symptoms/check', { symptomIds: selectedIds })
      if (data.success) setResults(data.data)
    } catch (error) { console.error(error) }
    setChecking(false)
  }

  const resetAll = () => {
    setSelectedIds([])
    setResults(null)
  }

  const filteredSymptoms = selectedCategory === 'all' 
    ? symptoms 
    : symptoms.filter(s => s.category === selectedCategory)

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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="p-2 hover:bg-white rounded-xl transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900">Symptom Checker 🩺</h1>
              <p className="text-sm text-gray-500">Select your symptoms for possible conditions</p>
            </div>
          </div>
          {selectedIds.length > 0 && (
            <button onClick={resetAll} className="text-sm text-gray-500 hover:text-gray-700">Clear all</button>
          )}
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            <strong>Disclaimer:</strong> This symptom checker is for informational purposes only and does not provide medical diagnosis. Always consult a qualified healthcare professional for proper evaluation.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
          <button onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'all' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}>
            All
          </button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200'
              }`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Symptom Selection Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-6">
          {filteredSymptoms.map(symptom => (
            <button key={symptom.id} onClick={() => toggleSymptom(symptom.id)}
              className={`p-3 rounded-xl text-left transition-all border-2 flex items-center gap-2 ${
                selectedIds.includes(symptom.id)
                  ? 'bg-emerald-50 border-emerald-500 shadow-md'
                  : 'bg-white border-gray-100 hover:border-gray-200'
              }`}>
              <span className="text-xl">{symptom.icon}</span>
              <span className="text-sm font-semibold text-gray-900">{symptom.symptom}</span>
              {selectedIds.includes(symptom.id) && <Check className="w-4 h-4 text-emerald-600 ml-auto" />}
            </button>
          ))}
        </div>

        {/* Check Button */}
        {selectedIds.length > 0 && (
          <div className="text-center mb-6">
            <p className="text-sm text-gray-500 mb-3">{selectedIds.length} symptom(s) selected</p>
            <button onClick={handleCheck} disabled={checking}
              className="bg-gray-900 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2 mx-auto">
              <Stethoscope className="w-5 h-5" />
              {checking ? 'Analyzing...' : 'Check Possible Conditions'}
            </button>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="animate-fadeIn">
            <h2 className="text-lg font-extrabold text-gray-900 mb-3">Possible Conditions</h2>
            <div className="space-y-3">
              {results.possibleConditions.map((condition: any, i: number) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                        {severityIcons[condition.severity]} {condition.condition}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Related to: {Array.from(new Set(condition.relatedSymptoms)).join(', ')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${severityColors[condition.severity]}`}>
                      {condition.severity}
                    </span>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4 mb-3">
                    <p className="text-sm text-gray-700">{condition.advice}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      condition.probability === 'High' ? 'bg-red-50 text-red-600' :
                      condition.probability === 'Medium' ? 'bg-amber-50 text-amber-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {condition.probability} probability
                    </span>
                    {condition.seeDoctor ? (
                      <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> See a doctor
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Self-care possible
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Result Disclaimer */}
            <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
              <Shield className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-red-800 mb-1">Important Medical Disclaimer</h4>
                <p className="text-sm text-red-700">
                  This analysis is based on common medical knowledge and is NOT a professional diagnosis. 
                  If you are experiencing severe symptoms, chest pain, difficulty breathing, or any emergency condition, 
                  please call <strong>112</strong> or visit the nearest hospital immediately.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!results && selectedIds.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Stethoscope className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Select Your Symptoms</h2>
            <p className="text-gray-500 max-w-md mx-auto">
              Tap on any symptoms you're experiencing above. Select multiple for more accurate results.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}