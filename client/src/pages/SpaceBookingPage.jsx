import { useEffect, useState } from 'react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

function getAuthHeaders() {
  const token = localStorage.getItem('accessToken')
  return token ? { Authorization: `Bearer ${token}` } : null
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([])
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const headers = getAuthHeaders()
    if (!headers) {
      setMessage('Please log in to book a study space.')
      return
    }

    axios
      .get(`${API_URL}/bookings/spaces`, { headers })
      .then((response) => setSpaces(response.data))
      .catch(() => setMessage('Could not load study spaces. Please try again.'))
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (form.endTime <= form.startTime) {
      setMessage('End time must be later than start time.')
      return
    }

    const headers = getAuthHeaders()
    if (!headers) {
      setMessage('Please log in to book a study space.')
      return
    }

    setSubmitting(true)
    try {
      await axios.post(
        `${API_URL}/bookings`,
        {
          spaceId: Number(form.spaceId),
          date: form.date,
          startTime: new Date(`${form.date}T${form.startTime}`).toISOString(),
          endTime: new Date(`${form.date}T${form.endTime}`).toISOString(),
        },
        { headers },
      )
      setMessage('Booking confirmed!')
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' })
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage('Your session has expired. Please log in again.')
      } else {
        const apiMessage = error.response?.data?.message
        setMessage(
          Array.isArray(apiMessage)
            ? apiMessage.join(', ')
            : apiMessage || 'Booking failed. Please try again.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Book a study space</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="spaceId">Study space</label>
        <select
          id="spaceId"
          name="spaceId"
          value={form.spaceId}
          onChange={handleChange}
          required
        >
          <option value="">Select a study space</option>
          {spaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name} — {space.capacity} seats
            </option>
          ))}
        </select>

        <label htmlFor="date">Date</label>
        <input
          id="date"
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <label htmlFor="startTime">Start time</label>
        <input
          id="startTime"
          name="startTime"
          type="time"
          value={form.startTime}
          onChange={handleChange}
          required
        />

        <label htmlFor="endTime">End time</label>
        <input
          id="endTime"
          name="endTime"
          type="time"
          value={form.endTime}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? 'Booking...' : 'Request booking'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
    </main>
  )
}