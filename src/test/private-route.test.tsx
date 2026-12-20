import {configureStore} from '@reduxjs/toolkit';
import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {expect, it} from 'vitest';
import PrivateRoute from '../components/private-route/private-route';
import {AppRoute} from '../const';
import {setUser} from '../store/action';
import {authReducer} from '../store/auth-reducer';
import {user} from './fixtures';

function renderPrivateRoute(visitor?: typeof user | null) {
  const store = configureStore({reducer: {auth: authReducer}});
  if (visitor !== undefined) {
    store.dispatch(setUser(visitor));
  }

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[AppRoute.Favorites]}>
        <Routes>
          <Route path={AppRoute.Favorites} element={<PrivateRoute><p>Private content</p></PrivateRoute>} />
          <Route path={AppRoute.Login} element={<p>Login</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

it('waits for authorization before showing content or redirecting', () => {
  renderPrivateRoute();
  expect(screen.getByRole('status')).toBeInTheDocument();
  expect(screen.queryByText('Private content')).not.toBeInTheDocument();
  expect(screen.queryByText('Login')).not.toBeInTheDocument();
});

it('redirects guests to login without displaying private content', () => {
  renderPrivateRoute(null);
  expect(screen.getByText('Login')).toBeInTheDocument();
  expect(screen.queryByText('Private content')).not.toBeInTheDocument();
});

it('renders the protected content for an authenticated user', () => {
  renderPrivateRoute(user);
  expect(screen.getByText('Private content')).toBeInTheDocument();
});
