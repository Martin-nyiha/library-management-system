import { useEffect, useState } from 'react'

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => onSearch(query.trim()), 400)
    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <input
      type="search"
      value={query}
      placeholder="Search by title or author..."
      aria-label="Search books by title or author"
      onChange={(event) => setQuery(event.target.value)}
    />
  )
}