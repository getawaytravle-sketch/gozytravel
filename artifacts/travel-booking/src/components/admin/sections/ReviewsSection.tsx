'use client';

import { useEffect, useState } from 'react';
import { Star, CheckCircle, XCircle, Clock, Filter } from 'lucide-react';
import type { Review, SectionProps } from '../adminTypes';
import { apiFetch, fmtShort, cardCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`w-3 h-3 ${i <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700 fill-slate-700'}`} />
      ))}
    </span>
  );
}

export default function ReviewsSection({ onNavigate: _ }: SectionProps) {
  const [reviews, setReviews]   = useState<Review[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<StatusFilter>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Review[]>('/api/admin/reviews')
      .then(setReviews)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function moderate(id: string, status: 'approved' | 'rejected') {
    setUpdating(id);
    try {
      await apiFetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } catch { /* ignore */ } finally { setUpdating(null); }
  }

  const filtered  = filter === 'all' ? reviews : reviews.filter(r => r.status === filter);
  const pending   = reviews.filter(r => r.status === 'pending').length;
  const approved  = reviews.filter(r => r.status === 'approved').length;
  const rejected  = reviews.filter(r => r.status === 'rejected').length;

  const FILTERS: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all',      label: 'All',      count: reviews.length },
    { id: 'pending',  label: 'Pending',  count: pending },
    { id: 'approved', label: 'Approved', count: approved },
    { id: 'rejected', label: 'Rejected', count: rejected },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader title="Reviews" subtitle={`${pending} pending moderation · ${approved} approved`} />

      {/* Filter tabs */}
      <div className={`${cardCls} p-1 flex gap-1 w-fit`}>
        {FILTERS.map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              filter === id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {label}
            {count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                filter === id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}>{count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Reviews */}
      {loading ? <SectionLoader /> : filtered.length === 0 ? (
        <SectionEmpty icon={Star} title="No reviews" description={filter === 'pending' ? 'No reviews pending moderation.' : `No ${filter} reviews.`} />
      ) : (
        <div className="space-y-3">
          {filtered.map(review => (
            <div key={review.id} className={`${cardCls} p-5`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600 shrink-0">
                    {review.userName[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-900">{review.userName}</p>
                      <StarRow rating={review.rating} />
                      <span className={`${review.type === 'hotel' ? badge.blue : badge.purple}`}>
                        {review.type}
                      </span>
                      <span className={
                        review.status === 'approved' ? badge.green :
                        review.status === 'rejected' ? badge.red : badge.amber
                      }>
                        {review.status === 'pending' ? <Clock className="w-2.5 h-2.5 inline mr-0.5" /> : null}
                        {review.status}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-200 mt-2">{review.title}</p>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{review.text}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                      <span>Target: {review.targetId}</span>
                      <span>Helpful: {review.helpful}</span>
                      <span>{fmtShort(review.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {review.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => void moderate(review.id, 'approved')}
                      disabled={updating === review.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />Approve
                    </button>
                    <button
                      onClick={() => void moderate(review.id, 'rejected')}
                      disabled={updating === review.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />Reject
                    </button>
                  </div>
                )}
                {review.status !== 'pending' && (
                  <button
                    onClick={() => void moderate(review.id, review.status === 'approved' ? 'rejected' : 'approved')}
                    disabled={updating === review.id}
                    className="shrink-0 text-xs text-slate-600 hover:text-slate-400 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <Filter className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
