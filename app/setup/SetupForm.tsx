"use client";

import { useActionState } from "react";
import Link from "next/link";
import { setupAction, type TokenState } from "../actions";
import TokenResult from "@/components/TokenResult";

export default function SetupForm() {
  const [state, action, pending] = useActionState<TokenState, FormData>(setupAction, {});
  if (state.token && state.name) {
    return (
      <>
        <TokenResult name={state.name} token={state.token} />
        <Link className="pill" href="/login">Lanjut ke halaman masuk</Link>
      </>
    );
  }
  return (
    <form action={action} className="stack">
      {state.error && <div className="alert err">{state.error}</div>}
      <label>
        Nama kamu (admin)
        <input name="name" required maxLength={80} />
      </label>
      <button disabled={pending}>Buat akun admin</button>
    </form>
  );
}
