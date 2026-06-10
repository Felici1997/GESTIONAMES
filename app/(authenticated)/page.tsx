"use client"

import { useEffect, useState } from "react"
import { getMembers, getGroups, getFollowUps, getPrayerRequests } from "@/app/actions"
import { Church, Users, Heart, ClipboardCheck } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [totalMembers, setTotalMembers] = useState<number | null>(null)
  const [totalGroups, setTotalGroups] = useState<number | null>(null)
  const [followUpsMonth, setFollowUpsMonth] = useState<number | null>(null)
  const [prayersEnCours, setPrayersEnCours] = useState<number | null>(null)

  useEffect(() => {
    getMembers("", {}, 1, 1).then((r) => setTotalMembers(r.total)).catch(() => {})
    getGroups().then((r) => setTotalGroups(r.length)).catch(() => {})
    const startOfMonth = new Date()
    startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)
    const endOfMonth = new Date()
    endOfMonth.setMonth(endOfMonth.getMonth() + 1, 0); endOfMonth.setHours(23, 59, 59, 999)
    Promise.all([
      getFollowUps({ startDate: startOfMonth.toISOString(), endDate: endOfMonth.toISOString() }),
      getPrayerRequests({ statut: "EN_PRIERE" }),
    ]).then(([f, p]) => { setFollowUpsMonth(f.length); setPrayersEnCours(p.length) }).catch(() => {})
  }, [])

  const stats = [
    { label: "Total Membres", value: totalMembers ?? "--", icon: Users, color: "text-blue-600 bg-blue-100", href: "/members" },
    { label: "Suivis du Mois", value: followUpsMonth ?? "--", icon: ClipboardCheck, color: "text-emerald-600 bg-emerald-100", href: "/follow-ups" },
    { label: "Prières en Cours", value: prayersEnCours ?? "--", icon: Heart, color: "text-rose-600 bg-rose-100", href: "/prayer-requests" },
    { label: "Groupes Actifs", value: totalGroups ?? "--", icon: Church, color: "text-amber-600 bg-amber-100", href: "/groups" },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Dashboard</h1>
      <p className="text-slate-500 mb-8">Vue d&apos;ensemble de l&apos;église</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
              </div>
              <div className={`p-3 rounded-lg ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
        <Church className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-slate-700 mb-2">Bienvenue dans Gestion d&apos;Âme</h2>
        <p className="text-slate-500 max-w-md mx-auto">
          Utilisez la navigation latérale pour gérer les membres, le suivi pastoral,
          les requêtes de prière, les groupes et les ministères.
        </p>
      </div>
    </div>
  )
}
