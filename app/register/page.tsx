'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'patient' as 'patient' | 'doctor',
    specialization: '',
    phone: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    specialization: ''
  })

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[0-9]{10,15}$/
    return phoneRegex.test(phone.replace(/[\s-]/g, ''))
  }

  const validatePassword = (password: string): boolean => {
    return password.length >= 6
  }

  const validateName = (name: string): boolean => {
    return name.trim().length >= 2
  }

  const validateSpecialization = (specialization: string): boolean => {
    return specialization.trim().length >= 2
  }

  const validateForm = (): boolean => {
    const newErrors = {
      name: '',
      email: '',
      phone: '',
      password: '',
      specialization: ''
    }
    let isValid = true

    // Validate name
    if (!validateName(formData.name)) {
      newErrors.name = 'Name must be at least 2 characters long'
      isValid = false
    }

    // Validate email
    if (!formData.email) {
      newErrors.email = 'Email is required'
      isValid = false
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
      isValid = false
    }

    // Validate phone
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required'
      isValid = false
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number (10-15 digits)'
      isValid = false
    }

    // Validate password
    if (!formData.password) {
      newErrors.password = 'Password is required'
      isValid = false
    } else if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be at least 6 characters long'
      isValid = false
    }

    // Validate specialization for doctors
    if (formData.role === 'doctor') {
      if (!formData.specialization) {
        newErrors.specialization = 'Specialization is required for doctors'
        isValid = false
      } else if (!validateSpecialization(formData.specialization)) {
        newErrors.specialization = 'Specialization must be at least 2 characters long'
        isValid = false
      }
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    if (!validateForm()) {
      toast.error('Please fix the validation errors')
      return
    }

    setLoading(true)

    try {
      const payload = formData.role === 'doctor' 
        ? formData 
        : { ...formData, specialization: undefined }

      await axios.post(
        `${process.env.AUTH_SERVICE_URL || 'http://localhost:5001'}/api/auth/register`,
        payload
      )

      toast.success('Registration successful! Please login.')
      router.push('/login')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-600 mt-2">Join our healthcare system</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'patient' })}
                className={`py-3 px-4 rounded-lg border-2 transition ${
                  formData.role === 'patient'
                    ? 'border-secondary bg-secondary text-white'
                    : 'border-gray-300 hover:border-secondary'
                }`}
              >
                Patient
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'doctor' })}
                className={`py-3 px-4 rounded-lg border-2 transition ${
                  formData.role === 'doctor'
                    ? 'border-primary bg-primary text-white'
                    : 'border-gray-300 hover:border-primary'
                }`}
              >
                Doctor
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value })
                if (errors.name) {
                  setErrors({ ...errors, name: '' })
                }
              }}
              onBlur={() => {
                if (!validateName(formData.name)) {
                  setErrors({ ...errors, name: 'Name must be at least 2 characters long' })
                }
              }}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your full name"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value })
                if (errors.email) {
                  setErrors({ ...errors, email: '' })
                }
              }}
              onBlur={() => {
                if (!formData.email) {
                  setErrors({ ...errors, email: 'Email is required' })
                } else if (!validateEmail(formData.email)) {
                  setErrors({ ...errors, email: 'Please enter a valid email address' })
                }
              }}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your email"
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => {
                setFormData({ ...formData, phone: e.target.value })
                if (errors.phone) {
                  setErrors({ ...errors, phone: '' })
                }
              }}
              onBlur={() => {
                if (!formData.phone) {
                  setErrors({ ...errors, phone: 'Phone number is required' })
                } else if (!validatePhone(formData.phone)) {
                  setErrors({ ...errors, phone: 'Please enter a valid phone number (10-15 digits)' })
                }
              }}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.phone ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your phone number"
            />
            {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
          </div>

          {formData.role === 'doctor' && (
            <div>
              <label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-2">
                Specialization
              </label>
              <input
                id="specialization"
                type="text"
                required
                value={formData.specialization}
                onChange={(e) => {
                  setFormData({ ...formData, specialization: e.target.value })
                  if (errors.specialization) {
                    setErrors({ ...errors, specialization: '' })
                  }
                }}
                onBlur={() => {
                  if (!formData.specialization) {
                    setErrors({ ...errors, specialization: 'Specialization is required for doctors' })
                  } else if (!validateSpecialization(formData.specialization)) {
                    setErrors({ ...errors, specialization: 'Specialization must be at least 2 characters long' })
                  }
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.specialization ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., Cardiology, Dentistry"
              />
              {errors.specialization && <p className="mt-1 text-sm text-red-600">{errors.specialization}</p>}
            </div>
          )}

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value })
                if (errors.password) {
                  setErrors({ ...errors, password: '' })
                }
              }}
              onBlur={() => {
                if (!formData.password) {
                  setErrors({ ...errors, password: 'Password is required' })
                } else if (!validatePassword(formData.password)) {
                  setErrors({ ...errors, password: 'Password must be at least 6 characters long' })
                }
              }}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.password ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Create a password (min. 6 characters)"
              minLength={6}
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}
