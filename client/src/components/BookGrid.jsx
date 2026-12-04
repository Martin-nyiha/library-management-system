import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard.jsx'

export default function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([])
  const sortedBooks = sortBy
  ? [...books].sort((a, b) =>
      a[sortBy].localeCompare(b[sortBy], undefined, {
        sensitivity: 'base',
      }),
    )
  : books
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchBooks() {
      setLoading(true)
      setError('')

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books`,
          {
            params: {
              search: search.trim() || undefined,
              genreId: genreId || undefined,
              page: 1,
              limit: 12,
            },
            signal: controller.signal,
          },
        )
        setBooks(response.data.data)
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load books. Check that the API is running.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchBooks()
    return () => controller.abort()
  }, [search, genreId])

  if (loading) return <p>Loading books…</p>
  if (error) return <p role="alert">{error}</p>
  if (books.length === 0) return <p>No books found.</p>

  return (
    <section className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  )
}