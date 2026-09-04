import { type AppState, Auth0Provider } from "@auth0/auth0-react";
import { lazy, useCallback } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Outlet,
  Route,
  RouterProvider,
  useNavigate,
} from "react-router-dom";

import DemoHome from "./components/DemoHome";
import AppErrorBoundary from "./components/ErrorBoundary";
//Components used in the initial render
import Footer from "./components/Footer";
import Header from "./components/Header";
// Not part of the initial render, but small enough not to warrant a chunk
import NotAuthorized from "./components/NotAuthorized";
import ProtectedLayout from "./components/ProtectedLayout";
import ChatBubble from "./components/Reused/ChatBubble";
import ToastComponent from "./components/Reused/ToastComponent";
import ScrollToTop from "./components/UserPrograms/helpers/ScrollToTop";
import GuestModeProvider from "./context/GuestModeProvider";
//Heavy components, not used in the initial render
const Contact = lazy(() => import("./components/Contact"));
const UserPrograms = lazy(() => import("./components/UserPrograms"));
const ProgramVideos = lazy(() => import("./components/ProgramVideos"));
const UserProfile = lazy(() => import("./components/UserProfile"));
const Shop = lazy(() => import("./components/Shop"));
const ProgramWelcome = lazy(() => import("./components/ProgramWelcome"));
const NotFound = lazy(() => import("./components/NotFound"));
const WelcomePage = lazy(() => import("./components/WelcomePage"));
const About = lazy(() => import("./components/About"));
// The landing side: renderer-driven marketing pages, split from the portal bundle since a
// visitor uses one or the other.
const LandingLayout = lazy(() => import("./landing/LandingLayout"));
const LandingIndex = lazy(() => import("./landing/LandingIndex"));
const LandingPage = lazy(() => import("./landing/LandingPage"));
const SignUpPage = lazy(() => import("./landing/SignUpPage"));
const Testimonials = lazy(() => import("./landing/Testimonials"));

const domain = import.meta.env.VITE_AUTH0_DOMAIN ?? "";
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID ?? "";
const audience = import.meta.env.VITE_AUTH0_AUDIENCE ?? "";

const Layout = () => {
  const navigate = useNavigate();

  // Auth0's default callback only strips `?code=&state=` from the URL, leaving the member
  // wherever `redirect_uri` put them — always the origin. So signing in from a guarded
  // route dropped everyone on the landing page. `useAuth.logIn` puts the route they were
  // actually after into `appState.returnTo`; this is the half that acts on it.
  const onRedirectCallback = useCallback(
    (appState?: AppState) => {
      void navigate(appState?.returnTo ?? "/", { replace: true });
    },
    [navigate],
  );

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      // In-memory is the default and silently fails to refresh under Safari/Brave ITP,
      // which block the third-party Auth0 cookie the hidden-iframe flow depends on.
      cacheLocation="localstorage"
      onRedirectCallback={onRedirectCallback}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience,
      }}
    >
      <Header />
      <ToastComponent />
      <ScrollToTop />
      <Outlet />
      <ChatBubble />
      <Footer />
    </Auth0Provider>
  );
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      element={
        <AppErrorBoundary>
          <GuestModeProvider>
            <Layout />
          </GuestModeProvider>
        </AppErrorBoundary>
      }
    >
      <Route index element={<DemoHome />} />
      <Route path="memberships" element={<WelcomePage />} />
      <Route element={<ProtectedLayout />}>
        <Route path="myprograms" element={<UserPrograms />} />
        <Route path="program/:_id" element={<ProgramWelcome />} />
      </Route>
      <Route element={<ProtectedLayout redirectTo="/notauthorized" />}>
        <Route path="program/watch/:_id" element={<ProgramVideos />} />
      </Route>
      <Route path="shop" element={<Shop />} />
      <Route path="userprofile" element={<UserProfile />} />
      <Route path="contact" element={<Contact />} />
      <Route path="about" element={<About />} />
      <Route path="landing" element={<LandingLayout />}>
        <Route index element={<LandingIndex />} />
        {/* Declared before `:slug` so the form is never mistaken for a page document. */}
        <Route path="signup" element={<SignUpPage />} />
        <Route path=":slug" element={<LandingPage />} />
        <Route path=":slug/testimonials" element={<Testimonials />} />
      </Route>
      <Route path="notauthorized" element={<NotAuthorized />} />
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
