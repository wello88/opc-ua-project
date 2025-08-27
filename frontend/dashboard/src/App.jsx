"use client"

import { useState } from "react"
import Navbar from "./components/Navbar"
import AllData from "./components/AllData"
import CurrentData from "./components/CurrentData"

function App() {
  const [currentTab, setCurrentTab] = useState("current")

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="header-title">IoT Node Monitor</h1>
          <p className="header-subtitle">Real-time monitoring and historical data analysis</p>
        </div>
      </div>
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <div className="content-container">{currentTab === "all" ? <AllData /> : <CurrentData />}</div>
    </div>
  )
}

export default App
