// "use client"
// \
// :root
// {
//   \
//   font-family: system-ui, Avenir, Helvetica, Arial, sans-serif
//   \
//   line-height: 1.5
//   \
//   font-weight: 400

//   \
//   color-scheme: light dark
//   \
//   color: #22223b
//   \
//   background-color: #f8fafc

//   \
//   font-synthesis: none
//   \
//   text-rendering: optimizeLegibility
//   \
//   -webkit-font-smoothing: antialiased
//   \
//   -moz-osx-font-smoothing: grayscale
// }

// \
// a
// {
//   \
//   font-weight: 500
//   \
//   color: #38bdf8
//   \
//   text-decoration: none
//   \
//   transition: color 0.2s
// }
// \
// a:hover
// {
//   \
//   color: #6366f1
// }

// \
// body
// {
//   margin: 0
//   display: flex
//   \
//   place-items: center
//   \
//   min-width: 320px
//   \
//   min-height: 100vh
//   \
//   background: linear-gradient(120deg, #bae6fd 0%, #a5b4fc 100%)
// }

// \
// h1
// {
//   \
//   font-size: 3.2em
//   \
//   line-height: 1.1
//   \
//   color: #6366f1
//   \
//   text-shadow: 0 2px 8px rgba(99,102,241,0.08)
// }

// \
// button
// {
//   \
//   border-radius: 8px
//   border:
//   1px solid #38bdf8
//   padding:
//   0.6em 1.2em
//   font - size
//   : 1em
//   font - weight
//   : 500
//   font - family
//   : inherit
//   background: linear - gradient(90deg, #f87e38 0%, #6366f1 100%)
//   color: #fff
//   cursor: pointer
//   transition: border - color
//   0.25s, background 0.2s
//   box - shadow
//   : 0 2px 8px rgba(56,189,248,0.08)
// }
// button: hover
// {
//   border - color
//   : #6366f1
//   background: linear - gradient(90deg, #6366f1 0%, #38bdf8 100%)
// }
// button: focus, button
// :focus-visible
// {
//   outline:
//   4px auto -webkit-focus-ring-color
// }

// @media (prefers-color-scheme: light)
// {
//   :root
//   color: #
//   213547
//   background - color
//   : #f8fafc
//   a: hover
//   color: #
//   6366f1
//   button
//   background: linear - gradient(90deg, #38bdf8 0%, #6366f1 100%)
//   color: #fff
// }

// .App
// {
//   font - family
//   : 'Segoe UI', Arial, sans-serif
//   text - align
//   : center
//   margin - top
//   : 40px
//   min - height
//   : 100vh
//   background: linear - gradient(135deg, #f8fafc 0%, #e0e7ff 100%)
// }

// table
// {
//   width: 65%;
//   margin:
//   36px auto
//   border - collapse
//   : collapse
//   box - shadow
//   : 0 4px 24px rgba(60, 72, 88, 0.10)
//   background: #fff
//   border - radius
//   : 14px
//   overflow: hidden
//   transition: box - shadow
//   0.2s
// }

// table: hover
// {
//   box - shadow
//   : 0 8px 32px rgba(60, 72, 88, 0.18)
// }

// th, td
// {
//   border - bottom
//   : 1px solid #e0e7ff
//   padding:
//   16px 22px
//   font - size
//   : 18px
//   transition: background
//   0.2s, color 0.2s
// }

// th
// {
//   background: linear - gradient(90deg, #6366f1 0%, #38bdf8 100%)
//   color: #fff
//   font - weight
//   : 700
//   letter - spacing
//   : 0.7px
//   border - bottom
//   : 2px solid #38bdf8
// }

// tr: nth - child(even)
// td
// {
//   background - color
//   : #f1f5f9
// }

// tr: hover
// td
// {
//   background: linear - gradient(90deg, #a5b4fc 0%, #bae6fd 100%)
//   color: #
//   222
// }

// td
// {
//   color: #
//   374151
// }

// @media (max-width: 900px)
// {
//   table
//   width: 98%;
//   th, td
//   font - size
//   : 15px
//     padding:
//     10px 6px
// }

// import { useEffect, useState } from "react"
// import axios from "axios"

// const AllData = () => {
//   const [data, setData] = useState([])

//   const fetchData = async () => {
//     try {
//       const res = await axios.get("/api/nodes/realtime") // fetch all historical data
//       setData(res.data)
//     } catch (err) {
//       console.error("Error fetching all data:", err)
//     }
//   }

//   useEffect(() => {
//     fetchData()
//     const interval = setInterval(fetchData, 5000) // refresh every 5s
//     return () => clearInterval(interval)
//   }, [])

//   return (
//     <div style={{ padding: 20 }}>
//       <h2>All Node Data (Historical)</h2>
//       <table style={{ width: "100%", borderCollapse: "collapse" }}>
//         <thead>
//           <tr>
//             <th style={{ border: "1px solid black" }}>Node ID</th>
//             <th style={{ border: "1px solid black" }}>Device</th>
//             <th style={{ border: "1px solid black" }}>Value</th>
//             <th style={{ border: "1px solid black" }}>Timestamp</th>
//           </tr>
//         </thead>
//         <tbody>
//           {data.map((d) => (
//             <tr key={d._id}>
//               <td style={{ border: "1px solid black" }}>{d.nodeId || d._id}</td>
//               <td style={{ border: "1px solid black" }}>{d.device}</td>
//               <td style={{ border: "1px solid black" }}>{d.value}</td>
//               <td style={{ border: "1px solid black" }}>{new Date(d.timestamp).toLocaleTimeString()}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   )
// }

// export default AllData

// import { useEffect, useState } from "react"
// import { io } from "socket.io-client"

// const socket = io("/") // uses Vite proxy

// const CurrentData = () => {
//   const [data, setData] = useState([])

//   useEffect(() => {
//     // initial load from API
//     fetch("/api/nodes/latest")
//       .then((res) => res.json())
//       .then(setData)

//     // real-time updates via Socket.IO
//     socket.on("new-node-data", (newNode) => {
//       // update only latest for this node
//       setData((prev) => {
//         const otherNodes = prev.filter((n) => n._id !== newNode.nodeId)
//         return [
//           { _id: newNode.nodeId, value: newNode.value, device: newNode.device, timestamp: newNode.timestamp },
//           ...otherNodes,
//         ]
//       })
//     })

//     return () => {
//       socket.off("new-node-data")
//     }
//   }, [])

//   return (
//     <div style={{ padding: 20 }}>
//       <h2>Current Node Data (Realtime)</h2>
//       <table style={{ width: "100%", borderCollapse: "collapse" }}>
//         <thead>
//           <tr>
//             <th style={{ border: "1px solid black" }}>Node ID</th>
//             <th style={{ border: "1px solid black" }}>Device</th>
//             <th style={{ border: "1px solid black" }}>Value</th>
//             <th style={{ border: "1px solid black" }}>Timestamp</th>
//           </tr>
//         </thead>
//         <tbody>
//           {data.map((d) => (
//             <tr key={d._id}>
//               <td style={{ border: "1px solid black" }}>{d._id}</td>
//               <td style={{ border: "1px solid black" }}>{d.device}</td>
//               <td style={{ border: "1px solid black" }}>{d.value}</td>
//               <td style={{ border: "1px solid black" }}>{new Date(d.timestamp).toLocaleTimeString()}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   )
// }

// export default CurrentData;

// const Navbar = ({ currentTab, setCurrentTab }) => {
//   return (
//     <nav style={{ padding: 10, borderBottom: "1px solid #ccc", marginBottom: 20 }}>
//       <button
//         onClick={() => setCurrentTab("current")}
//         style={{ marginRight: 10, background: currentTab === "current" ? "#ddd" : "#fff" }}
//       >
//         Current Data
//       </button>
//       <button onClick={() => setCurrentTab("all")} style={{ background: currentTab === "all" ? "#ddd" : "#fff" }}>
//         All Data
//       </button>
//     </nav>
//   )
// }

// export default Navbar;

// import { useState } from "react"
// import Navbar from "./components/Navbar"
// import AllData from "./components/AllData"
// import CurrentData from "./components/CurrentData"

// function App() {
//   const [currentTab, setCurrentTab] = useState("current") // default to current

//   return (
//     <div>
//       <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
//       {currentTab === "all" ? <AllData /> : <CurrentData />}
//     </div>
//   )
// }

// export default App;

