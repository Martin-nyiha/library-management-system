import { Link } from 'react-router-dom'

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <h2>
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h2>
      <p>by {book.author}</p>
      {book.genre?.name && <p>Genre: {book.genre.name}</p>}
      <p>{book.availableCopies} copies available</p>
    </article>
  )
}