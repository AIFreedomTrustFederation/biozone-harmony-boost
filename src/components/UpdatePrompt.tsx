import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { UPDATE_READY_EVENT } from "@/pwa/config";
import { applyUpdate, hasWaitingUpdate } from "@/pwa/register";

// Appears when a newer release of the installed app has downloaded. Nothing
// changes until the person chooses Reload.
const UpdatePrompt = () => {
  const [ready, setReady] = useState(hasWaitingUpdate);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onReady = () => {
      setReady(true);
      setDismissed(false);
    };
    window.addEventListener(UPDATE_READY_EVENT, onReady);
    return () => window.removeEventListener(UPDATE_READY_EVENT, onReady);
  }, []);

  if (!ready || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-lg border border-forest-600/40 bg-background p-3 shadow-lg sm:left-auto sm:right-4"
    >
      <p className="flex-1 text-sm">A new version of Biozoe is ready.</p>
      <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
        Later
      </Button>
      <Button size="sm" className="bg-forest-600 hover:bg-forest-700" onClick={applyUpdate}>
        Reload
      </Button>
    </div>
  );
};

export default UpdatePrompt;
