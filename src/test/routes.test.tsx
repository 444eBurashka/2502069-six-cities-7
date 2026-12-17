import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import MockAdapter from 'axios-mock-adapter';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import App from '../components/app/app';
import {api, store} from '../store';
import {changeCity, setUser} from '../store/action';
import {fetchOffers} from '../store/api-action';
import {fetchFavorites} from '../store/favorite-action';
import {apiDetails, user} from './fixtures';

vi.mock('../services/token', () => ({getToken: () => null}));

const mock = new MockAdapter(api);

function renderRoute(path: string) {
  window.history.replaceState({}, '', path);
  render(<Provider store={store}><App /></Provider>);
}

beforeEach(() => {
  mock.reset();
  store.dispatch(setUser(null));
  store.dispatch(changeCity('Paris'));
  store.dispatch(fetchOffers.fulfilled([], 'offers'));
});

afterEach(() => window.history.replaceState({}, '', '/'));

it('renders the main page at the root route', () => {
  renderRoute('/');
  expect(screen.getByRole('heading', {name: 'Cities'})).toBeInTheDocument();
});

it('renders the sign-in form for a guest', () => {
  renderRoute('/login');
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
});

it('redirects an authenticated visitor from sign-in to the main page', () => {
  store.dispatch(setUser(user));
  renderRoute('/login');
  expect(window.location.pathname).toBe('/');
  expect(screen.getByRole('heading', {name: 'Cities'})).toBeInTheDocument();
});

it('redirects a guest from favorites to sign-in', () => {
  renderRoute('/favorites');
  expect(window.location.pathname).toBe('/login');
  expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
});

it('shows favorites for an authenticated visitor', () => {
  store.dispatch(setUser(user));
  store.dispatch(fetchFavorites.pending('favorites'));
  store.dispatch(fetchFavorites.fulfilled([], 'favorites'));
  renderRoute('/favorites');
  expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument();
});

it('loads the offer matching the route parameter', async () => {
  mock.onGet('/offers/room-1').reply(200, apiDetails);
  mock.onGet('/offers/room-1/nearby').reply(200, []);
  mock.onGet('/comments/room-1').reply(200, []);
  renderRoute('/offer/room-1');
  expect(await screen.findByRole('heading', {name: apiDetails.title})).toBeInTheDocument();
  expect(screen.queryByLabelText('Your review')).not.toBeInTheDocument();
});

it('shows 404 for an unknown offer', async () => {
  mock.onGet('/offers/missing').reply(404);
  renderRoute('/offer/missing');
  expect(await screen.findByRole('heading', {name: '404 Not Found'})).toBeInTheDocument();
});

it('shows 404 for an unknown route', () => {
  renderRoute('/unknown');
  expect(screen.getByRole('heading', {name: '404 Not Found'})).toBeInTheDocument();
});
