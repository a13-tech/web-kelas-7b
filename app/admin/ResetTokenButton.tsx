"use client";

import { useActionState } from "react";
import { resetTokenAction, type TokenState } from "../actions";
import TokenResult from "@/components/TokenResult";

export default function ResetTokenButton({ id }: { id: number }) {
  const [state, action, pending] = useActionState<TokenState, FormData>(resetTokenAction, {});
  return (
    <>
      <form
        action={action}
        onSubmit={(e) => {
          if (!confirm("Reset token? Token lama langsung tidak bisa dipakai.")) e.preventDefault();
        }}
        style={{ display: "inline" }}
      >
        <input type="hidden" name="id" value={id} />
        <button className="ghost" disabled={pending} style={{ padding: ".3rem .7rem", fontSize: ".8rem" }}>
          Reset token
        </button>
      </form>
      {state.token && state.name && (
        <div style={{ marginTop: ".5rem" }}>
          <TokenResult name={state.name} token={state.token} />
        </div>
      )}
      {state.error && <div className="alert err">{state.error}</div>}
    </>
  );
}
