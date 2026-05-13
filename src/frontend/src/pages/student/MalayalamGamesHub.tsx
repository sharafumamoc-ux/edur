import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { type GameScoreRecord, saveGameScoreToBackend } from "@/store/data";
import { ArrowLeft, Star } from "lucide-react";
import { useState } from "react";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
interface MalayalamQuestion {
  prompt: string;
  malayalam?: string; // Malayalam script to highlight
  visual?: string;
  options: string[];
  correct: number;
  translation?: string; // English hint
}

interface MalayalamTopic {
  id: string;
  name: string;
  emoji: string;
  category: string;
  questions: MalayalamQuestion[];
}

interface MalayalamCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
  gradient: string;
  topics: MalayalamTopic[];
}

// ─────────────────────────────────────────────────────────────
// Audio helpers — speak Malayalam via SpeechSynthesis
// ─────────────────────────────────────────────────────────────
export function speakMalayalam(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = "ml-IN";
  utt.rate = 0.85;
  window.speechSynthesis.speak(utt);
}

// ─────────────────────────────────────────────────────────────
// Score helpers
// ─────────────────────────────────────────────────────────────
function loadMalayalamScore(studentId: string, topicId: string): number {
  try {
    return (
      Number.parseInt(
        localStorage.getItem(`malayalam_game_${studentId}_${topicId}`) || "0",
        10,
      ) || 0
    );
  } catch {
    return 0;
  }
}

function saveMalayalamScore(studentId: string, topicId: string, stars: number) {
  try {
    const prev = loadMalayalamScore(studentId, topicId);
    if (stars > prev)
      localStorage.setItem(
        `malayalam_game_${studentId}_${topicId}`,
        String(stars),
      );
  } catch {}
}

// ─────────────────────────────────────────────────────────────
// Category 1: അക്ഷരമാല (Alphabet)
// ─────────────────────────────────────────────────────────────
const alphabetTopics: MalayalamTopic[] = [
  {
    id: "ml-swarangal",
    name: "സ്വരങ്ങൾ (Vowels)",
    emoji: "🅰️",
    category: "alphabet",
    questions: [
      {
        prompt: "ഏത് അക്ഷരം ആദ്യത്തെ സ്വരമാണ്?",
        malayalam: "അ",
        translation: "Which letter is the first vowel?",
        options: ["അ", "ക", "ഗ", "ന"],
        correct: 0,
      },
      {
        prompt: "'ആ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ആ",
        translation: "A word starting with 'Aa'?",
        options: ["കടൽ", "ആന 🐘", "പൂച്ച", "മരം"],
        correct: 1,
      },
      {
        prompt: "'ഇ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ഇ",
        translation: "A word starting with 'I'?",
        options: ["കടൽ", "ആന", "ഇല 🌿", "പൂ"],
        correct: 2,
      },
      {
        prompt: "'ഉ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ഉ",
        translation: "A word starting with 'U'?",
        options: ["കടൽ", "ആന", "ഇല", "ഉറുമ്പ് 🐜"],
        correct: 3,
      },
      {
        prompt: "'എ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "എ",
        translation: "A word starting with 'E'?",
        options: ["എലി 🐭", "ആന", "ഇല", "ഉറുമ്പ്"],
        correct: 0,
      },
      {
        prompt: "'ഒ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ഒ",
        translation: "A word starting with 'O'?",
        options: ["ഇല", "ഒട്ടകം 🐪", "കടൽ", "മരം"],
        correct: 1,
      },
      {
        prompt: "ഈ നാല് അക്ഷരങ്ങളിൽ ഏത് സ്വരം അല്ല?",
        translation: "Which of these is NOT a vowel?",
        options: ["അ", "ആ", "ക", "ഇ"],
        correct: 2,
      },
      {
        prompt: "മലയാളത്തിൽ ആദ്യം വരുന്നത് സ്വരങ്ങൾ ആണോ?",
        translation:
          "In Malayalam alphabet, vowels come first — True or False?",
        options: ["ശരിയാണ്", "തെറ്റാണ്", "അറിയില്ല", "ചിലപ്പോൾ"],
        correct: 0,
      },
    ],
  },
  {
    id: "ml-vyanjanangal",
    name: "വ്യഞ്ജനങ്ങൾ (Consonants)",
    emoji: "🔤",
    category: "alphabet",
    questions: [
      {
        prompt: "'ക' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ക",
        translation: "Word starting with 'Ka'?",
        options: ["കണ്ണ് 👁️", "ആന", "ഇല", "മരം"],
        correct: 0,
      },
      {
        prompt: "'ഗ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ഗ",
        translation: "Word starting with 'Ga'?",
        options: ["കടൽ", "ഗോളം 🔵", "ആന", "ഇല"],
        correct: 1,
      },
      {
        prompt: "'ജ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ജ",
        translation: "Word starting with 'Ja'?",
        options: ["കടൽ", "ആന", "ജലം 💧", "ഇല"],
        correct: 2,
      },
      {
        prompt: "'ന' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ന",
        translation: "Word starting with 'Na'?",
        options: ["കടൽ", "ആന", "ഇല", "നദി 🏞️"],
        correct: 3,
      },
      {
        prompt: "'പ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "പ",
        translation: "Word starting with 'Pa'?",
        options: ["പശു 🐄", "കടൽ", "ആന", "ഇല"],
        correct: 0,
      },
      {
        prompt: "'മ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "മ",
        translation: "Word starting with 'Ma'?",
        options: ["കടൽ", "മരം 🌳", "ആന", "ഇല"],
        correct: 1,
      },
      {
        prompt: "'വ' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "വ",
        translation: "Word starting with 'Va'?",
        options: ["കടൽ", "ആന", "വടം 🪢", "ഇല"],
        correct: 2,
      },
      {
        prompt: "'ര' കൊണ്ട് തുടങ്ങുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ര",
        translation: "Word starting with 'Ra'?",
        options: ["കടൽ", "ആന", "ഇല", "രാജാവ് 👑"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-chillu",
    name: "ചില്ലക്ഷരങ്ങൾ (Chillu Letters)",
    emoji: "✨",
    category: "alphabet",
    questions: [
      {
        prompt: "'ൻ' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ൻ",
        translation: "Which word contains the chillu letter 'ൻ'?",
        options: ["ഉണ്ണി", "ആന", "കടൽ", "പൂ"],
        correct: 0,
      },
      {
        prompt: "'ൽ' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ൽ",
        translation: "Which word contains 'ൽ'?",
        options: ["ആന", "കടലിൽ", "ഇല", "മരം"],
        correct: 1,
      },
      {
        prompt: "'ർ' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ർ",
        translation: "Which word contains 'ർ'?",
        options: ["ആന", "ഇല", "കാർ 🚗", "പൂ"],
        correct: 2,
      },
      {
        prompt: "ചില്ലക്ഷരങ്ങൾ ഏത് തരം അക്ഷരങ്ങളാണ്?",
        translation: "Chillu letters are what type of letters?",
        options: ["സ്വരങ്ങൾ", "അക്കങ്ങൾ", "രൂപഭേദ വ്യഞ്ജനങ്ങൾ", "ചിഹ്നങ്ങൾ"],
        correct: 2,
      },
      {
        prompt: "'ൾ' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ൾ",
        translation: "Which word contains 'ൾ'?",
        options: ["കുട്ടികൾ", "ആന", "ഇല", "കടൽ"],
        correct: 0,
      },
      {
        prompt: "ഈ ചില്ലക്ഷരം ഏത് ഉണ്ടെ: 'ബൻ'?",
        translation: "What chillu letter appears in 'ൺ'?",
        options: ["ൺ", "ൽ", "ൻ", "ർ"],
        correct: 0,
      },
      {
        prompt: "'വാൻ' — ഇതിൽ ഉള്ള ചില്ല് ഏത്?",
        translation: "Which chillu is in 'വാൻ'?",
        options: ["ൾ", "ൺ", "ൻ", "ർ"],
        correct: 2,
      },
      {
        prompt: "'നദിയിൽ' — ഇതിൽ ഉള്ള ചില്ല് ഏത്?",
        translation: "Which chillu is in 'നദിയിൽ'?",
        options: ["ർ", "ൾ", "ൺ", "ൽ"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-ottaksharangal",
    name: "ഒറ്റക്ഷരങ്ങൾ (Conjunct Consonants)",
    emoji: "📝",
    category: "alphabet",
    questions: [
      {
        prompt: "'ക്ക' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ക്ക",
        translation: "Word containing conjunct 'kka'?",
        options: ["അക്ക 👩", "ആന", "ഇല", "പൂ"],
        correct: 0,
      },
      {
        prompt: "'ത്ത' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ത്ത",
        translation: "Word containing conjunct 'ttha'?",
        options: ["ആന", "ഉത്തരം 📝", "ഇല", "കടൽ"],
        correct: 1,
      },
      {
        prompt: "'ന്ന' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ന്ന",
        translation: "Word containing conjunct 'nna'?",
        options: ["ആന", "ഇല", "ഉണ്ണി 👶", "കടൽ"],
        correct: 2,
      },
      {
        prompt: "'പ്പ' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "പ്പ",
        translation: "Word containing conjunct 'ppa'?",
        options: ["ആന", "ഇല", "കടൽ", "അപ്പം 🍞"],
        correct: 3,
      },
      {
        prompt: "ഒറ്റക്ഷരങ്ങൾ ഉണ്ടാക്കുന്നത് എങ്ങനെ?",
        translation: "How are conjunct consonants formed?",
        options: [
          "രണ്ട് വ്യഞ്ജനങ്ങൾ ചേർന്ന്",
          "രണ്ട് സ്വരങ്ങൾ ചേർന്ന്",
          "അക്കങ്ങൾ ചേർന്ന്",
          "ചിഹ്നങ്ങൾ ചേർന്ന്",
        ],
        correct: 0,
      },
      {
        prompt: "'ല്ല' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ല്ല",
        translation: "Word containing conjunct 'lla'?",
        options: ["ആന", "ഇല്ല", "കടൽ", "മരം"],
        correct: 1,
      },
      {
        prompt: "'മ്മ' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "മ്മ",
        translation: "Word containing conjunct 'mma'?",
        options: ["ആന", "ഇല", "അമ്മ 👩", "കടൽ"],
        correct: 2,
      },
      {
        prompt: "'ങ്ക' ഉൾക്കൊള്ളുന്ന ഒരു വാക്ക് ഏത്?",
        malayalam: "ങ്ക",
        translation: "Word containing conjunct 'ṅka'?",
        options: ["ആന", "ഇല", "കടൽ", "ബാങ്ക് 🏦"],
        correct: 3,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Category 2: പദങ്ങൾ (Words/Vocabulary)
// ─────────────────────────────────────────────────────────────
const vocabularyTopics: MalayalamTopic[] = [
  {
    id: "ml-ennal",
    name: "അക്കങ്ങൾ 1–10 (Numbers)",
    emoji: "🔢",
    category: "vocabulary",
    questions: [
      {
        prompt: "1 നെ മലയാളത്തിൽ എന്ത് വിളിക്കാം?",
        malayalam: "ഒന്ന്",
        translation: "How do you say 1 in Malayalam?",
        options: ["ഒന്ന്", "രണ്ട്", "മൂന്ന്", "നാല്"],
        correct: 0,
      },
      {
        prompt: "2 നെ മലയാളത്തിൽ എന്ത് വിളിക്കാം?",
        malayalam: "രണ്ട്",
        translation: "How do you say 2 in Malayalam?",
        options: ["ഒന്ന്", "രണ്ട്", "മൂന്ന്", "നാല്"],
        correct: 1,
      },
      {
        prompt: "'മൂന്ന്' ഏത് അക്കത്തെ കുറിക്കുന്നു?",
        translation: "'Moonn' means which number?",
        options: ["1", "2", "3", "4"],
        correct: 2,
      },
      {
        prompt: "'അഞ്ച്' ഏത് അക്കത്തെ കുറിക്കുന്നു?",
        translation: "'Anch' means which number?",
        options: ["3", "4", "6", "5"],
        correct: 3,
      },
      {
        prompt: "6 നെ മലയാളത്തിൽ എന്ത് വിളിക്കാം?",
        malayalam: "ആറ്",
        translation: "How do you say 6 in Malayalam?",
        options: ["ആറ്", "ഏഴ്", "എട്ട്", "ഒൻപത്"],
        correct: 0,
      },
      {
        prompt: "'ഏഴ്' ഏത് അക്കത്തെ കുറിക്കുന്നു?",
        translation: "'Ezh' means which number?",
        options: ["6", "7", "8", "9"],
        correct: 1,
      },
      {
        prompt: "'പത്ത്' ഏത് അക്കത്തെ കുറിക്കുന്നു?",
        translation: "'Patth' means which number?",
        options: ["8", "9", "10", "11"],
        correct: 2,
      },
      {
        prompt: "'ഒൻപത്' ഏത് അക്കത്തെ കുറിക്കുന്നു?",
        translation: "'Onpathu' means which number?",
        options: ["7", "8", "10", "9"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-vanangal",
    name: "നിറങ്ങൾ (Colours)",
    emoji: "🎨",
    category: "vocabulary",
    questions: [
      {
        prompt: "🔴 ചുവപ്പ് നിറം ഇംഗ്ലീഷിൽ?",
        malayalam: "ചുവപ്പ്",
        translation: "Red in English?",
        options: ["Red", "Blue", "Green", "Yellow"],
        correct: 0,
      },
      {
        prompt: "🔵 Blue നിറം മലയാളത്തിൽ?",
        translation: "Blue in Malayalam?",
        options: ["ചുവപ്പ്", "നീല്", "പച്ച", "മഞ്ഞ"],
        correct: 1,
      },
      {
        prompt: "🟢 Green നിറം മലയാളത്തിൽ?",
        translation: "Green in Malayalam?",
        options: ["ചുവപ്പ്", "നീല്", "പച്ച", "മഞ്ഞ"],
        correct: 2,
      },
      {
        prompt: "🟡 Yellow നിറം മലയാളത്തിൽ?",
        translation: "Yellow in Malayalam?",
        options: ["ചുവപ്പ്", "നീല്", "പച്ച", "മഞ്ഞ"],
        correct: 3,
      },
      {
        prompt: "⬜ White നിറം മലയാളത്തിൽ?",
        translation: "White in Malayalam?",
        options: ["വെള്ള", "കറുപ്പ്", "ഓറഞ്ച്", "പിങ്ക്"],
        correct: 0,
      },
      {
        prompt: "⬛ Black നിറം മലയാളത്തിൽ?",
        translation: "Black in Malayalam?",
        options: ["വെള്ള", "കറുപ്പ്", "ഓറഞ്ച്", "പിങ്ക്"],
        correct: 1,
      },
      {
        prompt: "🟠 Orange നിറം മലയാളത്തിൽ?",
        translation: "Orange in Malayalam?",
        options: ["വെള്ള", "കറുപ്പ്", "ഓറഞ്ച്", "പിങ്ക്"],
        correct: 2,
      },
      {
        prompt: "🩷 Pink നിറം മലയാളത്തിൽ?",
        translation: "Pink in Malayalam?",
        options: ["വെള്ള", "കറുപ്പ്", "ഓറഞ്ച്", "പിങ്ക്"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-jantukkals",
    name: "ജന്തുക്കൾ (Animals)",
    emoji: "🐘",
    category: "vocabulary",
    questions: [
      {
        prompt: "🐄 'പശു' ഇംഗ്ലീഷിൽ?",
        malayalam: "പശു",
        translation: "'Pashu' in English?",
        options: ["Cow", "Dog", "Cat", "Goat"],
        correct: 0,
      },
      {
        prompt: "🐕 Dog മലയാളത്തിൽ?",
        translation: "'Dog' in Malayalam?",
        options: ["പശു", "നായ", "പൂച്ച", "ആന"],
        correct: 1,
      },
      {
        prompt: "🐈 Cat മലയാളത്തിൽ?",
        translation: "'Cat' in Malayalam?",
        options: ["പശു", "നായ", "പൂച്ച", "ആന"],
        correct: 2,
      },
      {
        prompt: "🐘 Elephant മലയാളത്തിൽ?",
        translation: "'Elephant' in Malayalam?",
        options: ["പശു", "നായ", "പൂച്ച", "ആന"],
        correct: 3,
      },
      {
        prompt: "🐒 'കുരങ്ങ്' ഇംഗ്ലീഷിൽ?",
        malayalam: "കുരങ്ങ്",
        translation: "'Kurangu' in English?",
        options: ["Monkey", "Tiger", "Lion", "Bear"],
        correct: 0,
      },
      {
        prompt: "🦁 Lion മലയാളത്തിൽ?",
        translation: "'Lion' in Malayalam?",
        options: ["കടുവ", "സിംഹം", "ആന", "കരടി"],
        correct: 1,
      },
      {
        prompt: "🐅 Tiger മലയാളത്തിൽ?",
        translation: "'Tiger' in Malayalam?",
        options: ["സിംഹം", "ആന", "കടുവ", "കരടി"],
        correct: 2,
      },
      {
        prompt: "🐐 Goat മലയാളത്തിൽ?",
        translation: "'Goat' in Malayalam?",
        options: ["പശു", "കുരങ്ങ്", "സിംഹം", "ആട്"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-pazhankal",
    name: "പഴങ്ങൾ (Fruits)",
    emoji: "🍎",
    category: "vocabulary",
    questions: [
      {
        prompt: "🥭 'മാങ്ങ' ഇംഗ്ലീഷിൽ?",
        malayalam: "മാങ്ങ",
        translation: "'Maanga' in English?",
        options: ["Mango", "Apple", "Banana", "Orange"],
        correct: 0,
      },
      {
        prompt: "🍌 Banana മലയാളത്തിൽ?",
        translation: "'Banana' in Malayalam?",
        options: ["മാങ്ങ", "വാഴപ്പഴം", "ആപ്പിൾ", "ഓറഞ്ച്"],
        correct: 1,
      },
      {
        prompt: "🍎 Apple മലയാളത്തിൽ?",
        translation: "'Apple' in Malayalam?",
        options: ["മാങ്ങ", "വാഴപ്പഴം", "ആപ്പിൾ", "ഓറഞ്ച്"],
        correct: 2,
      },
      {
        prompt: "🍇 Grapes മലയാളത്തിൽ?",
        translation: "'Grapes' in Malayalam?",
        options: ["മാങ്ങ", "ആപ്പിൾ", "വാഴപ്പഴം", "മുന്തിരി"],
        correct: 3,
      },
      {
        prompt: "🍊 'ഓറഞ്ച്' ഇംഗ്ലീഷിൽ?",
        malayalam: "ഓറഞ്ച്",
        translation: "'Orange' in English?",
        options: ["Orange", "Lemon", "Guava", "Papaya"],
        correct: 0,
      },
      {
        prompt: "🍍 Pineapple മലയാളത്തിൽ?",
        translation: "'Pineapple' in Malayalam?",
        options: ["മുന്തിരി", "പൈനാപ്പിൾ", "ആപ്പിൾ", "മാങ്ങ"],
        correct: 1,
      },
      {
        prompt: "🍉 Watermelon മലയാളത്തിൽ?",
        translation: "'Watermelon' in Malayalam?",
        options: ["ആപ്പിൾ", "മാങ്ങ", "തണ്ണിമത്തൻ", "വാഴപ്പഴം"],
        correct: 2,
      },
      {
        prompt: "🍑 'പപ്പായ' ഇംഗ്ലീഷിൽ?",
        malayalam: "പപ്പായ",
        translation: "'Pappaya' in English?",
        options: ["Mango", "Apple", "Banana", "Papaya"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-sareerabhagankal",
    name: "ശരീരഭാഗങ്ങൾ (Body Parts)",
    emoji: "🦾",
    category: "vocabulary",
    questions: [
      {
        prompt: "👤 'തല' ഇംഗ്ലീഷിൽ?",
        malayalam: "തല",
        translation: "'Thala' (head) in English?",
        options: ["Head", "Eye", "Nose", "Mouth"],
        correct: 0,
      },
      {
        prompt: "👁️ Eye മലയാളത്തിൽ?",
        translation: "'Eye' in Malayalam?",
        options: ["തല", "കണ്ണ്", "മൂക്ക്", "വായ"],
        correct: 1,
      },
      {
        prompt: "👃 Nose മലയാളത്തിൽ?",
        translation: "'Nose' in Malayalam?",
        options: ["തല", "കണ്ണ്", "മൂക്ക്", "വായ"],
        correct: 2,
      },
      {
        prompt: "👄 Mouth മലയാളത്തിൽ?",
        translation: "'Mouth' in Malayalam?",
        options: ["തല", "കണ്ണ്", "മൂക്ക്", "വായ"],
        correct: 3,
      },
      {
        prompt: "✋ 'കൈ' ഇംഗ്ലീഷിൽ?",
        malayalam: "കൈ",
        translation: "'Kai' (hand) in English?",
        options: ["Hand", "Leg", "Ear", "Hair"],
        correct: 0,
      },
      {
        prompt: "🦶 Leg മലയാളത്തിൽ?",
        translation: "'Leg' in Malayalam?",
        options: ["കൈ", "കാൽ", "ചെവി", "മുടി"],
        correct: 1,
      },
      {
        prompt: "👂 Ear മലയാളത്തിൽ?",
        translation: "'Ear' in Malayalam?",
        options: ["കൈ", "കാൽ", "ചെവി", "മുടി"],
        correct: 2,
      },
      {
        prompt: "💇 'മുടി' ഇംഗ്ലീഷിൽ?",
        malayalam: "മുടി",
        translation: "'Mudi' (hair) in English?",
        options: ["Hand", "Leg", "Ear", "Hair"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-pachakkarikal",
    name: "പച്ചക്കറികൾ (Vegetables)",
    emoji: "🥕",
    category: "vocabulary",
    questions: [
      {
        prompt: "🥔 'ഉരുളക്കിഴങ്ങ്' ഇംഗ്ലീഷിൽ?",
        malayalam: "ഉരുളക്കിഴങ്ങ്",
        translation: "'Urulakkizhangu' in English?",
        options: ["Potato", "Tomato", "Onion", "Carrot"],
        correct: 0,
      },
      {
        prompt: "🍅 Tomato മലയാളത്തിൽ?",
        translation: "'Tomato' in Malayalam?",
        options: ["ഉരുളക്കിഴങ്ങ്", "തക്കാളി", "ഉള്ളി", "കാരറ്റ്"],
        correct: 1,
      },
      {
        prompt: "🧅 Onion മലയാളത്തിൽ?",
        translation: "'Onion' in Malayalam?",
        options: ["ഉരുളക്കിഴങ്ങ്", "തക്കാളി", "ഉള്ളി", "കാരറ്റ്"],
        correct: 2,
      },
      {
        prompt: "🥕 Carrot മലയാളത്തിൽ?",
        translation: "'Carrot' in Malayalam?",
        options: ["ഉരുളക്കിഴങ്ങ്", "തക്കാളി", "ഉള്ളി", "കാരറ്റ്"],
        correct: 3,
      },
      {
        prompt: "🍆 'വഴുതന' ഇംഗ്ലീഷിൽ?",
        malayalam: "വഴുതന",
        translation: "'Vazhuthana' in English?",
        options: ["Brinjal", "Beans", "Ginger", "Potato"],
        correct: 0,
      },
      {
        prompt: "🫘 Beans മലയാളത്തിൽ?",
        translation: "'Beans' in Malayalam?",
        options: ["വഴുതന", "ബീൻസ്", "ഉള്ളി", "ഇഞ്ചി"],
        correct: 1,
      },
      {
        prompt: "🫚 Ginger മലയാളത്തിൽ?",
        translation: "'Ginger' in Malayalam?",
        options: ["ഉരുളക്കിഴങ്ങ്", "ഉള്ളി", "ഇഞ്ചി", "കാരറ്റ്"],
        correct: 2,
      },
      {
        prompt: "🥒 'പടവലം' ഇംഗ്ലീഷിൽ?",
        malayalam: "പടവലം",
        translation: "'Padavalam' (snake gourd) in English?",
        options: ["Carrot", "Beans", "Ginger", "Snake Gourd"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-pakshikal",
    name: "പക്ഷികൾ (Birds)",
    emoji: "🦚",
    category: "vocabulary",
    questions: [
      {
        prompt: "🐦 'കാക്ക' ഇംഗ്ലീഷിൽ?",
        malayalam: "കാക്ക",
        translation: "'Kaakka' (crow) in English?",
        options: ["Crow", "Peacock", "Parrot", "Sparrow"],
        correct: 0,
      },
      {
        prompt: "🦚 Peacock മലയാളത്തിൽ?",
        translation: "'Peacock' in Malayalam?",
        options: ["കാക്ക", "മയിൽ", "തത്ത", "കൊക്ക്"],
        correct: 1,
      },
      {
        prompt: "🦜 Parrot മലയാളത്തിൽ?",
        translation: "'Parrot' in Malayalam?",
        options: ["കാക്ക", "മയിൽ", "തത്ത", "കൊക്ക്"],
        correct: 2,
      },
      {
        prompt: "🪶 'കൊക്ക്' ഇംഗ്ലീഷിൽ?",
        malayalam: "കൊക്ക്",
        translation: "'Kokku' (heron/egret) in English?",
        options: ["Crow", "Peacock", "Parrot", "Heron"],
        correct: 3,
      },
      {
        prompt: "🎵 'കുയിൽ' ഇംഗ്ലീഷിൽ?",
        malayalam: "കുയിൽ",
        translation: "'Kuyil' (cuckoo) in English?",
        options: ["Cuckoo", "Sparrow", "Eagle", "Pigeon"],
        correct: 0,
      },
      {
        prompt: "🦅 Eagle മലയാളത്തിൽ?",
        translation: "'Eagle' in Malayalam?",
        options: ["കാക്ക", "കഴുകൻ", "തത്ത", "മയിൽ"],
        correct: 1,
      },
      {
        prompt: "🕊️ Pigeon മലയാളത്തിൽ?",
        translation: "'Pigeon' in Malayalam?",
        options: ["കാക്ക", "മയിൽ", "പ്രാവ്", "കൊക്ക്"],
        correct: 2,
      },
      {
        prompt: "🐦 Sparrow മലയാളത്തിൽ?",
        translation: "'Sparrow' in Malayalam?",
        options: ["കാക്ക", "കഴുകൻ", "തത്ത", "കുരുവി"],
        correct: 3,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Category 3: വാക്കുകൾ (Common Words)
// ─────────────────────────────────────────────────────────────
const commonWordsTopics: MalayalamTopic[] = [
  {
    id: "ml-kudumbam",
    name: "കുടുംബം (Family)",
    emoji: "👨‍👩‍👧‍👦",
    category: "words",
    questions: [
      {
        prompt: "👩 'അമ്മ' ഇംഗ്ലീഷിൽ?",
        malayalam: "അമ്മ",
        translation: "'Amma' in English?",
        options: ["Mother", "Father", "Sister", "Brother"],
        correct: 0,
      },
      {
        prompt: "👨 Father മലയാളത്തിൽ?",
        translation: "'Father' in Malayalam?",
        options: ["അമ്മ", "അച്ഛൻ", "ചേട്ടൻ", "ചേച്ചി"],
        correct: 1,
      },
      {
        prompt: "👦 Elder brother മലയാളത്തിൽ?",
        translation: "'Elder brother' in Malayalam?",
        options: ["അമ്മ", "അച്ഛൻ", "ചേട്ടൻ", "ചേച്ചി"],
        correct: 2,
      },
      {
        prompt: "👧 Elder sister മലയാളത്തിൽ?",
        translation: "'Elder sister' in Malayalam?",
        options: ["അമ്മ", "അച്ഛൻ", "ചേട്ടൻ", "ചേച്ചി"],
        correct: 3,
      },
      {
        prompt: "👴 'മുത്തശ്ശൻ' ഇംഗ്ലീഷിൽ?",
        malayalam: "മുത്തശ്ശൻ",
        translation: "'Muthasssan' in English?",
        options: ["Grandfather", "Grandmother", "Uncle", "Aunt"],
        correct: 0,
      },
      {
        prompt: "👵 Grandmother മലയാളത്തിൽ?",
        translation: "'Grandmother' in Malayalam?",
        options: ["മുത്തശ്ശൻ", "മുത്തശ്ശി", "അനിയൻ", "അനിയത്തി"],
        correct: 1,
      },
      {
        prompt: "👦 Younger brother മലയാളത്തിൽ?",
        translation: "'Younger brother' in Malayalam?",
        options: ["ചേട്ടൻ", "ചേച്ചി", "അനിയൻ", "അനിയത്തി"],
        correct: 2,
      },
      {
        prompt: "👧 Younger sister മലയാളത്തിൽ?",
        translation: "'Younger sister' in Malayalam?",
        options: ["ചേട്ടൻ", "ചേച്ചി", "അനിയൻ", "അനിയത്തി"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-veedinullava",
    name: "വീട്ടിലെ സാധനങ്ങൾ (Household)",
    emoji: "🏠",
    category: "words",
    questions: [
      {
        prompt: "🪑 'കസേര' ഇംഗ്ലീഷിൽ?",
        malayalam: "കസേര",
        translation: "'Kasera' (chair) in English?",
        options: ["Chair", "Table", "Bed", "Door"],
        correct: 0,
      },
      {
        prompt: "🪑 Table മലയാളത്തിൽ?",
        translation: "'Table' in Malayalam?",
        options: ["കസേര", "മേശ", "കട്ടിൽ", "ഡൂർ"],
        correct: 1,
      },
      {
        prompt: "🛏️ Bed മലയാളത്തിൽ?",
        translation: "'Bed' in Malayalam?",
        options: ["കസേര", "മേശ", "കട്ടിൽ", "ഡൂർ"],
        correct: 2,
      },
      {
        prompt: "🚪 Door മലയാളത്തിൽ?",
        translation: "'Door' in Malayalam?",
        options: ["കസേര", "മേശ", "കട്ടിൽ", "വാതിൽ"],
        correct: 3,
      },
      {
        prompt: "🪟 'ജനൽ' ഇംഗ്ലീഷിൽ?",
        malayalam: "ജനൽ",
        translation: "'Janal' (window) in English?",
        options: ["Window", "Fan", "Glass", "Floor"],
        correct: 0,
      },
      {
        prompt: "🌀 Fan മലയാളത്തിൽ?",
        translation: "'Fan' in Malayalam?",
        options: ["ജനൽ", "ഫാൻ", "ഗ്ലാസ്സ്", "വാതിൽ"],
        correct: 1,
      },
      {
        prompt: "🥛 Glass മലയാളത്തിൽ?",
        translation: "'Glass' in Malayalam?",
        options: ["ജനൽ", "ഫാൻ", "ഗ്ലാസ്സ്", "കട്ടിൽ"],
        correct: 2,
      },
      {
        prompt: "📚 'ഷെൽഫ്' ഇംഗ്ലീഷിൽ?",
        malayalam: "ഷെൽഫ്",
        translation: "'Shelf' in English?",
        options: ["Door", "Bed", "Chair", "Shelf"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-divasangal",
    name: "ദിവസങ്ങൾ (Days of the Week)",
    emoji: "📅",
    category: "words",
    questions: [
      {
        prompt: "Monday മലയാളത്തിൽ?",
        translation: "'Monday' in Malayalam?",
        options: ["തിങ്കൾ", "ചൊവ്വ", "ബുധൻ", "വ്യാഴം"],
        correct: 0,
      },
      {
        prompt: "'ചൊവ്വ' ഇംഗ്ലീഷിൽ?",
        malayalam: "ചൊവ്വ",
        translation: "'Chovva' in English?",
        options: ["Monday", "Tuesday", "Wednesday", "Thursday"],
        correct: 1,
      },
      {
        prompt: "Wednesday മലയാളത്തിൽ?",
        translation: "'Wednesday' in Malayalam?",
        options: ["തിങ്കൾ", "ചൊവ്വ", "ബുധൻ", "വ്യാഴം"],
        correct: 2,
      },
      {
        prompt: "'വ്യാഴം' ഇംഗ്ലീഷിൽ?",
        malayalam: "വ്യാഴം",
        translation: "'Vyazham' in English?",
        options: ["Monday", "Wednesday", "Saturday", "Thursday"],
        correct: 3,
      },
      {
        prompt: "Friday മലയാളത്തിൽ?",
        translation: "'Friday' in Malayalam?",
        options: ["വെള്ളി", "ശനി", "ഞായർ", "തിങ്കൾ"],
        correct: 0,
      },
      {
        prompt: "'ശനി' ഇംഗ്ലീഷിൽ?",
        malayalam: "ശനി",
        translation: "'Shani' in English?",
        options: ["Friday", "Saturday", "Sunday", "Monday"],
        correct: 1,
      },
      {
        prompt: "Sunday മലയാളത്തിൽ?",
        translation: "'Sunday' in Malayalam?",
        options: ["ശനി", "വ്യാഴം", "ഞായർ", "ചൊവ്വ"],
        correct: 2,
      },
      {
        prompt: "ഒരു ആഴ്ചയിൽ എത്ര ദിവസം ഉണ്ട്?",
        translation: "How many days in a week?",
        options: ["5", "6", "8", "7"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-masangal",
    name: "മാസങ്ങൾ (Months)",
    emoji: "📆",
    category: "words",
    questions: [
      {
        prompt: "വർഷത്തിലെ ആദ്യ മാസം ഏത്?",
        translation: "First month of the year in Malayalam?",
        options: ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ"],
        correct: 0,
      },
      {
        prompt: "February മലയാളത്തിൽ?",
        translation: "'February' in Malayalam?",
        options: ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ"],
        correct: 1,
      },
      {
        prompt: "'മാർച്ച്' ഇംഗ്ലീഷിൽ?",
        malayalam: "മാർച്ച്",
        translation: "'March' in English?",
        options: ["January", "February", "March", "April"],
        correct: 2,
      },
      {
        prompt: "December മലയാളത്തിൽ?",
        translation: "'December' in Malayalam?",
        options: ["നവംബർ", "ഒക്ടോബർ", "സെപ്റ്റംബർ", "ഡിസംബർ"],
        correct: 3,
      },
      {
        prompt: "വർഷത്തിലെ അവസാന മാസം ഏത്?",
        translation: "Last month of the year?",
        options: ["ഡിസംബർ", "നവംബർ", "ഒക്ടോബർ", "ജനുവരി"],
        correct: 0,
      },
      {
        prompt: "June മലയാളത്തിൽ?",
        translation: "'June' in Malayalam?",
        options: ["മേയ്", "ജൂൺ", "ജൂലൈ", "ഓഗസ്റ്റ്"],
        correct: 1,
      },
      {
        prompt: "ഒരു വർഷത്തിൽ എത്ര മാസം ഉണ്ട്?",
        translation: "How many months in a year?",
        options: ["10", "11", "12", "13"],
        correct: 2,
      },
      {
        prompt: "August മലയാളത്തിൽ?",
        translation: "'August' in Malayalam?",
        options: ["ജൂലൈ", "ജൂൺ", "സെപ്റ്റംബർ", "ഓഗസ്റ്റ്"],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-poornam",
    name: "ചെറിയ വാക്കുകൾ (Phrases)",
    emoji: "🙏",
    category: "words",
    questions: [
      {
        prompt: "'നന്ദി' ഇംഗ്ലീഷിൽ?",
        malayalam: "നന്ദി",
        translation: "'Nandi' in English?",
        options: ["Thank you", "Sorry", "Hello", "Goodbye"],
        correct: 0,
      },
      {
        prompt: "'ദയവായി' ഇംഗ്ലീഷിൽ?",
        malayalam: "ദയവായി",
        translation: "'Dayavaayi' in English?",
        options: ["Thank you", "Please", "Sorry", "Hello"],
        correct: 1,
      },
      {
        prompt: "'ക്ഷമിക്കുക' ഇംഗ്ലീഷിൽ?",
        malayalam: "ക്ഷമിക്കുക",
        translation: "'Kshamiккuka' in English?",
        options: ["Thank you", "Please", "Sorry / Excuse me", "Hello"],
        correct: 2,
      },
      {
        prompt: "Goodbye മലയാളത്തിൽ?",
        translation: "'Goodbye' in Malayalam?",
        options: ["ഹലോ", "നന്ദി", "ദയവായി", "ശരി / വിട"],
        correct: 3,
      },
      {
        prompt: "'ഹലോ' ഇംഗ്ലീഷിൽ?",
        malayalam: "ഹലോ",
        translation: "'Hello' in English?",
        options: ["Hello", "Bye", "Yes", "No"],
        correct: 0,
      },
      {
        prompt: "'ശരി' ഇംഗ്ലീഷിൽ?",
        malayalam: "ശരി",
        translation: "'Shari' in English?",
        options: ["No", "OK", "Maybe", "Hello"],
        correct: 1,
      },
      {
        prompt: "Good Morning മലയാളത്തിൽ?",
        translation: "'Good Morning' in Malayalam?",
        options: ["ഹലോ", "ദയവായി", "സുപ്രഭാതം", "നന്ദി"],
        correct: 2,
      },
      {
        prompt: "'ഇഷ്ടമാണ്' ഇംഗ്ലീഷിൽ?",
        malayalam: "ഇഷ്ടമാണ്",
        translation: "'Ishtamaanu' in English?",
        options: [
          "I hate it",
          "I don't know",
          "Maybe",
          "I love it / I like it",
        ],
        correct: 3,
      },
    ],
  },
  {
    id: "ml-aakruthikal",
    name: "ആകൃതികൾ (Shapes)",
    emoji: "🔷",
    category: "words",
    questions: [
      {
        prompt: "⭕ Circle മലയാളത്തിൽ?",
        translation: "'Circle' in Malayalam?",
        options: ["വൃത്തം", "ചതുരം", "ത്രികോണം", "നക്ഷത്രം"],
        correct: 0,
      },
      {
        prompt: "'ചതുരം' ഇംഗ്ലീഷിൽ?",
        malayalam: "ചതുരം",
        translation: "'Chathuram' in English?",
        options: ["Circle", "Square", "Triangle", "Star"],
        correct: 1,
      },
      {
        prompt: "🔺 Triangle മലയാളത്തിൽ?",
        translation: "'Triangle' in Malayalam?",
        options: ["ചതുരം", "ദീർഘ ചതുരം", "ത്രികോണം", "വൃത്തം"],
        correct: 2,
      },
      {
        prompt: "⭐ 'നക്ഷത്രം' ഇംഗ്ലീഷിൽ?",
        malayalam: "നക്ഷത്രം",
        translation: "'Nakshatram' in English?",
        options: ["Circle", "Square", "Triangle", "Star"],
        correct: 3,
      },
      {
        prompt: "📐 Rectangle മലയാളത്തിൽ?",
        translation: "'Rectangle' in Malayalam?",
        options: ["ദീർഘ ചതുരം", "ചതുരം", "ത്രികോണം", "വൃത്തം"],
        correct: 0,
      },
      {
        prompt: "'വൃത്തം' ഇംഗ്ലീഷിൽ?",
        malayalam: "വൃത്തം",
        translation: "'Vruttham' in English?",
        options: ["Square", "Circle", "Triangle", "Star"],
        correct: 1,
      },
      {
        prompt: "💎 Diamond shape മലയാളത്തിൽ?",
        translation: "'Diamond' shape in Malayalam?",
        options: ["ചതുരം", "ത്രികോണം", "ഡയമണ്ട്", "നക്ഷത്രം"],
        correct: 2,
      },
      {
        prompt: "🟦 Square shape-ൽ എത്ര വശങ്ങൾ ഉണ്ട്?",
        translation: "How many sides does a square have?",
        options: ["3", "5", "6", "4"],
        correct: 3,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// All categories
// ─────────────────────────────────────────────────────────────
const MALAYALAM_CATEGORIES: MalayalamCategory[] = [
  {
    id: "alphabet",
    name: "അക്ഷരമാല",
    emoji: "📝",
    color: "from-emerald-500 to-teal-600",
    gradient: "bg-gradient-to-br from-emerald-50 to-teal-50",
    topics: alphabetTopics,
  },
  {
    id: "vocabulary",
    name: "പദങ്ങൾ",
    emoji: "🗣️",
    color: "from-teal-500 to-cyan-600",
    gradient: "bg-gradient-to-br from-teal-50 to-cyan-50",
    topics: vocabularyTopics,
  },
  {
    id: "words",
    name: "വാക്കുകൾ",
    emoji: "📚",
    color: "from-cyan-500 to-sky-600",
    gradient: "bg-gradient-to-br from-cyan-50 to-sky-50",
    topics: commonWordsTopics,
  },
];

// ─────────────────────────────────────────────────────────────
// Option colours — green/teal theme
// ─────────────────────────────────────────────────────────────
const OPTION_COLORS = [
  "bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-900",
  "bg-teal-100 hover:bg-teal-200 border-teal-300 text-teal-900",
  "bg-cyan-100 hover:bg-cyan-200 border-cyan-300 text-cyan-900",
  "bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-900",
];

// ─────────────────────────────────────────────────────────────
// TopicActivity
// ─────────────────────────────────────────────────────────────
interface TopicActivityProps {
  topic: MalayalamTopic;
  onBack: () => void;
  onComplete: (stars: number, score: number, total: number) => void;
}

function TopicActivity({ topic, onBack, onComplete }: TopicActivityProps) {
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const questions = topic.questions;
  const q = questions[qIdx];
  const total = questions.length;

  function handleSelect(idx: number) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === q.correct;
    if (correct) setScore((s) => s + 1);
    // Speak the Malayalam text of the correct option
    if (q.malayalam) speakMalayalam(q.malayalam);
    setTimeout(() => {
      if (qIdx + 1 >= total) {
        setDone(true);
      } else {
        setQIdx((i) => i + 1);
        setSelected(null);
      }
    }, 1200);
  }

  if (done) {
    const pct = Math.round((score / total) * 100);
    const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-6 p-6">
        <div className="text-6xl">
          {stars === 3 ? "🏆" : stars === 2 ? "🥈" : "🥉"}
        </div>
        <h2 className="text-2xl font-bold text-center">
          {topic.name} — പൂർത്തിയായി! 🎉
        </h2>
        <div className="flex gap-1">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-10 h-10 ${
                s <= stars ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
              }`}
            />
          ))}
        </div>
        <p className="text-xl font-semibold">
          {score} / {total} ശരിയായി ({pct}%)
        </p>
        <p className="text-lg text-center text-muted-foreground">
          {pct >= 90
            ? "🎉 ശാബാഷ്! നീ വളരെ നന്നായി ചെയ്തു!"
            : pct >= 60
              ? "👍 നന്നായി! ഇനിയും പരിശ്രമിക്കൂ!"
              : "🌱 ശ്രമം തുടരൂ, നിനക്ക് കഴിയും!"}
        </p>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onComplete(stars, score, total)}
            data-ocid="malayalam.activity.back.button"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> തിരിച്ചു
          </Button>
          <Button
            onClick={() => {
              setQIdx(0);
              setScore(0);
              setSelected(null);
              setDone(false);
            }}
            className="text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.5 0.18 160) 0%, oklch(0.55 0.18 180) 100%)",
            }}
            data-ocid="malayalam.activity.play_again.button"
          >
            🔄 വീണ്ടും കളിക്കൂ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-ocid="malayalam.activity.back.button"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h3 className="font-bold text-lg">
            {topic.emoji} {topic.name}
          </h3>
        </div>
        <span className="text-sm text-muted-foreground font-medium">
          {qIdx + 1} / {total}
        </span>
      </div>

      {/* Progress bar */}
      <Progress value={(qIdx / total) * 100} className="h-2" />

      {/* Question card */}
      <div
        className="rounded-2xl border p-6 text-center min-h-[140px] flex flex-col items-center justify-center gap-3"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.97 0.05 160) 0%, oklch(0.98 0.04 180) 100%)",
          borderColor: "oklch(0.82 0.12 160)",
        }}
      >
        {/* Malayalam word — tap to hear it */}
        {q.malayalam && (
          <button
            type="button"
            onClick={() => speakMalayalam(q.malayalam!)}
            className="text-5xl font-bold tracking-wide rounded-xl px-4 py-2 transition-all active:scale-95"
            style={{
              color: "oklch(0.38 0.18 160)",
              background: "oklch(0.92 0.08 160 / 0.5)",
            }}
            title="കേൾക്കൂ (Tap to hear)"
            data-ocid="malayalam.activity.speak_button"
          >
            {q.malayalam} 🔊
          </button>
        )}
        <p className="text-base font-semibold leading-snug">{q.prompt}</p>
        {q.translation && (
          <p className="text-xs text-muted-foreground italic">
            {q.translation}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt, idx) => {
          let cls = OPTION_COLORS[idx];
          if (selected !== null) {
            if (idx === q.correct)
              cls = "bg-green-200 border-green-400 text-green-900";
            else if (idx === selected && selected !== q.correct)
              cls = "bg-red-200 border-red-400 text-red-900";
          }
          return (
            <button
              key={opt}
              onClick={() => handleSelect(idx)}
              type="button"
              className={`rounded-xl border-2 p-4 text-base font-semibold transition-all active:scale-95 ${cls} ${
                selected !== null ? "cursor-default" : "cursor-pointer"
              }`}
              data-ocid={`malayalam.activity.option.${idx + 1}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {selected !== null && (
        <div
          className={`rounded-xl p-3 text-center font-semibold text-sm ${
            selected === q.correct
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {selected === q.correct
            ? "🎉 ശരിയാണ്! ശാബാഷ്!"
            : `❌ ശരിയായ ഉത്തരം: ${q.options[q.correct]}`}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CategoryScreen
// ─────────────────────────────────────────────────────────────
interface CategoryScreenProps {
  category: MalayalamCategory;
  studentId: string;
  onBack: () => void;
  onSelectTopic: (topic: MalayalamTopic) => void;
}

function CategoryScreen({
  category,
  studentId,
  onBack,
  onSelectTopic,
}: CategoryScreenProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-ocid="malayalam.category.back.button"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-bold">
          {category.emoji} {category.name}
        </h2>
        <span className="ml-auto text-sm text-muted-foreground">
          {category.topics.length} വിഷയം
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {category.topics.map((topic, i) => {
          const stars = loadMalayalamScore(studentId, topic.id);
          return (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic)}
              type="button"
              className={`rounded-2xl p-4 text-left border-2 border-transparent hover:border-teal-300 transition-all ${category.gradient} shadow-sm hover:shadow-md active:scale-95`}
              data-ocid={`malayalam.topic.item.${i + 1}`}
            >
              <div className="text-3xl mb-2">{topic.emoji}</div>
              <p className="text-sm font-semibold leading-snug line-clamp-2">
                {topic.name}
              </p>
              {stars > 0 && (
                <div className="flex gap-0.5 mt-2">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= stars
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MalayalamGamesHub (main export)
// ─────────────────────────────────────────────────────────────
interface MalayalamGamesHubProps {
  studentId: string;
  studentName: string;
  studentClass: string;
  onBack: () => void;
}

export default function MalayalamGamesHub({
  studentId,
  studentName,
  studentClass,
  onBack,
}: MalayalamGamesHubProps) {
  const [view, setView] = useState<"hub" | "category" | "activity">("hub");
  const [selectedCategory, setSelectedCategory] =
    useState<MalayalamCategory | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<MalayalamTopic | null>(
    null,
  );

  function getProgress(cat: MalayalamCategory) {
    const completed = cat.topics.filter(
      (t) => loadMalayalamScore(studentId, t.id) > 0,
    ).length;
    return { completed, total: cat.topics.length };
  }

  function handleComplete(stars: number, score: number, total: number) {
    if (!selectedTopic) return;
    saveMalayalamScore(studentId, selectedTopic.id, stars);
    const record: GameScoreRecord = {
      id: `${studentId}-malayalam-${selectedTopic.id}-${Date.now()}`,
      studentId,
      studentName: studentName || "",
      class: studentClass,
      gameId: `malayalam-${selectedTopic.id}`,
      stars: BigInt(stars),
      score: BigInt(score),
      total: BigInt(total),
      playedAt: new Date().toISOString(),
    };
    saveGameScoreToBackend(record).catch(() => {});
    setView("category");
    setSelectedTopic(null);
  }

  if (view === "activity" && selectedTopic) {
    return (
      <TopicActivity
        topic={selectedTopic}
        onBack={() => {
          setView("category");
          setSelectedTopic(null);
        }}
        onComplete={handleComplete}
      />
    );
  }

  if (view === "category" && selectedCategory) {
    return (
      <CategoryScreen
        category={selectedCategory}
        studentId={studentId}
        onBack={() => {
          setView("hub");
          setSelectedCategory(null);
        }}
        onSelectTopic={(topic) => {
          setSelectedTopic(topic);
          setView("activity");
        }}
      />
    );
  }

  // Recently added — pin first 4 topic IDs
  const recentlyAddedIds = [
    "ml-swarangal",
    "ml-vyanjanangal",
    "ml-ennal",
    "ml-vanangal",
  ];

  const allTopicsFlat = MALAYALAM_CATEGORIES.flatMap((cat) =>
    cat.topics.map((t) => ({ topic: t, category: cat })),
  );

  const recentTopics = recentlyAddedIds
    .map((id) => allTopicsFlat.find((x) => x.topic.id === id))
    .filter(Boolean) as {
    topic: MalayalamTopic;
    category: MalayalamCategory;
  }[];

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-ocid="malayalam.hub.back.button"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="text-center flex-1">
          <h2 className="text-2xl font-bold">🌴 മലയാളം പഠിക്കൂ</h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Learn Malayalam — വിഷയം തിരഞ്ഞെടുക്കൂ!
          </p>
        </div>
      </div>

      {/* Recently Added */}
      {recentTopics.length > 0 && (
        <div
          className="rounded-2xl border p-4"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.97 0.05 160) 0%, oklch(0.97 0.06 180) 100%)",
            borderColor: "oklch(0.82 0.14 160)",
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">✨</span>
            <h3
              className="font-bold text-base"
              style={{ color: "oklch(0.38 0.18 160)" }}
            >
              പുതിയതായി ചേർത്തത്
            </h3>
            <span
              className="text-white text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: "oklch(0.5 0.18 160)" }}
            >
              NEW
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {recentTopics.map(({ topic, category }) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedTopic(topic);
                  setView("activity");
                }}
                className="flex items-center gap-2 bg-white rounded-xl px-3 py-2.5 text-left shadow-sm border border-teal-100 hover:border-teal-300 hover:shadow-md transition-all active:scale-95"
                data-ocid="malayalam.recent.item"
              >
                <span className="text-xl shrink-0">{topic.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate leading-tight text-foreground">
                    {topic.name}
                  </p>
                  <p
                    className="text-[10px] truncate"
                    style={{ color: "oklch(0.5 0.16 160)" }}
                  >
                    {category.name}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {MALAYALAM_CATEGORIES.map((cat, i) => {
          const { completed, total } = getProgress(cat);
          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat);
                setView("category");
              }}
              type="button"
              className={`rounded-3xl p-6 text-left bg-gradient-to-br ${cat.color} text-white shadow-lg hover:shadow-xl transition-all active:scale-95 hover:-translate-y-1`}
              data-ocid={`malayalam.hub.category.${i + 1}`}
            >
              <div className="text-5xl mb-3">{cat.emoji}</div>
              <h3 className="text-lg font-bold mb-1">{cat.name}</h3>
              <p className="text-white/80 text-sm mb-3">{total} വിഷയം</p>
              <div className="bg-white/20 rounded-full h-2 w-full overflow-hidden">
                <div
                  className="bg-white rounded-full h-2 transition-all"
                  style={{
                    width: `${total > 0 ? (completed / total) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-white/80 text-xs mt-1">
                {completed}/{total} പൂർത്തിയായി
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MalayalamLearningCard (exported card button to launch hub)
// ─────────────────────────────────────────────────────────────
export function MalayalamLearningCard({ onPlay }: { onPlay: () => void }) {
  return (
    <button
      type="button"
      className="w-full rounded-3xl p-6 mb-6 flex flex-col sm:flex-row items-center gap-5 shadow-lg border-2 hover:-translate-y-1 transition-all text-left"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.97 0.06 160) 0%, oklch(0.96 0.07 175) 50%, oklch(0.97 0.05 150) 100%)",
        borderColor: "oklch(0.72 0.16 160)",
      }}
      onClick={onPlay}
      data-ocid="games.malayalam_hub.card"
    >
      <div
        className="text-7xl shrink-0 rounded-2xl p-3 shadow-md"
        style={{ background: "oklch(0.90 0.12 160)" }}
      >
        🌴
      </div>
      <div className="flex-1 text-center sm:text-left">
        <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
          <h3
            className="text-2xl font-extrabold"
            style={{ color: "oklch(0.3 0.18 160)" }}
          >
            മലയാളം പഠിക്കൂ
          </h3>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
            style={{ background: "oklch(0.5 0.18 160)" }}
          >
            പുതിയത്!
          </span>
        </div>
        <p className="text-sm text-muted-foreground mb-3">
          അക്ഷരമാല, അക്കങ്ങൾ, നിറങ്ങൾ, ജന്തുക്കൾ, കുടുംബം &amp; more — audio pronunciation
          included!
        </p>
        <span
          className="inline-block rounded-2xl font-extrabold text-base px-8 py-3 text-white shadow transition-all"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.48 0.18 160) 0%, oklch(0.52 0.18 180) 100%)",
            boxShadow: "0 4px 16px oklch(0.48 0.18 160 / 0.35)",
          }}
          data-ocid="games.malayalam_hub.play_button"
        >
          📖 Malayalam Learning Hub
        </span>
      </div>
    </button>
  );
}
