const SideloadSteps = () => (
  <ul className="text-sm leading-relaxed space-y-2 border-l border-white/15 pl-4">
    <li>1. Download the IPA file to your computer (Windows or Mac).</li>
    <li>
      2. Install{" "}
      <a
        href="https://sideloadly.io"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-primary"
      >
        Sideloadly
      </a>
    </li>
    <li>
      3. Windows users: Install{" "}
      <a
        href="https://support.apple.com/en-us/106372"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-primary"
      >
        iTunes (Official Apple Installer)
      </a>
    </li>
    <li>4. Connect your iPhone to your computer using a USB cable.</li>
    <li>5. Unlock your iPhone and tap "Trust This Computer" if prompted.</li>
    <li>6. Open Sideloadly and make sure your device appears.</li>
    <li>7. Drag and drop the IPA file into Sideloadly.</li>
    <li>8. Enter your Apple ID email (use a secondary Apple ID if preferred).</li>
    <li>9. Click "Start" and wait for installation to complete.</li>
    <li>10. On your iPhone, go to Settings → General → VPN & Device Management.</li>
    <li>11. Under Developer App, tap your Apple ID and press "Trust".</li>
    <li>12. Open the app — installation complete.</li>
    <li>13. You need to do this for every 7 days.</li>
  </ul>
);

export default SideloadSteps;