// Any request sent with a token that comes back 401 means the login has expired
const originalFetch = window.fetch.bind(window);

window.fetch = async (input, init = {}) => {
  const response = await originalFetch(input, init);
  // failed logins also return 401, but they carry no token
  if (response.status === 401 && new Headers(init.headers).has('Authorization')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.assign('/login');
  }
  return response;
};
