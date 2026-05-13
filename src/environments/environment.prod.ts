export const environment = {
  production: true,
  apiUrl: 'https://TU-DOMINIO-PRODUCCION.com/api/v1',

  endpoints: {
    auth: {
      login:    '/auth/login',
      refresh:  '/auth/refresh',
      logout:   '/auth/logout',
      register: '/auth/register',
    },
    contracts: {
      list:             '/contracts',
      drafts:           '/contracts/drafts',
      creationMetadata: '/contracts/creation-metadata',
    },
    cloudProviders: {
      detail: '/cloud-providers',
    },
    users: {
      me:   '/users/me',
      list: '/users',
    },
  },
};
