
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { useAuth } from './AuthContext';

const ReadingListContext = createContext();

function getStorageKey(user) {
  if (user?.id !== undefined && user?.id !== null) {
    return `lms_reading_list_user_${user.id}`;
  }
  return 'lms_reading_list_guest';
}

function loadListForKey(key) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'SET_LIST':
      return Array.isArray(action.payload) ? action.payload : [];
    case 'ADD_BOOK': {
      if (state.some((item) => Number(item.id) === Number(action.payload.id))) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK':
      return state.filter((item) => Number(item.id) !== Number(action.payload));
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const storageKey = getStorageKey(user);

  const [readingList, dispatch] = useReducer(
    readingListReducer,
    storageKey,
    (initialKey) => loadListForKey(initialKey)
  );

  useEffect(() => {
    dispatch({ type: 'SET_LIST', payload: loadListForKey(storageKey) });
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(readingList));
    } catch {
      // Ignore storage write errors
    }
  }, [storageKey, readingList]);

  const addToReadingList = (book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  };

  const removeFromReadingList = (bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  };

  const clearReadingList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  const isInReadingList = (bookId) =>
    readingList.some((item) => Number(item.id) === Number(bookId));

  const toggleReadingList = (book) => {
    if (!book || book.id === undefined || book.id === null) return;
    if (isInReadingList(book.id)) {
      removeFromReadingList(book.id);
    } else {
      addToReadingList(book);
    }
  };

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        dispatch,
        addToReadingList,
        removeFromReadingList,
        clearReadingList,
        isInReadingList,
        toggleReadingList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export const useReadingList = () => useContext(ReadingListContext);