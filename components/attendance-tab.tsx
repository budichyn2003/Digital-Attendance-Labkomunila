"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import WebcamCapture from "@/components/webcam-capture"
import { AlertCircle, CheckCircle, Camera } from "lucide-react"

interface AttendanceResult {
  status: "success" | "error" | "unknown"
  message: string
  studentName?: string
  studentId?: string
  timestamp?: string
}

export default function AttendanceTab() {
  const [result, setResult] = useState<AttendanceResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [showFailureForm, setShowFailureForm] = useState(false)
  const [studentName, setStudentName] = useState("")
  const [studentId, setStudentId] = useState("")
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [retryAttempts, setRetryAttempts] = useState(0)

  const handleCaptureImage = async (imageData: string) => {
    setCapturedImage(imageData)
    setLoading(true)
    setResult(null)

    try {
      const response = await fetch("/api/face-recognition", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageData,
          type: "attendance",
        }),
      })

      const data = await response.json()

      if (data.success && data.recognized) {
        setResult({
          status: "success",
          message: `Selamat datang, ${data.studentName}!`,
          studentName: data.studentName,
          studentId: data.studentId,
          timestamp: new Date().toLocaleString("id-ID"),
        })
        setShowFailureForm(false)
        setRetryAttempts(0)
      } else {
        setRetryAttempts((prev) => prev + 1)

        if (retryAttempts < 2) {
          setResult({
            status: "unknown",
            message: `Wajah tidak dikenali. Silakan coba lagi atau daftar terlebih dahulu. (Percobaan ${retryAttempts + 1}/3)`,
          })
        } else {
          setResult({
            status: "error",
            message: "Wajah tidak dikenali setelah 3 kali percobaan. Silakan isi data di bawah untuk registrasi cepat.",
          })
          setShowFailureForm(true)
        }
      }
    } catch (error) {
      setResult({
        status: "error",
        message: "Terjadi kesalahan saat memproses wajah. Silakan coba lagi.",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTrainingData = async () => {
    if (!studentName.trim() || !studentId.trim() || !capturedImage) {
      alert("Silakan isi semua data")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/face-recognition/train", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: capturedImage,
          studentName,
          studentId,
          type: "quick_register",
        }),
      })

      const data = await response.json()

      if (data.success) {
        setResult({
          status: "success",
          message: "Data berhasil disimpan untuk training. Model akan diperbarui.",
        })
        setShowFailureForm(false)
        setStudentName("")
        setStudentId("")
        setCapturedImage(null)
        setRetryAttempts(0)
      } else {
        setResult({
          status: "error",
          message: "Gagal menyimpan data. Silakan coba lagi.",
        })
      }
    } catch (error) {
      setResult({
        status: "error",
        message: "Terjadi kesalahan. Silakan coba lagi.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-muted border border-primary border-opacity-20 p-4 rounded-lg">
        <h2 className="text-xl font-semibold text-primary mb-2">📸 Silakan Ambil Foto Wajah Anda</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Pastikan wajah Anda berada langsung ke kamera dalam kondisi cahaya yang cukup baik untuk hasil pengenalan
          terbaik.
        </p>
      </div>

      {/* Webcam Capture */}
      <WebcamCapture onCapture={handleCaptureImage} loading={loading} />

      {/* Result Display */}
      {result && (
        <Card className="p-4 border">
          {result.status === "success" && (
            <div className="flex gap-3 items-start">
              <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-semibold text-green-400 text-lg">{result.message}</h3>
                <div className="text-green-400 text-opacity-70 text-sm mt-2 space-y-1">
                  <p>ID Mahasiswa: {result.studentId}</p>
                  <p>Waktu: {result.timestamp}</p>
                </div>
              </div>
            </div>
          )}

          {result.status === "unknown" && (
            <div className="flex gap-3 items-start">
              <Camera className="text-accent flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-semibold text-accent">{result.message}</h3>
              </div>
            </div>
          )}

          {result.status === "error" && (
            <div className="flex gap-3 items-start">
              <AlertCircle className="text-destructive flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-semibold text-destructive">{result.message}</h3>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Failure Form - Menyimpan data untuk training */}
      {showFailureForm && (
        <Card className="p-6 bg-muted border border-accent border-opacity-30">
          <h3 className="font-semibold text-accent mb-4">📝 Silakan Isi Data untuk Training Model</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Nama Mahasiswa</label>
              <Input
                type="text"
                placeholder="Masukkan nama lengkap"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="bg-card border-border text-foreground placeholder-muted-foreground"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">ID Mahasiswa / NIM</label>
              <Input
                type="text"
                placeholder="Masukkan NIM atau ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="bg-card border-border text-foreground placeholder-muted-foreground"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSaveTrainingData}
                disabled={loading || !studentName.trim() || !studentId.trim()}
                className="flex-1 bg-primary hover:bg-blue-700 text-white"
              >
                {loading ? "Menyimpan..." : "✓ Simpan untuk Training"}
              </Button>
              <Button
                onClick={() => {
                  setShowFailureForm(false)
                  setStudentName("")
                  setStudentId("")
                }}
                variant="outline"
                className="flex-1 border-border text-foreground hover:bg-muted"
              >
                Batalkan
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
