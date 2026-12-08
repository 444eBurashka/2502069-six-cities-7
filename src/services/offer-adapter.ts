import type {Offer, OfferDetails} from '../types/offer';

type ApiCity = {name: string};
type ApiOfferType = 'apartment' | 'room' | 'house' | 'hotel';

export type ApiOffer = Omit<Offer, 'city' | 'type'> & {
  city: ApiCity;
  type: ApiOfferType;
};

export type ApiOfferDetails = Omit<OfferDetails, 'city' | 'type'> & {
  city: ApiCity;
  type: ApiOfferType;
};

const offerTypes: Record<ApiOfferType, Offer['type']> = {
  apartment: 'Apartment',
  room: 'Room',
  house: 'House',
  hotel: 'Hotel',
};

export function adaptOffer<T extends ApiOffer | ApiOfferDetails>({city, type, ...offer}: T) {
  return {...offer, city: city.name, type: offerTypes[type]};
}
