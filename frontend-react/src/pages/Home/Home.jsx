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

const MotionLink = motion.create(Link);

const NAV = [
  ["Home", "#home"],
  ["Find jobs", "/jobs"],
  ["AI tools", "#aiTools"],
  ["How it works", "#howItWorks"],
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
      ["Terms and conditions", "/terms-and-conditions"],
    ],
  ],
];

// "How it works" steps, shown between AI tools and About like Ventrix Hire.
const STEPS = [
  ["Create your profile", "Sign up free and add your skills, experience and the job you want."],
  ["Get matched", "AI picks jobs that fit your skills, location and goals."],
  ["Practise with AI", "Polish your resume, write cover letters and rehearse interviews."],
  ["Apply and get hired", "Apply in one step and follow every application to an offer."],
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

const MOBILE_QUERY = "(max-width: 767px)";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);

    const handleChange = (event) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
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
    text: "VentrixCarros is a digital technology product under Ventrix Technologies, dedicated to exploring new possibilities through innovation, creativity and modern technology.",
  },
  {
    title: "Our Approach",
    text: "We focus on delivering smart, reliable and scalable digital solutions that simplify complex processes, enhance productivity and create meaningful digital experiences. Our approach combines technology and innovation to help businesses adapt to the evolving digital landscape.",
  },
  {
    title: "Our Commitment",
    text: "Driven by creativity and a passion for technology, VentrixCarros aims to transform ideas into practical digital solutions and build opportunities for a smarter, more connected future.",
  },
];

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

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
  });

  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const videoSrc = isMobile
    ? "/ventrix-job-video-mobile.mp4"
    : "/ventrix-job-video.mp4";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const skipLoader = () => {
    document.getElementById("loaderScreen")?.classList.add("hide");
    document.body.classList.remove("loading");
    setReady(true);
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 12);
  });

  useEffect(() => {
    const onReady = () => {
      setReady(true);
    };

    window.addEventListener("ventrix:home-ready", onReady);

    return () => {
      window.removeEventListener("ventrix:home-ready", onReady);
    };
  }, []);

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
        aria-label="Loading VentrixCarros"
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
              <img src="/logo.png" alt="VentrixCarros" />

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
                alt={`VentrixCarros feature ${index + 1}`}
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

      {/* ================= HOW IT WORKS ================= */}

      <section id="howItWorks" className="steps-section">
        <div className="container">
          <motion.div
            className="features-head"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <motion.h2 variants={headingVariants}>From sign up to hired</motion.h2>
            <motion.p variants={textVariants}>
              Four simple steps take you from a new profile to your next job offer.
            </motion.p>
          </motion.div>

          <motion.ol
            className="steps-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.35 }}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.18, delayChildren: 0.2 } } }}
          >
            <motion.span
              className="steps-line"
              aria-hidden="true"
              variants={{
                hidden: { scaleX: 0 },
                visible: { scaleX: 1, transition: { duration: 1.1, ease: EASE } },
              }}
            />
            {STEPS.map(([title, text], index) => (
              <motion.li
                key={title}
                className="step-item"
                variants={{
                  hidden: { opacity: 0, y: 40 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                }}
              >
                <motion.span
                  className="step-number"
                  variants={{
                    hidden: { scale: 0.4 },
                    visible: { scale: 1, transition: { type: "spring", stiffness: 260, damping: 16 } },
                  }}
                >
                  {index + 1}
                </motion.span>
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.li>
            ))}
          </motion.ol>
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
            <motion.h2 variants={headingVariants}>
              About VentrixCarros
            </motion.h2>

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
                  alt={`About VentrixCarros ${index + 1}`}
                  className="about_section-img"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Purpose / Approach / Commitment */}

          <motion.div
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

      {/* ================= FINAL CALL TO ACTION ================= */}

      <section className="final-cta">
        <motion.div
          className="container final-cta-inner"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.14 } } }}
        >
          <motion.h2 variants={headingVariants}>Start your career move today</motion.h2>
          <motion.p variants={textVariants}>
            Create your free profile, get matched with the right jobs and prepare with AI, all in one place.
          </motion.p>
          <motion.div
            variants={{
              hidden: { opacity: 0, scale: 0.85 },
              visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 220, damping: 18 } },
            }}
          >
            <button type="button" className="final-cta-button" onClick={() => navigate("/signup")}>
              Create free profile
            </button>
          </motion.div>
        </motion.div>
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
              alt="VentrixCarros logo"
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
            © {new Date().getFullYear()} VentrixCarros. All rights reserved.
          </p>

          <p>Built for your next career move ✦</p>
        </div>
      </footer>
    </MotionConfig>
  );
}
