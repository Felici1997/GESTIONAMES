"use client"

import { useEffect, useState, useCallback } from "react"
import { getGroups, createGroup, deleteGroup } from "@/app/actions"
import { useUser } from "@clerk/nextjs"
import { toast } from "react-toastify"
import Link from "next/link"
import { Plus, Home, Users, Clock, MapPin, Trash2 } from "lucide-react"

type GroupItem = Awaited<ReturnType<typeof getGroups>>[number]

export default function GroupsPage() {
  const { user } = useUser()
  const [groups, setGroups] = useState<GroupItem[]>([])
  const [showModal, setShowModal] = useState(false)

  const [formNom, setFormNom] = useState("")
  const [formDesc, setFormDesc] = useState("")
  const [formJour, setFormJour] = useState("")
  const [formHeure, setFormHeure] = useState("")
  const [formLieu, setFormLieu] = useState("")

  const fetchGroups = useCallback(async () => {
    try {
      const result = await getGroups()
      setGroups(result)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { fetchGroups() }, [fetchGroups])

  const handleCreate = async () => {
    if (!formNom) { toast.error("Nom requis"); return }
    try {
      await createGroup({
        nom: formNom, description: formDesc,
        jourReunion: formJour || undefined, heureReunion: formHeure || undefined,
        lieu: formLieu || undefined,
        responsableId: user?.id || "",
      })
      toast.success("Groupe créé !")
      setShowModal(false)
      setFormNom(""); setFormDesc(""); setFormJour(""); setFormHeure(""); setFormLieu("")
      fetchGroups()
    } catch { toast.error("Erreur") }
  }

  const handleDelete = async (id: string, nom: string) => {
    if (!confirm(`Supprimer le groupe "${nom}" ?`)) return
    try {
      await deleteGroup(id)
      toast.success("Groupe supprimé")
      fetchGroups()
    } catch { toast.error("Erreur") }
  }

  const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Groupes / Cellules</h1>
          <p className="text-slate-500 text-sm">{groups.length} groupe{groups.length > 1 ? "s" : ""}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Nouveau Groupe
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {groups.map((g) => (
          <div key={g.id} className="bg-white rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
            <Link href={`/groups/${g.id}`} className="block p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-indigo-100 p-2 rounded-lg">
                  <Home className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-slate-900 text-lg">{g.nom}</h3>
              </div>

              {g.description && (
                <p className="text-sm text-slate-600 mb-3 line-clamp-2">{g.description}</p>
              )}

              <div className="space-y-1.5 text-sm text-slate-500">
                {g.jourReunion && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{g.jourReunion}{g.heureReunion ? ` à ${g.heureReunion}` : ""}</span>
                  </div>
                )}
                {g.lieu && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{g.lieu}</span>
                  </div>
                )}
              </div>
            </Link>

            <div className="px-5 pb-4 pt-0 flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 mt-3 pt-3">
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5" />
                <span>{g._count.members} membre{g._count.members > 1 ? "s" : ""}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Par {g.responsable?.name || "—"}</span>
                <button className="text-red-400 hover:text-red-600" onClick={() => handleDelete(g.id, g.nom)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
          <Home className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          Aucun groupe. Créez votre première cellule !
        </div>
      )}

      {showModal && (
        <dialog className="modal modal-open" onClick={() => setShowModal(false)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowModal(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Nouveau Groupe / Cellule</h3>
            <div className="space-y-3">
              <input className="input input-bordered w-full" placeholder="Nom du groupe *" value={formNom}
                onChange={(e) => setFormNom(e.target.value)} />
              <textarea className="textarea textarea-bordered w-full" placeholder="Description..." rows={2}
                value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <select className="select select-bordered w-full" value={formJour}
                  onChange={(e) => setFormJour(e.target.value)}>
                  <option value="">Jour de réunion</option>
                  {jours.map((j) => <option key={j} value={j}>{j}</option>)}
                </select>
                <input className="input input-bordered w-full" type="time" placeholder="Heure"
                  value={formHeure} onChange={(e) => setFormHeure(e.target.value)} />
              </div>
              <input className="input input-bordered w-full" placeholder="Lieu"
                value={formLieu} onChange={(e) => setFormLieu(e.target.value)} />
              <button className="btn btn-primary w-full" onClick={handleCreate}>Créer le Groupe</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
