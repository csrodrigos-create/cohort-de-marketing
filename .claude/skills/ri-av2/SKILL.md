---
name: ri-av2
description: RI E5 · AV2 — Validar avatar + injetar voz na Peça. avatar-funil gera avatar; AV2 valida e injeta a voz na peça antes de publicar. Advance ri_avatares →validado. Gate humano. Adaptado de /avatar-funil.
user_invocable: true
---

# RI · AV2 — Validar avatar

> Nó **AV2** da espinha Revenue Intelligence (Estágio **E5 · Mapa/Estratégia**, entidade **Avatar**).
> Executor: **Agente + Humano** (advance-mode em `ri_avatares`, gate ◈ de sign-off). Base adaptada: **`avatar-funil`** — mas onde a base **gera** o avatar, AV2 **valida** o avatar já rascunhado (AV0/AV1) e **injeta sua voz na Peça**.

## Propósito

Pegar um avatar já modelado (voz, dores confirmadas, desejos, objeções) e uma peça, **validar** a aderência da peça à voz do avatar e **injetar** essa voz (verbatim, ângulo, provas). Avança `ri_avatares` para `validado`. O gate é humano: o sign-off final de "esta peça fala com este avatar" é do dono.

## Input (barramento DB)

`brief.rows`: linhas de **`ri_avatares`** a validar, cruzadas com **`ri_pecas`** (a peça a auditar contra a voz do avatar).

## Processo

1. Ler o avatar (voz literal, dores confirmadas, desejos, objeções) e a peça.
2. Auditar: a peça usa o **verbatim** do avatar? Endereça a dor-núcleo? Trata as objeções?
3. Injetar a voz onde falta (ângulo, provas que ressoam, linguagem do avatar).
4. Marcar `status = validado` — **pendente do sign-off humano** (gate ◈).

## Régua

Aderência peça×voz-do-avatar. Peça fora da voz do avatar **não publica** (VETO).

## DoD

`ri_avatares.status = validado`, com o parecer de validação registrado, aguardando confirmação humana.

## Veto

1. ⛔ validar peça que não usa o verbatim/voz do avatar (fala genérica)
2. ⛔ dar como validado sem o sign-off humano do dono (gate ◈)

## Contrato de saída (OBRIGATÓRIO)

O avanço de `status` é auto-derivado pelo motor (parser lê `status=validado` na ficha) — **não** é preciso emitir a coluna `status` em `fields`. O que a skill entrega é o **parecer**:

- Se houver ajuste de voz a persistir numa coluna real de `ri_avatares`, emitir a entrada correspondente em `fields` (ex.: `key: "voz"` com o verbatim consolidado). Caso contrário, `fields` pode vir vazio — o parecer vive no `resultMarkdown`.

> Advance-mode marca `status = validado`, mas o nó tem **gate humano** (◈): o motor devolve PENDENTE até o sign-off. A autorização é feita manualmente (atualização direta no DB) enquanto não há UI de aprovação.

Emitir também `summary`, `resultMarkdown` (o parecer de validação: onde a peça bate/fura a voz do avatar) e artifact `avatar-validado.md` (`format: "md"`).
