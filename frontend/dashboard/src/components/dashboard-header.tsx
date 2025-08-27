
import { Activity, Database, Zap } from "lucide-react"
import { Button } from "./ui/button"
import { Card, CardContent } from "./ui/card"

interface DashboardHeaderProps {
  currentTab: string
  setCurrentTab: (tab: string) => void
  totalNodes: number
  activeNodes: number
  lastUpdate: Date | null
}

export function DashboardHeader({
  currentTab,
  setCurrentTab,
  totalNodes,
  activeNodes,
  lastUpdate,
}: DashboardHeaderProps) {
  return (
    <div className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
      <div className="container mx-auto px-6 py-6">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">IoT Node Monitor</h1>
                <p className="text-sm text-muted-foreground">Real-time data monitoring dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-muted-foreground">Live</span>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Nodes</p>
                    <p className="text-2xl font-bold text-foreground">{totalNodes}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 text-green-600">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Active Nodes</p>
                    <p className="text-2xl font-bold text-foreground">{activeNodes}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Update</p>
                    <p className="text-sm font-medium text-foreground">
                      {lastUpdate ? lastUpdate.toLocaleTimeString() : "Never"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Navigation */}
          <div className="flex gap-2">
            <Button
              onClick={() => setCurrentTab("current")}
              className={`flex items-center gap-2 ${
                currentTab === "current"
                  ? "bg-primary text-white"
                  : "bg-white text-primary border border-primary"
              }`}
            >
              <Activity className="h-4 w-4" />
              Real-time Data
            </Button>
            <Button
              onClick={() => setCurrentTab("all")}
              className={`flex items-center gap-2 ${
                currentTab === "all" ? "bg-primary text-white" : "bg-white text-primary border border-primary"
              }`}
            >
              <Database className="h-4 w-4" />
              Historical Data
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
