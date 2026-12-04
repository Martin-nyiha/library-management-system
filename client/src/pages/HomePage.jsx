import { useEffect, useState } from 'react'
import axios from 'axios'
import BookGrid from '../components/BookGrid.jsx'
import SearchBar from '../components/SearchBar.jsx'

export default function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])
  const [genreError, setGenreError] = useState('')
  const [sortBy, setSortBy] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchGenres() {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/genres`,
          { signal: controller.signal },
        )
        setGenres(response.data)
      } catch {
        if (!controller.signal.aborted) {
          setGenreError('Could not load genres. Check that the API is running.')
        }
      }
    }

    fetchGenres()
    return () => controller.abort()
  }, [])

  return (
    <main>
      <h1>Library Catalog</h1>

      <SearchBar onSearch={setSearch} />

      <label htmlFor="genre-filter">Filter by genre</label>
      <select
        id="genre-filter"
        value={genreId}
        onChange={(event) => setGenreId(event.target.value)}
      >
        <option value="">All genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>
      <label htmlFor="sort-by">Sort by</label>
<select
  id="sort-by"
  value={sortBy}
  onChange={(event) => setSortBy(event.target.value)}
>
  <option value="">Default order</option>
  <option value="title">Title</option>
  <option value="author">Author</option>
</select>

      {genreError && <p role="alert">{genreError}</p>}

      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </main>
  )
}