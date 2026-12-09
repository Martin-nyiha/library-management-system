import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import StarRating from './StarRating.jsx'

export default function Reviews({ bookId }) {
  const [data, setData] = useState({ average: 0, count: 0, reviews: [] })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const token = localStorage.getItem('accessToken')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchReviews() {
      setLoadError('')
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books/${bookId}/reviews`,
          { signal: controller.signal },
        )
        setData(response.data)
      } catch (err) {
        if (!controller.signal.aborted) {
          setLoadError('Could not load reviews.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchReviews()
    return () => controller.abort()
  }, [bookId, refreshKey])

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (rating < 1) {
      setFormError('Please choose a star rating.')
      return
    }

    setSubmitting(true)
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/books/${bookId}/reviews`,
        { rating, comment: comment.trim() || undefined },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setRating(0)
      setComment('')
      setRefreshKey((key) => key + 1)
    } catch (err) {
      const message = err.response?.data?.message
      if (err.response?.status === 401) {
        setFormError('Your session expired. Please log in again.')
      } else {
        setFormError(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Could not save your review.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="reviews-heading">
      <h2 id="reviews-heading">Reviews</h2>

      {loading ? (
        <p>Loading reviews…</p>
      ) : loadError ? (
        <p role="alert">{loadError}</p>
      ) : (
        <>
          <p>
            <StarRating value={data.average} />{' '}
            {data.count > 0
              ? `${data.average} out of 5 (${data.count} ${data.count === 1 ? 'review' : 'reviews'})`
              : 'No reviews yet'}
          </p>

          <ul style={{ listStyle: 'none', padding: 0 }}>
            {data.reviews.map((review) => (
              <li key={review.id} style={{ marginBottom: '1rem' }}>
                <StarRating value={review.rating} size={18} />
                <strong> {review.user?.name ?? 'Reader'}</strong>
                <small>
                  {' '}
                  · {new Date(review.createdAt).toLocaleDateString()}
                </small>
                {review.comment && <p>{review.comment}</p>}
              </li>
            ))}
          </ul>
        </>
      )}

      {token ? (
        <form onSubmit={handleSubmit}>
          <h3>Write a review</h3>
          <StarRating value={rating} onChange={setRating} size={32} />

          <label htmlFor="review-comment">Comment (optional)</label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={500}
            rows={3}
          />

          {formError && <p role="alert">{formError}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Submit review'}
          </button>
        </form>
      ) : (
        <p>
          <Link to="/login">Log in</Link> to write a review.
        </p>
      )}
    </section>
  )
}