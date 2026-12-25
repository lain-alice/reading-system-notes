/* OfflineNotice.tsx — 인터넷이 끊기면 안내 문구를 보여 줌.
   useSyncExternalStore: React 바깥의 값(여기서는 브라우저의 연결 상태)을 화면과 맞추는 훅.
     첫째 인자 = 값이 바뀔 때 알려 달라고 구독하는 방법, 둘째 인자 = 지금 값을 읽는 방법 */
import { useSyncExternalStore } from "react";
import { ui } from "../shared/ui";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export default function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  if (online) return null;
  return <p className={ui.notice} role="status">인터넷에 연결되어 있지 않아요. 연결되면 기록을 다시 불러옵니다.</p>;
}
