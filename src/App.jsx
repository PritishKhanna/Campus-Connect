import React, { useMemo, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000/api";

const opportunities = [
  {
    id: 1,
    company: "Infosys",
    title: "Frontend Development Intern",
    type: "Internships",
    location: "Pune",
    tags: ["HTML", "CSS", "React"],
    description:
      "Learn frontend development by working with modern web technologies. This is a sample listing for the Campus Connect student project.",
  },
  {
    id: 2,
    company: "Wipro",
    title: "Junior Software Developer",
    type: "Jobs",
    location: "Bangalore",
    tags: ["Java", "Programming"],
    description:
      "Explore software development work and strengthen your programming skills. This is a sample listing, not a verified vacancy.",
  },
  {
    id: 3,
    company: "Microsoft",
    title: "Student Coding Challenge",
    type: "Competitions",
    location: "Online",
    tags: ["Coding", "Problem Solving"],
    description:
      "Take part in a coding challenge and test your problem-solving skills. This is a sample listing for demonstration.",
  },
  {
    id: 4,
    company: "Campus Connect",
    title: "Web Development Hackathon",
    type: "Hackathons",
    location: "Online",
    tags: ["React", "JavaScript"],
    description:
      "Build a small project, collaborate with others and showcase your development skills.",
  },
  {
    id: 5,
    company: "Campus Connect",
    title: "Career Preparation Test",
    type: "Mock Tests",
    location: "Online",
    tags: ["Aptitude", "Reasoning"],
    description:
      "Practise aptitude and reasoning questions as part of your placement preparation.",
  },
  {
    id: 6,
    company: "Campus Connect",
    title: "Career Guidance Session",
    type: "Mentorship",
    location: "Online",
    tags: ["Career", "Guidance"],
    description:
      "Learn about career planning, building skills and preparing for professional opportunities.",
  },
];

const categories = [
  { name: "Internships", icon: "💼", text: "Get experience", color: "blue" },
  { name: "Jobs", icon: "🧳", text: "Start your career", color: "purple" },
  { name: "Competitions", icon: "🏆", text: "Show your skills", color: "yellow" },
  { name: "Mock Tests", icon: "📝", text: "Practise for tests", color: "pink" },
  { name: "Hackathons", icon: "💻", text: "Build something", color: "blue" },
  { name: "Mentorship", icon: "🎓", text: "Learn from others", color: "purple" },
];

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  } catch {
    return null;
  }
}

function App() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [selectedItem, setSelectedItem] = useState(null);

  const [currentUser, setCurrentUser] = useState(readStoredUser);
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactFeedback, setContactFeedback] = useState("");

  const filteredOpportunities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return opportunities.filter((item) => {
      const matchesCategory = activeTab === "All" || item.type === activeTab;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.company.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.tags.some((tag) => tag.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [search, activeTab]);

  function resetAuthMessages() {
    setAuthError("");
    setAuthMessage("");
  }

  function changeAuthMode(signup) {
    setIsSignup(signup);
    setFullName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setRole("student");
    resetAuthMessages();
  }

  async function handleAuth(event) {
    event.preventDefault();
    resetAuthMessages();

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setAuthError("Password must contain at least 8 characters.");
      return;
    }

    if (isSignup) {
      if (!fullName.trim()) {
        setAuthError("Please enter your full name.");
        return;
      }
      if (password !== confirmPassword) {
        setAuthError("The passwords do not match.");
        return;
      }
      if (!["student", "company"].includes(role)) {
        setAuthError("Please choose Student or Company.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const endpoint = isSignup ? "/auth/register" : "/auth/login";
      const body = isSignup
        ? {
            full_name: fullName.trim(),
            email: cleanEmail,
            password,
            role,
          }
        : {
            email: cleanEmail,
            password,
          };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed. Please try again.");
      }

      if (isSignup) {
        setAuthMessage(
          data.message ||
            "Account created. You can log in after your account is approved."
        );
        setIsSignup(false);
        setPassword("");
        setConfirmPassword("");
      } else {
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        if (data.user) {
          localStorage.setItem("currentUser", JSON.stringify(data.user));
          setCurrentUser(data.user);
        }
        setSearch("");
        setActiveTab("All");
      }
    } catch (error) {
      setAuthError(
        error.message ||
          "Could not connect to the server. Make sure the backend is running."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleContactSubmit(event) {
    event.preventDefault();

    const savedMessages = JSON.parse(localStorage.getItem("campusConnectMessages") || "[]");
    savedMessages.push({
      name: contactName.trim(),
      email: contactEmail.trim(),
      message: contactMessage.trim(),
      submittedAt: new Date().toISOString(),
    });
    localStorage.setItem("campusConnectMessages", JSON.stringify(savedMessages));

    setContactFeedback(
      "Your message has been saved in this browser for the project demo. It has not been emailed."
    );
    setContactName("");
    setContactEmail("");
    setContactMessage("");
  }

  function logOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    setPassword("");
    setConfirmPassword("");
    setAuthError("");
    setAuthMessage("");
  }

  function selectCategory(category) {
    setActiveTab(category);
    document.getElementById("opportunities")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  if (!currentUser) {
    return (
      <div className="auth-page">
        <section className="auth-promo">
          <a className="brand" href="#home">
            <span className="brand-icon">CC</span> Campus Connect
          </a>

          <div className="promo-copy">
            <span className="eyebrow">A PLACE TO BEGIN</span>
            <h1>Find opportunities.<br /><span>Build your future.</span></h1>
            <p>
              Discover internships, jobs, competitions and learning
              opportunities in one simple place. Create your profile and take
              the next step in your career.
            </p>
            <div className="promo-points">
              <p>✓ Explore internships and jobs</p>
              <p>✓ Discover competitions and hackathons</p>
              <p>✓ Learn, practise and grow</p>
            </div>
          </div>

          <small>Campus Connect · Front End Engineering-II student project</small>
        </section>

        <section className="auth-area">
          <div className="auth-card">
            <a className="brand auth-mobile-brand" href="#home">
              <span className="brand-icon">CC</span> Campus Connect
            </a>

            <span className="eyebrow">YOUR NEXT STEP STARTS HERE</span>
            <h2>{isSignup ? "Create your account" : "Welcome back"}</h2>
            <p className="auth-subtitle">
              {isSignup
                ? "Join Campus Connect and explore opportunities for students."
                : "Log in to discover internships, jobs and learning opportunities."}
            </p>

            <div className="auth-tabs">
              <button
                type="button"
                className={!isSignup ? "active" : ""}
                onClick={() => changeAuthMode(false)}
              >
                Log in
              </button>
              <button
                type="button"
                className={isSignup ? "active" : ""}
                onClick={() => changeAuthMode(true)}
              >
                Sign up
              </button>
            </div>

            <form className="auth-form" onSubmit={handleAuth}>
              {isSignup && (
                <label>
                  Full name
                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              {isSignup && (
                <label>
                  Account type
                  <select value={role} onChange={(event) => setRole(event.target.value)}>
                    <option value="student">Student</option>
                    <option value="company">Company</option>
                  </select>
                </label>
              )}

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                />
                {isSignup && (
                  <small className="password-hint">
                    Use at least 8 characters. Your backend checks account details.
                  </small>
                )}
              </label>

              {isSignup && (
                <label>
                  Confirm password
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your password again"
                    autoComplete="new-password"
                    required
                  />
                </label>
              )}

              {authError && <p className="auth-feedback error">{authError}</p>}
              {authMessage && <p className="auth-feedback success">{authMessage}</p>}

              <button className="auth-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Please wait..."
                  : isSignup
                    ? "Create account"
                    : "Log in"}
              </button>
            </form>

            <small className="auth-note">
              Student project demo. Accounts are managed by the local Campus Connect
              backend. New registrations may require administrator approval.
            </small>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-icon">CC</span> Campus Connect
          </div>

          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              autoComplete="off"
              aria-label="Search opportunities"
              placeholder="Search internships, jobs, companies, skills..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-search"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}
          </div>

          <div className="header-actions">
            <a className="business-button" href="#business">
              ▣ For Business
            </a>
            <span className="welcome-user">
              {currentUser.full_name || currentUser.email || ""}
            </span>
            <button className="logout-button" onClick={logOut}>
              ⇥ Log out
            </button>
          </div>
        </header>

        <section className="hero" id="home">
          <div>
            <span className="eyebrow">YOUR NEXT STEP STARTS HERE</span>
            <h1>
              Unlock Your <span>Career!</span>
            </h1>
            <p>
              Explore internships, jobs, competitions and hackathons. Find
              something that matches your interests and take your next step.
            </p>
            <a className="primary-button" href="#categories">
              Explore Opportunities →
            </a>
            <small className="hero-note">
              ✦ Learn new skills &nbsp; ✦ Discover opportunities
            </small>
          </div>
          <div className="hero-art">
            <span>CC</span>
            <div>
              <strong>Discover something new</strong>
              <small>Your next opportunity awaits.</small>
            </div>
          </div>
        </section>

        <section className="content-section" id="categories">
          <span className="eyebrow">EXPLORE YOUR OPTIONS</span>
          <h2>Find your next opportunity</h2>
          <div className="category-grid">
            {categories.map((item) => (
              <button
                key={item.name}
                className={`category-card ${item.color}`}
                onClick={() => selectCategory(item.name)}
              >
                <strong>{item.name}</strong>
                <span>{item.icon}</span>
                <small>{item.text}</small>
                <b>Explore →</b>
              </button>
            ))}
          </div>
        </section>

        <section className="content-section" id="opportunities">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">HANDPICKED FOR STUDENTS</span>
              <h2>Featured Opportunities</h2>
              <p>Find a project, role or challenge to explore.</p>
            </div>
            <button
              className="view-all"
              onClick={() => {
                setActiveTab("All");
                setSearch("");
              }}
            >
              View all ↻
            </button>
          </div>

          <div className="filters">
            {[
              "All",
              "Internships",
              "Jobs",
              "Competitions",
              "Hackathons",
              "Mentorship",
              "Mock Tests",
            ].map((tab) => (
              <button
                key={tab}
                className={activeTab === tab ? "filter active" : "filter"}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="opportunity-grid">
            {filteredOpportunities.map((item) => (
              <article className="opportunity-card" key={item.id}>
                <div className="card-top">
                  <span className="company-initial">{item.company.charAt(0)}</span>
                  <span className="type-label">{item.type}</span>
                </div>
                <p className="company-name">{item.company}</p>
                <h3>{item.title}</h3>
                <p className="location">⌖ {item.location}</p>
                <div className="tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <button
                  className="details-button"
                  onClick={() => setSelectedItem(item)}
                >
                  View Details →
                </button>
              </article>
            ))}

            {filteredOpportunities.length === 0 && (
              <div className="no-results">
                <strong>No matching opportunities found.</strong>
                <p>Try another keyword or category.</p>
                <button
                  className="details-button"
                  onClick={() => {
                    setSearch("");
                    setActiveTab("All");
                  }}
                >
                  Clear search and filters
                </button>
              </div>
            )}
          </div>

          <small className="demo-note">
            Sample listings for this student project; these are not verified
            live vacancies.
          </small>
        </section>

        <section className="content-section partners" id="partners">
          <span className="eyebrow">COMPANIES TO EXPLORE</span>
          <h2>Our Trusted Partners</h2>
          <p>Explore these companies and learn more about their work.</p>
          <div className="partner-row">
            <a href="https://www.wipro.com/" target="_blank" rel="noreferrer">
              <img src="https://cdn.simpleicons.org/wipro" alt="Wipro" />
              <b>Wipro ↗</b>
            </a>
            <a href="https://www.infosys.com/" target="_blank" rel="noreferrer">
              <img src="https://cdn.simpleicons.org/infosys" alt="Infosys" />
              <b>Infosys ↗</b>
            </a>
            <a href="https://www.tata.com/" target="_blank" rel="noreferrer">
              <img src="https://cdn.simpleicons.org/tata" alt="Tata" />
              <b>Tata ↗</b>
            </a>
            <a href="https://www.microsoft.com/" target="_blank" rel="noreferrer">
              <img src="https://cdn.simpleicons.org/microsoft" alt="Microsoft" />
              <b>Microsoft ↗</b>
            </a>
          </div>
          <small className="demo-note">
            Company links only; these are not official partnerships.
          </small>
        </section>

        <section className="business-panel" id="business">
          <div>
            <span className="eyebrow">FOR BUSINESSES & ORGANISERS</span>
            <h2>Have an opportunity to share?</h2>
            <p>
              Contact us to discuss sharing a job, internship or event with
              students.
            </p>
          </div>
          <a className="primary-button" href="#contact">
            Contact Us ↓
          </a>
        </section>

        <section className="contact-section" id="contact">
          <div>
            <span className="eyebrow">GET IN TOUCH</span>
            <h2>Contact Campus Connect</h2>
            <p>Have a question or want to share an opportunity? Send a message using this demo form.</p>
          </div>

          <form className="contact-form" onSubmit={handleContactSubmit}>
            <label>
              Your name
              <input
                type="text"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
                placeholder="Enter your name"
                required
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={contactEmail}
                onChange={(event) => setContactEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Message
              <textarea
                value={contactMessage}
                onChange={(event) => setContactMessage(event.target.value)}
                placeholder="Write your message..."
                rows="4"
                required
              />
            </label>
            <button className="auth-submit" type="submit">Send message</button>
            {contactFeedback && <p className="contact-feedback">{contactFeedback}</p>}
            <small>This is a frontend demonstration. Messages are saved only in this browser; no email is sent.</small>
          </form>
        </section>

        <footer className="site-footer">
          <div className="footer-main">
            <div>
              <a className="brand" href="#home">
                <span className="brand-icon">CC</span> Campus Connect
              </a>
              <p className="footer-copy">
                Connecting students with opportunities, skills and new
                possibilities.
              </p>
              <div className="socials">
                <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
                  in
                </a>
                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                  ◎
                </a>
                <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
                  ▶
                </a>
              </div>
            </div>

            <div className="footer-column">
              <h3>Explore</h3>
              <a href="#categories">Internships</a>
              <a href="#opportunities">Jobs</a>
              <a href="#opportunities">Competitions</a>
              <a href="#opportunities">Hackathons</a>
              <a href="#opportunities">Mentorship</a>
            </div>

            <div className="footer-column">
              <h3>For Students</h3>
              <a href="#opportunities">Featured opportunities</a>
              <a href="#partners">Companies to explore</a>
              <a href="#categories">Explore categories</a>
              <button onClick={logOut}>Switch account</button>
            </div>

            <div className="footer-column">
              <h3>For Business</h3>
              <p>Want to share an opportunity with students?</p>
              <a href="#business">Post an opportunity ↗</a>
              <a href="#contact">Contact us ↗</a>
            </div>
          </div>

          <div className="footer-locations">
            <h3>Jobs by Location</h3>
            <div>
              {["Patiala", "Chandigarh", "Delhi", "Pune", "Bangalore", "Hyderabad"].map(
                (city) => (
                  <a
                    key={city}
                    href={`https://www.google.com/search?q=${encodeURIComponent(
                      `jobs in ${city}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Jobs in {city} ↗
                  </a>
                )
              )}
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © 2026 Campus Connect · Front End Engineering-II student project
            </span>
            <a href="#home">Back to top ↑</a>
          </div>
        </footer>
      </main>

      {selectedItem && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="details-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Opportunity details"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedItem(null)}
              aria-label="Close details"
            >
              ×
            </button>
            <h2>{selectedItem.title}</h2>
            <h3>{selectedItem.company}</h3>
            <p>{selectedItem.description}</p>
            <p>{selectedItem.location}</p>
            <div className="tags">
              {selectedItem.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
