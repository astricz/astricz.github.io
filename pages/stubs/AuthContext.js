import { signOut } from "../admin/session";

// The public page has no accounts, so every visitor is signed out.
// The admin page has its own sign-in and only uses logout from here.
export const useAuth = () => ({ user: null, isAuthenticated: false, logout: signOut });
