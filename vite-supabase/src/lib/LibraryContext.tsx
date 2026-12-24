/* =====================================================================
   LibraryContext.tsx — 불러온 데이터를 앱 전체에 나눠 주는 "공용 보관함"

   React에서 여러 페이지가 같은 데이터를 쓰려면 보통 두 방법이 있습니다.
     ① 맨 위 컴포넌트에서 불러와 props로 한 단계씩 내려주기(번거로움)
     ② Context: 위에서 한 번 "제공(Provider)"하면, 아래 어디서든 useLibrary()로 꺼내 쓰기
   여기서는 ②를 씁니다.

   흐름:  fetchLibrary() → state에 저장 → 화면이 그 state로 그려짐
          저장 버튼 → api.addXxx() → reload() → 다시 fetchLibrary() → 화면 갱신
   ===================================================================== */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchLibrary } from "./api";
import type { Library } from "../shared/types";

interface LibraryState {
  lib: Library | null;              // 아직 못 불러왔으면 null
  error: string | null;
  reload: () => Promise<void>;
  /** 저장/삭제 같은 작업을 실행하고, 끝나면 자동으로 다시 불러오는 도우미 */
  run: (job: () => Promise<unknown>) => Promise<void>;
  busy: boolean;                    // 작업 중이면 버튼을 잠깐 비활성화하는 데 씀
}

const Ctx = createContext<LibraryState | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  // useState: 값이 바뀌면 React가 이 컴포넌트(와 아래 자식들)를 다시 그립니다.
  const [lib, setLib] = useState<Library | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // useCallback: 함수를 매 렌더마다 새로 만들지 않고 재사용(아래 useEffect가 무한 반복되지 않게)
  const reload = useCallback(async () => {
    try {
      setLib(await fetchLibrary());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const run = useCallback(
    async (job: () => Promise<unknown>) => {
      setBusy(true);
      try {
        await job();
        await reload();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    },
    [reload],
  );

  // useEffect(fn, []): 컴포넌트가 화면에 처음 나타날 때 한 번 실행 → 최초 데이터 불러오기
  useEffect(() => {
    void reload();
  }, [reload]);

  // 휴대폰에 설치한 앱은 며칠씩 켜진 채로 있고 새로고침 버튼도 없습니다.
  // 그래서 앱으로 돌아왔을 때와 인터넷이 다시 연결됐을 때 최신 기록을 불러옵니다.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && navigator.onLine) void reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [reload]);

  return <Ctx.Provider value={{ lib, error, reload, run, busy }}>{children}</Ctx.Provider>;
}

/** 페이지에서: const { lib, run } = useLibrary(); */
export function useLibrary(): LibraryState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLibrary 는 LibraryProvider 안에서만 쓸 수 있어요");
  return v;
}
