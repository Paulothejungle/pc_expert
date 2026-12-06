
import {
  Monitor,
  Cpu,
  Search,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Zap
} from "lucide-react";

function Home() {
  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-badge">
            <Zap size={15} />
            SMART PC DIAGNOSTIC SYSTEM
          </div>

          <h1>
            Your PC Problems,
            <br />
            <span>Solved Smarter.</span>
          </h1>

          <p>
            Identify computer problems easily with PC Expert.
            Get accurate diagnostic assistance and practical
            solutions without complicated technical knowledge.
          </p>

          <div className="hero-actions">
            <a href="/login" className="primary-button">
              Start Diagnosis <ArrowRight size={18} />
            </a>

            <a href="#how-it-works" className="secondary-button">
              Learn More
            </a>
          </div>

          <div className="hero-trust">
            <CheckCircle2 size={17} />
            <span>Simple, smart, and accessible for everyone</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow"></div>

          <div className="computer-card">
            <div className="computer-top">
              <span>PC EXPERT SYSTEM</span>
              <span className="status-dot">● ONLINE</span>
            </div>

            <div className="computer-icon">
              <Monitor size={95} strokeWidth={1.2} />
            </div>

            <div className="scan-line"></div>

            <div className="scan-info">
              <div>
                <span className="scan-label">SYSTEM STATUS</span>
                <h3>Ready to Diagnose</h3>
              </div>
              <ShieldCheck size={30} color="#3B82F6" />
            </div>

            <div className="scan-progress">
              <span></span>
            </div>

            <div className="computer-footer">
              <span>Smart Diagnosis</span>
              <span>PC Expert v1.0</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-label">OUR FEATURES</span>
          <h2>Everything You Need to Diagnose</h2>
          <p>
            Discover a smarter way to understand and solve
            your computer problems.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Search size={27} />
            </div>
            <h3>Smart Diagnosis</h3>
            <p>
              Identify possible computer problems based
              on symptoms you experience.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Cpu size={27} />
            </div>
            <h3>Expert Knowledge</h3>
            <p>
              Get diagnostic assistance powered by
              an expert knowledge base.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <MessageCircle size={27} />
            </div>
            <h3>AI Consultation</h3>
            <p>
              Get additional assistance through
              an interactive consultation feature.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-label">HOW IT WORKS</span>
          <h2>Three Simple Steps</h2>
          <p>
            Diagnosing your computer problems has never
            been easier.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <h3>Select Symptoms</h3>
            <p>
              Choose the symptoms that match the
              problems on your computer.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>
            <h3>System Analysis</h3>
            <p>
              PC Expert analyzes your selected symptoms
              using its expert knowledge base.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>
            <h3>Get Solutions</h3>
            <p>
              Discover possible causes and recommended
              solutions for your computer.
            </p>
          </div>
        </div>

        <div className="cta-box">
          <div>
            <h2>Ready to Diagnose Your PC?</h2>
            <p>
              Start identifying your computer problems today.
            </p>
          </div>

          <a href="/login" className="primary-button">
            Get Started <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="/" className="nav-logo">
          <div className="logo-icon">
            <Monitor size={20} />
          </div>
          <span>PC<span className="blue-text">Expert</span></span>
        </a>

        <p>
          Smart Computer Diagnostic System.
          Making computer troubleshooting easier for everyone.
        </p>

        <span className="copyright">
          © 2026 PC Expert. All rights reserved.
        </span>
      </footer>

    </div>
  );
}

export default Home;
