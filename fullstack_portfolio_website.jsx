import React, { useEffect, useMemo, useRef, useState } from "react";

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createTiltStyle(event, element, intensity = 16, translate = 10, perspective = 1400, scale = 1.04) {
  const rect = element.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const rotateY = clamp(((x - centerX) / centerX) * intensity, -intensity, intensity);
  const rotateX = clamp(-((y - centerY) / centerY) * intensity, -intensity, intensity);
  const moveX = clamp(((x - centerX) / centerX) * translate, -translate, translate);
  const moveY = clamp(((y - centerY) / centerY) * translate, -translate, translate);

  return {
    x,
    y,
    transform: `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateX(${moveX}px) translateY(${moveY}px) scale(${scale})`,
  };
}

const TEST_CASES = [
  clamp(20, -10, 10) === 10,
  clamp(-20, -10, 10) === -10,
  clamp(5, -10, 10) === 5,
];

function CustomCursor({ mousePosition }) {
  return (
    <>
      <div
        className="pointer-events-none fixed z-[80] hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-white/10 backdrop-blur md:block"
        style={{ left: mousePosition.x, top: mousePosition.y }}
      />
      <div
        className="pointer-events-none fixed z-[79] hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 md:block"
        style={{ left: mousePosition.x, top: mousePosition.y }}
      />
    </>
  );
}

function MagneticCard({ children, className = "", intensity = 16, glow = true }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});
  const [glowStyle, setGlowStyle] = useState({ opacity: 0 });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const tilt = createTiltStyle(e, el, intensity, 12, 1600, 1.025);

    setStyle({ transform: tilt.transform });
    setGlowStyle({
      opacity: 1,
      background: `radial-gradient(circle at ${tilt.x}px ${tilt.y}px, rgba(255,255,255,0.18), rgba(255,255,255,0.07) 18%, transparent 48%)`,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(1600px) rotateX(0deg) rotateY(0deg) translateX(0px) translateY(0px) scale(1)",
    });
    setGlowStyle({ opacity: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`magnetic-card group relative transition-transform duration-200 will-change-transform ${className}`}
      style={style}
    >
      {glow ? (
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          style={glowStyle}
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function MagneticChip({ item }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({ background: "rgba(255,255,255,0.05)" });
  const [isHovered, setIsHovered] = useState(false);
  const [imgSrc, setImgSrc] = useState(item.icon);

  useEffect(() => {
    setImgSrc(item.icon);
  }, [item.icon]);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const tilt = createTiltStyle(e, el, 18, 8, 1200, 1.08);

    setStyle({
      transform: tilt.transform,
      background: `radial-gradient(circle at ${tilt.x}px ${tilt.y}px, rgba(255,255,255,0.24), rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.05) 70%)`,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(1200px) rotateX(0deg) rotateY(0deg) translateX(0px) translateY(0px) scale(1)",
      background: "rgba(255,255,255,0.05)",
    });
    setIsHovered(false);
  };

  return (
    <div className="group relative">
      <span
        ref={ref}
        onMouseMove={handleMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleLeave}
        className="chip inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 p-3 backdrop-blur transition-all duration-200"
        style={style}
      >
        <img
          src={imgSrc}
          alt={item.name}
          onError={() => setImgSrc(item.fallbackIcon || "https://cdn.simpleicons.org/code/ffffff")}
          className={`h-9 w-9 object-contain drop-shadow-[0_6px_18px_rgba(255,255,255,0.12)] transition-transform duration-500 ease-out ${
            isHovered ? item.animation : "rotate-0 scale-100"
          }`}
        />
      </span>

      <div className="pointer-events-none absolute -bottom-11 left-1/2 z-20 hidden -translate-x-1/2 rounded-xl border border-white/10 bg-black/80 px-3 py-1.5 text-xs text-white/80 backdrop-blur group-hover:block">
        {item.name}
      </div>
    </div>
  );
}

function FloatingParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${4 + i * 4}%`,
        top: `${6 + (i % 7) * 12}%`,
        delay: `${(i % 7) * 0.55}s`,
        duration: `${5 + (i % 6)}s`,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="absolute h-1.5 w-1.5 rounded-full bg-white/20 particle-float"
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}
    </div>
  );
}

function SectionHeading({ overline, title, desc }) {
  return (
    <div className="mb-14 max-w-3xl">
      <p className="text-sm uppercase tracking-[0.28em] text-white/45">{overline}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
      <p className="mt-5 text-lg leading-8 text-white/62">{desc}</p>
    </div>
  );
}

function SocialIconButton({
  href,
  icon,
  alt,
  ringClass = "",
  iconClass = "",
  glowFrom = "rgba(255,255,255,0.22)",
  glowTo = "rgba(255,255,255,0.05)",
}) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});
  const [glowStyle, setGlowStyle] = useState({ opacity: 0 });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const tilt = createTiltStyle(e, el, 22, 10, 1400, 1.08);

    setStyle({ transform: tilt.transform });
    setGlowStyle({
      opacity: 1,
      background: `radial-gradient(circle at ${tilt.x}px ${tilt.y}px, ${glowFrom}, ${glowTo} 42%, transparent 72%)`,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(1400px) rotateX(0deg) rotateY(0deg) translateX(0px) translateY(0px) scale(1)",
    });
    setGlowStyle({ opacity: 0 });
  };

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-label={alt}
      className={`social-button group relative flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300 hover:border-white/20 ${ringClass}`}
      style={style}
    >
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200" style={glowStyle} />
      <div className="social-shine pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <img src={icon} alt={alt} className={`relative z-10 h-6 w-6 transition-transform duration-500 ease-out ${iconClass}`} />
    </a>
  );
}

export default function FullStackPortfolio() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const skills = {
    Frontend: [
      { name: "HTML5", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg", fallbackIcon: "https://cdn.simpleicons.org/html5/E34F26", animation: "rotate-[360deg] scale-110" },
      { name: "CSS3", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg", fallbackIcon: "https://cdn.simpleicons.org/css3/1572B6", animation: "-rotate-[360deg] scale-110" },
      { name: "JavaScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg", fallbackIcon: "https://cdn.simpleicons.org/javascript/F7DF1E", animation: "rotate-[18deg] scale-125" },
      { name: "TypeScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg", fallbackIcon: "https://cdn.simpleicons.org/typescript/3178C6", animation: "-rotate-[18deg] scale-125" },
      { name: "React", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg", fallbackIcon: "https://cdn.simpleicons.org/react/61DAFB", animation: "rotate-[360deg] scale-110" },
      { name: "Next.js", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg", fallbackIcon: "https://cdn.simpleicons.org/nextdotjs/ffffff", animation: "rotate-[12deg] scale-125" },
      { name: "Tailwind CSS", icon: "https://www.vectorlogo.zone/logos/tailwindcss/tailwindcss-icon.svg", fallbackIcon: "https://cdn.simpleicons.org/tailwindcss/06B6D4", animation: "-rotate-[12deg] scale-125" },
      { name: "Framer Motion", icon: "https://cdn.simpleicons.org/framer/ffffff", fallbackIcon: "https://cdn.simpleicons.org/framer/ffffff", animation: "rotate-[360deg] scale-110" },
    ],
    Backend: [
      { name: "Node.js", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg", fallbackIcon: "https://cdn.simpleicons.org/nodedotjs/5FA04E", animation: "rotate-[10deg] scale-125" },
      { name: "Express.js", icon: "https://cdn.simpleicons.org/express/ffffff", fallbackIcon: "https://cdn.simpleicons.org/express/ffffff", animation: "-rotate-[10deg] scale-125" },
      { name: "REST API", icon: "https://cdn.simpleicons.org/postman/FF6C37", fallbackIcon: "https://cdn.simpleicons.org/postman/FF6C37", animation: "rotate-[360deg] scale-110" },
      { name: "Authentication", icon: "https://cdn.simpleicons.org/auth0/EB5424", fallbackIcon: "https://cdn.simpleicons.org/auth0/EB5424", animation: "-rotate-[360deg] scale-110" },
      { name: "Socket.io", icon: "https://cdn.simpleicons.org/socketdotio/ffffff", fallbackIcon: "https://cdn.simpleicons.org/socketdotio/ffffff", animation: "rotate-[16deg] scale-125" },
      { name: "JWT", icon: "https://cdn.simpleicons.org/jsonwebtokens/ffffff", fallbackIcon: "https://cdn.simpleicons.org/jsonwebtokens/ffffff", animation: "-rotate-[16deg] scale-125" },
      { name: "Server Logic", icon: "https://cdn.simpleicons.org/serverless/FD5750", fallbackIcon: "https://cdn.simpleicons.org/serverless/FD5750", animation: "rotate-[360deg] scale-110" },
    ],
    Database: [
      { name: "MongoDB", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg", fallbackIcon: "https://cdn.simpleicons.org/mongodb/47A248", animation: "rotate-[14deg] scale-125" },
      { name: "MySQL", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg", fallbackIcon: "https://cdn.simpleicons.org/mysql/4479A1", animation: "-rotate-[14deg] scale-125" },
      { name: "PostgreSQL", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg", fallbackIcon: "https://cdn.simpleicons.org/postgresql/4169E1", animation: "rotate-[360deg] scale-110" },
      { name: "Firebase", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg", fallbackIcon: "https://cdn.simpleicons.org/firebase/DD2C00", animation: "-rotate-[360deg] scale-110" },
      { name: "Supabase", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg", fallbackIcon: "https://cdn.simpleicons.org/supabase/3ECF8E", animation: "rotate-[18deg] scale-125" },
      { name: "Prisma", icon: "https://cdn.simpleicons.org/prisma/ffffff", fallbackIcon: "https://cdn.simpleicons.org/prisma/ffffff", animation: "-rotate-[18deg] scale-125" },
    ],
    Design: [
      { name: "Figma", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg", fallbackIcon: "https://cdn.simpleicons.org/figma/F24E1E", animation: "rotate-[360deg] scale-110" },
      { name: "UI/UX Thinking", icon: "https://cdn.simpleicons.org/dribbble/EA4C89", fallbackIcon: "https://cdn.simpleicons.org/dribbble/EA4C89", animation: "-rotate-[12deg] scale-125" },
      { name: "Responsive Design", icon: "https://cdn.simpleicons.org/googlechrome/4285F4", fallbackIcon: "https://cdn.simpleicons.org/googlechrome/4285F4", animation: "rotate-[12deg] scale-125" },
      { name: "Wireframing", icon: "https://cdn.simpleicons.org/canva/00C4CC", fallbackIcon: "https://cdn.simpleicons.org/canva/00C4CC", animation: "-rotate-[360deg] scale-110" },
      { name: "Motion Concepts", icon: "https://cdn.simpleicons.org/adobeaftereffects/9999FF", fallbackIcon: "https://cdn.simpleicons.org/adobeaftereffects/9999FF", animation: "rotate-[18deg] scale-125" },
      { name: "Brand Presence", icon: "https://cdn.simpleicons.org/behance/1769FF", fallbackIcon: "https://cdn.simpleicons.org/behance/1769FF", animation: "-rotate-[18deg] scale-125" },
    ],
  };

  const projects = [
    {
      title: "Luxury Business Presence",
      desc: "A refined digital presence with elegant motion, powerful layout balance, and premium storytelling for brands that want authority.",
      tag: "Premium UI",
      stack: ["Next.js", "Tailwind", "Motion"],
    },
    {
      title: "Modern Commerce System",
      desc: "A full stack shopping experience with responsive storefront, backend flow, intuitive product browsing, and polished interaction details.",
      tag: "Full Stack",
      stack: ["React", "Node.js", "MongoDB"],
    },
    {
      title: "Interactive Admin Dashboard",
      desc: "Data-first design with clean hierarchy, smooth micro-interactions, and a strong focus on usability, speed, and visual clarity.",
      tag: "Dashboard",
      stack: ["TypeScript", "Charts", "API"],
    },
  ];

  const stats = [
    { value: "10+", label: "Core Technologies" },
    { value: "3D", label: "Interactive Motion" },
    { value: "100%", label: "Responsive Layout" },
    { value: "Clean", label: "Visual Identity" },
  ];

  const filters = ["All", "Premium UI", "Full Stack", "Dashboard"];
  const filteredProjects = activeFilter === "All" ? projects : projects.filter((project) => project.tag === activeFilter);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-neutral-950 text-white selection:bg-white selection:text-black">
      <style>{`
        html {
          scroll-behavior: smooth;
          cursor: none;
        }

        body {
          cursor: none;
        }

        .grid-bg {
          background-image:
            linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
          background-size: 34px 34px;
        }

        .noise-overlay {
          background-image: radial-gradient(rgba(255,255,255,0.045) 0.7px, transparent 0.7px);
          background-size: 12px 12px;
          opacity: 0.18;
          mix-blend-mode: soft-light;
        }

        .glow-orb {
          filter: blur(90px);
          opacity: 0.22;
        }

        .mouse-light {
          position: fixed;
          width: 460px;
          height: 460px;
          border-radius: 999px;
          pointer-events: none;
          background: radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.08) 22%, rgba(255,255,255,0.03) 46%, transparent 74%);
          filter: blur(26px);
          transform: translate(-50%, -50%);
          z-index: 0;
          transition: left 0.06s linear, top 0.06s linear;
        }

        .magnetic-card {
          transform-style: preserve-3d;
          transition: transform 0.18s ease, border-color 0.35s ease, background 0.35s ease, box-shadow 0.35s ease;
        }

        .magnetic-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1px;
          background: linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04), transparent 70%);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0.45;
          pointer-events: none;
        }

        .magnetic-card:hover {
          border-color: rgba(255,255,255,0.24);
          box-shadow: 0 22px 60px rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.06);
        }

        .chip {
          background: rgba(255,255,255,0.05);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
        }

        .project-card:hover {
          border-color: rgba(255,255,255,0.24);
          box-shadow: 0 20px 54px rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.05);
        }

        .hero-shine {
          background: linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(185,185,185,1) 24%, rgba(255,255,255,1) 50%, rgba(118,118,118,1) 72%, rgba(255,255,255,1) 100%);
          background-size: 220% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 7s linear infinite;
        }

        .subtle-line {
          position: relative;
          overflow: hidden;
        }

        .subtle-line::after {
          content: "";
          position: absolute;
          inset: auto -10% 0 -10%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
        }

        .hero-panel {
          background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03));
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 90px rgba(0,0,0,0.45);
        }

        .glass-card {
          background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02));
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
        }

        .button-glow:hover {
          box-shadow: 0 14px 40px rgba(255,255,255,0.12);
        }

        .particle-float {
          animation-name: particleFloat;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }

        .floaty {
          animation: floaty 6s ease-in-out infinite;
        }

        .slow-spin {
          animation: slowSpin 18s linear infinite;
        }

        .orbit {
          animation: orbit 12s linear infinite;
          transform-origin: center;
        }

        .marquee {
          animation: marquee 18s linear infinite;
        }

        .social-button {
          transform-style: preserve-3d;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 12px 30px rgba(0,0,0,0.28);
        }

        .social-button:hover {
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 42px rgba(255,255,255,0.08);
        }

        .social-shine {
          background: linear-gradient(135deg, transparent 10%, rgba(255,255,255,0.18) 45%, transparent 78%);
          transform: translateX(-120%) skewX(-18deg);
        }

        .social-button:hover .social-shine {
          animation: socialSweep 0.9s ease;
        }

        .social-button:hover .instagram-icon {
          transform: rotate(14deg) scale(1.2);
        }

        .social-button:hover .whatsapp-icon {
          transform: scale(1.18) translateY(-2px);
        }

        .social-button:hover .discord-icon {
          transform: rotate(-12deg) scale(1.18);
        }

        @keyframes shine {
          to { background-position: 220% center; }
        }

        @keyframes floaty {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }

        @keyframes particleFloat {
          0%, 100% { transform: translateY(0px) scale(1); opacity: 0.15; }
          50% { transform: translateY(-14px) scale(1.4); opacity: 0.4; }
        }

        @keyframes slowSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes marquee {
          from { transform: translateX(0%); }
          to { transform: translateX(-50%); }
        }

        @keyframes socialSweep {
          0% { transform: translateX(-120%) skewX(-18deg); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translateX(140%) skewX(-18deg); opacity: 0; }
        }
      `}</style>

      <CustomCursor mousePosition={mousePosition} />

      <div
        className="mouse-light hidden md:block"
        style={{ left: `${mousePosition.x}px`, top: `${mousePosition.y}px` }}
      />

      <div className="noise-overlay pointer-events-none fixed inset-0 z-0" />

      <section className="relative grid-bg">
        <FloatingParticles />
        <div className="absolute -top-20 left-8 h-52 w-52 rounded-full bg-white glow-orb" />
        <div className="absolute top-36 right-8 h-72 w-72 rounded-full bg-zinc-400 glow-orb" />

        <div className="relative z-10 mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <div className="mb-6 inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/80 backdrop-blur-xl">
                Full Stack Developer • Elegant Motion • Premium Interface Craft
              </div>

              <h1 className="hero-shine text-5xl font-black leading-[0.95] tracking-[-0.045em] md:text-7xl xl:text-[5.7rem]">
                <span className="block">Aditya</span>
                <span className="block">Full Stack</span>
                <span className="block">Developer</span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-8 text-white/68 md:text-lg">
                A professional portfolio crafted with cinematic depth, premium spacing, interactive physics, refined typography, and full stack clarity — built to make every section feel smooth, elevated, and memorable.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <a
                  href="#projects"
                  className="button-glow rounded-2xl border border-white/20 bg-white px-6 py-3 text-sm font-semibold text-black transition duration-300 hover:scale-105"
                >
                  View Projects
                </a>
                <a
                  href="#skills"
                  className="button-glow rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-105 hover:bg-white/10"
                >
                  Explore Stack
                </a>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
                {stats.map((stat) => (
                  <MagneticCard key={stat.label} className="glass-card rounded-2xl border border-white/10 p-4" intensity={10}>
                    <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                    <p className="mt-1 text-sm text-white/55">{stat.label}</p>
                  </MagneticCard>
                ))}
              </div>
            </div>

            <div className="floaty relative">
              <div className="slow-spin absolute -right-6 -top-6 h-24 w-24 rounded-full border border-white/10 border-t-white/40" />
              <div className="orbit absolute inset-0 m-auto hidden h-[108%] w-[108%] rounded-[42px] border border-white/5 lg:block" />
              <MagneticCard className="hero-panel rounded-[34px] border border-white/10 p-5 backdrop-blur-2xl" intensity={12}>
                <div className="rounded-[28px] border border-white/10 bg-neutral-900/90 p-6">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-white/50">Digital Identity</p>
                      <h3 className="mt-1 text-2xl font-bold tracking-tight">Aditya • Full Stack Developer</h3>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/70">
                      Clean + Classy
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {[
                      "Immersive Frontend Motion",
                      "Structured Backend Logic",
                      "Scalable Database Design",
                      "Refined Visual Language",
                    ].map((item) => (
                      <MagneticCard key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/82" intensity={10}>
                        {item}
                      </MagneticCard>
                    ))}
                  </div>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-transparent p-5 subtle-line">
                    <p className="text-sm text-white/55">Creative Direction</p>
                    <p className="mt-3 text-lg font-semibold leading-8 text-white/92">
                      Turning modern design systems, fluid animation, and powerful backend architecture into memorable digital products.
                    </p>
                  </div>
                </div>
              </MagneticCard>
            </div>
          </div>
        </div>

        <div className="relative z-10 overflow-hidden border-y border-white/10 bg-white/[0.02] py-4">
          <div className="marquee flex min-w-max gap-12 whitespace-nowrap pr-12 text-sm uppercase tracking-[0.32em] text-white/45">
            {[...Array(2)].flatMap((_, idx) => [
              <span key={`a-${idx}`}>Modern Interfaces</span>,
              <span key={`b-${idx}`}>Motion Systems</span>,
              <span key={`c-${idx}`}>Full Stack Development</span>,
              <span key={`d-${idx}`}>Responsive Design</span>,
              <span key={`e-${idx}`}>Interactive Experiences</span>,
            ])}
          </div>
        </div>
      </section>

      <section id="skills" className="relative z-10 mx-auto max-w-7xl px-6 py-20 md:px-10">
        <SectionHeading
          overline="Skill Categories"
          title="Physics-based interaction across the entire tech stack"
          desc="Every card now reacts with cursor-based tilt, moving light, and a deeper magnetic response. The result feels more like a premium product showcase than a normal portfolio grid."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {Object.entries(skills).map(([category, items]) => (
            <MagneticCard
              key={category}
              className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
              intensity={15}
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-2xl font-bold tracking-tight">{category}</h3>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/50">
                  {items.length} Skills
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                {items.map((item) => (
                  <MagneticChip key={item.name} item={item} />
                ))}
              </div>
            </MagneticCard>
          ))}
        </div>
      </section>

      <section id="projects" className="relative z-10 mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            overline="Selected Work"
            title="Projects presented with depth, movement, and authority"
            desc="Stronger layout rhythm, cinematic layering, hover light effects, and better visual storytelling make the work feel much more advanced and premium."
          />

          <div className="flex flex-wrap gap-3">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full border px-4 py-2 text-sm transition duration-300 ${
                  activeFilter === filter
                    ? "border-white/30 bg-white text-black"
                    : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <MagneticCard
              key={project.title}
              className="project-card rounded-[30px] border border-white/10 bg-white/[0.03] p-6"
              intensity={12}
            >
              <div className="mb-6 flex h-48 items-end rounded-[24px] border border-white/10 bg-gradient-to-br from-white/10 via-white/[0.03] to-transparent p-5">
                <span className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs tracking-[0.22em] text-white/70">
                  {project.tag}
                </span>
              </div>
              <h3 className="text-2xl font-semibold tracking-tight">{project.title}</h3>
              <p className="mt-4 leading-8 text-white/65">{project.desc}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/65">
                    {item}
                  </span>
                ))}
              </div>
              <button className="button-glow mt-6 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium transition duration-300 hover:scale-[1.03] hover:bg-white/10">
                View Details
              </button>
            </MagneticCard>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-20 md:px-10">
        <MagneticCard className="rounded-[38px] border border-white/10 bg-white/[0.03] p-8 md:p-12" intensity={8}>
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-white/45">Experience Philosophy</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
                Elegant motion makes the portfolio feel alive.
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-white/62">
                This version pushes the concept further with custom cursor layers, light-following surfaces, filtered project views, richer typography, and stronger interaction depth so the whole site feels crafted instead of templated.
              </p>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-black/30 p-6">
              <div className="space-y-4">
                {[
                  "Custom premium cursor for desktop",
                  "Mouse-follow glow inside cards and skill chips",
                  "Project filter tabs for a more polished UX",
                  "Moving brand strip and richer visual hierarchy",
                ].map((point) => (
                  <MagneticCard key={point} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-white/82" intensity={9}>
                    {point}
                  </MagneticCard>
                ))}
              </div>
            </div>
          </div>
        </MagneticCard>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 md:px-10">
        <MagneticCard className="rounded-[36px] border border-white/10 bg-white/[0.03] p-8 md:p-12" intensity={10}>
          <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-white/45">Let’s Build Something Powerful</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">Need a premium website with real impact?</h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-white/62">
                From high-converting landing pages to full stack systems, this portfolio is designed to communicate skill, clarity, and confidence in a modern way.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Frontend That Feels Premium",
                "Backend Built For Performance",
                "Databases Structured Smartly",
                "Design That Supports Conversions",
              ].map((item) => (
                <MagneticCard key={item} className="glass-card rounded-2xl border border-white/10 p-5 text-sm text-white/82" intensity={10}>
                  {item}
                </MagneticCard>
              ))}
            </div>
          </div>
        </MagneticCard>
      </section>

      <footer className="relative z-10 border-t border-white/10 px-6 py-10 md:px-10">
        <div className="mx-auto max-w-4xl text-center">
          <h3 className="mb-4 text-xl font-semibold text-white">Contact Aditya</h3>

          <div className="mb-6 flex flex-wrap justify-center gap-6">
            <SocialIconButton
              href="https://www.instagram.com/ad8_editixon/?hl=en"
              icon="https://cdn.simpleicons.org/instagram/ffffff"
              alt="Instagram"
              ringClass="hover:shadow-[0_0_40px_rgba(255,255,255,0.08)]"
              iconClass="instagram-icon"
              glowFrom="rgba(255,255,255,0.24)"
              glowTo="rgba(255,255,255,0.05)"
            />

            <SocialIconButton
              href="https://wa.me/918588065319"
              icon="https://cdn.simpleicons.org/whatsapp/25D366"
              alt="WhatsApp"
              ringClass="hover:shadow-[0_0_40px_rgba(37,211,102,0.22)]"
              iconClass="whatsapp-icon"
              glowFrom="rgba(37,211,102,0.28)"
              glowTo="rgba(37,211,102,0.08)"
            />

            <SocialIconButton
              href="https://discord.com/users/jodaditya_"
              icon="https://cdn.simpleicons.org/discord/5865F2"
              alt="Discord"
              ringClass="hover:shadow-[0_0_40px_rgba(88,101,242,0.24)]"
              iconClass="discord-icon"
              glowFrom="rgba(88,101,242,0.28)"
              glowTo="rgba(88,101,242,0.08)"
            />
          </div>

          <p className="text-sm text-white/45">© {new Date().getFullYear()} Aditya — Full Stack Developer</p>
          <p className="mt-3 text-xs text-white/35">
            Internal checks: {TEST_CASES.every(Boolean) ? "pass" : "fail"}
          </p>
        </div>
      </footer>
    </div>
  );
}
