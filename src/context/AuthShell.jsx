import { Outlet } from 'react-router-dom';
import { AuthProvider } from './AuthContext';

// Wraps only the routes that need sign-in, so public pages never load Firebase Auth.
export default function AuthShell() {
  return <AuthProvider><Outlet /></AuthProvider>;
}
