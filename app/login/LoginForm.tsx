"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="stack">
      {state.error && <div className="alert err">{state.error}</div>}
      <label>
        Token
        <input
          name="token"
          placeholder="7B-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          required
          style={{ fontFamily: "ui-monospace, monospace", letterSpacing: ".05em" }}
        />
      </label>
      <button disabled={pending}>{pending ? "Mengecek..." : "Masuk"}</button>
    </form>
  );
}
