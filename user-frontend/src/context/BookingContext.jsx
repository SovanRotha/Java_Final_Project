import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'cinebook_draft';

const EMPTY_DRAFT = {
  movie: null,
  cinema: null,
  showtime: null,
  seats: [],     // array of { seatId, seatLabel, rowLabel, seatNumber }
  snacks: [],    // array of { snackItemId, name, size, price, quantity }
  paymentMethod: 'CARD',
};

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [draft, setDraft] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? { ...EMPTY_DRAFT, ...JSON.parse(saved) } : EMPTY_DRAFT;
    } catch {
      return EMPTY_DRAFT;
    }
  });

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  }, [draft]);

  const setMovie = (movie) =>
    setDraft({ ...EMPTY_DRAFT, movie });

  const setCinema = (cinema) =>
    setDraft((prev) => ({ ...prev, cinema, showtime: null, seats: [] }));

  const setShowtime = (showtime) =>
    setDraft((prev) => ({ ...prev, showtime, seats: [] }));

  const toggleSeat = (seat) =>
    setDraft((prev) => {
      const exists = prev.seats.some((s) => s.seatId === seat.seatId);
      const nextSeats = exists
        ? prev.seats.filter((s) => s.seatId !== seat.seatId)
        : [...prev.seats, seat];
      return { ...prev, seats: nextSeats };
    });

  const clearSeats = () => setDraft((prev) => ({ ...prev, seats: [] }));

  const setSnackQty = (snack, delta) =>
    setDraft((prev) => {
      const existing = prev.snacks.find((s) => s.snackItemId === snack.id);
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = Math.max(0, currentQty + delta);
      const others = prev.snacks.filter((s) => s.snackItemId !== snack.id);
      if (nextQty === 0) return { ...prev, snacks: others };
      return {
        ...prev,
        snacks: [
          ...others,
          { snackItemId: snack.id, name: snack.name, size: snack.size, price: Number(snack.price), quantity: nextQty },
        ],
      };
    });

  const setPaymentMethod = (paymentMethod) =>
    setDraft((prev) => ({ ...prev, paymentMethod }));

  const resetDraft = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setDraft(EMPTY_DRAFT);
  };

  const ticketPrice = Number(draft.showtime?.ticketPrice || 0);
  const ticketTotal = ticketPrice * draft.seats.length;
  const snackTotal = draft.snacks.reduce((sum, s) => sum + Number(s.price) * s.quantity, 0);
  const estimatedTotal = ticketTotal + snackTotal;

  return (
    <BookingContext.Provider
      value={{
        draft,
        ticketPrice,
        ticketTotal,
        snackTotal,
        estimatedTotal,
        setMovie,
        setCinema,
        setShowtime,
        toggleSeat,
        clearSeats,
        setSnackQty,
        setPaymentMethod,
        resetDraft,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
