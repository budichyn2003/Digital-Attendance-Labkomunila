import { type NextRequest, NextResponse } from "next/server"

/**
 * API Route untuk Menyimpan Data Training
 *
 * Ketika pengenalan wajah gagal di tab Attendance, sistem akan:
 * 1. Menyimpan foto di folder training
 * 2. Menyimpan metadata (nama, ID) ke database atau JSON
 * 3. Di production, Anda bisa trigger training script Python
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { image, studentName, studentId, type } = body

    if (!image || !studentName || !studentId) {
      return NextResponse.json({ success: false, message: "Data tidak lengkap" }, { status: 400 })
    }

    // TODO: Simpan ke database atau file system
    // 1. Decode base64 image
    // 2. Simpan foto ke folder: public/training_data/{studentId}/
    // 3. Simpan metadata JSON: public/training_data/{studentId}/metadata.json
    // 4. Optional: Trigger Python training script

    console.log(`Received training data: ${studentName} (${studentId})`)

    return NextResponse.json({
      success: true,
      message: "Data training berhasil disimpan",
    })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
