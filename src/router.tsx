import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthPage from "./pages/auth";
import DashboardPage from "./pages/dashboard";
import CreateSessionPage from "./pages/session/create";
import ProfilePage from "./pages/profile";
import SessionDetailPage from "./pages/session/detail";
import SessionEditPage from "./pages/session/edit";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "/auth",
    element: <AuthPage />,
  },
  {
    path: "/dashboard",
    element: <DashboardPage />,
  },
  {
    path: "/session/create",
    element: <CreateSessionPage />,
  },
  {
    path: "/profile",
    element: <ProfilePage />,
  },
  {
    path: "/session/:id",
    element: <SessionDetailPage />,
  },
  {
    path: "/session/:id/edit",
    element: <SessionEditPage />,
  },
]);

export default router;