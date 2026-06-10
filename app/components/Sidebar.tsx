"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser, UserButton } from "@clerk/nextjs"
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Heart,
  Home,
  Zap,
  Church,
  Settings as SettingsIcon,
  Menu,
  X,
} from "lucide-react"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/members", label: "Membres", icon: Users, adminOnly: false },
  { href: "/follow-ups", label: "Suivi Pastoral", icon: ClipboardCheck, adminOnly: false },
  { href: "/prayer-requests", label: "Requêtes de Prière", icon: Heart, adminOnly: false },
  { href: "/groups", label: "Groupes / Cellules", icon: Home, adminOnly: false },
  { href: "/ministries", label: "Ministères", icon: Zap, adminOnly: false },
  { href: "/settings", label: "Paramètres", icon: SettingsIcon, adminOnly: true },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { user } = useUser()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [overdueCount, setOverdueCount] = useState(0)
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    import("../actions").then((m) =>
      m.getOverdueFollowUps().then(setOverdueCount).catch(() => {})
    )
    const interval = setInterval(() => {
      import("../actions").then((m) =>
        m.getOverdueFollowUps().then(setOverdueCount).catch(() => {})
      )
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    import("../actions").then((m) =>
      m.getCurrentUserRole().then(setUserRole).catch(() => {})
    )
  }, [])

  const visibleItems = navItems.filter((item) => !item.adminOnly || userRole === "pasteur")

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/")

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/20 p-2 rounded-lg">
            <Church className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">Gestion</h1>
            <p className="text-emerald-400 text-sm font-medium">d&apos;Âme</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive(href)
                ? "bg-emerald-500/20 text-emerald-400"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="flex-1">{label}</span>
            {href === "/follow-ups" && overdueCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {overdueCount > 99 ? "99+" : overdueCount}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-3 py-2">
          <UserButton afterSignOutUrl="/sign-in" />
          <div className="text-sm truncate">
            <p className="text-white font-medium truncate">{user?.fullName || "Utilisateur"}</p>
            <p className="text-slate-400 truncate">{user?.primaryEmailAddress?.emailAddress || ""}</p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <button
        className="fixed top-4 left-4 z-50 lg:hidden bg-slate-900 text-white p-2 rounded-lg shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Menu"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-slate-900 transform transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
