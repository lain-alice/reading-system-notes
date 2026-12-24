/* =====================================================================
   LibraryContext.tsx — 불러온 데이터를 앱 전체에 나눠 주는 "공용 보관함"
   Context·useState 는 React 의 기능이라 웹 버전과 구조가 같습니다.

   ※ 웹과 다른 점: 화면으로 돌아온 것을 document 대신 AppState 로 알아내고,
     저장에 실패하면 화면 위 문구 대신 휴대폰의 알림창(Alert)으로 알려 줍니다.
   ===================================================================== */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Alert, AppState } from "react-native";
import type { Library } from "@/shared/types";
import { fetchLibrary } from "./api";

interface LibraryState {
  lib: Library | null;              // 아직 못 불러왔으면 null
  error: string | null;             // 불러오기에 실패한 이유
  reload: () => Promise<void>;
  /** 저장·삭제를 실행하고 다시 불러옴. 성공하면 true (폼을 비워도 되는지 판단할 때 사용) */
  run: (job: () => Promise<unknown>) => Promise<boolean>;
  busy: boolean;
}

const Ctx = createContext<LibraryState | null>(null);
const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [lib, setLib] = useState<Library | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    try {
      setLib(await fetchLibrary());
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    }
  }, []);

  const run = useCallback(
    async (job: () => Promise<unknown>) => {
      setBusy(true);
      try {
        await job();
        await reload();
        return true;
      } catch (e) {
        Alert.alert("저장하지 못했어요", messageOf(e));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [reload],
  );

  useEffect(() => {
    void reload(); // 처음 한 번
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void reload(); // 다른 앱을 쓰다 돌아왔을 때
    });
    return () => sub.remove();
  }, [reload]);

  return <Ctx.Provider value={{ lib, error, reload, run, busy }}>{children}</Ctx.Provider>;
}

export function useLibrary(): LibraryState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLibrary 는 LibraryProvider 안에서만 쓸 수 있어요");
  return v;
}
