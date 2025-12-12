import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-primary">🏥 HealthCare</span>
            </div>
            <div className="flex gap-4">
              <Link href="/login" className="px-4 py-2 text-primary hover:text-blue-700">
                Login
              </Link>
              <Link href="/register" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700">
                Register
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Smart Healthcare Appointment System
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Book appointments with doctors seamlessly. Our platform connects patients with healthcare professionals efficiently.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-16">
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <div className="text-4xl mb-4">👨‍⚕️</div>
              <h3 className="text-2xl font-bold mb-4">For Doctors</h3>
              <p className="text-gray-600 mb-6">
                Manage your schedule, approve appointments, and keep track of your patients.
              </p>
              <Link href="/login?role=doctor" className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700">
                Doctor Login
              </Link>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg">
              <div className="text-4xl mb-4">🧑‍💼</div>
              <h3 className="text-2xl font-bold mb-4">For Patients</h3>
              <p className="text-gray-600 mb-6">
                Book appointments easily, view your medical history, and get timely notifications.
              </p>
              <Link href="/login?role=patient" className="inline-block px-6 py-3 bg-secondary text-white rounded-lg hover:bg-green-700">
                Patient Login
              </Link>
            </div>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-3xl mb-3">⚡</div>
              <h4 className="font-bold mb-2">Fast Booking</h4>
              <p className="text-sm text-gray-600">Book appointments in seconds</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-3xl mb-3">🔔</div>
              <h4 className="font-bold mb-2">Real-time Notifications</h4>
              <p className="text-sm text-gray-600">Get instant updates on your appointments</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-3xl mb-3">🔒</div>
              <h4 className="font-bold mb-2">Secure & Private</h4>
              <p className="text-sm text-gray-600">Your data is protected with enterprise security</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
