const TOKEN_KEY = 'six-cities-token';

export const getToken = () => window.localStorage.getItem(TOKEN_KEY);
export const saveToken = (token: string) => window.localStorage.setItem(TOKEN_KEY, token);
export const dropToken = () => window.localStorage.removeItem(TOKEN_KEY);
