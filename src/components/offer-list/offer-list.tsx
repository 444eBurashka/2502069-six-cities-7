import {memo} from 'react';
import type {Offer} from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OfferListProps = {
  offers: readonly Offer[];
  onHover?: (id: Offer['id'] | null) => void;
  variant?: 'cities' | 'near-places';
};

const OfferList = memo(({offers, onHover, variant = 'cities'}: OfferListProps): JSX.Element => {
  const isCitiesList = variant === 'cities';
  const className = isCitiesList ? 'cities__places-list places__list tabs__content' : 'near-places__list places__list';

  return (
    <div className={className}>
      {offers.map((offer) => (
        <PlaceCard key={offer.id} offer={offer} variant={variant} onHover={onHover} />
      ))}
    </div>
  );
});

OfferList.displayName = 'OfferList';

export default OfferList;
