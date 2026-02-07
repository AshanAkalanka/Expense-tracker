import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./Home.css";

export default function Home() {
    const navigate = useNavigate();

    const features = [
        { icon: "fas fa-wallet", title: "Track expenses", desc: "Record daily spending with categories." },
        { icon: "fas fa-chart-line", title: "Simple insights", desc: "See trends and monthly summaries." },
        { icon: "fas fa-bell", title: "Budget alerts", desc: "Get notified before you overspend." },
    ];

    const [isScrolled, setIsScrolled] = useState(false);
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            const sc = window.scrollY > 10;
            setIsScrolled(sc);
            setShowTop(window.scrollY > 300);
        };

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // animations
    const fadeUp = {
        hidden: { opacity: 0, y: 18 },
        show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
    };

    const stagger = {
        hidden: {},
        show: { transition: { staggerChildren: 0.12 } },
    };

    const softPop = {
        hidden: { opacity: 0, scale: 0.96, y: 10 },
        show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
    };

    return (
        <div className="home" id="top">
            {/* ✅ Separate Fixed Header */}
            <motion.header
                className={`header headerFixed ${isScrolled ? "headerGlass" : ""}`}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
            >
                <div className="headerInner">
                    <Link to="/" className="brand">
                        <motion.img
                            src="/logo.png"
                            alt="Expense Tracker Logo"
                            className="brandLogo"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                        />
                        <span className="brandText">ExpenseTracker</span>
                    </Link>

                    <nav className="nav">
                        <a href="#top" className="navLink">Home</a>
                        <a href="#features" className="navLink">Features</a>
                        <a href="#about" className="navLink">About</a>
                        <a href="#contact" className="navLink">Contact</a>
                    </nav>
                </div>
            </motion.header>

            {/* ✅ Page Content */}
            <div className="wrap">
                <main className="hero">
                    <motion.h1 className="title" variants={fadeUp} initial="hidden" animate="show">
                        Expense Tracker
                    </motion.h1>

                    <motion.p
                        className="subtitle"
                        variants={fadeUp}
                        initial="hidden"
                        animate="show"
                        transition={{ delay: 0.08, duration: 0.6, ease: "easeOut" }}
                    >
                        Track spending, stay on budget, and understand your money with a clean and simple dashboard.
                    </motion.p>

                    <motion.div className="buttons" initial="hidden" animate="show" variants={stagger}>
                        <motion.button
                            className="btn primary"
                            onClick={() => navigate("/login")}
                            variants={softPop}
                            whileHover={{ y: -2, transition: { duration: 0.15 } }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <i className="fas fa-sign-in-alt" /> Login
                        </motion.button>

                        <motion.button
                            className="btn outline"
                            onClick={() => navigate("/register")}
                            variants={softPop}
                            whileHover={{ y: -2, transition: { duration: 0.15 } }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <i className="fas fa-user-plus" /> Register
                        </motion.button>
                    </motion.div>

                    {/* Features */}
                    <motion.section
                        id="features"
                        className="features"
                        variants={stagger}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.25 }}
                    >
                        {features.map((f, i) => (
                            <motion.div
                                className="card"
                                key={i}
                                variants={softPop}
                                whileHover={{ y: -6, transition: { duration: 0.18 } }}
                            >
                                <div className="icon">
                                    <i className={f.icon} />
                                </div>
                                <h3 className="cardTitle">{f.title}</h3>
                                <p className="cardDesc">{f.desc}</p>
                            </motion.div>
                        ))}
                    </motion.section>

                    {/* ABOUT */}
                    <motion.section
                        id="about"
                        className="section"
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.18 }}
                        variants={stagger}
                    >
                        <motion.div className="sectionHead" variants={fadeUp}>
                            <h2 className="sectionTitle">About</h2>
                            <p className="sectionSub">
                                ExpenseTracker helps you record expenses quickly, understand spending habits,
                                and improve budgeting without complex steps.
                            </p>
                        </motion.div>

                        <div className="aboutRow">
                            <motion.div className="aboutTextBlock" variants={fadeUp}>
                                <h3 className="aboutMiniTitle">Simple. Fast. Clear.</h3>
                                <p className="aboutPara">
                                    This application is designed to make expense tracking easy for students and
                                    everyday users. You can add expenses, categorize them, and view summaries to
                                    understand where your money goes.
                                </p>

                                <motion.div className="aboutPoints" variants={stagger}>
                                    {[
                                        {
                                            title: "Quick expense recording",
                                            desc: "Add expenses in seconds with category and date.",
                                        },
                                        {
                                            title: "Clear insights",
                                            desc: "Understand trends and improve spending decisions.",
                                        },
                                        {
                                            title: "Better budgeting",
                                            desc: "Track monthly spending and reduce wasteful costs.",
                                        },
                                    ].map((p, idx) => (
                                        <motion.div className="point" variants={softPop} key={idx}>
                                            <span className="pointDot"><i className="fas fa-check" /></span>
                                            <div>
                                                <div className="pointTitle">{p.title}</div>
                                                <div className="pointDesc">{p.desc}</div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            </motion.div>

                            <motion.div className="aboutMedia" variants={stagger}>
                                <motion.img
                                    className="aboutImg"
                                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80"
                                    alt="Budget planning"
                                    variants={softPop}
                                    whileHover={{ scale: 1.02 }}
                                    transition={{ duration: 0.2 }}
                                />
                                <motion.img
                                    className="aboutImg"
                                    src="https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=1200&q=80"
                                    alt="Expense tracking"
                                    variants={softPop}
                                    whileHover={{ scale: 1.02 }}
                                    transition={{ duration: 0.2 }}
                                />
                            </motion.div>
                        </div>

                        <motion.div className="aboutStrip" variants={fadeUp}>
                            <div className="stripItem">
                                <span className="stripNum">01</span>
                                <span className="stripText">Add Expenses</span>
                            </div>
                            <span className="stripLine" />
                            <div className="stripItem">
                                <span className="stripNum">02</span>
                                <span className="stripText">View Summary</span>
                            </div>
                            <span className="stripLine" />
                            <div className="stripItem">
                                <span className="stripNum">03</span>
                                <span className="stripText">Improve Budget</span>
                            </div>
                        </motion.div>
                    </motion.section>

                    {/* CONTACT */}
                    <motion.section
                        id="contact"
                        className="section"
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.18 }}
                        variants={stagger}
                    >
                        <motion.div className="sectionHead" variants={fadeUp}>
                            <h2 className="sectionTitle">Contact</h2>
                            <p className="sectionSub">
                                Need help or want to share a suggestion? Reach us using the details below.
                            </p>
                        </motion.div>

                        <motion.div className="contactPanel" variants={fadeUp}>
                            <div className="contactLeft">
                                <motion.div className="contactLine" variants={softPop}>
                                    <span className="contactIcon"><i className="fas fa-envelope" /></span>
                                    <div className="contactText">
                                        <div className="contactLabel">Email</div>
                                        <div className="contactValue">support@expensetracker.com</div>
                                    </div>
                                </motion.div>

                                <motion.div className="contactLine singleLine" variants={softPop}>
                                    <span className="contactIcon"><i className="fas fa-phone" /></span>
                                    <span className="contactInlineText">+94 71 234 5678</span>
                                </motion.div>

                                <motion.div className="contactLine singleLine" variants={softPop}>
                                    <span className="contactIcon"><i className="fas fa-map-marker-alt" /></span>
                                    <span className="contactInlineText">Sri Lanka</span>
                                </motion.div>
                            </div>

                            <div className="contactRight">
                                <p className="socialTitle">Connect with us</p>

                                <motion.div className="socialRow" variants={stagger}>
                                    {[
                                        { label: "GitHub", icon: "fab fa-github",  url: "https://github.com/",},
                                        { label: "LinkedIn", icon: "fab fa-linkedin-in", url: "https://linkedin.com/",},
                                        { label: "Instagram", icon: "fab fa-instagram", url: "https://instagram.com/",},
                                        { label: "Facebook", icon: "fab fa-facebook-f", url: "https://facebook.com/",},
                                    ].map((s, idx) => (
                                        <motion.a
                                            key={idx}
                                            className="socialBtn"
                                            href={s.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={s.label}
                                            variants={softPop}
                                            whileHover={{ y: -3, transition: { duration: 0.15 } }}
                                            whileTap={{ scale: 0.96 }}
                                        >
                                            <i className={s.icon} />
                                        </motion.a>
                                    ))}
                                </motion.div>

                                <p className="socialHint">Follow us for updates and new features.</p>
                            </div>
                        </motion.div>
                    </motion.section>
                </main>

                {/* Footer */}
                <motion.footer
                    className="footer"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <span>© {new Date().getFullYear()} ExpenseTracker</span>
                    <span className="dot">•</span>
                    <span className="muted">support@expensetracker.com</span>
                </motion.footer>
            </div>

            {/* Back to Top */}
            {showTop && (
                <button className="backToTop" onClick={scrollToTop} aria-label="Back to top">
                    <i className="fas fa-arrow-up" />
                </button>
            )}
        </div>
    );
}
