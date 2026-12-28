import { Suspense } from "react";
import { lazyPage } from "./lazyPage.js";
import { Routes, Route } from "react-router-dom";
import LinkInterceptor from "./components/LinkInterceptor.jsx";
import MetaPixel from "./components/MetaPixel.jsx";
import SeekerSidebar from "./components/SeekerSidebar.jsx";
import ScrollReveal from "./components/ScrollReveal.jsx";
import NotificationToaster from "./components/NotificationToaster.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import NotFound from "./pages/NotFound.jsx";

const About = lazyPage(() => import("./pages/About/About.jsx"));
const Applications = lazyPage(
  () => import("./pages/Applications/Applications.jsx"),
);
const AuthCallback = lazyPage(
  () => import("./pages/AuthCallback/AuthCallback.jsx"),
);
const CompanyDashboard = lazyPage(
  () => import("./pages/CompanyDashboard/CompanyDashboard.jsx"),
);
const Contact = lazyPage(() => import("./pages/Contact/Contact.jsx"));
const CoverLetter = lazyPage(() => import("./pages/CoverLetter/CoverLetter.jsx"));
const Dashboard = lazyPage(() => import("./pages/Dashboard/Dashboard.jsx"));
const ForgotPassword = lazyPage(
  () => import("./pages/ForgotPassword/ForgotPassword.jsx"),
);
const Help = lazyPage(() => import("./pages/Help/Help.jsx"));
const Support = lazyPage(() => import("./pages/Support/Support.jsx"));
const Home = lazyPage(() => import("./pages/Home/Home.jsx"));
const Interview = lazyPage(() => import("./pages/Interview/Interview.jsx"));
const Jobs = lazyPage(() => import("./pages/Jobs/Jobs.jsx"));
const JobDetails = lazyPage(() => import("./pages/JobDetails/JobDetails.jsx"));
const Login = lazyPage(() => import("./pages/Login/Login.jsx"));
const Notifications = lazyPage(
  () => import("./pages/Notifications/Notifications.jsx"),
);
const Privacy = lazyPage(() => import("./pages/Privacy/Privacy.jsx"));
const Profile = lazyPage(() => import("./pages/Profile/Profile.jsx"));
const Resume = lazyPage(() => import("./pages/Resume/Resume.jsx"));
const Roadmap = lazyPage(() => import("./pages/Roadmap/Roadmap.jsx"));
const Salary = lazyPage(() => import("./pages/Salary/Salary.jsx"));
const SavedJobs = lazyPage(() => import("./pages/SavedJobs/SavedJobs.jsx"));
const SelectRole = lazyPage(() => import("./pages/SelectRole/SelectRole.jsx"));
const Settings = lazyPage(() => import("./pages/Settings/Settings.jsx"));
const Signup = lazyPage(() => import("./pages/Signup/Signup.jsx"));
const Terms = lazyPage(() => import("./pages/Terms/Terms.jsx"));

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
