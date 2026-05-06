'use client'

import { useRouter } from 'next/navigation'
import { Heart, Activity, UtensilsCrossed, Brain, Calendar, ArrowRight, Star, Shield, Zap } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold">Vita<span className="text-green-500">Well</span></span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-green-500 transition-colors">Features</a>
              <a href="#about" className="text-gray-600 hover:text-green-500 transition-colors">About</a>
              <a href="#contact" className="text-gray-600 hover:text-green-500 transition-colors">Contact</a>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => router.push('/auth/login')}
                className="px-4 py-2 border-2 border-green-500 text-green-500 rounded-xl font-semibold hover:bg-green-500 hover:text-white transition-all duration-200 text-sm"
              >
                Sign In
              </button>
              <button 
                onClick={() => router.push('/auth/register')}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-md text-sm"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center max-w-4xl mx-auto animate-fadeIn">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            AI-Powered Health Management
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            Your Complete
            <br />
            <span className="bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent">
              Health & Wellness
            </span>
            <br />
            Ecosystem
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Track fitness, manage nutrition, support mental wellness, and consult healthcare professionals — all in one intelligent platform designed for Nigerians.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => router.push('/auth/register')}
              className="btn-primary text-lg px-8 py-4 flex items-center justify-center gap-2"
            >
              Get Started Free <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => router.push('/auth/login')}
              className="btn-outline text-lg px-8 py-4"
            >
              I Have an Account
            </button>
          </div>
          <div className="flex justify-center gap-8 mt-8 text-gray-500">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-500" />
              <span className="text-sm">NDPR Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">4.8/5 Rating</span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-500" />
              <span className="text-sm">10K+ Users</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need for Better Health</h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Four powerful modules working together to give you a complete picture of your health
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Fitness Card */}
          <div className="card hover:border-green-200 hover:shadow-green-50 cursor-pointer group">
            <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
              <Activity className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Fitness Tracking</h3>
            <p className="text-gray-600 text-sm">
              Log workouts, track steps, follow exercise plans, and visualize your progress with beautiful charts.
            </p>
          </div>

          {/* Nutrition Card */}
          <div className="card hover:border-orange-200 hover:shadow-orange-50 cursor-pointer group">
            <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-orange-100 transition-colors">
              <UtensilsCrossed className="w-7 h-7 text-orange-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Nutrition & Diet</h3>
            <p className="text-gray-600 text-sm">
              800+ Nigerian foods database, AI meal plans, barcode scanner, and detailed nutritional tracking.
            </p>
          </div>

          {/* Wellness Card */}
          <div className="card hover:border-purple-200 hover:shadow-purple-50 cursor-pointer group">
            <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-purple-100 transition-colors">
              <Brain className="w-7 h-7 text-purple-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Mental Wellness</h3>
            <p className="text-gray-600 text-sm">
              Guided meditations, mood tracking, breathing exercises, and CBT-based self-help resources.
            </p>
          </div>

          {/* Telehealth Card */}
          <div className="card hover:border-blue-200 hover:shadow-blue-50 cursor-pointer group">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
              <Calendar className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Telehealth</h3>
            <p className="text-gray-600 text-sm">
              Video consultations, appointment scheduling, secure messaging, and e-prescriptions from verified professionals.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card-gradient text-center py-16 px-8 rounded-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Health?</h2>
          <p className="text-green-100 text-lg mb-8 max-w-xl mx-auto">
            Join thousands of Nigerians taking control of their health with VitaWell's intelligent, all-in-one platform.
          </p>
          <button 
            onClick={() => router.push('/auth/register')}
            className="bg-white text-green-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-50 transition-colors shadow-lg"
          >
            Start Your Journey Today
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-100 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-green-500" />
              <span className="font-semibold">VitaWell © 2024</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-600">
              <a href="#" className="hover:text-green-500 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-green-500 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-green-500 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}