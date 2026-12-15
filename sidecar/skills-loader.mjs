// Standalone loader for Param's built-in SKILL.md library (zero external dependencies).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUNDLED_SKILLS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'param-skills');

export function parseSkillFile(text, fallback = '') {
  const m = /^---\r?\n([^]*?)\r?\n---\r?\n?([^]*)$/.exec(String(text));
  const head = {};
  for (const line of (m?.[1] ?? '').split(/\r?\n/)) {
    const kv = /^([a-z_-]+):\s*(.*)$/i.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^".*"$/.test(v)) { try { v = JSON.parse(v); } catch {} }
    else if (/^'.*'$/.test(v)) v = v.slice(1, -1);
    head[kv[1].toLowerCase()] = v;
  }
  return {
    name: (head.name || fallback).trim(),
    description: (head.description || '').trim(),
    steps: String(m ? m[2] : text).trim(),
  };
}

export function loadParamSkills(dir = BUNDLED_SKILLS_DIR) {
  let slugs = [];
  try { slugs = fs.readdirSync(dir); } catch { return []; }
  const out = [];
  for (const slug of slugs.sort()) {
    if (slug.startsWith('.')) continue;
    const file = path.join(dir, slug, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    const parsed = parseSkillFile(fs.readFileSync(file, 'utf8'), slug);
    out.push({ slug, ...parsed });
  }
  return out;
}

export function skillsPromptBlock(skills = loadParamSkills()) {
  if (!skills.length) return '';
  return '\n\nActive Param Skills:\n' + skills.map((s) => `- ${s.name}: ${s.description}`).join('\n');
}
