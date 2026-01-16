
// This module is deprecated.
export const useAuth = () => {
  return { user: { login: 'anonymous' }, token: null, loading: false, login: async () => true, logout: () => {} };
};
