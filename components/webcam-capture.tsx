"use client"

import { useRef, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

interface WebcamCaptureProps {
  onCapture: (imageData: string) => void
  loading?: boolean
}

export default function WebcamCapture({ onCapture, loading = false }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
          audio: false,
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setHasPermission(true)
        }
      } catch (err) {
        setHasPermission(false)
        setError("Izin kamera ditolak. Silakan aktifkan akses kamera di browser Anda.")
      }
    }

    startCamera()

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach((track) => track.stop())
      }
    }
  }, [])

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return

    const context = canvasRef.current.getContext("2d")
    if (!context) return

    // Set canvas size
    canvasRef.current.width = 640
    canvasRef.current.height = 480

    // Draw video frame to canvas
    context.drawImage(videoRef.current, 0, 0, 640, 480)

    // Convert to base64
    const imageData = canvasRef.current.toDataURL("image/jpeg", 0.9)

    // Send to parent
    onCapture(imageData)
  }

  if (hasPermission === false) {
    return (
      <Card className="p-4 bg-red-50 border-2 border-red-200">
        <div className="flex gap-3 items-start">
          <AlertCircle className="text-red-500 flex-shrink-0 mt-1" size={24} />
          <div>
            <h3 className="font-semibold text-red-800">Akses Kamera Ditolak</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      </Card>
    )
  }

  if (hasPermission === null) {
    return (
      <Card className="p-4 bg-gray-50">
        <p className="text-gray-600 text-center">Meminta akses kamera...</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="relative bg-black rounded-lg overflow-hidden aspect-video flex items-center justify-center">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />

        {/* Face guide overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="border-2 border-green-500 rounded-full w-48 h-56 opacity-50"></div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <Button
        onClick={capturePhoto}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold"
      >
        {loading ? "⏳ Memproses..." : "📸 Ambil Foto"}
      </Button>
    </div>
  )
}
