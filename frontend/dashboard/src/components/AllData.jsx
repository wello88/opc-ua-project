import { useEffect, useState } from "react"
import axios from "axios"

const AllData = () => {
  const [data, setData] = useState([])

  const fetchData = async () => {
    try {
      const res = await axios.get("/api/nodes/realtime") // no full localhost needed
      setData(res.data)
    } catch (err) {
      console.error("Error fetching data:", err)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000) // refresh every 5 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <h2 className="section-title">Historical Node Data</h2>
      <div className="status-badge status-online">
        <div className="status-indicator"></div>
        Auto-refresh every 5 seconds
      </div>
      <table className="data-table" style={{ marginTop: "1rem", width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ border: "1px solid black" }}>Node ID</th>
            <th style={{ border: "1px solid black" }}>Device</th>
            <th style={{ border: "1px solid black" }}>Value</th>
            <th style={{ border: "1px solid black" }}>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item._id}>
              <td style={{ border: "1px solid black" }}>{item._id}</td>
              <td style={{ border: "1px solid black" }}>{item.device}</td>
              <td style={{ border: "1px solid black" }}>{item.value}</td>
              <td style={{ border: "1px solid black" }}>{new Date(item.timestamp).toLocaleTimeString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AllData
