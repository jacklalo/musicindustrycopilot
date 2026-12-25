import { Fragment, useEffect, useState, useRef, type ComponentProps } from "react";
import {
  LayoutGrid,
  Paintbrush,
  ChevronsUpDown,
  X,
  ChevronRight,
  PanelLeft,
  Search,
  Star,
  Settings2,
  Bell,
  Menu,
  Layers,
  ChevronDown,
  Check,
  Moon,
  Sun,
  ArrowUpRight,
  Disc3,
  Users,
  ChartNoAxesColumn,
  Newspaper,
  Package,
  AudioLines,
  Music2,
  MessageCircle,
  LogOut,
  Database,
} from "lucide-react";
import { Tip, Modal } from "./Kit";
import { TooltipProvider } from "./ui/tooltip";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import dashboard from "@/prototype/np.html?raw";

const pages = [
  { key: "home", label: "Copilote", icon: MessageCircle },
  { key: "artistes", label: "Artistes", icon: Users },
  { key: "classements", label: "Classements", icon: ChartNoAxesColumn },
  { key: "alertes", label: "Alertes", icon: Bell },
  { key: "saisie/physique", label: "Ventes physiques", icon: Package, group: "Saisie" },
  { key: "saisie/actus", label: "Actualités", icon: Newspaper },
];
const ids = ["all", "6-7", "sr"] as const;
type Space = (typeof ids)[number];
const modules = {
  all: {
    label: "MIC",
    name: "Tous les labels",
    icon: Disc3,
    description: "Vue d’ensemble des deux labels",
  },
  "6-7": { label: "6&7", name: "Label 6&7", icon: AudioLines, description: "Label 6&7" },
  sr: { label: "SR", name: "Syndicate Records", icon: Music2, description: "Syndicate Records" },
};
const tint = [
  "var(--pink)",
  "var(--blue)",
  "var(--violet)",
  "var(--green)",
  "var(--gold)",
  "var(--red)",
];
const org = "MIC";
const user = { label: "Margot Charrié" };
type Result = { key: string; name: string; hint: string; icon?: typeof Users };
type Favourite = { path: string; title: string; key: string; id: Space };
type View = {
  auth: boolean;
  id: Space;
  key: string;
  page: string;
  artist?: string;
  artists: Result[];
  records: Result[];
  alerts: { id: string; txt: string; key: string }[];
};
const initial: View = {
  auth: false,
  id: "all",
  key: "home",
  page: "home",
  artists: [],
  records: [],
  alerts: [],
};
declare global {
  interface Window {
    micDashboard?: {
      navigate: (id: Space, key: string) => void;
      logout: () => void;
      render: () => void;
    };
  }
}

const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function SpaceIcon({ id }: { id: Space }) {
  return id === "all" ? (
    <Disc3 size={21} />
  ) : (
    <strong className="text-[13px] tracking-tight">{modules[id].label}</strong>
  );
}
function Avatar({ name, size }: { name: string; size: number }) {
  return (
    <span className="portrait" title={name} style={{ width: size, height: size }}>
      {name
        .split(" ")
        .map((s) => s[0])
        .join("")}
    </span>
  );
}
function Monogram() {
  return (
    <span className="monogram">
      <img src="/mic.svg" alt="" width={27} />
    </span>
  );
}
// Load only after hydration, so server and client render the same initial shell.
function useLocal<T>(key: string, initialValue: T) {
  const [value, set] = useState(initialValue);
  const [loaded, ready] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mic.v1." + key);
      if (saved !== null) set(JSON.parse(saved));
    } catch {
      /* The in-memory preference still works without storage. */
    }
    ready(true);
  }, [key]);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem("mic.v1." + key, JSON.stringify(value));
      } catch {
        /* session only */
      }
  }, [key, value, loaded]);
  return [value, set] as const;
}

type Panel = "launcher" | "search" | "team" | "settings" | "notifications" | "guide" | null;

const dimensions = ["Confort", "Compact"];
function SideAction({
  compact,
  label,
  children,
  ...props
}: ComponentProps<"button"> & { compact: boolean; label: string }) {
  const button = (
    <button aria-label={label} {...props}>
      {children}
    </button>
  );
  return compact ? (
    <Tip side="right" text={label}>
      {button}
    </Tip>
  ) : (
    button
  );
}

export default function MicShell() {
  const [view, setView] = useState(initial);
  const { id, page } = view;
  const app = modules[id];
  const title =
    view.records.find((r) => r.key === view.key)?.name ??
    pages.find((p) => p.key === page)?.label ??
    "MIC";
  const path = id + "/" + view.key;
  const [theme, setTheme] = useLocal<"light" | "dark">("theme", "dark");
  const [dense, setDense] = useLocal("dense", false);
  const [folded, fold] = useLocal("folded", false);
  const [favs, setFavs] = useLocal<Favourite[]>("favourites", []);
  const [seen, setSeen] = useLocal<string[]>("seen", []);
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [popover, setPopover] = useState(false);
  const [query, setQuery] = useState("");
  const [notice, notify] = useState("");
  const last = useRef<Partial<Record<Space, string>>>({});
  const today = view.alerts.length;
  const unread = view.alerts.filter((a) => !seen.includes(a.id)).length;
  const starred = favs.some((f) => f.path === path);
  function close() {
    setPanel(null);
    setQuery("");
  }
  function open(p: Panel) {
    setDrawer(false);
    setPanel(p);
    setQuery("");
  }
  function navigate(to: Space, key?: string) {
    close();
    setDrawer(false);
    setPopover(false);
    window.micDashboard?.navigate(to, key ?? last.current[to] ?? page);
  }
  function go(key: string) {
    navigate(id, key);
  }
  const signOut = (
    <Button
      variant="outline"
      onClick={() => {
        close();
        window.micDashboard?.logout();
      }}
    >
      <LogOut />
      Se déconnecter
    </Button>
  );
  useEffect(() => {
    function update(e: Event) {
      const state = (e as CustomEvent<View>).detail;
      if (state.auth) last.current[state.id] = state.key;
      setView(state);
    }
    function dismiss() {
      close();
      setPopover(false);
      setDrawer(false);
    }
    window.addEventListener("mic:view", update);
    window.addEventListener("mic:history", dismiss);
    if (window.micDashboard) window.micDashboard.render();
    else {
      const el = document.createElement("script");
      el.textContent = dashboard.split("<script>")[1].split("</script>")[0];
      document.body.appendChild(el);
      el.remove();
    }
    return () => {
      window.removeEventListener("mic:view", update);
      window.removeEventListener("mic:history", dismiss);
    };
  }, []);
  useEffect(() => {
    document.title = (view.auth ? title : "Connexion") + " · MIC";
  }, [view.auth, title]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#171717" : "#fcf7f3");
  }, [theme]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        !view.auth ||
        (!e.ctrlKey && !e.metaKey) ||
        panel ||
        document.querySelector("#pdfview.show,#overlay[open]")
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "k") {
        e.preventDefault();
        setPopover(false);
        open("search");
      }
      if (k === "b") {
        e.preventDefault();
        if (matchMedia("(max-width: 880px)").matches) setDrawer((v) => !v);
        else fold((x) => !x);
      }
    }
    const mobile = matchMedia("(max-width: 880px)");
    function resize() {
      if (!mobile.matches) setDrawer(false);
    }
    mobile.addEventListener("change", resize);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      mobile.removeEventListener("change", resize);
    };
  }, [view.auth, panel, fold]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(t);
  }, [notice]);
  function themeButtons() {
    return (
      <div className="theme-switch" role="group" aria-label="Apparence">
        {(["light", "dark"] as const).map((t, i) => (
          <Tip key={t} text={i ? "Mode sombre" : "Mode clair"}>
            <button
              aria-label={i ? "Mode sombre" : "Mode clair"}
              aria-pressed={theme === t}
              onClick={() => {
                document.documentElement.classList.toggle("dark", t === "dark");
                setTheme(t);
              }}
            >
              {i ? <Moon size={17} /> : <Sun size={18} />}
            </button>
          </Tip>
        ))}
      </div>
    );
  }
  const navigation = (mobile: boolean) => {
    const compact = !mobile && folded;
    const toggle = mobile ? "Fermer le menu" : compact ? "Déplier le menu" : "Replier le menu";
    return (
      <>
        <nav className="rail" aria-label="Applications">
          <Tip side="right" text="Tous les espaces">
            <button
              className="app-icon logo-icon"
              onClick={() => open("launcher")}
              aria-label="Tous les espaces"
            >
              <LayoutGrid size={21} />
            </button>
          </Tip>
          {ids.map((k) => {
            const mod = modules[k];
            return (
              <Tip key={k} side="right" text={mod.label}>
                <button
                  className="app-icon"
                  data-testid={"app-" + k}
                  aria-label={mod.label}
                  aria-current={id === k}
                  onClick={() => navigate(k)}
                >
                  <SpaceIcon id={k} />
                </button>
              </Tip>
            );
          })}
          <div className="flex-1" />
          <Tip side="right" text="Guide de style">
            <button
              aria-label="Guide de style"
              className="app-icon show-guide"
              onClick={() => open("guide")}
            >
              <Paintbrush size={19} />
            </button>
          </Tip>
        </nav>
        <aside className={compact ? "side side-compact" : "side"} aria-label={"Menu " + app.label}>
          {!compact && (
            <button className="workspace" onClick={() => open("launcher")}>
              <Monogram />
              <span className="flex-1 text-left">
                <b>{org}</b>
                <small>{"Espace équipe"}</small>
              </span>
              <ChevronsUpDown size={16} />
            </button>
          )}
          <div className="app-switch">
            <Tip side={compact ? "right" : "bottom"} text={mobile ? toggle : toggle + " · ⌘ B"}>
              <button
                className="icon-btn side-toggle"
                aria-label={toggle}
                aria-expanded={!compact}
                onClick={() => (mobile ? setDrawer(false) : fold((x) => !x))}
              >
                {mobile ? (
                  <X size={18} />
                ) : compact ? (
                  <ChevronRight size={17} />
                ) : (
                  <PanelLeft size={18} />
                )}
              </button>
            </Tip>
            <SideAction
              compact={compact}
              className="app-pill"
              label={compact ? app.label + " · Changer d’espace" : "Changer d’espace"}
              onClick={() => open("launcher")}
            >
              <app.icon size={17} />
              {!compact && app.label}
            </SideAction>
            <Tip side={compact ? "right" : "bottom"} text="Rechercher · ⌘ K">
              <button className="icon-btn" aria-label="Rechercher" onClick={() => open("search")}>
                <Search size={19} />
              </button>
            </Tip>
          </div>
          <nav className="nav-content" aria-label="Outils">
            {pages.map(({ label, icon: Icon, key, group }) => (
              <Fragment key={key}>
                {group && <div className="nav-group">{!compact && group}</div>}
                <SideAction
                  compact={compact}
                  label={label}
                  data-testid={"nav-" + key}
                  className="nav-link"
                  aria-current={page === key ? "page" : undefined}
                  onClick={() => go(key)}
                >
                  <Icon size={18} />
                  {!compact && <span>{label}</span>}
                  {key === "alertes" && today > 0 && <small>{today}</small>}
                </SideAction>
              </Fragment>
            ))}

            {!!favs.length && (
              <>
                <div className="nav-group">{!compact && "Favoris"}</div>
                {favs.map((f) => (
                  <SideAction
                    compact={compact}
                    label={f.title + " · " + modules[f.id].label}
                    key={f.path}
                    className="nav-link"
                    onClick={() => navigate(f.id, f.key)}
                  >
                    <Star size={16} />
                    {!compact && (
                      <>
                        <span className="truncate">{f.title}</span>
                        <span className="ml-auto muted text-xs">{modules[f.id].label}</span>
                      </>
                    )}
                  </SideAction>
                ))}
              </>
            )}
            <div className="nav-group">{!compact && "Artistes"}</div>
            {view.artists.map((a, i) => (
              <SideAction
                compact={compact}
                label={a.name}
                key={a.key}
                className="nav-link nav-campaign"
                onClick={() => go(a.key)}
                aria-pressed={view.artist === a.key}
              >
                <span className="dot-box">
                  <i className="microdot" style={{ background: tint[i % tint.length] }} />
                </span>
                {!compact && <span className="truncate">{a.name}</span>}
              </SideAction>
            ))}
          </nav>
          <div className="user-zone">
            <SideAction
              compact={compact}
              label="Réglages"
              className="nav-link"
              onClick={() => open("settings")}
            >
              <Settings2 size={18} />
              {!compact && "Réglages"}
            </SideAction>
            <SideAction
              compact={compact}
              label="Notifications"
              className="nav-link"
              onClick={() => open("notifications")}
            >
              <Bell size={18} />
              {!compact && "Notifications"}
              {unread > 0 && <small className="total-alert">{unread}</small>}
            </SideAction>
            <SideAction
              compact={compact}
              label={user.label}
              className="user-card"
              onClick={() => open("team")}
            >
              <Avatar name={user.label} size={compact ? 29 : 35} />
              {!compact && (
                <>
                  <span className="flex-1 min-w-0 text-left">
                    <b>{user.label}</b>
                    <small>{"Profil local"}</small>
                  </span>
                  <ChevronsUpDown size={16} />
                </>
              )}
            </SideAction>
          </div>
        </aside>
      </>
    );
  };

  const term = normal(query.trim());
  const found = [
    ...(term ? view.records : []),
    ...pages.map((p) => ({ key: p.key, name: p.label, hint: app.label, icon: p.icon })),
  ].filter((r) => normal(r.name + " " + r.hint).includes(term));
  return (
    <TooltipProvider delayDuration={350}>
      <div
        className={
          "shell" +
          (!view.auth ? " guest" : "") +
          (dense ? " dense" : "") +
          (folded ? " folded" : "")
        }
      >
        {view.auth && <div className="sidenav">{navigation(false)}</div>}
        <Dialog open={drawer} onOpenChange={setDrawer}>
          <DialogContent
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              (event.target as HTMLElement).focus();
            }}
            showCloseButton={false}
            className="mobile-menu translate-x-0 translate-y-0"
          >
            <DialogTitle className="sr-only">Navigation</DialogTitle>
            <DialogDescription className="sr-only">Applications et outils</DialogDescription>
            {navigation(true)}
          </DialogContent>
        </Dialog>
        <div className="work">
          {view.auth && (
            <header className="appbar">
              <button
                className="icon-btn drawer-trigger"
                aria-label="Ouvrir le menu"
                onClick={() => setDrawer(true)}
              >
                <Menu size={21} />
              </button>
              <DropdownMenu open={popover} onOpenChange={setPopover}>
                <DropdownMenuTrigger asChild>
                  <button className="crumb">
                    <Layers size={18} />
                    <span className="truncate">{app.name}</span>
                    <ChevronDown size={15} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-56">
                  {ids.map((k, i) => (
                    <DropdownMenuItem key={k} onSelect={() => navigate(k, page)}>
                      {i ? (
                        <i className="microdot" style={{ color: tint[i - 1] }} />
                      ) : (
                        <Layers size={16} />
                      )}
                      {modules[k].name}
                      {k === id && <Check className="ml-auto" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Tip text={starred ? "Retirer des favoris" : "Ajouter aux favoris"}>
                <button
                  aria-pressed={starred}
                  aria-label={starred ? "Retirer des favoris" : "Ajouter aux favoris"}
                  className="icon-btn favourite"
                  onClick={() => {
                    setFavs(
                      starred
                        ? favs.filter((f) => f.path !== path)
                        : [...favs, { path, title, key: view.key, id }],
                    );
                    notify(starred ? "Favori retiré" : title + " ajouté aux favoris");
                  }}
                >
                  <Star fill={starred ? "currentColor" : "none"} size={19} />
                </button>
              </Tip>
              <div className="flex-1" />
              <Tip text="Rechercher · ⌘ K">
                <button
                  className="icon-btn quick-trigger"
                  aria-label="Rechercher dans MIC"
                  onClick={() => open("search")}
                >
                  <Search size={18} />
                </button>
              </Tip>

              <span className="sync-label">
                <Database size={15} />
                <span>Données de démo</span>
              </span>
              <button className="crew" onClick={() => open("team")} aria-label="Voir l’équipe">
                <Avatar name={user.label} size={30} />
              </button>
              {themeButtons()}
            </header>
          )}
          {!view.auth && <div className="guest-switch">{themeButtons()}</div>}
          <main className="canvas" aria-label={app.name}>
            <div id="app" className="module-page mic" />
          </main>
        </div>
        {panel === "launcher" && (
          <Modal title="MIC" subtitle="Tes espaces" close={close}>
            <div>
              {ids.map((k) => {
                const m = modules[k];
                return (
                  <button key={k} className="quiet-row" onClick={() => navigate(k)}>
                    <span className="app-icon" aria-current={id === k}>
                      <SpaceIcon id={k} />
                    </span>
                    <span className="flex-1">
                      <b>{m.label}</b>
                      <br />
                      <span className="muted text-sm">{m.description}</span>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                );
              })}
            </div>
          </Modal>
        )}
        {panel === "search" && (
          <Modal title="Rechercher dans MIC" close={close}>
            <Input
              autoFocus
              value={query}
              placeholder="Un artiste, un titre, un ISRC, un outil…"
              aria-label="Recherche"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && found[0]) go(found[0].key);
              }}
            />
            <div className="max-h-[48dvh] overflow-auto">
              {found.map((r) => {
                const Icon = r.icon ?? (r.key.startsWith("titre/") ? Music2 : Users);
                return (
                  <button key={r.key} className="quiet-row" onClick={() => go(r.key)}>
                    <Icon size={17} />
                    {r.name}
                    <small className="ml-auto muted text-right">{r.hint}</small>
                  </button>
                );
              })}
              {!found.length && (
                <p className="muted text-center p-4">Aucun résultat pour cette recherche.</p>
              )}
            </div>
          </Modal>
        )}
        {panel === "notifications" && (
          <Modal title="Notifications" close={close}>
            <div>
              {view.alerts.map((a) => (
                <button
                  key={a.id}
                  className="quiet-row"
                  onClick={() => {
                    setSeen((s) => [...new Set([...s, a.id])]);
                    go(a.key);
                  }}
                >
                  <span
                    className="microdot"
                    style={{ color: seen.includes(a.id) ? "var(--line-strong)" : "var(--accent)" }}
                  />
                  <span className="text-sm">{a.txt}</span>
                  <ArrowUpRight size={16} className="ml-auto" />
                </button>
              ))}
              {!today && <p className="muted">Toutes les alertes sont traitées.</p>}
            </div>
            {!!unread && (
              <Button
                variant="outline"
                onClick={() => setSeen([...new Set([...seen, ...view.alerts.map((a) => a.id)])])}
              >
                Tout marquer comme lu
              </Button>
            )}
          </Modal>
        )}
        {panel === "team" && (
          <Modal title={org} subtitle={user.label + " · Espace équipe"} close={close}>
            <div className="quiet-row">
              <Avatar name={user.label} size={36} />
              <b>{user.label}</b>
              <small className="muted ml-auto">Marketing</small>
            </div>
            {signOut}
          </Modal>
        )}
        {panel === "guide" && (
          <Modal title="Guide de style" subtitle="MIC · Interface" close={close}>
            <div className="flex items-center justify-between">
              <b>Couleurs</b>
              {themeButtons()}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {["bg", "panel", "card", "text", "sub", "accent"].map((key, i) => (
                <div key={key}>
                  <div
                    className="h-12 rounded-xl border"
                    style={{ background: "var(--" + key + ")" }}
                  />
                  <div className="font-medium mt-2 text-xs">
                    {["Fond", "Menu", "Carte", "Texte", "Secondaire", "Action"][i]}
                  </div>
                  <div className="muted text-xs mt-1 font-mono">
                    {getComputedStyle(document.documentElement)
                      .getPropertyValue("--" + key)
                      .trim()
                      .toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
            <div className="surface p-4 grid gap-2">
              <h3 className="page-title">Inter Variable</h3>
              <p>Un texte courant, une action et un état.</p>
              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  onClick={() => {
                    close();
                    notify("Action confirmée");
                  }}
                >
                  Confirmer
                </Button>
                <Button variant="outline" onClick={close}>
                  Fermer
                </Button>
                <span className="pill">
                  <i className="microdot text-[var(--green)]" />
                  Validé
                </span>
              </div>
            </div>
            <p className="muted text-sm">
              Tuiles de 44 px · Menu de 240 px · Cartes arrondies · Tailwind CSS 4 et shadcn/ui
            </p>
          </Modal>
        )}
        {panel === "settings" && (
          <Modal title="Réglages" subtitle="Préférences de cet appareil" close={close}>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <b>Apparence</b>
              {themeButtons()}
            </div>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <b>Densité des listes</b>
              <div className="theme-switch">
                {dimensions.map((s, i) => (
                  <button
                    key={s}
                    className="dim"
                    aria-pressed={dense === !!i}
                    onClick={() => setDense(!!i)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <button className="quiet-row" onClick={() => open("guide")}>
              <Paintbrush size={17} />
              Guide de style
              <ChevronRight className="ml-auto" size={15} />
            </button>
            <div className="border-t pt-4 grid gap-2 text-sm">
              <div className="flex justify-between muted">
                <span>Recherche</span>
                <kbd>⌘ / Ctrl + K</kbd>
              </div>
              <div className="flex justify-between muted">
                <span>Menu latéral</span>
                <kbd>⌘ / Ctrl + B</kbd>
              </div>
            </div>

            {signOut}
          </Modal>
        )}
        {notice && (
          <div className="toast" role="status">
            {notice}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
