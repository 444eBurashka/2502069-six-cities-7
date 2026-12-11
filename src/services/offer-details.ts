import {isAxiosError} from 'axios';
import {api} from '../store';
import type {NewReview, Review} from '../types/review';
import {adaptOffer, type ApiOffer, type ApiOfferDetails} from './offer-adapter';

type ApiReview = Omit<Review, 'author'> & {user: Review['author']};

function adaptReview({user, ...review}: ApiReview): Review {
  return {...review, author: user};
}

export async function postReview(id: string, review: NewReview): Promise<Review> {
  const {data} = await api.post<ApiReview>(`/comments/${encodeURIComponent(id)}`, review);
  return adaptReview(data);
}

export async function fetchOfferDetails(id: string, signal: AbortSignal) {
  const offerId = encodeURIComponent(id);
  const offer = await api.get<ApiOfferDetails>(`/offers/${offerId}`, {signal}).catch((error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  });
  if (!offer) {
    return null;
  }

  const [nearby, reviews] = await Promise.all([
    api.get<ApiOffer[]>(`/offers/${offerId}/nearby`, {signal}),
    api.get<ApiReview[]>(`/comments/${offerId}`, {signal}),
  ]);

  return {
    offer: adaptOffer(offer.data),
    nearbyOffers: nearby.data.slice(0, 3).map(adaptOffer),
    reviews: reviews.data.map(adaptReview),
  };
}
