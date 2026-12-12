/*
 * AI 出題／生圖（2026-12-12 加入）
 * - 只有老師代碼能用；網站前端「不」呼叫這支，給本機出題工具（tools/）用。
 * - 和 Ai.gs 一樣用部署者帳號的授權呼叫 Vertex AI，費用記在 VERTEX_PROJECT；前端沒有任何金鑰。
 * - 不改動任何既有端點；Code.gs 只多一行路由。
 * - 回傳 usageMetadata（實際 token 數），用來算真實成本。
 * - 頂層只放字面常數（不引用別的 .gs 檔的常數，檔案載入順序不一定）。
 */
const GEN_TEXT_MODELS = ["gemini-3.1-pro-preview", "gemini-2.5-pro", "gemini-3.5-flash", "gemini-2.5-flash"];
const GEN_IMAGE_MODELS = ["gemini-3.1-flash-lite-image", "gemini-3.1-flash-image", "gemini-2.5-flash-image", "gemini-3-pro-image"];
const GEN_RATIOS = ["1:1", "4:3", "3:2", "16:9", "21:9"];
const GEN_MAX_PER_HOUR = 120;

function aiGen_(body) {
  const terr = teacherErr_(body.teacherCode); if (terr) return json_({ ok: false, error: terr });
  const c = CacheService.getScriptCache(), k = "aigen_" + Utilities.formatDate(new Date(), "Asia/Taipei", "yyyyMMddHH"), n = Number(c.get(k) || 0);
  if (n >= GEN_MAX_PER_HOUR) return json_({ ok: false, error: "busy" });
  c.put(k, String(n + 1), 3700);
  try {
    if (body.sub === "text") return json_(genText_(body));
    if (body.sub === "image") return json_(genImage_(body));
    return json_({ ok: false, error: "bad sub" });
  } catch (e) { return json_({ ok: false, error: String(e) }); }
}

function genFetch_(model, payload, locations) {
  const token = ScriptApp.getOAuthToken(), errs = [];
  for (const loc of locations) {
    const host = loc === "global" ? "aiplatform.googleapis.com" : loc + "-aiplatform.googleapis.com";
    const url = "https://" + host + "/v1/projects/" + VERTEX_PROJECT + "/locations/" + loc + "/publishers/google/models/" + model + ":generateContent";
    const t0 = Date.now();
    const res = UrlFetchApp.fetch(url, { method: "post", contentType: "application/json", muteHttpExceptions: true, timeoutSeconds: 300,
      headers: { Authorization: "Bearer " + token, "x-goog-user-project": VERTEX_PROJECT }, payload: JSON.stringify(payload) });
    const code = res.getResponseCode();
    if (code === 200) return { ok: true, data: JSON.parse(res.getContentText()), ms: Date.now() - t0, loc: loc };
    errs.push(loc + " " + code + " " + res.getContentText().slice(0, 300));
  }
  return { ok: false, error: errs.join(" | ") };
}

/* 文字：body.model、body.system、body.prompt、body.schema（Vertex responseSchema）、body.temperature */
function genText_(body) {
  const model = String(body.model || GEN_TEXT_MODELS[0]);
  if (GEN_TEXT_MODELS.indexOf(model) < 0) return { ok: false, error: "model not allowed" };
  const system = String(body.system || "").slice(0, 40000), prompt = String(body.prompt || "").slice(0, 80000);
  if (!prompt) return { ok: false, error: "empty prompt" };
  const temp = Math.max(0, Math.min(1.5, Number(body.temperature == null ? 0.8 : body.temperature)));
  const gc = { temperature: temp };
  if (body.schema) { gc.responseMimeType = "application/json"; gc.responseSchema = body.schema; }
  const payload = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: gc };
  if (system) payload.systemInstruction = { parts: [{ text: system }] };
  const r = genFetch_(model, payload, ["global"]);
  if (!r.ok) return { ok: false, error: r.error, model: model };
  const cand = (r.data.candidates || [])[0] || {};
  const text = ((cand.content || {}).parts || []).map(p => p.text || "").join("");
  let result = text;
  if (body.schema) { try { result = JSON.parse(text); } catch (e) { return { ok: false, error: "bad json", raw: text.slice(0, 2000), usage: r.data.usageMetadata, model: model }; } }
  return { ok: true, model: model, result: result, finish: cand.finishReason, usage: r.data.usageMetadata, ms: r.ms };
}

/* 圖片：body.model、body.prompt、body.ratio；回傳 base64 */
function genImage_(body) {
  const model = String(body.model || GEN_IMAGE_MODELS[0]);
  if (GEN_IMAGE_MODELS.indexOf(model) < 0) return { ok: false, error: "model not allowed" };
  const prompt = String(body.prompt || "").slice(0, 6000);
  if (!prompt) return { ok: false, error: "empty prompt" };
  const ratio = GEN_RATIOS.indexOf(body.ratio) >= 0 ? body.ratio : "16:9";
  const payload = { contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: ratio } } };
  const r = genFetch_(model, payload, ["global", "us-central1"]);
  if (!r.ok) return { ok: false, error: r.error, model: model };
  const cand = (r.data.candidates || [])[0] || {};
  const parts = (cand.content || {}).parts || [];
  const img = parts.filter(p => p.inlineData)[0];
  if (!img) return { ok: false, error: "no image", finish: cand.finishReason, text: parts.map(p => p.text || "").join("").slice(0, 500), usage: r.data.usageMetadata, model: model };
  return { ok: true, model: model, loc: r.loc, mime: img.inlineData.mimeType, data: img.inlineData.data, usage: r.data.usageMetadata, ms: r.ms };
}
