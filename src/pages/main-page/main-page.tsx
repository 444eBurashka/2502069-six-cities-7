import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useDispatch, useSelector} from 'react-redux';
import {AppRoute, cities, cityLocations} from '../../const';
import CityList from '../../components/city-list/city-list';
import SortingOptions from '../../components/sorting-options/sorting-options';
import {sortOffers, SortOrder} from '../../utils/sort-offers';
import type {Offer} from '../../types/offer';
import Map from '../../components/map/map';
import OfferList from '../../components/offer-list/offer-list';
import Spinner from '../../components/spinner/spinner';
import {fetchOffers} from '../../store/api-action';
import type {RootState} from '../../store';
import {changeCity} from '../../store/action';
import type {AppDispatch} from '../../store';
import {selectCity, selectCityOffers} from '../../store/selectors';

const MAP_ZOOM = 12;

function MainPage(): JSX.Element {
  const city = useSelector(selectCity);
  const status = useSelector((state: RootState) => state.status);
  const offers = useSelector(selectCityOffers);
  const dispatch = useDispatch<AppDispatch>();
  const [sortOrder, setSortOrder] = useState(SortOrder.Popular);
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);
  if (status === 'loading') {
    return <Spinner />;
  }

  if (status === 'error') {
    return (
      <main className="container">
        <p role="alert">Could not load offers.</p>
        <button type="button" onClick={() => {
          void dispatch(fetchOffers());
        }}
        >Try again
        </button>
      </main>
    );
  }

  const sortedOffers = sortOffers(offers, sortOrder);
  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <a className="header__logo-link header__logo-link--active">
                <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </a>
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

      <main className={offers.length ? 'page__main page__main--index' : 'page__main page__main--index page__main--index-empty'}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <CityList cities={cities} activeCity={city} onCityChange={(name) => {
            setActiveOfferId(null);
            dispatch(changeCity(name));
          }}
          />
        </div>
        <div className="cities">
          {offers.length > 0 ? (
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{offers.length} places to stay in {city}</b>
                <SortingOptions
                  value={sortOrder}
                  onChange={(order) => {
                    setActiveOfferId(null);
                    setSortOrder(order);
                  }}
                />
                <OfferList offers={sortedOffers} onHover={setActiveOfferId} />
              </section>
              <div className="cities__right-section">
                <Map center={cityLocations[city]} zoom={MAP_ZOOM} offers={offers} activeOfferId={activeOfferId ?? undefined} />
              </div>
            </div>
          ) : (
            <div className="cities__places-container cities__places-container--empty container">
              <section className="cities__no-places">
                <div className="cities__status-wrapper tabs__content">
                  <b className="cities__status">No places to stay available</b>
                  <p className="cities__status-description">We could not find any property available at the moment in {city}</p>
                </div>
              </section>
              <div className="cities__right-section"></div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MainPage;
