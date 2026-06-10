"use client"

import { useEffect, useState, useCallback } from "react"
import { getMinistries, createMinistry, deleteMinistry } from "@/app/actions"
import { useUser } from "@clerk/nextjs"
import { toast } from "react-toastify"
import Link from "next/link"
import { Plus, Users, Trash2, Cross } from "lucide-react"

type MinistryItem = Awaited<ReturnType<typeof getMinistries>>[number]

export default function MinistriesPage() {
  const { user } = useUser()
  const [ministries, setMinistries] = useState<MinistryItem[]>([])
  const [showModal, setShowModal] = useState(false)
  const [formNom, setFormNom] = useState("")
  const [formDesc, setFormDesc] = useState("")

  const fetchMinistries = useCallback(async () => {
    try { setMinistries(await getMinistries()) }
    catch { /* ignore */ }
  }, [])

  useEffect(() => { fetchMinistries() }, [fetchMinistries])

  const handleCreate = async () => {
    if (!formNom) { toast.error("Nom requis"); return }
    try {
      await createMinistry({ nom: formNom, description: formDesc, responsableId: user?.id || "" })
      toast.success("Ministère créé !")
      setShowModal(false); setFormNom(""); setFormDesc("")
      fetchMinistries()
    } catch { toast.error("Erreur") }
  }

  const handleDelete = async (id: string, nom: string) => {
    if (!confirm(`Supprimer le ministère "${nom}" ?`)) return
    try { await deleteMinistry(id); toast.success("Ministère supprimé"); fetchMinistries() }
    catch { toast.error("Erreur") }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ministères</h1>
          <p className="text-slate-500 text-sm">{ministries.length} ministère{ministries.length > 1 ? "s" : ""}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Nouveau Ministère
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {ministries.map((m) => (
          <div key={m.id} className="bg-white rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
            <Link href={`/ministries/${m.id}`} className="block p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <Cross className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-slate-900 text-lg">{m.nom}</h3>
              </div>
              {m.description && (
                <p className="text-sm text-slate-600 mb-3 line-clamp-2">{m.description}</p>
              )}
              <div className="text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>{m._count.members} membre{m._count.members > 1 ? "s" : ""}</span>
                </div>
              </div>
            </Link>
            <div className="px-5 pb-4 pt-0 flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 mt-3 pt-3">
              <span>Responsable : {m.responsable?.name || "—"}</span>
              <button className="text-red-400 hover:text-red-600" onClick={() => handleDelete(m.id, m.nom)}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {ministries.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
          <Cross className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          Aucun ministère. Créez votre premier département !
        </div>
      )}

      {showModal && (
        <dialog className="modal modal-open" onClick={() => setShowModal(false)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowModal(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Nouveau Ministère</h3>
            <div className="space-y-3">
              <input className="input input-bordered w-full" placeholder="Nom du ministère *" value={formNom}
                onChange={(e) => setFormNom(e.target.value)} />
              <textarea className="textarea textarea-bordered w-full" placeholder="Description..." rows={2}
                value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
              <button className="btn btn-primary w-full" onClick={handleCreate}>Créer le Ministère</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
