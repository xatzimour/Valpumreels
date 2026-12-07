import { Folder } from "remotion";
import { makeThumbnail } from "./components/Thumbnail";
import { Reel01 } from "./reels/01-giati-den-se-vriskoun/Reel";
import { Reel02 } from "./reels/02-3-defterolepta/Reel";
import { Reel03 } from "./reels/03-facebook-den-ftanei/Reel";
import { script as s01 } from "./reels/01-giati-den-se-vriskoun/script";
import { script as s02 } from "./reels/02-3-defterolepta/script";
import { script as s03 } from "./reels/03-facebook-den-ftanei/script";
import { script as s04 } from "./reels/04-domain-hosting/script";
import { script as s05 } from "./reels/05-arxiki-selida/script";
import { script as s06 } from "./reels/06-to-loukaki/script";
import { script as s07 } from "./reels/07-kinito/script";
import { script as s08 } from "./reels/08-seo-apla/script";

// Κάθε νέο reel: φτιάξε φάκελο στο src/reels/ και πρόσθεσέ το εδώ.
const SCRIPTS = [s01, s02, s03, s04, s05, s06, s07, s08];
const THUMBNAILS = SCRIPTS.filter((s) => s.cover).map(makeThumbnail);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Reels">
        <Reel01 />
        <Reel02 />
        <Reel03 />
      </Folder>
      <Folder name="Thumbnails">
        {THUMBNAILS.map((T, i) => (
          <T key={i} />
        ))}
      </Folder>
    </>
  );
};
