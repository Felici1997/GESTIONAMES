"use server"

import prisma from "@/lib/prisma"
import { auth } from "@clerk/nextjs/server"

// ─── Utils ──────────────────────────────────────────────

export async function getCurrentUserRole() {
  const { userId } = await auth()
  if (!userId) return null
  const user = await prisma.user.findUnique({ where: { id: userId } })
  return user?.role || null
}

export async function checkAndAddUser(email: string, name: string) {
  if (!email) return
  try {
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (!existingUser && name) {
      await prisma.user.create({ data: { email, name } })
    }
  } catch (error) {
    console.error("Erreur checkAndAddUser:", error)
  }
}

// ─── Membres ────────────────────────────────────────────

export async function getMembers(
  search = "",
  filters: { statut?: string; etape?: string; groupeId?: string; ministereId?: string } = {},
  page = 1,
  limit = 12
) {
  const where: Record<string, unknown> = {}

  if (search) {
    where.OR = [
      { nom: { contains: search } },
      { prenom: { contains: search } },
      { email: { contains: search } },
      { telephone: { contains: search } },
    ]
  }

  if (filters.statut) where.statutSpirituel = filters.statut
  if (filters.etape) where.etapeEvangelisation = filters.etape
  if (filters.groupeId) where.groupId = filters.groupeId
  if (filters.ministereId) {
    where.ministries = { some: { ministryId: filters.ministereId } }
  }

  const [members, total] = await Promise.all([
    prisma.member.findMany({
      where,
      include: {
        group: true,
        ministries: { include: { ministry: true } },
        evangelisateur: { select: { id: true, nom: true, prenom: true } },
        _count: { select: { filleuls: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.member.count({ where }),
  ])

  return { members, total, pages: Math.ceil(total / limit) }
}

export async function getMemberById(id: string) {
  return prisma.member.findUnique({
    where: { id },
    include: {
      group: true,
      ministries: { include: { ministry: true } },
      evangelisateur: true,
      filleuls: true,
      followUps: {
        include: { suiviPar: { select: { name: true } } },
        orderBy: { date: "desc" },
      },
      prayerRequests: { orderBy: { createdAt: "desc" } },
    },
  })
}

export async function createMember(data: {
  nom: string
  prenom: string
  email?: string
  telephone?: string
  adresse?: string
  dateNaissance?: string
  statutSpirituel?: string
  etapeEvangelisation?: string
  groupId?: string
  donsSpirituels?: string
  situationFamiliale?: string
}) {
  return prisma.member.create({
    data: {
      nom: data.nom,
      prenom: data.prenom,
      email: data.email || null,
      telephone: data.telephone || null,
      adresse: data.adresse || null,
      dateNaissance: data.dateNaissance ? new Date(data.dateNaissance) : null,
      statutSpirituel: data.statutSpirituel || "CONVERTI",
      etapeEvangelisation: data.etapeEvangelisation || "PREMIER_CONTACT",
      group: data.groupId ? { connect: { id: data.groupId } } : undefined,
      donsSpirituels: data.donsSpirituels || null,
      situationFamiliale: data.situationFamiliale || null,
    },
  })
}

export async function updateMember(
  id: string,
  data: {
    nom?: string
    prenom?: string
    email?: string | null
    telephone?: string | null
    adresse?: string | null
    dateNaissance?: Date | string | null
    dateConversion?: Date | string | null
    dateBapteme?: Date | string | null
    dateArriveeEglise?: Date | string | null
    statutSpirituel?: string
    etapeEvangelisation?: string
    donsSpirituels?: string | null
    situationFamiliale?: string | null
    notes?: string | null
    groupId?: string | null
  }
) {
  const updateData: Record<string, unknown> = { ...data }
  if (data.dateNaissance) updateData.dateNaissance = new Date(data.dateNaissance)
  if (data.dateConversion) updateData.dateConversion = new Date(data.dateConversion)
  if (data.dateBapteme) updateData.dateBapteme = new Date(data.dateBapteme)
  if (data.dateArriveeEglise) updateData.dateArriveeEglise = new Date(data.dateArriveeEglise)
  if ("groupId" in data) {
    delete updateData.groupId
    updateData.group = data.groupId ? { connect: { id: data.groupId } } : { disconnect: true }
  }

  const result = await prisma.member.update({ where: { id }, data: updateData })
  await completeAutoActions(id)
  return result
}

export async function deleteMember(id: string) {
  const role = await getCurrentUserRole()
  if (role !== "pasteur") throw new Error("Accès refusé")
  await prisma.member.delete({ where: { id } })
}

// ─── Filters data ───────────────────────────────────────

export async function getFilterOptions() {
  const [groups, ministries] = await Promise.all([
    prisma.group.findMany({ orderBy: { nom: "asc" } }),
    prisma.ministry.findMany({ orderBy: { nom: "asc" } }),
  ])
  return {
    groups: groups.map((g) => ({ id: g.id, nom: g.nom })),
    ministries: ministries.map((m) => ({ id: m.id, nom: m.nom })),
  }
}

// ─── Suivi Pastoral ──────────────────────────────────────

export async function getFollowUps(filters: {
  statut?: string
  type?: string
  memberId?: string
  startDate?: string
  endDate?: string
  overdue?: boolean
} = {}) {
  const where: Record<string, unknown> = {}

  if (filters.statut) where.statut = filters.statut
  if (filters.type) where.type = filters.type
  if (filters.memberId) where.memberId = filters.memberId
  if (filters.startDate) where.date = { ...(where.date as object || {}), gte: new Date(filters.startDate) }
  if (filters.endDate) where.date = { ...(where.date as object || {}), lte: new Date(filters.endDate) }

  return prisma.followUp.findMany({
    where,
    include: {
      member: { select: { id: true, nom: true, prenom: true } },
      suiviPar: { select: { id: true, name: true } },
    },
    orderBy: { date: "desc" },
  })
}

export async function getOverdueFollowUps() {
  const now = new Date()
  return prisma.followUp.count({
    where: {
      statut: "PLANIFIE",
      date: { lt: now },
    },
  })
}

export async function createFollowUp(data: {
  type: string
  date: Date | string
  notes: string
  memberId: string
  suiviParId: string
  statut?: string
}) {
  return prisma.followUp.create({
    data: {
      type: data.type,
      date: new Date(data.date),
      notes: data.notes,
      memberId: data.memberId,
      suiviParId: data.suiviParId,
      statut: data.statut || "PLANIFIE",
    },
  })
}

export async function updateFollowUpStatus(id: string, statut: string) {
  return prisma.followUp.update({ where: { id }, data: { statut } })
}

export async function deleteFollowUp(id: string) {
  const role = await getCurrentUserRole()
  if (role !== "pasteur") throw new Error("Accès refusé")
  await prisma.followUp.delete({ where: { id } })
}

// ─── Requêtes de Prière ─────────────────────────────────

export async function getPrayerRequests(filters: {
  statut?: string
  categorie?: string
  memberId?: string
} = {}) {
  const where: Record<string, unknown> = {}
  if (filters.statut) where.statut = filters.statut
  if (filters.categorie) where.categorie = filters.categorie
  if (filters.memberId) where.memberId = filters.memberId

  return prisma.prayerRequest.findMany({
    where,
    include: {
      member: { select: { id: true, nom: true, prenom: true } },
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function createPrayerRequest(data: {
  titre: string
  description?: string
  categorie?: string
  memberId: string
  statut?: string
}) {
  return prisma.prayerRequest.create({
    data: {
      titre: data.titre,
      description: data.description || "",
      categorie: data.categorie || "AUTRE",
      memberId: data.memberId,
      statut: data.statut || "EN_PRIERE",
    },
  })
}

export async function updatePrayerRequest(
  id: string,
  data: { statut?: string; temoignage?: string; dateCloture?: Date | string | null }
) {
  const updateData: Record<string, unknown> = { ...data }
  if (data.dateCloture) updateData.dateCloture = new Date(data.dateCloture)
  if (data.statut === "EXAUCEE" && !data.dateCloture) {
    updateData.dateCloture = new Date()
  }
  return prisma.prayerRequest.update({ where: { id }, data: updateData })
}

export async function deletePrayerRequest(id: string) {
  const role = await getCurrentUserRole()
  if (role !== "pasteur") throw new Error("Accès refusé")
  await prisma.prayerRequest.delete({ where: { id } })
}

// ─── Groupes / Cellules ─────────────────────────────────

export async function getGroups() {
  return prisma.group.findMany({
    include: {
      responsable: { select: { id: true, name: true } },
      _count: { select: { members: true } },
    },
    orderBy: { nom: "asc" },
  })
}

export async function getGroupById(id: string) {
  return prisma.group.findUnique({
    where: { id },
    include: {
      responsable: { select: { id: true, name: true, email: true } },
      members: {
        select: { id: true, nom: true, prenom: true, telephone: true, email: true, statutSpirituel: true, etapeEvangelisation: true },
        orderBy: { nom: "asc" },
      },
    },
  })
}

export async function createGroup(data: {
  nom: string
  description?: string
  jourReunion?: string
  heureReunion?: string
  lieu?: string
  responsableId: string
}) {
  return prisma.group.create({ data })
}

export async function updateGroup(
  id: string,
  data: {
    nom?: string
    description?: string | null
    jourReunion?: string | null
    heureReunion?: string | null
    lieu?: string | null
    responsableId?: string
  }
) {
  return prisma.group.update({ where: { id }, data })
}

export async function deleteGroup(id: string) {
  const role = await getCurrentUserRole()
  if (role !== "pasteur") throw new Error("Accès refusé")
  await prisma.group.delete({ where: { id } })
}

// ─── Ministères ────────────────────────────────────────

export async function getMinistries() {
  return prisma.ministry.findMany({
    include: {
      responsable: { select: { id: true, name: true } },
      _count: { select: { members: true } },
    },
    orderBy: { nom: "asc" },
  })
}

export async function getMinistryById(id: string) {
  return prisma.ministry.findUnique({
    where: { id },
    include: {
      members: {
        include: { member: true },
        orderBy: { member: { nom: "asc" } },
      },
    },
  })
}

export async function createMinistry(data: { nom: string; description?: string; responsableId: string }) {
  return prisma.ministry.create({ data })
}

export async function updateMinistry(
  id: string,
  data: { nom?: string; description?: string | null; responsableId?: string }
) {
  return prisma.ministry.update({ where: { id }, data })
}

export async function deleteMinistry(id: string) {
  await prisma.memberMinistry.deleteMany({ where: { ministryId: id } })
  await prisma.ministry.delete({ where: { id } })
}

export async function assignMemberToMinistry(memberId: string, ministryId: string, role?: string) {
  const result = await prisma.memberMinistry.create({
    data: { memberId, ministryId, role: role || "Membre" },
  })
  await completeAutoActions(memberId)
  return result
}

export async function removeMemberFromMinistry(memberId: string, ministryId: string) {
  await prisma.memberMinistry.deleteMany({
    where: { memberId, ministryId },
  })
}

// ─── Parcours de l'Âme ──────────────────────────────────

export async function ensureParcoursActions(memberId: string) {
  const { ALL_STEP_KEYS } = await import("@/app/lib/parcours")
  const existing = await prisma.parcoursAction.findMany({
    where: { memberId },
    select: { stepKey: true },
  })
  const existingKeys = new Set(existing.map((a) => a.stepKey))
  const missing = ALL_STEP_KEYS.filter((k) => !existingKeys.has(k))
  if (missing.length > 0) {
    await prisma.parcoursAction.createMany({
      data: missing.map((stepKey) => ({ memberId, stepKey })),
    })
  }
  await completeAutoActions(memberId)
}

export async function getParcoursActions(memberId: string) {
  await ensureParcoursActions(memberId)
  return prisma.parcoursAction.findMany({
    where: { memberId },
    orderBy: { stepKey: "asc" },
  })
}

export async function updateParcoursAction(
  id: string,
  data: { completed?: boolean; date?: string | null; notes?: string | null }
) {
  const update: Record<string, unknown> = {}
  if (data.completed !== undefined) update.completed = data.completed
  if (data.date !== undefined) update.date = data.date ? new Date(data.date) : null
  if (data.notes !== undefined) update.notes = data.notes || null
  await prisma.parcoursAction.update({ where: { id }, data: update })
}

export async function advanceEtape(memberId: string, nouvelleEtape: string) {
  await prisma.member.update({
    where: { id: memberId },
    data: { etapeEvangelisation: nouvelleEtape },
  })
}

async function completeAutoActions(memberId: string) {
  const [member, ministereCount] = await Promise.all([
    prisma.member.findUnique({
      where: { id: memberId },
      include: { _count: { select: { filleuls: true } } },
    }),
    prisma.memberMinistry.count({ where: { memberId } }),
  ])
  if (!member) return

  const autoMap: Record<string, boolean> = {}

  if (member.evangelisateurId) autoMap["PC_EVANGELISATEUR"] = true
  if (member.groupId) autoMap["NC_GROUPE"] = true
  if (member.dateBapteme) autoMap["FOR_BAPTEME_EAU"] = true
  if (member.donsSpirituels && member.donsSpirituels !== "[]") autoMap["FOR_DONS_SPIRITUELS"] = true
  if (ministereCount > 0) autoMap["FOR_MINISTERE_SERVICE"] = true
  if (member._count.filleuls > 0) {
    autoMap["CON_PARRAINAGE"] = true
    autoMap["EA_FILLEULS"] = true
  }

  const existing = await prisma.parcoursAction.findMany({
    where: { memberId, stepKey: { in: Object.keys(autoMap) } },
    select: { id: true, stepKey: true, completed: true },
  })

  for (const action of existing) {
    if (!action.completed && autoMap[action.stepKey]) {
      await prisma.parcoursAction.update({
        where: { id: action.id },
        data: { completed: true },
      })
    }
  }
}
