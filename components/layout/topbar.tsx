"use client";

import { usePathname } from "next/navigation";
import { MenuIcon, MoonIcon, SunIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { Avatar } from "@/components/ui/avatar";

const TITLES: Record<string, string> = {
  "/dashboard": "Resumen",
  "/clientes": "Clientes",
  "/usuarios": "Usuarios",
  "/perfil": "Mi perfil",
  "/ajustes": "Ajustes",
};

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const title = TITLES[pathname] ?? "Panel";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:hidden"
          aria-label="Abrir menú"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Panel
          </p>
          <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Cambiar tema"
          title="Cambiar tema"
        >
          {resolvedTheme === "dark" ? (
            <SunIcon className="h-5 w-5" />
          ) : (
            <MoonIcon className="h-5 w-5" />
          )}
        </button>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 dark:border-slate-700">
          <Avatar name={user?.name ?? "Invitado"} size="sm" />
          <div className="hidden leading-tight sm:block">
            <p className="max-w-[10rem] truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
              {user?.name}
            </p>
            <p className="max-w-[10rem] truncate text-[11px] text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
