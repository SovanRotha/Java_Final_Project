import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'cinebook_simple_draft';

const EMPTY = {
  movie: null,
  showtime: null,
  seats: [], // [{ seatId, seatLabel }]
};

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [draft, setDraft] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? { ...EMPTY, ...JSON.parse(saved) } : EMPTY;
    } catch {
      return EMPTY;
    }
  });

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  }, [draft]);

  const setSelection = (movie, showtime, seats) => {
    setDraft({ movie, showtime, seats });
  };

  const resetDraft = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setDraft(EMPTY);
  };

  const ticketPrice = Number(draft.showtime?.ticketPrice || 0);
  const totalPrice = ticketPrice * draft.seats.length;

  return (
    <BookingContext.Provider value={{ draft, ticketPrice, totalPrice, setSelection, resetDraft }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
