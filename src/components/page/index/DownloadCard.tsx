import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AndroidLogo, AppleLogo } from "@/components/icons/AppLogos";
import { iosDownloadUrl, playStoreUrl } from "@/config/apps";
import SideloadSteps from "./SideloadSteps";

const DownloadCard = () => {
  return (
    <div className="w-full">
      <Card className="w-full overflow-hidden">
        <CardContent className="p-6 md:p-12">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight mb-2">
              Mobile Apps
            </h1>
            <p className="text-muted-foreground text-base">
              Download and installation
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="portal-icon">
                  <AndroidLogo className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-semibold tracking-tight">Android</h2>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">Installation Steps</p>
                <ul className="text-sm leading-relaxed space-y-2 border-l border-white/15 pl-4">
                  <li>1. Open SRMAPI on Google Play</li>
                  <li>2. Tap Install</li>
                  <li>3. Open the app and log in</li>
                </ul>
              </div>

              <Button asChild className="w-full h-12">
                <a href={playStoreUrl} target="_blank" rel="noopener noreferrer">Get it on Google Play</a>
              </Button>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="portal-icon">
                  <AppleLogo className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-semibold tracking-tight">iOS / iPhone</h2>
              </div>
              <Button asChild variant="outline" className="w-full h-12">
                <a href={iosDownloadUrl} target="_blank" rel="noopener noreferrer">Download latest IPA</a>
              </Button>
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Sideloadly Installation (Detailed)
                </p>
                <SideloadSteps />
              </div>
            </div>
          </div>
        </CardContent>

        <footer className="border-t bg-muted/30 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            Support: <a href="mailto:srmap.api@gmail.com" className="text-foreground hover:underline">srmap.api@gmail.com</a>
          </p>
        </footer>
      </Card>
    </div>
  );
};

export default DownloadCard;