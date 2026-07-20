"use client";

import { useEffect, useState, useCallback } from "react";
import type { Store } from "@/lib/types";

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<Record<number, string>>({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/stores");
    setStores(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "추가에 실패했습니다.");
      return;
    }
    setNewName("");
    await load();
  }

  async function handleRename(id: number) {
    const name = editing[id];
    if (!name || !name.trim()) return;
    await fetch(`/api/stores/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    await load();
  }

  async function handleDelete(id: number) {
    if (
      !confirm(
        "매장을 삭제하면 해당 매장의 매출/지출/인건비 기록도 모두 삭제됩니다. 계속할까요?"
      )
    ) {
      return;
    }
    await fetch(`/api/stores/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-xl font-semibold">매장 관리</h1>
      <p className="text-sm text-neutral-500 -mt-4">
        운영 중인 매장 목록입니다. 실제 매장명으로 수정하거나 매장을 추가/삭제할 수
        있습니다.
      </p>

      <div className="bg-white rounded-lg border border-neutral-200 divide-y divide-neutral-100">
        {stores.map((s) => (
          <div key={s.id} className="flex items-center gap-2 px-4 py-3">
            <input
              type="text"
              defaultValue={s.name}
              onChange={(e) =>
                setEditing((prev) => ({ ...prev, [s.id]: e.target.value }))
              }
              className="flex-1 border border-neutral-300 rounded-md px-3 py-1.5 text-sm"
            />
            <button
              onClick={() => handleRename(s.id)}
              className="text-sm text-neutral-600 hover:text-neutral-900 px-2"
            >
              저장
            </button>
            <button
              onClick={() => handleDelete(s.id)}
              className="text-sm text-neutral-400 hover:text-red-600 px-2"
            >
              삭제
            </button>
          </div>
        ))}
        {stores.length === 0 && (
          <p className="px-4 py-8 text-center text-neutral-400 text-sm">
            등록된 매장이 없습니다.
          </p>
        )}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="새 매장명"
          className="flex-1 border border-neutral-300 rounded-md px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-neutral-900 text-white rounded-md px-4 py-2 text-sm font-medium"
        >
          매장 추가
        </button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
