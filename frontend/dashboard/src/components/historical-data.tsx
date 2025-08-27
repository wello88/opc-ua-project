"use client"

import { useEffect, useState } from "react"
import { DataTable } from "./data-table"

interface NodeData {
  _id: string
  nodeId?: string
  device: string
  value: number | string
  timestamp: string | Date
}

export function HistoricalData() {
  const [data, setData] = useState<NodeData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate historical data load
    const generateHistoricalData = () => {
      const devices = ["Temperature Sensor", "Humidity Sensor", "Pressure Sensor", "Light Sensor", "Motion Detector"]
      const historicalData: NodeData[] = []

      for (let i = 0; i < 50; i++) {
        const device = devices[Math.floor(Math.random() * devices.length)]
        const timestamp = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) // Last 7 days

        historicalData.push({
          _id: `hist_${i.toString().padStart(3, "0")}`,
          nodeId: `node_${Math.floor(Math.random() * 10)
            .toString()
            .padStart(3, "0")}`,
          device,
          value: device === "Motion Detector" ? (Math.random() > 0.7 ? 1 : 0) : Math.random() * 100,
          timestamp,
        })
      }

      return historicalData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    }

    setTimeout(() => {
      setData(generateHistoricalData())
      setIsLoading(false)
    }, 1000)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    )
  }

  return (
    <DataTable
      data={data}
      title="Historical Node Data"
      description="Complete sensor data history from the last 7 days"
      isRealtime={false}
    />
  )
}
