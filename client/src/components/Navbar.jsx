import { Link, useLocation } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function Navbar() {
  const { readingList } = useReadingList()

  // Reading the location makes the navbar redraw on every page change,
  // so the menu always matches the current login state.
  useLocation()
  const isLoggedIn = Boolean(localStorage.getItem('accessToken'))

  function handleLogout() {
    localStorage.removeItem('accessToken')
    window.location.assign('/login')
  }

  return (
    <nav className="site-navbar" aria-label="Main navigation">
      <Link to="/">Library Catalog</Link>
      {' | '}
      <Link to="/reading-list">
        My Reading List ({readingList.length})
      </Link>
      {' | '}
      {isLoggedIn ? (
        <>
          <Link to="/space-booking">Book a study space</Link>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </>
      ) : (
        <>
          <Link to="/login">Log in</Link>
          {' | '}
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  )
}