#!/usr/bin/env node
/**
 * build-skill-registry.mjs — Walker determinístico
 * Lê skill-unlock-rules.json (schema 0.2.0) e gera registry.json
 * com 3 índices (byMetrica, byMercado, byCanal) + catalog.
 *
 * Vocabulário canônico de metrica_alvo:
 *   TOPO      : ctr, cpm, hook_rate, cpc
 *   MEIO      : cpl, taxa_captura, conversao_pagina, conversao_vsl,
 *               conversao_quiz, conversao_webinario
 *   FUNDO     : cpa, roas, conversao_checkout
 *   NEGÓCIO   : cac, ltv, roi
 *   RETENÇÃO  : reativacao, recuperacao_carrinho
 *   UTILITY   : descoberta, n/a
 *
 * Determinístico: same input → same output (chaves e arrays ordenados alfa).
 * Uso: node scripts/build-skill-registry.mjs
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const INPUT  = resolve(REPO_ROOT, 'data', 'skill-unlock-rules.json');
const OUTPUT = resolve(REPO_ROOT, 'data', 'registry.json');

// ---------- helpers ----------

/** Ordena um array de strings alfabeticamente (imutável). */
const sortArr = (arr) => [...arr].sort((a, b) => a.localeCompare(b, 'pt-BR'));

/** Ordena as chaves de um objeto (imutável). */
const sortKeys = (obj) => {
  const sorted = {};
  for (const k of Object.keys(obj).sort((a, b) => a.localeCompare(b, 'pt-BR'))) {
    sorted[k] = obj[k];
  }
  return sorted;
};

/** Adiciona skillId ao índice invertido (cria chave se necessário). */
function addToIndex(index, keys, skillId) {
  const arr = Array.isArray(keys) ? keys : [keys];
  for (const key of arr) {
    if (!key || key === 'n/a') continue;
    if (!index[key]) index[key] = [];
    if (!index[key].includes(skillId)) index[key].push(skillId);
  }
}

// ---------- main ----------

const source = JSON.parse(readFileSync(INPUT, 'utf-8'));
const { schemaVersion, skills } = source;

const byMetrica = {};
const byMercado = {};
const byCanal   = {};
const catalog   = {};

for (const [skillId, contract] of Object.entries(skills)) {
  // índices
  addToIndex(byMetrica, contract.metrica_alvo, skillId);
  addToIndex(byMercado, contract.mercado_alvo, skillId);
  addToIndex(byCanal,   contract.canal,        skillId);

  // catalog: contrato completo, sem modificação
  catalog[skillId] = contract;
}

// Ordenar arrays dentro dos índices e ordenar as chaves
const sortedByMetrica = sortKeys(
  Object.fromEntries(Object.entries(byMetrica).map(([k, v]) => [k, sortArr(v)]))
);
const sortedByMercado = sortKeys(
  Object.fromEntries(Object.entries(byMercado).map(([k, v]) => [k, sortArr(v)]))
);
const sortedByCanal = sortKeys(
  Object.fromEntries(Object.entries(byCanal).map(([k, v]) => [k, sortArr(v)]))
);
const sortedCatalog = sortKeys(catalog);

const registry = {
  schemaVersion,
  generatedFrom: 'skill-unlock-rules.json',
  byMetrica: sortedByMetrica,
  byMercado: sortedByMercado,
  byCanal:   sortedByCanal,
  catalog:   sortedCatalog,
};

writeFileSync(OUTPUT, JSON.stringify(registry, null, 2) + '\n', 'utf-8');

// ---------- relatório ----------
const skillCount  = Object.keys(skills).length;
const metricCount = Object.keys(sortedByMetrica).length;
const mercadoCount= Object.keys(sortedByMercado).length;
const canalCount  = Object.keys(sortedByCanal).length;

console.log(`registry.json gerado com sucesso.`);
console.log(`  skills no catalog : ${skillCount}`);
console.log(`  byMetrica chaves  : ${metricCount} → ${Object.keys(sortedByMetrica).join(', ')}`);
console.log(`  byMercado chaves  : ${mercadoCount} → ${Object.keys(sortedByMercado).join(', ')}`);
console.log(`  byCanal chaves    : ${canalCount} → ${Object.keys(sortedByCanal).join(', ')}`);
console.log(`  output            : ${OUTPUT}`);
