import { Folder } from "remotion";
import { Reel01 } from "./reels/01-giati-den-se-vriskoun/Reel";

// Κάθε νέο reel: φτιάξε φάκελο στο src/reels/ και πρόσθεσέ το εδώ.
export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Reels">
      <Reel01 />
    </Folder>
  );
};
