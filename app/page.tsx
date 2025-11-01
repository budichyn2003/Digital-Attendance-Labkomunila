"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import AttendanceTab from "@/components/attendance-tab"
import RegistryTab from "@/components/registry-tab"

export default function Home() {
  const [activeTab, setActiveTab] = useState("attendance")

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="max-w-5xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-2 flex items-center justify-center gap-2">
            <div className="w-1 h-8 bg-gradient-to-b from-primary to-accent rounded-full"></div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Digital Attendance System
            </h1>
          </div>
          <p className="text-muted-foreground text-base md:text-lg mt-4 max-w-2xl mx-auto">
            Sistem Absensi Digital Berbasis Pengenalan Wajah untuk Laboratorium
          </p>
        </div>

        {/* Main Card */}
        <Card className="bg-card border border-border shadow-2xl overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted border-b border-border p-0 rounded-none h-auto">
              <TabsTrigger
                value="attendance"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-muted-foreground data-[state=active]:text-primary py-4"
              >
                📷 Attendance
              </TabsTrigger>
              <TabsTrigger
                value="registry"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-muted-foreground data-[state=active]:text-primary py-4"
              >
                📝 Registry
              </TabsTrigger>
            </TabsList>

            <TabsContent value="attendance" className="p-6 md:p-8">
              <AttendanceTab />
            </TabsContent>

            <TabsContent value="registry" className="p-6 md:p-8">
              <RegistryTab />
            </TabsContent>
          </Tabs>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>© 2025 Digital Attendance System - Laboratory Edition</p>
        </div>
      </div>
    </main>
  )
}
