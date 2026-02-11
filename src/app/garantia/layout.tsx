"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function GarantiaLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [user, setUser] = useState<{ nomeFantasia: string; cnpj: string } | null>(null);

    useEffect(() => {
        const stored = sessionStorage.getItem("asx_user");
        if (!stored) {
            router.push("/");
            return;
        }
        setUser(JSON.parse(stored));
    }, [router]);

    const handleLogout = () => {
        sessionStorage.removeItem("asx_user");
        router.push("/");
    };

    return (
        <div className="garantia-page">
            {/* Header */}
            <header className="garantia-header">
                <div className="header-brand">
                    <svg
                        className="header-logo"
                        viewBox="0 0 512 161"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        style={{ cursor: "pointer" }}
                        onClick={() => router.push("/garantia")}
                    >
                        <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M479.711 0h-45.432l-22.626 36.774L389.086 0h-45.492l46.633 74.993L336.632 161h45.493l29.588-47.608 29.528 47.548h45.492l-53.595-85.947L479.711 0z"
                            fill="#fafafa"
                        />
                        <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M344.374 0h-64.938c-32.048 0-57.435 21.607-57.435 47.608 0 26 25.387 48.751 57.435 48.691h25.087c10.863 0 19.806 6.44 19.806 15.408s-8.943 15.408-19.806 15.408h-72.8v33.765h77.242a67.114 67.114 0 0025.326-4.936l32.469-52.302c-4.561-22.63-28.447-40.385-57.795-40.385h-26.468c-10.323 0-18.425-6.681-18.425-15.168 0-8.486 8.102-15.167 18.425-15.167h61.877V0z"
                            fill="#fafafa"
                        />
                        <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M232.144 160.94V0L62.717 160.94h46.033l29.888-29.492h57.496v29.432h36.07l-.06.06zM222.181 0L25.147 160.94H0L222.181 0zm4.981 0L57.616 160.94H32.469L227.162 0zm-30.848 73.729l-28.328 27.325h28.208l.12-27.325z"
                            fill="#fafafa"
                        />
                    </svg>
                    <div className="header-divider" />
                    <nav className="header-nav">
                        <button
                            className="header-nav-item active"
                            onClick={() => router.push("/garantia")}
                        >
                            📋 Chamados
                        </button>
                    </nav>
                </div>
                <div className="header-user">
                    {user && (
                        <div className="header-user-info">
                            <div className="header-user-name">Olá, {user.nomeFantasia}</div>
                            <div className="header-user-cnpj">{user.cnpj}</div>
                        </div>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ color: "rgba(255,255,255,0.5)" }}>
                        Sair
                    </button>
                </div>
            </header>

            {/* Page Content */}
            {children}
        </div>
    );
}
