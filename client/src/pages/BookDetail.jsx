import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import Reviews from '../components/Reviews.jsx'

export default function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchBook() {
      setLoading(true)
      setError('')

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books/${id}`,
          { signal: controller.signal },
        )
        setBook(response.data)
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.response?.status === 404
              ? 'Book not found.'
              : 'Could not load this book. Check that the API is running.',
          )
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchBook()
    return () => controller.abort()
  }, [id])

  if (loading) return <p>Loading book…</p>
  if (error) return <p role="alert">{error}</p>
  if (!book) return <p>Book not found.</p>

  return (
    <main>
      <Link to="/">← Back to catalog</Link>
      <h1>{book.title}</h1>
      <p>Author: {book.author}</p>
      <p>ISBN: {book.isbn}</p>
      <p>Genre: {book.genre?.name ?? 'Unknown'}</p>
      <p>Total copies: {book.totalCopies}</p>
      <p>Available copies: {book.availableCopies}</p>
      <Reviews bookId={id} />
</main>
    
  )
}