// Review-only model. Deliberately imports no files, processes or OS interfaces.
const cleanPath = value => {
  if (typeof value !== "string" || !value.startsWith("/") || /[\u0000-\u001f\u007f]/u.test(value)) return null;
  const parts = value.split("/").filter(Boolean);
  if (parts.includes(".") || parts.includes("..")) return null;
  return "/" + parts.join("/");
};
const inside = (child, parent) => child !== parent && child.startsWith(parent === "/" ? "/" : parent + "/");
const overlaps = (a, b) => a === b || inside(a,b) || inside(b,a);
function fstabTarget(token) {
  // fstab permits octal escapes for space, tab, newline and backslash. Reject
  // ambiguous syntax and control characters rather than silently ignoring rows.
  if (/\\(?!040|011|012|134)/u.test(token)) return null;
  const decoded = token.replace(/\\(040|011|012|134)/gu, (_, code) => ({ "040": " ", "011": "\t", "012":"\n", "134":"\\" })[code]);
  return cleanPath(decoded);
}
export function inspectFixture(text) {
  if (typeof text !== "string") return { errors: ["missing-table"], targets: [], ids: [] };
  const targets = [], ids = [], errors = [];
  let active = null;
  for (const [index, raw] of text.split(/\r?\n/u).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const marker = /^# lindy (BEGIN|END):\s*(\S+)\s*$/u.exec(line);
    if (marker) {
      const [, kind, id] = marker;
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/u.test(id)) errors.push("invalid-marker:" + (index + 1));
      if (kind === "BEGIN") {
        if (active !== null || ids.includes(id)) errors.push("ambiguous-block:" + (index + 1));
        active = id;
        ids.push(id);
      } else {
        if (active !== id) errors.push("mismatched-block:" + (index + 1));
        active = null;
      }
      continue;
    }
    if (line.startsWith("# lindy BEGIN:") || line.startsWith("# lindy END:")) {
      errors.push("invalid-marker:" + (index + 1)); continue;
    }
    if (line.startsWith("#")) continue;
    const fields = line.split(/\s+/u);
    // Standard non-path swap/none entries may be unrelated to mapping.
    if (fields.length !== 6 || !/^\d+$/u.test(fields[4]) || !/^\d+$/u.test(fields[5])) {
      errors.push("unsupported-row:" + (index + 1)); continue;
    }
    if (fields[1] === "none" && fields[2] === "swap") continue;
    const path = fstabTarget(fields[1]);
    if (!path) { errors.push("unsupported-target:" + (index + 1)); continue; }
    targets.push({ path, owner: active, line: index + 1 });
  }
  if (active !== null) errors.push("unclosed-block");
  return { errors, targets, ids };
}
/**
 * Given explicitly supplied, synthetic observations, return a review decision,
 * not a command, mount block, or authorization. Even an eligible result is not
 * proof that a real target is safe to mount.
 */
export function reviewProfile({ tableText, id, linuxHome, windowsRoot, volumeState, mappings } = {}) {
  const inventory = inspectFixture(tableText);
  const reasons = [...inventory.errors];
  const home = cleanPath(linuxHome), root = cleanPath(windowsRoot);
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/u.test(typeof id === "string" ? id : "")) reasons.push("invalid-profile-id");
  else if (inventory.ids.includes(id)) reasons.push("existing-profile-id");
  if (!home || home === "/" || !root || root === "/" || overlaps(home, root)) reasons.push("invalid-profile-roots");
  // Never equate an observed mounted volume with clean, writable state.
  if (volumeState !== "clean-writable-verified") reasons.push("volume-state-not-verified-clean-writable");
  if (!Array.isArray(mappings) || !mappings.length) reasons.push("no-mappings");
  const reviewed = [];
  for (const mapping of Array.isArray(mappings) ? mappings : []) {
    const source = cleanPath(mapping?.source), target = cleanPath(mapping?.target);
    if (!source || !target || !home || !root || !inside(source, root) || !inside(target, home)) {
      reasons.push("mapping-outside-profile-roots"); continue;
    }
    // These are caller-supplied fixture observations, not live filesystem checks.
    if (mapping.sourceState !== "directory-confirmed" || mapping.targetState !== "empty-directory-confirmed")
      reasons.push("directory-state-unverified:" + target);
    if (reviewed.some(row => overlaps(row.target, target))) reasons.push("duplicate-or-nested-target:" + target);
    // / and ancestor mount roots (e.g. /home) do not imply a conflicting bind
    // target; exact existing mount target or descendant does.
    if (inventory.targets.some(row => row.path === target || inside(row.path,target)))
      reasons.push("existing-mount-target:" + target);
    // An existing ancestor below the declared home is ambiguous; refuse.
    if (inventory.targets.some(row => inside(row.path,home) && inside(target,row.path)))
      reasons.push("nested-existing-mount-target:" + target);
    reviewed.push({ source, target });
  }
  const ordered = reviewed.sort((a,b) => a.target < b.target ? -1 : a.target > b.target ? 1 : 0);
  return { status: reasons.length ? "blocked" : "reviewable", reasons: [...new Set(reasons)].sort(), mappings: ordered,
    executionAuthorized: false, writes: 0 };
}
