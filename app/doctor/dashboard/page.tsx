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
  specialization?: string
}

interface Patient {
  _id: string
  name: string
  email: string
  phone?: string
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

export default function DoctorDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const userRef = useRef<User | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'completed'>('all')
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    fetchUser()
    fetchAppointments()
    fetchPatients()
  }, [])

  useEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    console.log('Doctor: useEffect triggered, user:', user)
    // Only initialize Socket.IO connection after user is loaded
    if (!user) {
      console.log('Doctor: User not loaded yet, skipping Socket.IO setup')
      return
    }

    console.log('Doctor: Full user object:', JSON.stringify(user))
    // Capture the user ID in a local variable to ensure it's available in closures
    const currentDoctorId = user.id
    console.log('Doctor: Setting up Socket.IO for doctor ID:', currentDoctorId)
    
    if (!currentDoctorId) {
      console.error('Doctor: USER ID IS STILL UNDEFINED! User object:', user)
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
      console.log('Doctor Socket.IO connected:', socketInstance.id, 'User ID:', currentDoctorId)
    })

    socketInstance.on('connect_error', (error) => {
      console.error('Doctor Socket.IO connection error:', error)
    })

    // Listen for real-time appointment updates
    socketInstance.on('appointmentCreated', (newAppointment: Appointment) => {
      console.log('Doctor received appointmentCreated event:', newAppointment)
      console.log('Current doctor ID:', currentDoctorId, 'Appointment doctor ID:', newAppointment.doctorId)
      // Only add if it's for this doctor
      if (newAppointment.doctorId === currentDoctorId) {
        console.log('Adding new appointment to doctor list')
        setAppointments(prev => [newAppointment, ...prev])
        toast.success('New appointment received!')
      } else {
        console.log('Appointment is for different doctor, ignoring')
      }
    })

    socketInstance.on('appointmentUpdated', (updatedAppointment: Appointment) => {
      console.log('Doctor received appointmentUpdated event:', updatedAppointment)
      console.log('Current doctor ID:', currentDoctorId, 'Appointment doctor ID:', updatedAppointment.doctorId)
      // Only update if it's for this doctor
      if (updatedAppointment.doctorId === currentDoctorId) {
        console.log('Updating appointment in doctor list')
        setAppointments(prev => 
          prev.map(apt => apt._id === updatedAppointment._id ? updatedAppointment : apt)
        )
      } else {
        console.log('Appointment is for different doctor, ignoring')
      }
    })

    // Cleanup on unmount
    return () => {
      console.log('Doctor Socket.IO disconnecting')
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
        `${process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:5002'}/api/appointments/doctor-appointments`,
        { withCredentials: true }
      )
      setAppointments(response.data.appointments)
    } catch (error: any) {
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPatients = async () => {
    try {
      const response = await axios.get(
        `${process.env.AUTH_SERVICE_URL || 'http://localhost:5001'}/api/auth/patients`,
        { withCredentials: true }
      )
      setPatients(response.data.patients || [])
    } catch (error) {
      console.error('Error fetching patients:', error)
    }
  }

  const handleStatusUpdate = async (appointmentId: string, status: 'approved' | 'rejected' | 'completed') => {
    try {
      await axios.patch(
        `${process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:5002'}/api/appointments/${appointmentId}/status`,
        { status },
        { withCredentials: true }
      )
      toast.success(`Appointment ${status} successfully!`)
      fetchAppointments()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update appointment')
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

  const filteredAppointments = filter === 'all' 
    ? appointments 
    : appointments.filter(apt => apt.status === filter)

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
              <span className="text-gray-700">Dr. {user?.name}</span>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Doctor Dashboard</h1>
          <p className="text-gray-600">Specialization: {user?.specialization}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-primary">{appointments.length}</div>
            <div className="text-gray-600">Total Appointments</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-yellow-600">
              {appointments.filter(a => a.status === 'pending').length}
            </div>
            <div className="text-gray-600">Pending</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-green-600">
              {appointments.filter(a => a.status === 'approved').length}
            </div>
            <div className="text-gray-600">Approved</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-blue-600">
              {appointments.filter(a => a.status === 'completed').length}
            </div>
            <div className="text-gray-600">Completed</div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="mb-6 flex gap-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg ${filter === 'pending' ? 'bg-yellow-500 text-white' : 'bg-white text-gray-700'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg ${filter === 'approved' ? 'bg-green-500 text-white' : 'bg-white text-gray-700'}`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg ${filter === 'completed' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'}`}
          >
            Completed
          </button>
        </div>

        {/* Appointments List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6">Appointments</h2>
          
          {filteredAppointments.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No appointments found.</p>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => {
                const patient = patients.find(p => p._id === appointment.patientId);
                return (
                <div key={appointment._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {patient ? patient.name : 'Patient'}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                          {appointment.status.toUpperCase()}
                        </span>
                      </div>
                      {patient && (
                        <p className="text-gray-600 mb-1">
                          <span className="font-medium">Email:</span> {patient.email}
                        </p>
                      )}
                      <p className="text-gray-600 mb-1">
                        <span className="font-medium">Date:</span> {format(new Date(appointment.date), 'PPP')}
                      </p>
                      <p className="text-gray-600 mb-1">
                        <span className="font-medium">Time:</span> {appointment.time}
                      </p>
                      <p className="text-gray-600 mb-3">
                        <span className="font-medium">Reason:</span> {appointment.reason}
                      </p>

                      {appointment.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'approved')}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'rejected')}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {appointment.status === 'approved' && (
                        <button
                          onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                        >
                          Mark as Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )})}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
