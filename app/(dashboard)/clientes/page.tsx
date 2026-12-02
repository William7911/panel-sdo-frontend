"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertIcon,
  BuildingIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { planLabels, planTones, statusLabels, statusTones } from "@/lib/labels";
import type {
  Customer,
  CustomerPlan,
  CustomerStatus,
  SdoCollection,
} from "@/lib/types";

const PAGE_SIZE = 8;

interface CustomerFormState {
  name: string;
  email: string;
  company: string;
  plan: CustomerPlan;
  status: CustomerStatus;
  mrr: string;
}

const EMPTY_FORM: CustomerFormState = {
  name: "",
  email: "",
  company: "",
  plan: "pro",
  status: "pending",
  mrr: "0",
};

type Notice = { tone: "success" | "error"; text: string };

export default function ClientesPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [plan, setPlan] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<SdoCollection<Customer> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<Customer | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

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
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
      sort: "createdAt",
      order: "desc",
    });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (plan) params.set("plan", plan);

    api
      .get<SdoCollection<Customer>>(`/customers?${params.toString()}`)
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
  }, [page, search, status, plan, reloadToken]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setForm({
      name: customer.name,
      email: customer.email,
      company: customer.company,
      plan: customer.plan,
      status: customer.status,
      mrr: String(customer.mrr),
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      plan: form.plan,
      status: form.status,
      mrr: Number(form.mrr) || 0,
    };

    try {
      if (editing) {
        await api.patch(`/customers/${editing.id}`, payload);
      } else {
        await api.post("/customers", payload);
      }
      setModalOpen(false);
      setNotice({
        tone: "success",
        text: editing ? "Cliente actualizado correctamente" : "Cliente creado correctamente",
      });
      reload();
    } catch (submitError) {
      setFormError(errorMessage(submitError));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.delete(`/customers/${deleting.id}`);
      const wasLastOnPage = data?.data.length === 1 && page > 1;
      setDeleting(null);
      setNotice({ tone: "success", text: "Cliente eliminado" });
      if (wasLastOnPage) {
        setLoading(true);
        setPage((current) => current - 1);
      } else {
        reload();
      }
    } catch (deleteError) {
      setDeleting(null);
      setNotice({ tone: "error", text: errorMessage(deleteError) });
    } finally {
      setDeletingBusy(false);
    }
  };

  const meta = data?.meta;
  const customers = data?.data ?? [];

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Busca, filtra y administra la cartera de clientes."
        action={
          <Button onClick={openCreate}>
            <PlusIcon className="h-4 w-4" />
            Nuevo cliente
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
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <Input
            placeholder="Buscar por nombre, correo o empresa…"
            icon={<SearchIcon className="h-4 w-4" />}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <Select
            aria-label="Filtrar por estado"
            value={status}
            onChange={(event) => {
              setLoading(true);
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="pending">Pendientes</option>
            <option value="inactive">Inactivos</option>
          </Select>
          <Select
            aria-label="Filtrar por plan"
            value={plan}
            onChange={(event) => {
              setLoading(true);
              setPlan(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos los planes</option>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="enterprise">Enterprise</option>
          </Select>
        </div>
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
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800 dark:text-slate-500">
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Empresa</th>
                <th className="px-5 py-3 font-medium">Plan</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">MRR</th>
                <th className="px-5 py-3 font-medium">Alta</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading && customers.length === 0
                ? Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="border-b border-slate-50 dark:border-slate-800/60">
                      <td colSpan={7} className="px-5 py-4">
                        <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      </td>
                    </tr>
                  ))
                : customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/30"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {customer.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {customer.email}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <BuildingIcon className="h-3.5 w-3.5 text-slate-400" />
                          {customer.company}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={planTones[customer.plan]}>
                          {planLabels[customer.plan]}
                        </Badge>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={statusTones[customer.status]}>
                          {statusLabels[customer.status]}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-slate-700 dark:text-slate-200">
                        {formatCurrency(customer.mrr)}
                      </td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(customer)}
                            aria-label={`Editar ${customer.name}`}
                            title="Editar"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleting(customer)}
                            aria-label={`Eliminar ${customer.name}`}
                            title="Eliminar"
                            className="hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!loading && customers.length === 0 && !error ? (
          <div className="p-5">
            <EmptyState
              icon={<UsersIcon className="h-5 w-5" />}
              title="No hay clientes que coincidan"
              description="Prueba con otros filtros o crea un cliente nuevo."
              action={
                <Button size="sm" onClick={openCreate}>
                  <PlusIcon className="h-4 w-4" />
                  Nuevo cliente
                </Button>
              }
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Página {meta?.page ?? 1} de {meta?.totalPages ?? 1} ·{" "}
            {meta?.total ?? 0} clientes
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar cliente" : "Nuevo cliente"}
        description={
          editing
            ? "Actualiza los datos del cliente seleccionado."
            : "Registra un cliente en la cartera."
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="customer-form" loading={saving}>
              {editing ? "Guardar cambios" : "Crear cliente"}
            </Button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nombre"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Lucía Fernández"
              required
              minLength={2}
            />
            <Input
              label="Correo"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="lucia@empresa.com"
              required
            />
          </div>

          <Input
            label="Empresa"
            value={form.company}
            onChange={(event) => setForm({ ...form, company: event.target.value })}
            placeholder="Nortech"
            required
            minLength={2}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Plan"
              value={form.plan}
              onChange={(event) =>
                setForm({ ...form, plan: event.target.value as CustomerPlan })
              }
            >
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </Select>
            <Select
              label="Estado"
              value={form.status}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value as CustomerStatus })
              }
            >
              <option value="active">Activo</option>
              <option value="pending">Pendiente</option>
              <option value="inactive">Inactivo</option>
            </Select>
            <Input
              label="MRR (€)"
              type="number"
              min={0}
              step={10}
              value={form.mrr}
              onChange={(event) => setForm({ ...form, mrr: event.target.value })}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Eliminar cliente"
        description="Esta acción no se puede deshacer."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              loading={deletingBusy}
            >
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          ¿Seguro que quieres eliminar a{" "}
          <strong className="text-slate-900 dark:text-slate-100">
            {deleting?.name}
          </strong>{" "}
          de {deleting?.company}?
        </p>
      </Modal>
    </div>
  );
}
