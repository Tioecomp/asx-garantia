"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import ticketsData from "@/data/tickets.json";
import type { TicketMessage, TicketAttachment } from "@/types";

interface TicketDetail {
    id: string;
    protocol: string;
    subject: string;
    status: string;
    userId: string;
    items: { product: { code: string; description: string; unit: string }; quantity: number }[];
    messages: TicketMessage[];
    createdAt: string;
    closedAt?: string;
}

function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return (
        d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) +
        " " +
        d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    );
}

function AttachmentBadge({ att }: { att: TicketAttachment }) {
    const icons: Record<string, string> = {
        image: "🖼️",
        video: "🎬",
        document: "📄",
    };
    return (
        <div className="msg-attachment">
            <span>{icons[att.type] || "📎"}</span>
            <span>{att.name}</span>
            <span className="msg-attachment-download">⬇</span>
        </div>
    );
}

export default function ChamadoDetailPage() {
    const router = useRouter();
    const params = useParams();
    const ticketId = params.id as string;

    const [ticket, setTicket] = useState<TicketDetail | null>(null);
    const [showAllMessages, setShowAllMessages] = useState(false);
    const [surveyResolved, setSurveyResolved] = useState("");
    const [surveyRating, setSurveyRating] = useState("");
    const [surveyMessage, setSurveyMessage] = useState("");
    const [surveySent, setSurveySent] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(true);

    // Message input for open tickets
    const [newMessage, setNewMessage] = useState("");

    useEffect(() => {
        const stored = sessionStorage.getItem("asx_user");
        if (!stored) {
            router.push("/");
            return;
        }

        const found = (ticketsData as TicketDetail[]).find((t) => t.id === ticketId);
        if (!found) {
            router.push("/garantia");
            return;
        }
        setTicket(found);
    }, [ticketId, router]);

    if (!ticket) {
        return (
            <div className="flex items-center justify-center" style={{ minHeight: "60vh" }}>
                <div
                    className="spinner"
                    style={{ borderColor: "rgba(251,44,54,0.2)", borderTopColor: "#FB2C36", width: 40, height: 40 }}
                />
            </div>
        );
    }

    const isClosed = ticket.status === "fechado";
    const messagesOrdered = [...ticket.messages].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const visibleMessages = showAllMessages ? messagesOrdered : messagesOrdered.slice(0, 4);

    return (
        <div className="detail-page">
            {/* Breadcrumb + Header */}
            <div className="detail-breadcrumb">
                <button className="btn btn-ghost btn-sm" onClick={() => router.push("/garantia")}>
                    ← CHAMADOS
                </button>
                <span className="text-xs text-muted"> / PÓS VENDA - GARANTIA</span>
            </div>

            <div className="detail-header">
                <div className="detail-header-left">
                    <h1 className="detail-title">
                        #{ticket.protocol} - {ticket.subject}
                    </h1>
                </div>
                <div className="detail-header-right">
                    <span className={`detail-status-badge ${isClosed ? "closed" : "open"}`}>
                        {isClosed ? "Finalizado" : "Em Andamento"}
                    </span>
                    <span className="text-sm text-muted">{formatDate(ticket.createdAt)}</span>
                </div>
            </div>

            {/* Satisfaction Survey (closed tickets only) */}
            {isClosed && !surveySent && (
                <div className="survey-section">
                    <h2 className="survey-title">Chamado finalizado, por favor, avalie como foi o atendimento:</h2>

                    <div className="survey-form">
                        <div className="input-group">
                            <label>A sua solicitação foi resolvida?</label>
                            <select
                                className="input"
                                value={surveyResolved}
                                onChange={(e) => setSurveyResolved(e.target.value)}
                            >
                                <option value="">Escolha uma opção</option>
                                <option value="sim">Sim</option>
                                <option value="parcialmente">Parcialmente</option>
                                <option value="nao">Não</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label>Qual sua opinião sobre o atendimento?</label>
                            <select
                                className="input"
                                value={surveyRating}
                                onChange={(e) => setSurveyRating(e.target.value)}
                            >
                                <option value="">Escolha uma opção</option>
                                <option value="excelente">Excelente</option>
                                <option value="bom">Bom</option>
                                <option value="regular">Regular</option>
                                <option value="ruim">Ruim</option>
                                <option value="pessimo">Péssimo</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label>Mensagem</label>
                            <textarea
                                className="input"
                                rows={4}
                                placeholder="Comentários, críticas e/ou sugestões, se desejar"
                                value={surveyMessage}
                                onChange={(e) => setSurveyMessage(e.target.value)}
                                style={{ resize: "vertical" }}
                            />
                        </div>

                        <div className="survey-actions">
                            <button className="btn btn-secondary" onClick={() => setSurveySent(true)}>
                                Cancelar
                            </button>
                            <button
                                className="btn btn-primary"
                                disabled={!surveyResolved || !surveyRating}
                                onClick={() => setSurveySent(true)}
                            >
                                Enviar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isClosed && surveySent && (
                <div className="alert alert-success" style={{ margin: "0 var(--space-6)" }}>
                    <span>✅</span>
                    <span>Agradecemos pela sua avaliação!</span>
                </div>
            )}

            {/* More Details / Conversation */}
            <div className="detail-conversation">
                <button className="detail-accordion" onClick={() => setDetailsOpen(!detailsOpen)}>
                    <span>Mais detalhes</span>
                    <span className={`detail-accordion-arrow ${detailsOpen ? "open" : ""}`}>▼</span>
                </button>

                {detailsOpen && (
                    <div className="detail-messages">
                        {visibleMessages.map((msg) => (
                            <div key={msg.id} className={`msg-row ${msg.role}`}>
                                <div className="msg-avatar">
                                    {msg.role === "atendente" ? (
                                        <div className="msg-avatar-atendente">ASX</div>
                                    ) : (
                                        <div className="msg-avatar-cliente">👤</div>
                                    )}
                                </div>
                                <div className="msg-content">
                                    <div className="msg-header">
                                        <span className="msg-author">{msg.author}</span>
                                        {msg.role === "atendente" && <span className="msg-role-tag">ATENDENTE</span>}
                                        <span className="msg-date">{formatDate(msg.createdAt)}</span>
                                    </div>

                                    {msg.badge && (
                                        <span
                                            className={`msg-badge ${msg.badge.includes("Finalizado")
                                                    ? "badge-closed"
                                                    : "badge-open"
                                                }`}
                                        >
                                            {msg.badge}
                                        </span>
                                    )}

                                    {msg.content && (
                                        <div className="msg-text">
                                            {msg.content.split("\n").map((line, i) => (
                                                <p key={i}>{line}</p>
                                            ))}
                                        </div>
                                    )}

                                    {msg.attachments && msg.attachments.length > 0 && (
                                        <div className="msg-attachments">
                                            {msg.attachments.map((att, i) => (
                                                <AttachmentBadge key={i} att={att} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {!showAllMessages && messagesOrdered.length > 4 && (
                            <button className="btn-show-all" onClick={() => setShowAllMessages(true)}>
                                Ver todas as mensagens ({messagesOrdered.length})
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Reply box for open tickets */}
            {!isClosed && (
                <div className="detail-reply">
                    <div className="input-group">
                        <label>Responder</label>
                        <textarea
                            className="input"
                            rows={3}
                            placeholder="Digite sua mensagem..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            style={{ resize: "vertical" }}
                        />
                    </div>
                    <div className="detail-reply-actions">
                        <button className="btn btn-secondary btn-sm">📎 Anexar</button>
                        <button className="btn btn-primary" disabled={!newMessage.trim()}>
                            Enviar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
