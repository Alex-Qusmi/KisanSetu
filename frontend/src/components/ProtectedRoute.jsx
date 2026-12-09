import { Navigate, Outlet } from "react-router-dom";
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
} from "../utils/authStorage";

export default function ProtectedRoute({ allowedRole }) {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user || isTokenExpired(token)) {
    clearSession();
    return <Navigate to={token ? "/login?expired=1" : "/login"} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const fallback = user.role === "ADMIN" ? "/admin" : "/farmer";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}