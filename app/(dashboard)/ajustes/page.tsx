"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  BellIcon,
  CheckIcon,
  DatabaseIcon,
  LogOutIcon,
  MoonIcon,
  PaletteIcon,
  RefreshIcon,
  SunIcon,
} from "@/components/icons";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme, type Theme } from "@/components/providers/theme-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/cn";
import { roleLabels } from "@/lib/labels";

interface Preferences {
  emailNotifications: boolean;
  weeklyDigest: boolean;
  compactMode: boolean;
}

const DEFAULT_PREFERENCES: Preferences = {
  emailNotifications: true,
  weeklyDigest: false,
  compactMode: false,
};

const PREFERENCES_KEY = "sdo-preferences";
const preferenceListeners = new Set<() => void>();
let cachedRawPreferences: string | null | undefined;
let cachedPreferences: Preferences = DEFAULT_PREFERENCES;

function emitPreferencesChange() {
  for (const listener of preferenceListeners) listener();
}

function subscribePreferences(callback: () => void) {
  preferenceListeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    preferenceListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getPreferencesSnapshot(): Preferences {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (raw === cachedRawPreferences) return cachedPreferences;
    cachedRawPreferences = raw;
    cachedPreferences = raw
      ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) }
      : DEFAULT_PREFERENCES;
    return cachedPreferences;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function getServerPreferencesSnapshot(): Preferences {
  return DEFAULT_PREFERENCES;
}

const THEMES: { value: Theme; label: string; icon: typeof SunIcon }[] = [
  { value: "light", label: "Claro", icon: SunIcon },
  { value: "dark", label: "Oscuro", icon: MoonIcon },
  { value: "system", label: "Sistema", icon: PaletteIcon },
];

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
            checked ? "left-4" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}

export default function AjustesPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  const updatePreference = (key: keyof Preferences) => {
    const next = { ...preferences, [key]: !preferences[key] };
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
    emitPreferencesChange();
    setSaved(true);
  };

  const resetPreferences = () => {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(DEFAULT_PREFERENCES));
    emitPreferencesChange();
    setSaved(true);
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div>
      <PageHeader
        title="Ajustes"
        description="Personaliza la apariencia y las preferencias del panel."
      />

      {saved ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckIcon className="h-4 w-4" />
          Preferencias guardadas
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Apariencia"
            description="El tema se guarda en este navegador."
          />
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {THEMES.map((option) => {
                const Icon = option.icon;
                const active = theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-sm font-medium transition-colors",
                      active
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500/60 dark:bg-indigo-500/10 dark:text-indigo-300"
                        : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
                    )}
                    aria-pressed={active}
                  >
                    <Icon className="h-5 w-5" />
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              La opción «Sistema» sigue la configuración de tu sistema operativo.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Notificaciones"
            description="Preferencias de demostración, sin envío real de correos."
            action={<BellIcon className="h-4 w-4 text-slate-400" />}
          />
          <CardContent className="divide-y divide-slate-100 py-0 dark:divide-slate-800">
            <Toggle
              checked={preferences.emailNotifications}
              onChange={() => updatePreference("emailNotifications")}
              label="Avisos por correo"
              description="Recibe un correo cuando cambie el estado de un cliente."
            />
            <Toggle
              checked={preferences.weeklyDigest}
              onChange={() => updatePreference("weeklyDigest")}
              label="Resumen semanal"
              description="Un correo con las métricas más importantes cada lunes."
            />
            <Toggle
              checked={preferences.compactMode}
              onChange={() => updatePreference("compactMode")}
              label="Modo compacto"
              description="Reduce los espacios de las tablas (preferencia visual)."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Sesión" description="Tu cuenta en este dispositivo." />
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar name={user?.name ?? "Invitado"} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email} · {user ? roleLabels[user.role] : ""}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOutIcon className="h-4 w-4" />
                Salir
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Acerca de"
            description="Información de la plantilla."
            action={<DatabaseIcon className="h-4 w-4 text-slate-400" />}
          />
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Versión</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                1.0.0
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Frontend</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Next.js 16 · React 19
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Backend</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                NestJS 12 · JWT
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Datos</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                En memoria (demo)
              </span>
            </div>
            <div className="pt-2">
              <Button variant="secondary" size="sm" onClick={resetPreferences}>
                <RefreshIcon className="h-4 w-4" />
                Restablecer preferencias
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
