"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";

export function useAppState() {
  const init = useStore((s) => s.init);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    init().then(() => setReady(true));
  }, [init]);

  return { ready };
}
