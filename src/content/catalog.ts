import type { Horizon, ShadowField } from '@/data/types'

export interface AreaSeed {
  key: string
  title: string
  prompt: string
  accent: string
  order: number
  isOverview: boolean
}

export const AREAS: AreaSeed[] = [
  { key: 'koerper', title: 'Körper und Energie', prompt: 'Wie fühlt sich mein Körper an einem richtig guten Tag an?', accent: '#C56A45', order: 1, isOverview: false },
  { key: 'geist', title: 'Geist und Lernen', prompt: 'Was will ich wissen oder können, das mich begeistert?', accent: '#6B8F71', order: 2, isOverview: false },
  { key: 'gefuehle', title: 'Gefühle und Balance', prompt: 'Welche Stimmung soll meinen Alltag tragen?', accent: '#7E8FA8', order: 3, isOverview: false },
  { key: 'charakter', title: 'Charakter und Werte', prompt: 'Wofür soll man mich in zehn Jahren schätzen?', accent: '#8E5A3C', order: 4, isOverview: false },
  { key: 'sinn', title: 'Sinn und Spiritualität', prompt: 'Was gibt meinem Leben Tiefe und Ruhe?', accent: '#B8964E', order: 5, isOverview: false },
  { key: 'partnerschaft', title: 'Partnerschaft', prompt: 'Wie sieht liebevolle Nähe im Alltag aus?', accent: '#C17B7B', order: 6, isOverview: false },
  { key: 'familie', title: 'Familie', prompt: 'Welche Rolle will ich für meine Liebsten spielen?', accent: '#C4894A', order: 7, isOverview: false },
  { key: 'freunde', title: 'Freunde und Gemeinschaft', prompt: 'Mit wem will ich Zeit verbringen, und was tun wir?', accent: '#5A8A86', order: 8, isOverview: false },
  { key: 'finanzen', title: 'Finanzen', prompt: 'Wie viel Sicherheit und Freiheit brauche ich konkret?', accent: '#4F6F5C', order: 9, isOverview: false },
  { key: 'beruf', title: 'Beruf und Berufung', prompt: 'Welche Arbeit macht mich stolz und lebendig?', accent: '#5B6E8A', order: 10, isOverview: false },
  { key: 'zuhause', title: 'Zuhause und Erlebnisse', prompt: 'Wo lebe ich, und was will ich unbedingt erleben?', accent: '#A67C5D', order: 11, isOverview: false },
  { key: 'gesamtbild', title: 'Gesamtbild', prompt: 'Wie sieht ein Tag in meinem idealen Leben aus?', accent: '#4A5348', order: 12, isOverview: true },
]

export interface FigureSeed {
  key: string
  title: string
  prompt: string
  order: number
}

export const FIGURES: FigureSeed[] = [
  { key: 'maske', title: 'Die Maske', prompt: 'Wie zeige ich mich nach außen, und was lasse ich dabei weg?', order: 1 },
  { key: 'kritik', title: 'Die Innere Kritik', prompt: 'Welche Stimme bewertet mich, und wovor will sie mich bewahren?', order: 2 },
  { key: 'beschuetzer', title: 'Der Beschützer', prompt: 'Was tue ich, um nicht verletzt zu werden?', order: 3 },
  { key: 'verbannter', title: 'Der Verbannte', prompt: 'Welchen Anteil an mir stecke ich weg oder mag ich nicht sehen?', order: 4 },
  { key: 'fuersorge', title: 'Die Fürsorge', prompt: 'Wie sorge ich für andere, und wie für mich?', order: 5 },
  { key: 'sehnsucht', title: 'Die Sehnsucht', prompt: 'Was habe ich mir lange nicht erlaubt zu wollen?', order: 6 },
]

export const JUNG_QUOTE =
  'Niemand wird dadurch erleuchtet, dass er sich Lichtformen vorstellt, sondern indem er sich das Dunkle bewusst macht!'

export interface ShadowQuestion {
  n: number
  field: ShadowField
  ask: string
  hint: string
}

export const SHADOW_QUESTIONS: ShadowQuestion[] = [
  {
    n: 1,
    field: 'lovingName',
    ask: 'Wie will ich ihn liebevoll nennen?',
    hint: 'Ein liebevoller Name macht ihn greifbar. Wenn du mit einer Gestalt begonnen hast, darfst du ihn trotzdem neu taufen. „Ihn“ meint den Anteil, unabhängig vom Namen.',
  },
  {
    n: 2,
    field: 'originStory',
    ask: 'Wo kommt er her? Was ist seine Geschichte und seine Erfahrungen?',
    hint: 'Es gibt kein Richtig. Eine Szene, ein Satz oder ein Gefühl reichen.',
  },
  {
    n: 3,
    field: 'beliefs',
    ask: 'Was sind seine Glaubenssätze?',
    hint: 'Sätze, die er über dich oder die Welt glaubt. Einer genügt. Diesen Text kannst du später optional ins Mosaik übernehmen.',
  },
  {
    n: 4,
    field: 'protectsFrom',
    ask: 'Wovor will er mich schützen?',
    hint: 'Oft will ein Anteil dich vor etwas Altem bewahren, auch wenn sein Weg heute eng wird.',
  },
  {
    n: 5,
    field: 'signsPatterns',
    ask: 'Wie zeigt er sich? Was sind Warnungen und Zeichen? Was sind seine Muster?',
    hint: 'Körper, Gedanken, Gewohnheiten. Was merkst du zuerst?',
  },
  {
    n: 6,
    field: 'traitsFeelings',
    ask: 'Wie verhält er sich? Was sind seine Eigenschaften und Gefühle?',
    hint: 'Eigenschaften und Gefühle, ohne ihn zu verurteilen.',
  },
  {
    n: 7,
    field: 'costs',
    ask: 'Was kostet er mich?',
    hint: 'Was nimmst du dir, wenn er das Steuer übernimmt? Zeit, Nähe, Ruhe, Mut.',
  },
  {
    n: 8,
    field: 'manageHow',
    ask: 'Wie kann ich ihn am besten managen?',
    hint: 'Kleine, freundliche Schritte. Kein Kampf gegen ihn.',
  },
  {
    n: 9,
    field: 'potential',
    ask: 'Was birgt er für ein Potential?',
    hint: 'Welche Kraft steckt in ihm, wenn sie nicht mehr gegen dich arbeitet? Auch diesen Satz kannst du später optional ins Mosaik übernehmen.',
  },
]

export const PROMPTS = {
  belief: [
    'Was glaube ich über diesen Bereich, oft ohne es auszusprechen?',
    'Welcher Satz bremst mich, und woher könnte er kommen?',
    'Welchen Satz will ich stattdessen bewusst wählen?',
  ],
  vision: [
    'Wie sieht dieser Bereich in ein paar Jahren aus, wenn es gut läuft?',
    'Wie fühlt er sich an? Was tue ich regelmäßig? Wer ist dabei?',
    'Schreibe so, als wäre es schon wahr.',
  ],
  purpose: [
    'Warum ist mir das wichtig, auch an einem gewöhnlichen Dienstag?',
    'Was gewinne ich, wenn ich dranbleibe? Was verliere ich, wenn ich es lasse?',
    'Wem hilft es noch?',
  ],
  strategy: [
    'Welche drei Schritte bringen mich in den nächsten 90 Tagen näher?',
    'Welche kleine Gewohnheit setze ich täglich oder wöchentlich um?',
    'Was lasse ich bewusst weg?',
  ],
}

export const HORIZONS: Horizon[] = [1, 3, 5, 10]

export interface PracticeSeed {
  key: string
  title: string
  minutes: number
  summary: string
}

export const PRACTICES: PracticeSeed[] = [
  { key: 'atem', title: 'Atemraum', minutes: 3, summary: 'Ankommen, vor oder nach einer intensiven Reflexion.' },
  { key: 'koerper', title: 'Körperreise', minutes: 8, summary: 'Aufmerksamkeit durch den Körper wandern lassen, ohne zu bewerten.' },
  { key: 'pause', title: 'Freundliche Pause', minutes: 4, summary: 'Bemerken, was schwer ist, und dir selbst Beistand geben.' },
  { key: 'dank', title: 'Dankbarkeit', minutes: 3, summary: 'Drei konkrete Dinge von heute festhalten.' },
]

export const BODY_STEPS = [
  'Spüre beide Füße und den Boden darunter. Du musst nichts verändern.',
  'Wandere mit der Aufmerksamkeit durch Unterschenkel und Oberschenkel.',
  'Becken und Bauch: Wie bewegt sich der Atem hier? Nur schauen.',
  'Rücken und Brust. Breite, Enge, Wärme. Alles darf so sein.',
  'Schultern, Arme, Hände. Lass die Hände schwer werden, wenn das möglich ist.',
  'Hals, Gesicht, Kopf. Stirn, Kiefer, Augen. Weich werden ist eine Einladung, keine Aufgabe.',
  'Nimm dich als Ganzes wahr, vom Boden bis zum Scheitel. Öffne die Augen, wenn sie zu waren.',
]

export const PAUSE_STEPS = [
  { kicker: 'Bemerken', text: 'Was ist gerade schwer? Du musst es nicht lösen und nicht schönreden.', write: true },
  { kicker: 'Nicht allein', text: 'Anderen Menschen geht es in solchen Momenten ähnlich. Das macht deinen Moment nicht kleiner. Du bist nicht falsch damit.', write: false },
  { kicker: 'Freundlichkeit', text: 'Was würdest du einer Freundin oder einem Freund jetzt sagen? Sag dir denselben Satz, leise.', write: true },
]

export const HELP_NUMBERS = [
  { tel: '08001110111', label: '0800 111 0 111', note: 'Telefon' },
  { tel: '08001110222', label: '0800 111 0 222', note: 'Telefon' },
  { tel: '116123', label: '116 123', note: 'Telefon' },
] as const

export const HELP_SITE = 'https://www.telefonseelsorge.de/'

export const MAX_IMAGES = 12
export const BACKUP_STALE_DAYS = 7
