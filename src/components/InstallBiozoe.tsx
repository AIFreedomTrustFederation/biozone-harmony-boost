import { Download, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useInstallPrompt } from "@/pwa/useInstallPrompt";

// Shows "Install app" only where installing is possible and Biozoe is not
// already installed. Chrome, Edge and Android get the browser's own prompt;
// Safari has no prompt, so it gets short written steps instead.
const InstallBiozoe = () => {
  const { route, install } = useInstallPrompt();
  if (route === "none") return null;

  const label = (
    <>
      <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
      Install app
    </>
  );

  if (route === "prompt") {
    return (
      <Button size="sm" variant="outline" className="border-forest-600 text-forest-800" onClick={install}>
        {label}
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" variant="outline" className="border-forest-600 text-forest-800">
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 text-sm leading-relaxed">
        <p className="mb-2 font-medium">Install Biozoe</p>
        {route === "ios" ? (
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Tap <Share className="inline h-4 w-4 align-text-bottom" aria-label="Share" /> Share in the browser toolbar.
            </li>
            <li>Choose “Add to Home Screen”.</li>
            <li>Tap “Add”. Biozoe opens from your home screen like any app.</li>
          </ol>
        ) : (
          <ol className="list-decimal space-y-1 pl-5">
            <li>In the Safari menu bar, choose File.</li>
            <li>Choose “Add to Dock”, then “Add”.</li>
          </ol>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default InstallBiozoe;
