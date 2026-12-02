import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, Card, Shell, FadeIn } from "@/components/Shell";
import { esApto } from "@/lib/mock-data";
import { useAlumnos } from "../hooks/useAlumnos";

export const Route = createFileRoute("/alumnos/$id")({
  head: () => ({
    meta: [
      { title: "Detalle de Alumno — SENATI Gestión Docente" },
      {
        name: "description",
        content: "Ficha académica del alumno: notas por curso, historial de asistencia y aptitud para examen.",
      },
      { property: "og:title", content: "Detalle de Alumno — SENATI Gestión Docente" },
      { property: "og:description", content: "Detalle académico de solo lectura." },
    ],
  }),
  component: Detalle,
});

function Detalle() {
  const { id } = Route.useParams();
  const { alumnos, loading } = useAlumnos();

  if (loading) {
    return (
      <Shell title="Cargando..." subtitle="Obteniendo información del alumno">
        <div className="flex h-64 items-center justify-center">
          <p className="text-sm font-semibold text-muted-foreground">
            Cargando expediente desde Firestore...
          </p>
        </div>
      </Shell>
    );
  }

  const alumno = alumnos.find((a) => String(a.id) === String(id));

  if (!alumno) {
    return (
      <Shell title="Alumno no encontrado" subtitle="El ID consultado no existe en la base de datos.">
        <Link to="/alumnos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Volver a alumnos
        </Link>
      </Shell>
    );
  }

  const apto = esApto(alumno);

  const porCursoNotas = [...new Set((alumno.notas || []).map((n) => n.curso))].map((curso) => {
    const notas = (alumno.notas || []).filter((n) => n.curso === curso);
    return {
      curso: curso.length > 18 ? `${curso.slice(0, 18)}…` : curso,
      promedio: Number((notas.reduce((s, n) => s + n.nota, 0) / (notas.length || 1)).toFixed(1)),
    };
  });

  const evolucion = ["Unidad I", "Unidad II", "Unidad III", "Unidad IV"].map((u) => {
    const notas = (alumno.notas || []).filter((n) => n.unidad === u);
    const prom = notas.length ? notas.reduce((s, n) => s + n.nota, 0) / notas.length : 0;
    return { unidad: u.replace("Unidad ", "U"), nota: Number(prom.toFixed(1)) };
  });

  return (
    <Shell title={alumno.nombre} subtitle={`${alumno.curso} · Sección ${alumno.seccion} · DNI ${alumno.dni}`}>
      <Link 
        to="/alumnos" 
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
      >
        <ArrowLeft className="h-4 w-4" /> Volver a alumnos
      </Link>

      <div className="grid gap-4 md:grid-cols-3">
        <Card interactive className="border-border bg-card">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Promedio general</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">{alumno.promedio}</p>
        </Card>
        <Card interactive className="border-border bg-card">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Asistencia</p>
          <p className={`mt-1 text-3xl font-extrabold tracking-tight ${apto ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
            {alumno.asistencia}%
          </p>
        </Card>
        <Card interactive className="border-border bg-card">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Aptitud de examen</p>
          <div className="mt-2">
            <Badge apto={apto} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Regla: se requiere 80% de asistencia mínima.</p>
        </Card>
      </div>

      <FadeIn delay={0.1} className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card interactive className="border-border bg-card">
          <h2 className="text-sm font-bold tracking-tight text-foreground">Promedio por curso</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porCursoNotas}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border" />
                <XAxis 
                  dataKey="curso" 
                  tick={{ fontSize: 11 }} 
                  stroke="currentColor" 
                  className="text-muted-foreground" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  domain={[0, 20]} 
                  tick={{ fontSize: 11 }} 
                  stroke="currentColor" 
                  className="text-muted-foreground" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                  itemStyle={{ color: "hsl(var(--foreground))" }}
                  labelStyle={{ color: "hsl(var(--foreground))", marginBottom: 4, fontWeight: 600 }}
                />
                <Bar dataKey="promedio" fill="#a855f7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card interactive className="border-border bg-card">
          <h2 className="text-sm font-bold tracking-tight text-foreground">Asistencia por semana (%)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={alumno.historialAsistencia || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border" />
                <XAxis 
                  dataKey="semana" 
                  tick={{ fontSize: 11 }} 
                  stroke="currentColor" 
                  className="text-muted-foreground" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  domain={[0, 100]} 
                  tick={{ fontSize: 11 }} 
                  stroke="currentColor" 
                  className="text-muted-foreground" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                  itemStyle={{ color: "hsl(var(--foreground))" }}
                  labelStyle={{ color: "hsl(var(--foreground))", marginBottom: 4, fontWeight: 600 }}
                />
                <Bar dataKey="porcentaje" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card interactive className="border-border bg-card lg:col-span-2">
          <h2 className="text-sm font-bold tracking-tight text-foreground">Evolución de notas por unidad</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolucion}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border" />
                <XAxis 
                  dataKey="unidad" 
                  tick={{ fontSize: 11 }} 
                  stroke="currentColor" 
                  className="text-muted-foreground" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  domain={[0, 20]} 
                  tick={{ fontSize: 11 }} 
                  stroke="currentColor" 
                  className="text-muted-foreground" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                  itemStyle={{ color: "hsl(var(--foreground))" }}
                  labelStyle={{ color: "hsl(var(--foreground))", marginBottom: 4, fontWeight: 600 }}
                />
                <Line type="monotone" dataKey="nota" stroke="#a855f7" strokeWidth={3} dot={{ r: 4, fill: "#a855f7" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-border bg-card lg:col-span-2 overflow-x-auto">
          <h2 className="text-sm font-bold tracking-tight text-foreground">Notas registradas</h2>
          <table className="mt-4 w-full min-w-[520px] text-left">
            <thead>
              <tr className="border-b border-border bg-muted/20 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <th className="py-3 px-3">Curso</th>
                <th className="py-3 px-3">Unidad</th>
                <th className="py-3 px-3">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {(alumno.notas || []).map((n, i) => (
                <tr key={i} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-3 font-medium text-foreground">{n.curso}</td>
                  <td className="py-3 px-3 text-muted-foreground">{n.unidad}</td>
                  <td className={`py-3 px-3 font-bold ${n.nota >= 13 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                    {n.nota}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </FadeIn>
    </Shell>
  );
}