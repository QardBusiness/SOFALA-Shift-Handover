"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AlertTriangle,
  Mic,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock,
  User,
  DollarSign,
  Loader2,
  WifiOff,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface HandoverStatus {
  shiftCompleted: string;
  manager: string;
  cashBalance: string;
  criticalNotes: string;
  timestamp: string;
}

// ─── Fallback data (backend unreachable) ─────────────────────────────────────

const FALLBACK: HandoverStatus = {
  shiftCompleted: "Manhã",
  manager: "Carlos",
  cashBalance: "R$ 1.250,00",
  criticalNotes: "Aviso: A chapa 2 está desarmando o disjuntor.",
  timestamp: new Date().toISOString(),
};

// Proxied through Next.js rewrites → backend on port 3001
const BACKEND = "";

// ─── Component ───────────────────────────────────────────────────────────────

export default function ShiftHandoverPage() {
  const [status, setStatus] = useState<HandoverStatus | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const [command, setCommand] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<"success" | "error" | null>(null);

  // ── Fetch previous shift status ───────────────────────────────────────────
  const fetchStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await fetch(`${BACKEND}/api/handover/status`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Non-OK response");
      const data: HandoverStatus = await res.json();
      setStatus(data);
      setIsFallback(false);
    } catch {
      setStatus(FALLBACK);
      setIsFallback(true);
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // ── Submit closing shift ──────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!command.trim()) return;
    setSubmitting(true);
    setToast(null);
    try {
      const res = await fetch(`${BACKEND}/api/handover/record`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: command.trim() }),
      });
      if (!res.ok) throw new Error("POST failed");
      setToast("success");
      setCommand("");
      setTimeout(() => fetchStatus(), 400);
    } catch {
      setToast("error");
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 4000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-gray-950 px-4 py-6 flex flex-col gap-5 max-w-2xl mx-auto">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
            SOFALA Operations
          </p>
          <h1 className="text-2xl font-bold text-white leading-tight">
            Passagem de Turno
          </h1>
        </div>
        <button
          onClick={fetchStatus}
          disabled={loadingStatus}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors disabled:opacity-40 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg"
        >
          <RefreshCw size={13} className={loadingStatus ? "animate-spin" : ""} />
          Atualizar
        </button>
      </header>

      {/* ── Offline badge ──────────────────────────────────────────────────── */}
      {isFallback && (
        <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 text-gray-400 text-xs px-3 py-2 rounded-lg">
          <WifiOff size={13} />
          <span>Backend indisponível — exibindo dados de demonstração.</span>
        </div>
      )}

      {/* ── Previous Shift Panel ───────────────────────────────────────────── */}
      <section className="rounded-2xl bg-gray-900 border border-gray-800 overflow-hidden shadow-xl">
        {/* Card header */}
        <div className="bg-gray-800/60 px-5 py-4 border-b border-gray-700/60">
          <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-widest">
            Resumo do Turno Anterior
          </h2>
        </div>

        {loadingStatus && !status ? (
          <div className="flex items-center justify-center py-14 gap-3 text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Carregando…</span>
          </div>
        ) : status ? (
          <div className="p-5 flex flex-col gap-4">
            {/* Info row */}
            <div className="grid grid-cols-2 gap-3">
              {/* Shift */}
              <div className="flex items-start gap-3 bg-gray-800/50 rounded-xl px-4 py-3">
                <Clock size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Turno</p>
                  <p className="text-sm font-semibold text-white">{status.shiftCompleted}</p>
                </div>
              </div>
              {/* Manager */}
              <div className="flex items-start gap-3 bg-gray-800/50 rounded-xl px-4 py-3">
                <User size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Gerente</p>
                  <p className="text-sm font-semibold text-white truncate">{status.manager}</p>
                </div>
              </div>
            </div>

            {/* Cash Balance */}
            <div className="flex items-center gap-3 bg-gray-800/50 rounded-xl px-4 py-3">
              <DollarSign size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Saldo de Caixa</p>
                <p className="text-lg font-bold text-emerald-400 tabular-nums">{status.cashBalance}</p>
              </div>
            </div>

            {/* ⚠ Critical Notes — high-visibility warning box */}
            <div className="rounded-xl border-2 border-amber-400/70 bg-amber-950/60 p-4 shadow-[0_0_24px_rgba(251,191,36,0.12)]">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={18} className="text-amber-400 shrink-0" />
                <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">
                  Alerta Crítico
                </span>
              </div>
              <p className="text-sm text-amber-100 leading-relaxed font-medium">
                {status.criticalNotes}
              </p>
              {status.timestamp && (
                <p className="mt-2 text-[10px] text-amber-500/70">
                  Registrado em: {formatTimestamp(status.timestamp)}
                </p>
              )}
            </div>
          </div>
        ) : null}
      </section>

      {/* ── Close My Shift Section ─────────────────────────────────────────── */}
      <section className="rounded-2xl bg-gray-900 border border-gray-800 overflow-hidden shadow-xl">
        <div className="bg-gray-800/60 px-5 py-4 border-b border-gray-700/60 flex items-center gap-2">
          <Mic size={15} className="text-sky-400" />
          <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-widest">
            Encerrar Meu Turno
          </h2>
        </div>

        <div className="p-5 flex flex-col gap-3">
          <p className="text-xs text-gray-500">
            Dite ou escreva o resumo do seu turno. A IA Katlyn vai estruturar as informações.
          </p>

          {/* Voice-command textarea */}
          <textarea
            rows={4}
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={submitting}
            placeholder="Ex: Katlyn, fechando o turno. Gaveta com R$ 300, mas a chapa 2 está em curto."
            className="w-full resize-none rounded-xl bg-gray-800 border border-gray-700 text-sm text-gray-100 placeholder-gray-600 px-4 py-3 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/50 disabled:opacity-50 transition-colors"
          />

          {/* Toast messages */}
          {toast === "success" && (
            <div className="flex items-center gap-2 text-emerald-400 text-sm bg-emerald-950/50 border border-emerald-700/50 rounded-lg px-4 py-2.5 animate-pulse">
              <CheckCircle2 size={15} />
              <span>Turno encerrado com sucesso! Dados atualizados.</span>
            </div>
          )}
          {toast === "error" && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-950/50 border border-red-700/50 rounded-lg px-4 py-2.5">
              <AlertTriangle size={15} />
              <span>Erro ao enviar. Verifique a conexão e tente novamente.</span>
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={submitting || !command.trim()}
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-sky-600 hover:bg-sky-500 active:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 transition-colors shadow-lg shadow-sky-900/30"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Enviando para Katlyn AI…</span>
              </>
            ) : (
              <>
                <Mic size={16} />
                <span>Encerrar Turno</span>
                <Send size={14} />
              </>
            )}
          </button>
          <p className="text-center text-[10px] text-gray-600">
            Pressione Enter para enviar · Shift+Enter para nova linha
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-[10px] text-gray-700 pb-2">
        SOFALA Shift Handover · Katlyn AI Engine · {new Date().getFullYear()}
      </footer>
    </main>
  );
}
