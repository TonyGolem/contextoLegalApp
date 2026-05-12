export const environment = {
  production: true,
  apiUrl: 'https://TU-DOMINIO-PRODUCCION.com/api/v1',

  endpoints: {
    auth: {
      login:   '/auth/login',
      refresh: '/auth/refresh',
      logout:  '/auth/logout',
    }
  }
};
