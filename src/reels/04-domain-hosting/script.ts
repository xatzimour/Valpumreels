import type { ReelScript } from "../../lib/types";

/** Reel 04 — Domain & hosting με απλά λόγια. Πρόβλημα → εξήγηση → λύση. */
export const script: ReelScript = {
  id: "04-domain-hosting",
  title: "Domain και hosting, με απλά λόγια",
  idea: "Domain = διεύθυνση, hosting = οικόπεδο, site = το σπίτι. Το domain να είναι πάντα στο όνομά σου.",
  postCaption:
    "Domain, hosting, site: τρεις έννοιες που μπερδεύουν σχεδόν όλους. 🏡\n\nΑποθήκευσέ το για να το έχεις όταν το χρειαστείς.",
  hashtags: ["domain", "hosting", "ιστοσελίδα", "webdesign", "valpum"],
  scenes: [
    {
      id: "01-problem",
      narration:
        "[calm] Όταν κάποιος αποφασίζει να φτιάξει site, ακούει αμέσως δύο λέξεις: domain και hosting. Και συνήθως, δεν είναι ξεκάθαρο τι σημαίνουν.",
      visual: "Οι λέξεις domain και hosting αιωρούνται με ερωτηματικά",
    },
    {
      id: "02-explain-domain",
      narration:
        "[thoughtful] Σκέψου ένα σπίτι. Το domain είναι η διεύθυνσή του. Αυτό που γράφει κάποιος για να σε βρει, όπως valpum.gr.",
      visual: "Γραμματοκιβώτιο με ταμπέλα «valpum.gr»· η διεύθυνση γράφεται στη γραμμή του browser",
    },
    {
      id: "03-explain-hosting",
      narration:
        "Το hosting είναι το οικόπεδο. Ένας υπολογιστής που λειτουργεί όλο το εικοσιτετράωρο και κρατάει τα αρχεία του site σου.",
      visual: "Οικόπεδο → μετατρέπεται σε server με φωτάκια που αναβοσβήνουν",
    },
    {
      id: "04-explain-site",
      narration: "Και το site είναι το ίδιο το σπίτι. Αυτό που βλέπει ο επισκέπτης όταν έρθει.",
      visual: "Πάνω στο οικόπεδο χτίζεται σπίτι, που γίνεται browser με ιστοσελίδα",
    },
    {
      id: "05-solution",
      narration:
        "[warm] Ένα χρήσιμο tip: φρόντισε το domain να είναι καταχωρημένο στο δικό σου όνομα. Έτσι, η διεύθυνσή σου σού ανήκει πάντα.",
      visual: "Πιστοποιητικό με το όνομα του ιδιοκτήτη και χρυσό ✓",
    },
  ],
};
