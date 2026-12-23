import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { FaLinkedinIn, FaInstagram, FaFacebookF } from "react-icons/fa";

import { usePage } from "../../hooks/usePage.js";
import css from "./Home.css?inline";
import setupPage from "./Home.page.js";

// Router link with animation (no full page reload)
const MotionLink = motion.create(Link);

const NAV = [
  ["Home", "#home"],
  ["Find jobs", "/jobs"],
  ["AI tools", "#aiTools"],
  ["About", "/about"],
];

const FEATURES = ["/j1.jpeg", "/j2.jpeg", "/j3.jpeg", "/j4.jpeg", "/j5.jpeg"];

const SOCIALS = [
  {
    icon: FaLinkedinIn,
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/ventrixcareeros/",
  },
  {
    icon: FaInstagram,
    label: "Instagram",
    href: "https://www.instagram.com/ventrixcareeros?knvt=d2dsam15djQyc3Zm",
  },
  {
    icon: FaFacebookF,
    label: "Facebook",
    href: "https://www.facebook.com/share/1ANP14PvZ2/",
  },
];

const COLUMNS = [
  [
    "Explore",
    [
      ["Find jobs", "/jobs"],
      ["Saved jobs", "/saved-jobs"],
      ["Applications", "/applications"],
      ["My profile", "/profile"],
    ],
  ],
  [
    "AI career tools",
    [
      ["Resume analyzer", "/resume"],
      ["Mock interview", "/interview"],
      ["Cover letter", "/cover-letter"],
      ["Career roadmap", "/roadmap"],
      ["Salary insights", "/salary"],
    ],
  ],
  [
    "Company",
    [
      ["About us", "/about"],
      ["Help center", "/help"],
      ["Contact us", "/contact"],
      ["Privacy policy", "/privacy"],
      ["Terms of service", "/terms"],
    ],
  ],
];

const EASE = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const inView = {
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: 0.2 },
};

const press = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.96 },
};

const MOBILE_QUERY = "(max-width: 767px)";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => setIsMobile(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export default function Home() {
  usePage({
    title: "VentrixCarros | Your AI Career Workspace",
    description:
      "VentrixCarros helps job seekers find jobs, improve resumes, prepare for interviews, and grow their careers with AI-powered tools.",
    css,
    bodyClass: "loading",
    setup: setupPage,
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(
    () =>
      typeof document === "undefined" ||
      !document.body.classList.contains("loading"),
  );
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const videoSrc = isMobile
    ? "/ventrix-job-video-mobile.mp4"
    : "/ventrix-job-video.mp4";

  const closeMenu = () => setMenuOpen(false);

  const skipLoader = () => {
    document.getElementById("loaderScreen")?.classList.add("hide");
    document.body.classList.remove("loading");
    setReady(true);
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 12);
  });

  useEffect(() => {
    const onReady = () => setReady(true);
    window.addEventListener("ventrix:home-ready", onReady);
    return () => window.removeEventListener("ventrix:home-ready", onReady);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* ================= LOADING SCREEN ================= */}
      <div
        className="loader-screen"
        id="loaderScreen"
        role="status"
        aria-label="Loading VentrixCarros"
      >
        <div className="loader-content">
          <motion.div
            className="loader-logo"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <motion.span
              className="loader-glow"
              aria-hidden="true"
              animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.div
              className="loader-float"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <img src="/logo.png" alt="VentrixCarros" />
              <motion.span
                className="loader-shine"
                aria-hidden="true"
                animate={{ backgroundPosition: ["130% 0%", "-30% 0%"] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  repeatDelay: 0.4,
                }}
              />
            </motion.div>
          </motion.div>

          <p>Preparing your career workspace</p>

          <div className="loader-progress">
            <span />
          </div>

          <button
            type="button"
            className="skip-loader"
            id="skipLoader"
            onClick={skipLoader}
          >
            Skip
          </button>
        </div>
      </div>

      {/* ================= SCROLL PROGRESS ================= */}
      <motion.div
        className="scroll-progress"
        style={{ scaleX }}
        aria-hidden="true"
      />

      {/* ================= HEADER ================= */}
      <motion.header
        className={`site-header ${scrolled ? "scrolled" : ""}`}
        initial={{ y: -80, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="container navbar">
          <motion.a
            href="#home"
            aria-label="VentrixCarros home"
            onClick={closeMenu}
            {...press}
          >
            <img
              src="/logo.png"
              alt="VentrixCarros logo"
              className="header-logo"
            />
          </motion.a>

          <button
            type="button"
            className={`menu-toggle ${menuOpen ? "active" : ""}`}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav
            id="main-navigation"
            className={`main-navigation ${menuOpen ? "active" : ""}`}
            aria-label="Main navigation"
          >
            {NAV.map(([label, href]) =>
              href.startsWith("#") ? (
                <motion.a
                  key={label}
                  href={href}
                  onClick={closeMenu}
                  whileHover={{ y: -2 }}
                >
                  {label}
                </motion.a>
              ) : (
                <MotionLink
                  key={label}
                  to={href}
                  onClick={closeMenu}
                  whileHover={{ y: -2 }}
                >
                  {label}
                </MotionLink>
              ),
            )}

            <MotionLink
              to="/login"
              className="btn btn-outline"
              onClick={closeMenu}
              {...press}
            >
              Log in
            </MotionLink>
            <MotionLink
              to="/signup"
              className="btn btn-primary"
              onClick={closeMenu}
              {...press}
            >
              Get started
            </MotionLink>
          </nav>
        </div>
      </motion.header>

      {/* ================= HERO ================= */}
      <section id="home" className="hero">
        {/* key reloads the video when the source changes */}
        <video
          key={videoSrc}
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        >
          <source src={videoSrc} type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        <div className="container hero-grid">
          <div className="hero-actions">
            <button
              type="button"
              className="hero-btn"
              onClick={() => navigate("/signup")}
            >
              Create free profile ➜
            </button>
          </div>
        </div>
      </section>

      {/* ================= AI TOOLS ================= */}
      <section id="aiTools" className="features">
        <div className="container">
          <motion.div className="features-head" variants={fadeUp} {...inView}>
            <h2>Everything you need to get hired</h2>
            <p>
              Build stronger applications, identify your gaps, and practice for
              the moments that matter with AI-powered career tools.
            </p>
          </motion.div>

          <motion.div
            className="feature-grid"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {FEATURES.map((src, index) => (
              <motion.img
                key={src}
                src={src}
                alt={`VentrixCarros feature ${index + 1}`}
                className="feature-image"
                loading="lazy"
                variants={fadeUp}
                whileHover={{ y: -8 }}
              />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="site-footer">
        <motion.div
          className="container footer-grid"
          variants={stagger}
          {...inView}
        >
          <motion.div variants={fadeUp}>
            <img
              src="/logo.png"
              alt="VentrixCarros logo"
              className="footer-logo"
            />
            <p>
              Helping job seekers discover opportunities, prepare with
              confidence, and build better careers with intelligent career
              tools.
            </p>
            <div className="footer-socials">
              {SOCIALS.map(({ icon: Icon, label, href }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  whileHover={{ y: -4, scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {COLUMNS.map(([heading, links]) => (
            <motion.div
              className="footer-column"
              key={heading}
              variants={fadeUp}
            >
              <h3>{heading}</h3>
              {links.map(([label, href]) => (
                <MotionLink key={href} to={href} whileHover={{ x: 5 }}>
                  {label}
                </MotionLink>
              ))}
            </motion.div>
          ))}
        </motion.div>

        <div className="container">
          <motion.div
            className="footer-highlight"
            variants={fadeUp}
            {...inView}
          >
            <div>
              <h3>Your next career move starts here.</h3>
              <p>
                Discover opportunities and take the next step with confidence.
              </p>
            </div>
            <MotionLink to="/signup" className="btn btn-outline" {...press}>
              Get started →
            </MotionLink>
          </motion.div>
        </div>

        <div className="container footer-bottom">
          <p>
            © {new Date().getFullYear()} VentrixCarros. All rights reserved.
          </p>
          <p>Built for your next career move ✦</p>
        </div>
      </footer>
    </MotionConfig>
  );
}
