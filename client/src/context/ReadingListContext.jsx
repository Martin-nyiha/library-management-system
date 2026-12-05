import { createContext, useContext, useEffect, useReducer } from 'react'

const ReadingListContext = createContext(null)

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      return state.some((book) => book.id === action.payload.id)
        ? state
        : [...state, action.payload]

    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload)

    case 'CLEAR_LIST':
      return []

    default:
      return state
  }
}

function loadReadingList() {
  try {
    return JSON.parse(localStorage.getItem('readingList') || '[]')
  } catch {
    return []
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    loadReadingList,
  )

  useEffect(() => {
    localStorage.setItem('readingList', JSON.stringify(readingList))
  }, [readingList])

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  )
}

export function useReadingList() {
  const context = useContext(ReadingListContext)

  if (!context) {
    throw new Error('useReadingList must be used inside ReadingListProvider')
  }

  return context
}