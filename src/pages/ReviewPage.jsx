import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, addDoc, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Star } from 'lucide-react';
import Kite, { KITE as K } from '../components/site/Kite';
import '../styles/site.css';

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Loved it'];

export default function ReviewPage() {
  const [params]        = useSearchParams();
  const bookingId       = params.get('bookingId');
  const [booking, setBooking]     = useState(null);
  const [rating, setRating]       = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    if (!bookingId) return;
    getDoc(doc(db, 'bookings', bookingId))
      .then(snap => { if (snap.exists()) setBooking({ id: snap.id, ...snap.data() }); })
      .catch(() => {});
  }, [bookingId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { setError('Please select a rating'); return; }
    setLoading(true);
    setError('');
    try {
      await addDoc(collection(db, 'testimonials'), {
        bookingId,
        userId:     booking?.userId    || null,
        userName:   booking?.userName  || 'Member',
        className:  booking?.className || 'Pilates Class',
        rating,
        reviewText,
        status:    'pending',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const shown = hoverRating || rating;

  return (
    <div className="vp review">
      <Kite className="review-kite" colors={[K.blue, K.magenta, K.paper, K.ink, K.blue]} style={{ '--tilt': '12deg' }} />
      <main className="sheet">
        <a href="/" className="auth-logo"><img src="/logo-small.png" width="160" height="106" alt="Vigour Pilates Studio, home" /></a>
        {submitted ? (
          <div role="status">
            <h1>Thank you!</h1>
            <p className="lede">Your review has been submitted and is awaiting approval. It means the world to us, and helps other members find Vigour.</p>
            <a href="/" className="btn btn-ink">Back to home</a>
          </div>
        ) : (
          <>
            <h1>How was your class?</h1>
            {booking && <p className="lede">{[booking.className, booking.slotDate || booking.date].filter(Boolean).join(', ')}</p>}
            <form onSubmit={handleSubmit}>
              <fieldset>
                <legend className="field-label">Your rating</legend>
                <div className="stars" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" data-on={shown >= n} aria-pressed={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                      onClick={() => setRating(n)} onMouseEnter={() => setHoverRating(n)}>
                      <Star size={40} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  ))}
                  <span aria-hidden="true">{WORDS[shown]}</span>
                </div>
              </fieldset>
              <div>
                <label className="field-label" htmlFor="review-text">Tell us more (optional)</label>
                <textarea id="review-text" className="field" rows={4} value={reviewText} onChange={(e) => setReviewText(e.target.value)}
                  placeholder="What did you love? How did the class make you feel?" />
              </div>
              {error && <p className="error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-ink btn-wide" disabled={loading || rating === 0}>{loading ? 'Submitting…' : 'Submit review'}</button>
              <p className="hint">Your review will appear on our website after approval.</p>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
