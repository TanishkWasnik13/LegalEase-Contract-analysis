import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getHomeRoute } from '../utils/helpers';
import { BsSun, BsMoon } from 'react-icons/bs';
import {
  HiOutlineShieldCheck,
  HiOutlineLightningBolt,
  HiOutlineSearch,
  HiOutlineExclamation,
  HiOutlineScale,
  HiOutlineChat,
  HiArrowRight,
  HiOutlineCloudUpload,
  HiOutlineChartBar,
  HiOutlineDocumentSearch,
} from 'react-icons/hi';
import '../styles/landing.css';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate(getHomeRoute(user?.role));
  }, [isAuthenticated, navigate, user?.role]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const goToAuth = () => navigate('/auth');

  const features = [
    {
      icon: HiOutlineShieldCheck,
      iconClass: 'feature-icon-purple',
      title: 'Risk Detection Engine',
      description: 'Automatically identify high-risk clauses using ML classification and rule-based heuristics. Get a clear risk breakdown.',
    },
    {
      icon: HiOutlineLightningBolt,
      iconClass: 'feature-icon-blue',
      title: 'AI Contract Editor',
      description: 'Get real-time editing suggestions, safer alternatives, and missing clause recommendations as you review.',
    },
    {
      icon: HiOutlineSearch,
      iconClass: 'feature-icon-green',
      title: 'Semantic Q&A + RAG',
      description: 'Ask questions about your contract and get accurate, source-cited answers powered by RAG and vector search.',
    },
    {
      icon: HiOutlineExclamation,
      iconClass: 'feature-icon-red',
      title: 'Hidden Trap & Risk Simulation',
      description: 'Detect auto-renewal traps, simulate what-if scenarios, and predict financial consequences.',
    },
    {
      icon: HiOutlineScale,
      iconClass: 'feature-icon-orange',
      title: 'Legal Advisor Integration',
      description: 'Connect with verified legal professionals when AI flags high-risk contracts. Human + AI hybrid system.',
    },
    {
      icon: HiOutlineChat,
      iconClass: 'feature-icon-teal',
      title: 'Knowledge Graph & Gap Detection',
      description: 'Visualize clause relationships, identify missing protections, and get personalized risk analysis.',
    },
  ];

  return (
    <div className="landing" id="landing-page">
      <header className={`landing-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="landing-nav-inner">
          <a href="/" className="landing-logo">
            <div className="landing-logo-icon">LE</div>
            <span>LegalEase</span>
          </a>
          <div className="landing-nav-actions">
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <BsSun /> : <BsMoon />}
            </button>
            <button className="btn btn-primary" onClick={goToAuth} id="login-btn">
              Get Started
            </button>
          </div>
        </div>
      </header>

      <section className="hero" id="hero-section">
        <div className="hero-bg">
          <div className="hero-gradient-1" />
          <div className="hero-gradient-2" />
          <div className="hero-gradient-3" />
          <div className="hero-grid" />
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <motion.div variants={fadeInUp} className="hero-badge">
            <span className="hero-badge-dot" />
            AI-Powered Contract Intelligence
          </motion.div>

          <motion.h1 variants={fadeInUp}>
            Understand Every Clause.{' '}
            <span className="text-gradient">Eliminate Every Risk.</span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="hero-description">
            Upload any legal contract and get instant AI-powered analysis - risk scoring,
            plain-language explanations, hidden trap detection, and intelligent Q&A.
          </motion.p>

          <motion.div variants={fadeInUp} className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={goToAuth} id="hero-cta-btn">
              Start Analyzing Free
              <HiArrowRight />
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              See How It Works
            </button>
          </motion.div>

          <motion.div variants={fadeInUp} className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-value">10K+</div>
              <div className="hero-stat-label">Contracts Analyzed</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">98.5%</div>
              <div className="hero-stat-label">Detection Accuracy</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">2.3s</div>
              <div className="hero-stat-label">Avg Analysis Time</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">500+</div>
              <div className="hero-stat-label">Risk Patterns</div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <section className="features-section" id="features-section">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label">Features</div>
          <h2>Everything You Need to Review Contracts Confidently</h2>
          <p>Powered by transformer models, NLP pipelines, and intelligent heuristics built for legal document analysis.</p>
        </motion.div>

        <motion.div
          className="features-grid"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card card-glass card-glass-hover"
              variants={fadeInUp}
              transition={{ duration: 0.5 }}
            >
              <div className={`feature-icon ${feature.iconClass}`}>
                <feature.icon />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="how-it-works" id="how-it-works">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label">Workflow</div>
          <h2>Three Simple Steps</h2>
          <p>From upload to insights in seconds.</p>
        </motion.div>

        <motion.div
          className="steps-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
        >
          {[
            { num: 1, icon: HiOutlineCloudUpload, title: 'Upload Contract', desc: 'Drag & drop your PDF or DOCX file. We support all standard contract formats.' },
            { num: 2, icon: HiOutlineDocumentSearch, title: 'AI Analysis', desc: 'Our ML pipeline segments, classifies, and scores every clause automatically.' },
            { num: 3, icon: HiOutlineChartBar, title: 'Review Results', desc: 'Get a risk score, plain-language explanations, and chat with your contract.' },
          ].map((step, index) => (
            <motion.div key={index} className="step-card" variants={fadeInUp}>
              {index < 2 && <div className="step-connector" />}
              <div className="step-number">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="cta-section">
        <motion.div
          className="cta-card"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <h2>Ready to Decode Your Contracts?</h2>
          <p>Start analyzing for free. No credit card required.</p>
          <button className="btn btn-primary btn-lg" onClick={goToAuth} id="cta-final-btn">
            Get Started Now
            <HiArrowRight />
          </button>
        </motion.div>
      </section>

      <footer className="landing-footer">
        <p>© 2024 LegalEase. AI-Powered Contract Intelligence. Built with care and machine learning.</p>
      </footer>
    </div>
  );
}
