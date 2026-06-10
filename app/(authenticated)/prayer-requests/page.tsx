"use client"

import { useEffect, useState, useCallback } from "react"
import { getPrayerRequests, createPrayerRequest, updatePrayerRequest, deletePrayerRequest, getMembers } from "@/app/actions"
import { toast } from "react-toastify"
import Link from "next/link"
import { Plus, FilterX, Search } from "lucide-react"

const categorieLabels: Record<string, string> = {
  SANTE: "Santé", FAMILLE: "Famille", SPIRITUEL: "Spirituel",
  TRAVAIL: "Travail", FINANCES: "Finances", RELATION: "Relation", AUTRE: "Autre",
}
const categorieColors: Record<string, string> = {
  SANTE: "bg-red-100 text-red-700", FAMILLE: "bg-amber-100 text-amber-700",
  SPIRITUEL: "bg-purple-100 text-purple-700", TRAVAIL: "bg-blue-100 text-blue-700",
  FINANCES: "bg-green-100 text-green-700", RELATION: "bg-pink-100 text-pink-700",
  AUTRE: "bg-slate-100 text-slate-600",
}
const statutBadge: Record<string, string> = {
  EN_PRIERE: "badge-warning", EXAUCEE: "badge-success", CLOTUREE: "badge-ghost",
}
const statutLabels: Record<string, string> = {
  EN_PRIERE: "En Prière", EXAUCEE: "Exaucée", CLOTUREE: "Clôturée",
}

type PrayerItem = Awaited<ReturnType<typeof getPrayerRequests>>[number]
type MemberOption = { id: string; nom: string; prenom: string }

export default function PrayerRequestsPage() {
  const [prayers, setPrayers] = useState<PrayerItem[]>([])
  const [filterStatut, setFilterStatut] = useState("")
  const [filterCategorie, setFilterCategorie] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [members, setMembers] = useState<MemberOption[]>([])
  const [memberSearch, setMemberSearch] = useState("")
  const [selectedMember, setSelectedMember] = useState("")

  // Form
  const [formTitre, setFormTitre] = useState("")
  const [formDesc, setFormDesc] = useState("")
  const [formCategorie, setFormCategorie] = useState("AUTRE")

  // Testimony modal
  const [testimonyTarget, setTestimonyTarget] = useState<PrayerItem | null>(null)
  const [testimonyText, setTestimonyText] = useState("")

  const fetchPrayers = useCallback(async () => {
    try {
      const result = await getPrayerRequests({
        statut: filterStatut || undefined,
        categorie: filterCategorie || undefined,
      })
      setPrayers(result)
    } catch { /* ignore */ }
  }, [filterStatut, filterCategorie])

  useEffect(() => { fetchPrayers() }, [fetchPrayers])

  useEffect(() => {
    if (showModal) {
      getMembers("", {}, 1, 100).then((r) => setMembers(r.members as unknown as MemberOption[]))
    }
  }, [showModal])

  const handleCreate = async () => {
    if (!formTitre || !selectedMember) {
      toast.error("Titre et membre requis")
      return
    }
    try {
      await createPrayerRequest({
        titre: formTitre, description: formDesc,
        categorie: formCategorie, memberId: selectedMember,
      })
      toast.success("Requête créée !")
      setShowModal(false)
      setFormTitre(""); setFormDesc(""); setFormCategorie("AUTRE"); setSelectedMember(""); setMemberSearch("")
      fetchPrayers()
    } catch { toast.error("Erreur") }
  }

  const handleMarkAnswered = async (p: PrayerItem) => {
    setTestimonyTarget(p)
    setTestimonyText("")
  }

  const submitTestimony = async () => {
    if (!testimonyTarget) return
    try {
      await updatePrayerRequest(testimonyTarget.id, {
        statut: "EXAUCEE", temoignage: testimonyText || undefined,
      })
      toast.success("🙌 Requête marquée comme exaucée !")
      setTestimonyTarget(null)
      fetchPrayers()
    } catch { toast.error("Erreur") }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette requête ?")) return
    try {
      await deletePrayerRequest(id)
      toast.success("Requête supprimée")
      fetchPrayers()
    } catch { toast.error("Erreur") }
  }

  const filteredMembers = members.filter((m) => {
    if (!memberSearch) return true
    const q = memberSearch.toLowerCase()
    return m.nom.toLowerCase().includes(q) || m.prenom.toLowerCase().includes(q)
  })

  const enPriere = prayers.filter((p) => p.statut === "EN_PRIERE")
  const exaucees = prayers.filter((p) => p.statut === "EXAUCEE")
  const cloturees = prayers.filter((p) => p.statut === "CLOTUREE")

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Requêtes de Prière</h1>
          <p className="text-slate-500 text-sm">{enPriere.length} en prière · {exaucees.length} exaucée{exaucees.length > 1 ? "s" : ""}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Nouvelle Requête
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select className="select select-bordered select-sm border-slate-300" value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="EN_PRIERE">En Prière</option>
          <option value="EXAUCEE">Exaucée</option>
          <option value="CLOTUREE">Clôturée</option>
        </select>
        <select className="select select-bordered select-sm border-slate-300" value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value)}>
          <option value="">Toutes les catégories</option>
          {Object.entries(categorieLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        {(filterStatut || filterCategorie) && (
          <button className="btn btn-ghost btn-xs" onClick={() => { setFilterStatut(""); setFilterCategorie("") }}>
            <FilterX className="w-3 h-3" /> Réinitialiser
          </button>
        )}
      </div>

      <div className="space-y-6">
        {enPriere.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold text-amber-600 flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> En Prière ({enPriere.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {enPriere.map((p) => renderCard(p))}
            </div>
          </section>
        )}

        {exaucees.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold text-emerald-600 flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Exaucées ({exaucees.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {exaucees.map((p) => renderCard(p))}
            </div>
          </section>
        )}

        {cloturees.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold text-slate-500 flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-slate-400" /> Clôturées ({cloturees.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {cloturees.map((p) => renderCard(p))}
            </div>
          </section>
        )}

        {prayers.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
            Aucune requête de prière
          </div>
        )}
      </div>

      {/* New Prayer Request Modal */}
      {showModal && (
        <dialog className="modal modal-open" onClick={() => setShowModal(false)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowModal(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Nouvelle Requête de Prière</h3>
            <div className="space-y-3">
              <input className="input input-bordered w-full" placeholder="Titre de la requête..." value={formTitre} onChange={(e) => setFormTitre(e.target.value)} />
              <textarea className="textarea textarea-bordered w-full" placeholder="Description (optionnelle)..." rows={3} value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
              <select className="select select-bordered w-full" value={formCategorie} onChange={(e) => setFormCategorie(e.target.value)}>
                {Object.entries(categorieLabels).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              <div>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className="input input-bordered w-full pl-9" placeholder="Rechercher un membre..." value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} />
                </div>
                <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-lg">
                  {filteredMembers.length === 0 ? (
                    <p className="text-sm text-slate-400 p-2">Aucun membre trouvé</p>
                  ) : (
                    filteredMembers.map((m) => (
                      <button key={m.id}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-100 transition-colors ${selectedMember === m.id ? "bg-emerald-50 text-emerald-700 font-medium" : "text-slate-700"}`}
                        onClick={() => { setSelectedMember(m.id); setMemberSearch(`${m.prenom} ${m.nom}`) }}
                      >
                        {m.prenom} {m.nom}
                      </button>
                    ))
                  )}
                </div>
              </div>
              <button className="btn btn-primary w-full" onClick={handleCreate}>Créer la Requête</button>
            </div>
          </div>
        </dialog>
      )}

      {/* Testimony Modal */}
      {testimonyTarget && (
        <dialog className="modal modal-open" onClick={() => setTestimonyTarget(null)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setTestimonyTarget(null)}>✕</button>
            <h3 className="font-bold text-lg mb-1">🙌 Exaucée !</h3>
            <p className="text-sm text-slate-500 mb-4">&ldquo;{testimonyTarget.titre}&rdquo;</p>
            <textarea className="textarea textarea-bordered w-full" placeholder="Témoignage (optionnel) — Dieu a répondu comment ?" rows={4} value={testimonyText} onChange={(e) => setTestimonyText(e.target.value)} />
            <button className="btn btn-success w-full mt-3" onClick={submitTestimony}>
              Marquer comme Exaucée 🙌
            </button>
          </div>
        </dialog>
      )}
    </div>
  )

  function renderCard(p: PrayerItem) {
    return (
      <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-sm transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-slate-900">{p.titre}</h3>
          <span className={`badge badge-sm ${statutBadge[p.statut] || "badge-ghost"} flex-shrink-0`}>
            {statutLabels[p.statut] || p.statut}
          </span>
        </div>

        <span className={`text-xs font-medium px-2 py-0.5 rounded ${categorieColors[p.categorie] || "bg-slate-100 text-slate-600"}`}>
          {categorieLabels[p.categorie] || p.categorie}
        </span>

        {p.description && (
          <p className="text-sm text-slate-600 mt-2 line-clamp-2">{p.description}</p>
        )}

        {p.temoignage && p.statut === "EXAUCEE" && (
          <div className="mt-3 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
            <p className="text-xs text-emerald-500 font-medium mb-1">🙌 Témoignage</p>
            <p className="text-sm text-emerald-700">{p.temoignage}</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <Link href={`/members/${p.memberId}`} className="text-xs text-slate-500 hover:text-emerald-600 hover:underline">
            {p.member?.prenom} {p.member?.nom}
          </Link>
          <div className="flex gap-1">
            {p.statut === "EN_PRIERE" && (
              <button className="btn btn-ghost btn-xs text-emerald-600" onClick={() => handleMarkAnswered(p)} title="Marquer exaucée">
                🙌
              </button>
            )}
            <button className="btn btn-ghost btn-xs text-red-400" onClick={() => handleDelete(p.id)} title="Supprimer">
              🗑
            </button>
          </div>
        </div>
      </div>
    )
  }
}
