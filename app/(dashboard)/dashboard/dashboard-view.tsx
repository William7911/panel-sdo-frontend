"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ComponentType, type SVGProps } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { BarList } from "@/components/charts/bar-list";
import { DonutChart } from "@/components/charts/donut-chart";
import {
  ActivityIcon,
  AlertIcon,
  ArrowUpRightIcon,
  CreditCardIcon,
  RefreshIcon,
  SparklesIcon,
  UserPlusIcon,
  UsersIcon,
} from "@/components/icons";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { api, errorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatCurrency, formatDate, percent, timeAgo } from "@/lib/format";
import { planLabels, planTones, statusLabels, statusTones } from "@/lib/labels";
import type { DashboardSummary, SdoResponse } from "@/lib/types";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  icon: IconComponent;
  accent: string;
}) {
  return (
    <Card className="animate-fade-in p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            accent,
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-32 animate-pulse bg-slate-100/60 dark:bg-slate-800/40" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="h-80 animate-pulse bg-slate-100/60 dark:bg-slate-800/40 xl:col-span-2" />
        <Card className="h-80 animate-pulse bg-slate-100/60 dark:bg-slate-800/40" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get<SdoResponse<DashboardSummary>>("/dashboard/summary")
      .then((response) => {
        if (!active) return;
        setSummary(response.data);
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
  }, [reloadToken]);

  const reload = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadToken((token) => token + 1);
  }, []);

  const firstName = user?.name.split(" ")[0] ?? "";

  return (
    <div>
      <PageHeader
        title={`Hola, ${firstName}`}
        description="Este es el estado actual de tu negocio y la actividad reciente."
        action={
          <Button variant="secondary" size="sm" onClick={reload} loading={loading}>
            {loading ? null : <RefreshIcon className="h-4 w-4" />}
            Actualizar
          </Button>
        }
      />

      {error ? (
        <Card className="mb-4 border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10">
          <CardContent className="flex items-center gap-3 text-sm text-rose-700 dark:text-rose-300">
            <AlertIcon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{error}</span>
            <Button variant="secondary" size="sm" onClick={reload}>
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!summary && loading ? <DashboardSkeleton /> : null}

      {summary ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Clientes totales"
              value={String(summary.kpis.totalCustomers)}
              hint={`${summary.kpis.activeRate}% de la cartera está activa`}
              icon={UsersIcon}
              accent="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
            />
            <KpiCard
              label="Clientes activos"
              value={String(summary.kpis.activeCustomers)}
              hint={`${summary.kpis.newThisMonth} altas nuevas este mes`}
              icon={UserPlusIcon}
              accent="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
            />
            <KpiCard
              label="MRR"
              value={formatCurrency(summary.kpis.mrr)}
              hint={`${percent(summary.kpis.mrrGrowth)} frente al mes anterior`}
              icon={CreditCardIcon}
              accent="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
            />
            <KpiCard
              label="Nuevos este mes"
              value={String(summary.kpis.newThisMonth)}
              hint={`${summary.kpis.newPreviousMonth} el mes anterior`}
              icon={SparklesIcon}
              accent="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader
                title="Ingresos recurrentes"
                description="MRR acumulado de los últimos 6 meses"
                action={
                  <Badge tone={summary.kpis.mrrGrowth >= 0 ? "emerald" : "rose"}>
                    <ArrowUpRightIcon className="h-3 w-3" />
                    {percent(summary.kpis.mrrGrowth)}
                  </Badge>
                }
              />
              <CardContent>
                <AreaChart data={summary.revenueSeries} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title="Distribución por plan"
                description="Clientes y MRR por plan"
              />
              <CardContent>
                <DonutChart
                  data={summary.planDistribution.map((entry) => ({
                    label: planLabels[entry.plan],
                    value: entry.count,
                    color:
                      entry.plan === "free"
                        ? "#94a3b8"
                        : entry.plan === "pro"
                          ? "#6366f1"
                          : "#8b5cf6",
                  }))}
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader
                title="Últimos clientes"
                description="Altas más recientes de la cartera"
                action={
                  <Link
                    href="/clientes"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                  >
                    Ver todos
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800 dark:text-slate-500">
                      <th className="px-5 py-2.5 font-medium">Cliente</th>
                      <th className="px-5 py-2.5 font-medium">Plan</th>
                      <th className="px-5 py-2.5 font-medium">Estado</th>
                      <th className="px-5 py-2.5 text-right font-medium">MRR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.latestCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="border-b border-slate-50 last:border-0 dark:border-slate-800/60"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={customer.name} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                                {customer.name}
                              </p>
                              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {customer.company}
                              </p>
                            </div>
                          </div>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader
                  title="Estado de la cartera"
                  description="Clientes por estado"
                />
                <CardContent>
                  <BarList
                    items={summary.statusDistribution.map((entry) => ({
                      label: statusLabels[entry.status],
                      value: entry.count,
                      color:
                        entry.status === "active"
                          ? "bg-emerald-500"
                          : entry.status === "pending"
                            ? "bg-amber-500"
                            : "bg-slate-400",
                    }))}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader
                  title="Top clientes"
                  description="Mayor MRR activo"
                />
                <CardContent className="space-y-3">
                  {summary.topCustomers.map((customer, index) => (
                    <div
                      key={customer.id}
                      className="flex items-center gap-3"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {customer.company}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {planLabels[customer.plan]}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {formatCurrency(customer.mrr)}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>

          <Card>
            <CardHeader
              title="Actividad reciente"
              description="Últimos movimientos registrados en el panel"
              action={<ActivityIcon className="h-4 w-4 text-slate-400" />}
            />
            <CardContent>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {summary.activity.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {entry.type === "auth" ? (
                        <ShieldMini />
                      ) : entry.type === "customer" ? (
                        <UsersIcon className="h-4 w-4" />
                      ) : (
                        <UserPlusIcon className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-700 dark:text-slate-200">
                        {entry.message}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.actor} · {timeAgo(entry.at)}
                      </p>
                    </div>
                    <span className="hidden text-xs text-slate-400 dark:text-slate-500 sm:block">
                      {formatDate(entry.at)}
                    </span>
                  </li>
                ))}
                {summary.activity.length === 0 ? (
                  <li className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    Todavía no hay actividad registrada.
                  </li>
                ) : null}
              </ul>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {!summary && !loading && !error ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500 dark:text-slate-400">
            <Spinner /> Cargando métricas…
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function ShieldMini() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6Z" />
    </svg>
  );
}
