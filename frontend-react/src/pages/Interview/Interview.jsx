import { usePage } from "../../hooks/usePage.js";
import css from "./Interview.css?inline";
import setupPage from "./Interview.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function Interview() {
  usePage({
    title: "AI Mock Interview | VentrixCarros",
    description: "Practice AI-powered mock interviews with VentrixCarros.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // Job seekers already get the fixed top bar from SeekerSidebar.
  const isSeeker = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      {" "}
      <header className="site-header" hidden={isSeeker}>
        {" "}
        <div className="container navbar">
          {" "}
          <a href="/" className="logo" aria-label="VentrixCarros Home">
            {" "}
            <img
              src="/logo.png"
              alt="VentrixCarros Logo"
              className="logo-image"
            />{" "}
          </a>{" "}
          <div className="header-actions">
            {" "}
            <BackToDashboard className="back-link" homeLabel="← Home" />{" "}
            <a href="/dashboard" className="dashboard-button">
              {" "}
              Dashboard{" "}
            </a>{" "}
            <a
              href="/profile"
              className="profile-icon"
              aria-label="Open profile"
              title="Profile"
            >
              {" "}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {" "}
                <circle cx="12" cy="8" r="4"></circle>{" "}
                <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>{" "}
              </svg>{" "}
            </a>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <section className="page-hero">
        {" "}
        <div className="container">
          {" "}
          <p className="eyebrow">AI career tool</p>{" "}
          <h1>
            {" "}
            Practice with confidence. <span>Perform at your best.</span>{" "}
          </h1>{" "}
          <p>
            {" "}
            Practice realistic role-specific questions and receive structured
            feedback to improve your interview performance.{" "}
          </p>{" "}
        </div>{" "}
      </section>{" "}
      <main className="interview-main">
        {" "}
        <div className="container">
          {" "}
          <div className="interview-layout">
            {" "}
            <section className="panel">
              {" "}
              <div className="panel-heading">
                {" "}
                <h2>Set up your interview</h2>{" "}
                <p> Choose a role and interview type to begin. </p>{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="roleSelect"> Target role </label>{" "}
                <select id="roleSelect">
                  <option value="Frontend Developer">
                    {" "}
                    Frontend Developer{" "}
                  </option>

                  <option value="React Developer"> React Developer </option>

                  <option value="UI Developer"> UI Developer </option>

                  <option value="Product Designer"> Product Designer </option>

                  <option value="Data Analyst"> Data Analyst </option>
                </select>{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label> Interview type </label>{" "}
                <div className="interview-options">
                  {" "}
                  <button
                    type="button"
                    className="option-button selected"
                    data-interview-type="Technical"
                  >
                    {" "}
                    Technical{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="option-button"
                    data-interview-type="Behavioral"
                  >
                    {" "}
                    Behavioral{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="option-button"
                    data-interview-type="Mixed"
                  >
                    {" "}
                    Mixed{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="option-button"
                    data-interview-type="Company"
                  >
                    {" "}
                    Company-specific{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="jobDescription">
                  {" "}
                  Optional job description{" "}
                </label>{" "}
                <textarea
                  id="jobDescription"
                  placeholder="Paste the job description to receive more relevant questions..."
                />{" "}
              </div>{" "}
              <button
                type="button"
                className="start-button"
                id="startInterview"
              >
                {" "}
                Start mock interview{" "}
              </button>{" "}
            </section>{" "}
            <section className="panel interview-panel">
              {" "}
              <div className="interview-empty" id="interviewEmpty">
                {" "}
                <div className="empty-icon">◉</div>{" "}
                <h3>Your interview session will appear here</h3>{" "}
                <p>
                  {" "}
                  Choose your target role and interview type, then start your
                  personalized practice session.{" "}
                </p>{" "}
              </div>{" "}
              <div className="interview-session" id="interviewSession">
                {" "}
                <div className="session-header">
                  {" "}
                  <div>
                    {" "}
                    <p className="session-label" id="sessionLabel">
                      {" "}
                      Frontend Developer · Technical{" "}
                    </p>{" "}
                    <div className="progress-track">
                      {" "}
                      <span id="questionProgress"></span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="timer">
                    {" "}
                    ◷ <span id="timer">05:00</span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="question-card">
                  {" "}
                  <small id="questionNumber"> Question 1 of 5 </small>{" "}
                  <h2 id="questionText">
                    {" "}
                    Tell me about yourself and your frontend development
                    experience.{" "}
                  </h2>{" "}
                  <label className="answer-label" htmlFor="answerBox">
                    {" "}
                    Your answer{" "}
                  </label>{" "}
                  <textarea
                    className="answer-box"
                    id="answerBox"
                    placeholder="Type your answer here..."
                  />{" "}
                  <div className="answer-actions">
                    {" "}
                    <button
                      type="button"
                      className="secondary-button"
                      id="skipQuestion"
                    >
                      {" "}
                      Skip question{" "}
                    </button>{" "}
                    <button
                      type="button"
                      className="next-button"
                      id="submitAnswer"
                    >
                      {" "}
                      Submit answer{" "}
                    </button>{" "}
                  </div>{" "}
                  <div className="feedback-card" id="feedbackCard">
                    {" "}
                    <strong>AI feedback:</strong>{" "}
                    <span id="feedbackText">
                      {" "}
                      Your answer should include a specific project example and
                      measurable results.{" "}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="final-result" id="finalResult">
                {" "}
                <div className="final-score">
                  {" "}
                  <strong id="finalScore">82</strong>{" "}
                  <span>out of 100</span>{" "}
                </div>{" "}
                <h2>Good interview performance</h2>{" "}
                <p>
                  {" "}
                  You communicated your ideas clearly. Add more measurable
                  examples and explain your technical decisions in greater
                  detail.{" "}
                </p>{" "}
                <button
                  type="button"
                  className="restart-button"
                  id="restartInterview"
                >
                  {" "}
                  Practice again{" "}
                </button>{" "}
              </div>{" "}
            </section>{" "}
          </div>{" "}
          <section
            className="history-section panel"
            aria-labelledby="historyHeading"
          >
            {" "}
            <div className="panel-heading">
              {" "}
              <h2 id="historyHeading">Your interview history</h2>{" "}
              <p>Review reports from your previous practice sessions.</p>{" "}
            </div>{" "}
            <div
              id="interviewHistoryList"
              className="history-list"
              aria-live="polite"
            >
              Loading interview history...
            </div>{" "}
          </section>{" "}
          <section className="tips-section">
            {" "}
            <div className="panel-heading">
              {" "}
              <div>
                {" "}
                <h2>Interview preparation tips</h2>{" "}
                <p>
                  {" "}
                  Use these techniques to make your answers stronger.{" "}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="tips-grid">
              {" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">✓</div> <h3>Use the STAR method</h3>{" "}
                <p>
                  {" "}
                  Structure behavioral answers around the situation, task,
                  action, and result.{" "}
                </p>{" "}
              </article>{" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">▤</div>{" "}
                <h3>Give specific examples</h3>{" "}
                <p>
                  {" "}
                  Describe a real project and explain your contribution,
                  decisions, and outcome.{" "}
                </p>{" "}
              </article>{" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">↗</div> <h3>Explain your impact</h3>{" "}
                <p>
                  {" "}
                  Whenever possible, include numbers such as performance gains,
                  time saved, or users supported.{" "}
                </p>{" "}
              </article>{" "}
            </div>{" "}
          </section>{" "}
        </div>{" "}
      </main>{" "}
    </>
  );
}
