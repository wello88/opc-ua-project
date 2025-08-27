import { useEffect, useState } from "react"
import { io } from "socket.io-client"

const socket = io("http://localhost:3000")

const CurrentData = () => {
  const [data, setData] = useState([])

  useEffect(() => {
    // Request latest data from backend via socket
    socket.emit("get-latest-data")

    // Receive initial latest data
    socket.on("latest-data", (latest) => {
      setData(latest)
    })

    socket.on("new-node-data", (newNode) => {
      setData((prev) => {
        // Map nodeId to _id for consistency
        const nodeObj = { ...newNode, _id: newNode.nodeId };
        const idx = prev.findIndex((n) => n._id === nodeObj._id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], ...nodeObj };
          return updated;
        }
        return [nodeObj, ...prev];
      });
    });

    return () => {
      socket.off("latest-data")
      socket.off("new-node-data")
    }
  }, [])

  return (
    <div>
      <h2 className="section-title">Real-time Node Monitor</h2>
      <div className="status-badge status-online">
        <div className="status-indicator"></div>
        Live connection active
      </div>
      <table className="data-table" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>Node ID</th>
            <th>Device</th>
            <th>Value</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d._id}>
              <td>{d._id}</td>
              <td>{d.device}</td>
              <td>{d.value}</td>
              <td>{new Date(d.timestamp).toLocaleTimeString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CurrentData