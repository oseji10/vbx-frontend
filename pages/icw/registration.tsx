import { useEffect } from "react";
import { useRouter } from "next/router";

// Moved to /vbx2027/registration — this keeps old bookmarks and links working.
export default function Moved() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/vbx2027/registration");
  }, [router]);
  return null;
}
