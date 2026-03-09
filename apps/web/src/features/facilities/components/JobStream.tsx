"use client"

import * as React from "react"
import { JobCard } from "./JobCard"
import { PhotoProofUpload } from "./PhotoProofUpload"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { CheckCircle2 } from "@/components/icons/phosphor"

// Mock data type
type Job = {
  id: string
  location: string
  task: string
  priority: "critical" | "high" | "normal" | "low"
  status: "pending" | "in_progress" | "completed"
  timeAgo: string
}

const MOCK_JOBS: Job[] = [
  {
    id: "1",
    location: "ER - Bed 4",
    task: "Sanitize after discharge",
    priority: "critical",
    status: "pending",
    timeAgo: "2m ago"
  },
  {
    id: "2",
    location: "Waiting Room B",
    task: "Fix flickering light",
    priority: "normal",
    status: "pending",
    timeAgo: "15m ago"
  },
  {
    id: "3",
    location: "Ward 3 - Rm 302",
    task: "Spill cleanup",
    priority: "high",
    status: "pending",
    timeAgo: "4m ago"
  }
]

export function JobStream() {
  const [jobs, setJobs] = React.useState<Job[]>(MOCK_JOBS)
  const [showPhotoUpload, setShowPhotoUpload] = React.useState<string | null>(null) // Job ID

  const handleStartJob = (id: string) => {
    setJobs(prev => prev.map(job => 
        job.id === id ? { ...job, status: "in_progress" } : job
    ))
    toast.success("Job Started")
  }

  const handleRequestComplete = (id: string) => {
    setShowPhotoUpload(id)
  }

  const handleConfirmComplete = (id: string) => {
    setJobs(prev => prev.map(job => 
        job.id === id ? { ...job, status: "completed" } : job
    ))
    setShowPhotoUpload(null)
    toast("Job Completed", {
        icon: <CheckCircle2 className="h-5 w-5 text-accent" />,
        description: "Great work! Next job is ready."
    })
    
    // In a real app, we might remove the job or move it to a history tab
    setTimeout(() => {
        setJobs(prev => prev.filter(j => j.id !== id))
    }, 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      <AnimatePresence mode="popLayout">
        <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest pl-1">
            Current Queue ({jobs.filter(j => j.status !== 'completed').length})
        </div>
        
        {jobs.filter(j => j.status !== 'completed').map((job) => (
          <motion.div 
            key={job.id} 
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
             {showPhotoUpload === job.id ? (
                 <PhotoProofUpload 
                    onCancel={() => setShowPhotoUpload(null)}
                    onCapture={() => handleConfirmComplete(job.id)}
                 />
             ) : (
                 <JobCard 
                    {...job}
                    onStart={() => handleStartJob(job.id)}
                    onComplete={() => handleRequestComplete(job.id)}
                 />
             )}
          </motion.div>
        ))}
        
        {jobs.length === 0 && (
             <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="p-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-2xl"
             >
                <div className="text-xl font-bold mb-2">No Active Jobs</div>
                <p>Enjoy your break!</p>
             </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
