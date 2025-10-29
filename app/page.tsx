'use client'

import { useState, useEffect } from 'react'
import { Phone, PhoneOff, Clock, User, Calendar, CheckCircle, XCircle, MessageSquare } from 'lucide-react'

interface Call {
  id: string
  customerName: string
  phoneNumber: string
  status: 'scheduled' | 'in-progress' | 'completed' | 'missed'
  scheduledTime?: string
  duration?: number
  notes: string
  timestamp: string
}

export default function Home() {
  const [calls, setCalls] = useState<Call[]>([])
  const [activeCall, setActiveCall] = useState<Call | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [notes, setNotes] = useState('')
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'in-progress' | 'completed' | 'missed'>('all')
  const [callStartTime, setCallStartTime] = useState<number | null>(null)

  useEffect(() => {
    const savedCalls = localStorage.getItem('freelance-calls')
    if (savedCalls) {
      setCalls(JSON.parse(savedCalls))
    }
  }, [])

  useEffect(() => {
    if (calls.length > 0) {
      localStorage.setItem('freelance-calls', JSON.stringify(calls))
    }
  }, [calls])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (activeCall && callStartTime) {
      interval = setInterval(() => {
        const duration = Math.floor((Date.now() - callStartTime) / 1000)
        setActiveCall(prev => prev ? { ...prev, duration } : null)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [activeCall, callStartTime])

  const addCall = () => {
    if (!customerName || !phoneNumber) return

    const newCall: Call = {
      id: Date.now().toString(),
      customerName,
      phoneNumber,
      status: scheduledTime ? 'scheduled' : 'in-progress',
      scheduledTime: scheduledTime || undefined,
      duration: 0,
      notes,
      timestamp: new Date().toISOString()
    }

    setCalls([newCall, ...calls])

    if (!scheduledTime) {
      setActiveCall(newCall)
      setCallStartTime(Date.now())
    }

    setCustomerName('')
    setPhoneNumber('')
    setScheduledTime('')
    setNotes('')
  }

  const startCall = (call: Call) => {
    const updatedCall = { ...call, status: 'in-progress' as const, duration: 0 }
    setCalls(calls.map(c => c.id === call.id ? updatedCall : c))
    setActiveCall(updatedCall)
    setCallStartTime(Date.now())
  }

  const endCall = (markAsCompleted: boolean = true) => {
    if (!activeCall) return

    const updatedCall = {
      ...activeCall,
      status: markAsCompleted ? 'completed' as const : 'missed' as const
    }

    setCalls(calls.map(c => c.id === activeCall.id ? updatedCall : c))
    setActiveCall(null)
    setCallStartTime(null)
  }

  const updateCallNotes = (callId: string, newNotes: string) => {
    setCalls(calls.map(c => c.id === callId ? { ...c, notes: newNotes } : c))
    if (activeCall?.id === callId) {
      setActiveCall({ ...activeCall, notes: newNotes })
    }
  }

  const deleteCall = (callId: string) => {
    setCalls(calls.filter(c => c.id !== callId))
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '00:00'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const filteredCalls = filter === 'all' ? calls : calls.filter(c => c.status === filter)

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 dark:text-white mb-2">
            Freelance Call Agent
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Manage your customer calls efficiently
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Add New Call */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
                <Phone className="mr-2" size={24} />
                New Call
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="+1 234 567 8900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Schedule Time (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                    placeholder="Project details, requirements..."
                  />
                </div>

                <button
                  onClick={addCall}
                  disabled={!customerName || !phoneNumber}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-md transition-colors flex items-center justify-center"
                >
                  <Phone className="mr-2" size={20} />
                  {scheduledTime ? 'Schedule Call' : 'Start Call Now'}
                </button>
              </div>
            </div>

            {/* Active Call Widget */}
            {activeCall && (
              <div className="bg-green-600 dark:bg-green-700 rounded-lg shadow-lg p-6 mt-6 text-white">
                <h3 className="text-xl font-semibold mb-3 flex items-center">
                  <Phone className="mr-2 animate-pulse" size={24} />
                  Active Call
                </h3>
                <div className="space-y-2">
                  <p className="text-lg font-medium">{activeCall.customerName}</p>
                  <p className="text-sm opacity-90">{activeCall.phoneNumber}</p>
                  <div className="flex items-center text-2xl font-mono my-3">
                    <Clock className="mr-2" size={24} />
                    {formatDuration(activeCall.duration)}
                  </div>
                  <textarea
                    value={activeCall.notes}
                    onChange={(e) => updateCallNotes(activeCall.id, e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white/20 text-white placeholder-white/70 border-white/30"
                    rows={3}
                    placeholder="Call notes..."
                  />
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => endCall(true)}
                      className="flex-1 bg-white text-green-600 hover:bg-gray-100 font-semibold py-2 rounded-md transition-colors flex items-center justify-center"
                    >
                      <CheckCircle className="mr-1" size={18} />
                      Complete
                    </button>
                    <button
                      onClick={() => endCall(false)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-md transition-colors flex items-center justify-center"
                    >
                      <PhoneOff className="mr-1" size={18} />
                      End
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Call History */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                  Call History
                </h2>
                <div className="flex gap-2 flex-wrap">
                  {(['all', 'scheduled', 'in-progress', 'completed', 'missed'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        filter === f
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
                {filteredCalls.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    No calls found
                  </p>
                ) : (
                  filteredCalls.map(call => (
                    <div
                      key={call.id}
                      className={`border rounded-lg p-4 transition-colors ${
                        call.status === 'scheduled'
                          ? 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20'
                          : call.status === 'in-progress'
                          ? 'border-green-300 bg-green-50 dark:bg-green-900/20'
                          : call.status === 'completed'
                          ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-red-300 bg-red-50 dark:bg-red-900/20'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <User size={18} className="text-gray-600 dark:text-gray-400" />
                            <h3 className="font-semibold text-lg text-gray-800 dark:text-white">
                              {call.customerName}
                            </h3>
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-medium ${
                                call.status === 'scheduled'
                                  ? 'bg-yellow-200 text-yellow-800'
                                  : call.status === 'in-progress'
                                  ? 'bg-green-200 text-green-800'
                                  : call.status === 'completed'
                                  ? 'bg-blue-200 text-blue-800'
                                  : 'bg-red-200 text-red-800'
                              }`}
                            >
                              {call.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                            {call.phoneNumber}
                          </p>
                          {call.scheduledTime && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center mb-1">
                              <Calendar size={14} className="mr-1" />
                              {new Date(call.scheduledTime).toLocaleString()}
                            </p>
                          )}
                          {call.duration !== undefined && call.duration > 0 && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center mb-1">
                              <Clock size={14} className="mr-1" />
                              Duration: {formatDuration(call.duration)}
                            </p>
                          )}
                          {call.notes && (
                            <div className="mt-2 p-2 bg-white dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
                              <p className="text-sm text-gray-700 dark:text-gray-300 flex items-start">
                                <MessageSquare size={14} className="mr-1 mt-0.5 flex-shrink-0" />
                                <span>{call.notes}</span>
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 ml-4">
                          {call.status === 'scheduled' && (
                            <button
                              onClick={() => startCall(call)}
                              className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                            >
                              Start
                            </button>
                          )}
                          <button
                            onClick={() => deleteCall(call.id)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
