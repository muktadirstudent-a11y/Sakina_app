export type Reciter = { id: string; name: string; style: string; about: string; folder: string };

// Real recordings by these reciters, one file per verse, hosted by everyayah.com.
export const RECITERS: Reciter[] = [
  { id: 'shatri', name: 'Abu Bakr al-Shatri', style: 'Warm and low', about: 'Soft and unhurried. Easy to listen to for a long time.', folder: 'Abu_Bakr_Ash-Shaatree_128kbps' },
  { id: 'basit-m', name: 'Abdul Basit (Mujawwad)', style: 'Most melodic', about: 'The classic Egyptian style. Slow, with very long breaths.', folder: 'Abdul_Basit_Mujawwad_128kbps' },
  { id: 'minshawi-m', name: 'Al-Minshawi (Mujawwad)', style: 'Deep and moving', about: 'Slow and full of feeling. Known for its humility.', folder: 'Minshawy_Mujawwad_192kbps' },
  { id: 'minshawi', name: 'Al-Minshawi (Murattal)', style: 'Gentle', about: 'The same voice at an everyday pace.', folder: 'Minshawy_Murattal_128kbps' },
  { id: 'basit', name: 'Abdul Basit (Murattal)', style: 'Rich and steady', about: 'The famous voice at an everyday pace.', folder: 'Abdul_Basit_Murattal_192kbps' },
  { id: 'rifai', name: 'Hani ar-Rifai', style: 'Emotional', about: 'Often close to tears.', folder: 'Hani_Rifai_192kbps' },
  { id: 'alafasy', name: 'Mishary Alafasy', style: 'Clear and tuneful', about: 'Modern, bright and very well known.', folder: 'Alafasy_128kbps' },
  { id: 'dosari', name: 'Yasser al-Dosari', style: 'Expressive', about: 'A strong, melodic modern voice.', folder: 'Yasser_Ad-Dussary_128kbps' },
  { id: 'qatami', name: 'Nasser al-Qatami', style: 'Heartfelt', about: 'Modern, with a lot of feeling.', folder: 'Nasser_Alqatami_128kbps' },
  { id: 'husary', name: 'Al-Husary', style: 'Measured', about: 'Precise and slow. Good for learning.', folder: 'Husary_128kbps' },
];

const BASE = 'https://everyayah.com/data/';
const pad = (n: number) => String(n).padStart(3, '0');
export const arabicUrl = (r: Reciter, s: number, v: number) => `${BASE}${r.folder}/${pad(s)}${pad(v)}.mp3`;
// Saheeh International translation, read by Ibrahim Walk.
export const meaningUrl = (s: number, v: number) => `${BASE}English/Sahih_Intnl_Ibrahim_Walk_192kbps/${pad(s)}${pad(v)}.mp3`;
