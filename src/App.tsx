import { lazy, Suspense, useRef, ViewTransition } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Outlet,
  Route,
  RouterProvider,
  ScrollRestoration,
} from "react-router-dom";

import Enter from "./components/Enter";
import AppErrorBoundary from "./components/ErrorBoundary";
//Components used in the initial render
import Footer from "./components/Footer";
import Header from "./components/Header";
import Home from "./components/Home";
// Not part of the initial render, but small enough not to warrant a chunk
import NotFound from "./components/NotFound";
import ProtectedLayout from "./components/ProtectedLayout";
import Loader from "./components/Reused/Loader";
import ToastComponent from "./components/Reused/ToastComponent";
import GuestModeProvider from "./context/GuestModeProvider";
import IdentityProvider from "./context/IdentityProvider";
import { useFocusOnNavigation } from "./hooks/useFocusOnNavigation";
//Heavy components, not used in the initial render
const Contact = lazy(() => import("./components/Contact"));
const UserPrograms = lazy(() => import("./components/UserPrograms"));
const ProgramVideos = lazy(() => import("./components/ProgramVideos"));
const Play = lazy(() => import("./components/Play"));
const UserProfile = lazy(() => import("./components/UserProfile"));
const ProgramPage = lazy(() => import("./components/ProgramPage"));
const Passes = lazy(() => import("./components/Passes"));
const About = lazy(() => import("./components/About"));
// The landing side: renderer-driven marketing pages, split from the portal bundle since a
// visitor uses one or the other.
const LandingLayout = lazy(() => import("./landing/LandingLayout"));
const LandingIndex = lazy(() => import("./landing/LandingIndex"));
const LandingPage = lazy(() => import("./landing/LandingPage"));

const Layout = () => {
  const contentRef = useRef<HTMLElement>(null);
  useFocusOnNavigation(contentRef);

  return (
    <GuestModeProvider>
      <IdentityProvider>
        <a className="g-skip-link" href="#content">
          Skip to the content
        </a>
        <Header />
        <ToastComponent />
        <ScrollRestoration />
        <main id="content" ref={contentRef} tabIndex={-1}>
          <AppErrorBoundary>
            {/* The router navigates inside a transition, so the page in view stays until the next
                one has its code, and the two cross-fade. The loader is for a cold first visit. */}
            <ViewTransition>
              <Suspense fallback={<Loader />}>
                <Outlet />
              </Suspense>
            </ViewTransition>
          </AppErrorBoundary>
        </main>
        <Footer />
      </IdentityProvider>
    </GuestModeProvider>
  );
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="enter" element={<Enter />} />
      <Route path="memberships" element={<Passes />} />
      <Route element={<ProtectedLayout />}>
        <Route path="myprograms" element={<UserPrograms />} />
        <Route path="program/:_id" element={<ProgramPage />} />
        <Route path="play/:_id" element={<Play />} />
        <Route path="program/watch/:_id" element={<ProgramVideos />} />
      </Route>
      <Route path="userprofile" element={<UserProfile />} />
      <Route path="contact" element={<Contact />} />
      <Route path="about" element={<About />} />
      <Route path="landing" element={<LandingLayout />}>
        <Route index element={<LandingIndex />} />
        <Route path=":slug" element={<LandingPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
