import { Badge } from "./ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table"
import { Activity, Clock, Cpu, Hash } from "lucide-react"

interface NodeData {
  _id: string
  nodeId?: string
  device: string
  value: number | string
  timestamp: string | Date
}

interface DataTableProps {
  data: NodeData[]
  title: string
  description: string
  isRealtime?: boolean
}

export function DataTable({ data, title, description, isRealtime = false }: DataTableProps) {
  const getStatusBadge = (value: number | string) => {
    const numValue = typeof value === "string" ? Number.parseFloat(value) : value
    if (isNaN(numValue)) return <Badge className="bg-gray-200 text-gray-700">Unknown</Badge>

    if (numValue > 80)
      return (
        <Badge className="border border-red-500 text-red-600 bg-red-50">
          Critical
        </Badge>
      )
    if (numValue > 60)
      return (
        <Badge className="border border-yellow-500 text-yellow-600 bg-yellow-50">
          Warning
        </Badge>
      )
    return (
      <Badge className="border border-green-500 text-green-600 bg-green-50">
        Normal
      </Badge>
    )
  }

  const formatTimestamp = (timestamp: string | Date) => {
    const date = new Date(timestamp)
    return {
      time: date.toLocaleTimeString(),
      date: date.toLocaleDateString(),
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
              {isRealtime ? <Activity className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
            </div>
            <div>
              <CardTitle className="text-lg">{title}</CardTitle>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
          {isRealtime && (
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-muted-foreground">Live Updates</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    Node ID
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4" />
                    Device
                  </div>
                </TableHead>
                <TableHead className="font-semibold">Value</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Timestamp
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item, index) => {
                  const { time, date } = formatTimestamp(item.timestamp)
                  return (
                    <TableRow key={item._id || index} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="font-mono text-sm">{item.nodeId || item._id}</TableCell>
                      <TableCell className="font-medium">{item.device}</TableCell>
                      <TableCell className="font-mono font-semibold">
                        {typeof item.value === "number" ? item.value.toFixed(2) : item.value}
                      </TableCell>
                      <TableCell>{getStatusBadge(item.value)}</TableCell>
                      <TableCell className="text-sm">
                        <div className="flex flex-col">
                          <span className="font-medium">{time}</span>
                          <span className="text-muted-foreground text-xs">{date}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
