import {api} from '../store';
import type {Review} from '../types/review';
import {adaptOffer, type ApiOffer, type ApiOfferDetails} from './offer-adapter';

type ApiReview = Omit<Review, 'author'> & {user: Review['author']};

export async function fetchOfferDetails(id: string, signal: AbortSignal) {
  const offerId = encodeURIComponent(id);
  const [offer, nearby, reviews] = await Promise.all([
    api.get<ApiOfferDetails>(`/offers/${offerId}`, {signal}),
    api.get<ApiOffer[]>(`/offers/${offerId}/nearby`, {signal}),
    api.get<ApiReview[]>(`/comments/${offerId}`, {signal}),
  ]);

  return {
    offer: adaptOffer(offer.data),
    nearbyOffers: nearby.data.slice(0, 3).map(adaptOffer),
    reviews: reviews.data.map(({user, ...review}) => ({...review, author: user})),
  };
}
