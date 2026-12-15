import {render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router-dom';
import {expect, it, vi} from 'vitest';
import CityList from '../components/city-list/city-list';
import NoPlaces from '../components/no-places/no-places';
import OfferList from '../components/offer-list/offer-list';
import ReviewForm from '../components/review-form/review-form';
import ReviewList from '../components/review-list/review-list';
import SortingOptions from '../components/sorting-options/sorting-options';
import Spinner from '../components/spinner/spinner';
import {cities} from '../const';
import {store} from '../store';
import {setUser} from '../store/action';
import {fetchFavorites} from '../store/favorite-action';
import {SortOrder} from '../utils/sort-offers';
import {offer, review, user} from './fixtures';

it('marks the active city in the full city list', () => {
  render(<CityList cities={cities} activeCity="Amsterdam" onCityChange={vi.fn()} />);
  expect(screen.getAllByRole('link')).toHaveLength(cities.length);
  expect(screen.getByRole('link', {name: 'Amsterdam'})).toHaveAttribute('aria-current', 'true');
  expect(screen.getByRole('link', {name: 'Paris'})).not.toHaveAttribute('aria-current');
});

it('renders a selected sort option and a closed menu', () => {
  render(<SortingOptions value={SortOrder.Popular} onChange={vi.fn()} />);
  expect(screen.getByRole('button', {name: 'Popular'})).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('button', {name: 'Top rated first'})).not.toBeInTheDocument();
});

it('shows loading and empty-state messages', () => {
  render(<><Spinner /><NoPlaces city="Paris" /></>);
  expect(screen.getByRole('status')).toHaveTextContent('Loading offers');
  expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  expect(screen.getByText(/at the moment in Paris/)).toBeInTheDocument();
});

it('renders offer cards with details links and the saved state', () => {
  store.dispatch(setUser(user));
  store.dispatch(fetchFavorites.pending('favorites'));
  store.dispatch(fetchFavorites.fulfilled([offer], 'favorites'));
  render(<Provider store={store}><MemoryRouter><OfferList offers={[offer]} /></MemoryRouter></Provider>);
  const card = within(screen.getByRole('article'));
  expect(card.getByRole('heading', {name: offer.title})).toBeInTheDocument();
  expect(within(card.getByRole('heading')).getByRole('link')).toHaveAttribute('href', '/offer/room-1');
  expect(card.getByRole('button', {name: 'In bookmarks'})).toHaveAttribute('aria-pressed', 'true');
  expect(card.getByText('€90')).toBeInTheDocument();
});

it('shows the newest reviews first and displays the total', () => {
  const newer = {...review, id: 'review-2', comment: 'A new review.', date: '2025-04-01T00:00:00Z'};
  render(<ReviewList reviews={[review, newer]} />);
  expect(screen.getByRole('heading', {name: /Reviews.*2/})).toBeInTheDocument();
  const items = screen.getAllByRole('listitem');
  expect(items[0]).toHaveTextContent('A new review.');
  expect(items[1]).toHaveTextContent('March 2025');
});

it('renders an empty review form with submission disabled', () => {
  render(<ReviewForm onSubmit={vi.fn()} />);
  expect(screen.getByLabelText('Your review')).toHaveValue('');
  expect(screen.getAllByRole('radio')).toHaveLength(5);
  expect(screen.getByRole('button', {name: 'Submit'})).toBeDisabled();
});
