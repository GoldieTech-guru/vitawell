'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import {
  ArrowLeft, Activity, Flame, Clock, Target, Plus, TrendingUp,
  Footprints, Bike, Waves, Dumbbell, Music, Trophy, Zap, Check,
  X, Pencil, Trash2, Save
} from 'lucide-react'

const activityTypes = [
  { value: 'walking', label: 'Walking', icon: Footprints, color: 'bg-green-500' },
  { value: 'running', label: 'Running', icon: Activity, color: 'bg-orange-500' },
  { value: 'cycling', label: 'Cycling', icon: Bike, color: 'bg-blue-500' },
  { value: 'swimming', label: 'Swimming', icon: Waves, color: 'bg-cyan-500' },
  { value: 'yoga', label: 'Yoga', icon: Dumbbell, color: 'bg-purple-500' },
  { value: 'gym_workout', label: 'Gym', icon: Dumbbell, color: 'bg-red-500' },
  { value: 'dancing', label: 'Dancing', icon: Music, color: 'bg-pink-500' },
  { value: 'football', label: 'Football', icon: Trophy, color: 'bg-emerald-500' },
  { value: 'basketball', label: 'Basketball', icon: Target, color: 'bg-yellow-500' },
  { value: 'other', label: 'Other', icon: Zap, color: 'bg-gray-500' },
]

const intensities = [
  { value: 'low', label: 'Light', desc: 'Easy effort' },
  { value: 'medium', label: 'Moderate', desc: 'Somewhat hard' },
  { value: 'high', label: 'Intense', desc: 'Very challenging' },
]

export default function FitnessPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [activities, setActivities] = useState<any[]>([])
  const [stats, setStats] = useState({ totalWorkouts: 0, totalMinutes: 0, totalCalories: 0 })
  const [form, setForm] = useState({ activityType: 'walking', durationMinutes: 30, intensity: 'medium', notes: '' })
  const [submitting, setSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<any>({})

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
    if (user) { fetchActivities(); fetchStats() }
  }, [user, loading])

  const fetchActivities = async () => {
    try {
      const { data } = await api.get('/fitness/activities?limit=10')
      if (data.success) setActivities(data.data)
    } catch (error) { console.error(error) }
  }

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/fitness/stats')
      if (data.success) setStats(data.data)
    } catch (error) { console.error(error) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await api.post('/fitness/activities', form)
      const newActivity = res.data.data
      setStats(prev => ({
        totalWorkouts: prev.totalWorkouts + 1,
        totalMinutes: prev.totalMinutes + form.durationMinutes,
        totalCalories: prev.totalCalories + (newActivity.caloriesBurned || 0),
      }))
      setActivities(prev => [newActivity, ...prev])
      setSuccessMsg('Activity logged successfully! 🎉')
      setShowForm(false)
      setForm({ activityType: 'walking', durationMinutes: 30, intensity: 'medium', notes: '' })
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
    setSubmitting(false)
  }

  // Start editing
  const startEdit = (activity: any) => {
    setEditingId(activity._id)
    setEditForm({
      activityType: activity.activityType,
      durationMinutes: activity.durationMinutes,
      intensity: activity.intensity,
      notes: activity.notes || '',
    })
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null)
    setEditForm({})
  }

  // Save edit
  const saveEdit = async (id: string) => {
    try {
      const res = await api.put(`/fitness/activities/${id}`, editForm)
      setActivities(prev => prev.map(a => a._id === id ? res.data.data : a))
      setEditingId(null)
      setEditForm({})
      fetchStats()
      setSuccessMsg('Activity updated! ✅')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
  }

  // Delete activity
  const deleteActivity = async (id: string) => {
    if (!confirm('Are you sure you want to delete this activity?')) return
    try {
      await api.delete(`/fitness/activities/${id}`)
      setActivities(prev => prev.filter(a => a._id !== id))
      fetchStats()
      setSuccessMsg('Activity deleted!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
  }

  const getActivityIcon = (type: string) => {
    const found = activityTypes.find(a => a.value === type)
    return found?.icon || Activity
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-2 hover:bg-white rounded-xl transition-colors">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Fitness</h1>
              <p className="text-gray-500">Track your workouts & activities</p>
            </div>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Log Activity
          </button>
        </div>

        {/* Success Message */}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2 animate-fadeIn">
            <Check className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: Activity, label: 'Workouts', value: stats.totalWorkouts, color: 'text-green-500', bg: 'bg-green-50' },
            { icon: Clock, label: 'Minutes', value: stats.totalMinutes, color: 'text-blue-500', bg: 'bg-blue-50' },
            { icon: Flame, label: 'Calories', value: stats.totalCalories, color: 'text-orange-500', bg: 'bg-orange-50' },
          ].map((s, i) => (
            <div key={i} className="card text-center">
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="text-xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Log Form */}
        {showForm && (
          <div className="card mb-8 animate-fadeIn">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Log New Activity</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Type</label>
                <div className="grid grid-cols-5 gap-2">
                  {activityTypes.map((type) => (
                    <button key={type.value} type="button" onClick={() => setForm({ ...form, activityType: type.value })}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                        form.activityType === type.value ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      <type.icon className={`w-6 h-6 ${form.activityType === type.value ? 'text-green-500' : 'text-gray-500'}`} />
                      <span className="text-[10px] font-medium text-gray-600">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                <input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                  min={1} max={480} required className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Intensity</label>
                <div className="grid grid-cols-3 gap-2">
                  {intensities.map((int) => (
                    <button key={int.value} type="button" onClick={() => setForm({ ...form, intensity: int.value })}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        form.intensity === int.value ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      <div className="font-semibold text-gray-900">{int.label}</div>
                      <div className="text-xs text-gray-500">{int.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optional)</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="How did it feel?" rows={2} className="input-field" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Check className="w-5 h-5" /> Save Activity</>}
              </button>
            </form>
          </div>
        )}

        {/* Activity History */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activities</h3>
          {activities.length === 0 ? (
            <div className="card text-center py-8">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No activities yet. Start your fitness journey!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity) => {
                const Icon = getActivityIcon(activity.activityType)
                const isEditing = editingId === activity._id

                return (
                  <div key={activity._id} className="card hover:shadow-md transition-all">
                    {isEditing ? (
                      // EDIT MODE
                      <div className="space-y-3">
                        <div className="grid grid-cols-5 gap-2">
                          {activityTypes.slice(0, 5).map((type) => (
                            <button key={type.value} type="button" onClick={() => setEditForm({ ...editForm, activityType: type.value })}
                              className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all ${
                                editForm.activityType === type.value ? 'border-green-500 bg-green-50' : 'border-gray-200'
                              }`}>
                              <type.icon className={`w-4 h-4 ${editForm.activityType === type.value ? 'text-green-500' : 'text-gray-400'}`} />
                              <span className="text-[8px] font-medium">{type.label}</span>
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input type="number" value={editForm.durationMinutes} onChange={(e) => setEditForm({ ...editForm, durationMinutes: Number(e.target.value) })}
                            className="input-field flex-1" placeholder="Minutes" />
                          <select value={editForm.intensity} onChange={(e) => setEditForm({ ...editForm, intensity: e.target.value })}
                            className="input-field flex-1">
                            {intensities.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                          </select>
                        </div>
                        <input type="text" value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                          className="input-field" placeholder="Notes (optional)" />
                        <div className="flex gap-2">
                          <button onClick={() => saveEdit(activity._id)} className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 flex items-center justify-center gap-1">
                            <Save className="w-4 h-4" /> Save
                          </button>
                          <button onClick={cancelEdit} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 flex items-center justify-center gap-1">
                            <X className="w-4 h-4" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      // VIEW MODE
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                          <Icon className="w-6 h-6 text-green-500" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900 capitalize">{activity.activityType.replace('_', ' ')}</div>
                          <div className="text-sm text-gray-500">
                            {activity.durationMinutes} min • {activity.intensity} intensity
                          </div>
                          {activity.notes && <div className="text-xs text-gray-400 mt-1">{activity.notes}</div>}
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-orange-500 flex items-center gap-1">
                            <Flame className="w-4 h-4" /> {activity.caloriesBurned}
                          </div>
                          <div className="text-xs text-gray-400">
                            {new Date(activity.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        {/* Edit & Delete Buttons */}
                        <div className="flex gap-1 ml-2">
                          <button onClick={() => startEdit(activity)} className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-500" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteActivity(activity._id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}