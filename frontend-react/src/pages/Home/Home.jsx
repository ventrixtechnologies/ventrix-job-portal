import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { FaLinkedinIn, FaInstagram, FaFacebookF } from "react-icons/fa";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Bot,
  ClipboardCheck,
  Send,
  UserRound,
  Sparkles,
  Search,
  ChevronRight,
  Play,
  X,
} from "lucide-react";

import { usePage } from "../../hooks/usePage.js";
import { hasActiveSession, dashboardPath } from "../../auth.js";
import css from "./Home.css?inline";
import setupPage from "./Home.page.js";

const MotionLink = motion.create(Link);
const NAV = [
  ["Home", "#home"],
  ["Features", "#Features"],
  // ["About", "#about"],
];

// Photos for the feature cards on phones (the text is real text, from TOOLS).
const FEATURE_PHOTOS = [
  "/feature-1.jpg",
  "/feature-2.jpg",
  "/feature-3.jpg",
  "/feature-4.jpg",
  "/feature-5.jpg",
];

//const ABOUT_IMAGES = ["/a1.jpeg", "/a2.jpeg", "/a3.jpeg", "/a4.jpeg"];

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
  [
    "Create your profile",
    "Sign up free and add your skills, experience and the job you want.",
  ],
  ["Get matched", "AI picks jobs that fit your skills, location and goals."],
  [
    "Practise with AI",
    "Polish your resume, write cover letters and rehearse interviews.",
  ],
  [
    "Apply and get hired",
    "Apply in one step and follow every application to an offer.",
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

/* ================= HERO DATA ================= */

const ROBOT_VIDEO =
  "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/hero_robo_video.mp4";

// Add your demo file or URL here (for example "/demo.mp4").
// While it is empty, the modal shows a "coming soon" panel.
const DEMO_VIDEO = "";

const TASKS = [
  {
    id: "tracking",
    icon: ClipboardCheck,
    title: "Track Your Application Status",
    subtitle: "stay updated on progress",
    float: { x: [0, 2, 0], y: [0, -8, 0] },
    duration: 5,
    rotate: 1,
    delay: 0.6,
  },
  {
    id: "applications",
    icon: Send,
    title: "Easy Job Applications",
    subtitle: "apply with just one click",
    float: { x: [0, -2, 0], y: [0, -8, 0] },
    duration: 5.5,
    rotate: -1,
    delay: 0.8,
  },
  {
    id: "profile",
    icon: UserRound,
    title: "Build Your Professional Profile",
    subtitle: "showcase your skills",
    float: { x: [0, -1, 0], y: [0, -10, 0] },
    duration: 4.8,
    rotate: 1.5,
    delay: 1,
  },
  {
    id: "matching",
    icon: Sparkles,
    title: "AI-Powered Job Matching",
    subtitle: "find jobs that fit you",
    float: { x: [0, 2, 0], y: [0, -8, 0] },
    duration: 5.2,
    rotate: 1,
    delay: 1.2,
  },
  {
    id: "discover",
    icon: Search,
    title: "Discover Job Opportunities",
    subtitle: "explore your next career",
    float: { x: [0, -2, 0], y: [0, -10, 0] },
    duration: 5.6,
    rotate: -1.5,
    delay: 1.4,
  },
];

const HERO_EASE = [0.16, 1, 0.3, 1];

const heroEnter = (delay = 0) => ({
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay, ease: HERO_EASE },
  },
});

/* ================= HERO COMPONENTS ================= */
function TaskCard({ task, ready, reduceMotion }) {
  const { id, icon: Icon, title, subtitle } = task;

  return (
    <motion.div
      className={`task-slot task-slot--${id}`}
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={ready ? { opacity: 1, scale: 1, y: 0 } : undefined}
      transition={{
        type: "spring",
        damping: 20,
        stiffness: 100,
        delay: reduceMotion ? 0 : task.delay,
      }}
    >
      {/* floating loop and hover live on separate layers so they don't clash */}
      <motion.div
        animate={reduceMotion ? { x: 0, y: 0 } : task.float}
        transition={{
          duration: task.duration,
          repeat: reduceMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
      >
        <motion.div
          className="task-card"
          whileHover={{ scale: 1.05, rotate: task.rotate }}
        >
          <span className="task-icon" aria-hidden="true">
            <Icon size={16} strokeWidth={2.2} />
          </span>
          <span className="task-text">
            <strong>{title}</strong>
            <small>{subtitle}</small>
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Orbits() {
  return (
    <svg className="hero-orbits" viewBox="0 0 640 640" aria-hidden="true">
      <circle cx="320" cy="320" r="190" />
      <circle cx="320" cy="320" r="248" className="dashed" />
      <circle cx="320" cy="320" r="304" />
      <path className="dashed" d="M24 402C150 250 420 170 616 232" />
      <path className="dashed" d="M70 150C230 300 420 470 590 468" />
    </svg>
  );
}

function RobotVisual({ ready, reduceMotion }) {
  const [failed, setFailed] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reduceMotion) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [reduceMotion]);

  return (
    <motion.div
      className="hero-visual"
      variants={heroEnter(0.15)}
      initial="hidden"
      animate={ready ? "visible" : "hidden"}
    >
      <div className="robot-stage">
        <div className="robot-aura" aria-hidden="true" />
        <Orbits />

        {failed ? (
          <div
            className="robot-fallback"
            role="img"
            aria-label="Assist robot companion"
          >
            <Bot size={140} strokeWidth={1.2} />
          </div>
        ) : (
          <video
            ref={videoRef}
            className="robot-video"
            src={ROBOT_VIDEO}
            autoPlay={!reduceMotion}
            loop
            muted
            playsInline
            controls={false}
            disablePictureInPicture
            preload="auto"
            aria-label="Animated Assist robot companion"
            onError={() => setFailed(true)}
          />
        )}

        {TASKS.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            ready={ready}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </motion.div>
  );
}

function DemoModal({ onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("button")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;

      // keep keyboard focus inside the dialog
      const items = dialogRef.current.querySelectorAll("button, video");
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <motion.div
      className="demo-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        className="demo-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-title"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.25, ease: HERO_EASE }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="demo-head">
          <h2 id="demo-title">Assist. demo</h2>
          <button type="button" onClick={onClose} aria-label="Close demo">
            <X size={20} />
          </button>
        </div>

        {DEMO_VIDEO ? (
          <video
            className="demo-screen"
            src={DEMO_VIDEO}
            controls
            autoPlay
            playsInline
          />
        ) : (
          <div className="demo-screen demo-empty">
            <Play size={36} />
            <strong>Demo video coming soon</strong>
            <p>
              The walkthrough will show how to ask questions, automate tasks and
              stay productive with Assist.
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ================= NEW YEAR 2027 THEME ================= */

// The theme hides itself from 1 February 2027.
const SHOW_NEW_YEAR = new Date() < new Date(2027, 1, 1);

const CONFETTI_COLORS = [
  "#f5b301",
  "#0084ff",
  "#ec4899",
  "#10b981",
  "#8b5cf6",
  "#f97316",
];

// Confetti falls once after the page loads, then removes itself.
function Confetti() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDone(true), 9000);
    return () => clearTimeout(timer);
  }, []);

  if (done) return null;

  return (
    <div className="ny-confetti" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animationDelay: `${(i % 12) * 0.25}s`,
            animationDuration: `${3.5 + (i % 5) * 0.5}s`,
          }}
        />
      ))}
    </div>
  );
}

function Fireworks() {
  return (
    <div className="ny-fireworks" aria-hidden="true">
      {[1, 2, 3].map((burst) => (
        <span key={burst} className={`ny-burst ny-burst--${burst}`}>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ "--angle": `${i * 30}deg` }} />
          ))}
        </span>
      ))}
    </div>
  );
}

function NewYearBadge() {
  return (
    <p className="ny-badge">
      <span aria-hidden="true">🎉</span>
      <span className="ny-badge-text">Happy New Year 2027</span>
      <span aria-hidden="true">✨</span>
    </p>
  );
}

function Hero({ ready, onStart }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  // stable reference so the modal's effect runs only once per opening
  const [closeDemo] = useState(() => () => setDemoOpen(false));

  return (
    <section id="home" className="hero-new">
      <div className="hero-glow hero-glow--sky" aria-hidden="true" />
      <div className="hero-glow hero-glow--electric" aria-hidden="true" />
      {SHOW_NEW_YEAR && <Fireworks />}

      <div className="hero-inner">
        <motion.div
          className="hero-copy"
          variants={heroEnter()}
          initial="hidden"
          animate={ready ? "visible" : "hidden"}
        >
          {SHOW_NEW_YEAR && <NewYearBadge />}

          <h1>
            Your All in One
            <br />
            Assist.
          </h1>

          <p className="hero-lead">
            Ask questions, get answers, automate tasks, and boost your
            productivity with the power of AI.
          </p>

          <div className="hero-buttons">
            <motion.button
              type="button"
              className="cta-primary"
              onClick={onStart}
              initial="rest"
              animate="rest"
              whileHover="hover"
              whileTap={{ scale: 0.98 }}
              variants={{ rest: { scale: 1 }, hover: { scale: 1.02 } }}
            >
              Create Free Profile
              <motion.span
                aria-hidden="true"
                variants={{ rest: { x: 0 }, hover: { x: 3 } }}
              >
                <ChevronRight size={18} strokeWidth={3} />
              </motion.span>
            </motion.button>

            <motion.button
              type="button"
              className="cta-secondary"
              onClick={() => setDemoOpen(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span aria-hidden="true">
                <Play size={14} fill="currentColor" />
              </span>
              Watch Demo
            </motion.button>
          </div>
        </motion.div>

        <RobotVisual ready={ready} reduceMotion={reduceMotion} />
      </div>

      <AnimatePresence>
        {demoOpen && <DemoModal onClose={closeDemo} />}
      </AnimatePresence>
    </section>
  );
}

/* ================= AI TOOLS (tablet and desktop) ================= */

// Text taken from the five feature graphics (j1 to j5).
const TOOLS = [
  {
    id: "tracking",
    icon: ClipboardCheck,
    title: "Track Your Application Status",
    headline: "Stay Updated at Every Step",
    text: "Keep track of your job applications and stay informed about their progress. Manage your career journey with better visibility and stay prepared for the next opportunity.",
  },
  {
    id: "applications",
    icon: Send,
    title: "Easy Job Applications",
    headline: "Apply for Jobs with Confidence",
    text: "Explore suitable vacancies and submit applications through a convenient digital experience. Keep your job search organized and take the next step towards your career goals.",
  },
  {
    id: "profile",
    icon: UserRound,
    title: "Build Your Professional Profile",
    headline: "Showcase Your Skills. Stand Out.",
    text: "Create a professional profile that highlights your education, experience, skills and achievements. Present your strengths and make it easier for recruiters to discover your talent.",
  },
  {
    id: "matching",
    icon: Sparkles,
    title: "AI-Powered Job Matching",
    headline: "Smarter Job Matching with AI",
    text: "Let intelligent technology help connect your skills and qualifications with relevant job opportunities. Discover career possibilities that align with your professional profile.",
  },
  {
    id: "discover",
    icon: Search,
    title: "Discover Job Opportunities",
    headline: "Find Opportunities That Match Your Ambition",
    text: "Explore a wide range of job opportunities across industries. Discover positions that match your interests, qualifications and career goals. Your next professional journey starts with the right opportunity.",
  },
];

// Works out the connector paths from where the icons are actually rendered.
function measureConnections(grid) {
  const cards = [...grid.querySelectorAll(".fx-card")];
  if (window.innerWidth < 1024 || cards.length !== TOOLS.length) return null;

  // Positions use offsetLeft/Top plus the icon's place inside its card,
  // so the hover lift and reveal animation do not bend the lines.
  const points = cards.map((card) => {
    const cardRect = card.getBoundingClientRect();
    const iconRect = card.querySelector(".fx-icon").getBoundingClientRect();
    return {
      x: card.offsetLeft + iconRect.left - cardRect.left + iconRect.width / 2,
      y: card.offsetTop + iconRect.top - cardRect.top + iconRect.height / 2,
      left: card.offsetLeft,
      right: card.offsetLeft + card.offsetWidth,
      top: card.offsetTop,
      bottom: card.offsetTop + card.offsetHeight,
    };
  });

  const [a, b, c, d, e] = points;
  const width = grid.clientWidth;
  const midY = (Math.max(a.bottom, b.bottom, c.bottom) + d.top) / 2;
  const bend = 40;

  return {
    rows: [`M -32 ${a.y} H ${c.right}`, `M ${d.left} ${d.y} H ${width + 32}`],
    curve: [
      `M ${c.right} ${c.y}`,
      `C ${c.right + bend} ${c.y}, ${c.right + bend} ${midY}, ${c.right - bend} ${midY}`,
      `L ${d.left + bend} ${midY}`,
      `C ${d.left - bend * 1.5} ${midY}, ${d.left - bend * 1.5} ${d.y}, ${d.left} ${d.y}`,
    ].join(" "),
    nodes: [
      { x: (a.right + b.left) / 2, y: a.y },
      { x: (b.right + c.left) / 2, y: a.y, ring: true },
      { x: width / 2, y: midY },
      { x: (d.right + e.left) / 2, y: d.y, ring: true },
      { x: (e.right + width) / 2, y: d.y },
    ],
  };
}

function AiTools() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const [lines, setLines] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    let frame = 0;

    const redraw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setLines(measureConnections(grid)));
    };

    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(grid);
    grid.querySelectorAll(".fx-card").forEach((card) => {
      resizeObserver.observe(card);
    });
    window.addEventListener("resize", redraw);
    window.addEventListener("load", redraw);
    // the page stylesheet and web font can arrive after the first paint
    document.fonts?.ready.then(redraw);
    redraw();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", redraw);
      window.removeEventListener("load", redraw);
    };
  }, []);

  return (
    <section
      id="Features"
      ref={sectionRef}
      className={`fx ${visible ? "is-visible" : ""}`}
    >
      <div className="fx-decor" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span key={n} className={`fx-shape fx-shape--${n}`} />
        ))}
      </div>

      <div className="fx-wrap">
        <header className="fx-head">
          <p className="fx-eyebrow">Our Features</p>
          <h3>Everything you need to get hired</h3>
          <p className="fx-sub">
            Build stronger applications, identify your gaps, and practice for
            the moments that matter with AI-powered career tools.
          </p>
        </header>

        <div className="fx-grid" ref={gridRef}>
          {lines && (
            <svg className="fx-lines" aria-hidden="true">
              {lines.rows.map((d, index) => (
                <path key={index} className="fx-line" d={d} pathLength="1" />
              ))}
              <path className="fx-curve" d={lines.curve} />
              {lines.nodes.map(({ x, y, ring }, index) => (
                <g key={index} className="fx-node">
                  <circle cx={x} cy={y} r="4" />
                  {ring && <circle className="fx-ring" cx={x} cy={y} r="8" />}
                </g>
              ))}
            </svg>
          )}

          {TOOLS.map(({ id, icon: Icon, title, headline, text }, index) => (
            <article
              key={title}
              className={`fx-card fx-card--${id}`}
              style={{ "--delay": `${index * 0.1}s` }}
            >
              <span className="fx-icon" aria-hidden="true">
                <Icon size={28} strokeWidth={2} />
              </span>
              <div>
                <h3>{title}</h3>
                <p className="fx-headline">{headline}</p>
                <p className="fx-text">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= FOOTER (tablet and desktop) ================= */

// Connect your email service here. It should resolve to true only once the
// address has really been saved.
async function subscribeToNewsletter() {
  return false;
}

// Same icon-and-text cards as the hero, floating over three turning rings.
function OrbitGraphic() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="ft-orbits">
      {[1, 2, 3].map((ring) => (
        <span
          key={ring}
          className={`ft-orbit ft-orbit--${ring}`}
          aria-hidden="true"
        />
      ))}
      <span className="ft-center" aria-hidden="true">
        <Layers size={24} />
      </span>
      {TASKS.map((task) => (
        <TaskCard key={task.id} task={task} ready reduceMotion={reduceMotion} />
      ))}
    </div>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    try {
      const saved = await subscribeToNewsletter(value);
      setEmail("");
      setStatus({
        type: "success",
        text: saved
          ? "Thanks, you're subscribed."
          : "Thanks! Our newsletter isn't open yet, so your email wasn't saved.",
      });
    } catch {
      setStatus({ type: "error", text: "Something went wrong. Try again." });
    }
  };

  return (
    <form className="ft-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="ft-email" className="ft-hidden">
        Email address
      </label>
      <div className="ft-field">
        <span aria-hidden="true">@</span>
        <input
          id="ft-email"
          type="email"
          required
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          aria-invalid={status.type === "error"}
          aria-describedby="ft-status"
          onChange={(event) => {
            setEmail(event.target.value);
            setStatus({ type: "", text: "" });
          }}
        />
        <button type="submit" aria-label="Subscribe">
          <ArrowRight size={18} />
        </button>
      </div>
      <p
        id="ft-status"
        className={`ft-status ft-status--${status.type}`}
        role="status"
      >
        {status.text}
      </p>
    </form>
  );
}

function SiteFooter() {
  const footerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );

    footerRef.current
      .querySelectorAll(".fade-up")
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const delay = (seconds) => ({ transitionDelay: `${seconds}s` });

  return (
    <footer className="ft" ref={footerRef}>
      <div className="ft-wrap">
        <div className="ft-cta fade-up" style={delay(0.1)}>
          <div className="ft-cta-glow" aria-hidden="true" />

          <div className="ft-cta-copy">
            <p className="ft-overline">LET'S BUILD SOMETHING GREAT</p>
            <h2>Your next career move starts here.</h2>
            <p className="ft-lead">
              Bring your <strong>profile, job search and applications</strong>{" "}
              together with VentrixCarros, and take the next step{" "}
              <strong>with confidence</strong>.
            </p>
            <Link to="/signup" className="ft-button">
              Get Started
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <OrbitGraphic />
        </div>

        <div className="ft-grid">
          <div className="ft-brand fade-up" style={delay(0.15)}>
            <Link to="/" className="ft-logo">
              <img src="/logo.png" alt="VentrixCarros home" loading="lazy" />
            </Link>
            <p>
              Helping job seekers discover opportunities, prepare with
              confidence, and build better careers.
            </p>
          </div>

          {COLUMNS.map(([heading, links], index) => (
            <nav
              key={heading}
              className="ft-column fade-up"
              style={delay(0.2 + index * 0.05)}
              aria-label={heading}
            >
              <h3>{heading}</h3>
              {links.map(([label, href]) => (
                <Link key={href} to={href}>
                  {label}
                </Link>
              ))}
            </nav>
          ))}

          <div className="ft-news fade-up" style={delay(0.4)}>
            <h3>Stay in the Loop</h3>
            <p>
              Get the latest updates, insights, and product news delivered
              straight to your inbox.
            </p>
            <Newsletter />
          </div>
        </div>

        <div className="ft-bottom fade-up" style={delay(0.2)}>
          <p>
            © {new Date().getFullYear()} VentrixCarros · All rights reserved ·
            Made for your next career move
          </p>
          <div className="ft-social">
            <span>Built with care</span>
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  // Show "Go to dashboard" instead of "Log in" for someone who is still logged in.
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
    setLoggedIn(hasActiveSession());
  }, []);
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

      {SHOW_NEW_YEAR && ready && <Confetti />}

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

            {loggedIn ? (
              <MotionLink
                to={dashboardPath()}
                className="btn btn-primary"
                onClick={closeMenu}
                {...press}
              >
                Go to dashboard
                {!isMobile && <ArrowRight size={16} aria-hidden="true" />}
              </MotionLink>
            ) : (
              <>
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
                  {!isMobile && <ArrowRight size={16} aria-hidden="true" />}
                </MotionLink>
              </>
            )}
          </nav>
        </div>
      </motion.header>

      {/* ================= HERO ================= */}

      {SHOW_NEW_YEAR && isMobile && (
        <div className="ny-banner">
          <Fireworks />
          <NewYearBadge />
        </div>
      )}

      {/* phones keep the original hero; tablet and desktop get the new one */}
      {isMobile ? (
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
            <source src="/ventrix-job-video-mobile.mp4" type="video/mp4" />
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
      ) : (
        <Hero ready={ready} onStart={() => navigate("/signup")} />
      )}

      {/* ================= AI TOOLS / FEATURES ================= */}

      {/* phones keep the image cards; tablet and desktop get the new design */}
      {isMobile ? (
        <section id="aiTools" className="features">
          <div className="container">
            <motion.div className="features-head" variants={fadeUp} {...inView}>
              <h2>Everything you need to get hired</h2>

              <p>
                Build stronger applications, identify your gaps, and practice
                for the moments that matter with AI-powered career tools.
              </p>
            </motion.div>

            <motion.div
              className="feature-grid"
              variants={gridReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
            >
              {TOOLS.map(({ id, icon: Icon, title, headline, text }, index) => (
                <motion.article
                  key={id}
                  className="feature-card"
                  variants={featureCard}
                  style={{ transformPerspective: 900 }}
                >
                  <img
                    src={FEATURE_PHOTOS[index]}
                    alt=""
                    className="feature-photo"
                    loading="lazy"
                    width="896"
                    height="560"
                  />
                  <div className="feature-body">
                    <p className="feature-title">
                      <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
                      {title}
                    </p>
                    <h3>{headline}</h3>
                    <p className="feature-text">{text}</p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>
      ) : (
        <AiTools />
      )}

      {/* ================= ABOUT SECTION ================= */}

      {/* <section id="about" className="about-us">
        <div className="container">
       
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
      </section> */}

      {/* ================= FOOTER ================= */}

      {/* phones keep the original footer; tablet and desktop get the new one */}
      {isMobile ? (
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
      ) : (
        <SiteFooter />
      )}
    </MotionConfig>
  );
}
