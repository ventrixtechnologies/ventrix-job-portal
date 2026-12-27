import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { FaLinkedinIn, FaInstagram, FaFacebookF } from "react-icons/fa";
import { LuArrowDown, LuArrowUpRight, LuPause, LuPlay } from "react-icons/lu";

import { usePage } from "../../hooks/usePage.js";
import css from "./Home.css?inline";
import setupPage from "./Home.page.js";

const MotionLink = motion.create(Link);

/* ================= EASY TO CUSTOMISE ================= */

// Brand name used in text and labels. The logo itself is /logo.png.
const BRAND = "VentrixCerros";

// Desktop background video. To use your own files, put e.g. "/ventrix-job-video.mp4".
const HERO_VIDEO =
  "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/creative_studio_video.mp4";
const HERO_VIDEO_SPEED = 0.7;

// Original phone video.
const MOBILE_VIDEO = "/ventrix-job-video-mobile.mp4";

const NAV = [
  ["Home", "#home"],
  ["Services", "#aiTools"],
  ["About", "#about"],
  ["Process", "#process"],
];

// Original menu, used on phones.
const MOBILE_NAV = [
  ["Home", "#home"],
  ["Find jobs", "/jobs"],
  ["AI tools", "#aiTools"],
  ["About", "#about"],
];

const FEATURES = ["/j1.jpeg", "/j2.jpeg", "/j3.jpeg", "/j4.jpeg", "/j5.jpeg"];

const ABOUT_IMAGES = ["/a1.jpeg", "/a2.jpeg", "/a3.jpeg", "/a4.jpeg"];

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
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: EASE,
    },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const inView = {
  initial: "hidden",
  whileInView: "visible",
  viewport: {
    once: true,
    amount: 0.2,
  },
};

const press = {
  whileHover: {
    scale: 1.05,
  },
  whileTap: {
    scale: 0.96,
  },
};

// Phones get the original design, wider screens get the new one.
const MOBILE_QUERY = "(max-width: 767px)";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const handleChange = () => setIsMobile(mediaQuery.matches);

    handleChange();
    mediaQuery.addEventListener("change", handleChange);

    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return isMobile;
}

const headingVariants = {
  hidden: {
    opacity: 0,
    y: -60,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const textVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
    },
  },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    scale: 0.7,
    y: 60,
    rotate: -5,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    rotate: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
};

const valueVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const VALUES = [
  {
    title: "Our Purpose",
    text: `${BRAND} is a digital technology product under Ventrix Technologies, dedicated to exploring new possibilities through innovation, creativity and modern technology.`,
  },
  {
    title: "Our Approach",
    text: "We focus on delivering smart, reliable and scalable digital solutions that simplify complex processes, enhance productivity and create meaningful digital experiences. Our approach combines technology and innovation to help businesses adapt to the evolving digital landscape.",
  },
  {
    title: "Our Commitment",
    text: `Driven by creativity and a passion for technology, ${BRAND} aims to transform ideas into practical digital solutions and build opportunities for a smarter, more connected future.`,
  },
];

/* ================= HERO HELPERS ================= */

const heroGroup = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11, delayChildren: 0.15 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

const heroLine = {
  hidden: { y: "115%" },
  visible: { y: "0%", transition: { duration: 1.15, ease: EASE } },
};

// Pulls its child gently towards a mouse pointer.
function Magnetic({ children }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 180, damping: 14, mass: 0.4 });

  const move = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * 0.22);
    y.set((event.clientY - box.top - box.height / 2) * 0.32);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <span className="vx-magnet" onPointerMove={move} onPointerLeave={reset}>
      <motion.span style={{ x: sx, y: sy }}>{children}</motion.span>
    </span>
  );
}

function NavItem({ href, children, ...props }) {
  return href.startsWith("#") ? (
    <a href={href} {...props}>
      {children}
    </a>
  ) : (
    <Link to={href} {...props}>
      {children}
    </Link>
  );
}

export default function Home() {
  const navigate = useNavigate();
  usePage({
    title: `${BRAND} | Your AI Career Workspace`,
    description: `${BRAND} helps job seekers find jobs, improve resumes, prepare for interviews, and grow their careers with AI-powered tools.`,
    css,
    bodyClass: "loading",
    setup: setupPage,
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(null);
  const [cursorOn, setCursorOn] = useState(false);

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const drawerRef = useRef(null);

  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const [heroVisible, setHeroVisible] = useState(true);
  const paused = userPaused ?? Boolean(reducedMotion);

  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  const mediaY = useTransform(scrollY, [0, 900], [0, reducedMotion ? 0 : 110]);

  // Custom cursor ring (desktop mouse only)
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const ringX = useSpring(cursorX, { stiffness: 350, damping: 30 });
  const ringY = useSpring(cursorY, { stiffness: 350, damping: 30 });

  const moveCursor = (event) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    cursorX.set(event.clientX);
    cursorY.set(event.clientY);
    setCursorOn(true);
  };

  const closeMenu = () => setMenuOpen(false);
  const skipLoader = () => {
    document.getElementById("loaderScreen")?.classList.add("hide");
    document.body.classList.remove("loading");
    setReady(true);
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 12);
  });

  // Start the hero animation only once the loading screen has gone.
  useEffect(() => {
    setScrolled(window.scrollY > 12);

    const loader = document.getElementById("loaderScreen");
    const check = () => {
      if (!loader || loader.classList.contains("hide")) setReady(true);
    };
    const onReady = () => setReady(true);
    const observer = new MutationObserver(check);

    if (loader) {
      observer.observe(loader, { attributes: true });
    }
    check();

    window.addEventListener("ventrix:home-ready", onReady);
    const fallback = window.setTimeout(onReady, 4000);

    return () => {
      observer.disconnect();
      window.removeEventListener("ventrix:home-ready", onReady);
      window.clearTimeout(fallback);
    };
  }, []);

  // Close any open menu when switching between phone and desktop layouts.
  useEffect(() => {
    setMenuOpen(false);
  }, [isMobile]);

  // Track whether the desktop hero is on screen.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;

    const observer = new IntersectionObserver(([entry]) =>
      setHeroVisible(entry.isIntersecting),
    );
    observer.observe(hero);

    return () => observer.disconnect();
  }, [isMobile]);

  // Background video: slow speed, pause when paused or scrolled out of view.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultPlaybackRate = HERO_VIDEO_SPEED;
    video.playbackRate = HERO_VIDEO_SPEED;

    if (paused || !heroVisible) {
      video.pause();
    } else {
      video.play()?.catch(() => {});
    }
  }, [paused, heroVisible, isMobile]);

  // Stop the page scrolling behind the desktop/tablet drawer.
  useEffect(() => {
    if (!menuOpen || isMobile) return undefined;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen, isMobile]);

  // Mobile drawer: Escape to close, close on desktop width, move focus in.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const desktop = window.matchMedia("(min-width: 1101px)");
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    const onResize = (event) => event.matches && setMenuOpen(false);

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    drawerRef.current?.querySelector("a")?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  const gridReveal = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
  };

  const featureCard = {
    hidden: { opacity: 0, y: 80, rotateX: 35, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 80, damping: 16 },
    },
  };
  return (
    <MotionConfig reducedMotion="user">
      {/* ================= LOADING SCREEN ================= */}

      <div
        className="loader-screen"
        id="loaderScreen"
        role="status"
        aria-label={`Loading ${BRAND}`}
      >
        <div className="loader-content">
          <motion.div
            className="loader-logo"
            initial={{
              opacity: 0,
              scale: 0.8,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              ease: EASE,
            }}
          >
            <motion.span
              className="loader-glow"
              aria-hidden="true"
              animate={{
                opacity: [0.4, 1, 0.4],
                scale: [0.9, 1.1, 0.9],
              }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            <motion.div
              className="loader-float"
              animate={{
                y: [0, -8, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <img src="/logo.png" alt={BRAND} />

              <motion.span
                className="loader-shine"
                aria-hidden="true"
                animate={{
                  backgroundPosition: ["130% 0%", "-30% 0%"],
                }}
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

      {isMobile ? (
        <>
          {/* ================= HEADER ================= */}

          <motion.header
            className={`site-header ${scrolled ? "scrolled" : ""}`}
            initial={{
              y: -80,
              opacity: 0,
            }}
            animate={ready ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
            transition={{
              duration: 0.6,
              ease: EASE,
            }}
          >
            <div className="container navbar">
              <motion.a
                href="#home"
                aria-label={`${BRAND} home`}
                onClick={closeMenu}
                {...press}
              >
                <img
                  src="/logo.png"
                  alt={`${BRAND} logo`}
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
                {MOBILE_NAV.map(([label, href]) =>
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
            <video
              key="mobile-video"
              className="hero-video"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            >
              <source src={MOBILE_VIDEO} type="video/mp4" />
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
        </>
      ) : (
        <>
          {/* ================= HEADER ================= */}

          <motion.header
            className={`site-header ${scrolled ? "scrolled" : ""}`}
            initial={{ y: -80, opacity: 0 }}
            animate={ready ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="vx-navbar">
              <a href="#home" className="vx-logo" aria-label={`${BRAND} home`}>
                <img src="/logo.png" alt={`${BRAND} logo`} />
              </a>

              <nav className="vx-nav" aria-label="Main navigation">
                {NAV.map(([label, href]) => (
                  <NavItem key={label} href={href}>
                    {label}
                  </NavItem>
                ))}
              </nav>

              <div className="vx-nav-end">
                <Link to="/login" className="vx-login">
                  Log in
                </Link>

                <Link to="/signup" className="vx-talk">
                  <span>Get Started</span>
                  <LuArrowUpRight aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  className={`vx-burger ${menuOpen ? "active" : ""}`}
                  aria-label={
                    menuOpen ? "Close navigation menu" : "Open navigation menu"
                  }
                  aria-expanded={menuOpen}
                  aria-controls="mobile-drawer"
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <span />
                  <span />
                </button>
              </div>
            </div>
          </motion.header>

          {/* ================= MOBILE DRAWER ================= */}

          <AnimatePresence>
            {menuOpen && (
              <>
                <motion.div
                  className="vx-scrim"
                  onClick={closeMenu}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />

                <motion.nav
                  id="mobile-drawer"
                  ref={drawerRef}
                  className="vx-drawer"
                  aria-label="Mobile navigation"
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  {NAV.map(([label, href]) => (
                    <NavItem key={label} href={href} onClick={closeMenu}>
                      {label}
                    </NavItem>
                  ))}

                  <div className="vx-drawer-actions">
                    <Link to="/login" className="vx-btn vx-btn-ghost">
                      Log in
                    </Link>
                    <Link to="/signup" className="vx-btn vx-btn-dark">
                      Get started
                    </Link>
                  </div>
                </motion.nav>
              </>
            )}
          </AnimatePresence>

          {/* ================= HERO ================= */}

          <section
            id="home"
            ref={heroRef}
            className="hero"
            aria-labelledby="hero-title"
            onPointerMove={moveCursor}
            onPointerLeave={() => setCursorOn(false)}
          >
            <motion.div
              className="hero-media"
              style={{ y: mediaY }}
              aria-hidden="true"
            >
              {!videoFailed && (
                <video
                  ref={videoRef}
                  className="hero-video"
                  src={HERO_VIDEO}
                  autoPlay={!reducedMotion}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  tabIndex={-1}
                  onPlay={() => setVideoPlaying(true)}
                  onPause={() => setVideoPlaying(false)}
                  onLoadedMetadata={(event) => {
                    event.currentTarget.playbackRate = HERO_VIDEO_SPEED;
                  }}
                  onError={() => setVideoFailed(true)}
                />
              )}
            </motion.div>

            <div className="hero-shade" aria-hidden="true" />
            <div className="hero-grain" aria-hidden="true" />

            <motion.div
              className="hero-content"
              variants={heroGroup}
              initial="hidden"
              animate={ready ? "visible" : "hidden"}
            >
              <motion.p className="hero-eyebrow" variants={heroItem}>
                • Innovation • Creativity • Excellence
              </motion.p>

              <motion.h1
                id="hero-title"
                className="hero-title"
                variants={heroGroup}
              >
                <span className="hero-mask">
                  <motion.span className="hero-line-sans" variants={heroLine}>
                    We Create
                  </motion.span>
                </span>{" "}
                <span className="hero-mask">
                  <motion.span className="hero-line-serif" variants={heroLine}>
                    What's Next.
                  </motion.span>
                </span>
              </motion.h1>

              <motion.p className="hero-text" variants={heroItem}>
                Turning bold ideas into extraordinary experiences. We combine
                creativity, strategy, and innovation to build meaningful
                connections and create lasting impact.
              </motion.p>

              <motion.div className="hero-actions" variants={heroItem}>
                <Magnetic>
                  <button
                    type="button"
                    className="vx-btn vx-btn-dark"
                    onClick={() => navigate("/signup")}
                  >
                    Create Free Profile
                    <LuArrowUpRight aria-hidden="true" />
                  </button>
                </Magnetic>

                <Magnetic>
                  <a href="#aiTools" className="vx-btn vx-btn-ghost">
                    Discover More
                  </a>
                </Magnetic>
              </motion.div>
            </motion.div>

            <div className="hero-controls">
              <a href="#aiTools" className="hero-scroll">
                Scroll <LuArrowDown aria-hidden="true" />
              </a>

              {!videoFailed && (
                <button
                  type="button"
                  onClick={() => setUserPaused(videoPlaying)}
                  aria-label={
                    videoPlaying
                      ? "Pause background video"
                      : "Play background video"
                  }
                >
                  {videoPlaying ? (
                    <LuPause aria-hidden="true" />
                  ) : (
                    <LuPlay aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            <motion.span
              className={`vx-cursor ${cursorOn ? "show" : ""}`}
              style={{ x: ringX, y: ringY }}
              aria-hidden="true"
            />
          </section>
        </>
      )}

      {/* ================= AI TOOLS / FEATURES ================= */}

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
            variants={gridReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            {FEATURES.map((src, index) => (
              <motion.img
                key={src}
                src={src}
                alt={`${BRAND} feature ${index + 1}`}
                className="feature-image"
                loading="lazy"
                variants={featureCard}
                style={{ transformPerspective: 900 }}
                whileHover={{
                  y: -10,
                  scale: 1.04,
                  transition: { type: "spring", stiffness: 300, damping: 18 },
                }}
              />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================= ABOUT SECTION ================= */}

      <section id="about" className="about-us">
        <div className="container">
          {/* Intro */}

          <motion.div
            className="about-head"
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.3,
            }}
          >
            <motion.h2 variants={headingVariants}>About {BRAND}</motion.h2>

            <motion.p className="about-tagline" variants={textVariants}>
              To create impactful digital solutions that shape the future of
              technology.
            </motion.p>

            <motion.p variants={textVariants}>
              To make technology more accessible, efficient and valuable through
              continuous innovation.
            </motion.p>
          </motion.div>

          {/* About Images */}

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.2,
            }}
            className="about_section"
          >
            {ABOUT_IMAGES.map((item, index) => (
              <motion.div
                key={item}
                variants={cardVariants}
                whileHover={{
                  y: -12,
                  scale: 1.04,
                  transition: {
                    duration: 0.3,
                  },
                }}
                className="about_section-box"
              >
                <img
                  src={item}
                  alt={`About ${BRAND} ${index + 1}`}
                  className="about_section-img"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Purpose / Approach / Commitment */}

          <motion.div
            id="process"
            className="about-values"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.2,
            }}
          >
            {VALUES.map((item) => (
              <motion.article
                key={item.title}
                className="about-value"
                variants={valueVariants}
              >
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </motion.article>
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
          {/* Brand */}

          <motion.div variants={fadeUp}>
            <img
              src="/logo.png"
              alt={`${BRAND} logo`}
              className="footer-logo"
              loading="lazy"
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
                  whileHover={{
                    y: -4,
                    scale: 1.1,
                  }}
                  whileTap={{
                    scale: 0.95,
                  }}
                >
                  <Icon />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Footer Columns */}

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

        {/* Footer Highlight */}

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

        {/* Footer Bottom */}

        <div className="container footer-bottom">
          <p>
            © {new Date().getFullYear()} {BRAND}. All rights reserved.
          </p>

          <p>Built for your next career move ✦</p>
        </div>
      </footer>
    </MotionConfig>
  );
}
