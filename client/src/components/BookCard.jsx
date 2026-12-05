import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function BookCard({ book }) {
  const { dispatch } = useReadingList()

  function handleAddToReadingList() {
    dispatch({ type: 'ADD_BOOK', payload: book })
  }

  return (
    <article className="book-card">
      <h2>
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h2>
      <p>by {book.author}</p>
      {book.genre?.name && <p>Genre: {book.genre.name}</p>}
      <p>{book.availableCopies} copies available</p>

      <button type="button" onClick={handleAddToReadingList}>
        Add to reading list
      </button>
    </article>
  )
}