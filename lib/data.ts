import chaptersJson from "./chapters.json";

export interface Chapter { id:number; name:string; arabic:string; bn:string; meaning:string; ayahs:number; place:string }
export const CHAPTERS = chaptersJson as Chapter[];
export const chapterById = (id:number) => CHAPTERS[id-1];

export interface Reciter { id:string; name:string; style:string; quranId:number|null; ayahId:number|null; mp:string|null; img:string }
export const RECITERS: Reciter[] = [
 {id:'afasy',name:"Mishari Rashid al-Afasy",style:'Murattal',quranId:7,ayahId:7,mp:'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/',img:'/reciters/afasy.jpg'},
 {id:'sudais',name:'Abdur-Rahman as-Sudais',style:'Murattal',quranId:3,ayahId:3,mp:'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/',img:'/reciters/sudais.jpg'},
 {id:'basit-murattal',name:'AbdulBaset AbdulSamad',style:'Murattal',quranId:2,ayahId:2,mp:null,img:'/reciters/basit.jpg'},
 {id:'basit-mujawwad',name:'AbdulBaset AbdulSamad',style:'Mujawwad',quranId:1,ayahId:1,mp:null,img:'/reciters/basit.jpg'},
 {id:'shatri',name:'Abu Bakr al-Shatri',style:'Murattal',quranId:4,ayahId:4,mp:'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/',img:'/reciters/shatri.jpg'},
 {id:'rifai',name:'Hani ar-Rifai',style:'Murattal',quranId:5,ayahId:5,mp:'https://cdn.mp3quran.net/audio/hani-rifai/r1/',img:'/reciters/rifai.jpg'},
 {id:'husary',name:'Mahmoud Khalil Al-Husary',style:'Murattal',quranId:6,ayahId:6,mp:'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/',img:'/reciters/husary.jpg'},
 {id:'husary-muallim',name:'Mahmoud Khalil Al-Husary',style:'Muallim',quranId:12,ayahId:12,mp:null,img:'/reciters/husary.jpg'},
 {id:'minshawi',name:'Mohamed Siddiq al-Minshawi',style:'Murattal',quranId:9,ayahId:9,mp:'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/',img:'/reciters/minshawi.jpg'},
 {id:'minshawi-mujawwad',name:'Mohamed Siddiq al-Minshawi',style:'Mujawwad',quranId:null,ayahId:8,mp:'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/',img:'/reciters/minshawi.jpg'},
 {id:'minshawi-kids',name:'Mohamed Siddiq al-Minshawi',style:'Kids repeat',quranId:168,ayahId:null,mp:null,img:'/reciters/minshawi.jpg'},
 {id:'shuraym',name:"Sa'ud ash-Shuraym",style:'Murattal',quranId:10,ayahId:10,mp:null,img:'/reciters/shuraym.jpg'},
 {id:'tunaiji',name:'Khalifah Al Tunaiji',style:'Murattal',quranId:161,ayahId:null,mp:null,img:'/reciters/tunaiji.jpg'},
 {id:'yasser',name:'Yasser ad-Dussary',style:'Murattal',quranId:97,ayahId:null,mp:'https://cdn.mp3quran.net/audio/yasser-dosari/r1/',img:'/reciters/yasser.jpg'},
 {id:'ghamdi',name:'Saad al-Ghamdi',style:'Murattal',quranId:null,ayahId:null,mp:'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/',img:'/reciters/ghamdi.jpg'},
 {id:'maher',name:'Maher al-Muaiqly',style:'Murattal',quranId:null,ayahId:null,mp:'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/',img:'/reciters/maher.jpg'},
 {id:'ajmy',name:'Ahmed ibn Ali al-Ajmy',style:'Murattal',quranId:null,ayahId:null,mp:'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/',img:'/reciters/ajmy.jpg'},
 {id:'baleela',name:'Bandar Baleela',style:'Murattal',quranId:null,ayahId:null,mp:'https://cdn.mp3quran.net/audio/bandar-baleela/r1/',img:'/reciters/baleela.jpg'},
 {id:'jabir',name:'Abdullah Ali Jabir',style:'Murattal',quranId:null,ayahId:null,mp:'https://cdn.mp3quran.net/audio/ali-jaber/r1/',img:'/reciters/jabir.jpg'},
];
export const reciterById = (id:string) => RECITERS.find(r=>r.id===id) || RECITERS[0];
export const POPULAR = [1,2,18,36,55,56,67,78,112,113,114,19];

export const TAFSIRS = [
 {id:166, bn:'আবু বকর যাকারিয়া', name:'Tafsir Abu Bakr Zakaria', source:'King Fahd Quran Printing Complex'},
 {id:165, bn:'আহসানুল বায়ান', name:'Tafsir Ahsanul Bayaan', source:'Bayaan Foundation'},
 {id:164, bn:'ইবনে কাসীর', name:'Tafseer Ibn Kathir', source:'Tawheed Publication'},
 {id:381, bn:'ফাতহুল মাজীদ', name:'Tafsir Fathul Majid', source:'AbdulRahman Bin Hasan Al-Alshaikh'},
];

export const norm = (s:string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0980-\u09FF]/g,'');
export const fmt = (s:number) => { if(!isFinite(s)||s<0) return '0:00'; s=Math.floor(s); const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60; return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`; };
export const pad3 = (n:number) => String(n).padStart(3,'0');

export type Lang = 'en'|'bn';
export const T = {
 en:{home:'Home',reciters:'Reciters',surahs:'Surahs',favorites:'Favorites',recent:'Recently played',library:'Library',
  headline:'Listen to the Quran.',sub:'114 Surahs · 19 reciters · Bangla translation',search:'Search reciter or Surah',
  continue:'Continue listening',popular:'Popular Surahs',seeAll:'See all',all114:'All 114',ayahs:'Ayahs',ayah:'Ayah',
  nowPlaying:'Now Playing',upNext:'Up next',switchReciter:'Switch reciter',repeat:'Repeat',sleep:'Sleep',
  ayahByAyah:'Ayah by Ayah',fullSurah:'Full Surah',play:'Play',pause:'Pause',tapPlay:'Tap play to resume',
  noFavs:'No favorites yet. Tap the heart on any Surah to save it here.',noRecent:'Nothing played yet.',
  searchResults:'Search results',noResults:'No results found.',dark:'Dark mode',light:'Light mode',
  makkiyah:'Makkiyah',madaniyah:'Madaniyah',loading:'Loading…',error:'Could not load. Check your connection and try again.',
  ayahAudioNote:'Ayah audio for this reciter is not available, so Ayah by Ayah uses Mishari Rashid al-Afasy.',
  tafsirChoose:'বাংলা তাফসীর বেছে নিন',source:'Source',translationSource:'Translation: Taisirul Quran (Tawheed Publication), via Quran.com.',
  install:'Install app',minutes:'min',off:'Off',surah:'Surah'},
 bn:{home:'হোম',reciters:'ক্বারী',surahs:'সূরা',favorites:'পছন্দের',recent:'সাম্প্রতিক শোনা',library:'লাইব্রেরি',
  headline:'কুরআন শুনুন।',sub:'১১৪টি সূরা · ১৯ জন ক্বারী · বাংলা অনুবাদ',search:'ক্বারী বা সূরা খুঁজুন',
  continue:'শোনা চালিয়ে যান',popular:'জনপ্রিয় সূরা',seeAll:'সব দেখুন',all114:'সব ১১৪টি',ayahs:'আয়াত',ayah:'আয়াত',
  nowPlaying:'এখন বাজছে',upNext:'এরপর',switchReciter:'ক্বারী বদলান',repeat:'রিপিট',sleep:'স্লিপ',
  ayahByAyah:'আয়াত ধরে ধরে',fullSurah:'পুরো সূরা',play:'চালান',pause:'থামান',tapPlay:'চালাতে প্লে চাপুন',
  noFavs:'এখনো পছন্দের কিছু নেই। যেকোনো সূরায় হার্ট চেপে এখানে রাখুন।',noRecent:'এখনো কিছু শোনা হয়নি।',
  searchResults:'খোঁজার ফলাফল',noResults:'কিছু পাওয়া যায়নি।',dark:'ডার্ক মোড',light:'লাইট মোড',
  makkiyah:'মাক্কিয়্যাহ',madaniyah:'মাদানিয়্যাহ',loading:'লোড হচ্ছে…',error:'লোড করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।',
  ayahAudioNote:'এই ক্বারীর আয়াত-ভিত্তিক অডিও নেই, তাই আয়াত ধরে ধরে মোডে মিশারি রাশিদ আল-আফাসীর তিলাওয়াত বাজবে।',
  tafsirChoose:'বাংলা তাফসীর বেছে নিন',source:'সূত্র',translationSource:'অনুবাদ: তাইসীরুল কুরআন (তাওহীদ পাবলিকেশন), Quran.com থেকে।',
  install:'অ্যাপ ইনস্টল করুন',minutes:'মিনিট',off:'বন্ধ',surah:'সূরা'},
} as const;
