import { usePage } from "../../hooks/usePage.js";
import css from "./Jobs.css?inline";
import setupPage from "./Jobs.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";

export default function Jobs() {
  usePage({
    title: "Find Jobs | VentrixCarros",
    description: "Find real jobs and internships on VentrixCarros.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  return (
    <>
      {" "}
      <header className="site-header">
        {" "}
        <div className="container navbar">
          {" "}
          <a href="/" aria-label="VentrixCarros Home">
            <img src="/logo.png" alt="VentrixCarros Logo" className="logo-image" />
          </a>{" "}
          <nav className="header-actions">
            {" "}
            <BackToDashboard className="header-link" homeLabel="Home" />{" "}
            <a href="/dashboard" className="dashboard-button">
              Dashboard
            </a>{" "}
            <a href="/profile" className="profile-icon" aria-label="Open profile" title="Profile">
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
                <circle cx="12" cy="8" r="4"></circle>
                <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>{" "}
              </svg>{" "}
            </a>{" "}
          </nav>{" "}
        </div>{" "}
      </header>{" "}
      <section className="jobs-hero">
        {" "}
        <div className="container">
          {" "}
          <h1>
            Find work that fits your <span>future.</span>
          </h1>{" "}
          <p>Search jobs and internships published by companies on VentrixCarros.</p>{" "}
          <form className="search-form" id="searchForm">
            {" "}
            <label className="search-field">
              <span>⌕</span>
              <input
                type="search"
                id="keywordInput"
                placeholder="Job title, skill, or keyword"
                aria-label="Search by job title or keyword"
              />
            </label>{" "}
            <label className="search-field">
              <span>⌖</span>
              <input
                type="text"
                id="locationInput"
                placeholder="City or remote"
                aria-label="Search by location"
              />
            </label>{" "}
            <button type="submit" className="search-button">
              Search jobs
            </button>{" "}
          </form>{" "}
        </div>{" "}
      </section>{" "}
      <main className="jobs-main">
        {" "}
        <div className="container">
          {" "}
          <button type="button" className="mobile-filter-button" id="mobileFilterButton">
            Show filters
          </button>{" "}
          <div className="jobs-layout">
            {" "}
            <aside className="filters-card" id="filtersCard">
              {" "}
              <div className="filters-heading">
                <h2>Filter jobs</h2>
                <button type="button" className="clear-filters" id="clearFilters">
                  Clear all
                </button>
              </div>{" "}
              <div className="filter-group">
                {" "}
                <h3>Job type</h3>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Full-time" data-filter="type" /> Full-time
                </label>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Part-time" data-filter="type" /> Part-time
                </label>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Internship" data-filter="type" /> Internship
                </label>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Contract" data-filter="type" /> Contract
                </label>{" "}
              </div>{" "}
              <div className="filter-group">
                {" "}
                <h3>Work style</h3>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Remote" data-filter="work" /> Remote
                </label>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Hybrid" data-filter="work" /> Hybrid
                </label>{" "}
                <label className="filter-option">
                  <input type="checkbox" value="Onsite" data-filter="work" /> Onsite
                </label>{" "}
              </div>{" "}
            </aside>{" "}
            <section className="results-section">
              {" "}
              <div className="results-heading">
                {" "}
                <div>
                  <h2>Available jobs</h2>
                  <p className="results-count" id="resultsCount">
                    Loading opportunities...
                  </p>
                </div>{" "}
                <select className="sort-select" id="sortSelect" aria-label="Sort jobs">
                  <option value="match">Best match for you</option>

                  <option value="recommended">Default order</option>

                  <option value="recent">Most recent</option>

                  <option value="salary">Highest salary</option>
                </select>{" "}
              </div>{" "}
              <div className="job-list" id="jobList" aria-live="polite">
                {" "}
                <div className="state-box">Loading available jobs...</div>{" "}
              </div>{" "}
              <div className="state-box" id="noResults" hidden>
                {" "}
                <h3>No jobs available</h3>{" "}
                <p>There are currently no jobs available. Please check again later.</p>{" "}
              </div>{" "}
              <div className="state-box" id="loadError" hidden>
                {" "}
                <h3>Unable to load jobs</h3>{" "}
                <p id="loadErrorMessage">Please check your backend connection and try again.</p>{" "}
                <button type="button" className="view-job-button" id="retryButton">
                  Try again
                </button>{" "}
              </div>{" "}
            </section>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </>
  );
}
