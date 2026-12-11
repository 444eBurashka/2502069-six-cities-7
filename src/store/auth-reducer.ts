import {createReducer} from '@reduxjs/toolkit';
import {AuthorizationStatus} from '../const';
import type {User} from '../types/user';
import {setUser} from './action';

type AuthState = {
  authorizationStatus: AuthorizationStatus;
  user: User | null;
};

const initialState: AuthState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const authReducer = createReducer(initialState, (builder) => {
  builder.addCase(setUser, (state, {payload}) => {
    state.user = payload;
    state.authorizationStatus = payload ? AuthorizationStatus.Auth : AuthorizationStatus.NoAuth;
  });
});
