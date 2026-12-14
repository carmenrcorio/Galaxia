import type { SignPairEntry } from "../../lib/sign-pairs/types";

export function SignPairResultBlocks({ entry }: { entry: SignPairEntry }) {
  return (
  <>
      <div className="sign-pair-block">
        <h3 className="sign-pair-block-title">What it looks like</h3>
        <p>{entry.looksLike}</p>
      </div>
      <div className="sign-pair-block">
        <h3 className="sign-pair-block-title">Where it flows</h3>
        <p>{entry.flows}</p>
      </div>
      <div className="sign-pair-block">
        <h3 className="sign-pair-block-title">Where it catches</h3>
        <p>{entry.catches}</p>
      </div>
      <div className="sign-pair-block">
        <h3 className="sign-pair-block-title">Try tonight</h3>
        <p>{entry.tryTonight}</p>
      </div>
    </>
  );
}