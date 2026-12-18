import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { getSafeRedirect } from "../utils/authRedirect";

import LoadingScreen from "../components/common/LoadingScreen";

export default function PublicRoute() {
  const location = useLocation();

  const {
    isAuthenticated,
    isLoading,
  } = useAuth();

  if (isLoading) {
    return (
      <LoadingScreen message="Checking your session..." />
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={getSafeRedirect(location.state?.from)}
        replace
      />
    );
  }

  return <Outlet />;
}
