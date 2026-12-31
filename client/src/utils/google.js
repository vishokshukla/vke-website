// Google sign-in is only active when a real client id is configured.
// (An empty id makes <GoogleOAuthProvider> crash the whole app → white page.)
const id = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
export const GOOGLE_CLIENT_ID = id;
export const GOOGLE_ENABLED = id.length > 10 && !/your_|placeholder|xxx/i.test(id);
