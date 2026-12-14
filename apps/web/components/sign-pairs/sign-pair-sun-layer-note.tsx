import Link from "next/link";
import { SUN_SIGN_NOT_PERSONALITY_HREF } from "../../lib/nav-links";

export function SignPairSunLayerNote() {
  return (
    <p className="article-intro-note sign-pair-sun-note">
      Sun signs are one layer of a birth chart. Your Moon, Venus, Mars and the angles between two full
      charts change the picture.{" "}
      <Link href={SUN_SIGN_NOT_PERSONALITY_HREF as never}>Sun sign is not the whole personality</Link>
    </p>
  );
}