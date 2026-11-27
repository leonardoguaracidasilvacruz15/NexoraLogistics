"use client";

import { useEffect, useState } from "react";
import { consultar } from "./consulta";
export function useConsulta<T>(path: string) {
  const [data, setData] = useState<T>(),
    [erro, setErro] = useState("");
  useEffect(() => {
    const control = new AbortController();
    consultar<T>(path, { signal: control.signal })
      .then((value) => {
        if (!control.signal.aborted) {
          setData(value);
          setErro("");
        }
      })
      .catch((error) => {
        if (!control.signal.aborted)
          setErro(
            error instanceof Error ? error.message : "Consulta indisponível.",
          );
      });
    return () => control.abort();
  }, [path]);
  return { data, erro };
}
