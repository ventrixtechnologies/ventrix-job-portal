import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import LinkInterceptor from "./components/LinkInterceptor.jsx";
import MetaPixel from "./components/MetaPixel.jsx";
import SeekerSidebar from "./components/SeekerSidebar.jsx";
import ScrollReveal from "./components/ScrollReveal.jsx";
import NotificationToaster from "./components/NotificationToaster.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import NotFound from "./pages/NotFound.jsx";

const About = lazy(() => import("./pages/About/About.jsx"));
const Applications = lazy(
  () => import("./pages/Applications/Applications.jsx"),
);
const AuthCallback = lazy(
  () => import("./pages/AuthCallback/AuthCallback.jsx"),
);
const CompanyDashboard = lazy(
  () => import("./pages/CompanyDashboard/CompanyDashboard.jsx"),
);
const Contact = lazy(() => import("./pages/Contact/Contact.jsx"));
const CoverLetter = lazy(() => import("./pages/CoverLetter/CoverLetter.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard.jsx"));
const ForgotPassword = lazy(
  () => import("./pages/ForgotPassword/ForgotPassword.jsx"),
);
const Help = lazy(() => import("./pages/Help/Help.jsx"));
const Support = lazy(() => import("./pages/Support/Support.jsx"));
const Home = lazy(() => import("./pages/Home/Home.jsx"));
const Interview = lazy(() => import("./pages/Interview/Interview.jsx"));
const Jobs = lazy(() => import("./pages/Jobs/Jobs.jsx"));
const JobDetails = lazy(() => import("./pages/JobDetails/JobDetails.jsx"));
const Login = lazy(() => import("./pages/Login/Login.jsx"));
const Notifications = lazy(
  () => import("./pages/Notifications/Notifications.jsx"),
);
const Privacy = lazy(() => import("./pages/Privacy/Privacy.jsx"));
const Profile = lazy(() => import("./pages/Profile/Profile.jsx"));
const Resume = lazy(() => import("./pages/Resume/Resume.jsx"));
const Roadmap = lazy(() => import("./pages/Roadmap/Roadmap.jsx"));
const Salary = lazy(() => import("./pages/Salary/Salary.jsx"));
const SavedJobs = lazy(() => import("./pages/SavedJobs/SavedJobs.jsx"));
const SelectRole = lazy(() => import("./pages/SelectRole/SelectRole.jsx"));
const Settings = lazy(() => import("./pages/Settings/Settings.jsx"));
const Signup = lazy(() => import("./pages/Signup/Signup.jsx"));
const Terms = lazy(() => import("./pages/Terms/Terms.jsx"));

export default function App() {
  return (
    <Suspense fallback={null}>
      <LinkInterceptor />
      <MetaPixel />
      <SeekerSidebar />
      <ScrollReveal />
      <NotificationToaster />
      <Routes>
        <Route path="/about" element={<About />} />
        <Route
          path="/applications"
          element={
            <RequireAuth seekerOnly>
              <Applications />
            </RequireAuth>
          }
        />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/company-dashboard"
          element={
            <RequireAuth>
              <CompanyDashboard />
            </RequireAuth>
          }
        />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/cover-letter"
          element={
            <RequireAuth seekerOnly>
              <CoverLetter />
            </RequireAuth>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAuth seekerOnly>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/help" element={<Help />} />
        <Route path="/support" element={<Support />} />
        <Route path="/" element={<Home />} />
        <Route
          path="/interview"
          element={
            <RequireAuth seekerOnly>
              <Interview />
            </RequireAuth>
          }
        />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/job-details" element={<JobDetails />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/notifications"
          element={
            <RequireAuth seekerOnly>
              <Notifications />
            </RequireAuth>
          }
        />
        <Route path="/privacy" element={<Privacy />} />
        <Route
          path="/profile"
          element={
            <RequireAuth seekerOnly>
              <Profile />
            </RequireAuth>
          }
        />
        <Route
          path="/resume"
          element={
            <RequireAuth seekerOnly>
              <Resume />
            </RequireAuth>
          }
        />
        <Route
          path="/roadmap"
          element={
            <RequireAuth seekerOnly>
              <Roadmap />
            </RequireAuth>
          }
        />
        <Route
          path="/salary"
          element={
            <RequireAuth seekerOnly>
              <Salary />
            </RequireAuth>
          }
        />
        <Route
          path="/saved-jobs"
          element={
            <RequireAuth seekerOnly>
              <SavedJobs />
            </RequireAuth>
          }
        />
        <Route
          path="/select-role"
          element={
            <RequireAuth>
              <SelectRole />
            </RequireAuth>
          }
        />
        <Route
          path="/settings"
          element={
            <RequireAuth>
              <Settings />
            </RequireAuth>
          }
        />
        <Route path="/signup" element={<Signup />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/terms-and-conditions" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
