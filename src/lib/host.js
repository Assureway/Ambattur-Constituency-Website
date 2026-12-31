// admin.digitalambattur.com serves the admin at its root. Everywhere else the admin lives under /admin, and only on this computer while developing.
export const ADMIN_HOST = /^admin\./.test(location.hostname);
export const ADMIN_HERE = ADMIN_HOST || /^(localhost|127\.|\[::1\])/.test(location.hostname);
// The address of an admin page: A('/complaints') is /complaints on the admin address and /admin/complaints elsewhere
export const A = (path = '') => ADMIN_HOST ? path || '/' : '/admin' + path;
