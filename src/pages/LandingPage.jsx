import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
    Menu,
    X,
    Sparkles,
    ArrowRight,
    ChevronRight,
    ArrowUpRight,
    Search,
    Loader2,
    Globe2,
    ShieldCheck,
    Activity,
} from "lucide-react";

import { SECTION_DATA } from "../data/sectionData";
import LogoImg from "../assets/images/logotasik.png";

/* =========================================================
   CONSTANTS
========================================================= */

const NAV_ITEMS = [
    "Overview",
    "Services",
    "Intelligence",
    "Data",
];

const fadeUp = {
    hidden: {
        opacity: 0,
        y: 22,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

const stagger = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

/* =========================================================
   AMBIENT BACKGROUND
========================================================= */

const AmbientBackground = ({
    dark = false,
    intensity = "normal",
}) => {
    return (
        <div
            className={`pointer-events-none absolute inset-0 overflow-hidden ${
                dark ? "opacity-70" : ""
            }`}
        >
            {/* Main glow */}
            <div
                className={`absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full blur-[110px] sm:h-[550px] sm:w-[550px] sm:blur-[140px] ${
                    dark
                        ? "bg-emerald-900/25"
                        : intensity === "strong"
                        ? "bg-emerald-100/80"
                        : "bg-emerald-100/55"
                }`}
            />

            {/* Left glow */}
            <div
                className={`absolute -left-[180px] top-[30%] h-[380px] w-[380px] rounded-full blur-[110px] ${
                    dark
                        ? "bg-teal-950/30"
                        : "bg-teal-100/30"
                }`}
            />

            {/* Right glow */}
            <div
                className={`absolute -right-[180px] top-[45%] h-[420px] w-[420px] rounded-full blur-[120px] ${
                    dark
                        ? "bg-emerald-950/25"
                        : "bg-emerald-100/25"
                }`}
            />

            {/* Very subtle grid */}
            <div
                className={`absolute inset-0 ${
                    dark
                        ? "opacity-[0.025]"
                        : "opacity-[0.035]"
                }`}
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(20,30,25,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(20,30,25,.5) 1px, transparent 1px)",
                    backgroundSize: "42px 42px",
                }}
            />

            {/* Bottom fade */}
            <div
                className={`absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t ${
                    dark
                        ? "from-[#17201d] to-transparent"
                        : "from-[#f6f6f2] to-transparent"
                }`}
            />
        </div>
    );
};

/* =========================================================
   SECTION HEADER
========================================================= */

const SectionHeader = ({
    eyebrow,
    title,
    description,
    linkText = "Explore",
    linkTo = "#",
    dark = false,
}) => {
    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{
                once: true,
                amount: 0.2,
            }}
            variants={fadeUp}
            className="mb-10 md:mb-14"
        >
            <div
                className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${
                    dark ? "text-white" : "text-zinc-950"
                }`}
            >
                <div className="max-w-2xl">
                    <div className="mb-4 flex items-center gap-3">
                        <span
                            className={`h-px w-8 rounded-full ${
                                dark
                                    ? "bg-white/30"
                                    : "bg-zinc-900/25"
                            }`}
                        />

                        <span
                            className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${
                                dark
                                    ? "text-white/45"
                                    : "text-zinc-400"
                            }`}
                        >
                            {eyebrow}
                        </span>
                    </div>

                    <h2
                        className={`text-3xl font-medium tracking-[-0.04em] sm:text-4xl md:text-[48px] md:leading-[1.04] ${
                            dark
                                ? "text-white"
                                : "text-zinc-950"
                        }`}
                    >
                        {title}
                    </h2>

                    {description && (
                        <p
                            className={`mt-4 max-w-xl text-sm leading-7 md:text-[15px] ${
                                dark
                                    ? "text-white/45"
                                    : "text-zinc-500"
                            }`}
                        >
                            {description}
                        </p>
                    )}
                </div>

                <Link
                    to={linkTo}
                    className={`group inline-flex w-fit items-center gap-3 rounded-full border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-all ${
                        dark
                            ? "border-white/10 bg-white/[0.04] text-white/65 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                            : "border-zinc-200 bg-white/50 text-zinc-500 hover:border-zinc-300 hover:bg-white hover:text-zinc-950"
                    }`}
                >
                    {linkText}

                    <ArrowUpRight
                        size={13}
                        strokeWidth={1.5}
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                </Link>
            </div>
        </motion.div>
    );
};

/* =========================================================
   NAVBAR
========================================================= */

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
        };

        window.addEventListener("scroll", handleScroll);

        return () => {
            window.removeEventListener(
                "scroll",
                handleScroll
            );
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileMenu
            ? "hidden"
            : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileMenu]);

    return (
        <>
            <header
                className={`fixed left-0 right-0 top-0 z-[100] transition-all duration-500 ${
                    scrolled
                        ? "bg-[#f6f6f2]/85 backdrop-blur-2xl"
                        : "bg-transparent"
                }`}
            >
                <div
                    className={`mx-auto flex max-w-[1380px] items-center justify-between px-5 transition-all duration-500 sm:px-8 lg:px-12 ${
                        scrolled
                            ? "h-[68px]"
                            : "h-[78px] md:h-[88px]"
                    }`}
                >
                    {/* Logo */}
                    <Link
                        to="/"
                        className="group relative z-[110] flex items-center gap-3"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/80 bg-white/70 shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:scale-105">
                            <img
                                src={LogoImg}
                                alt="Kota Tasikmalaya"
                                className="h-5 w-5 object-contain"
                            />
                        </div>

                        <div className="hidden sm:block">
                            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-zinc-900">
                                Kota Tasikmalaya
                            </div>

                            <div className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                                Smart City Platform
                            </div>
                        </div>
                    </Link>

                    {/* Desktop navigation */}
                    <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
                        {NAV_ITEMS.map((item, index) => (
                            <a
                                href="#"
                                key={item}
                                className="group relative py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500 transition-colors hover:text-zinc-950"
                            >
                                {item}

                                <span
                                    className={`absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-zinc-950 transition-all ${
                                        index === 0
                                            ? "opacity-100"
                                            : "opacity-0 group-hover:opacity-100"
                                    }`}
                                />
                            </a>
                        ))}
                    </nav>

                    {/* Desktop actions */}
                    <div className="hidden items-center gap-2 lg:flex">
                        <button
                            aria-label="Search"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white/50 text-zinc-500 shadow-sm transition-all hover:border-zinc-300 hover:bg-white hover:text-zinc-950"
                        >
                            <Search
                                size={15}
                                strokeWidth={1.5}
                            />
                        </button>

                        <button className="flex h-9 items-center gap-2 rounded-full bg-zinc-950 px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-lg shadow-zinc-950/10 transition hover:-translate-y-0.5 hover:bg-zinc-800">
                            My Account

                            <ArrowUpRight
                                size={13}
                                strokeWidth={1.5}
                            />
                        </button>
                    </div>

                    {/* Mobile toggle */}
                    <button
                        onClick={() =>
                            setMobileMenu(!mobileMenu)
                        }
                        className="relative z-[110] flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/70 shadow-sm backdrop-blur-md lg:hidden"
                        aria-label="Toggle menu"
                    >
                        {mobileMenu ? (
                            <X
                                size={18}
                                strokeWidth={1.5}
                            />
                        ) : (
                            <Menu
                                size={18}
                                strokeWidth={1.5}
                            />
                        )}
                    </button>
                </div>
            </header>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileMenu && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: -20,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        exit={{
                            opacity: 0,
                            y: -20,
                        }}
                        transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="fixed inset-0 z-[90] bg-[#f6f6f2] lg:hidden"
                    >
                        <AmbientBackground />

                        <div className="relative flex h-full flex-col px-6 pb-8 pt-28 sm:px-10">
                            <div className="mb-8 rounded-2xl border border-zinc-200/80 bg-white/50 p-4 backdrop-blur-md">
                                <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                                    Navigation
                                </span>
                            </div>

                            <nav className="flex flex-col gap-2">
                                {NAV_ITEMS.map(
                                    (item, index) => (
                                        <motion.a
                                            initial={{
                                                opacity: 0,
                                                x: -15,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                x: 0,
                                            }}
                                            transition={{
                                                delay:
                                                    0.08 +
                                                    index *
                                                        0.05,
                                            }}
                                            href="#"
                                            key={item}
                                            onClick={() =>
                                                setMobileMenu(
                                                    false
                                                )
                                            }
                                            className="group flex items-center justify-between rounded-2xl border border-transparent px-4 py-4 transition-colors hover:border-zinc-200 hover:bg-white"
                                        >
                                            <span className="text-2xl font-medium tracking-tight text-zinc-900">
                                                {item}
                                            </span>

                                            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-400 transition-all group-hover:bg-zinc-950 group-hover:text-white">
                                                <ArrowUpRight
                                                    size={15}
                                                    strokeWidth={
                                                        1.4
                                                    }
                                                />
                                            </div>
                                        </motion.a>
                                    )
                                )}
                            </nav>

                            <div className="mt-auto">
                                <div className="mb-4 grid grid-cols-2 gap-2">
                                    <button className="flex h-12 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white text-xs font-medium uppercase tracking-wider text-zinc-700">
                                        <Search
                                            size={15}
                                            strokeWidth={1.5}
                                        />
                                        Search
                                    </button>

                                    <button className="flex h-12 items-center justify-center rounded-full bg-zinc-950 text-xs font-medium uppercase tracking-wider text-white">
                                        My Account
                                    </button>
                                </div>

                                <div className="flex items-center justify-between px-2 pt-2">
                                    <span className="text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                                        Tasikmalaya
                                    </span>

                                    <span className="text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                                        Smart City
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

/* =========================================================
   HERO
========================================================= */

const Hero = () => {
    const navigate = useNavigate();

    return (
        <section className="relative flex min-h-[760px] items-center overflow-hidden bg-[#f6f6f2] pt-[90px] sm:min-h-[800px] md:min-h-[850px]">
            <AmbientBackground intensity="strong" />

            {/* Ambient orb 01 */}
            <motion.div
                animate={{
                    x: [0, 25, 0],
                    y: [0, -15, 0],
                }}
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="pointer-events-none absolute right-[8%] top-[18%] hidden h-32 w-32 rounded-full bg-white/80 blur-3xl md:block"
            />

            {/* Ambient orb 02 */}
            <motion.div
                animate={{
                    x: [0, -20, 0],
                    y: [0, 20, 0],
                }}
                transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="pointer-events-none absolute bottom-[15%] left-[8%] hidden h-40 w-40 rounded-full bg-emerald-100/40 blur-3xl md:block"
            />

            <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={stagger}
                    className="mx-auto max-w-5xl text-center"
                >
                    {/* Badge */}
                    <motion.div
                        variants={fadeUp}
                        className="mb-7 inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/70 px-4 py-2 shadow-sm backdrop-blur-md"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-500 opacity-40" />

                            <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                        </span>

                        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                            Municipal Intelligence Platform
                        </span>
                    </motion.div>

                    {/* Heading */}
                    <motion.h1
                        variants={fadeUp}
                        className="text-[48px] font-medium leading-[0.98] tracking-[-0.06em] text-zinc-950 sm:text-6xl md:text-[88px] lg:text-[104px]"
                    >
                        The city,
                        <br />

                        <span className="text-zinc-400">
                            connected intelligently.
                        </span>
                    </motion.h1>

                    {/* Description */}
                    <motion.p
                        variants={fadeUp}
                        className="mx-auto mt-7 max-w-xl text-sm leading-7 text-zinc-500 sm:text-base md:mt-9"
                    >
                        A unified digital gateway for
                        municipal services, real-time
                        intelligence, public information,
                        and essential city resources.
                    </motion.p>

                    {/* CTA */}
                    <motion.div
                        variants={fadeUp}
                        className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-10"
                    >
                        <button
                            onClick={() =>
                                navigate(
                                    "/virtual-assistant"
                                )
                            }
                            className="group flex h-12 w-full items-center justify-center gap-3 rounded-full bg-zinc-950 px-7 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-xl shadow-zinc-950/10 transition-all hover:-translate-y-0.5 hover:bg-zinc-800 sm:w-auto"
                        >
                            Explore Intelligence

                            <ArrowRight
                                size={15}
                                strokeWidth={1.5}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </button>

                        <button
                            onClick={() =>
                                navigate("/traffic")
                            }
                            className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-zinc-200 bg-white/70 px-7 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-800 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-white sm:w-auto"
                        >
                            <Activity
                                size={15}
                                strokeWidth={1.5}
                            />

                            Live City View
                        </button>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        variants={fadeUp}
                        className="mx-auto mt-16 grid max-w-2xl grid-cols-3 rounded-2xl border border-zinc-200/80 bg-white/40 p-1 shadow-sm backdrop-blur-md md:mt-20"
                    >
                        {[
                            {
                                value: "24/7",
                                label: "Availability",
                            },
                            {
                                value: "01",
                                label: "Unified Platform",
                            },
                            {
                                value: "LIVE",
                                label: "City Intelligence",
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-xl px-3 py-4"
                            >
                                <div className="text-sm font-semibold tracking-tight text-zinc-900">
                                    {item.value}
                                </div>

                                <div className="mt-1 text-[8px] uppercase tracking-[0.16em] text-zinc-400 sm:text-[9px]">
                                    {item.label}
                                </div>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>
            </div>

            {/* Bottom fade */}
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#f6f6f2] to-transparent" />
        </section>
    );
};

/* =========================================================
   ENVIRONMENT
========================================================= */

const EnvironmentSection = () => {
    const data = SECTION_DATA.environment;

    return (
        <section className="relative overflow-hidden bg-[#f6f6f2] py-20 md:py-28">
            <AmbientBackground />

            <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <SectionHeader
                    eyebrow={data.subtitle}
                    title={data.title}
                    description="Explore environmental information and essential public services through a single, carefully organized interface."
                    linkTo="/environment-dashboard"
                    linkText="Environment"
                />

                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{
                        once: true,
                        amount: 0.1,
                    }}
                    variants={stagger}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
                >
                    {data.items.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <motion.div
                                key={item.id}
                                variants={fadeUp}
                            >
                                <Link
                                    to={item.link}
                                    className="group relative block min-h-[225px] overflow-hidden rounded-[26px] border border-zinc-200/80 bg-white/70 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.025)] backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-zinc-300 hover:bg-white hover:shadow-[0_20px_60px_rgba(0,0,0,0.07)] md:min-h-[280px] md:p-6"
                                >
                                    <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                                        <img
                                            src={item.img}
                                            alt=""
                                            className="h-full w-full object-cover grayscale"
                                        />

                                        <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px]" />
                                    </div>

                                    <div className="relative z-10 flex h-full flex-col">
                                        <div className="flex items-start justify-between">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition-all duration-300 group-hover:bg-zinc-950 group-hover:text-white">
                                                <Icon
                                                    size={17}
                                                    strokeWidth={1.4}
                                                />
                                            </div>

                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-50 text-zinc-300 transition-all duration-300 group-hover:bg-white group-hover:text-zinc-900">
                                                <ArrowUpRight
                                                    size={14}
                                                    strokeWidth={
                                                        1.4
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-auto">
                                            <div className="mb-3 text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                                                0
                                                {index +
                                                    1}
                                            </div>

                                            <h3 className="text-lg font-medium tracking-tight text-zinc-950">
                                                {item.label}
                                            </h3>

                                            <p className="mt-2 line-clamp-2 text-xs leading-5 text-zinc-500">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </section>
    );
};

/* =========================================================
   EDUCATION
========================================================= */

const EducationSection = () => {
    const data = SECTION_DATA.education;

    return (
        <section className="relative overflow-hidden bg-white py-20 md:py-28">
            <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-zinc-100/50 blur-[120px]" />

            <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <SectionHeader
                    eyebrow={data.subtitle}
                    title={data.title}
                    description="Access structured educational resources, modules, and public learning materials."
                    linkTo="/education-hub"
                    linkText="Education Hub"
                />

                <div className="overflow-hidden rounded-[28px] border border-zinc-200/80 bg-white shadow-[0_15px_60px_rgba(0,0,0,0.035)]">
                    {data.items.map((item, index) => (
                        <Link
                            to={item.link}
                            key={item.id || index}
                            className="group block"
                        >
                            <div
                                className={`flex items-center gap-4 p-4 transition-colors duration-300 hover:bg-zinc-50/80 sm:p-5 md:p-6 ${
                                    index !==
                                    data.items.length - 1
                                        ? "border-b border-zinc-100"
                                        : ""
                                }`}
                            >
                                {/* Thumbnail */}
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 sm:h-14 sm:w-14">
                                    <img
                                        src={item.img}
                                        alt=""
                                        className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                                    />
                                </div>

                                {/* Content */}
                                <div className="min-w-0 flex-1">
                                    <div className="mb-1.5 flex items-center gap-2">
                                        <h3 className="truncate text-sm font-semibold tracking-tight text-zinc-900 sm:text-base">
                                            {item.label}
                                        </h3>

                                        {item.status ===
                                            "New" && (
                                            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-emerald-700">
                                                New
                                            </span>
                                        )}
                                    </div>

                                    <p className="truncate text-xs text-zinc-500 sm:text-sm">
                                        {item.desc}
                                    </p>
                                </div>

                                {/* Action */}
                                <div className="flex items-center gap-4">
                                    <span className="hidden rounded-full bg-zinc-50 px-3 py-1.5 text-[9px] uppercase tracking-[0.15em] text-zinc-400 md:block">
                                        Module {item.id}
                                    </span>

                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-400 transition-all duration-300 group-hover:bg-zinc-950 group-hover:text-white">
                                        <ChevronRight
                                            size={15}
                                            strokeWidth={
                                                1.4
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <Link
                    to="/education-center"
                    className="group mt-5 flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white px-5 py-4 transition-all hover:border-zinc-300 hover:shadow-sm"
                >
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                        View Full Syllabus
                    </span>

                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-all group-hover:bg-zinc-950 group-hover:text-white">
                        <ArrowUpRight
                            size={13}
                            strokeWidth={1.4}
                        />
                    </div>
                </Link>
            </div>
        </section>
    );
};

/* =========================================================
   SECURITY
========================================================= */

const SecuritySection = () => {
    const data = SECTION_DATA.security;

    return (
        <section className="relative overflow-hidden bg-[#17201d] py-20 text-white md:py-28">
            <AmbientBackground dark />

            <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <SectionHeader
                    eyebrow={data.subtitle}
                    title={data.title}
                    description="A secure gateway to essential city infrastructure, public services, and digital resources."
                    linkTo="/security-dashboard"
                    linkText="Security Center"
                    dark
                />

                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{
                        once: true,
                        amount: 0.1,
                    }}
                    variants={stagger}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {data.items.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <motion.div
                                key={index}
                                variants={fadeUp}
                                className={
                                    item.span
                                        ? item.span
                                              .replace(
                                                  "col-span",
                                                  "lg:col-span"
                                              )
                                        : ""
                                }
                            >
                                <Link
                                    to={item.link}
                                    className="group relative block min-h-[230px] overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.035] p-5 backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.07] md:min-h-[270px] md:p-6"
                                >
                                    <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-20">
                                        <img
                                            src={item.img}
                                            alt=""
                                            className="h-full w-full object-cover grayscale"
                                        />

                                        <div className="absolute inset-0 bg-[#17201d]/70" />
                                    </div>

                                    <div className="relative z-10 flex h-full flex-col">
                                        <div className="flex items-start justify-between">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/70 transition-all duration-300 group-hover:bg-white group-hover:text-zinc-900">
                                                <Icon
                                                    size={17}
                                                    strokeWidth={1.4}
                                                />
                                            </div>

                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.04] text-white/25 transition-all duration-300 group-hover:bg-white group-hover:text-zinc-900">
                                                <ArrowUpRight
                                                    size={14}
                                                    strokeWidth={
                                                        1.4
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-auto">
                                            <span className="mb-3 block text-[9px] uppercase tracking-[0.2em] text-white/25">
                                                Service 0
                                                {index +
                                                    1}
                                            </span>

                                            <h3 className="text-lg font-medium tracking-tight text-white">
                                                {item.label}
                                            </h3>

                                            <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-white/30">
                                                Access Service
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </section>
    );
};

/* =========================================================
   AI SECTION
========================================================= */

const AISection = () => {
    const navigate = useNavigate();

    return (
        <section className="relative overflow-hidden bg-[#f6f6f2] py-20 md:py-32">
            <AmbientBackground intensity="strong" />

            <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <div className="overflow-hidden rounded-[32px] border border-zinc-200/80 bg-white/70 shadow-[0_25px_100px_rgba(0,0,0,0.06)] backdrop-blur-xl md:rounded-[40px]">
                    <div className="relative px-6 py-14 text-center sm:px-10 md:px-20 md:py-20 lg:px-32 lg:py-24">
                        {/* Glow */}
                        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-100/60 blur-[90px]" />

                        <div className="relative z-10">
                            <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/5">
                                <Sparkles
                                    size={21}
                                    strokeWidth={1.3}
                                    className="text-zinc-900"
                                />
                            </div>

                            <div className="mb-4 text-[9px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
                                Municipal AI
                            </div>

                            <h2 className="mx-auto max-w-3xl text-3xl font-medium tracking-[-0.045em] text-zinc-950 sm:text-4xl md:text-5xl">
                                One intelligent interface
                                <br className="hidden sm:block" />
                                <span className="text-zinc-400">
                                    {" "}
                                    for your city.
                                </span>
                            </h2>

                            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-500 md:text-[15px]">
                                Ask questions, discover
                                services, understand city
                                information, and navigate
                                the platform with the virtual
                                municipal assistant.
                            </p>

                            <button
                                onClick={() =>
                                    navigate(
                                        "/virtual-assistant"
                                    )
                                }
                                className="group mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-zinc-950 px-7 text-xs font-semibold uppercase tracking-[0.13em] text-white shadow-xl shadow-zinc-950/10 transition-all hover:-translate-y-0.5 hover:bg-zinc-800"
                            >
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                                Launch Assistant

                                <ArrowRight
                                    size={15}
                                    strokeWidth={1.4}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </button>
                        </div>
                    </div>

                    {/* Feature strip */}
                    <div className="grid border-t border-zinc-200 sm:grid-cols-3">
                        {[
                            {
                                icon: Sparkles,
                                label: "AI Assistance",
                            },
                            {
                                icon: Globe2,
                                label: "City Knowledge",
                            },
                            {
                                icon: ShieldCheck,
                                label: "Secure Access",
                            },
                        ].map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className={`flex items-center justify-center gap-3 px-4 py-4 ${
                                        index !== 0
                                            ? "border-t border-zinc-200 sm:border-l sm:border-t-0"
                                            : ""
                                    }`}
                                >
                                    <Icon
                                        size={14}
                                        strokeWidth={1.4}
                                        className="text-zinc-400"
                                    />

                                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

/* =========================================================
   FOOTER
========================================================= */

const Footer = () => {
    const columns = [
        {
            title: "Navigation",
            links: [
                "Home",
                "Dashboard",
                "Services",
                "Map",
            ],
        },
        {
            title: "Resources",
            links: [
                "Documentation",
                "API",
                "Support",
                "Status",
            ],
        },
        {
            title: "Legal",
            links: [
                "Privacy",
                "Terms",
                "Cookie Policy",
                "Licenses",
            ],
        },
    ];

    return (
        <footer className="relative overflow-hidden bg-[#17201d] text-white">
            <AmbientBackground dark />

            <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
                <div className="grid gap-12 py-16 md:grid-cols-2 md:py-20 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-16">
                    {/* Brand */}
                    <div>
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
                                <img
                                    src={LogoImg}
                                    alt="Logo"
                                    className="h-5 w-5 object-contain"
                                />
                            </div>

                            <div>
                                <div className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                                    Kota Tasikmalaya
                                </div>

                                <div className="mt-1 text-[8px] uppercase tracking-[0.2em] text-white/30">
                                    Smart City Platform
                                </div>
                            </div>
                        </div>

                        <p className="max-w-xs text-xs leading-6 text-white/35">
                            An integrated digital gateway
                            connecting citizens with
                            municipal services, information,
                            and intelligent city resources.
                        </p>
                    </div>

                    {/* Columns */}
                    {columns.map((column) => (
                        <div key={column.title}>
                            <h4 className="mb-5 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/30">
                                {column.title}
                            </h4>

                            <div className="flex flex-col gap-3">
                                {column.links.map(
                                    (link) => (
                                        <a
                                            href="#"
                                            key={link}
                                            className="w-fit text-xs text-white/55 transition-colors hover:text-white"
                                        >
                                            {link}
                                        </a>
                                    )
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col gap-4 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                        © 2026 Tasikmalaya Smart
                        City
                    </p>

                    <div className="flex items-center gap-4">
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                            System Operational
                        </span>

                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                            v2.4.0
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

/* =========================================================
   LOADING
========================================================= */

const LoadingScreen = () => {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f6f2]">
            <AmbientBackground intensity="strong" />

            <div className="relative z-10 flex flex-col items-center">
                <motion.div
                    animate={{
                        scale: [1, 1.04, 1],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/5"
                >
                    <img
                        src={LogoImg}
                        alt="Logo"
                        className="h-7 w-7 object-contain"
                    />
                </motion.div>

                <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-900">
                    Kota Tasikmalaya
                </div>

                <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-zinc-400">
                    <Loader2
                        size={12}
                        className="animate-spin"
                    />
                    Initializing
                </div>
            </div>
        </div>
    );
};

/* =========================================================
   MAIN
========================================================= */

const LandingPage = () => {
    /*
        Tidak ada lagi:
        - @react-three/fiber
        - @react-three/drei
        - three
        - Canvas
        - 3D loading dependency

        Jadi page jauh lebih ringan.
    */

    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsReady(true);
        }, 500);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#f6f6f2] font-sans text-zinc-950 antialiased selection:bg-zinc-900 selection:text-white">
            <AnimatePresence>
                {!isReady && (
                    <motion.div
                        initial={{
                            opacity: 1,
                        }}
                        exit={{
                            opacity: 0,
                        }}
                        transition={{
                            duration: 0.7,
                            ease: "easeInOut",
                        }}
                        className="fixed inset-0 z-[9999]"
                    >
                        <LoadingScreen />
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                initial={{
                    opacity: 0,
                }}
                animate={{
                    opacity: isReady ? 1 : 0,
                }}
                transition={{
                    duration: 0.9,
                }}
            >
                <Navbar />

                <main>
                    <Hero />

                    <EnvironmentSection />

                    <EducationSection />

                    <SecuritySection />

                    <AISection />
                </main>

                <Footer />
            </motion.div>
        </div>
    );
};

export default LandingPage;