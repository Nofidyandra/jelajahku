import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, User } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from './ui/Toast';
import RatingStars from './ui/RatingStars';
import Button from './ui/Button';

export default function ReviewSection({ destinationId, onReviewSubmitted }) {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/${destinationId}`);
      setReviews(res.data.data || []);
    } catch (err) {
      console.error('Gagal memuat ulasan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (destinationId) fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinationId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      addToast('Ulasan minimal 5 karakter.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        destination_id: destinationId,
        rating,
        comment: comment.trim(),
      });
      addToast('Ulasan Anda berhasil disimpan!', 'success');
      setComment('');
      setRating(5);
      await fetchReviews();
      onReviewSubmitted?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal mengirim ulasan.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-primary-700" />
        <h2 className="text-xl font-bold text-slate-900">
          Ulasan Wisatawan ({reviews.length})
        </h2>
      </div>

      {/* Form Tulis Ulasan */}
      {user ? (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
        >
          <p className="text-sm font-semibold text-slate-800">
            Bagikan pengalaman Anda di sini
          </p>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs font-medium text-slate-600">Rating:</span>
            <RatingStars rating={rating} interactive onChange={setRating} />
            <span className="text-xs font-semibold text-amber-600">{rating} / 5</span>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ceritakan suasana, fasilitas, atau tips berkunjung..."
            required
            minLength={5}
            maxLength={500}
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {comment.length}/500 karakter
            </span>
            <Button type="submit" size="sm" isLoading={submitting}>
              Kirim Ulasan
            </Button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
          <p className="text-sm text-slate-600">
            Ingin menulis ulasan dan memberi rating?{' '}
            <Link to="/login" className="font-semibold text-primary-700 hover:underline">
              Masuk ke akun Anda
            </Link>
          </p>
        </div>
      )}

      {/* Daftar Ulasan */}
      {loading ? (
        <p className="text-sm text-slate-500">Memuat ulasan...</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-slate-500">
          Belum ada ulasan untuk destinasi ini. Jadilah yang pertama mengulas!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-xl border border-slate-100 bg-slate-50/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{rev.full_name}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <RatingStars rating={rev.rating} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}