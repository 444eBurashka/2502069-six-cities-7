import {createReducer} from '@reduxjs/toolkit';
import {cities, type CityName} from '../const';
import type {Offer} from '../types/offer';
import {fetchOffers} from './api-action';
import {changeCity} from './action';

type OffersState = {
  city: CityName;
  offers: readonly Offer[];
  status: 'loading' | 'ready' | 'error';
};

const initialState: OffersState = {
  city: cities[0],
  offers: [],
  status: 'loading',
};

export const reducer = createReducer(initialState, (builder) => {
  builder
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
