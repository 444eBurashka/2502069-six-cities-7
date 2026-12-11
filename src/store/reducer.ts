import {createReducer} from '@reduxjs/toolkit';
import {AuthorizationStatus, cities, type CityName} from '../const';
import type {Offer} from '../types/offer';
import {fetchOffers} from './api-action';
import type {User} from '../types/user';
import {changeCity, setUser} from './action';

type OffersState = {
  auth: {authorizationStatus: AuthorizationStatus; user: User | null};
  city: CityName;
  offers: readonly Offer[];
  status: 'loading' | 'ready' | 'error';
};

const initialState: OffersState = {
  auth: {authorizationStatus: AuthorizationStatus.Unknown, user: null},
  city: cities[0],
  offers: [],
  status: 'loading',
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setUser, (state, action) => {
      state.auth = {
        user: action.payload,
        authorizationStatus: action.payload ? AuthorizationStatus.Auth : AuthorizationStatus.NoAuth,
      };
    })
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.status = 'loading';
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.status = 'ready';
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.status = 'error';
    });
});
