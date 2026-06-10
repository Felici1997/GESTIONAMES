"use client"

import { useEffect, useState, useCallback } from "react"
import { getFollowUps, createFollowUp, updateFollowUpStatus, deleteFollowUp, getMembers } from "@/app/actions"
import { toast } from "react-toastify"
import { useUser } from "@clerk/nextjs"
import Link from "next/link"
import {
  Plus, FilterX,
} from "lucide-react"

const typeLabels: Record<string, string> = {
  VISITE: "Visite", APPEL_TELEPHONIQUE: "Appel", RENDEZ_VOUS: "Rendez-vous", CULTE: "Culte", AUTRE: "Autre",
}
const typeIcons: Record<string, string> = {
  VISITE: "🏠", APPEL_TELEPHONIQUE: "📞", RENDEZ_VOUS: "📅", CULTE: "⛪", AUTRE: "📌",
}
const typeColors: Record<string, string> = {
  VISITE: "#3b82f6", APPEL_TELEPHONIQUE: "#22c55e", RENDEZ_VOUS: "#a855f7", CULTE: "#eab308", AUTRE: "#64748b",
}
const statutBadge: Record<string, string> = {
  PLANIFIE: "badge-info", EFFECTUE: "badge-success", REPORTE: "badge-warning",
}
const statutLabels: Record<string, string> = {
  PLANIFIE: "Planifié", EFFECTUE: "Effectué", REPORTE: "Reporté",
}

type FollowUpItem = Awaited<ReturnType<typeof getFollowUps>>[number]
type MemberOption = { id: string; nom: string; prenom: string }

export default function FollowUpsPage() {
  const { user } = useUser()
  const [followUps, setFollowUps] = useState<FollowUpItem[]>([])
  const [filterStatut, setFilterStatut] = useState("")
  const [filterType, setFilterType] = useState("")
  const [view, setView] = useState<"list" | "calendar">("list")
  const [showModal, setShowModal] = useState(false)
  const [members, setMembers] = useState<MemberOption[]>([])
  const [memberSearch, setMemberSearch] = useState("")

  // Form
  const [formType, setFormType] = useState("VISITE")
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10))
  const [formNotes, setFormNotes] = useState("")
  const [formMemberId, setFormMemberId] = useState("")
  const [formStatut, setFormStatut] = useState("PLANIFIE")

  const fetchFollowUps = useCallback(async () => {
    try {
      const result = await getFollowUps({
        statut: filterStatut || undefined,
        type: filterType || undefined,
      })
      setFollowUps(result)
    } catch { /* ignore */ }
  }, [filterStatut, filterType])

  useEffect(() => { fetchFollowUps() }, [fetchFollowUps])

  useEffect(() => {
    if (showModal) {
      getMembers("", {}, 1, 100).then((r) => setMembers(r.members as unknown as MemberOption[]))
    }
  }, [showModal])

  const handleCreate = async () => {
    if (!formMemberId || !formDate) {
      toast.error("Veuillez sélectionner un membre et une date")
      return
    }
    try {
      await createFollowUp({
        type: formType,
        date: formDate,
        notes: formNotes,
        memberId: formMemberId,
        suiviParId: user?.id || "",
        statut: formStatut,
      })
      toast.success("Suivi créé !")
      setShowModal(false)
      setFormType("VISITE"); setFormNotes(""); setFormMemberId(""); setFormStatut("PLANIFIE")
      setFormDate(new Date().toISOString().slice(0, 10))
      setMemberSearch("")
      fetchFollowUps()
    } catch {
      toast.error("Erreur lors de la création")
    }
  }

  const handleStatusChange = async (id: string, newStatut: string) => {
    try {
      await updateFollowUpStatus(id, newStatut)
      toast.success("Statut mis à jour")
      fetchFollowUps()
    } catch {
      toast.error("Erreur")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce suivi ?")) return
    try {
      await deleteFollowUp(id)
      toast.success("Suivi supprimé")
      fetchFollowUps()
    } catch {
      toast.error("Erreur")
    }
  }

  const filteredMembers = members.filter((m) => {
    if (!memberSearch) return true
    const q = memberSearch.toLowerCase()
    return m.nom.toLowerCase().includes(q) || m.prenom.toLowerCase().includes(q)
  })

  const overdueFollowUps = followUps.filter(
    (f) => f.statut === "PLANIFIE" && new Date(f.date) < new Date()
  )
  const upcomingFollowUps = followUps.filter(
    (f) => f.statut === "PLANIFIE" && new Date(f.date) >= new Date()
  )
  const historyFollowUps = followUps.filter((f) => f.statut !== "PLANIFIE")

  const calendarEvents = followUps.map((f) => ({
    id: f.id,
    title: `${typeIcons[f.type] || "📌"} ${f.member?.prenom || ""} ${f.member?.nom || ""}`,
    start: new Date(f.date).toISOString().slice(0, 10),
    backgroundColor: f.statut === "PLANIFIE" ? (typeColors[f.type] || "#64748b") : "#94a3b8",
    borderColor: new Date(f.date) < new Date() && f.statut === "PLANIFIE" ? "#ef4444" : "transparent",
    extendedProps: { statut: f.statut, type: f.type, id: f.id },
  }))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Suivi Pastoral</h1>
          <p className="text-slate-500 text-sm">
            {overdueFollowUps.length > 0
              ? `⚠ ${overdueFollowUps.length} suivi${overdueFollowUps.length > 1 ? "s" : ""} en retard`
              : `${followUps.length} suivi${followUps.length > 1 ? "s" : ""} au total`}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Nouveau Suivi
        </button>
      </div>

      <div className="tabs tabs-boxed bg-white border border-slate-200 mb-4">
        <button className={`tab ${view === "list" ? "tab-active" : ""}`} onClick={() => setView("list")}>
          📋 Liste
        </button>
        <button className={`tab ${view === "calendar" ? "tab-active" : ""}`} onClick={() => setView("calendar")}>
          📅 Calendrier
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <select className="select select-bordered select-sm border-slate-300" value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="PLANIFIE">Planifié</option>
          <option value="EFFECTUE">Effectué</option>
          <option value="REPORTE">Reporté</option>
        </select>
        <select className="select select-bordered select-sm border-slate-300" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">Tous les types</option>
          <option value="VISITE">Visite</option>
          <option value="APPEL_TELEPHONIQUE">Appel</option>
          <option value="RENDEZ_VOUS">Rendez-vous</option>
          <option value="CULTE">Culte</option>
          <option value="AUTRE">Autre</option>
        </select>
        {(filterStatut || filterType) && (
          <button className="btn btn-ghost btn-xs" onClick={() => { setFilterStatut(""); setFilterType("") }}>
            <FilterX className="w-3 h-3" /> Réinitialiser
          </button>
        )}
      </div>

      {view === "list" ? (
        <div className="space-y-3">
          {overdueFollowUps.length > 0 && (
            <>
              <h3 className="text-sm font-semibold text-red-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" /> En retard ({overdueFollowUps.length})
              </h3>
              {overdueFollowUps.map(renderCard)}
              <div className="border-t border-slate-200 my-2" />
            </>
          )}

          {upcomingFollowUps.length > 0 && (
            <>
              <h3 className="text-sm font-semibold text-blue-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" /> À venir ({upcomingFollowUps.length})
              </h3>
              {upcomingFollowUps.map(renderCard)}
              <div className="border-t border-slate-200 my-2" />
            </>
          )}

          {historyFollowUps.length > 0 && (
            <>
              <h3 className="text-sm font-semibold text-slate-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-400" /> Historique ({historyFollowUps.length})
              </h3>
              {historyFollowUps.map(renderCard)}
            </>
          )}

          {followUps.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
              Aucun suivi trouvé
            </div>
          )}
        </div>
      ) : (
        <CalendarView events={calendarEvents} />
      )}

      {/* New/Edit Modal */}
      {showModal && (
        <dialog className="modal modal-open" onClick={() => setShowModal(false)}>
          <div className="modal-box max-w-lg" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowModal(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Nouveau Suivi Pastoral</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select className="select select-bordered w-full" value={formType} onChange={(e) => setFormType(e.target.value)}>
                  <option value="VISITE">🏠 Visite</option>
                  <option value="APPEL_TELEPHONIQUE">📞 Appel</option>
                  <option value="RENDEZ_VOUS">📅 Rendez-vous</option>
                  <option value="CULTE">⛪ Culte</option>
                  <option value="AUTRE">📌 Autre</option>
                </select>
                <input className="input input-bordered w-full" type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
              </div>

              <div>
                <input className="input input-bordered w-full mb-2" placeholder="Rechercher un membre..." value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} />
                <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-lg">
                  {filteredMembers.length === 0 ? (
                    <p className="text-sm text-slate-400 p-2">Aucun membre trouvé</p>
                  ) : (
                    filteredMembers.map((m) => (
                      <button
                        key={m.id}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-100 transition-colors ${formMemberId === m.id ? "bg-emerald-50 text-emerald-700 font-medium" : "text-slate-700"}`}
                        onClick={() => { setFormMemberId(m.id); setMemberSearch(`${m.prenom} ${m.nom}`) }}
                      >
                        {m.prenom} {m.nom}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <textarea className="textarea textarea-bordered w-full" placeholder="Notes du suivi..." rows={3} value={formNotes} onChange={(e) => setFormNotes(e.target.value)} />

              <select className="select select-bordered w-full" value={formStatut} onChange={(e) => setFormStatut(e.target.value)}>
                <option value="PLANIFIE">Planifié</option>
                <option value="EFFECTUE">Effectué</option>
                <option value="REPORTE">Reporté</option>
              </select>

              <button className="btn btn-primary w-full" onClick={handleCreate}>Créer le Suivi</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )

  function renderCard(f: FollowUpItem) {
    const isOverdue = f.statut === "PLANIFIE" && new Date(f.date) < new Date()
    return (
      <div key={f.id} className={`bg-white rounded-xl border p-4 hover:shadow-sm transition-shadow ${isOverdue ? "border-red-300 bg-red-50/50" : "border-slate-200"}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <span className="text-lg mt-0.5">{typeIcons[f.type] || "📌"}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link href={`/members/${f.memberId}`} className="font-medium text-slate-900 hover:text-emerald-700">
                  {f.member?.prenom} {f.member?.nom}
                </Link>
                <span className={`badge badge-sm ${statutBadge[f.statut] || "badge-ghost"}`}>
                  {statutLabels[f.statut] || f.statut}
                </span>
                <span className="badge badge-sm badge-ghost">{typeLabels[f.type] || f.type}</span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                <span>{new Date(f.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</span>
                {f.suiviPar && <span>Par {f.suiviPar.name}</span>}
              </div>
              {f.notes && <p className="text-sm text-slate-600 mt-2 line-clamp-2">{f.notes}</p>}
            </div>
          </div>
          <div className="flex gap-1 ml-2">
            {f.statut === "PLANIFIE" && (
              <button className="btn btn-ghost btn-xs text-green-600" onClick={() => handleStatusChange(f.id, "EFFECTUE")} title="Marquer effectué">
                ✅
              </button>
            )}
            {f.statut === "PLANIFIE" && (
              <button className="btn btn-ghost btn-xs text-amber-600" onClick={() => handleStatusChange(f.id, "REPORTE")} title="Reporter">
                ⏰
              </button>
            )}
            {(f.statut === "EFFECTUE" || f.statut === "REPORTE") && (
              <button className="btn btn-ghost btn-xs text-blue-600" onClick={() => handleStatusChange(f.id, "PLANIFIE")} title="Remettre en planifié">
                ↩
              </button>
            )}
            <button className="btn btn-ghost btn-xs text-red-500" onClick={() => handleDelete(f.id)} title="Supprimer">
              🗑
            </button>
          </div>
        </div>
      </div>
    )
  }
}

function CalendarView({ events }: { events: { id: string; title: string; start: string; backgroundColor: string; borderColor: string; extendedProps: { statut: string; type: string; id: string } }[] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPad = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1

  const days: (number | null)[] = []
  for (let i = 0; i < startPad; i++) days.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(d)
  while (days.length % 7 !== 0) days.push(null)

  const weeks = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  const dayNames = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1))

  const getEventsForDay = (day: number) =>
    events.filter((e) => {
      const d = new Date(e.start)
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day
    })

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <button className="btn btn-sm btn-ghost" onClick={prevMonth}>←</button>
        <h3 className="font-semibold text-slate-700">
          {currentMonth.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
        </h3>
        <button className="btn btn-sm btn-ghost" onClick={nextMonth}>→</button>
      </div>

      <div className="grid grid-cols-7 gap-px">
        {dayNames.map((n) => (
          <div key={n} className="text-center text-xs font-medium text-slate-500 py-2">{n}</div>
        ))}
        {weeks.flatMap((week, wi) =>
          week.map((day, di) => {
            const dayEvents = day ? getEventsForDay(day) : []
            const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear()
            return (
              <div key={`${wi}-${di}`} className={`min-h-[80px] p-1 text-xs border border-slate-100 ${isToday ? "bg-emerald-50" : ""}`}>
                {day && (
                  <>
                    <span className={`inline-block w-6 h-6 text-center leading-6 rounded-full text-xs ${isToday ? "bg-emerald-500 text-white font-bold" : "text-slate-600"}`}>
                      {day}
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <div
                          key={ev.id}
                          className="text-xs px-1 py-0.5 rounded truncate text-white font-medium"
                          style={{ backgroundColor: ev.backgroundColor }}
                          title={ev.title}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-slate-400 px-1">+{dayEvents.length - 3} autres</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
