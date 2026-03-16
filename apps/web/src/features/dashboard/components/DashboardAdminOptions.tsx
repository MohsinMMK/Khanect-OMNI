import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { 
  Users, 
  Activity, 
  BedDouble, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  Shield,
  Stethoscope,
  Siren,
  FileText
} from '@/components/icons/phosphor'

// Option 1: Live Patient Flow
export function LivePatientFlow() {
  return (
    <Card className="rounded-3xl border border-border shadow-soft lg:p-2 mb-6">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-foreground">Live Patient Flow</h2>
          <p className="text-sm text-muted-foreground">
            Current throughput and identified bottlenecks across all stages.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative mt-2">
          {/* Connecting line */}
          <div className="absolute left-6 right-6 top-6 h-1 -translate-y-1/2 bg-muted/60 hidden md:block" />
          
          <div className="grid gap-4 md:grid-cols-5 relative z-10 w-full">
            {/* Stage 1: ER */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-destructive/15 ring-8 ring-card">
                <Siren className="size-5 text-destructive" />
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-sm font-medium">ER intake</span>
                <span className="text-xs text-muted-foreground mt-0.5">14 waiting</span>
                <Badge variant="destructive" className="mt-1">High Wait</Badge>
              </div>
            </div>

            {/* Stage 2: Admission */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-amber-500/15 ring-8 ring-card">
                <Users className="size-5 text-amber-500" />
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-sm font-medium">Admission</span>
                <span className="text-xs text-muted-foreground mt-0.5">8 processing</span>
                <Badge variant="outline" className="mt-1 border-amber-500 text-amber-500">Warning</Badge>
              </div>
            </div>

            {/* Stage 3: Surgery/Procedures */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15 ring-8 ring-card">
                <Stethoscope className="size-5 text-emerald-500" />
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-sm font-medium">Procedures</span>
                <span className="text-xs text-muted-foreground mt-0.5">5 active</span>
                <Badge variant="secondary" className="mt-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">On Track</Badge>
              </div>
            </div>

            {/* Stage 4: Discharge Ready */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15 ring-8 ring-card">
                <BedDouble className="size-5 text-emerald-500" />
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-sm font-medium">Clearance</span>
                <span className="text-xs text-muted-foreground mt-0.5">12 ready</span>
                <Badge variant="secondary" className="mt-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">On Track</Badge>
              </div>
            </div>

            {/* Stage 5: Discharged */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 ring-8 ring-card">
                <ArrowRight className="size-5 text-primary" />
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-sm font-medium">Discharged</span>
                <span className="text-xs text-muted-foreground mt-0.5">34 today</span>
                <Badge variant="secondary" className="mt-1">Completed</Badge>
              </div>
            </div>

          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Option 2: Critical Resource Matrix
export function CriticalResourceMatrix() {
  const resources = [
    { name: 'Operating Rooms', usage: 82, status: 'warning', label: '8/10 active', colorClass: '[&>div]:bg-amber-500' },
    { name: 'ICU Beds', usage: 92, status: 'destructive', label: '13/14 occupied', colorClass: '[&>div]:bg-destructive' },
    { name: 'MRI Scanners', usage: 45, status: 'optimal', label: '1/2 active', colorClass: '[&>div]:bg-emerald-500' },
    { name: 'Emergency Bays', usage: 88, status: 'warning', label: '21/24 filled', colorClass: '[&>div]:bg-amber-500' }
  ]

  return (
    <Card className="rounded-3xl border border-border shadow-soft lg:p-2 mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-foreground">Resource Utilization Matrix</h2>
            <p className="text-sm text-muted-foreground">
              Live capacity monitoring for high-value hospital assets.
            </p>
          </div>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Activity data-icon="inline-start" /> View detailed metrics
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          {resources.map((res) => (
            <div key={res.name} className="flex flex-col gap-2 p-4 rounded-2xl border border-border bg-muted/20">
              <div className="flex items-center justify-between">
                <span className="font-medium text-foreground">{res.name}</span>
                <span className="text-sm text-muted-foreground">{res.label}</span>
              </div>
              <Progress value={res.usage} className={cn("h-2", res.colorClass)} />
              <div className="flex justify-end">
                <span className="text-xs font-semibold tabular-nums text-foreground">{res.usage}% capacity</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Option 3: Admin Command Center
export function AdminCommandCenter() {
  const tasks = [
    { title: 'Approve $150k Medical Supply PO', type: 'Finance', time: '10 min ago', priority: 'high', icon: FileText },
    { title: 'VIP Admission to Suite 4A', type: 'Operations', time: '1 hr ago', priority: 'medium', icon: CheckCircle2 },
    { title: 'Surgeon Credential Renewal', type: 'Compliance', time: '2 hrs ago', priority: 'low', icon: Shield },
    { title: 'System Downtime Notification', type: 'IT', time: '3 hrs ago', priority: 'medium', icon: AlertTriangle },
  ]

  return (
    <Card className="rounded-3xl border border-border shadow-soft lg:p-2">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-foreground">Command Center</h2>
            <p className="text-sm text-muted-foreground">
              Direct execution for high-level administrative tasks.
            </p>
          </div>
          <Badge variant="secondary" className="hidden sm:inline-flex">4 pending actions</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[280px] w-full pr-4">
          <div className="flex flex-col gap-3">
            {tasks.map((task, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40">
                <div className="flex items-start gap-4">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <task.icon className="size-5 text-primary" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-sm text-foreground">{task.title}</span>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px] h-5 px-1.5">{task.type}</Badge>
                      <span className="flex items-center gap-1"><Clock className="size-3" /> {task.time}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:ml-auto">
                  <Button variant="outline" size="sm">Decline</Button>
                  <Button size="sm">Approve</Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
