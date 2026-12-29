# Translation Review Guide (Kannada, Marathi, Bengali — P4-2)

> Status: **Draft translations added — pending native speaker review.** Do not mark `T4-2` complete until a native speaker checks at least 20 key strings in each language below and records corrections.

## Files Added

- `frontend/src/i18n/kn.json` — Kannada (`kn`, 410 keys matching `en.json`)
- `frontend/src/i18n/mr.json` — Marathi (`mr`, 410 keys matching `en.json`)
- `frontend/src/i18n/bn.json` — Bengali (`bn`, 410 keys matching `en.json`)

## General Terms to Double-Check (All 3 Languages)

- **Accessibility / Accessible:** Verify whether the chosen phrase sounds natural and respectful in everyday speech (e.g., `ಸುಲಭ ಪ್ರವೇಶ` in Kannada, `सुलभता` / `सुलभ` in Marathi, `সহজলভ্য` / `সহজ প্রবেশাধিকার` in Bengali).
- **Persons with disabilities / disability category:** Check respectful terminology used by local disability communities (`ವಿಶೇಷಚೇತನ` vs `ವಿಕಲತೆ` in `kn`; `दिव्यांग` in `mr`; `প্রতিবন্ধী` / `বিশেষ চাহিদাসম্পন্ন` in `bn`).
- **Official source (`simple_words.official_source`):** Currently translated in `bn.json` as `সরকারি উৎস` ("government source") — check whether a broader term like `অফিশিয়াল উৎস` fits OpenStreetMap and non-government links better.
- **Dyslexia-friendly font:** Translated descriptively as "easy-to-read font" for simplicity — check if native speakers prefer naming dyslexia directly.
- **Numerals:** `bn.json` mixes Bengali digits (`২`, `২৮`) in a couple of strings and ASCII digits (`5 MB`, `10`, `0–120`, `180000`) elsewhere — standardize if preferred.
- **Voice command phrases (`voice_nav.cmd_*`):** Check that spoken phrasing matches how users actually speak into Google Speech Recognition.

## 20 Key Strings to Check per Language

| # | Key | English | Kannada (`kn`) | Marathi (`mr`) | Bengali (`bn`) | Native Check |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `tagline` | Accessibility Without Boundaries | ಗಡಿಗಳಿಲ್ಲದ ಸುಲಭ ಪ್ರವೇಶ | मर्यादांशिवाय सुलभता | সীমানা ছাড়া সহজ প্রবেশাধিকার | ☐ |
| 2 | `nav.places` | Accessible Places | ಸುಲಭ ಪ್ರವೇಶ ಸ್ಥಳಗಳು | सुलभ ठिकाणे | সহজলভ্য স্থান | ☐ |
| 3 | `nav.washrooms` | Washrooms | ಶೌಚಾಲಯಗಳು | स्वच्छतागृहे | শৌচাগার | ☐ |
| 4 | `nav.assistant` | AI Assistant | AI ಸಹಾಯಕ | AI सहाय्यक | AI সহকারী | ☐ |
| 5 | `nav.captions` | Live Captions | ಲೈವ್ ಶೀರ್ಷಿಕೆಗಳು | थेट कॅप्शन | লাইভ ক্যাপশন | ☐ |
| 6 | `nav.schemes` | Government Schemes | ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು | सरकारी योजना | সরকারি প্রকল্প | ☐ |
| 7 | `nav.report` | Report Issue | ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ | समस्या कळवा | সমস্যা জানান | ☐ |
| 8 | `nav.passport` | Accessibility Passport | ಸುಲಭ ಪ್ರವೇಶ ಪಾಸ್‌ಪೋರ್ಟ್ | सुलभता पासपोर्ट | সহজ প্রবেশাধিকার পাসপোর্ট | ☐ |
| 9 | `places.filter_ramp` | Ramp Access | ರ್‍ಯಾಂಪ್ ಸೌಲಭ್ಯ | रॅम्प सुविधा | র‍্যাম্প সুবিধা | ☐ |
| 10 | `sos.button` | SOS Emergency | SOS ತುರ್ತು | SOS आपत्कालीन | SOS জরুরি | ☐ |
| 11 | `sos.holding` | Hold for 2 seconds to alert... | ಎಚ್ಚರಿಕೆ ನೀಡಲು 2 ಸೆಕೆಂಡ್ ಹಿಡಿದುಕೊಳ್ಳಿ... | इशारा देण्यासाठी 2 सेकंद दाबून धरा... | সতর্ক করতে ২ সেকেন্ড চেপে ধরুন... | ☐ |
| 12 | `sos.disclaimer` | Shares an alert with your saved contacts — does not store your location or contact emergency services. | ನಿಮ್ಮ ಉಳಿಸಿದ ಸಂಪರ್ಕಗಳಿಗೆ ಎಚ್ಚರಿಕೆ ಹಂಚುತ್ತದೆ — ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ ಅಥವಾ ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡುವುದಿಲ್ಲ. | तुमच्या जतन केलेल्या संपर्कांना इशारा पाठवण्यासाठी मदत करतो — स्थान साठवत नाही किंवा आपत्कालीन सेवांना कॉल करत नाही. | সংরক্ষিত যোগাযোগে সতর্কতা পাঠায় — আপনার লোকেশন জমা রাখে না বা জরুরি সেবায় কল করে না। | ☐ |
| 13 | `verification.confirm_btn` | Confirm accessibility | ಸುಲಭ ಪ್ರವೇಶ ದೃಢೀಕರಿಸಿ | सुलभता निश्चित करा | সহজলভ্যতা নিশ্চিত করুন | ☐ |
| 14 | `verification.report_wrong_btn` | Report wrong data | ತಪ್ಪು ಮಾಹಿತಿ ವರದಿ ಮಾಡಿ | चुकीची माहिती कळवा | ভুল তথ্য জানান | ☐ |
| 15 | `simple_words.toggle_label` | Simple words | ಸರಳ ಪದಗಳು | सोपे शब्द | সহজ শব্দ | ☐ |
| 16 | `simple_words.official_source` | Official source | ಅಧಿಕೃತ ಮೂಲ | अधिकृत स्रोत | সরকারি উৎস | ☐ |
| 17 | `passport_onboarding.consent_notice` | Consent & privacy notice | ಒಪ್ಪಿಗೆ ಮತ್ತು ಗೌಪ್ಯತೆ... | संमती व गोपनीयता... | সম্মতি ও গোপনীয়তা... | ☐ |
| 18 | `voice_nav.mic_denied` | Microphone access was denied. No problem — you can still use all buttons and menus. | ಮೈಕ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ... | माईक परवानगी नाकारली आहे... | মাইক্রোফোন অনুমতি দেওয়া হয়নি... | ☐ |
| 19 | `voice_nav.sos_confirm_prompt` | SOS cannot start automatically by voice... | SOS ಧ್ವನಿಯಿಂದ ತಾನಾಗಿಯೇ ಪ್ರಾರಂಭವಾಗುವುದಿಲ್ಲ... | SOS आवाजाने आपोआप सुरू होत नाही... | ভয়েস দিয়ে SOS নিজে থেকে শুরু হয় না... | ☐ |
| 20 | `errors.SERVICE_UNAVAILABLE` | The simple-language service is temporarily unavailable... | ಸರಳ ಭಾಷಾ ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ... | सोप्या भाषेची सेवा तात्पुरती बंद आहे... | সহজ ভাষার সেবা সাময়িকভাবে বন্ধ আছে... | ☐ |

## Reviewer Notes

| Language | Reviewer (Anonymous Initials) | Date | Changes Made |
| --- | --- | --- | --- |
| Kannada (`kn`) | Pending | TBD | TBD |
| Marathi (`mr`) | Pending | TBD | TBD |
| Bengali (`bn`) | Pending | TBD | TBD |
