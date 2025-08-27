
const Navbar = ({ currentTab, setCurrentTab }) => {
  return (
    <nav className="nav-container">
      <div className="nav-content">
        <button onClick={() => setCurrentTab("all")} className={`nav-button ${currentTab === "all" ? "active" : ""}`}>
          Historical Data
        </button>
        <button
          onClick={() => setCurrentTab("current")}
          className={`nav-button ${currentTab === "current" ? "active" : ""}`}
        >
          Real-time Monitor
        </button>
      </div>
    </nav>
  )
}

export default Navbar
