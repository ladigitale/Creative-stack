/**
 * Phrases dites d'avance par une voix de synthèse neuronale, pour le module SINGER : bien plus claires que ROBOT, mais
 * sans texte libre. Le son est dans `paroles/p<n>.ts` (mp3 en base64, huit phrases par fichier, chargé au premier usage),
 * fabriqué par `scripts/bake-paroles.py`.
 *
 * Voix : Piper. Français, corpus SIWIS (Université d'Édimbourg, CC BY 4.0) ; anglais, LJ Speech (domaine public).
 */
import { click } from "./played";


/** Langue (0 français, 1 anglais) phrase, et nombre de syllabes de chaque mot (rempli par le script). Ajouter à la fin : le rang est enregistré dans les patchs. */
export const SAID: [lang: 0 | 1, text: string, per: string][] = [
  [0, "la nuit tourne et la ville écoute", "1,1,1,1,1,1,2"],
  [0, "je suis une machine et je rêve de la mer", "1,1,1,2,1,1,1,1,1,1"],
  [0, "écoute le bruit des moteurs qui respirent", "2,1,1,1,2,1,2"],
  [0, "mon cœur électrique bat plus vite que le tien", "1,1,3,1,1,1,1,1,1"],
  [0, "personne ne sait pourquoi les machines pleurent", "2,1,1,2,1,2,1"],
  [0, "tourne la page et reviens demain", "1,1,1,1,2,2"],
  [0, "un petit robot danse dans la cuisine", "1,2,2,1,1,1,2"],
  [0, "il neige sur la radio, il neige sur la mer", "1,1,1,1,2,1,1,1,1,1"],
  [0, "où vont les ascenseurs quand tout le monde dort", "1,1,1,3,1,2,1,0,0"],
  [0, "je compte les étoiles et je me trompe toujours", "1,1,1,2,1,1,1,1,2"],
  [0, "la lune est une ampoule que personne ne change", "1,1,1,1,2,1,2,1,1"],
  [0, "marche encore, la route est ronde", "1,2,1,1,1,1"],
  [0, "le silence a oublié son manteau", "1,2,1,2,1,2"],
  [0, "demain n'est pas encore programmé", "2,1,1,2,3"],
  [0, "appuie sur le bouton, le ciel va bouger", "2,1,1,2,1,1,1,2"],
  [0, "je parle à la pluie et la pluie me répond", "1,1,1,1,1,1,1,1,1,2"],
  [0, "les trains de nuit connaissent mon nom", "1,1,1,1,2,1,1"],
  [0, "tout recommence, rien ne se répète", "1,3,1,1,1,2"],
  [0, "donne-moi un mot, je le ferai danser", "2,1,1,1,1,2,2"],
  [0, "un oiseau a fait son nid dans le haut-parleur", "1,2,1,1,1,1,1,1,3"],
  [0, "la musique tourne et moi je tiens la main du temps", "1,2,1,1,1,1,1,1,1,1,1"],
  [0, "dis bonjour aux fantômes du téléphone", "1,2,1,2,1,3"],
  [0, "Oleg, Oleg, Oleg Tintamarre", "2,2,2,3"],
  [0, "je ne dors pas, je clignote", "1,1,1,1,1,2"],
  [0, "je garde la lumière dans ma poche", "1,1,1,2,1,1,1"],
  [0, "la ville respire et je respire avec elle", "1,1,2,1,1,2,2,1"],
  [0, "un train passe et le matin se lève", "1,1,1,1,1,2,1,1"],
  [0, "raconte-moi la mer, je ne l'ai jamais vue", "3,1,1,1,1,1,2,1"],
  [0, "les mots que tu oublies, je les range un par un", "1,1,1,1,2,1,1,1,1,1,1"],
  [0, "il y a du vent dans mes circuits", "1,1,1,1,1,1,1,2"],
  [0, "ferme les yeux, compte jusqu'à demain", "1,1,1,1,2,2"],
  [0, "nous étions deux, nous sommes une chanson", "1,2,1,1,1,1,2"],
  [0, "la porte est ouverte, la nuit peut entrer", "1,1,1,2,1,1,1,2"],
  [0, "je marche sur le fil du téléphone", "1,1,1,1,1,1,3"],
  [0, "le temps se plie comme une feuille de papier", "1,1,1,1,1,1,1,1,2"],
  [0, "quelqu'un a laissé la radio allumée", "2,1,2,1,2,3"],
  [0, "doucement, doucement, le monde se réveille", "2,2,1,1,1,2"],
  [0, "je voudrais apprendre à perdre mon temps", "1,2,2,1,1,1,1"],
  [0, "mes mains sont froides mais ma voix est chaude", "1,1,1,1,1,1,1,1,1"],
  [0, "on danse encore quand la musique s'arrête", "1,1,2,1,1,2,2"],
  [0, "le fleuve sait où il va, il ne le dit pas", "1,1,1,1,1,1,1,1,1,1,1"],
  [0, "reste un peu, la pluie va s'arrêter", "1,1,1,1,1,1,3"],
  [0, "chaque étoile est une fenêtre allumée", "1,2,1,1,2,3"],
  [0, "je me souviens d'un été que je n'ai pas vécu", "1,1,2,1,2,1,1,1,1,2"],
  [0, "prends ma voix, garde-la jusqu'au matin", "1,1,1,2,2,2"],
  [0, "sous la neige, les fleurs répètent leur rôle", "1,1,1,1,1,2,1,1"],
  [0, "tout près du cœur, il y a un moteur", "1,1,1,1,1,1,1,1,2"],
  [0, "la route est longue et j'aime ça", "1,1,1,1,1,1,1"],
  [1, "the night is falling on the city", "1,1,1,2,2,2,0"],
  [1, "I am a machine and I dream of the ocean", "1,1,2,1,1,1,2,2,0,0"],
  [1, "listen to the sound of the rain", "2,1,1,1,2,1,0"],
  [1, "my electric heart is beating for you", "1,3,1,1,2,1,1"],
  [1, "nobody knows why robots cry", "3,1,1,2,1"],
  [1, "one more time around the sun", "1,1,1,2,1,1"],
  [1, "every star is a little fire", "2,1,1,1,2,1"],
  [1, "dance with me until the morning", "1,1,1,2,1,2"],
  [1, "the moon is on the telephone", "1,1,1,2,3,0"],
  [1, "time is a circle and it never stops", "1,1,1,2,1,1,2,1"],
  [1, "the city hums and I hum along", "1,2,1,1,1,1,2"],
  [1, "close your eyes and count to tomorrow", "1,1,1,1,1,1,3"],
  [1, "somebody left the radio on", "3,1,1,3,1"],
  [1, "stay a while, the rain will stop", "1,1,1,1,1,1,1"],
  [1, "I keep the light inside my pocket", "1,1,1,1,2,1,2"],
  [1, "the river knows the way to the sea", "1,2,1,1,1,1,1,1"],
];

const FILES: (() => Promise<{ default: string[][] }>)[] = [
  () => import("./paroles/p0"),
  () => import("./paroles/p1"),
  () => import("./paroles/p2"),
  () => import("./paroles/p3"),
  () => import("./paroles/p4"),
  () => import("./paroles/p5"),
  () => import("./paroles/p6"),
  () => import("./paroles/p7"),
];
const PER_FILE = 8;

/** Une phrase décodée, et ses syllabes : début des consonnes, début et fin de la voyelle (s), volume, 1 si un silence suit. */
export async function loadSaid(n: number, ac: BaseAudioContext): Promise<{ data: Float32Array; sr: number; notes: number[][]; said: (typeof SAID)[number] }> {
  const at = Math.min(SAID.length - 1, Math.max(0, Math.round(n)));
  const [notes, sound] = (await FILES[Math.floor(at / PER_FILE)]()).default[at % PER_FILE];
  const bytes = Uint8Array.from(atob(sound), (c) => c.charCodeAt(0));
  const b = await ac.decodeAudioData(bytes.buffer);
  const all = b.getChannelData(0);
  return {
    // le déclic du début, retiré, dit où commence la voix
    data: all.slice(click(all, b.sampleRate) + Math.round(0.1 * b.sampleRate)),
    sr: b.sampleRate,
    notes: notes.split(" ").map((s) => s.split(",").map((v, k) => (k < 3 ? Number(v) / 1000 : k === 3 ? Number(v) / 100 : Number(v)))),
    said: SAID[at],
  };
}
