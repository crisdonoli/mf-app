/** FOMC Members & Participants Directory — searchable roster + interactive Participant <-> Meeting (Transcript) network graph. */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { EChartsCoreOption } from "echarts";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Network,
  Pencil,
  RotateCcw,
  Search,
  Table2,
  Users,
} from "lucide-react";
import { EChartBox } from "../components/EChartBox";
import { ParticipantFixModal } from "../components/ParticipantFixModal";
import { useTheme } from "../context/ThemeContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { api } from "../lib/api";
import type {
  MembersDirectoryResponse,
  MembersGraphNode,
  MembersGraphResponse,
  ParticipantItem,
} from "../types/api";

const ROLE_LABELS: Record<string, string> = {
  member: "Member",
  president: "President",
  alternate_member: "Alternate Member",
  staff: "Staff",
  unknown: "Unknown",
};

const GRAPH_CATEGORIES = [
  { name: "Meeting (Transcript)", color: "#d97706" },
  { name: "Member", color: "#2563eb" },
  { name: "President", color: "#7c3aed" },
  { name: "Alternate Member", color: "#0891b2" },
  { name: "Staff", color: "#059669" },
  { name: "Unknown", color: "#64748b" },
];

function categoryIndexForNode(node: MembersGraphNode): number {
  if (node.kind === "meeting") return 0;
  switch (node.role_category) {
    case "member":
      return 1;
    case "president":
      return 2;
    case "alternate_member":
      return 3;
    case "staff":
      return 4;
    default:
      return 5;
  }
}

type SortField = "turns" | "name" | "id";
type ViewMode = "table" | "graph";
type GraphLayout = "force" | "circular";

export const MembersPage: React.FC = () => {
  const { dbVersionRevision, triggerRestore } = useWorkspace();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [data, setData] = useState<MembersDirectoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Directory filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortField>("turns");

  // Graph controls & data
  const [graphRoleFilter, setGraphRoleFilter] = useState<string>("president");
  const [yearFrom, setYearFrom] = useState<number>(2016);
  const [yearTo, setYearTo] = useState<number>(2020);
  const [onlySpeakers, setOnlySpeakers] = useState<boolean>(true);
  const [graphLayout, setGraphLayout] = useState<GraphLayout>("force");
  const [graphRepulsion, setGraphRepulsion] = useState<number>(260);
  const [graphEdgeLength, setGraphEdgeLength] = useState<number>(95);
  const [graphGravity, setGraphGravity] = useState<number>(0.08);
  const [graphFriction, setGraphFriction] = useState<number>(0.6);
  const [graphExpanded, setGraphExpanded] = useState<boolean>(false);
  const [graphHeight, setGraphHeight] = useState<number>(620);
  const [graphData, setGraphData] = useState<MembersGraphResponse | null>(null);
  const [loadingGraph, setLoadingGraph] = useState(false);
  const [graphError, setGraphError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<MembersGraphNode | null>(null);

  useEffect(() => {
    if (!graphExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGraphExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [graphExpanded]);

  // Correction modal
  const [fixModal, setFixModal] = useState<{
    open: boolean;
    participant: ParticipantItem | null;
  }>({ open: false, participant: null });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getMembers()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load members");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dbVersionRevision]);

  const loadGraph = useCallback(() => {
    let active = true;
    setLoadingGraph(true);
    setGraphError(null);
    api
      .getMembersGraph({
        year_from: yearFrom,
        year_to: yearTo,
        role_category: graphRoleFilter !== "all" ? graphRoleFilter : undefined,
        only_speakers: onlySpeakers,
        participant_query: search.trim() || undefined,
        max_edges: 1500,
      })
      .then((res) => {
        if (active) {
          setGraphData(res);
          setSelectedNode(null);
        }
      })
      .catch((err) => {
        if (active) setGraphError(err instanceof Error ? err.message : "Failed to load graph");
      })
      .finally(() => {
        if (active) setLoadingGraph(false);
      });
    return () => {
      active = false;
    };
  }, [yearFrom, yearTo, graphRoleFilter, onlySpeakers, search]);

  useEffect(() => {
    if (viewMode !== "graph") return;
    const timer = window.setTimeout(() => {
      loadGraph();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [viewMode, loadGraph, dbVersionRevision]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    const list = data.items.filter((p) => {
      if (roleFilter !== "all" && p.role_category !== roleFilter) return false;
      if (genderFilter !== "all") {
        const g = p.gender || "Unknown";
        if (g !== genderFilter) return false;
      }
      if (q) {
        const hay = [
          p.name_raw,
          p.board_member_name,
          p.name_norm,
          p.role,
          p.affiliation,
          p.institution,
          p.speaker_ids,
          String(p.participant_id),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name_raw.localeCompare(b.name_raw));
    }
    if (sortBy === "id") {
      return [...list].sort((a, b) => a.participant_id - b.participant_id);
    }
    return [...list].sort((a, b) => b.n_turns - a.n_turns || a.name_raw.localeCompare(b.name_raw));
  }, [data, search, roleFilter, genderFilter, sortBy]);

  const nodeById = useMemo(() => {
    const map = new Map<string, MembersGraphNode>();
    for (const n of graphData?.nodes || []) {
      map.set(n.id, n);
    }
    return map;
  }, [graphData]);

  const graphOption = useMemo<EChartsCoreOption>(() => {
    if (!graphData || graphData.nodes.length === 0) return {};
    const labelColor = isDark ? "#e4e4e7" : "#18181b";
    const edgeColor = isDark ? "rgba(161,161,170,0.28)" : "rgba(113,113,122,0.28)";

    const echartNodes = graphData.nodes.map((n) => {
      const cat = categoryIndexForNode(n);
      const isMeeting = n.kind === "meeting";
      const size = isMeeting
        ? Math.min(26, Math.max(10, 8 + Math.sqrt(n.participants_count || 1) * 2.2))
        : Math.min(30, Math.max(9, 8 + Math.log10((n.total_turns || 0) + 1) * 6.5));
      return {
        id: n.id,
        name: n.label,
        category: cat,
        symbol: isMeeting ? "diamond" : "circle",
        symbolSize: size,
        value: isMeeting ? n.participants_count || 0 : n.total_turns,
        label: {
          show: graphData.nodes.length <= 90 || size >= 18,
          fontSize: 10,
          color: labelColor,
        },
      };
    });

    const echartLinks = graphData.edges.map((e) => ({
      source: e.source,
      target: e.target,
      value: e.n_turns,
      lineStyle: {
        width: e.n_turns > 0 ? Math.min(3.5, 0.8 + Math.log10(e.n_turns + 1)) : 0.7,
        type: e.n_turns > 0 ? "solid" : "dashed",
        color: edgeColor,
      },
    }));

    return {
      backgroundColor: "transparent",
      tooltip: {
        trigger: "item",
        confine: true,
        formatter: (params: unknown) => {
          const p = params as {
            dataType?: string;
            data?: { id?: string; source?: string; target?: string; value?: number };
          };
          if (p.dataType === "edge" && p.data?.source && p.data?.target) {
            const src = nodeById.get(p.data.source);
            const tgt = nodeById.get(p.data.target);
            const turns = p.data.value ?? 0;
            return `<div style="font-size:12px;">
              <strong>${src?.label || p.data.source}</strong> → <strong>${tgt?.label || p.data.target}</strong><br/>
              ${turns > 0 ? `${turns.toLocaleString()} spoken turns` : "Attended (preamble only, 0 turns)"}
            </div>`;
          }
          const node = p.data?.id ? nodeById.get(p.data.id) : undefined;
          if (!node) return "";
          if (node.kind === "meeting") {
            return `<div style="font-size:12px;">
              <strong>Transcript ${node.meeting_date}</strong><br/>
              Participants shown: ${node.participants_count ?? 0}<br/>
              Total turns: ${(node.total_turns || 0).toLocaleString()}<br/>
              <span style="opacity:0.7">Click to inspect / open in Explorer</span>
            </div>`;
          }
          return `<div style="font-size:12px;">
            <strong>${node.label}</strong> (${ROLE_LABELS[node.role_category || "unknown"] || node.role_category})<br/>
            ${node.role ? `${node.role}<br/>` : ""}
            ${node.affiliation ? `${node.affiliation}<br/>` : ""}
            Meetings in range: ${node.meetings_count ?? 0} · Turns: ${(node.total_turns || 0).toLocaleString()}
          </div>`;
        },
      },
      legend: [
        {
          data: GRAPH_CATEGORIES.map((c) => c.name),
          top: 6,
          textStyle: { color: labelColor, fontSize: 11 },
        },
      ],
      series: [
        {
          type: "graph",
          layout: graphLayout,
          data: echartNodes,
          links: echartLinks,
          categories: GRAPH_CATEGORIES.map((c) => ({
            name: c.name,
            itemStyle: { color: c.color },
          })),
          roam: true,
          draggable: true,
          emphasis: {
            focus: "adjacency",
            lineStyle: { width: 3 },
          },
          force: {
            repulsion: graphRepulsion,
            edgeLength: [Math.round(graphEdgeLength * 0.6), Math.round(graphEdgeLength * 1.4)],
            gravity: graphGravity,
            friction: graphFriction,
          },
          circular: {
            rotateLabel: true,
          },
          lineStyle: {
            curveness: 0.12,
          },
        },
      ],
    };
  }, [
    graphData,
    graphLayout,
    graphRepulsion,
    graphEdgeLength,
    graphGravity,
    graphFriction,
    isDark,
    nodeById,
  ]);

  const handleGraphClick = useCallback(
    (params: Record<string, unknown>) => {
      const dataType = params.dataType as string | undefined;
      const d = params.data as { id?: string } | undefined;
      if (dataType === "node" && d?.id) {
        const node = nodeById.get(d.id) || null;
        setSelectedNode(node);
      }
    },
    [nodeById]
  );

  const openMeetingInExplorer = (meetingDate: string) => {
    triggerRestore({
      id: `member-graph-${meetingDate}`,
      kind: "document",
      label: `${meetingDate} · transcripts`,
      payload: { meeting_date: meetingDate, doc_type: "transcripts" },
      created_at: new Date().toISOString(),
    });
    navigate("/explorer");
  };

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setGraphRoleFilter("president");
    setGenderFilter("all");
    setSortBy("turns");
    setYearFrom(2016);
    setYearTo(2020);
    setOnlySpeakers(true);
    setGraphRepulsion(260);
    setGraphEdgeLength(95);
    setGraphGravity(0.08);
    setGraphFriction(0.6);
  };

  const committeeCount =
    (data?.role_categories.member || 0) +
    (data?.role_categories.president || 0) +
    (data?.role_categories.alternate_member || 0);

  return (
    <div className="space-y-5">
      {/* Header Panel */}
      <section className="panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-accent">
            <Users className="w-3.5 h-3.5" />
            FOMC Participants Roster (1976–2020)
          </div>
          <h1 className="text-2xl font-semibold text-ink tracking-tight">
            Members &amp; Participants Directory
          </h1>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Browse FOMC committee members, Federal Reserve Bank presidents, and staff with their
            roles, gender, affiliations, and speaker turns, or explore the{" "}
            <strong className="text-ink">Participation Network Graph</strong> connecting members to
            FOMC meeting transcripts.
          </p>
        </div>

        {/* View Switcher + Summary KPI Strip */}
        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
          <div className="inline-flex rounded-sm border border-border bg-canvas p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-sm transition-colors ${
                viewMode === "table"
                  ? "bg-surface text-ink font-semibold border border-border shadow-xs"
                  : "text-muted hover:text-ink border border-transparent"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Directory Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("graph")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-sm transition-colors ${
                viewMode === "graph"
                  ? "bg-surface text-ink font-semibold border border-border shadow-xs"
                  : "text-muted hover:text-ink border border-transparent"
              }`}
            >
              <Network className="w-3.5 h-3.5 text-accent" />
              Network Graph
            </button>
          </div>

          {data && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2 rounded-sm border border-border bg-canvas min-w-[84px]">
                <div className="text-[10px] font-mono uppercase text-muted">Total</div>
                <div className="text-sm font-mono font-semibold text-ink">
                  {data.total.toLocaleString()}
                </div>
              </div>
              <div className="p-2 rounded-sm border border-border bg-canvas min-w-[84px]">
                <div className="text-[10px] font-mono uppercase text-muted">Committee</div>
                <div className="text-sm font-mono font-semibold text-ink">
                  {committeeCount.toLocaleString()}
                </div>
              </div>
              <div className="p-2 rounded-sm border border-border bg-canvas min-w-[84px]">
                <div className="text-[10px] font-mono uppercase text-muted">Staff</div>
                <div className="text-sm font-mono font-semibold text-ink">
                  {(data.role_categories.staff || 0).toLocaleString()}
                </div>
              </div>
              <div className="p-2 rounded-sm border border-border bg-canvas min-w-[84px]">
                <div className="text-[10px] font-mono uppercase text-muted">M / F / Unk</div>
                <div className="text-xs font-mono font-semibold text-ink mt-0.5">
                  {data.genders.Male || 0} / {data.genders.Female || 0} / {data.genders.Unknown || 0}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Shared Filter Bar */}
      <section className="panel p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
          <div className="md:col-span-4">
            <label className="block text-[10px] font-mono uppercase text-muted mb-1">
              Search Name, Role, Affiliation or Speaker ID
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. Greenspan, Yellen, Powell, chair_..."
                className="input-field pl-8 text-xs"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[10px] font-mono uppercase text-muted mb-1">
              Role Category
            </label>
            <select
              value={viewMode === "graph" ? graphRoleFilter : roleFilter}
              onChange={(e) =>
                viewMode === "graph"
                  ? setGraphRoleFilter(e.target.value)
                  : setRoleFilter(e.target.value)
              }
              className="input-field text-xs font-mono"
            >
              <option value="all">All Roles</option>
              {Object.entries(ROLE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label} ({data?.role_categories[k] || 0})
                </option>
              ))}
            </select>
          </div>

          {viewMode === "table" ? (
            <>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-muted mb-1">
                  Gender
                </label>
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="input-field text-xs font-mono"
                >
                  <option value="all">All</option>
                  <option value="Male">Male ({data?.genders.Male || 0})</option>
                  <option value="Female">Female ({data?.genders.Female || 0})</option>
                  <option value="Unknown">Unknown ({data?.genders.Unknown || 0})</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-muted mb-1">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortField)}
                  className="input-field text-xs font-mono"
                >
                  <option value="turns">Turns (High → Low)</option>
                  <option value="name">Name (A → Z)</option>
                  <option value="id">Participant ID</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-muted mb-1">
                  Year Range
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1976}
                    max={2020}
                    value={yearFrom}
                    onChange={(e) => setYearFrom(Number(e.target.value) || 1976)}
                    className="input-field text-xs font-mono w-full px-2"
                  />
                  <span className="text-muted text-xs">–</span>
                  <input
                    type="number"
                    min={1976}
                    max={2020}
                    value={yearTo}
                    onChange={(e) => setYearTo(Number(e.target.value) || 2020)}
                    className="input-field text-xs font-mono w-full px-2"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-muted mb-1">
                  Layout &amp; Filter
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={graphLayout}
                    onChange={(e) => setGraphLayout(e.target.value as GraphLayout)}
                    className="input-field text-xs font-mono"
                  >
                    <option value="force">Force</option>
                    <option value="circular">Circular</option>
                  </select>
                  <label className="inline-flex items-center gap-1 text-[11px] font-mono text-muted whitespace-nowrap cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlySpeakers}
                      onChange={(e) => setOnlySpeakers(e.target.checked)}
                    />
                    Turns &gt; 0
                  </label>
                </div>
              </div>
            </>
          )}

          <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
            <span className="text-[11px] font-mono text-muted">
              {viewMode === "table"
                ? `${filtered.length.toLocaleString()} shown`
                : graphData
                ? `${graphData.stats.total_participants}P · ${graphData.stats.total_meetings}M`
                : ""}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary py-1.5 px-2.5 text-xs"
              title="Reset filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Main Content: Table OR Network Graph */}
      {viewMode === "table" ? (
        <section className="panel overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs font-mono text-muted">
              Loading FOMC participants directory...
            </div>
          ) : error ? (
            <div className="p-8 text-center text-xs font-mono text-red-600">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-muted">
              No participants match the current filters.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-canvas border-b border-border text-[10px] font-mono uppercase text-muted">
                  <tr>
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Gender</th>
                    <th className="py-2.5 px-3">Role / Title</th>
                    <th className="py-2.5 px-3">Affiliation</th>
                    <th className="py-2.5 px-3">Speaker IDs</th>
                    <th className="py-2.5 px-3 text-right">Turns</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {filtered.map((p) => (
                    <tr
                      key={p.participant_id}
                      className="hover:bg-canvas/70 transition-colors align-top"
                    >
                      <td className="py-2.5 px-3 font-mono text-[11px] text-muted">
                        #{p.participant_id}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-ink">{p.name_raw || "—"}</div>
                        {p.board_member_name && p.board_member_name !== p.name_raw && (
                          <div className="text-[10px] font-mono text-muted">
                            Roster: {p.board_member_name}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="inline-block px-1.5 py-0.5 rounded-sm border border-border bg-canvas text-[10px] font-mono uppercase text-ink">
                          {ROLE_LABELS[p.role_category] || p.role_category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-muted">
                        {p.gender || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-700 max-w-xs leading-snug">
                        {p.role || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-700 max-w-[200px] leading-snug">
                        {p.affiliation || p.institution || "—"}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-muted max-w-[160px] break-words">
                        {p.speaker_ids || "—"}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-ink text-right">
                        {p.n_turns.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title="View in Participation Network Graph"
                            onClick={() => {
                              setSearch(p.name_raw);
                              setGraphRoleFilter("all");
                              setYearFrom(1976);
                              setYearTo(2020);
                              setOnlySpeakers(p.n_turns > 0);
                              setViewMode("graph");
                            }}
                            className="btn-secondary py-1 px-2 text-[11px] inline-flex items-center gap-1"
                          >
                            <Network className="w-3 h-3 text-accent" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFixModal({ open: true, participant: p })}
                            className="btn-secondary py-1 px-2 text-[11px] inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3 h-3 text-accent" />
                            Correct
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section
          className={
            graphExpanded
              ? "fixed inset-3 sm:inset-5 z-50 panel bg-surface shadow-2xl p-4 flex flex-col gap-3"
              : "panel p-4 space-y-3"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-muted shrink-0">
            <div>
              {graphData ? (
                <>
                  Showing{" "}
                  <strong className="text-ink">{graphData.stats.total_participants}</strong>{" "}
                  participants ↔{" "}
                  <strong className="text-ink">{graphData.stats.total_meetings}</strong> meeting
                  transcripts (
                  <strong className="text-ink">
                    {graphData.stats.returned_edges.toLocaleString()}
                  </strong>{" "}
                  links, {graphData.stats.year_from}–{graphData.stats.year_to})
                  {graphData.stats.truncated && (
                    <span className="ml-2 text-amber-600">
                      (capped at top {graphData.stats.returned_edges.toLocaleString()} of{" "}
                      {graphData.stats.total_edges.toLocaleString()} links — narrow the year range
                      or search to see all)
                    </span>
                  )}
                </>
              ) : (
                <span>Bipartite network: Participants (circles) ↔ Meeting Transcripts (diamonds)</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] hidden sm:inline">
                Hover to highlight · Ctrl+Scroll to zoom · Click node to inspect
              </span>
              {!graphExpanded && (
                <div className="inline-flex items-center rounded-sm border border-border bg-canvas text-[10px]">
                  {[620, 820, 1040].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setGraphHeight(h)}
                      className={`px-1.5 py-0.5 font-mono transition-colors ${
                        graphHeight === h
                          ? "bg-surface text-ink font-semibold"
                          : "text-muted hover:text-ink"
                      }`}
                      title={`Set graph height to ${h}px`}
                    >
                      {h === 620 ? "M" : h === 820 ? "L" : "XL"}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setGraphExpanded((v) => !v)}
                className="btn-secondary py-1 px-2 text-[11px] inline-flex items-center gap-1"
                title={graphExpanded ? "Exit fullscreen (Esc)" : "Expand graph to fullscreen"}
              >
                {graphExpanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    Minimize
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    Expand
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Physics Controls (Force Layout) */}
          {graphLayout === "force" && (
            <div className="p-2.5 rounded-sm border border-border bg-canvas grid grid-cols-2 md:grid-cols-5 gap-3 items-center shrink-0">
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted mb-0.5">
                  <span>REPULSION</span>
                  <span className="text-ink font-semibold">{graphRepulsion}</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={1200}
                  step={20}
                  value={graphRepulsion}
                  onChange={(e) => setGraphRepulsion(Number(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted mb-0.5">
                  <span>EDGE DISTANCE</span>
                  <span className="text-ink font-semibold">{graphEdgeLength}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={300}
                  step={5}
                  value={graphEdgeLength}
                  onChange={(e) => setGraphEdgeLength(Number(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted mb-0.5">
                  <span>GRAVITY</span>
                  <span className="text-ink font-semibold">{graphGravity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.01}
                  max={0.5}
                  step={0.01}
                  value={graphGravity}
                  onChange={(e) => setGraphGravity(Number(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-muted mb-0.5">
                  <span>FRICTION</span>
                  <span className="text-ink font-semibold">{graphFriction.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={graphFriction}
                  onChange={(e) => setGraphFriction(Number(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
              </div>
              <div className="flex justify-end col-span-2 md:col-span-1">
                <button
                  type="button"
                  onClick={() => {
                    setGraphRepulsion(260);
                    setGraphEdgeLength(95);
                    setGraphGravity(0.08);
                    setGraphFriction(0.6);
                  }}
                  className="btn-secondary py-1 px-2 text-[11px] font-mono"
                >
                  Reset Physics
                </button>
              </div>
            </div>
          )}

          {selectedNode && (
            <div className="p-3 rounded-sm border border-accent/40 bg-canvas flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
              <div className="space-y-0.5">
                <div className="font-mono font-semibold text-ink">
                  {selectedNode.kind === "meeting"
                    ? `Meeting Transcript: ${selectedNode.meeting_date}`
                    : `${selectedNode.label} (${
                        ROLE_LABELS[selectedNode.role_category || "unknown"] ||
                        selectedNode.role_category
                      })`}
                </div>
                <div className="text-muted">
                  {selectedNode.kind === "meeting"
                    ? `${selectedNode.participants_count ?? 0} participants shown · ${(
                        selectedNode.total_turns || 0
                      ).toLocaleString()} total turns`
                    : `${selectedNode.role || "No title"} · ${
                        selectedNode.affiliation || "No affiliation"
                      } · ${selectedNode.meetings_count ?? 0} meetings · ${(
                        selectedNode.total_turns || 0
                      ).toLocaleString()} turns`}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedNode.kind === "meeting" && selectedNode.meeting_date ? (
                  <button
                    type="button"
                    onClick={() => {
                      setGraphExpanded(false);
                      openMeetingInExplorer(selectedNode.meeting_date!);
                    }}
                    className="btn-primary text-xs py-1 px-2.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Transcript in Explorer
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch(selectedNode.label);
                        setYearFrom(1976);
                        setYearTo(2020);
                      }}
                      className="btn-secondary text-xs py-1 px-2.5"
                    >
                      Focus Full History (1976–2020)
                    </button>
                    {data?.items.find((p) => p.name_raw === selectedNode.label) && (
                      <button
                        type="button"
                        onClick={() => {
                          const found = data.items.find((p) => p.name_raw === selectedNode.label);
                          if (found) setFixModal({ open: true, participant: found });
                        }}
                        className="btn-secondary text-xs py-1 px-2.5"
                      >
                        <Pencil className="w-3 h-3 text-accent" />
                        Correct
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {loadingGraph ? (
            <div className="flex-1 min-h-[500px] flex items-center justify-center text-xs font-mono text-muted">
              Building participation network graph...
            </div>
          ) : graphError ? (
            <div className="flex-1 min-h-[500px] flex items-center justify-center text-xs font-mono text-red-600">
              {graphError}
            </div>
          ) : !graphData || graphData.nodes.length === 0 ? (
            <div className="flex-1 min-h-[400px] flex items-center justify-center text-xs font-mono text-muted">
              No participant-meeting connections match the current filters. Try unchecking
              &quot;Turns &gt; 0&quot; or widening the year range.
            </div>
          ) : (
            <div
              className={`border border-border rounded-sm bg-canvas overflow-hidden ${
                graphExpanded ? "flex-1 min-h-0" : "resize-y"
              }`}
              style={graphExpanded ? undefined : { height: graphHeight, minHeight: 420 }}
            >
              <EChartBox
                option={graphOption}
                style={{ height: "100%", width: "100%" }}
                onChartClick={handleGraphClick}
              />
            </div>
          )}
        </section>
      )}

      <ParticipantFixModal
        open={fixModal.open}
        onClose={() => setFixModal({ open: false, participant: null })}
        participant={fixModal.participant}
      />
    </div>
  );
};
