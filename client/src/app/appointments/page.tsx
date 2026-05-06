'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import {
  ArrowLeft, Search, Star, MapPin, Clock, Video, MessageCircle,
  Calendar, Phone, X, Check, ChevronRight, Filter, Loader2,
  Stethoscope, Heart, Award, GraduationCap, Languages, DollarSign
} from 'lucide-react'

interface Provider {
  id: number
  name: string
  specialty: string
  image: string
  rating: number
  reviews: number
  experience: string
  hospital: string
  fee: number
  availableSlots: string[]
  bio: string
  languages: string[]
  education: string
}

export default function AppointmentsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  const [activeTab, setActiveTab] = useState<'browse' | 'appointments' | 'chat'>('browse')
  const [providers, setProviders] = useState<Provider[]>([])
  const [specialties, setSpecialties] = useState<string[]>([])
  const [selectedSpecialty, setSelectedSpecialty] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null)
  const [showBooking, setShowBooking] = useState(false)
  const [bookingDate, setBookingDate] = useState('')
  const [bookingTime, setBookingTime] = useState('')
  const [bookingType, setBookingType] = useState('video')
  const [bookingReason, setBookingReason] = useState('')
  const [appointments, setAppointments] = useState<any>({ upcoming: [], past: [], all: [] })
  const [messages, setMessages] = useState<any[]>([])
  const [chatProviderId, setChatProviderId] = useState<number | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
    if (user) {
      fetchProviders()
      fetchAppointments()
    }
  }, [user, loading])

  const fetchProviders = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedSpecialty !== 'all') params.append('specialty', selectedSpecialty)
      if (searchQuery) params.append('search', searchQuery)
      
      const { data } = await api.get(`/telehealth/providers?${params}`)
      if (data.success) {
        setProviders(data.data)
        setSpecialties(data.specialties)
      }
    } catch (error) { console.error(error) }
  }

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/telehealth/appointments')
      if (data.success) setAppointments(data.data)
    } catch (error) { console.error(error) }
  }

  const fetchMessages = async (providerId: number) => {
    try {
      const { data } = await api.get(`/telehealth/messages/${providerId}`)
      if (data.success) setMessages(data.data)
    } catch (error) { console.error(error) }
  }

  useEffect(() => { fetchProviders() }, [selectedSpecialty, searchQuery])

const bookAppointment = async () => {
    if (!selectedProvider || !bookingDate || !bookingTime) return
    setSubmitting(true)
    try {
      const res = await api.post('/telehealth/appointments', {
        providerId: selectedProvider.id,
        date: bookingDate,
        time: bookingTime,
        type: bookingType,
        reason: bookingReason,
      })
      
      // Update appointments list instantly
      setAppointments((prev: any) => ({
        ...prev,
        upcoming: [res.data.data, ...(prev.upcoming || [])],
        all: [res.data.data, ...(prev.all || [])],
      }))
      
      setSuccessMsg(`Appointment booked with ${selectedProvider.name}! 📅`)
      setShowBooking(false)
      setSelectedProvider(null)
      setBookingDate('')
      setBookingTime('')
      setBookingReason('')
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (error) { console.error(error) }
    setSubmitting(false)
  }
  const cancelAppointment = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return
    try {
      await api.put(`/telehealth/appointments/${id}/cancel`)
      fetchAppointments()
      setSuccessMsg('Appointment cancelled')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) { console.error(error) }
  }

const sendMessage = async () => {
    if (!newMessage.trim() || !chatProviderId) return
    
    const msgText = newMessage
    setNewMessage('')
    
    try {
      const res = await api.post('/telehealth/messages', { 
        providerId: chatProviderId, 
        message: msgText 
      })
      
      // Update messages with server response (includes auto-reply)
      if (res.data.data) {
        setMessages(res.data.data)
      }
    } catch (error) { 
      console.error(error)
      // Reload messages on error
      if (chatProviderId) {
        const { data } = await api.get(`/telehealth/messages/${chatProviderId}`)
        if (data.success) setMessages(data.data)
      }
    }
  }
// Preserve chat when switching tabs
const [lastChatProvider, setLastChatProvider] = useState<number | null>(null)

// Update startChat:
const startChat = async (providerId: number) => {
    setChatProviderId(providerId)
    setActiveTab('chat')
    try {
      const { data } = await api.get(`/telehealth/messages/${providerId}`)
      if (data.success) {
        setMessages(data.data || [])
      } else {
        setMessages([])
      }
    } catch (error) { 
      console.error(error)
      setMessages([])
    }
  }


  // Get today's date for min date
  const today = new Date().toISOString().split('T')[0]

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500">Loading telehealth...</p>
      </div>
    </div>
  )
  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 pb-24">
      <div className="max-w-5xl mx-auto px-4 py-6">
        
        {/* Success Toast */}
        {successMsg && (
          <div className="fixed top-4 right-4 bg-blue-500 text-white px-5 py-3 rounded-2xl shadow-xl z-50 animate-fadeIn font-semibold text-sm">
            {successMsg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard" className="p-2.5 hover:bg-white rounded-xl transition-colors shadow-sm">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Telehealth 📅</h1>
            <p className="text-gray-500 text-sm">Consult with verified healthcare professionals</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-white rounded-2xl p-1.5 mb-6 shadow-sm border border-gray-100">
          {[
            { id: 'browse', label: 'Find Doctor', icon: Search },
            { id: 'appointments', label: 'My Appointments', icon: Calendar },
            { id: 'chat', label: 'Messages', icon: MessageCircle },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition-all ${
                activeTab === tab.id ? 'bg-blue-500 text-white shadow-lg' : 'text-gray-500 hover:text-blue-500'
              }`}>
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {/* ===== BROWSE DOCTORS TAB ===== */}
        {activeTab === 'browse' && !selectedProvider && (
          <>
            {/* Search & Filter */}
            <div className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctors by name, specialty..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none text-sm bg-white" />
              </div>
              <select value={selectedSpecialty} onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="px-3 py-3 rounded-xl border-2 border-gray-200 bg-white text-sm font-medium outline-none">
                <option value="all">All Specialties</option>
                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Provider Cards */}
            <div className="space-y-3">
              {providers.map(provider => (
                <div key={provider.id} onClick={() => setSelectedProvider(provider)}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all">
                  <div className="flex gap-4">
                    <img src={provider.image} alt={provider.name} className="w-20 h-20 rounded-2xl object-cover shadow-md" />
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{provider.name}</h3>
                      <p className="text-sm text-blue-600 font-medium">{provider.specialty}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-bold text-gray-700">{provider.rating}</span>
                        <span className="text-xs text-gray-400">({provider.reviews} reviews)</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {provider.hospital}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {provider.experience}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-bold text-blue-600">₦{provider.fee.toLocaleString()}</span>
                        <span className="text-xs text-green-600 font-medium">{provider.availableSlots.length} slots available</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 self-center" />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ===== PROVIDER DETAIL VIEW ===== */}
        {activeTab === 'browse' && selectedProvider && !showBooking && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 animate-fadeIn">
            <button onClick={() => setSelectedProvider(null)} className="mb-4 flex items-center gap-1 text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-4 h-4" /> Back to doctors
            </button>
            
            <div className="text-center mb-6">
              <img src={selectedProvider.image} alt={selectedProvider.name} className="w-28 h-28 rounded-full object-cover mx-auto mb-3 shadow-lg" />
              <h2 className="text-2xl font-bold text-gray-900">{selectedProvider.name}</h2>
              <p className="text-blue-600 font-semibold">{selectedProvider.specialty}</p>
              <div className="flex justify-center gap-1 mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(selectedProvider.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                ))}
                <span className="text-sm text-gray-500 ml-1">({selectedProvider.reviews})</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <Award className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                <div className="text-xs text-gray-500">Experience</div>
                <div className="font-bold text-gray-900 text-sm">{selectedProvider.experience}</div>
              </div>
              <div className="bg-green-50 rounded-xl p-3 text-center">
                <GraduationCap className="w-5 h-5 text-green-500 mx-auto mb-1" />
                <div className="text-xs text-gray-500">Education</div>
                <div className="font-bold text-gray-900 text-xs">{selectedProvider.education}</div>
              </div>
              <div className="bg-purple-50 rounded-xl p-3 text-center">
                <Languages className="w-5 h-5 text-purple-500 mx-auto mb-1" />
                <div className="text-xs text-gray-500">Languages</div>
                <div className="font-bold text-gray-900 text-xs">{selectedProvider.languages.join(', ')}</div>
              </div>
              <div className="bg-yellow-50 rounded-xl p-3 text-center">
                <DollarSign className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                <div className="text-xs text-gray-500">Consultation Fee</div>
                <div className="font-bold text-gray-900 text-sm">₦{selectedProvider.fee.toLocaleString()}</div>
              </div>
            </div>

            <p className="text-gray-600 text-sm mb-6 bg-gray-50 rounded-xl p-4">{selectedProvider.bio}</p>

            <h3 className="font-bold text-gray-900 mb-3">Available Today</h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedProvider.availableSlots.map(slot => (
                <span key={slot} className="px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-medium border border-green-200">
                  {slot}
                </span>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowBooking(true)}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3.5 rounded-xl font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg flex items-center justify-center gap-2">
                <Video className="w-5 h-5" /> Book Video Call
              </button>
              <button onClick={() => startChat(selectedProvider.id)}
                className="bg-gray-100 text-gray-700 px-5 py-3.5 rounded-xl font-bold hover:bg-gray-200 transition-all flex items-center gap-2">
                <MessageCircle className="w-5 h-5" /> Chat
              </button>
            </div>
          </div>
        )}

        {/* ===== BOOKING FORM ===== */}
        {showBooking && selectedProvider && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Book Appointment</h2>
            <p className="text-gray-500 mb-4">with {selectedProvider.name} • ₦{selectedProvider.fee.toLocaleString()}</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Date</label>
                <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)}
                  min={today} className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Time Slot</label>
                <div className="grid grid-cols-4 gap-2">
                  {selectedProvider.availableSlots.map(slot => (
                    <button key={slot} onClick={() => setBookingTime(slot)}
                      className={`py-2 rounded-xl text-sm font-medium transition-all ${
                        bookingTime === slot ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-50'
                      }`}>{slot}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Consultation Type</label>
                <div className="flex gap-2">
                  <button onClick={() => setBookingType('video')}
                    className={`flex-1 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${
                      bookingType === 'video' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}><Video className="w-4 h-4" /> Video Call</button>
                  <button onClick={() => setBookingType('chat')}
                    className={`flex-1 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${
                      bookingType === 'chat' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}><MessageCircle className="w-4 h-4" /> Chat</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Reason for Visit</label>
                <textarea value={bookingReason} onChange={(e) => setBookingReason(e.target.value)}
                  placeholder="Briefly describe your symptoms or concerns..."
                  rows={3} className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none resize-none" />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowBooking(false)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200">
                  Cancel
                </button>
                <button onClick={bookAppointment} disabled={submitting || !bookingDate || !bookingTime}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-bold hover:from-blue-600 disabled:opacity-50 flex items-center justify-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Confirm Booking</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== MY APPOINTMENTS TAB ===== */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            {appointments.upcoming.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">🟢 Upcoming</h3>
                <div className="space-y-2">
                  {appointments.upcoming.map((apt: any) => (
                    <div key={apt._id} className="bg-white rounded-2xl shadow-sm border border-green-200 p-4">
                      <div className="flex gap-3">
                        <img src={apt.providerImage} alt={apt.providerName} className="w-14 h-14 rounded-xl object-cover" />
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900">{apt.providerName}</h4>
                          <p className="text-sm text-gray-500">{apt.providerSpecialty}</p>
                          <div className="flex gap-2 mt-1 text-xs">
                            <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{apt.date}</span>
                            <span className="bg-green-50 text-green-600 px-2 py-0.5 rounded-full">{apt.time}</span>
                            <span className="bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full capitalize">{apt.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button className="flex-1 bg-blue-500 text-white py-2 rounded-xl font-semibold text-sm hover:bg-blue-600 transition-colors flex items-center justify-center gap-1">
                          <Video className="w-3 h-3" /> Join Call
                        </button>
                        <button onClick={() => cancelAppointment(apt._id)}
                          className="px-4 py-2 bg-red-50 text-red-500 rounded-xl font-semibold text-sm hover:bg-red-100 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {appointments.upcoming.length === 0 && (
              <div className="text-center py-12 bg-white rounded-3xl">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-semibold">No upcoming appointments</p>
                <p className="text-gray-400 text-sm">Browse doctors to book one</p>
              </div>
            )}
          </div>
        )}

        {/* ===== CHAT TAB ===== */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: '70vh' }}>
            {chatProviderId ? (
              <>
                <div className="bg-blue-500 text-white p-4 flex items-center gap-3">
                  <button onClick={() => { setChatProviderId(null); setMessages([]) }} className="text-white">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <div className="font-bold">Dr. {providers.find(p => p.id === chatProviderId)?.name || 'Chat'}</div>
                    <div className="text-xs text-blue-100">Online • Replies within minutes</div>
                  </div>
                </div>
                
                <div className="flex-1 p-4 space-y-3 overflow-y-auto" style={{ height: 'calc(100% - 130px)' }}>
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                        msg.from === 'user' ? 'bg-blue-500 text-white rounded-br-md' : 'bg-gray-100 text-gray-700 rounded-bl-md'
                      }`}>
                        {msg.message}
                      </div>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <div className="text-center py-12">
                      <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">Start a conversation</p>
                    </div>
                  )}
                </div>

                <div className="border-t p-3 flex gap-2">
                  <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 outline-none text-sm" />
                  <button onClick={sendMessage} className="bg-blue-500 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-600">
                    Send
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-semibold">No active chats</p>
                <p className="text-gray-400 text-sm">Browse doctors and start a chat</p>
                <button onClick={() => setActiveTab('browse')} className="mt-4 bg-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors">
                  Find a Doctor
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}