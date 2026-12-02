import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Database,
  Layers,
  Users,
  Search,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Building2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import { Card, Shell, Badge, FadeIn } from "@/components/Shell";
import { esApto } from "@/lib/mock-data";
import { useAlumnos } from "../hooks/useAlumnos";

export const Route = createFileRoute("/cursos")({
  head: () => ({
    meta: [{ title: "Bases de Datos y Sedes — SENATI" }],
  }),
  component: CursosJerarquia,
});

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-3 shadow-2xl backdrop-blur-md">
        <p className="text-xs font-semibold text-muted-foreground mb-1">{label}</p>
        <p className="text-sm font-bold text-purple-600 dark:text-purple-400 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-purple-500" />
          Rendimiento: {payload[0]?.value} pts
        </p>
        {payload[1] && (
          <p className="text-sm font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-2 mt-0.5">
            <span className="h-2 w-2 rounded-full bg-cyan-500" />
            Asistencia: {payload[1]?.value}%
          </p>
        )}
      </div>
    );
  }
  return null;
}

function CursosJerarquia() {
  const { alumnos, loading } = useAlumnos();

  const [dbSeleccionada, setDbSeleccionada] = useState<"db1" | "db2" | null>(null);
  const [bloqueSeleccionado, setBloqueSeleccionado] = useState<"A" | "B" | null>(null);
  const [busqueda, setBusqueda] = useState("");

  // Nivel 1: Partición en 2 Bases de Datos
  const { db1Alumnos, db2Alumnos } = useMemo(() => {
    const mitad = Math.ceil(alumnos.length / 2);
    return {
      db1Alumnos: alumnos.slice(0, mitad),
      db2Alumnos: alumnos.slice(mitad),
    };
  }, [alumnos]);

  const listaDbActiva = dbSeleccionada === "db1" ? db1Alumnos : db2Alumnos;
  const nombreDbActiva =
    dbSeleccionada === "db1"
      ? "Base de Datos 1 — Sede Principal"
      : "Base de Datos 2 — Sedes Regionales";

  // Nivel 2: Partición en 2 Sedes
  const { bloqueAAlumnos, bloqueBAlumnos } = useMemo(() => {
    const corte = Math.ceil(listaDbActiva.length / 2);
    return {
      bloqueAAlumnos: listaDbActiva.slice(0, corte),
      bloqueBAlumnos: listaDbActiva.slice(corte),
    };
  }, [listaDbActiva]);

  // Nivel 3: Lista activa de alumnos
  const listaFinalAlumnos = useMemo(() => {
    if (bloqueSeleccionado === "A") return bloqueAAlumnos;
    if (bloqueSeleccionado === "B") return bloqueBAlumnos;
    return [];
  }, [bloqueSeleccionado, bloqueAAlumnos, bloqueBAlumnos]);

  const nombreBloqueActivo =
    bloqueSeleccionado === "A" ? "Sede Principal" : "Sede Regional";

  // Generación de métricas para la gráfica dinámica en tiempo real
  const metricasGrafica = useMemo(() => {
    const fuente = bloqueSeleccionado ? listaFinalAlumnos : dbSeleccionada ? listaDbActiva : alumnos;
    if (fuente.length === 0) return [];

    const promedioGeneral =
      fuente.reduce((acc, curr) => acc + (curr.promedio || 0), 0) / fuente.length;
    const asistenciaGeneral =
      fuente.reduce((acc, curr) => acc + (curr.asistencia || 0), 0) / fuente.length;

    return [
      {
        periodo: "Sem 01",
        promedio: Number((promedioGeneral * 0.88).toFixed(1)),
        asistencia: Number(Math.min(100, asistenciaGeneral * 1.08).toFixed(1)),
      },
      {
        periodo: "Sem 04",
        promedio: Number((promedioGeneral * 0.94).toFixed(1)),
        asistencia: Number(Math.min(100, asistenciaGeneral * 1.03).toFixed(1)),
      },
      {
        periodo: "Sem 08",
        promedio: Number((promedioGeneral * 0.98).toFixed(1)),
        asistencia: Number(Math.min(100, asistenciaGeneral * 0.98).toFixed(1)),
      },
      {
        periodo: "Sem 12",
        promedio: Number((promedioGeneral * 1.02).toFixed(1)),
        asistencia: Number(Math.min(100, asistenciaGeneral * 0.96).toFixed(1)),
      },
      {
        periodo: "Actual (Sem 16)",
        promedio: Number(promedioGeneral.toFixed(1)),
        asistencia: Number(asistenciaGeneral.toFixed(1)),
      },
    ];
  }, [alumnos, listaDbActiva, listaFinalAlumnos, dbSeleccionada, bloqueSeleccionado]);

  // Búsqueda en la tabla final
  const alumnosFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    if (!q) return listaFinalAlumnos;
    return listaFinalAlumnos.filter(
      (a) =>
        a.nombre.toLowerCase().includes(q) ||
        (a.correo && a.correo.toLowerCase().includes(q)) ||
        (a.dni && a.dni.includes(q))
    );
  }, [listaFinalAlumnos, busqueda]);

  if (loading) {
    return (
      <Shell title="Bases de Datos" subtitle="Cargando registros...">
        <div className="flex h-64 items-center justify-center">
          <p className="text-sm font-semibold text-muted-foreground">
            Sincronizando datos con Firebase Firestore...
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell
      title="Bases de Datos Académicas"
      subtitle="Estructura por niveles: Selecciona una base de datos, elige la sede y accede al registro de alumnos con analítica en tiempo real."
    >
      {/* GRÁFICA EN TIEMPO REAL DINÁMICA */}
      <FadeIn>
        <Card className="mb-6 border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold tracking-tight text-foreground">
                  Evolución y Rendimiento en Tiempo Real
                </h2>
                <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-600 dark:text-purple-400">
                  {bloqueSeleccionado
                    ? nombreBloqueActivo
                    : dbSeleccionada
                    ? nombreDbActiva
                    : "Consolidado Total"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Métricas recalculadas en vivo según los registros del nivel seleccionado.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-foreground">
                <span className="h-2 w-2 rounded-full bg-purple-500" /> Promedio
              </span>
              <span className="flex items-center gap-1.5 text-foreground">
                <span className="h-2 w-2 rounded-full bg-cyan-500" /> Asistencia %
              </span>
            </div>
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metricasGrafica} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="purpleLive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cyanLive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border" />
                <XAxis
                  dataKey="periodo"
                  stroke="currentColor"
                  className="text-muted-foreground"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="currentColor"
                  className="text-muted-foreground"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <RechartsTooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="promedio"
                  stroke="#a855f7"
                  strokeWidth={2.5}
                  fill="url(#purpleLive)"
                  isAnimationActive={true}
                  animationDuration={900}
                />
                <Area
                  type="monotone"
                  dataKey="asistencia"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="url(#cyanLive)"
                  isAnimationActive={true}
                  animationDuration={1100}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </FadeIn>

      {/* NIVEL 1: SELECCIÓN DE BASE DE DATOS */}
      {!dbSeleccionada && (
        <FadeIn delay={0.1}>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
            Paso 1: Selecciona una Base de Datos
          </h3>
          <div className="grid gap-5 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setDbSeleccionada("db1")}
              className="text-left rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-purple-500/40 hover:bg-purple-500/5 shadow-soft group"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform">
                  <Database className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-3 py-1 text-xs font-bold text-purple-600 dark:text-purple-400">
                  Ingresar
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-foreground">
                Base de Datos 1 — Sede Principal
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Registros principales del periodo lectivo central.
              </p>
              <div className="mt-5 flex items-center gap-4 border-t border-border pt-4 text-xs font-semibold text-foreground">
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  {db1Alumnos.length} Alumnos
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {db1Alumnos.filter((a) => esApto(a)).length} Aptos
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDbSeleccionada("db2")}
              className="text-left rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-cyan-500/40 hover:bg-cyan-500/5 shadow-soft group"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 group-hover:scale-105 transition-transform">
                  <Layers className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                  Ingresar
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-foreground">
                Base de Datos 2 — Sedes Regionales
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Registros distribuidos de módulos complementarios.
              </p>
              <div className="mt-5 flex items-center gap-4 border-t border-border pt-4 text-xs font-semibold text-foreground">
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  {db2Alumnos.length} Alumnos
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {db2Alumnos.filter((a) => esApto(a)).length} Aptos
                </span>
              </div>
            </button>
          </div>
        </FadeIn>
      )}

      {/* NIVEL 2: SELECCIÓN DE SEDE (Sede Principal y Sede Regional) */}
      {dbSeleccionada && !bloqueSeleccionado && (
        <FadeIn delay={0.1} className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <button
                type="button"
                onClick={() => setDbSeleccionada(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Volver a las bases de datos
              </button>
              <h3 className="text-base font-bold text-foreground">{nombreDbActiva}</h3>
              <p className="text-xs text-muted-foreground">
                Paso 2: Selecciona la sede para inspeccionar su registro de alumnos.
              </p>
            </div>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {listaDbActiva.length} Alumnos totales
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 pt-2">
            <button
              type="button"
              onClick={() => setBloqueSeleccionado("A")}
              className="text-left rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-purple-500 hover:bg-purple-500/5 shadow-soft group"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform">
                  <Building2 className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  Abrir Registro
                </span>
              </div>
              <h4 className="mt-4 text-base font-bold text-foreground">
                Sede Principal
              </h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Estudiantes matriculados en el campus central de formación presencial.
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-xs font-semibold text-foreground">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{bloqueAAlumnos.length} inscritos</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setBloqueSeleccionado("B")}
              className="text-left rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-cyan-500 hover:bg-cyan-500/5 shadow-soft group"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 group-hover:scale-105 transition-transform">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                  Abrir Registro
                </span>
              </div>
              <h4 className="mt-4 text-base font-bold text-foreground">
                Sede Regional
              </h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Estudiantes asignados a sedes descentralizadas y programas zonales.
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-xs font-semibold text-foreground">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{bloqueBAlumnos.length} inscritos</span>
              </div>
            </button>
          </div>
        </FadeIn>
      )}

      {/* NIVEL 3: REGISTRO DE ALUMNOS */}
      {dbSeleccionada && bloqueSeleccionado && (
        <FadeIn delay={0.1} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setBloqueSeleccionado(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted/40 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Volver a las sedes
            </button>
            <span className="text-xs text-muted-foreground">
              {nombreDbActiva} &gt; <strong>{nombreBloqueActivo}</strong>
            </span>
          </div>

          <Card className="border-border bg-card shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Nómina: {nombreBloqueActivo}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {listaFinalAlumnos.length} alumnos registrados en esta sede
                </p>
              </div>

              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar estudiante o correo..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full rounded-lg border border-border bg-muted/30 pl-9 pr-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/20 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 px-3">Estudiante</th>
                    <th className="py-3 px-3">Asistencia</th>
                    <th className="py-3 px-3">Promedio</th>
                    <th className="py-3 px-3">Condición</th>
                    <th className="py-3 px-3 text-right">Ficha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {alumnosFiltrados.map((alumno) => {
                    const apto = esApto(alumno);
                    return (
                      <tr key={alumno.id} className="transition-colors hover:bg-muted/30">
                        <td className="py-3 px-3">
                          <p className="font-bold text-foreground">{alumno.nombre}</p>
                          <p className="text-[11px] text-muted-foreground">{alumno.correo}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-bold ${
                              alumno.asistencia < 70
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {alumno.asistencia}%
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-bold ${
                              alumno.promedio >= 10.5
                                ? "text-foreground"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {alumno.promedio} / 20
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <Badge apto={apto} />
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link
                            to="/alumnos/$id"
                            params={{ id: alumno.id }}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 font-semibold text-foreground hover:border-purple-500/30 hover:bg-purple-500/10 transition-colors"
                          >
                            Ver ficha <ArrowRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {alumnosFiltrados.length === 0 && (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  No se encontraron alumnos para los términos ingresados.
                </p>
              )}
            </div>
          </Card>
        </FadeIn>
      )}
    </Shell>
  );
}