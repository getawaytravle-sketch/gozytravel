'use client';

/**
 * Lightweight analytics hook — all events are fire-and-forget.
 * Failures are silently swallowed so tracking never affects UX.
 */

function track(endpoint: string, payload: object): void {
  void fetch(`/api/analytics/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined);
}

export function useAnalytics() {
  return {
    /** Track a destination detail page view */
    trackDestination(slug: string, locale: string): void {
      track('destination', { slug, locale });
    },

    /** Track when hotel search results are displayed */
    trackHotel(hotelId: string, destination: string, locale: string): void {
      track('hotel', { hotelId, destination, locale });
    },

    /** Track a flight or hotel search submission */
    trackSearch(params: {
      type: 'flight' | 'hotel';
      origin?: string;
      destination: string;
      departureDate?: string;
      returnDate?: string;
      passengers?: number;
      locale: string;
    }): void {
      track('search', params);
    },
  };
}
