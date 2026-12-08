import {createAction} from '@reduxjs/toolkit';
import type {CityName} from '../const';

export const changeCity = createAction<CityName>('offers/changeCity');
