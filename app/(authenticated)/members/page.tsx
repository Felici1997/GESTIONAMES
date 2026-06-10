"use client"

import { useEffect, useState, useCallback } from "react"
import { Search, Plus, Users, X } from "lucide-react"
import Link from "next/link"
import { getMembers, getFilterOptions, createMember } from "@/app/actions"
import { toast } from "react-toastify"

type MemberSummary = {
  id: string
  nom: string
  prenom: string
  email: string | null
  telephone: string | null
  statutSpirituel: string
  etapeEvangelisation: string
  group: { id: string; nom: string } | null
  evangelisateur: { id: string; nom: string; prenom: string } | null
  _count: { filleuls: number }
}

const etapCouleurs: Record<string, string> = {
  PREMIER_CONTACT: "bg-slate-100 text-slate-700 border-slate-300",
  INTERET_SPIRITUEL: "bg-slate-100 text-slate-700 border-slate-300",
  DECISION_DE_FOI: "bg-amber-100 text-amber-700 border-amber-300",
  NOUVEAU_CROYANT: "bg-green-100 text-green-700 border-green-300",
  DISCIPLE_EN_FORMATION: "bg-blue-100 text-blue-700 border-blue-300",
  DISCIPLE_CONFIRME: "bg-indigo-100 text-indigo-700 border-indigo-300",
  EVANGELISATEUR_ACTIF: "bg-emerald-100 text-emerald-700 border-emerald-300",
}

const etapeLabels: Record<string, string> = {
  PREMIER_CONTACT: "Premier Contact",
  INTERET_SPIRITUEL: "Intérêt Spirituel",
  DECISION_DE_FOI: "Décision de Foi",
  NOUVEAU_CROYANT: "Nouveau Croyant",
  DISCIPLE_EN_FORMATION: "Disciple en Formation",
  DISCIPLE_CONFIRME: "Disciple Confirmé",
  EVANGELISATEUR_ACTIF: "Évangélisateur Actif",
}

const statutLabels: Record<string, string> = {
  CONVERTI: "Converti",
  BAPTISE: "Baptisé",
  DISCIPLE: "Disciple",
  LEADER: "Leader",
  PASTEUR: "Pasteur",
}

function getInitiales(prenom: string, nom: string) {
  return (prenom[0] + nom[0]).toUpperCase()
}

function getAvatarCouleur(etape: string): string {
  const map: Record<string, string> = {
    PREMIER_CONTACT: "bg-slate-400",
    INTERET_SPIRITUEL: "bg-slate-500",
    DECISION_DE_FOI: "bg-amber-500",
    NOUVEAU_CROYANT: "bg-green-500",
    DISCIPLE_EN_FORMATION: "bg-blue-500",
    DISCIPLE_CONFIRME: "bg-indigo-500",
    EVANGELISATEUR_ACTIF: "bg-emerald-500",
  }
  return map[etape] || "bg-slate-400"
}

export default function MembersPage() {
  const [members, setMembers] = useState<MemberSummary[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState("")
  const [filterStatut, setFilterStatut] = useState("")
  const [filterEtape, setFilterEtape] = useState("")
  const [filterGroupe, setFilterGroupe] = useState("")
  const [groups, setGroups] = useState<{ id: string; nom: string }[]>([])
  const [showNewModal, setShowNewModal] = useState(false)
  const [loading, setLoading] = useState(true)

  // New member form
  const [formNom, setFormNom] = useState("")
  const [formPrenom, setFormPrenom] = useState("")
  const [formEmail, setFormEmail] = useState("")
  const [formTel, setFormTel] = useState("")
  const [formStatut, setFormStatut] = useState("CONVERTI")
  const [formEtape, setFormEtape] = useState("PREMIER_CONTACT")
  const [formGroupe, setFormGroupe] = useState("")

  const fetchMembers = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getMembers(search, {
        statut: filterStatut || undefined,
        etape: filterEtape || undefined,
        groupeId: filterGroupe || undefined,
      }, page)
      setMembers(result.members as unknown as MemberSummary[])
      setTotal(result.total)
      setPages(result.pages)
    } catch {
    } finally {
      setLoading(false)
    }
  }, [search, filterStatut, filterEtape, filterGroupe, page])

  useEffect(() => { fetchMembers() }, [fetchMembers])

  useEffect(() => {
    getFilterOptions().then((r) => setGroups(r.groups))
  }, [])

  const handleCreate = async () => {
    if (!formNom || !formPrenom) {
      toast.error("Nom et prénom sont requis")
      return
    }
    try {
      await createMember({
        nom: formNom, prenom: formPrenom,
        email: formEmail || undefined, telephone: formTel || undefined,
        statutSpirituel: formStatut, etapeEvangelisation: formEtape,
        groupId: formGroupe || undefined,
      })
      toast.success("Membre créé !")
      setShowNewModal(false)
      setFormNom(""); setFormPrenom(""); setFormEmail(""); setFormTel("")
      setFormStatut("CONVERTI"); setFormEtape("PREMIER_CONTACT"); setFormGroupe("")
      fetchMembers()
    } catch {
      toast.error("Erreur lors de la création")
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Membres</h1>
          <p className="text-slate-500 text-sm">{total} membre{total > 1 ? "s" : ""}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowNewModal(true)}>
          <Plus className="w-4 h-4" /> Nouveau Membre
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="join flex-1 min-w-[200px]">
          <div className="join-item flex items-center bg-white border border-slate-300 px-3 rounded-l-lg">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            className="join-item input input-bordered w-full border-slate-300"
            placeholder="Rechercher un membre..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <select className="select select-bordered border-slate-300" value={filterStatut} onChange={(e) => { setFilterStatut(e.target.value); setPage(1) }}>
          <option value="">Tous les statuts</option>
          {Object.entries(statutLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select className="select select-bordered border-slate-300" value={filterEtape} onChange={(e) => { setFilterEtape(e.target.value); setPage(1) }}>
          <option value="">Toutes les étapes</option>
          {Object.entries(etapeLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select className="select select-bordered border-slate-300" value={filterGroupe} onChange={(e) => { setFilterGroupe(e.target.value); setPage(1) }}>
          <option value="">Tous les groupes</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>{g.nom}</option>
          ))}
        </select>
        {(search || filterStatut || filterEtape || filterGroupe) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(""); setFilterStatut(""); setFilterEtape(""); setFilterGroupe(""); setPage(1) }}>
            <X className="w-4 h-4" /> Réinitialiser
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-slate-200" />
                <div className="flex-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
              <div className="h-3 bg-slate-200 rounded w-1/3 mb-2" />
              <div className="h-3 bg-slate-200 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-1">Aucun membre trouvé</h3>
          <p className="text-slate-400">Modifiez vos filtres ou créez un nouveau membre</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((m) => (
              <Link
                key={m.id}
                href={`/members/${m.id}`}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-emerald-300 transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full ${getAvatarCouleur(m.etapeEvangelisation)} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                    {getInitiales(m.prenom, m.nom)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                        {m.prenom} {m.nom}
                      </h3>
                      {m._count.filleuls > 0 && (
                        <span className="text-emerald-500 text-xs" title={`${m._count.filleuls} filleul${m._count.filleuls > 1 ? "s" : ""}`}>
                          🌱 {m._count.filleuls}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 truncate">{m.telephone || m.email || "—"}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${etapCouleurs[m.etapeEvangelisation] || "bg-slate-100 text-slate-600"}`}>
                        {etapeLabels[m.etapeEvangelisation] || m.etapeEvangelisation}
                      </span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-300">
                        {statutLabels[m.statutSpirituel] || m.statutSpirituel}
                      </span>
                    </div>
                    {m.group && (
                      <p className="text-xs text-slate-400 mt-2">
                        📍 {m.group.nom}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button className="btn btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
              <span className="flex items-center text-sm text-slate-500 px-3">
                Page {page} sur {pages}
              </span>
              <button className="btn btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant</button>
            </div>
          )}
        </>
      )}

      {/* New Member Modal */}
      {showNewModal && (
        <dialog className="modal modal-open" onClick={() => setShowNewModal(false)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowNewModal(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Nouveau Membre</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input className="input input-bordered w-full" placeholder="Prénom" value={formPrenom} onChange={(e) => setFormPrenom(e.target.value)} />
                <input className="input input-bordered w-full" placeholder="Nom" value={formNom} onChange={(e) => setFormNom(e.target.value)} />
              </div>
              <input className="input input-bordered w-full" placeholder="Email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
              <input className="input input-bordered w-full" placeholder="Téléphone" value={formTel} onChange={(e) => setFormTel(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <select className="select select-bordered w-full" value={formStatut} onChange={(e) => setFormStatut(e.target.value)}>
                  <option value="CONVERTI">Converti</option>
                  <option value="BAPTISE">Baptisé</option>
                  <option value="DISCIPLE">Disciple</option>
                  <option value="LEADER">Leader</option>
                  <option value="PASTEUR">Pasteur</option>
                </select>
                <select className="select select-bordered w-full" value={formEtape} onChange={(e) => setFormEtape(e.target.value)}>
                  <option value="PREMIER_CONTACT">Premier Contact</option>
                  <option value="INTERET_SPIRITUEL">Intérêt Spirituel</option>
                  <option value="DECISION_DE_FOI">Décision de Foi</option>
                  <option value="NOUVEAU_CROYANT">Nouveau Croyant</option>
                  <option value="DISCIPLE_EN_FORMATION">Disciple en Formation</option>
                  <option value="DISCIPLE_CONFIRME">Disciple Confirmé</option>
                  <option value="EVANGELISATEUR_ACTIF">Évangélisateur Actif</option>
                </select>
              </div>
              <select className="select select-bordered w-full" value={formGroupe} onChange={(e) => setFormGroupe(e.target.value)}>
                <option value="">Pas de groupe</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
              </select>
              <button className="btn btn-primary w-full mt-2" onClick={handleCreate}>
                Créer le Membre
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
