"use client";

import { useActionState, useEffect, useRef } from "react";
import { addMemberAction, type TokenState } from "../actions";
import TokenResult from "@/components/TokenResult";
import { ROLES } from "@/lib/roles";

export default function AddMemberForm() {
  const [state, action, pending] = useActionState<TokenState, FormData>(addMemberAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.token) formRef.current?.reset();
  }, [state]);
  return (
    <>
      {state.token && state.name && <TokenResult name={state.name} token={state.token} />}
      {state.error && <div className="alert err">{state.error}</div>}
      <form ref={formRef} action={action} className="stack">
        <div className="row">
          <label>
            Nama
            <input name="name" required maxLength={80} />
          </label>
          <label>
            Peran
            <select name="role" defaultValue="anggota">
              {Object.entries(ROLES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Mapel (khusus koordinator)
            <input name="mapel" maxLength={60} placeholder="Contoh: Matematika" />
          </label>
        </div>
        <div><button disabled={pending}>Tambah & buat token</button></div>
      </form>
    </>
  );
}
