"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/reboot-api";

const subscribe = () => () => {};

/** Ibinabalik ang true kapag may token. Kapag wala, ire-redirect sa /login. */
export function useRequireAuth(): boolean {
  const router = useRouter();
  const hasToken = useSyncExternalStore(subscribe, () => getToken() !== null, () => false);

  useEffect(() => {
    if (getToken() === null) router.replace("/login");
  }, [router]);

  return hasToken;
}