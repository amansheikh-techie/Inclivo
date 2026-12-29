import type { PassportLanguage } from './api'

export type VoiceCommandId =
  | 'places'
  | 'washrooms'
  | 'assistant'
  | 'captions'
  | 'schemes'
  | 'help'
  | 'sos'

export interface MatchedVoiceCommand {
  id: VoiceCommandId
  route: string | null
  requiresConfirmation: boolean
  matchedKeyword: string
}

const COMMAND_ROUTES: Record<VoiceCommandId, string | null> = {
  places: '/places',
  washrooms: '/washrooms',
  assistant: '/assistant',
  captions: '/captions',
  schemes: '/schemes',
  help: null,
  sos: null,
}

export const VOICE_COMMAND_MAP: Record<PassportLanguage, Record<VoiceCommandId, string[]>> = {
  en: {
    sos: ['sos', 'emergency'],
    places: ['open places', 'accessible places', 'find place', 'nearby places', 'places'],
    washrooms: ['open washrooms', 'washrooms', 'washroom', 'restrooms', 'restroom', 'toilets', 'toilet'],
    assistant: ['open assistant', 'ai assistant', 'assistant'],
    captions: ['start captions', 'open captions', 'live captions', 'captions', 'subtitles'],
    schemes: ['open schemes', 'government schemes', 'welfare schemes', 'schemes', 'scheme'],
    help: ['what can i say', 'voice commands', 'commands', 'help'],
  },
  hi: {
    sos: ['एसओएस', 'sos', 'आपातकालीन', 'आपातकाल', 'बचाओ'],
    places: ['स्थान खोलें', 'सुलभ स्थान', 'स्थान', 'जगह'],
    washrooms: ['शौचालय खोलें', 'शौचालय', 'टॉयलेट', 'वॉशरूम'],
    assistant: ['सहायक खोलें', 'एआई सहायक', 'सहायक', 'असिस्टेंट'],
    captions: ['कैप्शन शुरू करें', 'लाइव कैप्शन', 'कैप्शन'],
    schemes: ['योजनाएं खोलें', 'योजनाएँ खोलें', 'सरकारी योजनाएं', 'योजनाएं', 'योजनाएँ', 'योजना'],
    help: ['मदद', 'सहायता', 'कमांड'],
  },
  te: {
    sos: ['ఎస్ఓఎస్', 'sos', 'అత్యవసరం', 'రక్షించండి'],
    places: ['ప్రదేశాలు తెరువు', 'ప్రదేశాలు', 'స్థలాలు', 'ప్రదేశం'],
    washrooms: ['వాష్‌రూమ్‌లు తెరువు', 'వాష్‌రూమ్‌లు', 'వాష్‌రూమ్', 'వాష్ రూమ్', 'టాయిలెట్', 'శౌచాలయం'],
    assistant: ['సహాయకుడిని తెరువు', 'సహాయకుడు', 'అసిస్టెంట్'],
    captions: ['క్యాప్షన్లు ప్రారంభించు', 'లైవ్ క్యాప్షన్లు', 'క్యాప్షన్లు', 'క్యాప్షన్'],
    schemes: ['పథకాలు తెరువు', 'ప్రభుత్వ పథకాలు', 'పథకాలు', 'పథకం'],
    help: ['సహాయం', 'హెల్ప్', 'ఆదేశాలు'],
  },
  ta: {
    sos: ['எஸ்ஓஎஸ்', 'sos', 'அவசர உதவி', 'அவசரம்'],
    places: ['இடங்களைத் திற', 'இடங்களை', 'இடங்கள்', 'இடம்'],
    washrooms: ['கழிப்பறைகளைத் திற', 'கழிப்பறைகள்', 'கழிப்பறை', 'பாத்ரூம்'],
    assistant: ['உதவியாளரைத் திற', 'உதவியாளர்', 'அசிஸ்டென்ட்'],
    captions: ['துணைத்தலைப்புகளைத் தொடங்கு', 'துணைத்தலைப்புகள்', 'நேரலை வசனங்கள்', 'வசனங்கள்', 'கேப்ஷன்'],
    schemes: ['திட்டங்களைத் திற', 'அரசு திட்டங்கள்', 'திட்டங்கள்', 'திட்டம்'],
    help: ['உதவி', 'கட்டளைகள்'],
  },
  kn: {
    sos: ['ಎಸ್ಒಎಸ್', 'sos', 'ತುರ್ತು'],
    places: ['ಸ್ಥಳಗಳನ್ನು ತೆರೆಯಿರಿ', 'ಸ್ಥಳಗಳು', 'ಸ್ಥಳ'],
    washrooms: ['ಶೌಚಾಲಯಗಳನ್ನು ತೆರೆಯಿರಿ', 'ಶೌಚಾಲಯಗಳು', 'ಶೌಚಾಲಯ'],
    assistant: ['ಸಹಾಯಕವನ್ನು ತೆರೆಯಿರಿ', 'ಸಹಾಯಕ'],
    captions: ['ಶೀರ್ಷಿಕೆಗಳನ್ನು ಪ್ರಾರಂಭಿಸಿ', 'ಶೀರ್ಷಿಕೆಗಳು', 'ಕ್ಯಾಪ್ಷನ್'],
    schemes: ['ಯೋಜನೆಗಳನ್ನು ತೆರೆಯಿರಿ', 'ಯೋಜನೆಗಳು', 'ಯೋಜನೆ'],
    help: ['ಸಹಾಯ', 'ಆಜ್ಞೆಗಳು'],
  },
  mr: {
    sos: ['एसओएस', 'sos', 'आपत्कालीन'],
    places: ['ठिकाणे उघडा', 'ठिकाणे'],
    washrooms: ['स्वच्छतागृहे उघडा', 'स्वच्छतागृहे', 'स्वच्छतागृह'],
    assistant: ['सहाय्यक उघडा', 'सहाय्यक'],
    captions: ['कॅप्शन सुरू करा', 'कॅप्शन'],
    schemes: ['योजना उघडा', 'योजना'],
    help: ['मदत', 'आज्ञा'],
  },
  bn: {
    sos: ['এসওএস', 'sos', 'জরুরি'],
    places: ['স্থান খুলুন', 'স্থান'],
    washrooms: ['শৌচাগার খুলুন', 'শৌচাগার'],
    assistant: ['সহকারী খুলুন', 'সহকারী'],
    captions: ['ক্যাপশন শুরু করুন', 'ক্যাপশন'],
    schemes: ['প্রকল্প খুলুন', 'প্রকল্প'],
    help: ['সাহায্য', 'কমান্ড'],
  },
}

const CONFIRM_KEYWORDS: Record<PassportLanguage, string[]> = {
  en: ['confirm sos', 'yes confirm', 'confirm', 'yes'],
  hi: ['हाँ', 'पुष्टि करें', 'पुष्टि', 'हां'],
  te: ['అవును', 'నిర్ధారించు', 'ధృవీకరించు'],
  ta: ['ஆம்', 'உறுதிப்படுத்து', 'உறுதி'],
  kn: ['ಹೌದು', 'ದೃಢೀಕರಿಸಿ'],
  mr: ['होय', 'निश्चित करा', 'निश्चित'],
  bn: ['হ্যাঁ', 'নিশ্চিত করুন', 'নিশ্চিত'],
}

const CANCEL_KEYWORDS: Record<PassportLanguage, string[]> = {
  en: ['cancel', 'stop', 'no'],
  hi: ['रद्द करें', 'रद्द', 'नहीं', 'रुको'],
  te: ['రద్దు చేయండి', 'రద్దు', 'వద్దు', 'ఆపు'],
  ta: ['ரத்து செய்', 'ரத்து', 'இல்லை', 'நிறுத்து'],
  kn: ['ರದ್ದುಮಾಡಿ', 'ರದ್ದು', 'ಬೇಡ'],
  mr: ['रद्द करा', 'रद्द', 'नाही'],
  bn: ['বাতিল করুন', 'বাতিল', 'না'],
}

function normalizeLanguage(lang: string): PassportLanguage {
  const short = (lang || 'en').split('-')[0].trim().toLowerCase()
  if (
    short === 'hi' ||
    short === 'te' ||
    short === 'ta' ||
    short === 'kn' ||
    short === 'mr' ||
    short === 'bn'
  ) {
    return short
  }
  return 'en'
}

function normalizeText(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function matchVoiceCommand(
  transcript: string,
  lang: string = 'en'
): MatchedVoiceCommand | null {
  const cleaned = normalizeText(transcript)
  if (!cleaned) return null

  const normalizedLang = normalizeLanguage(lang)
  const langMap = VOICE_COMMAND_MAP[normalizedLang]

  // Check SOS safety guard first so phrases like "SOS help" always require confirmation
  for (const keyword of langMap.sos) {
    if (cleaned.includes(keyword.toLowerCase())) {
      return {
        id: 'sos',
        route: null,
        requiresConfirmation: true,
        matchedKeyword: keyword,
      }
    }
  }

  const orderedIds: VoiceCommandId[] = [
    'places',
    'washrooms',
    'assistant',
    'captions',
    'schemes',
    'help',
  ]

  const candidates: { id: VoiceCommandId; keyword: string }[] = []
  for (const id of orderedIds) {
    for (const keyword of langMap[id]) {
      candidates.push({ id, keyword })
    }
  }
  candidates.sort((a, b) => b.keyword.length - a.keyword.length)

  for (const candidate of candidates) {
    if (cleaned.includes(candidate.keyword.toLowerCase())) {
      return {
        id: candidate.id,
        route: COMMAND_ROUTES[candidate.id],
        requiresConfirmation: false,
        matchedKeyword: candidate.keyword,
      }
    }
  }

  return null
}

export function matchSosConfirmation(
  transcript: string,
  lang: string = 'en'
): 'confirm' | 'cancel' | null {
  const cleaned = normalizeText(transcript)
  if (!cleaned) return null
  const normalizedLang = normalizeLanguage(lang)

  for (const word of CANCEL_KEYWORDS[normalizedLang]) {
    if (cleaned.includes(word.toLowerCase())) return 'cancel'
  }
  for (const word of CONFIRM_KEYWORDS[normalizedLang]) {
    if (cleaned.includes(word.toLowerCase())) return 'confirm'
  }
  return null
}
