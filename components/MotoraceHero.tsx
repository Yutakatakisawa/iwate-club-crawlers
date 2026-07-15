"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Star,
    ShoppingBag,
    Menu,
    X,
    Volume2,
    VolumeX,
    ChevronRight,
} from "lucide-react";

const ACCENT = "#FC4F09";
const AMBIENT_VIDEO_SRC = "/videos/motorace-ambient.mp4";
const SCRUB_VIDEO_SRC = "/videos/motorace-scrub.mp4";

const NAV_LINKS = ["MODELS", "PRODUCTS", "ACCESSORIES", "ABOUT US"];

const MODEL_SECTIONS = [
    { label: "COLORS", percent: 0.2 },
    { label: "ENGINE", percent: 0.4 },
    { label: "ACCESSORIES", percent: 0.6 },
    { label: "EXHAUST", percent: 0.8 },
    { label: "HERORS", percent: 1.0 },
];

const HEADLINE_LINE_1 = "Faster.";
const HEADLINE_LINE_2 = "Everywhere.";
const TOTAL_CHARS = HEADLINE_LINE_1.length + HEADLINE_LINE_2.length;

function MotoraceLogo({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 130 60"
            className={className}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Motorace"
        >
            <path
                d="M30 30 L44 8 L58 26 L72 8 L86 30"
                stroke={ACCENT}
                strokeWidth="6"
                strokeLinecap="square"
                strokeLinejoin="miter"
            />
            <path d="M86 30 L100 8" stroke="white" strokeWidth="6" strokeLinecap="square" />
            <text
                x="65"
                y="50"
                textAnchor="middle"
                fill="white"
                fontSize="15"
                fontWeight="700"
                fontStyle="italic"
                letterSpacing="3.5"
                fontFamily="'Anybody', 'Arial Narrow', Arial, sans-serif"
            >
                MOTORACE
            </text>
        </svg>
    );
}

function useCountUp(target: number, enabled: boolean, duration = 2500) {
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (!enabled) return;
        let raf = 0;
        let startTime: number | null = null;

        const tick = (now: number) => {
            if (startTime === null) startTime = now;
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = progress >= 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setValue(Math.round(target * eased));
            if (progress < 1) raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [enabled, target, duration]);

    return value;
}

function SpecItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col items-center text-center">
            <span className="text-[13px] sm:text-[16px] md:text-[24px] text-white/80">
                {label}
            </span>
            <span className="motorace-anybody text-[26px] sm:text-[36px] md:text-[52px] leading-tight text-white">
                {value}
            </span>
        </div>
    );
}

export default function MotoraceHero() {
    const video1Ref = useRef<HTMLVideoElement | null>(null);
    const video2Ref = useRef<HTMLVideoElement | null>(null);
    const centerRef = useRef<HTMLDivElement | null>(null);
    const loadedVideosRef = useRef<Set<string>>(new Set());
    const readyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [ready, setReady] = useState(false);
    const [typedCount, setTypedCount] = useState(0);
    const [scrollPercent, setScrollPercent] = useState(0);
    const [video2Time, setVideo2Time] = useState(0);
    const [soundOn, setSoundOn] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // ---- Preloader readiness: both videos loaded + 1.2s polish delay, 4s hard fallback ----
    const markVideoLoaded = useCallback((key: string) => {
        loadedVideosRef.current.add(key);
        if (loadedVideosRef.current.size >= 2 && !readyTimerRef.current) {
            readyTimerRef.current = setTimeout(() => setReady(true), 1200);
        }
    }, []);

    useEffect(() => {
        // Videos served from cache may be ready before load handlers attach
        if (video1Ref.current && video1Ref.current.readyState >= 2) markVideoLoaded("v1");
        if (video2Ref.current && video2Ref.current.readyState >= 2) markVideoLoaded("v2");

        const fallback = setTimeout(() => setReady(true), 4000);
        return () => {
            clearTimeout(fallback);
            if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
        };
    }, [markVideoLoaded]);

    // ---- Typewriter: starts 0.3s after ready, one char every 100ms ----
    useEffect(() => {
        if (!ready) return;
        let interval: ReturnType<typeof setInterval> | undefined;
        const start = setTimeout(() => {
            interval = setInterval(() => {
                setTypedCount((count) => {
                    if (count >= TOTAL_CHARS) {
                        if (interval) clearInterval(interval);
                        return count;
                    }
                    return count + 1;
                });
            }, 100);
        }, 300);
        return () => {
            clearTimeout(start);
            if (interval) clearInterval(interval);
        };
    }, [ready]);

    // ---- Scroll drives the scrub video's currentTime ----
    useEffect(() => {
        const onScroll = () => {
            const scrollY = window.scrollY;
            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;
            const percent =
                maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
            setScrollPercent(percent);
            if (video2Ref.current && video2Ref.current.duration) {
                video2Ref.current.currentTime =
                    percent * video2Ref.current.duration;
                setVideo2Time(video2Ref.current.currentTime);
            }
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const scrollToPercent = useCallback((percent: number) => {
        const maxScroll =
            document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: percent * maxScroll, behavior: "smooth" });
    }, []);

    const toggleSound = useCallback(() => {
        setSoundOn((prev) => {
            const next = !prev;
            if (video1Ref.current) video1Ref.current.muted = !next;
            return next;
        });
    }, []);

    // ---- Derived state ----
    const line1 = HEADLINE_LINE_1.slice(0, typedCount);
    const line2 = HEADLINE_LINE_2.slice(
        0,
        Math.max(0, typedCount - HEADLINE_LINE_1.length)
    );
    const isTyping = ready && typedCount < TOTAL_CHARS;
    const caretOnLine1 = typedCount < HEADLINE_LINE_1.length;

    const activeModel = Math.max(
        0,
        Math.min(
            MODEL_SECTIONS.length - 1,
            Math.round(scrollPercent * MODEL_SECTIONS.length) - 1
        )
    );

    const shouldHide = video2Time > 2.5 && video2Time < 6.4;
    const shouldHideLate = video2Time > 2.7 && video2Time < 6.4;

    const capacity = useCountUp(2163, ready);
    const topSpeed = useCountUp(855, ready);

    const caret = (
        <span className="animate-pulse" style={{ color: ACCENT }}>
            |
        </span>
    );

    return (
        <section className="motorace-hero relative min-h-[350vh] bg-neutral-950 text-white">
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @import url('https://fonts.googleapis.com/css2?family=Anybody:wght@400&family=Inter:wght@400;500;600&display=swap');
                .motorace-hero { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
                .motorace-anybody { font-family: 'Anybody', 'Arial Narrow', Arial, sans-serif; font-weight: 400; }
                .motorace-hero ::selection { background: ${ACCENT}; color: #fff; }
            `,
                }}
            />

            {/* ---- 1. Preloader ---- */}
            <AnimatePresence>
                {!ready && (
                    <motion.div
                        key="preloader"
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-neutral-950"
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                        >
                            <MotoraceLogo className="w-48" />
                        </motion.div>
                        <div className="h-[2px] w-48 overflow-hidden bg-neutral-800">
                            <motion.div
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 1.5, ease: "easeInOut" }}
                                className="h-full"
                                style={{ backgroundColor: ACCENT }}
                            />
                        </div>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.6 }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className="text-xs uppercase tracking-[0.2em] text-neutral-400"
                        >
                            Initializing Motorace...
                        </motion.p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ---- 6. Mobile drawer ---- */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        key="mobile-drawer"
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="fixed inset-0 z-40 flex flex-col bg-neutral-950/95 px-6 py-6 backdrop-blur-sm"
                    >
                        <div className="flex items-center justify-between">
                            <MotoraceLogo className="h-[46px] w-[100px]" />
                            <button
                                aria-label="Close menu"
                                onClick={() => setMenuOpen(false)}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <nav className="mt-12 flex flex-col gap-6">
                            {NAV_LINKS.map((link) => (
                                <a
                                    key={link}
                                    href="#"
                                    onClick={(e) => e.preventDefault()}
                                    className="motorace-anybody text-3xl uppercase tracking-wide text-white/90 transition-colors hover:text-white"
                                >
                                    {link}
                                </a>
                            ))}
                        </nav>

                        <div className="mt-10 grid grid-cols-2 gap-4">
                            {MODEL_SECTIONS.map((sectionItem) => (
                                <button
                                    key={sectionItem.label}
                                    onClick={() => {
                                        setMenuOpen(false);
                                        scrollToPercent(sectionItem.percent);
                                    }}
                                    className="flex items-center justify-between border border-white/10 px-4 py-3 text-sm uppercase tracking-wider text-white/70 transition-colors hover:border-white/30 hover:text-white"
                                >
                                    {sectionItem.label}
                                    <ChevronRight size={16} style={{ color: ACCENT }} />
                                </button>
                            ))}
                        </div>

                        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-8">
                            <div className="flex items-center gap-5 text-white/70">
                                <Search size={20} />
                                <Star size={20} />
                                <div className="relative">
                                    <ShoppingBag size={20} />
                                    <span
                                        className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                                        style={{ backgroundColor: ACCENT }}
                                    >
                                        1
                                    </span>
                                </div>
                            </div>
                            <span className="text-xs text-white/40">
                                © 2026 Motorace Inc.
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ---- Fixed viewport layer ---- */}
            <div className="pointer-events-none fixed inset-0 z-10 flex h-screen w-full flex-col justify-between">
                {/* ---- 2. Background videos ---- */}
                <div className="absolute inset-0 z-0">
                    <video
                        ref={video1Ref}
                        src={AMBIENT_VIDEO_SRC}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        onLoadedData={() => markVideoLoaded("v1")}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                            scrollPercent === 0 ? "opacity-100" : "opacity-0"
                        }`}
                    />
                    <video
                        ref={video2Ref}
                        src={SCRUB_VIDEO_SRC}
                        muted
                        playsInline
                        preload="auto"
                        onLoadedData={() => markVideoLoaded("v2")}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                            scrollPercent === 0 ? "opacity-0" : "opacity-100"
                        }`}
                    />
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                "radial-gradient(circle, transparent 0%, rgba(10,10,10,0.2) 60%, rgba(10,10,10,0.6) 100%)",
                        }}
                    />
                </div>

                {/* ---- 3. Top nav ---- */}
                <motion.header
                    initial={{ y: -100, opacity: 0 }}
                    animate={ready ? { y: 0, opacity: 1 } : {}}
                    transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
                    className={`relative z-10 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent px-6 py-6 transition-all duration-500 md:px-[64px] ${
                        shouldHideLate
                            ? "pointer-events-none -translate-y-4 opacity-0"
                            : "pointer-events-auto"
                    }`}
                >
                    <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        aria-label="Motorace home"
                        className="block transition-transform duration-300 hover:scale-105"
                    >
                        <MotoraceLogo className="h-[46px] w-[100px] md:h-[60px] md:w-[130px]" />
                    </a>

                    <nav className="hidden items-center gap-10 lg:flex">
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link}
                                href="#"
                                onClick={(e) => e.preventDefault()}
                                className="relative text-[16px] uppercase text-white/80 transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-[#FC4F09] after:transition-all after:duration-300 hover:text-white hover:after:w-full xl:text-[20px]"
                            >
                                {link}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        <div className="hidden items-center gap-5 md:flex">
                            <button
                                aria-label="Search"
                                className="text-white/80 transition-colors hover:text-white"
                            >
                                <Search size={26} />
                            </button>
                            <button
                                aria-label="Favorites"
                                className="text-white/80 transition-colors hover:text-white"
                            >
                                <Star size={26} />
                            </button>
                            <button
                                aria-label="Shopping bag"
                                className="relative text-white/80 transition-colors hover:text-white"
                            >
                                <ShoppingBag size={26} />
                                <span
                                    className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                                    style={{ backgroundColor: ACCENT }}
                                >
                                    1
                                </span>
                            </button>
                        </div>

                        <div className="flex items-center gap-3 lg:hidden">
                            <button
                                aria-label={soundOn ? "Mute sound" : "Play sound"}
                                onClick={toggleSound}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 transition-colors hover:bg-black/60"
                            >
                                {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                            </button>
                            <button
                                aria-label="Open menu"
                                onClick={() => setMenuOpen(true)}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 transition-colors hover:bg-black/60"
                            >
                                <Menu size={20} />
                            </button>
                        </div>
                    </div>
                </motion.header>

                {/* ---- 4. Center content ---- */}
                <div
                    ref={centerRef}
                    className="relative z-10 grid flex-1 grid-cols-1 content-center gap-10 px-6 md:px-[64px] lg:grid-cols-12 lg:items-center"
                >
                    {/* Left: typewriter headline + draggable CTA */}
                    <div
                        className={`flex flex-col items-start transition-all duration-500 lg:col-span-7 ${
                            shouldHide
                                ? "pointer-events-none scale-95 opacity-0"
                                : "scale-100 opacity-100"
                        }`}
                    >
                        <h1 className="motorace-anybody text-[36px] leading-[130%] sm:text-[48px] md:text-[60px] lg:text-[74px] lg:tracking-[-2.85px]">
                            <span className="block min-h-[1.3em]">
                                {line1}
                                {isTyping && caretOnLine1 && caret}
                            </span>
                            <span className="block min-h-[1.3em]">
                                {line2}
                                {isTyping && !caretOnLine1 && caret}
                            </span>
                        </h1>

                        <motion.button
                            drag
                            dragConstraints={centerRef}
                            dragElastic={0.05}
                            dragMomentum={false}
                            whileDrag={{ scale: 1.05 }}
                            initial={{ opacity: 0 }}
                            animate={ready ? { opacity: 1 } : {}}
                            transition={{ delay: 0.8, duration: 0.6 }}
                            className="group pointer-events-auto relative mt-8 h-12 min-w-[200px] cursor-grab overflow-hidden text-[13px] font-semibold uppercase tracking-[0.15em] text-white active:cursor-grabbing lg:mt-12 lg:h-[60px] lg:min-w-[260px] lg:text-[15px]"
                            style={{ backgroundColor: ACCENT, perspective: 400 }}
                        >
                            <span className="absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out group-hover:opacity-0 group-hover:[transform:translateY(-100%)_rotateX(-90deg)]">
                                BOOK A TESTRIDE
                            </span>
                            <span className="absolute inset-0 flex items-center justify-center opacity-0 [transform:translateY(100%)_rotateX(90deg)] transition-all duration-500 ease-out group-hover:opacity-100 group-hover:[transform:translateY(0%)_rotateX(0deg)]">
                                LET&apos;S GO!
                            </span>
                        </motion.button>
                    </div>

                    {/* Right: scroll-synced model navigator */}
                    <motion.div
                        initial={{ x: 100, opacity: 0 }}
                        animate={ready ? { x: 0, opacity: 1 } : {}}
                        transition={{ delay: 1.0, duration: 0.8, ease: "easeOut" }}
                        className={`transition-all duration-500 lg:col-span-5 ${
                            shouldHide
                                ? "pointer-events-none scale-95 opacity-0"
                                : "pointer-events-auto scale-100 opacity-100"
                        }`}
                    >
                        <div className="flex flex-col items-start lg:items-end">
                            <span className="mb-4 text-xs uppercase tracking-[0.2em] text-white/50">
                                SELECT MODEL:
                            </span>
                            <div className="flex flex-row flex-wrap gap-x-6 gap-y-2 lg:flex-col lg:items-end lg:gap-y-4">
                                {MODEL_SECTIONS.map((sectionItem, index) => {
                                    const isActive = index === activeModel;
                                    return (
                                        <button
                                            key={sectionItem.label}
                                            onClick={() =>
                                                scrollToPercent(sectionItem.percent)
                                            }
                                            className={`flex items-center gap-3 text-[16px] uppercase transition-all duration-300 sm:text-[20px] lg:text-[24px] ${
                                                isActive
                                                    ? "scale-105 font-medium text-white"
                                                    : "text-white/30 hover:text-white/60"
                                            }`}
                                        >
                                            {sectionItem.label}
                                            <span
                                                className={`hidden h-6 w-[3px] transition-colors duration-300 lg:block ${
                                                    isActive ? "" : "bg-transparent"
                                                }`}
                                                style={
                                                    isActive
                                                        ? { backgroundColor: ACCENT }
                                                        : undefined
                                                }
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ---- 5. Bottom footer ---- */}
                <motion.footer
                    initial={{ y: 50, opacity: 0 }}
                    animate={ready ? { y: 0, opacity: 1 } : {}}
                    transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
                    className="relative z-10 bg-gradient-to-t from-black/60 to-transparent px-6 pb-6 pt-12 md:px-[64px]"
                >
                    <div
                        className={`mx-auto flex max-w-[1096px] items-center justify-center gap-6 transition-all duration-500 md:gap-12 lg:gap-[96px] ${
                            shouldHideLate
                                ? "pointer-events-none scale-95 opacity-0"
                                : "pointer-events-auto scale-100 opacity-100"
                        }`}
                    >
                        <SpecItem
                            label="Capacity:"
                            value={`${capacity.toLocaleString("en-US")}CC`}
                        />
                        <div className="hidden h-8 w-[1px] bg-white/15 sm:block md:h-12" />
                        <SpecItem label="Engine:" value="V-Twin" />
                        <div className="hidden h-8 w-[1px] bg-white/15 sm:block md:h-12" />
                        <SpecItem label="Top speed:" value={`${topSpeed} mph`} />
                    </div>

                    {/* Expanding mute pill (md+) */}
                    <div
                        className={`absolute bottom-6 right-6 hidden transition-all duration-500 md:right-[64px] md:block ${
                            shouldHide
                                ? "pointer-events-none scale-95 opacity-0"
                                : "pointer-events-auto scale-100 opacity-100"
                        }`}
                    >
                        <button
                            aria-label={soundOn ? "Mute sound" : "Play sound"}
                            onClick={toggleSound}
                            className="group flex items-center rounded-full border border-white/15 bg-black/40 p-3 backdrop-blur-sm transition-colors hover:bg-black/60"
                        >
                            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                            <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs uppercase tracking-[0.15em] text-white/80 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[120px]">
                                {soundOn ? "Mute sound" : "Play sound"}
                            </span>
                        </button>
                    </div>
                </motion.footer>
            </div>
        </section>
    );
}
