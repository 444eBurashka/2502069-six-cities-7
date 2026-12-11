import {createReducer} from '@reduxjs/toolkit';
import {cities, type CityName} from '../const';
import type {Offer} from '../types/offer';
import {changeCity} from './action';
import {fetchOffers} from './api-action';

type OffersState = {
  city: CityName;
  items: readonly Offer[];
  status: 'loading' | 'ready' | 'error';
};

const initialState: OffersState = {
  city: cities[0],
  items: [],
  status: 'loading',
};

export const offersReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, {payload}) => {
      state.city = payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.status = 'loading';
    })
    .addCase(fetchOffers.fulfilled, (state, {payload}) => {
      state.items = payload;
      state.status = 'ready';
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.status = 'error';
    });
});
