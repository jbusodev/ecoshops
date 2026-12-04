import Axios from 'axios'
import { demoAdapter } from './demo/adapter'

/**
 * API client.
 *
 * With NEXT_PUBLIC_DEMO_MODE=true (the GitHub Pages build) every request is answered by the
 * in-browser demo backend (`lib/demo`). Otherwise requests go to the Laravel API in /backend.
 */
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'

const axios = Axios.create({
    baseURL: DEMO_MODE ? undefined : process.env.NEXT_PUBLIC_BACKEND_URL,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
    },
    withCredentials: true,
    withXSRFToken: true,
    ...(DEMO_MODE ? { adapter: demoAdapter } : {}),
})

// Add request interceptor to add locale
axios.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const locale = document.documentElement.lang || document.cookie
      .split('; ')
      .find(row => row.startsWith('NEXT_LOCALE='))
      ?.split('=')[1]

    if (locale) {
      config.headers['Accept-Language'] = locale
    }
  }

  return config
}, (error) => {
  return Promise.reject(error)
})

export default axios
