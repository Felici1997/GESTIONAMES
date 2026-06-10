import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const donsDisponibles = [
  "Enseignement", "Prédication", "Intercession", "Louange/Adoration",
  "Évangélisation", "Pastorale", "Administration", "Miséricorde",
  "Hospitalité", "Prophétie", "Service", "Exhortation",
]

function randomDons(): string {
  const count = Math.floor(Math.random() * 3) + 1
  const shuffled = [...donsDisponibles].sort(() => Math.random() - 0.5)
  return JSON.stringify(shuffled.slice(0, count))
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

async function main() {
  console.log("🌱 Début du seed...")

  // Clean existing data
  await prisma.memberMinistry.deleteMany()
  await prisma.followUp.deleteMany()
  await prisma.prayerRequest.deleteMany()
  await prisma.member.deleteMany()
  await prisma.ministry.deleteMany()
  await prisma.group.deleteMany()
  await prisma.user.deleteMany()

  // Create admin user
  const admin = await prisma.user.create({
    data: { name: "Pasteur David", email: "pasteur@eglise.test", role: "pasteur" },
  })
  console.log("  [OK] Admin créé:", admin.email)

  const responsable1 = await prisma.user.create({
    data: { name: "Marc Serviteur", email: "marc@eglise.test", role: "responsable" },
  })
  const responsable2 = await prisma.user.create({
    data: { name: "Sarah Leader", email: "sarah@eglise.test", role: "responsable" },
  })

  // Create groups
  const groupeJericho = await prisma.group.create({
    data: {
      nom: "Cellule Jéricho",
      description: "Groupe de maison quartier Jéricho",
      jourReunion: "Mercredi",
      heureReunion: "18:30",
      lieu: "Chez les Dupont",
      responsableId: responsable1.id,
    },
  })
  const groupeBethel = await prisma.group.create({
    data: {
      nom: "Cellule Béthel",
      description: "Groupe de jeunes professionnels",
      jourReunion: "Vendredi",
      heureReunion: "19:00",
      lieu: "Salle polyvalente",
      responsableId: responsable2.id,
    },
  })
  const groupeGalilee = await prisma.group.create({
    data: {
      nom: "Cellule Galilée",
      description: "Groupe de prière et d'étude biblique",
      jourReunion: "Mardi",
      heureReunion: "18:00",
      lieu: "Chez les Martin",
      responsableId: admin.id,
    },
  })
  console.log("  [OK] 3 groupes créés")

  // Create ministries
  const louange = await prisma.ministry.create({
    data: { nom: "Louange", description: "Équipe de louange et d'adoration", responsableId: admin.id },
  })
  const accueil = await prisma.ministry.create({
    data: { nom: "Accueil", description: "Équipe d'accueil du dimanche", responsableId: responsable1.id },
  })
  const jeunesse = await prisma.ministry.create({
    data: { nom: "Jeunesse", description: "Ministère auprès des jeunes", responsableId: responsable2.id },
  })
  const intercession = await prisma.ministry.create({
    data: { nom: "Intercession", description: "Équipe de prière et d'intercession", responsableId: admin.id },
  })
  console.log("  [OK] 4 ministères créés")

  // Member data
  const membresData = [
    { nom: "Dupont", prenom: "Jean", email: "jean.dupont@test.com", telephone: "0601020301", statut: "BAPTISE", etape: "DISCIPLE_EN_FORMATION", groupeId: groupeJericho.id, dons: ["Enseignement", "Service"] },
    { nom: "Martin", prenom: "Sophie", email: "sophie.martin@test.com", telephone: "0601020302", statut: "DISCIPLE", etape: "DISCIPLE_CONFIRME", groupeId: groupeGalilee.id, dons: ["Louange/Adoration", "Intercession"] },
    { nom: "Diallo", prenom: "Moussa", email: "moussa.diallo@test.com", telephone: "0601020303", statut: "CONVERTI", etape: "PREMIER_CONTACT", groupeId: groupeJericho.id, dons: [] },
    { nom: "Koffi", prenom: "Grace", email: "grace.koffi@test.com", telephone: "0601020304", statut: "LEADER", etape: "EVANGELISATEUR_ACTIF", groupeId: groupeBethel.id, dons: ["Prédication", "Pastorale", "Exhortation"] },
    { nom: "Petit", prenom: "Pierre", email: "pierre.petit@test.com", telephone: "0601020305", statut: "BAPTISE", etape: "DISCIPLE_EN_FORMATION", groupeId: groupeBethel.id, dons: ["Administration"] },
    { nom: "Nzamba", prenom: "Esther", email: "esther.nzamba@test.com", telephone: "0601020306", statut: "DISCIPLE", etape: "DISCIPLE_CONFIRME", groupeId: groupeGalilee.id, dons: ["Miséricorde", "Hospitalité", "Service"] },
    { nom: "Traoré", prenom: "Paul", email: "paul.traore@test.com", telephone: "0601020307", statut: "CONVERTI", etape: "INTERET_SPIRITUEL", groupeId: null, dons: [] },
    { nom: "Lopez", prenom: "Maria", email: "maria.lopez@test.com", telephone: "0601020308", statut: "PASTEUR", etape: "EVANGELISATEUR_ACTIF", groupeId: groupeJericho.id, dons: ["Prophétie", "Enseignement", "Pastorale"] },
    { nom: "Mensah", prenom: "Daniel", email: "daniel.mensah@test.com", telephone: "0601020309", statut: "BAPTISE", etape: "DISCIPLE_EN_FORMATION", groupeId: groupeGalilee.id, dons: ["Évangélisation"] },
    { nom: "Koné", prenom: "Aminata", email: "aminata.kone@test.com", telephone: "0601020310", statut: "LEADER", etape: "NOUVEAU_CROYANT", groupeId: groupeBethel.id, dons: ["Hospitalité", "Service"] },
    { nom: "Morel", prenom: "Thomas", email: "thomas.morel@test.com", telephone: "0601020311", statut: "CONVERTI", etape: "DECISION_DE_FOI", groupeId: null, dons: [] },
    { nom: "Bamba", prenom: "Ruth", email: "ruth.bamba@test.com", telephone: "0601020312", statut: "DISCIPLE", etape: "EVANGELISATEUR_ACTIF", groupeId: groupeJericho.id, dons: ["Intercession", "Exhortation"] },
  ]

  const createdMembers: any[] = []

  for (const data of membresData) {
    const member = await prisma.member.create({
      data: {
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        telephone: data.telephone,
        statutSpirituel: data.statut,
        etapeEvangelisation: data.etape,
        donsSpirituels: JSON.stringify(data.dons),
        dateNaissance: randomDate(new Date("1960-01-01"), new Date("2000-12-31")),
        dateConversion: randomDate(new Date("2018-01-01"), new Date("2025-12-31")),
        dateBapteme: data.statut !== "CONVERTI" ? randomDate(new Date("2019-01-01"), new Date("2026-01-01")) : null,
        dateArriveeEglise: randomDate(new Date("2020-01-01"), new Date("2026-01-01")),
    group: data.groupeId ? { connect: { id: data.groupeId } } : undefined,
    situationFamiliale: ["Célibataire", "Marié(e)", "Marié(e)", "Célibataire", "Divorcé(e)"][Math.floor(Math.random() * 5)],
      },
    })
    createdMembers.push(member)
  }
  console.log(`  [OK] ${createdMembers.length} membres créés`)

  // Set up spiritual parenting relationships
  const evangelisateurs = createdMembers.filter((m) =>
    ["EVANGELISATEUR_ACTIF", "DISCIPLE_CONFIRME"].includes(m.etapeEvangelisation)
  )
  const discipleEnFormation = createdMembers.filter(
    (m) => m.etapeEvangelisation === "DISCIPLE_EN_FORMATION"
  )

  for (let i = 0; i < discipleEnFormation.length; i++) {
    const evangelisateur = evangelisateurs[i % evangelisateurs.length]
    await prisma.member.update({
      where: { id: discipleEnFormation[i].id },
      data: { evangelisateurId: evangelisateur.id },
    })
  }
  console.log("  [OK] Relations de parrainage établies")

  // Assign ministries
  const ministeres = [louange, accueil, jeunesse, intercession]
  for (let i = 0; i < createdMembers.length; i++) {
    if (Math.random() > 0.4) {
      const ministry = ministeres[i % ministeres.length]
      await prisma.memberMinistry.create({
        data: {
          memberId: createdMembers[i].id,
          ministryId: ministry.id,
          role: ["serviteur", "responsable", "apprenti"][Math.floor(Math.random() * 3)],
        },
      })
    }
  }
  console.log("  [OK] Affectations aux ministères")

  // Create some follow-ups
  const types = ["VISITE", "APPEL_TELEPHONIQUE", "RENDEZ_VOUS", "CULTE"]
  for (let i = 0; i < 15; i++) {
    const member = createdMembers[Math.floor(Math.random() * createdMembers.length)]
    await prisma.followUp.create({
      data: {
        type: types[Math.floor(Math.random() * types.length)],
        date: randomDate(new Date("2026-05-01"), new Date("2026-06-30")),
        notes: "Note de suivi pastorale — exemple",
        statut: ["PLANIFIE", "EFFECTUE"][Math.floor(Math.random() * 2)] as string,
        memberId: member.id,
        suiviParId: admin.id,
      },
    })
  }
  console.log("  [OK] 15 suivis pastoraux créés")

  // Create some prayer requests
  const categories = ["SANTE", "FAMILLE", "SPIRITUEL", "TRAVAIL", "FINANCES"]
  const prieres = [
    "Guérison complète",
    "Restoration familiale",
    "Direction pour un nouveau travail",
    "Salut d'un proche",
    "Sagesse dans les décisions",
    "Délivrance et paix intérieure",
    "Provision financière",
    "Unité dans l'église",
    "Protection pour les voyages",
    "Discernement spirituel",
  ]
  for (let i = 0; i < 12; i++) {
    const member = createdMembers[Math.floor(Math.random() * createdMembers.length)]
    await prisma.prayerRequest.create({
      data: {
        titre: prieres[i % prieres.length],
        description: "Requête déposée lors du suivi pastoral",
        categorie: categories[Math.floor(Math.random() * categories.length)],
        statut: Math.random() > 0.3 ? "EN_PRIERE" : "EXAUCEE",
        temoignage: Math.random() > 0.7 ? "Dieu a répondu à cette prière !" : null,
        member: { connect: { id: member.id } },
      },
    })
  }
  console.log("  [OK] 12 requêtes de prière créées")

  console.log("\n✅ Seed terminé avec succès !")
  console.log(`   - ${createdMembers.length} membres`)
  console.log("   - 3 groupes")
  console.log("   - 4 ministères")
  console.log("   - 15 suivis pastoraux")
  console.log("   - 12 requêtes de prière")
}

main()
  .catch((e) => {
    console.error("❌ Erreur seed:", e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
