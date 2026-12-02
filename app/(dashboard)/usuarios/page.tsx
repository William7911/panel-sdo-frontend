"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  TrashIcon,
} from "@/components/icons";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { api, errorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import { roleLabels, roleTones } from "@/lib/labels";
import type { SdoCollection, User, UserRole } from "@/lib/types";

const PAGE_SIZE = 10;

type Notice = { tone: "success" | "error"; text: string };

export default function UsuariosPage() {
  const { user: currentUser } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SdoCollection<User> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user" as UserRole,
  });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<User | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = searchInput.trim();
      if (nextSearch !== search) {
        setLoading(true);
        setSearch(nextSearch);
      }
      if (page !== 1) {
        setLoading(true);
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, search, page]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const reload = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (search) params.set("search", search);

    api
      .get<SdoCollection<User>>(`/users?${params.toString()}`)
      .then((response) => {
        if (!active) return;
        setData(response);
        setError("");
      })
      .catch((loadError) => {
        if (active) setError(errorMessage(loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin, page, search, reloadToken]);

  const patchUser = async (
    id: string,
    payload: Record<string, unknown>,
    successText: string,
  ) => {
    setBusyId(id);
    try {
      await api.patch(`/users/${id}`, payload);
      setNotice({ tone: "success", text: successText });
      reload();
    } catch (patchError) {
      setNotice({ tone: "error", text: errorMessage(patchError) });
    } finally {
      setBusyId(null);
    }
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await api.post("/users", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      setCreateOpen(false);
      setForm({ name: "", email: "", password: "", role: "user" });
      setNotice({ tone: "success", text: "Usuario creado correctamente" });
      reload();
    } catch (createError) {
      setFormError(errorMessage(createError));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.delete(`/users/${deleting.id}`);
      setDeleting(null);
      setNotice({ tone: "success", text: "Usuario eliminado" });
      reload();
    } catch (deleteError) {
      setDeleting(null);
      setNotice({ tone: "error", text: errorMessage(deleteError) });
    } finally {
      setDeletingBusy(false);
    }
  };

  if (!isAdmin) {
    return (
      <div>
        <PageHeader title="Usuarios" />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <ShieldIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Acceso restringido
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Solo los administradores pueden gestionar usuarios.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const meta = data?.meta;
  const users = data?.data ?? [];

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description="Administra roles, accesos y estado de las cuentas."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="h-4 w-4" />
            Nuevo usuario
          </Button>
        }
      />

      {notice ? (
        <div
          className={
            notice.tone === "success"
              ? "mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }
        >
          {notice.tone === "success" ? (
            <CheckIcon className="h-4 w-4" />
          ) : (
            <AlertIcon className="h-4 w-4" />
          )}
          {notice.text}
        </div>
      ) : null}

      <Card className="mb-4 p-4">
        <Input
          placeholder="Buscar por nombre o correo…"
          icon={<SearchIcon className="h-4 w-4" />}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
      </Card>

      {error ? (
        <Card className="mb-4 border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10">
          <div className="flex items-center gap-3 p-4 text-sm text-rose-700 dark:text-rose-300">
            <AlertIcon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{error}</span>
            <Button variant="secondary" size="sm" onClick={reload}>
              Reintentar
            </Button>
          </div>
        </Card>
      ) : null}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800 dark:text-slate-500">
                <th className="px-5 py-3 font-medium">Usuario</th>
                <th className="px-5 py-3 font-medium">Rol</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium">Último acceso</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0
                ? Array.from({ length: 4 }).map((_, index) => (
                    <tr key={index} className="border-b border-slate-50 dark:border-slate-800/60">
                      <td colSpan={5} className="px-5 py-4">
                        <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      </td>
                    </tr>
                  ))
                : users.map((user) => {
                    const isSelf = user.id === currentUser?.id;
                    return (
                      <tr
                        key={user.id}
                        className="border-b border-slate-50 last:border-0 dark:border-slate-800/60"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={user.name} size="sm" />
                            <div>
                              <p className="font-medium text-slate-900 dark:text-slate-100">
                                {user.name}
                                {isSelf ? (
                                  <span className="ml-2 text-xs font-normal text-slate-400">
                                    (tú)
                                  </span>
                                ) : null}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-40">
                              <Select
                                aria-label={`Rol de ${user.name}`}
                                value={user.role}
                                disabled={busyId === user.id || isSelf}
                                onChange={(event) =>
                                  void patchUser(
                                    user.id,
                                    { role: event.target.value as UserRole },
                                    `Rol de ${user.name} actualizado`,
                                  )
                                }
                              >
                                <option value="admin">Administrador</option>
                                <option value="user">Usuario</option>
                              </Select>
                            </div>
                            <Badge tone={roleTones[user.role]} className="hidden sm:inline-flex">
                              {roleLabels[user.role]}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={user.active}
                              aria-label={`${user.active ? "Desactivar" : "Activar"} a ${user.name}`}
                              disabled={busyId === user.id || isSelf}
                              onClick={() =>
                                void patchUser(
                                  user.id,
                                  { active: !user.active },
                                  `Cuenta de ${user.name} ${user.active ? "desactivada" : "activada"}`,
                                )
                              }
                              className={cn(
                                "relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                                user.active ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700",
                              )}
                            >
                              <span
                                className={cn(
                                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                                  user.active ? "left-4" : "left-0.5",
                                )}
                              />
                            </button>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {user.active ? "Activo" : "Inactivo"}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                          {formatDateTime(user.lastLoginAt)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end">
                            {isSelf ? (
                              <span className="text-xs text-slate-400 dark:text-slate-500">
                                Tu cuenta
                              </span>
                            ) : (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleting(user)}
                                aria-label={`Eliminar ${user.name}`}
                                title="Eliminar usuario"
                                className="hover:text-rose-600 dark:hover:text-rose-400"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Página {meta?.page ?? 1} de {meta?.totalPages ?? 1} ·{" "}
            {meta?.total ?? 0} usuarios
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLoading(true);
                setPage((current) => Math.max(1, current - 1));
              }}
              disabled={loading || !meta || meta.page <= 1}
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Anterior
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLoading(true);
                setPage((current) => current + 1);
              }}
              disabled={loading || !meta || meta.page >= meta.totalPages}
            >
              Siguiente
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nuevo usuario"
        description="Crea una cuenta y asigna su rol inicial."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="user-form" loading={saving}>
              Crear usuario
            </Button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleCreate} className="space-y-4">
          {formError ? (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          ) : null}

          <Input
            label="Nombre"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Nombre completo"
            required
            minLength={2}
          />
          <Input
            label="Correo"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="persona@empresa.com"
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Contraseña"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Mínimo 8 caracteres"
              required
              minLength={8}
            />
            <Select
              label="Rol"
              value={form.role}
              onChange={(event) =>
                setForm({ ...form, role: event.target.value as UserRole })
              }
            >
              <option value="user">Usuario</option>
              <option value="admin">Administrador</option>
            </Select>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Eliminar usuario"
        description="Esta acción no se puede deshacer."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmDelete} loading={deletingBusy}>
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          ¿Seguro que quieres eliminar la cuenta de{" "}
          <strong className="text-slate-900 dark:text-slate-100">
            {deleting?.name}
          </strong>
          ?
        </p>
      </Modal>
    </div>
  );
}
