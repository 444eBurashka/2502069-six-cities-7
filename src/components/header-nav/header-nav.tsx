import {useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link} from 'react-router-dom';
import {AppRoute, AuthorizationStatus} from '../../const';
import {selectFavoriteCount} from '../../store/selectors';
import {logout} from '../../store/auth-action';
import type {AppDispatch, RootState} from '../../store';

function HeaderNav(): JSX.Element | null {
  const {authorizationStatus, user} = useSelector((state: RootState) => state.auth);
  const favoriteCount = useSelector(selectFavoriteCount);
  const dispatch = useDispatch<AppDispatch>();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setHasError(false);
    try {
      await dispatch(logout());
    } catch {
      setHasError(true);
    } finally {
      setIsSigningOut(false);
    }
  };

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return null;
  }

  return (
    <nav className="header__nav">
      <ul className="header__nav-list">
        <li className="header__nav-item user">
          <Link className="header__nav-link header__nav-link--profile" to={user ? AppRoute.Favorites : AppRoute.Login}>
            <div className="header__avatar-wrapper user__avatar-wrapper" style={user ? {backgroundImage: `url("${user.avatarUrl}")`} : undefined}></div>
            {user ? (
              <>
                <span className="header__user-name user__name">{user.email}</span>
                <span className="header__favorite-count">{favoriteCount}</span>
              </>
            ) : <span className="header__login">Sign in</span>}
          </Link>
        </li>
        {user && (
          <li className="header__nav-item">
            <button className="header__nav-link button" type="button" disabled={isSigningOut} onClick={() => {
              void handleSignOut();
            }}
            >
              <span className="header__signout">Sign out</span>
            </button>
          </li>
        )}
      </ul>
      {hasError && <p role="alert">Could not sign out. Try again.</p>}
    </nav>
  );
}

export default HeaderNav;
