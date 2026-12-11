import {useSelector} from 'react-redux';
import {Navigate} from 'react-router-dom';
import {AppRoute, AuthorizationStatus} from '../../const';
import type {RootState} from '../../store';
import Spinner from '../spinner/spinner';

type PrivateRouteProps = {
  children: JSX.Element;
};

function PrivateRoute({children}: PrivateRouteProps): JSX.Element {
  const status = useSelector((state: RootState) => state.auth.authorizationStatus);

  if (status === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  return status === AuthorizationStatus.Auth ? children : <Navigate to={AppRoute.Login} replace />;
}

export default PrivateRoute;
