import {configureStore} from '@reduxjs/toolkit';
import {createApi} from '../services/api';
import {authReducer} from './auth-reducer';
import {offersReducer} from './offers-reducer';

export const api = createApi();

export const store = configureStore({
  reducer: {auth: authReducer, offers: offersReducer},
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: {extraArgument: api},
  }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
