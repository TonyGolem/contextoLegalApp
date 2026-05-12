export const environment = {
  production: false,
  apiUrl: 'https://localhost:7124/api/v1',

  endpoints: {
    auth: {
      login:   '/auth/login',
      refresh: '/auth/refresh',
      logout:  '/auth/logout',
    }
  }
};
