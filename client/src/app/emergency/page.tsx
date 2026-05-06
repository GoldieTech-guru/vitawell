'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/AuthContext'
import api from '@/lib/api'
import { ArrowLeft, Phone, MapPin, Navigation, AlertTriangle, Loader2, Cross } from 'lucide-react'

function formatDistance(km: number) {
  if (km < 1) return `${Math.round(km * 1000)}m away`
  return `${km.toFixed(1)}km away`
}

export default function EmergencyPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [hospitals, setHospitals] = useState<any>(null)
  const [emergencyNumbers, setEmergencyNumbers] = useState<any[]>([])
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const [fetchingHospitals, setFetchingHospitals] = useState(false)

  useEffect(() => {
    if (!loading && !user) { router.push('/auth/login'); return }
    if (user) {
      fetchEmergencyNumbers()
      getUserLocation()
    }
  }, [user, loading])

  const fetchEmergencyNumbers = async () => {
    try {
      const { data } = await api.get('/emergency/numbers')
      if (data.success) setEmergencyNumbers(data.data)
    } catch (error) { console.error(error) }
  }

  const getUserLocation = () => {
    setLocating(true)
    setLocationError('')

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      setLocating(false)
      // Load hospitals anyway with default location
      fetchHospitals(6.5244, 3.3792) // Default to Lagos
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        console.log('Location found:', latitude, longitude)
        setLocation({ lat: latitude, lng: longitude })
        setLocating(false)
        fetchHospitals(latitude, longitude)
      },
      (error) => {
        setLocating(false)
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError('Location permission denied. Showing hospitals in Lagos.')
            break
          case error.POSITION_UNAVAILABLE:
            setLocationError('Location unavailable. Showing hospitals in Lagos.')
            break
          case error.TIMEOUT:
            setLocationError('Location request timed out. Showing hospitals in Lagos.')
            break
          default:
            setLocationError('Could not get location. Showing hospitals in Lagos.')
        }
        // Load hospitals with default Lagos location
        fetchHospitals(6.5244, 3.3792)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const fetchHospitals = async (lat: number, lng: number) => {
    setFetchingHospitals(true)
    try {
      console.log('Fetching hospitals for:', lat, lng)
      const { data } = await api.get(`/emergency/hospitals?lat=${lat}&lng=${lng}`)
      console.log('Hospitals response:', data)
      if (data.success) {
        setHospitals(data.data)
      }
    } catch (error) { 
      console.error('Hospital fetch error:', error) 
    }
    setFetchingHospitals(false)
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-900 text-white pb-32">
      {/* Header */}
      <div className="bg-red-600 px-4 py-5">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/dashboard" className="p-1.5 hover:bg-red-700 rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold">Emergency SOS 🚨</h1>
            <p className="text-red-100 text-sm">Find help near you</p>
          </div>
        </div>

        {/* SOS Button */}
        <div className="flex justify-center mt-3">
          <a href="tel:112" className="bg-white text-red-600 w-24 h-24 rounded-full shadow-2xl flex items-center justify-center text-lg font-extrabold animate-pulse hover:bg-red-50 transition-colors">
            SOS
          </a>
        </div>
        <p className="text-center text-red-100 text-xs mt-2">Tap to call 112</p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* Emergency Numbers */}
        <div>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <Phone className="w-5 h-5 text-red-400" /> Emergency Numbers
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {emergencyNumbers.map((num, i) => (
              <a key={i} href={`tel:${num.number.replace(/[-()]/g, '').replace(/\s/g, '')}`}
                className="bg-gray-800 rounded-xl p-3 flex items-center gap-3 hover:bg-gray-700 transition-colors">
                <span className="text-2xl">{num.icon}</span>
                <div>
                  <div className="font-bold text-sm">{num.name}</div>
                  <div className="text-red-400 font-bold text-sm">{num.number}</div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Location Status */}
        <div className="bg-gray-800 rounded-2xl p-4">
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400" /> Location
          </h2>
          
          {locating && (
            <div className="flex items-center gap-3 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Getting your location...</span>
            </div>
          )}

          {location && !locating && (
            <div className="flex items-center gap-2 text-green-400 mb-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm font-medium">📍 Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}</span>
            </div>
          )}

          {locationError && (
            <div className="flex items-center gap-2 text-amber-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm">{locationError}</span>
            </div>
          )}

          {!locating && (
            <button onClick={getUserLocation} className="text-xs text-blue-400 hover:text-blue-300 underline">
              Refresh location
            </button>
          )}
        </div>

        {/* Hospitals */}
        <div>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <Cross className="w-5 h-5 text-red-400" /> Nearby Hospitals
          </h2>

          {fetchingHospitals && (
            <div className="flex items-center gap-3 text-gray-400 py-8 justify-center">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Finding hospitals near you...</span>
            </div>
          )}

          {!fetchingHospitals && hospitals && (
            <div>
              {hospitals.total === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <Cross className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No hospitals found in database</p>
                </div>
              )}

              {/* Closest hospital highlighted */}
              {hospitals.closest && (
                <div className="bg-green-600 rounded-2xl p-4 mb-4 flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-3xl">🏥</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-green-200 uppercase">CLOSEST</div>
                    <div className="font-extrabold text-lg truncate">{hospitals.closest.name}</div>
                    <div className="text-sm text-green-100">{formatDistance(hospitals.closest.distance)} • {hospitals.closest.type}</div>
                    <div className="text-xs text-green-200 truncate">{hospitals.closest.address}</div>
                  </div>
                  <a href={`tel:${hospitals.closest.phone.replace(/[-()]/g, '').replace(/\s/g, '')}`}
                    className="bg-white text-green-700 p-3 rounded-full hover:bg-green-50 transition-colors flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </a>
                </div>
              )}

              {/* All nearby hospitals */}
              {hospitals.nearby.length > 0 && (
                <div className="space-y-2">
                  {hospitals.nearby.map((h: any) => (
                    <div key={h.id} className="bg-gray-800 rounded-xl p-4 flex items-center gap-3">
                      <div className="text-2xl">{h.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm truncate">{h.name}</div>
                        <div className="text-xs text-gray-400">{formatDistance(h.distance)} • {h.type}</div>
                        <div className="text-xs text-gray-500 truncate">{h.address}</div>
                      </div>
                      <a href={`tel:${h.phone.replace(/[-()]/g, '').replace(/\s/g, '')}`}
                        className="bg-red-600 text-white p-2.5 rounded-full hover:bg-red-700 flex-shrink-0">
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {/* Show all other hospitals */}
              {hospitals.nearby.length === 0 && hospitals.medium.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-amber-400 mb-2">No hospitals within 5km. Showing all available:</p>
                  {[...hospitals.medium, ...hospitals.far].slice(0, 8).map((h: any) => (
                    <div key={h.id} className="bg-gray-800 rounded-xl p-4 flex items-center gap-3">
                      <div className="text-2xl">{h.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm truncate">{h.name}</div>
                        <div className="text-xs text-gray-400">{formatDistance(h.distance)} • {h.type}</div>
                        <div className="text-xs text-gray-500 truncate">{h.address}</div>
                      </div>
                      <a href={`tel:${h.phone.replace(/[-()]/g, '').replace(/\s/g, '')}`}
                        className="bg-red-600 text-white p-2.5 rounded-full hover:bg-red-700 flex-shrink-0">
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!fetchingHospitals && !hospitals && !locationError && (
            <p className="text-gray-400 text-sm text-center py-4">Enable location to find hospitals near you</p>
          )}
        </div>
      </div>
    </div>
  )
}