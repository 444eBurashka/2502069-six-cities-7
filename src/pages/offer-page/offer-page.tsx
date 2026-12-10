import {useEffect, useState} from 'react';
import {isAxiosError} from 'axios';
import {Link, useParams} from 'react-router-dom';
import {Amsterdam, AppRoute} from '../../const';
import Map from '../../components/map/map';
import OfferList from '../../components/offer-list/offer-list';
import ReviewForm from '../../components/review-form/review-form';
import ReviewList from '../../components/review-list/review-list';
import Spinner from '../../components/spinner/spinner';
import {fetchOfferDetails} from '../../services/offer-details';
import NotFoundPage from '../not-found-page/not-found-page';

type OfferDetailsData = Awaited<ReturnType<typeof fetchOfferDetails>>;

function OfferContent({offer, nearbyOffers, reviews}: OfferDetailsData): JSX.Element {
  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to={AppRoute.Main}>
                <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Favorites}>
                    <div className="header__avatar-wrapper user__avatar-wrapper">
                    </div>
                    <span className="header__user-name user__name">Oliver.conner@gmail.com</span>
                    <span className="header__favorite-count">3</span>
                  </Link>
                </li>
                <li className="header__nav-item">
                  <Link className="header__nav-link" to={AppRoute.Login}>
                    <span className="header__signout">Sign out</span>
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, 6).map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {offer.title}
                </h1>
                <button className={offer.isFavorite ? 'offer__bookmark-button offer__bookmark-button--active button' : 'offer__bookmark-button button'} type="button">
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use xlinkHref="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">{offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{width: `${Math.round(offer.rating) * 20}%`}}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offer.type}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} {offer.maxAdults === 1 ? 'adult' : 'adults'}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((item) => <li className="offer__inside-item" key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={offer.host.isPro ? 'offer__avatar-wrapper offer__avatar-wrapper--pro user__avatar-wrapper' : 'offer__avatar-wrapper user__avatar-wrapper'}>
                    <img className="offer__avatar user__avatar" src={offer.host.avatarUrl} width="74" height="74" alt="Host avatar" />
                  </div>
                  <span className="offer__user-name">
                    {offer.host.name}
                  </span>
                  {offer.host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{offer.description}</p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewList reviews={reviews} />
                <ReviewForm key={offer.id} />
              </section>
            </div>
          </div>
          <Map
            center={offer.location}
            zoom={Amsterdam.zoom}
            offers={[offer, ...nearbyOffers]}
            variant="offer"
            activeOfferId={offer.id}
          />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            <OfferList offers={nearbyOffers} variant="near-places" />
          </section>
        </div>
      </main>
    </div>
  );
}

type OfferState =
  | {status: 'loading' | 'missing' | 'error'}
  | {status: 'ready'; data: OfferDetailsData};

function OfferDetailsRoute({id}: {id: string}): JSX.Element {
  const [state, setState] = useState<OfferState>({status: 'loading'});

  useEffect(() => {
    const controller = new AbortController();
    fetchOfferDetails(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({status: 'ready', data});
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({status: isAxiosError(error) && error.response?.status === 404 ? 'missing' : 'error'});
        }
      });

    return () => controller.abort();
  }, [id]);

  switch (state.status) {
    case 'ready':
      return <OfferContent {...state.data} />;
    case 'missing':
      return <NotFoundPage />;
    case 'error':
      return <main className="container" role="alert">Could not load this offer. <Link to={AppRoute.Main}>Go to main page</Link></main>;
    case 'loading':
      return <Spinner />;
  }
}

function OfferPage(): JSX.Element {
  const {id} = useParams();
  return id ? <OfferDetailsRoute key={id} id={id} /> : <NotFoundPage />;
}

export default OfferPage;
