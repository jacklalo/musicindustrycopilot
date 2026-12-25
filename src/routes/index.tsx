import { createFileRoute } from "@tanstack/react-router";
import MicShell from "@/components/mic/MicShell";
import dashboard from "@/prototype/np.html?raw";

const overlays = dashboard.split("<script>")[0];

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  return (
    <>
      <MicShell />
      <div className="mic-overlays" dangerouslySetInnerHTML={{ __html: overlays }} />
    </>
  );
}
