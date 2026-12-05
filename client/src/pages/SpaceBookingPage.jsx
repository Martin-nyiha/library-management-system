import { useState } from 'react'

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })
  const [message, setMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (form.endTime <= form.startTime) {
      setMessage('End time must be later than start time.')
      return
    }

    setMessage('Your booking form is complete. Booking submission is not connected yet.')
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
          <option value="1">Room A — 4 seats</option>
          <option value="2">Room B — 8 seats</option>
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

        <button type="submit">Request booking</button>
      </form>

      {message && <p role="status">{message}</p>}
    </main>
  )
}