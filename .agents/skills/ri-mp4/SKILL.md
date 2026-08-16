---
name: ri-mp4
description: RI E5 · MP4 — Hiperpersonalizar a peça por lead/segmento (1-p/-1), aderência avatar×jornada, entregando plano+roteiro.
user_invocable: true
---

# RI · MP4 — Hiperpersonalizar

> Nó **MP4** da espinha Revenue Intelligence (Estágio **E5 · Mapa/Estratégia**, entidade **Peça**).
> Executor: **Agente** (enrich-mode em `ri_pecas`). Capability nova: personalização **por lead/segmento** (as skills de funil são 1-p/-N).

## Propósito

Pegar uma peça já roteada e **hiperpersonalizá-la** para um avatar/segmento específico — ajustar ângulo, voz, provas e jornada ao lead-alvo. Entrega o **plano + roteiro** da peça personalizada (contrato E5).

## Input (barramento DB)

`brief.rows`: linhas de **`ri_pecas`** (a peça a personalizar) cruzadas com **`ri_avatares`** (o avatar/segmento alvo: `voz`, `dores_confirmadas`, `desejos`, `objecoes`).

## Processo

1. Ler a peça (tipo, forma_hub, conteúdo base) e o avatar-alvo.
2. Ajustar por dimensão: **ângulo** (dor núcleo do avatar), **voz** (verbatims do avatar), **provas** (as que ressoam com o segmento), **jornada** (momento de consciência do lead).
3. Produzir **plano** (o que muda e por quê) + **roteiro** (a peça personalizada pronta para produção E7).

## Régua

Aderência avatar×jornada.

## DoD

Plano + roteiro entregue (contrato E5).

## Veto (os 4 — impossibilitar caminho errado)

1. ⛔ personalizar **sem avatar-alvo** (`ri_avatares`) — 1-p/-1 exige o "1"
2. ⛔ **voz inventada** (não extraída dos verbatims do avatar)
3. ⛔ roteiro **sem os 3 blocos mínimos** (hook / desenvolvimento / cta)
4. ⛔ **avançar `status`** (enrich-mode não fabrica; produção do asset é E7/Fábrica)

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` **uma** entrada, chave = coluna real de `ri_pecas`:

- `key: "conteudo"` — `value` = **string JSON** com `plano` + `roteiro` personalizados:

```json
{
  "plano_roteiro": {
    "avatar_id": "...",
    "plano": {
      "angulo": "dor de perder tempo com processo manual",
      "voz": "direta, sem jargão",
      "provas": ["case do segmento X"],
      "jornada": "consciente-do-problema"
    },
    "roteiro": [
      { "bloco": "hook", "texto": "..." },
      { "bloco": "desenvolvimento", "texto": "..." },
      { "bloco": "cta", "texto": "..." }
    ]
  }
}
```

> Só a chave `conteudo` é gravada (coluna de `ri_pecas`); enrich-mode não avança `status`. A produção do asset final é E7 (Fábrica).

Emitir também `summary`, `resultMarkdown` (o roteiro legível) e artifact `peca-hiperpersonalizada.md` (`format: "md"`).
