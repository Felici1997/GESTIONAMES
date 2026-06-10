"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getMinistryById, updateMinistry, removeMemberFromMinistry, getMembers } from "@/app/actions"
import { toast } from "react-toastify"
import Link from "next/link"
import { ArrowLeft, Cross, Users, Pencil, X as XIcon } from "lucide-react"

type MinistryDetail = Awaited<ReturnType<typeof getMinistryById>>
interface SimpleMember { id: string; nom: string; prenom: string; telephone: string | null; email: string | null; etapeEvangelisation: string; }

const etapeLabels: Record<string, string> = {
  PREMIER_CONTACT: "Premier Contact", INTERET_SPIRITUEL: "Intérêt Spirituel",
  DECISION_DE_FOI: "Décision de Foi", NOUVEAU_CROYANT: "Nouveau Croyant",
  DISCIPLE_EN_FORMATION: "Disciple en Formation", DISCIPLE_CONFIRME: "Disciple Confirmé",
  EVANGELISATEUR_ACTIF: "Évangélisateur Actif",
}
const etapeCouleurs: Record<string, string> = {
  PREMIER_CONTACT: "bg-slate-100 text-slate-600", INTERET_SPIRITUEL: "bg-slate-100 text-slate-600",
  DECISION_DE_FOI: "bg-amber-100 text-amber-700", NOUVEAU_CROYANT: "bg-green-100 text-green-700",
  DISCIPLE_EN_FORMATION: "bg-blue-100 text-blue-700", DISCIPLE_CONFIRME: "bg-indigo-100 text-indigo-700",
  EVANGELISATEUR_ACTIF: "bg-emerald-100 text-emerald-700",
}

export default function MinistryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [ministry, setMinistry] = useState<MinistryDetail>(null)
  const [editing, setEditing] = useState(false)
  const [editNom, setEditNom] = useState("")
  const [editDesc, setEditDesc] = useState("")
  const [showAddMember, setShowAddMember] = useState(false)
  const [membersList, setMembersList] = useState<SimpleMember[]>([])
  const [selectedMember, setSelectedMember] = useState("")
  const [newRole, setNewRole] = useState("Membre")

  useEffect(() => {
    getMinistryById(id).then((m) => {
      setMinistry(m)
      if (m) { setEditNom(m.nom); setEditDesc(m.description || "") }
    })
  }, [id])

  const handleSave = async () => {
    if (!editNom) { toast.error("Nom requis"); return }
    try {
      await updateMinistry(id, { nom: editNom, description: editDesc || null })
      toast.success("Ministère mis à jour")
      setEditing(false)
      getMinistryById(id).then(setMinistry)
    } catch { toast.error("Erreur") }
  }

  const handleRemove = async (memberId: string, name: string) => {
    if (!confirm(`Retirer ${name} du ministère ?`)) return
    try {
      await removeMemberFromMinistry(memberId, id)
      toast.success("Membre retiré")
      getMinistryById(id).then(setMinistry)
    } catch { toast.error("Erreur") }
  }

  const handleShowAdd = async () => {
    setSelectedMember(""); setNewRole("Membre")
    try { const { members } = await getMembers("", {}, 1, 999); setMembersList(members) } catch { /* ignore */ }
    setShowAddMember(true)
  }

  const handleAddMember = async () => {
    if (!selectedMember) { toast.error("Sélectionnez un membre"); return }
    const { assignMemberToMinistry } = await import("@/app/actions")
    try {
      await assignMemberToMinistry(selectedMember, id, newRole)
      toast.success("Membre ajouté")
      setShowAddMember(false)
      getMinistryById(id).then(setMinistry)
    } catch { toast.error("Erreur (déjà membre ?)") }
  }

  if (!ministry) {
    return <div className="animate-pulse h-48 bg-slate-200 rounded-xl" />
  }

  return (
    <div>
      <button className="btn btn-ghost btn-sm mb-4 gap-2" onClick={() => router.push("/ministries")}>
        <ArrowLeft className="w-4 h-4" /> Retour aux ministères
      </button>

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <Cross className="w-7 h-7 text-emerald-600" />
            </div>
            <div>
              {editing ? (
                <input className="input input-bordered input-sm w-64" value={editNom}
                  onChange={(e) => setEditNom(e.target.value)} />
              ) : (
                <h1 className="text-2xl font-bold text-slate-900">{ministry.nom}</h1>
              )}
              <p className="text-sm text-slate-500">
                <Users className="w-3.5 h-3.5 inline mr-1" />
                {ministry.members.length} membre{ministry.members.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => setEditing(!editing)}>
            <Pencil className="w-4 h-4" /> {editing ? "Annuler" : "Modifier"}
          </button>
        </div>

        {editing && (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <textarea className="textarea textarea-bordered w-full text-sm" placeholder="Description..."
              rows={2} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
            <button className="btn btn-primary btn-sm" onClick={handleSave}>Enregistrer</button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-700">Membres ({ministry.members.length})</h3>
          <button className="btn btn-sm btn-ghost text-emerald-600 gap-1" onClick={handleShowAdd}>
            <Users className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>

        {ministry.members.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">Aucun membre dans ce ministère</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {ministry.members.map((mm) => {
              const m = mm.member
              return (
                <div key={mm.id} className="flex items-center gap-3 py-3 hover:bg-slate-50 -mx-5 px-5 transition-colors">
                  <Link href={`/members/${m.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-slate-300 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                      {(m.prenom[0] + m.nom[0]).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{m.prenom} {m.nom}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>Rôle : {mm.role || "Membre"}</span>
                        {m.telephone && <span>• {m.telephone}</span>}
                      </div>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${etapeCouleurs[m.etapeEvangelisation] || "bg-slate-100 text-slate-600"}`}>
                      {etapeLabels[m.etapeEvangelisation] || m.etapeEvangelisation}
                    </span>
                  </Link>
                  <button className="text-red-400 hover:text-red-600 p-1" onClick={() => handleRemove(m.id, `${m.prenom} ${m.nom}`)}>
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showAddMember && (
        <dialog className="modal modal-open" onClick={() => setShowAddMember(false)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowAddMember(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Ajouter un membre</h3>
            <div className="space-y-3">
              <select className="select select-bordered w-full" value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}>
                <option value="">Choisir un membre…</option>
                {membersList.map((m) => (
                  <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>
                ))}
              </select>
              <input className="input input-bordered w-full" placeholder="Rôle (ex: Responsable, Musicien…)"
                value={newRole} onChange={(e) => setNewRole(e.target.value)} />
              <button className="btn btn-primary w-full" onClick={handleAddMember}>Ajouter</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
