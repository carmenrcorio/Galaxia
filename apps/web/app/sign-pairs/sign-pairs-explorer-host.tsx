"use client";

import { useSearchParams } from "next/navigation";
import { SignPairsExplorer } from "./sign-pairs-explorer";

export function SignPairsExplorerHost() {
  const searchParams = useSearchParams();
  return <SignPairsExplorer key={searchParams.toString()} />;
}