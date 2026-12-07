# Valpum Reels

Κάθετα βίντεο (1080×1920, 30fps) για Instagram / TikTok / YouTube Shorts,
φτιαγμένα με [Remotion](https://remotion.dev) και αφήγηση από [ElevenLabs](https://elevenlabs.io).

## Γρήγορη εκκίνηση

```bash
npm install
npm run dev        # Remotion Studio για προεπισκόπηση
npm run scripts    # σενάρια → content/scripts/*.md
npm run render -- 01-xaneis-pelates out/01-xaneis-pelates.mp4
```

## Ροή δουλειάς

1. **Σενάριο:** γράφεται στο `src/reels/<reel>/script.ts` και με `npm run scripts`
   βγαίνει σε έγγραφο στο `content/scripts/<reel>.md`.
2. **Φωνή:** στο ElevenLabs επικολλάς το κείμενο **κάθε σκηνής ξεχωριστά** και
   κατεβάζεις mp3.
3. **Ανέβασμα:** κάθε αρχείο μπαίνει στο `public/voices/<reel>/` με το όνομα που
   γράφει το έγγραφο, π.χ. `public/voices/01-xaneis-pelates/01-hook.mp3`.
4. **Βίντεο:** η διάρκεια κάθε σκηνής προσαρμόζεται αυτόματα στον ήχο και οι
   υπότιτλοι μοιράζονται πάνω στη φωνή.

Χωρίς ηχογράφηση, η σκηνή παίζει με εκτιμώμενη διάρκεια, ώστε να δουλεύουμε τα visuals από πριν.

**Συμβουλές για το ElevenLabs:** μοντέλο **Eleven v3**, ίδια φωνή και ίδιες ρυθμίσεις
σε όλες τις σκηνές. Τα σενάρια έχουν audio tags σε αγκύλες (`[serious]`, `[pause]`, `[warm]`)
που δίνουν ύφος και δεν εκφωνούνται· στους υπότιτλους αφαιρούνται αυτόματα.
Οι αγγλικοί όροι (site, SEO, domain, follow) γράφονται στα αγγλικά, όχι φωνητικά.

*Προαιρετικά:* με API key στο `.env`, το `npm run voice -- <reel>` φτιάχνει όλες τις
φωνές αυτόματα, με ακριβείς υπότιτλους λέξη-λέξη.

## Δομή φακέλων

```
brand/                    πρωτότυπα αρχεία brand (λογότυπο κ.λπ.)
content/ideas.md          πλάνο θεμάτων για reels
content/scripts/          τα σενάρια σε έγγραφα, έτοιμα για ηχογράφηση
scripts/
  export-scripts.ts       σενάρια → content/scripts/*.md
  generate-voiceover.ts   (προαιρετικό) φωνή μέσω ElevenLabs API
public/                   αρχεία που φορτώνει το βίντεο (staticFile)
  brand/                  λογότυπο για χρήση στα βίντεο
  voices/<reel>/          οι ηχογραφήσεις του αφηγητή (ένα mp3 ανά σκηνή)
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
5. `npm run scripts`, ηχογράφηση, ανέβασμα στο `public/voices/02-argo-site/`.

Η διάρκεια κάθε σκηνής υπολογίζεται αυτόματα από το mp3 της αφήγησης.
