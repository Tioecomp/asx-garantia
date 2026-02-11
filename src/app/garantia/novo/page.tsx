"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import catalog from "@/data/products.json";
import type { Product, ProductCatalog, WarrantyItem } from "@/types";

function generateProtocol(): string {
    const year = new Date().getFullYear();
    const num = Math.floor(10000 + Math.random() * 90000);
    return `GAR-${year}-${num}`;
}

export default function NovoChamadoPage() {
    const router = useRouter();
    const typedCatalog = catalog as ProductCatalog;

    const [userName, setUserName] = useState("");
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [subject, setSubject] = useState("");
    const [cart, setCart] = useState<WarrantyItem[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [protocol, setProtocol] = useState("");

    useEffect(() => {
        const stored = sessionStorage.getItem("asx_user");
        if (!stored) {
            router.push("/");
            return;
        }
        setUserName(JSON.parse(stored).nomeFantasia);
    }, [router]);

    const filteredProducts = useMemo(() => {
        let products: (Product & { categoryName: string })[] = [];
        for (const cat of typedCatalog.categories) {
            if (activeCategory && cat.slug !== activeCategory) continue;
            for (const p of cat.products) {
                products.push({ ...p, categoryName: cat.name });
            }
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            products = products.filter(
                (p) =>
                    p.code.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q)
            );
        }
        return products;
    }, [activeCategory, searchQuery, typedCatalog.categories]);

    const addToCart = useCallback((product: Product) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.product.code === product.code);
            if (existing) {
                return prev.map((item) =>
                    item.product.code === product.code
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { product, quantity: 1 }];
        });
    }, []);

    const updateQuantity = useCallback((code: string, delta: number) => {
        setCart((prev) =>
            prev
                .map((item) =>
                    item.product.code === code
                        ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    }, []);

    const removeFromCart = useCallback((code: string) => {
        setCart((prev) => prev.filter((item) => item.product.code !== code));
    }, []);

    const handleSubmit = () => {
        if (cart.length === 0 || !subject.trim()) return;
        const proto = generateProtocol();
        setProtocol(proto);
        setShowModal(true);
    };

    const handleGoToList = () => {
        router.push("/garantia");
    };

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <>
            {/* Back link */}
            <div className="novo-back">
                <button className="btn btn-ghost btn-sm" onClick={() => router.push("/garantia")}>
                    ← Voltar para Chamados
                </button>
                <h1 style={{ fontSize: "1.2rem" }}>Novo Chamado de Garantia</h1>
            </div>

            <div className="garantia-main">
                {/* Category Sidebar */}
                <aside className="sidebar">
                    <div className="sidebar-title">Categorias</div>
                    <div
                        className={`sidebar-item ${activeCategory === null ? "active" : ""}`}
                        onClick={() => setActiveCategory(null)}
                    >
                        <span>Todos os Produtos</span>
                        <span className="sidebar-item-count">{typedCatalog.totalProducts}</span>
                    </div>
                    {typedCatalog.categories.map((cat) => (
                        <div
                            key={cat.slug}
                            className={`sidebar-item ${activeCategory === cat.slug ? "active" : ""}`}
                            onClick={() => setActiveCategory(cat.slug)}
                        >
                            <span>{cat.name}</span>
                            <span className="sidebar-item-count">{cat.productCount}</span>
                        </div>
                    ))}
                </aside>

                {/* Products Area */}
                <main className="products-area">
                    <div className="search-bar">
                        <span className="search-bar-icon">🔍</span>
                        <input
                            type="text"
                            className="input"
                            placeholder="Buscar por código ou descrição..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="products-header">
                        <h2>
                            {activeCategory
                                ? typedCatalog.categories.find((c) => c.slug === activeCategory)?.name
                                : "Todos os Produtos"}
                        </h2>
                        <span className="products-count">
                            {filteredProducts.length} produto{filteredProducts.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    <div className="products-grid">
                        {filteredProducts.map((product) => {
                            const inCart = cart.find((i) => i.product.code === product.code);
                            return (
                                <div key={product.code} className="product-card">
                                    <div className="product-card-header">
                                        <span className="product-code">{product.code}</span>
                                        <span className="product-unit">{product.unit}</span>
                                    </div>
                                    <p className="product-desc">{product.description}</p>
                                    {!activeCategory && (
                                        <span className="badge badge-neutral" style={{ alignSelf: "flex-start" }}>
                                            {product.categoryName}
                                        </span>
                                    )}
                                    <div className="product-actions">
                                        {inCart ? (
                                            <span className="badge badge-success">✓ Adicionado ({inCart.quantity})</span>
                                        ) : (
                                            <button className="btn btn-primary btn-sm" onClick={() => addToCart(product)}>
                                                + Adicionar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {filteredProducts.length === 0 && (
                        <div className="cart-empty" style={{ height: "auto", padding: "64px 0" }}>
                            <div className="cart-empty-icon">🔍</div>
                            <p>Nenhum produto encontrado.</p>
                            <p className="text-sm text-muted">Tente buscar por outro termo ou selecione outra categoria.</p>
                        </div>
                    )}
                </main>

                {/* Cart Sidebar */}
                <aside className="cart-sidebar">
                    <div className="cart-header">
                        <h3>
                            Itens de Garantia
                            {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
                        </h3>
                    </div>

                    {/* Subject Input */}
                    <div style={{ padding: "var(--space-3) var(--space-5)", borderBottom: "1px solid var(--asx-border)" }}>
                        <div className="input-group">
                            <label htmlFor="subject">
                                Assunto do Chamado <span className="text-xs text-muted" style={{ fontWeight: 400 }}>(obrigatório)</span>
                            </label>
                            <input
                                id="subject"
                                type="text"
                                className="input"
                                placeholder="Ex: PRODUTOS COM LEDS QUEIMADOS"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="cart-items">
                        {cart.length === 0 ? (
                            <div className="cart-empty">
                                <div className="cart-empty-icon">📋</div>
                                <p>Nenhum item selecionado</p>
                                <p className="text-xs text-muted">
                                    Selecione os produtos que deseja incluir no chamado de garantia
                                </p>
                            </div>
                        ) : (
                            cart.map((item) => (
                                <div key={item.product.code} className="cart-item">
                                    <div className="cart-item-info">
                                        <div className="cart-item-code">{item.product.code}</div>
                                        <div className="cart-item-desc">{item.product.description}</div>
                                        <div className="cart-item-qty">
                                            <button onClick={() => updateQuantity(item.product.code, -1)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.product.code, 1)}>+</button>
                                        </div>
                                    </div>
                                    <button
                                        className="cart-item-remove"
                                        onClick={() => removeFromCart(item.product.code)}
                                        title="Remover"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="cart-footer">
                        <div className="cart-summary">
                            <span>Total de itens:</span>
                            <strong>{totalItems}</strong>
                        </div>
                        <button
                            className="btn btn-primary btn-full"
                            disabled={cart.length === 0 || !subject.trim()}
                            onClick={handleSubmit}
                        >
                            Abrir Chamado de Garantia
                        </button>
                    </div>
                </aside>
            </div>

            {/* Protocol Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content protocol-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="protocol-icon">✅</div>
                        <h2>Chamado Aberto com Sucesso!</h2>
                        <div className="protocol-number">{protocol}</div>
                        <p className="text-sm text-muted">Anote o número do protocolo para acompanhamento</p>

                        <div className="protocol-details">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Descrição</th>
                                        <th>Qtd</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cart.map((item) => (
                                        <tr key={item.product.code}>
                                            <td style={{ color: "var(--asx-primary)", fontWeight: 600 }}>{item.product.code}</td>
                                            <td>{item.product.description}</td>
                                            <td style={{ textAlign: "center", fontWeight: 600 }}>{item.quantity}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="text-xs text-muted" style={{ marginBottom: "var(--space-4)" }}>
                            Abertura: {new Date().toLocaleString("pt-BR")} — Cliente: {userName}
                        </p>

                        <div className="protocol-actions">
                            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => window.print()}>
                                🖨️ Imprimir
                            </button>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleGoToList}>
                                Ver Meus Chamados
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
