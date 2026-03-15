export default function Landing() {
  return (
    <div style={{
      display: "flex",
      "flex-direction": "column",
      "align-items": "center",
      "justify-content": "center",
      "min-height": "100vh",
      padding: "2rem",
      background: "var(--bg-primary)",
    }}>
      <h1 style={{ "font-size": "2.5rem", "font-weight": "700", "margin-bottom": "0.5rem" }}>
        DSA Tutorial
      </h1>
      <p style={{ color: "var(--text-secondary)", "font-size": "1.1rem", "margin-bottom": "2rem", "text-align": "center", "max-width": "600px" }}>
        Data Structures &amp; Algorithms from first principles.
        25 phases, 115 tutorials. JavaScript + C99 implementations with interactive visualizations.
      </p>
      <a
        href="#/tutorial/what-is-an-algorithm"
        class="btn btn--primary"
        style={{ "font-size": "1rem", padding: "0.75rem 2rem" }}
      >
        Start Learning
      </a>
      <div style={{
        display: "grid",
        "grid-template-columns": "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "1rem",
        "margin-top": "3rem",
        "max-width": "800px",
        width: "100%",
      }}>
        <div class="card">
          <h3 style={{ margin: "0 0 0.5rem", "font-size": "1rem" }}>From Zero to Mastery</h3>
          <p style={{ margin: 0, color: "var(--text-secondary)", "font-size": "0.875rem" }}>
            No prior CS knowledge needed. Built for a 16-year-old learner, progressing from arrays to advanced graph algorithms.
          </p>
        </div>
        <div class="card">
          <h3 style={{ margin: "0 0 0.5rem", "font-size": "1rem" }}>Dual Language</h3>
          <p style={{ margin: 0, color: "var(--text-secondary)", "font-size": "0.875rem" }}>
            Every algorithm in JavaScript and C99. Run code directly in your browser — no setup required.
          </p>
        </div>
        <div class="card">
          <h3 style={{ margin: "0 0 0.5rem", "font-size": "1rem" }}>Visual Learning</h3>
          <p style={{ margin: 0, color: "var(--text-secondary)", "font-size": "0.875rem" }}>
            Step-through visualizations for every algorithm. See arrays sort, trees grow, and graphs traverse.
          </p>
        </div>
      </div>
    </div>
  );
}
