"use client"

import { useEffect, useState, useCallback } from "react"
import { getCurrentUserRole } from "@/app/actions"
import { toast } from "react-toastify"
import { Settings as SettingsIcon, Shield, UserCog } from "lucide-react"

type UserItem = { id: string; name: string; email: string; role: string; createdAt: Date }

export default function SettingsPage() {
  const [users, setUsers] = useState<UserItem[]>([])
  const [currentRole, setCurrentRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const role = await getCurrentUserRole()
      setCurrentRole(role)
      if (role === "pasteur") {
        const res = await fetch("/api/users")
        if (res.ok) setUsers(await res.json())
      }
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const res = await fetch("/api/users/role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      })
      if (!res.ok) { toast.error("Erreur"); return }
      toast.success("Rôle mis à jour")
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)))
    } catch { toast.error("Erreur") }
  }

  if (loading) return <div className="animate-pulse h-48 bg-slate-200 rounded-xl" />

  if (currentRole !== "pasteur") {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <Shield className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-slate-700 mb-2">Accès restreint</h2>
        <p className="text-slate-500">Seuls les pasteurs peuvent gérer les rôles.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-indigo-100 p-2 rounded-lg">
          <SettingsIcon className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paramètres</h1>
          <p className="text-slate-500 text-sm">Gestion des utilisateurs et des rôles</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 flex items-center gap-2">
            <UserCog className="w-4 h-4" /> Utilisateurs ({users.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                {(u.name || u.email)[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">{u.name || "—"}</p>
                <p className="text-xs text-slate-400 truncate">{u.email}</p>
              </div>
              <select
                className="select select-bordered select-sm w-36"
                value={u.role}
                onChange={(e) => handleRoleChange(u.id, e.target.value)}
              >
                <option value="member">Membre</option>
                <option value="responsable">Responsable</option>
                <option value="pasteur">Pasteur</option>
              </select>
            </div>
          ))}
        </div>
        {users.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-8">Aucun utilisateur trouvé</p>
        )}
      </div>
    </div>
  )
}
