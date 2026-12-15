import {describe, expect, it} from 'vitest';
import {AuthorizationStatus} from '../const';
import {changeCity, setUser} from '../store/action';
import {fetchOffers} from '../store/api-action';
import {authReducer} from '../store/auth-reducer';
import {changeFavorite, fetchFavorites} from '../store/favorite-action';
import {favoritesReducer} from '../store/favorites-reducer';
import {offersReducer} from '../store/offers-reducer';
import {offer, user} from './fixtures';

const init = {type: 'test/init'};

describe('authReducer', () => {
  it('starts unchecked, records a user, and clears the session', () => {
    const initial = authReducer(undefined, init);
    expect(initial).toEqual({user: null, authorizationStatus: AuthorizationStatus.Unknown});
    const signedIn = authReducer(initial, setUser(user));
    expect(signedIn).toEqual({user, authorizationStatus: AuthorizationStatus.Auth});
    expect(authReducer(signedIn, setUser(null))).toEqual({user: null, authorizationStatus: AuthorizationStatus.NoAuth});
    expect(authReducer(signedIn, init)).toBe(signedIn);
  });
});

describe('offersReducer', () => {
  it('starts in Paris and tracks city, loading, success and failure', () => {
    const initial = offersReducer(undefined, init);
    expect(initial).toEqual({city: 'Paris', items: [], status: 'loading'});
    const selected = offersReducer(initial, changeCity('Amsterdam'));
    const loading = offersReducer({...selected, status: 'error'}, fetchOffers.pending('load'));
    expect(loading.status).toBe('loading');
    const ready = offersReducer(loading, fetchOffers.fulfilled([offer], 'load'));
    expect(ready).toEqual({city: 'Amsterdam', items: [offer], status: 'ready'});
    expect(offersReducer(loading, fetchOffers.rejected(new Error('Offline'), 'load')).status).toBe('error');
  });
});

describe('favoritesReducer', () => {
  const change = {id: offer.id, isFavorite: true, previewImage: offer.previewImage};
  const loading = favoritesReducer(undefined, fetchFavorites.pending('favorites'));
  const ready = favoritesReducer(loading, fetchFavorites.fulfilled([], 'favorites'));

  it('loads items and ignores an outdated response', () => {
    expect(favoritesReducer(undefined, init)).toEqual({items: [], status: 'idle', pending: {}});
    expect(loading.status).toBe('loading');
    expect(favoritesReducer(loading, fetchFavorites.fulfilled([offer], 'stale'))).toBe(loading);
    expect(favoritesReducer(loading, fetchFavorites.fulfilled([offer], 'favorites')).items).toEqual([offer]);
    expect(favoritesReducer(loading, fetchFavorites.rejected(new Error('Offline'), 'favorites')).status).toBe('error');
  });

  it('adds and removes a favorite on confirmation', () => {
    const adding = favoritesReducer(ready, changeFavorite.pending('add', change));
    expect(adding.pending).toEqual({[offer.id]: 'add'});
    const added = favoritesReducer(adding, changeFavorite.fulfilled(offer, 'add', change));
    expect(added.items).toEqual([offer]);
    expect(added.pending).toEqual({});

    const removal = {...change, isFavorite: false};
    const removing = favoritesReducer(added, changeFavorite.pending('remove', removal));
    const removed = favoritesReducer(removing, changeFavorite.fulfilled({...offer, isFavorite: false}, 'remove', removal));
    expect(removed.items).toEqual([]);
  });

  it('clears pending requests on failure or sign-out', () => {
    const adding = favoritesReducer(ready, changeFavorite.pending('add', change));
    const failed = favoritesReducer(adding, changeFavorite.rejected(new Error('Offline'), 'add', change));
    expect(failed.pending).toEqual({});
    expect(failed.items).toEqual([]);
    const reset = favoritesReducer(adding, setUser(null));
    expect(favoritesReducer(reset, changeFavorite.fulfilled(offer, 'add', change))).toBe(reset);
  });
});
