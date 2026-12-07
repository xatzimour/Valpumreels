# Valpum Reels

Κάθετα βίντεο (1080×1920, 30fps) για Instagram / TikTok / YouTube Shorts,
φτιαγμένα με [Remotion](https://remotion.dev) και αφήγηση από [ElevenLabs](https://elevenlabs.io).

## Γρήγορη εκκίνηση

```bash
npm install
cp .env.example .env        # βάλε ELEVENLABS_API_KEY και ELEVENLABS_VOICE_ID
npm run dev                 # Remotion Studio για προεπισκόπηση
npm run voice -- 01-xaneis-pelates      # δημιουργία αφήγησης + υποτίτλων
npm run render -- 01-xaneis-pelates out/01-xaneis-pelates.mp4
```

Χωρίς voiceover ακόμα, το reel παίζει με εκτιμώμενη διάρκεια ανά σκηνή,
ώστε να δουλεύουμε τα visuals από πριν.

## Δομή φακέλων

```
brand/                    πρωτότυπα αρχεία brand (λογότυπο κ.λπ.)
content/ideas.md          πλάνο θεμάτων για reels
scripts/
  generate-voiceover.ts   ElevenLabs → public/voiceover/<reel>/ (mp3 + υπότιτλοι ανά λέξη)
public/                   αρχεία που φορτώνει το βίντεο (staticFile)
  brand/                  λογότυπο για χρήση στα βίντεο
  voiceover/<reel>/       παραγόμενη αφήγηση (δημιουργείται αυτόματα)
  music/  sfx/  images/   μουσική, ηχητικά εφέ, εικόνες
src/
  Root.tsx                λίστα όλων των reels
  brand/                  theme.ts (χρώματα, γραμματοσειρά, μεγέθη), Logo.tsx
  components/             επαναχρησιμοποιούμενα: KineticText, BrowserMockup,
                          PhoneMockup, Cursor, Counter, Captions, OutroCTA, ReelBackground
  lib/                    ReelVideo (σύνθεση σκηνών + ήχος + υπότιτλοι), voiceover, types
  reels/<id>/
    script.ts             το κείμενο του αφηγητή ανά σκηνή
    scenes/*.tsx          η «αναπαράσταση» κάθε σκηνής
    Reel.tsx              σύνδεση id σκηνής → component
```

## Νέο reel

1. Αντέγραψε τον φάκελο `src/reels/01-xaneis-pelates` σε π.χ. `src/reels/02-argo-site`.
2. Άλλαξε το `id` και τις σκηνές στο `script.ts`.
3. Φτιάξε τις σκηνές στο `scenes/` και σύνδεσέ τες στο `Reel.tsx`.
4. Πρόσθεσε το reel στο `src/Root.tsx`.
5. `npm run voice -- 02-argo-site` και έλεγχος στο Studio.

Η διάρκεια κάθε σκηνής υπολογίζεται αυτόματα από το mp3 της αφήγησης.
Το `npm run voice` ξαναφτιάχνει μόνο τις σκηνές που άλλαξε το κείμενο (`--force` για όλες).
