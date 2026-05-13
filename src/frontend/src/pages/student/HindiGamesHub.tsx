import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { type GameScoreRecord, saveGameScoreToBackend } from "@/store/data";
import { ArrowLeft, Star } from "lucide-react";
import { useState } from "react";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
interface HindiQuestion {
  prompt: string;
  hindi?: string; // Devanagari word/text to highlight
  visual?: string;
  options: string[]; // options in Hindi or mixed
  correct: number;
  translation?: string; // English hint
}

interface HindiTopic {
  id: string;
  name: string; // Hindi name
  emoji: string;
  category: string;
  questions: HindiQuestion[];
}

interface HindiCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
  gradient: string;
  topics: HindiTopic[];
}

// ─────────────────────────────────────────────────────────────
// Audio helpers — speak Hindi via SpeechSynthesis
// ─────────────────────────────────────────────────────────────
export function speakHindi(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = "hi-IN";
  utt.rate = 0.85;
  window.speechSynthesis.speak(utt);
}

// ─────────────────────────────────────────────────────────────
// Score helpers
// ─────────────────────────────────────────────────────────────
function loadHindiScore(studentId: string, topicId: string): number {
  try {
    return (
      Number.parseInt(
        localStorage.getItem(`hindi_game_${studentId}_${topicId}`) || "0",
        10,
      ) || 0
    );
  } catch {
    return 0;
  }
}

function saveHindiScore(studentId: string, topicId: string, stars: number) {
  try {
    const prev = loadHindiScore(studentId, topicId);
    if (stars > prev)
      localStorage.setItem(`hindi_game_${studentId}_${topicId}`, String(stars));
  } catch {}
}

// ─────────────────────────────────────────────────────────────
// Category 1: Varnamala
// ─────────────────────────────────────────────────────────────
const varnamalaTopics: HindiTopic[] = [
  {
    id: "hindi-swar",
    name: "स्वर (Vowels)",
    emoji: "🅰️",
    category: "varnamala",
    questions: [
      {
        prompt: "अ से शुरू होने वाला शब्द कौन-सा है?",
        hindi: "अ",
        translation: "Which word starts with 'A' (अ)?",
        options: ["अनार 🍎", "कमल 🌸", "बकरी 🐐", "पतंग 🪁"],
        correct: 0,
      },
      {
        prompt: "आ से शुरू होने वाला शब्द कौन-सा है?",
        hindi: "आ",
        translation: "Which word starts with 'Aa' (आ)?",
        options: ["कमल 🌸", "आम 🥭", "बकरी 🐐", "नल 🚰"],
        correct: 1,
      },
      {
        prompt: "इ से शुरू होने वाला शब्द कौन-सा है?",
        hindi: "इ",
        translation: "Which word starts with 'I' (इ)?",
        options: ["आम", "कमल", "इमली 🌿", "पतंग"],
        correct: 2,
      },
      {
        prompt: "उ से शुरू होने वाला शब्द कौन-सा है?",
        hindi: "उ",
        translation: "Which word starts with 'U' (उ)?",
        options: ["आम", "बकरी", "कमल", "उल्लू 🦉"],
        correct: 3,
      },
      {
        prompt: "ए से शुरू होने वाला शब्द कौन-सा है?",
        hindi: "ए",
        translation: "Which word starts with 'E' (ए)?",
        options: ["एड़ी 🦵", "आम", "इमली", "उल्लू"],
        correct: 0,
      },
      {
        prompt: "ओ से शुरू होने वाला शब्द कौन-सा है?",
        hindi: "ओ",
        translation: "Which word starts with 'O' (ओ)?",
        options: ["अनार", "ओस 💧", "इमली", "उल्लू"],
        correct: 1,
      },
      {
        prompt: "हिंदी में कुल स्वर कितने होते हैं?",
        translation: "How many vowels (swar) are in Hindi?",
        options: ["10", "11", "13", "15"],
        correct: 1,
      },
      {
        prompt: "इनमें से स्वर (vowel) कौन-सा है?",
        translation: "Which of these is a vowel (swar)?",
        options: ["क", "ग", "अ", "ब"],
        correct: 2,
      },
    ],
  },
  {
    id: "hindi-vyanjan-1",
    name: "व्यंजन भाग 1 (क–ञ)",
    emoji: "🔤",
    category: "varnamala",
    questions: [
      {
        prompt: "क से शुरू होने वाला शब्द बताओ",
        hindi: "क",
        translation: "Word starting with 'ka' (क)",
        options: ["कमल 🌸", "बकरी", "नल", "पतंग"],
        correct: 0,
      },
      {
        prompt: "ख से शुरू होने वाला शब्द बताओ",
        hindi: "ख",
        translation: "Word starting with 'kha' (ख)",
        options: ["कमल", "खरगोश 🐰", "गमला", "चम्मच"],
        correct: 1,
      },
      {
        prompt: "ग से शुरू होने वाला शब्द बताओ",
        hindi: "ग",
        translation: "Word starting with 'ga' (ग)",
        options: ["खरगोश", "कमल", "गाय 🐄", "जहाज"],
        correct: 2,
      },
      {
        prompt: "च से शुरू होने वाला शब्द बताओ",
        hindi: "च",
        translation: "Word starting with 'cha' (च)",
        options: ["कमल", "खरगोश", "गाय", "चाँद 🌙"],
        correct: 3,
      },
      {
        prompt: "छ से शुरू होने वाला शब्द बताओ",
        hindi: "छ",
        translation: "Word starting with 'chha' (छ)",
        options: ["छत 🏠", "कमल", "बकरी", "पतंग"],
        correct: 0,
      },
      {
        prompt: "ज से शुरू होने वाला शब्द बताओ",
        hindi: "ज",
        translation: "Word starting with 'ja' (ज)",
        options: ["कमल", "जल 💧", "बकरी", "नल"],
        correct: 1,
      },
      {
        prompt: "झ से शुरू होने वाला शब्द बताओ",
        hindi: "झ",
        translation: "Word starting with 'jha' (झ)",
        options: ["कमल", "गाय", "झंडा 🚩", "नल"],
        correct: 2,
      },
      {
        prompt: "ञ किस वर्ग का अंतिम व्यंजन है?",
        translation: "ञ is the last letter of which group?",
        options: ["क वर्ग", "च वर्ग", "ट वर्ग", "त वर्ग"],
        correct: 1,
      },
    ],
  },
  {
    id: "hindi-vyanjan-2",
    name: "व्यंजन भाग 2 (ट–न)",
    emoji: "📝",
    category: "varnamala",
    questions: [
      {
        prompt: "ट से शुरू होने वाला शब्द बताओ",
        hindi: "ट",
        translation: "Word starting with 'ta' (ट)",
        options: ["टमाटर 🍅", "कमल", "बकरी", "जल"],
        correct: 0,
      },
      {
        prompt: "ड से शुरू होने वाला शब्द बताओ",
        hindi: "ड",
        translation: "Word starting with 'da' (ड)",
        options: ["टमाटर", "डमरू 🪘", "कमल", "पतंग"],
        correct: 1,
      },
      {
        prompt: "त से शुरू होने वाला शब्द बताओ",
        hindi: "त",
        translation: "Word starting with 'ta' (त)",
        options: ["कमल", "बकरी", "तरबूज 🍉", "जल"],
        correct: 2,
      },
      {
        prompt: "थ से शुरू होने वाला शब्द बताओ",
        hindi: "थ",
        translation: "Word starting with 'tha' (थ)",
        options: ["कमल", "बकरी", "तरबूज", "थाली 🍽️"],
        correct: 3,
      },
      {
        prompt: "द से शुरू होने वाला शब्द बताओ",
        hindi: "द",
        translation: "Word starting with 'da' (द)",
        options: ["दवा 💊", "कमल", "गाय", "पतंग"],
        correct: 0,
      },
      {
        prompt: "ध से शुरू होने वाला शब्द बताओ",
        hindi: "ध",
        translation: "Word starting with 'dha' (ध)",
        options: ["टमाटर", "धनुष 🏹", "कमल", "गाय"],
        correct: 1,
      },
      {
        prompt: "न से शुरू होने वाला शब्द बताओ",
        hindi: "न",
        translation: "Word starting with 'na' (न)",
        options: ["कमल", "गाय", "नल 🚰", "बकरी"],
        correct: 2,
      },
      {
        prompt: "ण का उच्चारण किस ध्वनि जैसा है?",
        translation: "ण sounds like which letter?",
        options: ["न", "म", "ण", "ल"],
        correct: 2,
      },
    ],
  },
  {
    id: "hindi-vyanjan-3",
    name: "व्यंजन भाग 3 (प–म)",
    emoji: "🔠",
    category: "varnamala",
    questions: [
      {
        prompt: "प से शुरू होने वाला शब्द बताओ",
        hindi: "प",
        translation: "Word starting with 'pa' (प)",
        options: ["पतंग 🪁", "कमल", "तरबूज", "जल"],
        correct: 0,
      },
      {
        prompt: "फ से शुरू होने वाला शब्द बताओ",
        hindi: "फ",
        translation: "Word starting with 'pha' (फ)",
        options: ["पतंग", "फूल 🌸", "कमल", "तरबूज"],
        correct: 1,
      },
      {
        prompt: "ब से शुरू होने वाला शब्द बताओ",
        hindi: "ब",
        translation: "Word starting with 'ba' (ब)",
        options: ["पतंग", "फूल", "बकरी 🐐", "गाय"],
        correct: 2,
      },
      {
        prompt: "भ से शुरू होने वाला शब्द बताओ",
        hindi: "भ",
        translation: "Word starting with 'bha' (भ)",
        options: ["पतंग", "फूल", "बकरी", "भालू 🐻"],
        correct: 3,
      },
      {
        prompt: "म से शुरू होने वाला शब्द बताओ",
        hindi: "म",
        translation: "Word starting with 'ma' (म)",
        options: ["मोर 🦚", "पतंग", "बकरी", "गाय"],
        correct: 0,
      },
      {
        prompt: "मोर किस अक्षर से शुरू होता है?",
        translation: "Peacock (मोर) starts with which letter?",
        options: ["म", "प", "ब", "फ"],
        correct: 0,
      },
      {
        prompt: "फूल किस अक्षर से शुरू होता है?",
        translation: "Flower (फूल) starts with which letter?",
        options: ["ब", "प", "फ", "म"],
        correct: 2,
      },
      {
        prompt: "भालू किस अक्षर से शुरू होता है?",
        translation: "Bear (भालू) starts with which letter?",
        options: ["प", "फ", "ब", "भ"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-vyanjan-4",
    name: "व्यंजन भाग 4 (य–ह)",
    emoji: "🔡",
    category: "varnamala",
    questions: [
      {
        prompt: "य से शुरू होने वाला शब्द बताओ",
        hindi: "य",
        translation: "Word starting with 'ya' (य)",
        options: ["यात्रा 🚌", "मोर", "पतंग", "गाय"],
        correct: 0,
      },
      {
        prompt: "र से शुरू होने वाला शब्द बताओ",
        hindi: "र",
        translation: "Word starting with 'ra' (र)",
        options: ["यात्रा", "रेलगाड़ी 🚂", "मोर", "पतंग"],
        correct: 1,
      },
      {
        prompt: "ल से शुरू होने वाला शब्द बताओ",
        hindi: "ल",
        translation: "Word starting with 'la' (ल)",
        options: ["रेलगाड़ी", "यात्रा", "लालटेन 🪔", "मोर"],
        correct: 2,
      },
      {
        prompt: "व से शुरू होने वाला शब्द बताओ",
        hindi: "व",
        translation: "Word starting with 'va' (व)",
        options: ["पतंग", "मोर", "गाय", "वन 🌳"],
        correct: 3,
      },
      {
        prompt: "श से शुरू होने वाला शब्द बताओ",
        hindi: "श",
        translation: "Word starting with 'sha' (श)",
        options: ["शेर 🦁", "वन", "लालटेन", "रेलगाड़ी"],
        correct: 0,
      },
      {
        prompt: "स से शुरू होने वाला शब्द बताओ",
        hindi: "स",
        translation: "Word starting with 'sa' (स)",
        options: ["वन", "सेब 🍎", "शेर", "लालटेन"],
        correct: 1,
      },
      {
        prompt: "ह से शुरू होने वाला शब्द बताओ",
        hindi: "ह",
        translation: "Word starting with 'ha' (ह)",
        options: ["वन", "सेब", "हाथी 🐘", "रेलगाड़ी"],
        correct: 2,
      },
      {
        prompt: "शेर किस अक्षर से शुरू होता है?",
        translation: "Lion (शेर) starts with which letter?",
        options: ["स", "ह", "व", "श"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-letter-picture",
    name: "अक्षर-चित्र मिलान",
    emoji: "🖼️",
    category: "varnamala",
    questions: [
      {
        prompt: "🍎 अनार किस अक्षर से शुरू होता है?",
        translation: "Pomegranate (अनार) starts with?",
        options: ["अ", "ब", "क", "ग"],
        correct: 0,
      },
      {
        prompt: "🥭 आम किस अक्षर से शुरू होता है?",
        translation: "Mango (आम) starts with?",
        options: ["इ", "आ", "क", "ग"],
        correct: 1,
      },
      {
        prompt: "🐘 हाथी किस अक्षर से शुरू होता है?",
        translation: "Elephant (हाथी) starts with?",
        options: ["क", "ग", "ह", "म"],
        correct: 2,
      },
      {
        prompt: "🐄 गाय किस अक्षर से शुरू होता है?",
        translation: "Cow (गाय) starts with?",
        options: ["क", "ब", "म", "ग"],
        correct: 3,
      },
      {
        prompt: "🦚 मोर किस अक्षर से शुरू होता है?",
        translation: "Peacock (मोर) starts with?",
        options: ["म", "प", "ब", "न"],
        correct: 0,
      },
      {
        prompt: "🍌 केला किस अक्षर से शुरू होता है?",
        translation: "Banana (केला) starts with?",
        options: ["ग", "क", "ब", "त"],
        correct: 1,
      },
      {
        prompt: "🌸 फूल किस अक्षर से शुरू होता है?",
        translation: "Flower (फूल) starts with?",
        options: ["प", "ब", "फ", "म"],
        correct: 2,
      },
      {
        prompt: "🦁 शेर किस अक्षर से शुरू होता है?",
        translation: "Lion (शेर) starts with?",
        options: ["स", "ह", "व", "श"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-swar-quiz",
    name: "स्वर पहचान प्रश्नोत्तरी",
    emoji: "❓",
    category: "varnamala",
    questions: [
      {
        prompt: "इनमें से स्वर कौन-सा है?",
        translation: "Which of these is a swar (vowel)?",
        options: ["क", "अ", "ग", "ब"],
        correct: 1,
      },
      {
        prompt: "इनमें से स्वर कौन-सा है?",
        translation: "Which of these is a swar?",
        options: ["न", "म", "आ", "ट"],
        correct: 2,
      },
      {
        prompt: "इनमें से स्वर कौन-सा है?",
        translation: "Which of these is a swar?",
        options: ["ज", "झ", "ञ", "इ"],
        correct: 3,
      },
      {
        prompt: "अ, आ, इ, ई — ये सब क्या हैं?",
        translation: "अ, आ, इ, ई — what are these?",
        options: ["व्यंजन", "स्वर", "संख्या", "रंग"],
        correct: 1,
      },
      {
        prompt: "उ और ऊ — ये कौन-से वर्ण हैं?",
        translation: "उ and ऊ are what type of letters?",
        options: ["व्यंजन", "अंक", "स्वर", "चिन्ह"],
        correct: 2,
      },
      {
        prompt: "ए, ऐ, ओ, औ — इनमें से कौन-से स्वर हैं?",
        translation: "ए, ऐ, ओ, औ — are these swar?",
        options: ["नहीं", "कुछ ही", "नहीं पता", "हाँ, सभी"],
        correct: 3,
      },
      {
        prompt: "हिंदी के पहले स्वर का नाम क्या है?",
        translation: "The first vowel of Hindi is?",
        options: ["अ", "आ", "इ", "उ"],
        correct: 0,
      },
      {
        prompt: "स्वर और व्यंजन किसमें अंतर होता है?",
        translation: "Vowels and consonants differ in?",
        options: ["आवाज निकालने में", "रंग में", "आकार में", "कोई अंतर नहीं"],
        correct: 0,
      },
    ],
  },
  {
    id: "hindi-vyanjan-quiz",
    name: "व्यंजन पहचान प्रश्नोत्तरी",
    emoji: "🔍",
    category: "varnamala",
    questions: [
      {
        prompt: "इनमें से व्यंजन कौन-सा है?",
        translation: "Which of these is a vyanjan (consonant)?",
        options: ["अ", "इ", "क", "उ"],
        correct: 2,
      },
      {
        prompt: "क, ख, ग, घ — ये सब क्या हैं?",
        translation: "क, ख, ग, घ — what are these?",
        options: ["स्वर", "व्यंजन", "संख्या", "रंग"],
        correct: 1,
      },
      {
        prompt: "इनमें से व्यंजन कौन-सा है?",
        translation: "Which is a consonant?",
        options: ["ए", "ओ", "म", "आ"],
        correct: 2,
      },
      {
        prompt: "च, छ, ज, झ — ये किस वर्ग के व्यंजन हैं?",
        translation: "च, छ, ज, झ belong to which group?",
        options: ["क वर्ग", "च वर्ग", "ट वर्ग", "त वर्ग"],
        correct: 1,
      },
      {
        prompt: "ट, ठ, ड, ढ — किस वर्ग के हैं?",
        translation: "ट, ठ, ड, ढ belong to which group?",
        options: ["क वर्ग", "च वर्ग", "ट वर्ग", "त वर्ग"],
        correct: 2,
      },
      {
        prompt: "प, फ, ब, भ, म — किस वर्ग के हैं?",
        translation: "प, फ, ब, भ, म belong to?",
        options: ["क वर्ग", "च वर्ग", "ट वर्ग", "प वर्ग"],
        correct: 3,
      },
      {
        prompt: "हिंदी में व्यंजनों की संख्या कितनी है?",
        translation: "How many vyanjan are in Hindi?",
        options: ["33", "25", "15", "36"],
        correct: 0,
      },
      {
        prompt: "र, ल, व — किस प्रकार के व्यंजन हैं?",
        translation: "र, ल, व are what type of consonants?",
        options: ["स्पर्श", "अंतस्थ", "ऊष्म", "स्वर"],
        correct: 1,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Category 2: Hindi Vocabulary
// ─────────────────────────────────────────────────────────────
const vocabularyTopics: HindiTopic[] = [
  {
    id: "hindi-numbers-1-10",
    name: "हिंदी गिनती 1–10",
    emoji: "🔢",
    category: "vocabulary",
    questions: [
      {
        prompt: "1 को हिंदी में क्या कहते हैं?",
        translation: "How do you say 1 in Hindi?",
        options: ["एक", "दो", "तीन", "चार"],
        correct: 0,
      },
      {
        prompt: "2 को हिंदी में क्या कहते हैं?",
        translation: "How do you say 2 in Hindi?",
        options: ["एक", "दो", "तीन", "चार"],
        correct: 1,
      },
      {
        prompt: "3 को हिंदी में क्या कहते हैं?",
        translation: "How do you say 3 in Hindi?",
        options: ["एक", "दो", "तीन", "चार"],
        correct: 2,
      },
      {
        prompt: "'पाँच' किस अंक को कहते हैं?",
        translation: "'Paanch' means which number?",
        options: ["3", "4", "6", "5"],
        correct: 3,
      },
      {
        prompt: "'सात' किस अंक को कहते हैं?",
        translation: "'Saat' means which number?",
        options: ["7", "8", "9", "6"],
        correct: 0,
      },
      {
        prompt: "8 को हिंदी में क्या कहते हैं?",
        translation: "How do you say 8 in Hindi?",
        options: ["सात", "आठ", "नौ", "दस"],
        correct: 1,
      },
      {
        prompt: "'दस' किस अंक को कहते हैं?",
        translation: "'Das' means which number?",
        options: ["8", "9", "10", "11"],
        correct: 2,
      },
      {
        prompt: "'नौ' किस अंक को कहते हैं?",
        translation: "'Nau' means which number?",
        options: ["7", "8", "10", "9"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-numbers-11-20",
    name: "हिंदी गिनती 11–20",
    emoji: "🔟",
    category: "vocabulary",
    questions: [
      {
        prompt: "11 को हिंदी में क्या कहते हैं?",
        translation: "11 in Hindi",
        options: ["ग्यारह", "बारह", "तेरह", "चौदह"],
        correct: 0,
      },
      {
        prompt: "12 को हिंदी में क्या कहते हैं?",
        translation: "12 in Hindi",
        options: ["ग्यारह", "बारह", "तेरह", "चौदह"],
        correct: 1,
      },
      {
        prompt: "'पंद्रह' किस अंक को कहते हैं?",
        translation: "'Pandrah' means?",
        options: ["13", "14", "15", "16"],
        correct: 2,
      },
      {
        prompt: "'बीस' किस अंक को कहते हैं?",
        translation: "'Bees' means?",
        options: ["17", "18", "19", "20"],
        correct: 3,
      },
      {
        prompt: "'सोलह' किस अंक को कहते हैं?",
        translation: "'Solah' means?",
        options: ["16", "17", "18", "19"],
        correct: 0,
      },
      {
        prompt: "'सत्रह' किस अंक को कहते हैं?",
        translation: "'Satrah' means?",
        options: ["15", "17", "16", "18"],
        correct: 1,
      },
      {
        prompt: "14 को हिंदी में क्या कहते हैं?",
        translation: "14 in Hindi",
        options: ["तेरह", "पंद्रह", "चौदह", "बारह"],
        correct: 2,
      },
      {
        prompt: "'उन्नीस' किस अंक को कहते हैं?",
        translation: "'Unnis' means?",
        options: ["17", "20", "18", "19"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-colors",
    name: "रंग (Colours)",
    emoji: "🎨",
    category: "vocabulary",
    questions: [
      {
        prompt: "🔴 लाल रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "लाल",
        translation: "'Laal' (red) in English?",
        options: ["Red", "Blue", "Green", "Yellow"],
        correct: 0,
      },
      {
        prompt: "🔵 नीला रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "नीला",
        translation: "'Neela' in English?",
        options: ["Red", "Blue", "Green", "Yellow"],
        correct: 1,
      },
      {
        prompt: "🟡 पीले रंग को हिंदी में क्या कहते हैं?",
        translation: "Yellow in Hindi?",
        options: ["लाल", "नीला", "पीला", "हरा"],
        correct: 2,
      },
      {
        prompt: "🟢 हरे रंग को हिंदी में क्या कहते हैं?",
        translation: "Green in Hindi?",
        options: ["लाल", "नीला", "पीला", "हरा"],
        correct: 3,
      },
      {
        prompt: "🟠 नारंगी रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "नारंगी",
        translation: "'Narangi' in English?",
        options: ["Orange", "Pink", "Purple", "Brown"],
        correct: 0,
      },
      {
        prompt: "⬛ काले रंग को हिंदी में क्या कहते हैं?",
        translation: "Black in Hindi?",
        options: ["सफ़ेद", "काला", "भूरा", "गुलाबी"],
        correct: 1,
      },
      {
        prompt: "⬜ सफ़ेद रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "सफ़ेद",
        translation: "'Safed' in English?",
        options: ["Black", "Brown", "White", "Grey"],
        correct: 2,
      },
      {
        prompt: "🟣 बैंगनी रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "बैंगनी",
        translation: "'Baingani' in English?",
        options: ["Red", "Orange", "Pink", "Purple"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-animals",
    name: "जानवर (Animals)",
    emoji: "🐘",
    category: "vocabulary",
    questions: [
      {
        prompt: "🐕 कुत्ते को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "कुत्ता",
        translation: "'Kutta' in English?",
        options: ["Dog", "Cat", "Cow", "Horse"],
        correct: 0,
      },
      {
        prompt: "🐈 बिल्ली को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "बिल्ली",
        translation: "'Billi' in English?",
        options: ["Dog", "Cat", "Cow", "Goat"],
        correct: 1,
      },
      {
        prompt: "Cow को हिंदी में क्या कहते हैं?",
        translation: "'Cow' in Hindi?",
        options: ["बकरी", "भैंस", "गाय", "घोड़ी"],
        correct: 2,
      },
      {
        prompt: "🐘 हाथी को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "हाथी",
        translation: "'Haathi' in English?",
        options: ["Tiger", "Lion", "Horse", "Elephant"],
        correct: 3,
      },
      {
        prompt: "🦁 शेर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "शेर",
        translation: "'Sher' in English?",
        options: ["Lion", "Tiger", "Bear", "Wolf"],
        correct: 0,
      },
      {
        prompt: "🐒 बंदर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "बंदर",
        translation: "'Bandar' in English?",
        options: ["Donkey", "Monkey", "Bear", "Fox"],
        correct: 1,
      },
      {
        prompt: "Fish को हिंदी में क्या कहते हैं?",
        translation: "'Fish' in Hindi?",
        options: ["मछली", "मेंढक", "कछुआ", "केकड़ा"],
        correct: 0,
      },
      {
        prompt: "🐦 चिड़िया को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "चिड़िया",
        translation: "'Chidiya' in English?",
        options: ["Dog", "Cat", "Bird", "Cow"],
        correct: 2,
      },
    ],
  },
  {
    id: "hindi-fruits",
    name: "फल (Fruits)",
    emoji: "🍎",
    category: "vocabulary",
    questions: [
      {
        prompt: "🥭 आम को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "आम",
        translation: "'Aam' in English?",
        options: ["Mango", "Apple", "Banana", "Orange"],
        correct: 0,
      },
      {
        prompt: "🍌 केला को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "केला",
        translation: "'Kela' in English?",
        options: ["Apple", "Banana", "Mango", "Grape"],
        correct: 1,
      },
      {
        prompt: "Apple को हिंदी में क्या कहते हैं?",
        translation: "'Apple' in Hindi?",
        options: ["आम", "केला", "सेब", "नाशपाती"],
        correct: 2,
      },
      {
        prompt: "🍇 अंगूर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "अंगूर",
        translation: "'Angoor' in English?",
        options: ["Mango", "Apple", "Banana", "Grapes"],
        correct: 3,
      },
      {
        prompt: "🍊 संतरा को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "संतरा",
        translation: "'Santra' in English?",
        options: ["Orange", "Lemon", "Guava", "Papaya"],
        correct: 0,
      },
      {
        prompt: "Papaya को हिंदी में क्या कहते हैं?",
        translation: "'Papaya' in Hindi?",
        options: ["अनार", "पपीता", "अमरूद", "खरबूजा"],
        correct: 1,
      },
      {
        prompt: "🍋 नींबू को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "नींबू",
        translation: "'Nimbu' in English?",
        options: ["Lime", "Lemon", "Orange", "Apple"],
        correct: 1,
      },
      {
        prompt: "Watermelon को हिंदी में क्या कहते हैं?",
        translation: "'Watermelon' in Hindi?",
        options: ["तरबूज", "खरबूजा", "ककड़ी", "लौकी"],
        correct: 0,
      },
    ],
  },
  {
    id: "hindi-body-parts",
    name: "शरीर के अंग",
    emoji: "🦾",
    category: "vocabulary",
    questions: [
      {
        prompt: "👁️ आँख को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "आँख",
        translation: "'Aankh' in English?",
        options: ["Eye", "Ear", "Nose", "Mouth"],
        correct: 0,
      },
      {
        prompt: "👂 Ear को हिंदी में क्या कहते हैं?",
        translation: "'Ear' in Hindi?",
        options: ["आँख", "कान", "नाक", "मुँह"],
        correct: 1,
      },
      {
        prompt: "👃 नाक को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "नाक",
        translation: "'Naak' in English?",
        options: ["Eye", "Ear", "Nose", "Mouth"],
        correct: 2,
      },
      {
        prompt: "Mouth को हिंदी में क्या कहते हैं?",
        translation: "'Mouth' in Hindi?",
        options: ["आँख", "कान", "नाक", "मुँह"],
        correct: 3,
      },
      {
        prompt: "✋ Hand को हिंदी में क्या कहते हैं?",
        translation: "'Hand' in Hindi?",
        options: ["हाथ", "पाँव", "सिर", "पीठ"],
        correct: 0,
      },
      {
        prompt: "🦵 Leg को हिंदी में क्या कहते हैं?",
        translation: "'Leg' in Hindi?",
        options: ["हाथ", "टाँग", "सिर", "पेट"],
        correct: 1,
      },
      {
        prompt: "सिर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "सिर",
        translation: "'Sir' (head) in English?",
        options: ["Face", "Neck", "Head", "Back"],
        correct: 2,
      },
      {
        prompt: "पेट को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "पेट",
        translation: "'Pet' (stomach) in English?",
        options: ["Chest", "Back", "Knee", "Stomach"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-vegetables",
    name: "सब्जियाँ (Vegetables)",
    emoji: "🥕",
    category: "vocabulary",
    questions: [
      {
        prompt: "🥔 आलू को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "आलू",
        translation: "'Aalu' in English?",
        options: ["Potato", "Tomato", "Onion", "Carrot"],
        correct: 0,
      },
      {
        prompt: "🍅 Tomato को हिंदी में क्या कहते हैं?",
        translation: "'Tomato' in Hindi?",
        options: ["आलू", "टमाटर", "प्याज", "मटर"],
        correct: 1,
      },
      {
        prompt: "🥕 गाजर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "गाजर",
        translation: "'Gajar' in English?",
        options: ["Pea", "Onion", "Carrot", "Potato"],
        correct: 2,
      },
      {
        prompt: "🧅 Onion को हिंदी में क्या कहते हैं?",
        translation: "'Onion' in Hindi?",
        options: ["आलू", "टमाटर", "गाजर", "प्याज"],
        correct: 3,
      },
      {
        prompt: "🥦 Broccoli/Cauliflower को हिंदी में क्या कहते हैं?",
        translation: "Cauliflower in Hindi?",
        options: ["पालक", "गोभी", "मटर", "करेला"],
        correct: 1,
      },
      {
        prompt: "🌽 मक्का को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "मक्का",
        translation: "'Makka' in English?",
        options: ["Pea", "Corn", "Onion", "Carrot"],
        correct: 1,
      },
      {
        prompt: "Spinach को हिंदी में क्या कहते हैं?",
        translation: "'Spinach' in Hindi?",
        options: ["पालक", "गोभी", "मटर", "लहसुन"],
        correct: 0,
      },
      {
        prompt: "Pea को हिंदी में क्या कहते हैं?",
        translation: "'Pea' in Hindi?",
        options: ["लहसुन", "प्याज", "टमाटर", "मटर"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-birds",
    name: "पक्षी (Birds)",
    emoji: "🦚",
    category: "vocabulary",
    questions: [
      {
        prompt: "🦚 मोर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "मोर",
        translation: "'Mor' in English?",
        options: ["Peacock", "Parrot", "Crow", "Sparrow"],
        correct: 0,
      },
      {
        prompt: "🦜 Parrot को हिंदी में क्या कहते हैं?",
        translation: "'Parrot' in Hindi?",
        options: ["मोर", "तोता", "कौआ", "गौरैया"],
        correct: 1,
      },
      {
        prompt: "🐦 गौरैया को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "गौरैया",
        translation: "'Gauraiya' in English?",
        options: ["Crow", "Peacock", "Sparrow", "Eagle"],
        correct: 2,
      },
      {
        prompt: "Crow को हिंदी में क्या कहते हैं?",
        translation: "'Crow' in Hindi?",
        options: ["मोर", "तोता", "गौरैया", "कौआ"],
        correct: 3,
      },
      {
        prompt: "🦅 Eagle को हिंदी में क्या कहते हैं?",
        translation: "'Eagle' in Hindi?",
        options: ["चील", "कबूतर", "बुलबुल", "हंस"],
        correct: 0,
      },
      {
        prompt: "🕊️ Pigeon को हिंदी में क्या कहते हैं?",
        translation: "'Pigeon' in Hindi?",
        options: ["चील", "कबूतर", "मोर", "कौआ"],
        correct: 1,
      },
      {
        prompt: "Owl को हिंदी में क्या कहते हैं?",
        translation: "'Owl' in Hindi?",
        options: ["मोर", "चील", "उल्लू", "तोता"],
        correct: 2,
      },
      {
        prompt: "🦢 Swan को हिंदी में क्या कहते हैं?",
        translation: "'Swan' in Hindi?",
        options: ["कोयल", "बाज", "बुलबुल", "हंस"],
        correct: 3,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Category 3: Hindi Words & Sentences
// ─────────────────────────────────────────────────────────────
const wordsTopics: HindiTopic[] = [
  {
    id: "hindi-household",
    name: "घर की चीज़ें",
    emoji: "🏠",
    category: "words",
    questions: [
      {
        prompt: "🏠 घर को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "घर",
        translation: "'Ghar' in English?",
        options: ["House", "School", "Garden", "Park"],
        correct: 0,
      },
      {
        prompt: "Door को हिंदी में क्या कहते हैं?",
        translation: "'Door' in Hindi?",
        options: ["छत", "दरवाजा", "खिड़की", "दीवार"],
        correct: 1,
      },
      {
        prompt: "खिड़की को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "खिड़की",
        translation: "'Khidki' in English?",
        options: ["Door", "Floor", "Window", "Roof"],
        correct: 2,
      },
      {
        prompt: "Table को हिंदी में क्या कहते हैं?",
        translation: "'Table' in Hindi?",
        options: ["कुर्सी", "अलमारी", "बिस्तर", "मेज"],
        correct: 3,
      },
      {
        prompt: "🪑 Chair को हिंदी में क्या कहते हैं?",
        translation: "'Chair' in Hindi?",
        options: ["कुर्सी", "मेज", "अलमारी", "बिस्तर"],
        correct: 0,
      },
      {
        prompt: "Bed को हिंदी में क्या कहते हैं?",
        translation: "'Bed' in Hindi?",
        options: ["कुर्सी", "बिस्तर", "मेज", "अलमारी"],
        correct: 1,
      },
      {
        prompt: "छत को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "छत",
        translation: "'Chhat' in English?",
        options: ["Wall", "Floor", "Roof", "Door"],
        correct: 2,
      },
      {
        prompt: "Wardrobe/Cupboard को हिंदी में क्या कहते हैं?",
        translation: "'Wardrobe' in Hindi?",
        options: ["मेज", "कुर्सी", "बिस्तर", "अलमारी"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-shapes-colors",
    name: "आकार और रंग",
    emoji: "🔷",
    category: "words",
    questions: [
      {
        prompt: "⭕ गोल आकार को हिंदी में क्या कहते हैं?",
        translation: "Circle in Hindi?",
        options: ["वृत्त/गोला", "वर्ग", "त्रिभुज", "आयत"],
        correct: 0,
      },
      {
        prompt: "Square को हिंदी में क्या कहते हैं?",
        translation: "'Square' in Hindi?",
        options: ["वृत्त", "वर्ग", "त्रिभुज", "आयत"],
        correct: 1,
      },
      {
        prompt: "🔺 तीन कोनों वाले आकार को क्या कहते हैं?",
        translation: "Shape with 3 sides in Hindi?",
        options: ["वर्ग", "आयत", "त्रिभुज", "वृत्त"],
        correct: 2,
      },
      {
        prompt: "Rectangle को हिंदी में क्या कहते हैं?",
        translation: "'Rectangle' in Hindi?",
        options: ["वृत्त", "वर्ग", "त्रिभुज", "आयत"],
        correct: 3,
      },
      {
        prompt: "गुलाबी रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "गुलाबी",
        translation: "'Gulabi' in English?",
        options: ["Pink", "Red", "Orange", "Purple"],
        correct: 0,
      },
      {
        prompt: "Grey को हिंदी में क्या कहते हैं?",
        translation: "'Grey' in Hindi?",
        options: ["काला", "भूरा", "सफेद", "स्लेटी/धूसर"],
        correct: 3,
      },
      {
        prompt: "भूरे रंग को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "भूरा",
        translation: "'Bhura' in English?",
        options: ["Brown", "Black", "White", "Grey"],
        correct: 0,
      },
      {
        prompt: "Star shape को हिंदी में क्या कहते हैं?",
        translation: "'Star' shape in Hindi?",
        options: ["वर्ग", "तारा", "वृत्त", "आयत"],
        correct: 1,
      },
    ],
  },
  {
    id: "hindi-days",
    name: "सप्ताह के दिन",
    emoji: "📅",
    category: "words",
    questions: [
      {
        prompt: "Monday को हिंदी में क्या कहते हैं?",
        translation: "'Monday' in Hindi?",
        options: ["सोमवार", "मंगलवार", "बुधवार", "गुरुवार"],
        correct: 0,
      },
      {
        prompt: "मंगलवार को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "मंगलवार",
        translation: "'Mangalwar' in English?",
        options: ["Monday", "Tuesday", "Wednesday", "Thursday"],
        correct: 1,
      },
      {
        prompt: "Wednesday को हिंदी में क्या कहते हैं?",
        translation: "'Wednesday' in Hindi?",
        options: ["सोमवार", "शनिवार", "बुधवार", "शुक्रवार"],
        correct: 2,
      },
      {
        prompt: "गुरुवार को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "गुरुवार",
        translation: "'Guruvar' in English?",
        options: ["Monday", "Wednesday", "Saturday", "Thursday"],
        correct: 3,
      },
      {
        prompt: "Friday को हिंदी में क्या कहते हैं?",
        translation: "'Friday' in Hindi?",
        options: ["शुक्रवार", "शनिवार", "रविवार", "सोमवार"],
        correct: 0,
      },
      {
        prompt: "शनिवार को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "शनिवार",
        translation: "'Shanivar' in English?",
        options: ["Friday", "Saturday", "Sunday", "Monday"],
        correct: 1,
      },
      {
        prompt: "Sunday को हिंदी में क्या कहते हैं?",
        translation: "'Sunday' in Hindi?",
        options: ["सोमवार", "मंगलवार", "रविवार", "शुक्रवार"],
        correct: 2,
      },
      {
        prompt: "सप्ताह में कितने दिन होते हैं?",
        translation: "How many days in a week?",
        options: ["5", "6", "8", "7"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-months",
    name: "महीने (Months)",
    emoji: "📆",
    category: "words",
    questions: [
      {
        prompt: "साल का पहला महीना कौन-सा है?",
        translation: "First month of the year in Hindi?",
        options: ["जनवरी", "फरवरी", "मार्च", "अप्रैल"],
        correct: 0,
      },
      {
        prompt: "February को हिंदी में क्या कहते हैं?",
        translation: "'February' in Hindi?",
        options: ["जनवरी", "फरवरी", "मार्च", "अप्रैल"],
        correct: 1,
      },
      {
        prompt: "मार्च को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "मार्च",
        translation: "'March' in English?",
        options: ["January", "February", "March", "April"],
        correct: 2,
      },
      {
        prompt: "December को हिंदी में क्या कहते हैं?",
        translation: "'December' in Hindi?",
        options: ["नवंबर", "अक्टूबर", "सितंबर", "दिसंबर"],
        correct: 3,
      },
      {
        prompt: "साल का आखिरी महीना कौन-सा है?",
        translation: "Last month of the year?",
        options: ["दिसंबर", "नवंबर", "अक्टूबर", "जनवरी"],
        correct: 0,
      },
      {
        prompt: "June को हिंदी में क्या कहते हैं?",
        translation: "'June' in Hindi?",
        options: ["मई", "जून", "जुलाई", "अगस्त"],
        correct: 1,
      },
      {
        prompt: "एक साल में कितने महीने होते हैं?",
        translation: "How many months in a year?",
        options: ["10", "11", "12", "13"],
        correct: 2,
      },
      {
        prompt: "August को हिंदी में क्या कहते हैं?",
        translation: "'August' in Hindi?",
        options: ["जुलाई", "जून", "सितंबर", "अगस्त"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-family",
    name: "परिवार के सदस्य",
    emoji: "👨‍👩‍👧‍👦",
    category: "words",
    questions: [
      {
        prompt: "माँ को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "माँ",
        translation: "'Maa' in English?",
        options: ["Mother", "Father", "Sister", "Brother"],
        correct: 0,
      },
      {
        prompt: "Father को हिंदी में क्या कहते हैं?",
        translation: "'Father' in Hindi?",
        options: ["माँ", "पिता", "भाई", "बहन"],
        correct: 1,
      },
      {
        prompt: "भाई को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "भाई",
        translation: "'Bhai' in English?",
        options: ["Sister", "Mother", "Brother", "Father"],
        correct: 2,
      },
      {
        prompt: "Sister को हिंदी में क्या कहते हैं?",
        translation: "'Sister' in Hindi?",
        options: ["भाई", "माँ", "पिता", "बहन"],
        correct: 3,
      },
      {
        prompt: "दादा को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "दादा",
        translation: "'Dada' (paternal grandfather) in English?",
        options: ["Grandfather", "Grandmother", "Uncle", "Aunt"],
        correct: 0,
      },
      {
        prompt: "Grandmother को हिंदी में क्या कहते हैं?",
        translation: "'Grandmother' in Hindi?",
        options: ["दादा", "दादी/नानी", "चाचा", "चाची"],
        correct: 1,
      },
      {
        prompt: "चाचा को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "चाचा",
        translation: "'Chacha' in English?",
        options: ["Father", "Grandfather", "Uncle", "Brother"],
        correct: 2,
      },
      {
        prompt: "Aunt को हिंदी में क्या कहते हैं?",
        translation: "'Aunt' in Hindi?",
        options: ["चाचा", "दादी", "भाई", "मौसी/चाची"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-action-words",
    name: "क्रिया (Action Words)",
    emoji: "🏃",
    category: "words",
    questions: [
      {
        prompt: "खाना को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "खाना",
        translation: "'Khana' (to eat) in English?",
        options: ["Eat", "Drink", "Sleep", "Play"],
        correct: 0,
      },
      {
        prompt: "Drink को हिंदी में क्या कहते हैं?",
        translation: "'Drink' in Hindi?",
        options: ["खाना", "पीना", "सोना", "खेलना"],
        correct: 1,
      },
      {
        prompt: "सोना को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "सोना",
        translation: "'Sona' (to sleep) in English?",
        options: ["Eat", "Run", "Sleep", "Write"],
        correct: 2,
      },
      {
        prompt: "Play को हिंदी में क्या कहते हैं?",
        translation: "'Play' in Hindi?",
        options: ["दौड़ना", "लिखना", "पढ़ना", "खेलना"],
        correct: 3,
      },
      {
        prompt: "दौड़ना को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "दौड़ना",
        translation: "'Daudna' (to run) in English?",
        options: ["Run", "Jump", "Walk", "Fly"],
        correct: 0,
      },
      {
        prompt: "Write को हिंदी में क्या कहते हैं?",
        translation: "'Write' in Hindi?",
        options: ["पढ़ना", "लिखना", "सोना", "खाना"],
        correct: 1,
      },
      {
        prompt: "पढ़ना को अंग्रेज़ी में क्या कहते हैं?",
        hindi: "पढ़ना",
        translation: "'Padhna' (to read/study) in English?",
        options: ["Write", "Play", "Read", "Eat"],
        correct: 2,
      },
      {
        prompt: "Jump को हिंदी में क्या कहते हैं?",
        translation: "'Jump' in Hindi?",
        options: ["दौड़ना", "उड़ना", "चलना", "कूदना"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-greetings",
    name: "अभिवादन (Greetings)",
    emoji: "🙏",
    category: "words",
    questions: [
      {
        prompt: "नमस्ते का मतलब क्या है?",
        hindi: "नमस्ते",
        translation: "'Namaste' means?",
        options: ["Hello / Greetings", "Goodbye", "Thank you", "Sorry"],
        correct: 0,
      },
      {
        prompt: "Thank you को हिंदी में क्या कहते हैं?",
        translation: "'Thank you' in Hindi?",
        options: ["नमस्ते", "धन्यवाद", "माफ़ करना", "शुभ रात्रि"],
        correct: 1,
      },
      {
        prompt: "माफ़ करना का मतलब क्या है?",
        hindi: "माफ़ करना",
        translation: "'Maaf karna' means?",
        options: ["Hello", "Thank you", "Sorry / Excuse me", "Goodbye"],
        correct: 2,
      },
      {
        prompt: "Goodbye को हिंदी में क्या कहते हैं?",
        translation: "'Goodbye' in Hindi?",
        options: ["नमस्ते", "धन्यवाद", "आप कैसे हैं?", "अलविदा"],
        correct: 3,
      },
      {
        prompt: "शुभ प्रभात का मतलब क्या है?",
        hindi: "शुभ प्रभात",
        translation: "'Shubh Prabhat' means?",
        options: ["Good Morning", "Good Night", "Good Evening", "Good Luck"],
        correct: 0,
      },
      {
        prompt: "Good Night को हिंदी में क्या कहते हैं?",
        translation: "'Good Night' in Hindi?",
        options: ["शुभ प्रभात", "शुभ रात्रि", "नमस्ते", "धन्यवाद"],
        correct: 1,
      },
      {
        prompt: "हाँ (हाँ) का मतलब क्या है?",
        hindi: "हाँ",
        translation: "'Haan' means?",
        options: ["No", "Maybe", "Yes", "OK"],
        correct: 2,
      },
      {
        prompt: "नहीं का मतलब क्या है?",
        hindi: "नहीं",
        translation: "'Nahi' means?",
        options: ["Yes", "Maybe", "OK", "No"],
        correct: 3,
      },
    ],
  },
  {
    id: "hindi-opposites",
    name: "विलोम शब्द (Opposites)",
    emoji: "↔️",
    category: "words",
    questions: [
      {
        prompt: "बड़ा का विलोम (opposite) क्या है?",
        hindi: "बड़ा",
        translation: "Opposite of 'Bada' (big)?",
        options: ["छोटा", "लंबा", "मोटा", "नया"],
        correct: 0,
      },
      {
        prompt: "लंबा का विलोम क्या है?",
        hindi: "लंबा",
        translation: "Opposite of 'Lamba' (tall/long)?",
        options: ["बड़ा", "छोटा / नाटा", "मोटा", "पुराना"],
        correct: 1,
      },
      {
        prompt: "दिन का विलोम क्या है?",
        hindi: "दिन",
        translation: "Opposite of 'Din' (day)?",
        options: ["सुबह", "दोपहर", "रात", "शाम"],
        correct: 2,
      },
      {
        prompt: "गर्म का विलोम क्या है?",
        hindi: "गर्म",
        translation: "Opposite of 'Garam' (hot)?",
        options: ["ठंडा", "गर्म", "हल्का", "ताजा"],
        correct: 0,
      },
      {
        prompt: "नया का विलोम क्या है?",
        hindi: "नया",
        translation: "Opposite of 'Naya' (new)?",
        options: ["पुराना", "बड़ा", "छोटा", "लंबा"],
        correct: 0,
      },
      {
        prompt: "सुंदर का विलोम क्या है?",
        hindi: "सुंदर",
        translation: "Opposite of 'Sundar' (beautiful)?",
        options: ["अच्छा", "बुरा", "छोटा", "कुरूप"],
        correct: 3,
      },
      {
        prompt: "ऊपर का विलोम क्या है?",
        hindi: "ऊपर",
        translation: "Opposite of 'Upar' (up/above)?",
        options: ["नीचे", "दाएँ", "बाएँ", "आगे"],
        correct: 0,
      },
      {
        prompt: "खुश का विलोम क्या है?",
        hindi: "खुश",
        translation: "Opposite of 'Khush' (happy)?",
        options: ["प्रसन्न", "दुखी", "नाराज", "शांत"],
        correct: 1,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// All categories
// ─────────────────────────────────────────────────────────────
const HINDI_CATEGORIES: HindiCategory[] = [
  {
    id: "varnamala",
    name: "वर्णमाला",
    emoji: "🔤",
    color: "from-orange-500 to-amber-500",
    gradient: "bg-gradient-to-br from-orange-50 to-amber-50",
    topics: varnamalaTopics,
  },
  {
    id: "vocabulary",
    name: "शब्द भंडार",
    emoji: "📖",
    color: "from-rose-500 to-pink-500",
    gradient: "bg-gradient-to-br from-rose-50 to-pink-50",
    topics: vocabularyTopics,
  },
  {
    id: "words",
    name: "शब्द और वाक्य",
    emoji: "✍️",
    color: "from-violet-500 to-indigo-500",
    gradient: "bg-gradient-to-br from-violet-50 to-indigo-50",
    topics: wordsTopics,
  },
];

// ─────────────────────────────────────────────────────────────
// Option colours
// ─────────────────────────────────────────────────────────────
const OPTION_COLORS = [
  "bg-orange-100 hover:bg-orange-200 border-orange-300 text-orange-900",
  "bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-900",
  "bg-violet-100 hover:bg-violet-200 border-violet-300 text-violet-900",
  "bg-teal-100 hover:bg-teal-200 border-teal-300 text-teal-900",
];

// ─────────────────────────────────────────────────────────────
// TopicActivity
// ─────────────────────────────────────────────────────────────
interface TopicActivityProps {
  topic: HindiTopic;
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

  // Speak the Hindi text of the current question on mount/change
  function handleSelect(idx: number) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === q.correct;
    if (correct) setScore((s) => s + 1);
    // Speak the correct option in Hindi
    if (q.hindi) speakHindi(q.hindi);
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
          {topic.name} — पूरा हुआ! 🎉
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
          {score} / {total} सही ({pct}%)
        </p>
        <p className="text-lg text-center text-muted-foreground">
          {pct >= 90
            ? "🎉 शाबाश! तुम बहुत अच्छे हो!"
            : pct >= 60
              ? "👍 बहुत अच्छा! और अभ्यास करो!"
              : "🌱 कोशिश जारी रखो, तुम कर सकते हो!"}
        </p>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onComplete(stars, score, total)}
            data-ocid="hindi.activity.back.button"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> वापस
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
                "linear-gradient(135deg, oklch(0.6 0.2 30) 0%, oklch(0.65 0.2 50) 100%)",
            }}
            data-ocid="hindi.activity.play_again.button"
          >
            🔄 फिर खेलो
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
          data-ocid="hindi.activity.back.button"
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
            "linear-gradient(135deg, oklch(0.97 0.04 30) 0%, oklch(0.98 0.03 50) 100%)",
          borderColor: "oklch(0.85 0.1 30)",
        }}
      >
        {/* Hindi word — tap to hear it */}
        {q.hindi && (
          <button
            type="button"
            onClick={() => speakHindi(q.hindi!)}
            className="text-5xl font-bold tracking-wide rounded-xl px-4 py-2 transition-all active:scale-95"
            style={{
              color: "oklch(0.45 0.2 30)",
              background: "oklch(0.94 0.06 30 / 0.5)",
            }}
            title="सुनो (Tap to hear)"
            data-ocid="hindi.activity.speak_button"
          >
            {q.hindi} 🔊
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
              data-ocid={`hindi.activity.option.${idx + 1}`}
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
            ? "🎉 सही! शाबाश!"
            : `❌ सही उत्तर है: ${q.options[q.correct]}`}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CategoryScreen
// ─────────────────────────────────────────────────────────────
interface CategoryScreenProps {
  category: HindiCategory;
  studentId: string;
  onBack: () => void;
  onSelectTopic: (topic: HindiTopic) => void;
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
          data-ocid="hindi.category.back.button"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-bold">
          {category.emoji} {category.name}
        </h2>
        <span className="ml-auto text-sm text-muted-foreground">
          {category.topics.length} विषय
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {category.topics.map((topic, i) => {
          const stars = loadHindiScore(studentId, topic.id);
          return (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic)}
              type="button"
              className={`rounded-2xl p-4 text-left border-2 border-transparent hover:border-orange-300 transition-all ${category.gradient} shadow-sm hover:shadow-md active:scale-95`}
              data-ocid={`hindi.topic.item.${i + 1}`}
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
// HindiGamesHub (main export)
// ─────────────────────────────────────────────────────────────
interface HindiGamesHubProps {
  studentId: string;
  studentName: string;
  studentClass: string;
  onBack: () => void;
}

export default function HindiGamesHub({
  studentId,
  studentName,
  studentClass,
  onBack,
}: HindiGamesHubProps) {
  const [view, setView] = useState<"hub" | "category" | "activity">("hub");
  const [selectedCategory, setSelectedCategory] =
    useState<HindiCategory | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<HindiTopic | null>(null);

  function getProgress(cat: HindiCategory) {
    const completed = cat.topics.filter(
      (t) => loadHindiScore(studentId, t.id) > 0,
    ).length;
    return { completed, total: cat.topics.length };
  }

  function handleComplete(stars: number, score: number, total: number) {
    if (!selectedTopic) return;
    saveHindiScore(studentId, selectedTopic.id, stars);
    const record: GameScoreRecord = {
      id: `${studentId}-hindi-${selectedTopic.id}-${Date.now()}`,
      studentId,
      studentName: studentName || "",
      class: studentClass,
      gameId: `hindi-${selectedTopic.id}`,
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

  // Recently added
  const recentlyAddedIds = [
    "hindi-swar",
    "hindi-vyanjan-1",
    "hindi-numbers-1-10",
    "hindi-colors",
    "hindi-animals",
    "hindi-family",
  ];

  const allTopicsFlat = HINDI_CATEGORIES.flatMap((cat) =>
    cat.topics.map((t) => ({ topic: t, category: cat })),
  );

  const recentTopics = recentlyAddedIds
    .map((id) => allTopicsFlat.find((x) => x.topic.id === id))
    .filter(Boolean) as { topic: HindiTopic; category: HindiCategory }[];

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-ocid="hindi.hub.back.button"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="text-center flex-1">
          <h2 className="text-2xl font-bold">🇮🇳 हिंदी सीखो</h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Learn Hindi — विषय चुनो!
          </p>
        </div>
      </div>

      {/* Recently Added */}
      {recentTopics.length > 0 && (
        <div
          className="rounded-2xl border p-4"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.98 0.04 30) 0%, oklch(0.97 0.05 50) 100%)",
            borderColor: "oklch(0.85 0.12 40)",
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">✨</span>
            <h3
              className="font-bold text-base"
              style={{ color: "oklch(0.45 0.2 30)" }}
            >
              हाल ही में जोड़े गए
            </h3>
            <span
              className="text-white text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: "oklch(0.6 0.2 30)" }}
            >
              NEW
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {recentTopics.map(({ topic, category }) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedTopic(topic);
                  setView("activity");
                }}
                className="flex items-center gap-2 bg-white rounded-xl px-3 py-2.5 text-left shadow-sm border border-orange-100 hover:border-orange-300 hover:shadow-md transition-all active:scale-95"
                data-ocid="hindi.recent.item"
              >
                <span className="text-xl shrink-0">{topic.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate leading-tight text-foreground">
                    {topic.name}
                  </p>
                  <p
                    className="text-[10px] truncate"
                    style={{ color: "oklch(0.6 0.18 30)" }}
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
        {HINDI_CATEGORIES.map((cat, i) => {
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
              data-ocid={`hindi.hub.category.${i + 1}`}
            >
              <div className="text-5xl mb-3">{cat.emoji}</div>
              <h3 className="text-lg font-bold mb-1">{cat.name}</h3>
              <p className="text-white/80 text-sm mb-3">{total} विषय</p>
              <div className="bg-white/20 rounded-full h-2 w-full overflow-hidden">
                <div
                  className="bg-white rounded-full h-2 transition-all"
                  style={{
                    width: `${total > 0 ? (completed / total) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-white/80 text-xs mt-1">
                {completed}/{total} पूरे हुए
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
