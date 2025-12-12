import axios, { AxiosInstance } from 'axios'

const createApiClient = (baseURL: string): AxiosInstance => {
  return axios.create({
    baseURL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

export const authApi = createApiClient(process.env.AUTH_SERVICE_URL || 'http://localhost:5001')
export const appointmentApi = createApiClient(process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:5002')
export const notificationApi = createApiClient(process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5003')
