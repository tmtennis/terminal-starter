/** Typed fetch wrappers for /api/py/* endpoints. */

import type { Item } from "./types";

const API_BASE = "/api/py";

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || `API error: ${res.status}`);
  }

  return res.json();
}

/** Parse SSE stream and call onChunk for each text fragment. */
export async function consumeSSEStream(
  res: Response,
  onChunk: (text: string) => void,
): Promise<void> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ") && line !== "data: [DONE]") {
        try {
          const parsed = JSON.parse(line.slice(6));
          if (parsed.text) {
            onChunk(parsed.text);
          } else if (parsed.error) {
            throw new Error(parsed.error);
          }
        } catch (e) {
          if (e instanceof SyntaxError) continue;
          throw e;
        }
      }
    }
  }
}

// --- Example CRUD wrappers ---

/** Fetch all items. */
export async function fetchItems(): Promise<Item[]> {
  const data = await fetchApi<{ items: Item[] }>("/items");
  return data.items;
}

/** Create a new item. */
export async function createItem(data: {
  name: string;
  status?: string;
}): Promise<{ id: number }> {
  return fetchApi<{ id: number }>("/items", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/** Delete an item. */
export async function deleteItem(id: number): Promise<void> {
  await fetchApi(`/items/${id}`, { method: "DELETE" });
}
