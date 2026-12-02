"use client";

import { useState, type FormEvent } from "react";
import { AlertIcon, CheckIcon, KeyIcon, MailIcon, ShieldIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatDateTime } from "@/lib/format";
import { roleLabels, roleTones } from "@/lib/labels";
import type { SdoResponse, User } from "@/lib/types";

type Notice = { tone: "success" | "error"; text: string };

export default function PerfilPage() {
  const { user, setUser } = useAuth();

  const [draft, setDraft] = useState<{ name: string; email: string } | null>(null);
  const profile = draft ?? { name: user?.name ?? "", email: user?.email ?? "" };
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice | null>(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<Notice | null>(null);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileBusy(true);
    setProfileNotice(null);
    try {
      const response = await api.patch<SdoResponse<{ user: User }>>("/auth/me", {
        name: profile.name.trim(),
        email: profile.email.trim(),
      });
      setUser(response.data.user);
      setDraft(null);
      setProfileNotice({ tone: "success", text: "Perfil actualizado correctamente" });
    } catch (saveError) {
      setProfileNotice({ tone: "error", text: errorMessage(saveError) });
    } finally {
      setProfileBusy(false);
    }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordNotice(null);
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordNotice({ tone: "error", text: "Las contraseñas no coinciden" });
      return;
    }
    setPasswordBusy(true);
    try {
      await api.post("/auth/me/password", passwords);
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordNotice({ tone: "success", text: "Contraseña actualizada" });
    } catch (passwordError) {
      setPasswordNotice({ tone: "error", text: errorMessage(passwordError) });
    } finally {
      setPasswordBusy(false);
    }
  };

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Mi perfil"
        description="Actualiza tus datos personales y tu contraseña."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="h-fit">
          <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
            <Avatar name={user.name} size="lg" />
            <div>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            </div>
            <Badge tone={roleTones[user.role]}>
              <ShieldIcon className="h-3 w-3" />
              {roleLabels[user.role]}
            </Badge>

            <dl className="mt-2 w-full space-y-3 border-t border-slate-100 pt-4 text-left text-sm dark:border-slate-800">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Miembro desde</dt>
                <dd className="font-medium text-slate-700 dark:text-slate-200">
                  {formatDate(user.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Último acceso</dt>
                <dd className="font-medium text-slate-700 dark:text-slate-200">
                  {formatDateTime(user.lastLoginAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Estado</dt>
                <dd>
                  <Badge tone={user.active ? "emerald" : "rose"}>
                    {user.active ? "Activo" : "Inactivo"}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader
              title="Datos personales"
              description="Tu nombre y correo de acceso."
            />
            <CardContent>
              <form onSubmit={saveProfile} className="space-y-4">
                {profileNotice ? (
                  <div
                    className={
                      profileNotice.tone === "success"
                        ? "flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    }
                  >
                    {profileNotice.tone === "success" ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : (
                      <AlertIcon className="h-4 w-4" />
                    )}
                    {profileNotice.text}
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nombre"
                    value={profile.name}
                    onChange={(event) =>
                      setDraft({ ...profile, name: event.target.value })
                    }
                    required
                    minLength={2}
                  />
                  <Input
                    label="Correo"
                    type="email"
                    icon={<MailIcon className="h-4 w-4" />}
                    value={profile.email}
                    onChange={(event) =>
                      setDraft({ ...profile, email: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" loading={profileBusy}>
                    Guardar cambios
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Seguridad"
              description="Cambia tu contraseña de acceso."
            />
            <CardContent>
              <form onSubmit={changePassword} className="space-y-4">
                {passwordNotice ? (
                  <div
                    className={
                      passwordNotice.tone === "success"
                        ? "flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    }
                  >
                    {passwordNotice.tone === "success" ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : (
                      <AlertIcon className="h-4 w-4" />
                    )}
                    {passwordNotice.text}
                  </div>
                ) : null}

                <Input
                  label="Contraseña actual"
                  type="password"
                  autoComplete="current-password"
                  icon={<KeyIcon className="h-4 w-4" />}
                  value={passwords.currentPassword}
                  onChange={(event) =>
                    setPasswords({ ...passwords, currentPassword: event.target.value })
                  }
                  required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nueva contraseña"
                    type="password"
                    autoComplete="new-password"
                    value={passwords.newPassword}
                    onChange={(event) =>
                      setPasswords({ ...passwords, newPassword: event.target.value })
                    }
                    hint="Mínimo 8 caracteres"
                    required
                    minLength={8}
                  />
                  <Input
                    label="Confirmar contraseña"
                    type="password"
                    autoComplete="new-password"
                    value={passwords.confirmPassword}
                    onChange={(event) =>
                      setPasswords({ ...passwords, confirmPassword: event.target.value })
                    }
                    required
                    minLength={8}
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" loading={passwordBusy}>
                    Actualizar contraseña
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
