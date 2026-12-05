import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()

  function handleRemoveBook(bookId) {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId })
  }

  function handleClearList() {
    dispatch({ type: 'CLEAR_LIST' })
  }

  return (
    <main>
      <h1>My Reading List</h1>

      {readingList.length === 0 ? (
        <p>Your reading list is empty.</p>
      ) : (
        <>
          <button type="button" onClick={handleClearList}>
            Clear reading list
          </button>

          <ul>
            {readingList.map((book) => (
              <li key={book.id}>
                <Link to={`/books/${book.id}`}>{book.title}</Link>
                {' — '}{book.author}
                {' '}
                <button
                  type="button"
                  onClick={() => handleRemoveBook(book.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}