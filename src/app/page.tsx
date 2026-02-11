"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import users from "@/data/users.json";
import type { User } from "@/types";

function formatCNPJ(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8)
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12)
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export default function LoginPage() {
  const router = useRouter();
  const [cnpj, setCnpj] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!cnpj || !senha) {
      setError("Preencha todos os campos.");
      return;
    }

    setLoading(true);
    // Simulating network delay
    await new Promise((r) => setTimeout(r, 800));

    const typedUsers = users as User[];
    const user = typedUsers.find(
      (u) => u.cnpj === cnpj && u.senha === senha
    );

    if (user) {
      // Store user data in sessionStorage for the next page
      const { senha: _, ...userData } = user;
      sessionStorage.setItem("asx_user", JSON.stringify(userData));
      router.push("/garantia");
    } else {
      setError("CNPJ ou senha inválidos. Verifique seus dados.");
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <svg
            className="login-logo"
            viewBox="0 0 512 161"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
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
          <h1 className="login-title">Sistema de Garantia</h1>
          <p className="login-subtitle">
            Acesse com seu CNPJ cadastrado para abrir chamados de garantia
          </p>
        </div>

        <form className="login-card" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            <div className="input-group">
              <label htmlFor="cnpj">CNPJ</label>
              <input
                id="cnpj"
                type="text"
                className="input"
                placeholder="00.000.000/0000-00"
                value={cnpj}
                onChange={(e) => setCnpj(formatCNPJ(e.target.value))}
                autoComplete="off"
              />
            </div>

            <div className="input-group">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                className="input"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>

            {error && (
              <div className="alert alert-error">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </button>
          </div>
        </form>

        <p className="login-footer">
          ASX Iluminação e Acessórios Automotivos © 2026
        </p>
      </div>
    </div>
  );
}
