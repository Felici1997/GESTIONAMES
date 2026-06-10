const PC_ACTIONS = [
  { stepKey: "PC_NOM", label: "Enregistrer nom, téléphone, comment rencontré", date: false, notes: true },
  { stepKey: "PC_EVANGELISATEUR", label: "Assigner un évangélisateur responsable", date: false, notes: false, auto: "evangelisateur" },
]
const IS_ACTIONS = [
  { stepKey: "IS_EVANGILE", label: "Partager l'Évangile (présentation complète)", date: false, notes: true },
  { stepKey: "IS_INVITATION", label: "Inviter à un culte ou événement", date: true, notes: true },
  { stepKey: "IS_SUIVI_7J", label: "Planifier suivi téléphonique sous 7 jours", date: true, notes: false },
]
const DEC_ACTIONS = [
  { stepKey: "DEC_DATE_TEMOINS", label: "Enregistrer date + témoins de la décision", date: true, notes: true },
  { stepKey: "DEC_PRIERE_BIBLE", label: "Prière de salut, remise d'une Bible", date: true, notes: false },
  { stepKey: "DEC_SUIVI_48H", label: "Créer suivi Visite post-décision sous 48h", date: true, notes: false },
]
const NC_ACTIONS = [
  { stepKey: "NC_GROUPE", label: "Intégrer dans un groupe de cellule", date: false, notes: false, auto: "groupe" },
  { stepKey: "NC_COURS_BASE", label: "Inscrire au cours de base (4-8 semaines)", date: true, notes: true },
  { stepKey: "NC_VISITES_1MOIS", label: "Visites hebdomadaires pendant 1 mois", date: false, notes: true },
  { stepKey: "NC_BAPTEME", label: "Présenter le baptême (objectif à 3 mois)", date: true, notes: false },
]
const FOR_ACTIONS = [
  { stepKey: "FOR_BAPTEME_EAU", label: "Baptême d'eau (enregistrer date)", date: true, notes: false, auto: "bapteme" },
  { stepKey: "FOR_LECTURE_BIBLIQUE", label: "Plan de lecture biblique (90 jours)", date: false, notes: true },
  { stepKey: "FOR_DONS_SPIRITUELS", label: "Identifier dons spirituels (grille de dons)", date: false, notes: false, auto: "dons" },
  { stepKey: "FOR_MINISTERE_SERVICE", label: "Engagement dans un ministère de service", date: false, notes: false, auto: "ministere" },
]
const CON_ACTIONS = [
  { stepKey: "CON_FORMATION_AVANCEE", label: "Formation avancée (leadership, théologie)", date: true, notes: true },
  { stepKey: "CON_RESPONSABILITE_GROUPE", label: "Responsabilité dans son groupe de cellule", date: false, notes: true },
  { stepKey: "CON_PARRAINAGE", label: "Accompagner une âme en tant que parrain", date: false, notes: false, auto: "filleuls" },
  { stepKey: "CON_TEMOIGNAGE", label: "Témoignage public lors d'un culte", date: true, notes: true },
]
const EA_ACTIONS = [
  { stepKey: "EA_FILLEULS", label: "Enregistrer ses nouveaux contacts comme filleuls", date: false, notes: false, auto: "filleuls" },
  { stepKey: "EA_AMES_SUIVRE", label: "Lui assigner ses propres âmes à suivre", date: false, notes: true },
  { stepKey: "EA_ARBRE_DISCIPULAT", label: "Suivre son arbre de discipulat (parrainage)", date: false, notes: true },
]

export const ETAPES = [
  { key: "PREMIER_CONTACT", label: "Premier Contact", desc: "👋 Premier contact avec l'âme", actions: PC_ACTIONS },
  { key: "INTERET_SPIRITUEL", label: "Intérêt Spirituel", desc: "🔥 Éveil de la foi", actions: IS_ACTIONS },
  { key: "DECISION_DE_FOI", label: "Décision de Foi", desc: "✝️ Engagement personnel", actions: DEC_ACTIONS },
  { key: "NOUVEAU_CROYANT", label: "Nouveau Croyant", desc: "🌱 Fondations", actions: NC_ACTIONS },
  { key: "DISCIPLE_EN_FORMATION", label: "Disciple en Formation", desc: "📖 Croissance", actions: FOR_ACTIONS },
  { key: "DISCIPLE_CONFIRME", label: "Disciple Confirmé", desc: "🛡️ Maturité", actions: CON_ACTIONS },
  { key: "EVANGELISATEUR_ACTIF", label: "Évangélisateur Actif", desc: "🔥 Multiplicateur", actions: EA_ACTIONS },
]

export const ALL_STEP_KEYS = ETAPES.flatMap((e) => e.actions.map((a) => a.stepKey))

export type ActionDef = (typeof PC_ACTIONS)[number]
export type EtapeDef = (typeof ETAPES)[number]
