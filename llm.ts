// OpenAI-compatible chat adapter. Returns null without keys -> caller uses deterministic text.
export async function explain(prompt: string): Promise<string | null> {
  const { LLM_API_KEY: k, LLM_BASE_URL: b, LLM_MODEL: m } = process.env;
  if (!k || !b || !m) return null;
  try {
    const r = await fetch(`${b}/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${k}` },
      body: JSON.stringify({ model: m, messages: [{ role: "system", content: "Write 2 friendly sentences about this date plan. Use only the facts given; invent nothing." }, { role: "user", content: prompt }] }) });
    return r.ok ? (await r.json()).choices?.[0]?.message?.content ?? null : null;
  } catch { return null; }
}
