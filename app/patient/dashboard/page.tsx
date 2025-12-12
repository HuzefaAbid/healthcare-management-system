'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { io, Socket } from 'socket.io-client'

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface Doctor {
  _id: string
  name: string
  email: string
  specialization: string
}

interface Appointment {
  _id: string
  patientId: string
  doctorId: string
  date: string
  time: string
  reason: string
  status: 'pending' | 'approved' | 'rejected' | 'completed'
  createdAt: string
}

export default function PatientDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const userRef = useRef<User | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [showBooking, setShowBooking] = useState(false)
  const [loading, setLoading] = useState(true)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [bookingData, setBookingData] = useState({
    doctorId: '',
    date: '',
    time: '',
    reason: ''
  })
  const [bookingErrors, setBookingErrors] = useState({
    doctorId: '',
    date: '',
    time: '',
    reason: ''
  })

  const validateBookingForm = (): boolean => {
    const newErrors = {
      doctorId: '',
      date: '',
      time: '',
      reason: ''
    }
    let isValid = true

    // Validate doctor selection
    if (!bookingData.doctorId) {
      newErrors.doctorId = 'Please select a doctor'
      isValid = false
    }

    // Validate date
    if (!bookingData.date) {
      newErrors.date = 'Date is required'
      isValid = false
    } else {
      const selectedDate = new Date(bookingData.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (selectedDate < today) {
        newErrors.date = 'Please select a future date'
        isValid = false
      }
    }

    // Validate time
    if (!bookingData.time) {
      newErrors.time = 'Time is required'
      isValid = false
    } else {
      const [hours] = bookingData.time.split(':')
      const hour = parseInt(hours)
      if (hour < 9 || hour >= 17) {
        newErrors.time = 'Please select a time between 9:00 AM and 5:00 PM'
        isValid = false
      }
    }

    // Validate reason
    if (!bookingData.reason) {
      newErrors.reason = 'Reason for visit is required'
      isValid = false
    } else if (bookingData.reason.trim().length < 10) {
      newErrors.reason = 'Please provide at least 10 characters'
      isValid = false
    } else if (bookingData.reason.trim().length > 500) {
      newErrors.reason = 'Reason must not exceed 500 characters'
      isValid = false
    }

    setBookingErrors(newErrors)
    return isValid
  }

  useEffect(() => {
    fetchUser()
    fetchAppointments()
    fetchDoctors()
  }, [])

  useEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    console.log('Patient: useEffect triggered, user:', user)
    // Only initialize Socket.IO connection after user is loaded
    if (!user) {
      console.log('Patient: User not loaded yet, skipping Socket.IO setup')
      return
    }

    console.log('Patient: Full user object:', JSON.stringify(user))
    // Capture the user ID in a local variable to ensure it's available in closures
    const currentPatientId = user.id
    console.log('Patient: Setting up Socket.IO for patient ID:', currentPatientId)
    
    if (!currentPatientId) {
      console.error('Patient: USER ID IS STILL UNDEFINED! User object:', user)
      return
    }

    const socketInstance = io('http://localhost:5002', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })
    setSocket(socketInstance)

    socketInstance.on('connect', () => {
      console.log('Patient Socket.IO connected:', socketInstance.id, 'User ID:', currentPatientId)
    })

    socketInstance.on('connect_error', (error) => {
      console.error('Patient Socket.IO connection error:', error)
    })

    // Listen for real-time appointment updates
    socketInstance.on('appointmentUpdated', (updatedAppointment: Appointment) => {
      console.log('Patient received appointmentUpdated event:', updatedAppointment)
      console.log('Current patient ID:', currentPatientId, 'Appointment patient ID:', updatedAppointment.patientId)
      // Only update if it's for this patient
      if (updatedAppointment.patientId === currentPatientId) {
        console.log('Updating appointment in patient list')
        setAppointments(prev => 
          prev.map(apt => apt._id === updatedAppointment._id ? updatedAppointment : apt)
        )
        // Show toast notification based on status
        if (updatedAppointment.status === 'approved') {
          toast.success('Your appointment has been approved!')
        } else if (updatedAppointment.status === 'rejected') {
          toast.error('Your appointment has been rejected')
        } else if (updatedAppointment.status === 'completed') {
          toast.success('Your appointment is completed')
        }
      } else {
        console.log('Appointment is for different patient, ignoring')
      }
    })

    // Cleanup on unmount
    return () => {
      console.log('Patient Socket.IO disconnecting')
      socketInstance.disconnect()
    }
  }, [user])

  const fetchUser = async () => {
    try {
      const response = await axios.get(
        `${process.env.AUTH_SERVICE_URL || 'http://localhost:5001'}/api/auth/me`,
        { withCredentials: true }
      )
      setUser(response.data.user)
    } catch (error) {
      toast.error('Please login again')
      router.push('/login')
    }
  }

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(
        `${process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:5002'}/api/appointments/my-appointments`,
        { withCredentials: true }
      )
      setAppointments(response.data.appointments)
    } catch (error: any) {
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(
        `${process.env.AUTH_SERVICE_URL || 'http://localhost:5001'}/api/auth/doctors`,
        { withCredentials: true }
      )
      setDoctors(response.data.doctors)
    } catch (error) {
      console.error('Error fetching doctors:', error)
    }
  }

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    if (!validateBookingForm()) {
      toast.error('Please fix the validation errors')
      return
    }

    try {
      await axios.post(
        `${process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:5002'}/api/appointments/book`,
        bookingData,
        { withCredentials: true }
      )
      toast.success('Appointment booked successfully!')
      setShowBooking(false)
      setBookingData({ doctorId: '', date: '', time: '', reason: '' })
      setBookingErrors({ doctorId: '', date: '', time: '', reason: '' })
      fetchAppointments()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to book appointment')
    }
  }

  const handleLogout = async () => {
    try {
      await axios.post(
        `${process.env.AUTH_SERVICE_URL || 'http://localhost:5001'}/api/auth/logout`,
        {},
        { withCredentials: true }
      )
      toast.success('Logged out successfully')
      router.push('/')
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-primary">🏥 HealthCare</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-red-600 hover:text-red-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
          <button
            onClick={() => setShowBooking(true)}
            className="px-6 py-3 bg-secondary text-white rounded-lg hover:bg-green-700"
          >
            Book New Appointment
          </button>
        </div>

        {/* Appointments List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6">My Appointments</h2>
          
          {appointments.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No appointments yet. Book your first appointment!</p>
          ) : (
            <div className="space-y-4">
              {appointments.map((appointment) => {
                const doctor = doctors.find(d => d._id === appointment.doctorId);
                return (
                <div key={appointment._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {doctor ? `Dr. ${doctor.name}` : 'Doctor'}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                          {appointment.status.toUpperCase()}
                        </span>
                      </div>
                      {doctor && (
                        <p className="text-gray-600 mb-1">
                          <span className="font-medium">Specialization:</span> {doctor.specialization}
                        </p>
                      )}
                      <p className="text-gray-600 mb-1">
                        <span className="font-medium">Date:</span> {format(new Date(appointment.date), 'PPP')}
                      </p>
                      <p className="text-gray-600 mb-1">
                        <span className="font-medium">Time:</span> {appointment.time}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Reason:</span> {appointment.reason}
                      </p>
                    </div>
                  </div>
                </div>
              )})}
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-6">Book Appointment</h2>
            
            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Doctor
                </label>
                <select
                  required
                  value={bookingData.doctorId}
                  onChange={(e) => {
                    setBookingData({ ...bookingData, doctorId: e.target.value })
                    if (bookingErrors.doctorId) {
                      setBookingErrors({ ...bookingErrors, doctorId: '' })
                    }
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary ${
                    bookingErrors.doctorId ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      Dr. {doctor.name} - {doctor.specialization}
                    </option>
                  ))}
                </select>
                {bookingErrors.doctorId && <p className="mt-1 text-sm text-red-600">{bookingErrors.doctorId}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={bookingData.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setBookingData({ ...bookingData, date: e.target.value })
                    if (bookingErrors.date) {
                      setBookingErrors({ ...bookingErrors, date: '' })
                    }
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary ${
                    bookingErrors.date ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {bookingErrors.date && <p className="mt-1 text-sm text-red-600">{bookingErrors.date}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time (9:00 AM - 5:00 PM)
                </label>
                <input
                  type="time"
                  required
                  value={bookingData.time}
                  min="09:00"
                  max="17:00"
                  onChange={(e) => {
                    setBookingData({ ...bookingData, time: e.target.value })
                    if (bookingErrors.time) {
                      setBookingErrors({ ...bookingErrors, time: '' })
                    }
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary ${
                    bookingErrors.time ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {bookingErrors.time && <p className="mt-1 text-sm text-red-600">{bookingErrors.time}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Visit
                </label>
                <textarea
                  required
                  value={bookingData.reason}
                  onChange={(e) => {
                    setBookingData({ ...bookingData, reason: e.target.value })
                    if (bookingErrors.reason) {
                      setBookingErrors({ ...bookingErrors, reason: '' })
                    }
                  }}
                  onBlur={() => {
                    if (!bookingData.reason) {
                      setBookingErrors({ ...bookingErrors, reason: 'Reason for visit is required' })
                    } else if (bookingData.reason.trim().length < 10) {
                      setBookingErrors({ ...bookingErrors, reason: 'Please provide at least 10 characters' })
                    } else if (bookingData.reason.trim().length > 500) {
                      setBookingErrors({ ...bookingErrors, reason: 'Reason must not exceed 500 characters' })
                    }
                  }}
                  rows={3}
                  maxLength={500}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary ${
                    bookingErrors.reason ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Describe your symptoms or reason for appointment (min. 10 characters)"
                />
                <div className="flex justify-between mt-1">
                  {bookingErrors.reason && <p className="text-sm text-red-600">{bookingErrors.reason}</p>}
                  <p className="text-sm text-gray-500 ml-auto">{bookingData.reason.length}/500</p>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-secondary text-white rounded-lg hover:bg-green-700"
                >
                  Book Appointment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowBooking(false)
                    setBookingErrors({ doctorId: '', date: '', time: '', reason: '' })
                  }}
                  className="flex-1 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
