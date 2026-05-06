'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import {
  ArrowLeft, Search, Plus, Flame, Trash2, UtensilsCrossed,
  X, Check, Loader2, Sparkles, ChefHat, Clock, Users, BookOpen,
  Filter, TrendingUp, Pizza, Coffee, Croissant
} from 'lucide-react'

interface FoodItem {
  name: string
  category: string
  mealType: string
  image: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  recipe?: string
  ingredients?: string
}

export default function NutritionPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  // States
  const [searchQuery, setSearchQuery] = useState('')
  const [allFoods, setAllFoods] = useState<FoodItem[]>([])
  const [filteredFoods, setFilteredFoods] = useState<FoodItem[]>([])
  const [todayEntries, setTodayEntries] = useState<any[]>([])
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 })
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null)
  const [portion, setPortion] = useState(1)
  const [mealType, setMealType] = useState('lunch')
  const [logging, setLogging] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [showRecipe, setShowRecipe] = useState<FoodItem | null>(null)

  const categories = ['All', 'Nigerian', 'Italian', 'Fast Food', 'Healthy', 'Street Food', 'Breakfast', 'Bakery', 'Middle Eastern']

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
    if (user) {
      fetchAllFoods()
      fetchTodayEntries()
    }
  }, [user, loading])

  const fetchAllFoods = async () => {
    try {
      const { data } = await api.get('/nutrition/search')
      if (data.success) {
        setAllFoods(data.data)
        setFilteredFoods(data.data)
      }
    } catch (error) { console.error(error) }
  }

  const fetchTodayEntries = async () => {
    try {
      const { data } = await api.get('/nutrition/today')
      if (data.success) {
        setTodayEntries(data.data.entries)
        setTotals(data.data.totals)
      }
    } catch (error) { console.error(error) }
  }

  // Instant local search + category filter
  useEffect(() => {
    let results = allFoods
    
    // Category filter
    if (activeCategory !== 'All') {
      results = results.filter(f => f.category === activeCategory)
    }
    
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      results = results.filter(f =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.mealType?.toLowerCase().includes(q) ||
        (f.ingredients && f.ingredients.toLowerCase().includes(q))
      )
    }
    
    setFilteredFoods(results)
  }, [searchQuery, activeCategory, allFoods])

  const selectFood = (food: FoodItem) => {
    setSelectedFood(food)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogFood = async () => {
    if (!selectedFood) return
    setLogging(true)
    try {
      const res = await api.post('/nutrition/log', {
        foodName: selectedFood.name,
        calories: selectedFood.calories,
        protein: selectedFood.protein,
        carbs: selectedFood.carbs,
        fat: selectedFood.fat,
        fiber: selectedFood.fiber,
        portion,
        mealType,
        image: selectedFood.image,
      })

      if (res.data.dailyTotals) {
        setTotals(prev => ({
          calories: res.data.dailyTotals.calories,
          protein: res.data.dailyTotals.protein,
          carbs: res.data.dailyTotals.carbs,
          fat: res.data.dailyTotals.fat,
          fiber: prev.fiber + (selectedFood.fiber * portion),
        }))
      }

      if (res.data.data) {
        const newEntry = { ...res.data.data, image: selectedFood.image, mealType }
        setTodayEntries(prev => [newEntry, ...prev])
      }

      setSuccessMsg(`${selectedFood.name} added! ✅`)
      setSelectedFood(null)
      setPortion(1)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
    setLogging(false)
  }

  const handleDelete = async (entryId: string) => {
    try {
      await api.delete(`/nutrition/entry/${entryId}`)
      await fetchTodayEntries()
      setSuccessMsg('Deleted!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500">Loading your nutrition dashboard...</p>
      </div>
    </div>
  )
  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 pb-24">
      <div className="max-w-5xl mx-auto px-4 py-6">
        
        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="p-2.5 hover:bg-white rounded-xl transition-colors shadow-sm">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Nutrition 🥗</h1>
              <p className="text-gray-500 text-sm">Discover foods, track meals & get recipes</p>
            </div>
          </div>
        </div>

        {/* Success Toast */}
        {successMsg && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-5 py-3 rounded-2xl shadow-xl z-50 animate-fadeIn flex items-center gap-2 font-semibold">
            <Check className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* ===== DAILY TOTALS ===== */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {[
            { label: 'Calories', value: Math.round(totals.calories), unit: 'kcal', color: 'from-orange-400 to-red-500', emoji: '🔥' },
            { label: 'Protein', value: Math.round(totals.protein), unit: 'g', color: 'from-red-400 to-rose-500', emoji: '💪' },
            { label: 'Carbs', value: Math.round(totals.carbs), unit: 'g', color: 'from-amber-400 to-yellow-500', emoji: '🍞' },
            { label: 'Fat', value: Math.round(totals.fat), unit: 'g', color: 'from-purple-400 to-pink-500', emoji: '🧈' },
            { label: 'Fiber', value: Math.round(totals.fiber), unit: 'g', color: 'from-green-400 to-emerald-500', emoji: '🥬' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 text-center hover:shadow-md transition-all">
              <div className="text-lg mb-1">{item.emoji}</div>
              <div className="text-lg font-extrabold text-gray-900">{item.value}</div>
              <div className="text-[10px] text-gray-500 font-semibold uppercase">{item.label}</div>
            </div>
          ))}
        </div>

        {/* ===== SEARCH BAR ===== */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search foods... (Jollof Rice, Pizza, Smoothie...)"
            className="w-full pl-12 pr-12 py-3.5 rounded-2xl border-2 border-gray-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 outline-none text-gray-900 bg-white shadow-sm text-lg"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          )}
        </div>

        {/* ===== CATEGORY FILTERS ===== */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-orange-50 border border-gray-200'
              }`}
            >
              {cat === 'All' && '🌍 '}
              {cat === 'Nigerian' && '🇳🇬 '}
              {cat === 'Italian' && '🍝 '}
              {cat === 'Fast Food' && '🍔 '}
              {cat === 'Healthy' && '🥗 '}
              {cat === 'Street Food' && '🍢 '}
              {cat === 'Breakfast' && '🥞 '}
              {cat === 'Bakery' && '🥐 '}
              {cat}
            </button>
          ))}
        </div>

        {/* ===== FOOD GRID ===== */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
          {filteredFoods.map((food, i) => (
            <div
              key={i}
              onClick={() => selectFood(food)}
              className={`bg-white rounded-2xl overflow-hidden shadow-sm border-2 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 ${
                selectedFood?.name === food.name ? 'border-orange-500 ring-4 ring-orange-200' : 'border-gray-100 hover:border-orange-300'
              }`}
            >
              <div className="relative h-32 overflow-hidden">
                <img
                  src={food.image}
                  alt={food.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
                  }}
                />
                <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-gray-700">
                  {food.calories} kcal
                </div>
                {food.recipe && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowRecipe(food) }}
                    className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-lg hover:bg-white transition-colors"
                    title="View Recipe"
                  >
                    <BookOpen className="w-4 h-4 text-orange-500" />
                  </button>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{food.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{food.category}</span>
                  <div className="flex gap-1 text-[10px] text-gray-400">
                    <span>P:{food.protein}</span>
                    <span>C:{food.carbs}</span>
                    <span>F:{food.fat}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredFoods.length === 0 && (
          <div className="text-center py-12">
            <UtensilsCrossed className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-lg">No foods found</p>
            <p className="text-gray-400 text-sm">Try a different search or category</p>
          </div>
        )}

        {/* ===== SELECTED FOOD - LOG FORM ===== */}
        {selectedFood && (
          <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl border-t-2 border-orange-300 p-5 z-40 animate-fadeIn max-h-[60vh] overflow-y-auto">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-4 mb-4">
                <img src={selectedFood.image} alt={selectedFood.name} className="w-20 h-20 rounded-2xl object-cover shadow-md" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900">{selectedFood.name}</h3>
                  <p className="text-sm text-gray-500">{selectedFood.calories} kcal per 100g</p>
                  <div className="flex gap-2 mt-1 text-xs">
                    <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">P: {selectedFood.protein}g</span>
                    <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">C: {selectedFood.carbs}g</span>
                    <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">F: {selectedFood.fat}g</span>
                  </div>
                </div>
                <button onClick={() => setSelectedFood(null)} className="p-2 hover:bg-gray-100 rounded-xl self-start">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Portions</label>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setPortion(Math.max(0.25, portion - 0.25))} className="w-8 h-8 bg-gray-100 rounded-lg font-bold text-gray-600 hover:bg-gray-200">-</button>
                    <input type="number" value={portion} onChange={(e) => setPortion(Number(e.target.value))}
                      min={0.25} max={20} step={0.25} className="flex-1 text-center font-bold bg-gray-50 rounded-lg py-2 border-none outline-none" />
                    <button onClick={() => setPortion(portion + 0.25)} className="w-8 h-8 bg-gray-100 rounded-lg font-bold text-gray-600 hover:bg-gray-200">+</button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 text-center">x100g each</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Meal</label>
                  <select value={mealType} onChange={(e) => setMealType(e.target.value)}
                    className="w-full bg-gray-50 rounded-lg py-2 px-2 font-medium text-sm border-none outline-none capitalize">
                    {['breakfast', 'lunch', 'dinner', 'snack'].map(m => (
                      <option key={m} value={m} className="capitalize">{m}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button onClick={handleLogFood} disabled={logging}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-2.5 rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 flex items-center justify-center gap-1 shadow-lg text-sm">
                    {logging ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> {Math.round(selectedFood.calories * portion)} kcal</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== RECIPE MODAL ===== */}
        {showRecipe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn" onClick={() => setShowRecipe(null)}>
            <div className="bg-white rounded-3xl max-w-lg w-full max-h-[80vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="relative h-48 overflow-hidden rounded-t-3xl">
                <img src={showRecipe.image} alt={showRecipe.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <button onClick={() => setShowRecipe(null)} className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:bg-white">
                  <X className="w-5 h-5 text-gray-700" />
                </button>
                <div className="absolute bottom-4 left-4 text-white">
                  <h2 className="text-2xl font-extrabold">{showRecipe.name}</h2>
                  <p className="text-sm opacity-90">{showRecipe.calories} kcal • {showRecipe.category}</p>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-2"><ChefHat className="w-5 h-5 text-orange-500" /> Recipe</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">{showRecipe.recipe}</p>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-2"><Sparkles className="w-5 h-5 text-yellow-500" /> Ingredients</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">{showRecipe.ingredients}</p>
                </div>
                <button onClick={() => { setShowRecipe(null); selectFood(showRecipe) }}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg">
                  Log This Food 🍽️
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== TODAY'S LOG ===== */}
        <div className="mt-6">
          <h3 className="text-lg font-extrabold text-gray-900 mb-3 flex items-center gap-2">
            📋 Today's Food Log
            <span className="text-sm font-normal text-gray-400">({todayEntries.length} items)</span>
          </h3>
          {todayEntries.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-10 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UtensilsCrossed className="w-10 h-10 text-orange-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">No food logged today</h3>
              <p className="text-gray-500 text-sm">Select a food above to start tracking!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayEntries.map((entry) => (
                <div key={entry._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3 hover:shadow-md transition-all group">
                  {entry.image ? (
                    <img src={entry.image} alt={entry.foodName} className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center text-2xl">🍽️</div>
                  )}
                  <div className="flex-1">
                    <div className="font-bold text-gray-900">{entry.foodName}</div>
                    <div className="flex gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium capitalize">{entry.mealType}</span>
                      <span className="text-xs text-gray-500">{entry.portion} portion(s)</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-orange-500 text-lg">{Math.round(entry.calories * entry.portion)}</div>
                    <div className="text-xs text-gray-400">kcal</div>
                  </div>
                  <button onClick={() => handleDelete(entry._id)}
                    className="p-2 hover:bg-red-50 rounded-xl text-gray-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom padding for mobile */}
        <div className="h-20 md:hidden" />
      </div>
    </div>
  )
}