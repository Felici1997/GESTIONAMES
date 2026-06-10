"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getGroupById, updateGroup } from "@/app/actions"
import { toast } from "react-toastify"
import Link from "next/link"
import { ArrowLeft, Home, Users, Clock, MapPin, Pencil, UserPlus } from "lucide-react"

type GroupDetail = Awaited<ReturnType<typeof getGroupById>>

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

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [group, setGroup] = useState<GroupDetail>(null)
  const [editing, setEditing] = useState(false)
  const [editNom, setEditNom] = useState("")
  const [editDesc, setEditDesc] = useState("")
  const [editJour, setEditJour] = useState("")
  const [editHeure, setEditHeure] = useState("")
  const [editLieu, setEditLieu] = useState("")

  useEffect(() => {
    getGroupById(id).then((g) => {
      setGroup(g)
      if (g) {
        setEditNom(g.nom); setEditDesc(g.description || "")
        setEditJour(g.jourReunion || ""); setEditHeure(g.heureReunion || "")
        setEditLieu(g.lieu || "")
      }
    })
  }, [id])

  const handleSave = async () => {
    if (!editNom) { toast.error("Nom requis"); return }
    try {
      await updateGroup(id, {
        nom: editNom, description: editDesc || null,
        jourReunion: editJour || null, heureReunion: editHeure || null,
        lieu: editLieu || null,
      })
      toast.success("Groupe mis à jour")
      setEditing(false)
      getGroupById(id).then(setGroup)
    } catch { toast.error("Erreur") }
  }

  if (!group) {
    return <div className="animate-pulse h-48 bg-slate-200 rounded-xl" />
  }

  const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]

  return (
    <div>
      <button className="btn btn-ghost btn-sm mb-4 gap-2" onClick={() => router.push("/groups")}>
        <ArrowLeft className="w-4 h-4" /> Retour aux groupes
      </button>

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-100 p-3 rounded-xl">
              <Home className="w-7 h-7 text-indigo-600" />
            </div>
            <div>
              {editing ? (
                <div className="space-y-2">
                  <input className="input input-bordered input-sm w-64" value={editNom}
                    onChange={(e) => setEditNom(e.target.value)} />
                </div>
              ) : (
                <h1 className="text-2xl font-bold text-slate-900">{group.nom}</h1>
              )}
              <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{group.members.length} membre{group.members.length > 1 ? "s" : ""}</span>
                <span>Responsable : {group.responsable?.name || "—"}</span>
              </div>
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
            <div className="grid grid-cols-3 gap-3">
              <select className="select select-bordered select-sm" value={editJour}
                onChange={(e) => setEditJour(e.target.value)}>
                <option value="">Jour</option>
                {jours.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
              <input className="input input-bordered input-sm" type="time" value={editHeure}
                onChange={(e) => setEditHeure(e.target.value)} />
              <input className="input input-bordered input-sm" placeholder="Lieu" value={editLieu}
                onChange={(e) => setEditLieu(e.target.value)} />
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleSave}>Enregistrer</button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 mb-3">Informations</h3>
            <div className="space-y-3 text-sm text-slate-600">
              {group.description && <p>{group.description}</p>}
              {group.jourReunion && (
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400" />
                  {group.jourReunion}{group.heureReunion ? ` à ${group.heureReunion}` : ""}</div>
              )}
              {group.lieu && (
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" />{group.lieu}</div>
              )}
              <div className="flex items-center gap-2"><Users className="w-4 h-4 text-slate-400" />
                Responsable : {group.responsable?.name || "—"}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-700">Membres ({group.members.length})</h3>
              <Link href="/members" className="btn btn-sm btn-ghost text-emerald-600 gap-1">
                <UserPlus className="w-3.5 h-3.5" /> Ajouter
              </Link>
            </div>

            {group.members.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">Aucun membre dans ce groupe</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {group.members.map((m) => (
                  <Link key={m.id} href={`/members/${m.id}`}
                    className="flex items-center gap-3 py-3 hover:bg-slate-50 -mx-5 px-5 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-slate-300 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                      {(m.prenom[0] + m.nom[0]).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{m.prenom} {m.nom}</p>
                      <p className="text-xs text-slate-400 truncate">{m.telephone || m.email || "—"}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${etapeCouleurs[m.etapeEvangelisation] || "bg-slate-100 text-slate-600"}`}>
                      {etapeLabels[m.etapeEvangelisation] || m.etapeEvangelisation}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
