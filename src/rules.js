/* Small pure helpers for Tahoe Organize (no Obsidian calls, so they can be tested). */

// Is this path inside one of the folders? Trailing slashes and empty entries are ignored.
function inFolders(path, folders) {
  return (folders || []).some((f) => {
    const dir = String(f || "").trim().replace(/\/+$/, "");
    return dir && (path === dir || path.startsWith(`${dir}/`));
  });
}

// Which side of an iCloud conflict is newer. A tie keeps the original.
function newerSide(originalMtime, copyMtime) {
  return copyMtime > originalMtime ? "copy" : "original";
}

// Does the note have a tag, in its text or in its properties?
function hasTags(cache) {
  if (!cache) return false;
  if (cache.tags && cache.tags.length) return true;
  const fm = cache.frontmatter || {};
  // Obsidian reads tags, tag and the same with capitals as the tag property.
  return ["tags", "tag", "Tags", "Tag"].some((key) => {
    const t = fm[key];
    if (Array.isArray(t)) return t.some((x) => String(x).trim());
    return !!(t && String(t).trim());
  });
}

// A health report as plain Markdown, for the clipboard.
function healthSummary(r, hugeMB) {
  const lines = [
    "# Vault health",
    "",
    `- ${r.notes} ${r.notes === 1 ? "note" : "notes"}, ${r.attachments} ${r.attachments === 1 ? "attachment" : "attachments"}`,
    `- ${r.broken.length} broken ${r.broken.length === 1 ? "link" : "links"}`,
    `- ${r.empty.length} empty ${r.empty.length === 1 ? "note" : "notes"}`,
    `- ${r.unused.length} unused ${r.unused.length === 1 ? "attachment" : "attachments"}`,
    `- ${r.huge.length} ${r.huge.length === 1 ? "file" : "files"} over ${hugeMB} MB`,
    `- ${r.orphans.length} orphan ${r.orphans.length === 1 ? "note" : "notes"}`,
  ];
  if (r.untagged) lines.push(`- ${r.untagged.length} ${r.untagged.length === 1 ? "note" : "notes"} without tags`);
  if (r.conflicts) lines.push(`- ${r.conflicts} iCloud conflict ${r.conflicts === 1 ? "copy" : "copies"}`);
  return lines.join("\n");
}

// A size for people: 1.5 MB, 12 KB, 1 byte. Rounds first, so 999.9 KB reads 1.0 MB, never "1000 KB".
function formatBytes(n) {
  if (n >= 1e9 || (n >= 1e6 && (n / 1e6).toFixed(1) === "1000.0")) return `${(n / 1e9).toFixed(1)} GB`;
  if (n >= 1e6 || (n >= 1e3 && Math.round(n / 1e3) >= 1000)) return `${(n / 1e6).toFixed(1)} MB`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} KB`;
  return `${n} ${n === 1 ? "byte" : "bytes"}`;
}

// One entry of a list at random (rnd is Math.random, passed in so it can be tested); null when empty.
function pickRandom(list, rnd) {
  if (!list || !list.length) return null;
  return list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
}

export { inFolders, newerSide, hasTags, healthSummary, pickRandom, formatBytes };
