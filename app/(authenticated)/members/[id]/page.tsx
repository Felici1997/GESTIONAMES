"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { getMemberById, createFollowUp, getParcoursActions, updateParcoursAction, advanceEtape } from "@/app/actions"
import { ETAPES } from "@/app/lib/parcours"
import { toast } from "react-toastify"
import {
  ArrowLeft, Phone, Mail, MapPin, Calendar, Church, Users,
  UserCheck, TreePine, Zap, Pencil, Trash2, Home, Plus,
  CheckCircle2, ChevronRight, Sparkles,
} from "lucide-react"
import Link from "next/link"

type MemberDetail = NonNullable<Awaited<ReturnType<typeof getMemberById>>>
type MemberFilleul = MemberDetail["filleuls"][number]
type MemberMinistere = MemberDetail["ministries"][number]
type MemberFollowUp = MemberDetail["followUps"][number]
type MemberPrayer = MemberDetail["prayerRequests"][number]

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
  CONVERTI: "Converti", BAPTISE: "Baptisé",
  DISCIPLE: "Disciple", LEADER: "Leader", PASTEUR: "Pasteur",
}

const etapeBadge: Record<string, string> = {
  PREMIER_CONTACT: "badge-ghost", INTERET_SPIRITUEL: "badge-ghost",
  DECISION_DE_FOI: "badge-warning", NOUVEAU_CROYANT: "badge-success",
  DISCIPLE_EN_FORMATION: "badge-info", DISCIPLE_CONFIRME: "badge-primary",
  EVANGELISATEUR_ACTIF: "badge-accent",
}

const statutBadge: Record<string, string> = {
  CONVERTI: "badge-outline badge-warning", BAPTISE: "badge-outline badge-info",
  DISCIPLE: "badge-outline badge-primary", LEADER: "badge-outline badge-accent",
  PASTEUR: "badge-outline badge-secondary",
}

const followUpTypeLabels: Record<string, string> = {
  VISITE: "Visite", APPEL_TELEPHONIQUE: "Appel", RENDEZ_VOUS: "Rendez-vous",
  CULTE: "Culte", AUTRE: "Autre",
}

const followUpTypeIcon: Record<string, string> = {
  VISITE: "🏠", APPEL_TELEPHONIQUE: "📞", RENDEZ_VOUS: "📅", CULTE: "⛪", AUTRE: "📌",
}

const prayerStatusLabels: Record<string, string> = {
  EN_PRIERE: "En Prière", EXAUCEE: "Exaucée", CLOTUREE: "Clôturée",
}

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [member, setMember] = useState<Awaited<ReturnType<typeof getMemberById>>>(null)
  const [showFollowUpModal, setShowFollowUpModal] = useState(false)
  const [fuType, setFuType] = useState("VISITE")
  const [fuDate, setFuDate] = useState(new Date().toISOString().slice(0, 10))
  const [fuNotes, setFuNotes] = useState("")
  const [activeTab, setActiveTab] = useState<"infos" | "suivi" | "priere" | "parcours">("infos")
  const [editing, setEditing] = useState(false)
  const [parcoursActions, setParcoursActions] = useState<Awaited<ReturnType<typeof getParcoursActions>>>([])
  const [parcoursLoading, setParcoursLoading] = useState(false)

  useEffect(() => {
    getMemberById(id).then(setMember)
  }, [id])

  const loadParcours = useCallback(async () => {
    if (!member) return
    setParcoursLoading(true)
    try {
      setParcoursActions(await getParcoursActions(member.id))
    } catch { /* ignore */ }
    setParcoursLoading(false)
  }, [member])

  useEffect(() => {
    if (activeTab === "parcours") loadParcours()
  }, [activeTab, loadParcours])

  if (!member) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="h-4 bg-slate-200 rounded w-1/4" />
        <div className="h-48 bg-slate-200 rounded-xl" />
      </div>
    )
  }

  const handleDelete = async () => {
    if (!confirm("Supprimer ce membre ? Cette action est irréversible.")) return
    try {
      const { deleteMember } = await import("@/app/actions")
      await deleteMember(id)
      toast.success("Membre supprimé")
      router.push("/members")
    } catch {
      toast.error("Erreur lors de la suppression")
    }
  }

  const formatDate = (d: Date | string | null | undefined) => d ? new Date(d).toLocaleDateString("fr-FR") : "—"

  const dons: string[] = member.donsSpirituels ? JSON.parse(member.donsSpirituels) : []

  return (
    <div>
      <button className="btn btn-ghost btn-sm mb-4 gap-2" onClick={() => router.push("/members")}>
        <ArrowLeft className="w-4 h-4" /> Retour aux membres
      </button>

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-xl">
              {(member.prenom[0] + member.nom[0]).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{member.prenom} {member.nom}</h1>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className={`badge ${etapeBadge[member.etapeEvangelisation] || "badge-ghost"}`}>
                  {etapeLabels[member.etapeEvangelisation] || member.etapeEvangelisation}
                </span>
                <span className={`badge ${statutBadge[member.statutSpirituel] || "badge-ghost"}`}>
                  {statutLabels[member.statutSpirituel] || member.statutSpirituel}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(!editing)}>
              <Pencil className="w-4 h-4" /> Modifier
            </button>
            <button className="btn btn-outline btn-error btn-sm" onClick={handleDelete}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><UserCheck className="w-4 h-4" /> Informations</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600"><Mail className="w-4 h-4 text-slate-400" />{member.email || "—"}</div>
              <div className="flex items-center gap-2 text-slate-600"><Phone className="w-4 h-4 text-slate-400" />{member.telephone || "—"}</div>
              <div className="flex items-center gap-2 text-slate-600"><MapPin className="w-4 h-4 text-slate-400" />{member.adresse || "—"}</div>
              <div className="flex items-center gap-2 text-slate-600"><Calendar className="w-4 h-4 text-slate-400" />Né(e) le {formatDate(member.dateNaissance)}</div>
              <div className="flex items-center gap-2 text-slate-600"><Users className="w-4 h-4 text-slate-400" />{member.situationFamiliale || "—"}</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><Church className="w-4 h-4" /> Spirituel</h3>
            <div className="space-y-3 text-sm">
              <div><span className="text-slate-400">Conversion :</span> <span className="text-slate-700">{formatDate(member.dateConversion)}</span></div>
              <div><span className="text-slate-400">Baptême :</span> <span className="text-slate-700">{formatDate(member.dateBapteme)}</span></div>
              <div><span className="text-slate-400">Arrivée à l&apos;église :</span> <span className="text-slate-700">{formatDate(member.dateArriveeEglise)}</span></div>
              {dons.length > 0 && (
                <div>
                  <span className="text-slate-400 block mb-1">Dons spirituels :</span>
                  <div className="flex flex-wrap gap-1">
                    {dons.map((d) => <span key={d} className="badge badge-sm badge-outline">{d}</span>)}
                  </div>
            </div>
          )}

          {activeTab === "parcours" && (
            <div>
              {parcoursLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-8 bg-slate-200 rounded w-3/4" />
                  <div className="h-32 bg-slate-200 rounded-xl" />
                  <div className="h-32 bg-slate-200 rounded-xl" />
                </div>
              ) : parcoursActions.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400">
                  <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                  Chargement du parcours...
                </div>
              ) : (
                <div className="space-y-4">
                  {ETAPES.map((etapeDef, ei) => {
                    const etapeActions = parcoursActions.filter((a) =>
                      etapeDef.actions.some((ad) => ad.stepKey === a.stepKey)
                    )
                    const done = etapeActions.filter((a) => a.completed).length
                    const total = etapeActions.length
                    const isCurrent = member?.etapeEvangelisation === etapeDef.key
                    const pastEtape = ETAPES.findIndex((e) => e.key === member?.etapeEvangelisation)
                    const isPast = ei < pastEtape
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0

                    return (
                      <div key={etapeDef.key} className={`bg-white rounded-xl border transition-all ${
                        isCurrent ? "border-emerald-400 shadow-md ring-1 ring-emerald-200" : isPast ? "border-slate-200 opacity-70" : "border-slate-200"
                      }`}>
                        <div className="p-4 flex items-center gap-3 border-b border-slate-100">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            isCurrent ? "bg-emerald-100 text-emerald-600" :
                            isPast && done === total ? "bg-emerald-500 text-white" :
                            "bg-slate-100 text-slate-400"
                          }`}>
                            {isPast && done === total ? <CheckCircle2 className="w-5 h-5" /> : ei + 1}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-900 text-sm">{etapeDef.label}</h3>
                            <p className="text-xs text-slate-400">{etapeDef.desc}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-medium text-slate-500">{done}/{total}</span>
                            <div className="w-16 h-1.5 bg-slate-200 rounded-full mt-1">
                              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>

                        <div className="divide-y divide-slate-50">
                          {etapeDef.actions.map((actionDef) => {
                            const action = parcoursActions.find((a) => a.stepKey === actionDef.stepKey)
                            if (!action) return null
                            return (
                              <label key={action.id} className={`flex items-start gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors ${
                                action.completed ? "text-slate-400" : "text-slate-700"
                              }`}>
                                <input
                                  type="checkbox"
                                  className="checkbox checkbox-sm checkbox-success mt-0.5"
                                  checked={action.completed}
                                  onChange={async () => {
                                    await updateParcoursAction(action.id, { completed: !action.completed })
                                    loadParcours()
                                  }}
                                />
                                <div className="flex-1 min-w-0">
                                  <span className={`text-sm ${action.completed ? "line-through" : ""}`}>{actionDef.label}</span>
                                  {actionDef.notes && (
                                    <textarea
                                      className="textarea textarea-bordered text-xs w-full mt-1"
                                      rows={1}
                                      placeholder="Notes..."
                                      value={action.notes || ""}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={async (e) => {
                                        await updateParcoursAction(action.id, { notes: e.target.value })
                                      }}
                                    />
                                  )}
                                  {actionDef.date && (
                                    <input
                                      type="date"
                                      className="input input-bordered input-xs w-full mt-1"
                                      value={action.date ? new Date(action.date).toISOString().slice(0, 10) : ""}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={async (e) => {
                                        await updateParcoursAction(action.id, { date: e.target.value || null })
                                      }}
                                    />
                                  )}
                                </div>
                              </label>
                            )
                          })}
                        </div>

                        {isCurrent && total > 0 && done === total && (
                          <div className="p-3 bg-emerald-50 border-t border-emerald-200 flex items-center justify-between">
                            <span className="text-sm text-emerald-700 font-medium">Toutes les actions complétées ✓</span>
                            {ei < ETAPES.length - 1 && (
                              <button
                                className="btn btn-sm btn-success gap-1"
                                onClick={async () => {
                                  if (!member) return
                                  const nextEtape = ETAPES[ei + 1].key
                                  await advanceEtape(member.id, nextEtape)
                                  getMemberById(member.id).then(setMember)
                                  loadParcours()
                                  toast.success(`${etapeDef.label} → ${ETAPES[ei + 1].label}`)
                                }}
                              >
                                Passer à l&apos;étape suivante <ChevronRight className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
          </div>

          {member.group && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Home className="w-4 h-4" /> Groupe</h3>
              <Link href={`/groups/${member.group.id}`} className="text-emerald-600 hover:underline text-sm font-medium">
                {member.group.nom}
              </Link>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><TreePine className="w-4 h-4" /> Parrainage</h3>
            {member.evangelisateur ? (
              <div className="text-sm mb-3">
                <span className="text-slate-400">Évangélisé par :</span>{' '}
                <Link href={`/members/${member.evangelisateur.id}`} className="text-emerald-600 hover:underline font-medium">
                  {member.evangelisateur.prenom} {member.evangelisateur.nom}
                </Link>
              </div>
            ) : (
              <p className="text-sm text-slate-400 mb-3">Aucun évangélisateur</p>
            )}
            {member.filleuls?.length > 0 && (
              <div>
                <span className="text-slate-400 text-sm block mb-1">Filleuls ({member.filleuls.length}) :</span>
                <div className="space-y-1">
                  {member.filleuls.map((f: MemberFilleul) => (
                    <Link key={f.id} href={`/members/${f.id}`} className="block text-sm text-emerald-600 hover:underline">
                      🌱 {f.prenom} {f.nom}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {member.ministries?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><Zap className="w-4 h-4" /> Ministères</h3>
              <div className="space-y-2">
                {member.ministries.map((mm: MemberMinistere) => (
                  <div key={mm.id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 font-medium">{mm.ministry.nom}</span>
                    {mm.role && <span className="badge badge-sm badge-ghost">{mm.role}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="tabs tabs-boxed bg-white border border-slate-200 mb-4">
            <button className={`tab ${activeTab === "infos" ? "tab-active" : ""}`} onClick={() => setActiveTab("infos")}>Notes</button>
            <button className={`tab ${activeTab === "suivi" ? "tab-active" : ""}`} onClick={() => setActiveTab("suivi")}>
              Suivi Pastoral ({member.followUps?.length || 0})
            </button>
            <button className={`tab ${activeTab === "priere" ? "tab-active" : ""}`} onClick={() => setActiveTab("priere")}>
              Requêtes de Prière ({member.prayerRequests?.length || 0})
            </button>
            <button className={`tab ${activeTab === "parcours" ? "tab-active" : ""}`} onClick={() => setActiveTab("parcours")}>
              <Sparkles className="w-3.5 h-3.5 inline mr-1" /> Parcours
            </button>
          </div>

          {activeTab === "infos" && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-700 mb-2">Notes</h3>
              <p className="text-sm text-slate-600">{member.notes || "Aucune note pour ce membre."}</p>
            </div>
          )}

          {activeTab === "suivi" && (
            <div className="space-y-3">
              <div className="flex justify-end mb-2">
                <button className="btn btn-sm btn-primary" onClick={() => setShowFollowUpModal(true)}>
                  <Plus className="w-4 h-4" /> Ajouter un suivi
                </button>
              </div>
              {(member.followUps?.length || 0) === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400">
                  Aucun suivi pastoral pour ce membre
                </div>
              ) : (
                member.followUps?.map((f: MemberFollowUp) => (
                  <div key={f.id} className="bg-white rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{followUpTypeIcon[f.type] || "📌"}</span>
                        <span className="font-medium text-slate-700">{followUpTypeLabels[f.type] || f.type}</span>
                        <span className={`badge badge-sm ${f.statut === "EFFECTUE" ? "badge-success" : f.statut === "PLANIFIE" ? "badge-info" : "badge-ghost"}`}>
                          {f.statut === "EFFECTUE" ? "Effectué" : f.statut === "PLANIFIE" ? "Planifié" : "Reporté"}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">{new Date(f.date).toLocaleDateString("fr-FR")}</span>
                    </div>
                    {f.notes && <p className="text-sm text-slate-600 mt-2">{f.notes}</p>}
                    <p className="text-xs text-slate-400 mt-1">Par {f.suiviPar?.name || "—"}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "priere" && (
            <div className="space-y-3">
              <div className="flex justify-end mb-2">
                <button className="btn btn-sm btn-primary" onClick={async () => {
                  const { createPrayerRequest } = await import("@/app/actions")
                  const titre = prompt("Titre de la requête de prière :")
                  if (!titre || !member) return
                  try {
                    await createPrayerRequest({ titre, memberId: member.id })
                    toast.success("Requête ajoutée !")
                    getMemberById(member.id).then(setMember)
                  } catch { toast.error("Erreur") }
                }}>
                  <Plus className="w-4 h-4" /> Ajouter une requête
                </button>
              </div>
              {(member.prayerRequests?.length || 0) === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400">
                  Aucune requête de prière pour ce membre
                </div>
              ) : (
                member.prayerRequests?.map((p: MemberPrayer) => (
                  <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-slate-700">{p.titre}</h4>
                        <span className={`badge badge-sm mt-1 ${p.statut === "EXAUCEE" ? "badge-success" : p.statut === "EN_PRIERE" ? "badge-warning" : "badge-ghost"}`}>
                          {prayerStatusLabels[p.statut] || p.statut}
                        </span>
                      </div>
                      <span className="badge badge-sm badge-outline">{p.categorie}</span>
                    </div>
                    {p.description && <p className="text-sm text-slate-500 mt-2">{p.description}</p>}
                    {p.temoignage && (
                      <div className="mt-2 p-2 bg-emerald-50 rounded-lg text-sm text-emerald-700">
                        🙌 {p.temoignage}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Follow-up Modal */}
      {showFollowUpModal && (
        <dialog className="modal modal-open" onClick={() => setShowFollowUpModal(false)}>
          <div className="modal-box max-w-md" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={() => setShowFollowUpModal(false)}>✕</button>
            <h3 className="font-bold text-lg mb-4">Ajouter un suivi — {member?.prenom} {member?.nom}</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select className="select select-bordered w-full" value={fuType} onChange={(e) => setFuType(e.target.value)}>
                  <option value="VISITE">🏠 Visite</option>
                  <option value="APPEL_TELEPHONIQUE">📞 Appel</option>
                  <option value="RENDEZ_VOUS">📅 Rendez-vous</option>
                  <option value="CULTE">⛪ Culte</option>
                  <option value="AUTRE">📌 Autre</option>
                </select>
                <input className="input input-bordered w-full" type="date" value={fuDate} onChange={(e) => setFuDate(e.target.value)} />
              </div>
              <textarea className="textarea textarea-bordered w-full" placeholder="Notes..." rows={3} value={fuNotes} onChange={(e) => setFuNotes(e.target.value)} />
              <button className="btn btn-primary w-full" onClick={async () => {
                if (!member) return
                try {
                  await createFollowUp({
                    type: fuType, date: fuDate, notes: fuNotes,
                    memberId: member.id, suiviParId: member.id,
                    statut: "PLANIFIE",
                  })
                  toast.success("Suivi créé !")
                  setShowFollowUpModal(false)
                  setFuType("VISITE"); setFuNotes(""); setFuDate(new Date().toISOString().slice(0, 10))
                  getMemberById(member.id).then(setMember)
                } catch { toast.error("Erreur") }
              }}>
                Créer le suivi
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
