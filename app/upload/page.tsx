"use client"

import { useState, useCallback } from "react"
import { Upload, FileSpreadsheet, Activity, CheckCircle2, AlertTriangle, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { uploadCsv, type UploadCsvResponse } from "@/lib/api"

type FileType = "gps-load" | "rehab-milestone"

interface UploadZone {
  type: FileType
  title: string
  description: string
  icon: React.ElementType
  lastUpload: { timestamp: string; recordCount: number } | null
}

const uploadZones: UploadZone[] = [
  {
    type: "gps-load",
    title: "GPS / Load Data",
    description: "Catapult CSV export with athlete load metrics",
    icon: Activity,
    lastUpload: { timestamp: "Today 8:14 AM", recordCount: 28 },
  },
  {
    type: "rehab-milestone",
    title: "Rehab Milestone Data",
    description: "CSV with rehab progress and milestone updates",
    icon: FileSpreadsheet,
    lastUpload: { timestamp: "Yesterday 4:30 PM", recordCount: 12 },
  },
]

function getFreshnessColor(timestamp: string): string {
  // Simple parsing - in production would use proper date comparison
  if (timestamp.toLowerCase().includes("today") || timestamp.includes("min ago") || timestamp.includes("hr ago")) {
    return "text-teal"
  }
  if (timestamp.toLowerCase().includes("yesterday") || timestamp.includes("1 day")) {
    return "text-amber"
  }
  return "text-red"
}

function getFreshnessBadge(timestamp: string): { label: string; cls: string } {
  if (timestamp.toLowerCase().includes("today") || timestamp.includes("min ago") || timestamp.includes("hr ago")) {
    return { label: "Fresh", cls: "bg-teal/15 text-teal border-teal/30" }
  }
  if (timestamp.toLowerCase().includes("yesterday") || timestamp.includes("1 day")) {
    return { label: "24-48h", cls: "bg-amber/15 text-amber border-amber/30" }
  }
  return { label: "Stale", cls: "bg-red/15 text-red border-red/30" }
}

interface UploadResult {
  type: FileType
  response: UploadCsvResponse
}

export default function UploadPage() {
  const [dragOver, setDragOver] = useState<FileType | null>(null)
  const [uploading, setUploading] = useState<FileType | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<Map<FileType, File>>(new Map())
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent, type: FileType) => {
    e.preventDefault()
    setDragOver(type)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDragOver(null)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent, type: FileType) => {
    e.preventDefault()
    setDragOver(null)
    const file = e.dataTransfer.files[0]
    if (file && file.name.endsWith(".csv")) {
      setSelectedFiles(prev => new Map(prev).set(type, file))
      setError(null)
    } else {
      setError("Please upload a CSV file")
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>, type: FileType) => {
    const file = e.target.files?.[0]
    if (file && file.name.endsWith(".csv")) {
      setSelectedFiles(prev => new Map(prev).set(type, file))
      setError(null)
    } else {
      setError("Please upload a CSV file")
    }
  }, [])

  const handleUpload = async (type: FileType) => {
    const file = selectedFiles.get(type)
    if (!file) return

    setUploading(type)
    setError(null)
    setUploadResult(null)

    try {
      // Read file content
      const content = await file.text()
      
      const result = await uploadCsv({
        fileType: type,
        fileName: file.name,
        data: content,
        uploadedBy: "Dr. Sarah Chen",
        timestamp: new Date().toISOString(),
      })

      if (result.success && result.data) {
        setUploadResult({ type, response: result.data })
        setSelectedFiles(prev => {
          const next = new Map(prev)
          next.delete(type)
          return next
        })
      } else {
        setError(result.error || "Upload failed")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(null)
    }
  }

  const clearFile = (type: FileType) => {
    setSelectedFiles(prev => {
      const next = new Map(prev)
      next.delete(type)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Upload className="size-4 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold text-foreground">Upload Data</h1>
      </div>

      {/* Upload Zones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {uploadZones.map((zone) => {
          const Icon = zone.icon
          const file = selectedFiles.get(zone.type)
          const isUploading = uploading === zone.type
          const isDragOver = dragOver === zone.type

          return (
            <Card key={zone.type} className="flex flex-col border-border bg-card overflow-hidden">
              {/* Drop Zone */}
              <div
                className={cn(
                  "flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed m-4 mb-2 rounded-lg transition-colors cursor-pointer",
                  isDragOver
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/50"
                )}
                onDragOver={(e) => handleDragOver(e, zone.type)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, zone.type)}
                onClick={() => document.getElementById(`file-${zone.type}`)?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    document.getElementById(`file-${zone.type}`)?.click()
                  }
                }}
                aria-label={`Upload ${zone.title}`}
              >
                <input
                  id={`file-${zone.type}`}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e, zone.type)}
                />
                <div className={cn(
                  "flex size-12 items-center justify-center rounded-full",
                  isDragOver ? "bg-primary/15" : "bg-muted"
                )}>
                  <Icon className={cn("size-6", isDragOver ? "text-primary" : "text-muted-foreground")} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground">{zone.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{zone.description}</p>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Drag & drop or click to browse
                </p>
              </div>

              {/* Selected File */}
              {file && (
                <div className="flex items-center justify-between gap-2 mx-4 mb-2 p-2 rounded-md bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileSpreadsheet className="size-4 text-muted-foreground shrink-0" />
                    <span className="text-xs text-foreground truncate">{file.name}</span>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground shrink-0"
                    onClick={(e) => { e.stopPropagation(); clearFile(zone.type) }}
                  >
                    <X className="size-3" />
                    <span className="sr-only">Remove file</span>
                  </Button>
                </div>
              )}

              {/* Upload Button */}
              <div className="px-4 pb-4">
                <Button
                  className="w-full h-9 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={!file || isUploading}
                  onClick={() => handleUpload(zone.type)}
                >
                  {isUploading ? "Uploading..." : "Upload"}
                </Button>
              </div>

              {/* Last Upload Metadata */}
              {zone.lastUpload && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/20">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">Last upload:</span>
                    <span className={cn("text-[10px] font-medium", getFreshnessColor(zone.lastUpload.timestamp))}>
                      {zone.lastUpload.timestamp}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      — {zone.lastUpload.recordCount} athlete records
                    </span>
                  </div>
                  <Badge variant="outline" className={cn("text-[9px] h-4", getFreshnessBadge(zone.lastUpload.timestamp).cls)}>
                    {getFreshnessBadge(zone.lastUpload.timestamp).label}
                  </Badge>
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {/* Error Message */}
      {error && (
        <Card className="flex items-center gap-3 p-4 border-red/30 bg-red/5">
          <AlertTriangle className="size-5 text-red shrink-0" />
          <div>
            <p className="text-sm font-medium text-foreground">Upload Error</p>
            <p className="text-xs text-muted-foreground">{error}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto h-7 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setError(null)}
          >
            Dismiss
          </Button>
        </Card>
      )}

      {/* Upload Result */}
      {uploadResult && (
        <Card className="flex flex-col gap-4 p-4 border-teal/30 bg-teal/5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 text-teal shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Upload Successful</p>
              <p className="text-xs text-muted-foreground">
                {uploadResult.response.athletesProcessed} athletes processed, {uploadResult.response.alertsTriggered} alerts triggered
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setUploadResult(null)}
            >
              Dismiss
            </Button>
          </div>

          {/* New Alerts List */}
          {uploadResult.response.alerts && uploadResult.response.alerts.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold text-foreground uppercase tracking-wider">New Alerts Generated</p>
              {uploadResult.response.alerts.map((alert, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-md bg-background border border-border">
                  <AlertTriangle className="size-3.5 text-amber shrink-0" />
                  <span className="text-xs text-foreground font-medium">{alert.athleteName}</span>
                  <Badge variant="outline" className="text-[9px] h-4 border-amber/40 text-amber bg-amber/10">
                    {alert.alertType}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground truncate">{alert.description}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
