"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import ticketsData from "@/data/tickets.json";
import type { TicketStatus } from "@/types";

interface TicketRaw {
    id: string;
    protocol: string;
    subject: string;
    status: string;
    userId: string;
    createdAt: string;
    closedAt?: string;
}

export default function ChamadosPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TicketStatus>("aberto");
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const stored = sessionStorage.getItem("asx_user");
        if (!stored) {
            router.push("/");
            return;
        }
        const user = JSON.parse(stored);
        setUserId(user.id);
    }, [router]);

    const filteredTickets = useMemo(() => {
        const tickets = ticketsData as TicketRaw[];
        return tickets
            .filter((t) => t.status === activeTab && (!userId || t.userId === userId))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [activeTab, userId]);

    const allUserTickets = useMemo(() => {
        const tickets = ticketsData as TicketRaw[];
        return tickets.filter((t) => !userId || t.userId === userId);
    }, [userId]);

    const openCount = allUserTickets.filter((t) => t.status === "aberto").length;
    const closedCount = allUserTickets.filter((t) => t.status === "fechado").length;

    function formatDate(dateStr: string): string {
        const d = new Date(dateStr);
        return d.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        }) + " " + d.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    if (!userId) {
        return (
            <div className="garantia-page flex items-center justify-center" style={{ minHeight: "100vh" }}>
                <div className="spinner" style={{ borderColor: "rgba(251,44,54,0.2)", borderTopColor: "#FB2C36", width: 40, height: 40 }} />
            </div>
        );
    }

    return (
        <div className="chamados-content">
            {/* Page Header */}
            <div className="chamados-page-header">
                <h1>Chamados</h1>
                <button className="btn btn-primary" onClick={() => router.push("/garantia/novo")}>
                    Novo Chamado
                </button>
            </div>

            {/* Tabs */}
            <div className="chamados-tabs">
                <button
                    className={`chamados-tab ${activeTab === "aberto" ? "active" : ""}`}
                    onClick={() => setActiveTab("aberto")}
                >
                    ABERTOS
                    {openCount > 0 && <span className="tab-count">{openCount}</span>}
                </button>
                <button
                    className={`chamados-tab ${activeTab === "fechado" ? "active" : ""}`}
                    onClick={() => setActiveTab("fechado")}
                >
                    FECHADOS
                    {closedCount > 0 && <span className="tab-count">{closedCount}</span>}
                </button>
            </div>

            {/* Content */}
            {filteredTickets.length === 0 ? (
                <div className="chamados-empty">
                    <div className="chamados-empty-illustration">
                        <svg width="200" height="160" viewBox="0 0 200 160" fill="none">
                            <ellipse cx="100" cy="145" rx="80" ry="12" fill="#F4F4F5" />
                            <rect x="50" y="40" width="100" height="80" rx="8" fill="#E4E4E7" />
                            <rect x="60" y="55" width="60" height="6" rx="3" fill="#D4D4D8" />
                            <rect x="60" y="67" width="40" height="6" rx="3" fill="#D4D4D8" />
                            <rect x="60" y="79" width="50" height="6" rx="3" fill="#D4D4D8" />
                            <rect x="60" y="91" width="30" height="6" rx="3" fill="#D4D4D8" />
                            <circle cx="140" cy="45" r="20" fill="#FEF2F2" stroke="#FB2C36" strokeWidth="2" />
                            <path d="M133 45h14M140 38v14" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>
                    <h3 style={{ color: "var(--asx-primary)" }}>Nenhum chamado encontrado...</h3>
                    <p className="text-sm text-muted">
                        {activeTab === "aberto"
                            ? "Você ainda não possui chamados abertos.\nCrie um novo chamado para começar."
                            : "Nenhum chamado fechado encontrado."}
                    </p>
                    {activeTab === "aberto" && (
                        <button className="btn btn-primary" onClick={() => router.push("/garantia/novo")}>
                            Criar Chamado Agora
                        </button>
                    )}
                </div>
            ) : (
                <div className="chamados-table-wrap">
                    <div className="chamados-table-info">
                        <span className="text-sm text-muted">
                            {filteredTickets.length} chamado{filteredTickets.length !== 1 ? "s" : ""}
                        </span>
                    </div>
                    <table className="chamados-table">
                        <thead>
                            <tr>
                                <th>PROTOCOLO</th>
                                <th>ASSUNTO</th>
                                <th>DATA</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTickets.map((ticket) => (
                                <tr
                                    key={ticket.id}
                                    onClick={() => router.push(`/garantia/${ticket.id}`)}
                                >
                                    <td className="chamados-table-protocol">#{ticket.protocol}</td>
                                    <td className="chamados-table-subject">{ticket.subject}</td>
                                    <td className="chamados-table-date">{formatDate(ticket.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
