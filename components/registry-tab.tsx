"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import WebcamCapture from "@/components/webcam-capture"
import { CheckCircle, AlertCircle } from "lucide-react"

interface RegistryStep {
  step: "form" | "capture" | "training" | "success" | "error"
}

interface StudentData {
  name: string
  studentId: string
  email: string
  phone: string
  classroom: string
  department: string
}

export default function RegistryTab() {
  const [currentStep, setCurrentStep] = useState<RegistryStep["step"]>("form")
  const [studentData, setStudentData] = useState<StudentData>({
    name: "",
    studentId: "",
    email: "",
    phone: "",
    classroom: "",
    department: "",
  })
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [photoCount, setPhotoCount] = useState(0)
  const [message, setMessage] = useState("")

  const handleFormChange = (field: keyof StudentData, value: string) => {
    setStudentData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleFormSubmit = () => {
    const { name, studentId, email, phone } = studentData
    if (!name.trim() || !studentId.trim() || !email.trim() || !phone.trim()) {
      alert("Silakan isi semua data yang wajib")
      return
    }
    setPhotoCount(0)
    setCapturedPhotos([])
    setCurrentStep("capture")
  }

  const handleCaptureImage = (imageData: string) => {
    const newPhotos = [...capturedPhotos, imageData]
    setCapturedPhotos(newPhotos)
    setPhotoCount(newPhotos.length)

    if (newPhotos.length < 10) {
      setMessage(`Foto ${newPhotos.length}/10 berhasil diambil. Silakan ambil pose berbeda.`)
    } else {
      setMessage("Semua 10 foto berhasil diambil! Memulai training...")
      setTimeout(() => {
        handleTrainModel(newPhotos)
      }, 1000)
    }
  }

  const handleTrainModel = async (photos: string[]) => {
    setCurrentStep("training")
    setLoading(true)

    try {
      const response = await fetch("/api/face-recognition/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentData,
          photos,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setCurrentStep("success")
        setMessage("🎉 Registrasi berhasil! Model telah ditraining dengan wajah Anda.")
      } else {
        setCurrentStep("error")
        setMessage(data.message || "Terjadi kesalahan saat training model.")
      }
    } catch (error) {
      setCurrentStep("error")
      setMessage("Terjadi kesalahan. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setCurrentStep("form")
    setStudentData({
      name: "",
      studentId: "",
      email: "",
      phone: "",
      classroom: "",
      department: "",
    })
    setCapturedPhotos([])
    setPhotoCount(0)
    setMessage("")
  }

  return (
    <div className="space-y-6">
      {currentStep === "form" && (
        <div className="space-y-6">
          <div className="bg-muted border border-primary border-opacity-20 p-4 rounded-lg">
            <h2 className="text-xl font-semibold text-primary mb-2">📝 Formulir Registrasi</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Silakan isi data diri lengkap Anda. Setelah itu, sistem akan mengambil 10 foto wajah Anda dengan berbagai
              pose untuk training model.
            </p>
          </div>

          <Card className="p-6 bg-card border border-border space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Nama Lengkap *</label>
                <Input
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={studentData.name}
                  onChange={(e) => handleFormChange("name", e.target.value)}
                  className="bg-muted border-border text-foreground placeholder-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">NIM / ID Mahasiswa *</label>
                <Input
                  type="text"
                  placeholder="Masukkan NIM"
                  value={studentData.studentId}
                  onChange={(e) => handleFormChange("studentId", e.target.value)}
                  className="bg-muted border-border text-foreground placeholder-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email *</label>
                <Input
                  type="email"
                  placeholder="Masukkan email"
                  value={studentData.email}
                  onChange={(e) => handleFormChange("email", e.target.value)}
                  className="bg-muted border-border text-foreground placeholder-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Nomor Telepon *</label>
                <Input
                  type="tel"
                  placeholder="Masukkan nomor telepon"
                  value={studentData.phone}
                  onChange={(e) => handleFormChange("phone", e.target.value)}
                  className="bg-muted border-border text-foreground placeholder-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Kelas / Program Studi</label>
                <Input
                  type="text"
                  placeholder="Contoh: Informatika A"
                  value={studentData.classroom}
                  onChange={(e) => handleFormChange("classroom", e.target.value)}
                  className="bg-muted border-border text-foreground placeholder-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Departemen / Jurusan</label>
                <Input
                  type="text"
                  placeholder="Contoh: Teknik Informatika"
                  value={studentData.department}
                  onChange={(e) => handleFormChange("department", e.target.value)}
                  className="bg-muted border-border text-foreground placeholder-muted-foreground"
                />
              </div>
            </div>

            <Button
              onClick={handleFormSubmit}
              className="w-full bg-primary hover:bg-blue-700 text-white py-6 text-lg font-semibold"
            >
              Lanjutkan ke Pengambilan Foto
            </Button>
          </Card>
        </div>
      )}

      {currentStep === "capture" && (
        <div className="space-y-6">
          <div className="bg-muted border border-accent border-opacity-20 p-4 rounded-lg">
            <h2 className="text-xl font-semibold text-accent mb-2">📸 Pengambilan Foto Wajah ({photoCount}/10)</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Silakan ambil foto dengan berbagai pose. Ubah posisi kepala (kiri, kanan, atas, bawah, depan) untuk hasil
              yang optimal.
            </p>
            {message && <p className="text-accent font-medium mt-2">{message}</p>}
          </div>

          {photoCount < 10 && <WebcamCapture onCapture={handleCaptureImage} loading={loading} />}

          {photoCount > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Preview Foto ({photoCount}/10)</h3>
              <div className="grid grid-cols-5 gap-2">
                {capturedPhotos.map((photo, idx) => (
                  <div key={idx} className="aspect-square rounded-lg overflow-hidden border border-border">
                    <img
                      src={photo || "/placeholder.svg"}
                      alt={`Foto ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {photoCount < 10 && (
            <Button
              onClick={() => setCurrentStep("form")}
              variant="outline"
              className="w-full border-border text-foreground hover:bg-muted"
            >
              Kembali ke Formulir
            </Button>
          )}
        </div>
      )}

      {currentStep === "training" && (
        <Card className="p-6 text-center bg-muted border border-border">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary border-r-transparent mx-auto mb-4"></div>
          <h3 className="font-semibold text-foreground text-lg mb-2">Sedang Training Model...</h3>
          <p className="text-muted-foreground">
            Sistem sedang memproses {photoCount} foto wajah Anda untuk training. Silakan tunggu...
          </p>
        </Card>
      )}

      {currentStep === "success" && (
        <Card className="p-6 bg-muted border border-primary border-opacity-20">
          <div className="flex gap-3 items-start">
            <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={32} />
            <div className="flex-1">
              <h3 className="font-semibold text-green-400 text-lg mb-2">{message}</h3>
              <p className="text-green-400 text-opacity-70 mb-4">
                Data Anda: {studentData.name} ({studentData.studentId})
              </p>
              <p className="text-muted-foreground text-sm mb-4">
                Anda sekarang sudah terdaftar dalam sistem. Silakan cek tab Attendance untuk melakukan absensi.
              </p>
              <Button onClick={handleReset} className="w-full bg-primary hover:bg-blue-700 text-white font-semibold">
                Registrasi Mahasiswa Baru
              </Button>
            </div>
          </div>
        </Card>
      )}

      {currentStep === "error" && (
        <Card className="p-6 bg-muted border border-destructive border-opacity-20">
          <div className="flex gap-3 items-start">
            <AlertCircle className="text-destructive flex-shrink-0 mt-1" size={32} />
            <div className="flex-1">
              <h3 className="font-semibold text-destructive text-lg mb-2">Terjadi Kesalahan</h3>
              <p className="text-destructive text-opacity-70 mb-4">{message}</p>
              <Button onClick={handleReset} className="w-full bg-destructive hover:bg-red-700 text-white font-semibold">
                Kembali ke Formulir
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
