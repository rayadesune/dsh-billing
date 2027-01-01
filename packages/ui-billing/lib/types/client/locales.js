/** `billing` namespace dictionaries. */
/** Dictionary namespace owned by this plugin. */
export const NS = 'billing';
/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
    // The trigger's two lines: the balance line drops the panel's "API" prefix
    // (the chip is narrow), while the spend line IS the panel's own today label —
    // `label.todaySpend` — so the amount a user reads on the chip and in the box
    // is worded identically (both render the same `todaySpend` state).
    'trigger.balance': '剩余金额：{amount}',
    'label.amount': 'API 剩余金额：{amount}',
    // Today's consumption measured from the balance series itself (the
    // balanceinfo caliber: the day's first queried balance − the current one +
    // the day's top-ups), riding the amount exactly like the other two riders:
    // the amount only, one leading space, no wording and no parentheses (the info
    // hint names it). Hidden — not `¥0` — until today holds a balance sample.
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': '今日花费：{amount}',
    'label.todayTokens': '今日 Token：{count}',
    // The day's cache-hit share, riding the 今日 Token figure the way today's
    // consumption rides the amount: bare percentage, no wording and no parentheses
    // of its own (level-one tone + the leading space set it apart). The number
    // arrives already formatted by DSH's own hit-rate rule (see format.ts).
    'label.todayTokens.hit': ' {percent}%',
    // DSH's own token unit (its `unit.tokens` / `message.turnUsage.count` wording,
    // identical in both dictionaries): the compact count plus ` tok`. The
    // placeholder states ride the label instead, so `—` never grows a unit.
    'unit.tokens': '{count} tok',
    // The per-model cost breakdown's three bucket labels, taken from DSH's own
    // token dialog (ui-chat locale.ts: `message.turnUsage.input` = 未缓存输入 /
    // Uncached input, `message.turnUsage.cacheRead` = 缓存读取 / Cached input,
    // `message.turnUsage.output` = 输出 / Output), in DSH's row order. DSH splits
    // the cache-miss side into a fourth `cacheWrite` row; the host prices cache
    // writes at the miss rate, so this plugin folds them into the uncached-input
    // bucket's cost and says so in the READMEs.
    'label.cost.input': '未缓存输入 {amount}',
    'label.cost.cacheRead': '缓存读取 {amount}',
    'label.cost.output': '输出 {amount}',
    // The composer spend card: one row per billing bucket, under a heading that
    // names the amount. The three row labels deliberately repeat DSH's token-card
    // wording (`未缓存输入` / `缓存读取` / `输出`), so the cost card and the token
    // card read as one family even though only DeepSeek/MiMo usage is priced. A
    // leading row is the delegated-subagent subtotal, when there is one — placed
    // before the three own buckets so the delegation cost reads first — and the
    // card's rows then still add up to the heading, with the subagent amount
    // broken out instead of folded into the three buckets.
    'card.title': '花费金额',
    'card.aria': '本轮对话花费：{amount}',
    // The bare bucket names, in DSH's wording and row order (ui-chat's token
    // dialog). The panel's three today-bucket rows name themselves with these,
    // and the composer card's rows reuse them so both surfaces read identically.
    'label.bucket.input': '未缓存输入',
    'label.bucket.cacheRead': '缓存读取',
    'label.bucket.output': '输出',
    // The composer pill's subagent rider and the card's leading row label: the
    // spend of every subagent session this conversation delegated, listed AFTER
    // the main amount with the same ` · ` dot separation the official composer
    // pill uses between a token count and its cache-hit share. The label keeps a
    // space before the amount (`子会话 ￥…`), the way the official rider reads
    // (`缓存命中 98%`), and the rider is hidden — like that one — when there is
    // nothing to report.
    'label.subagent': '子会话 {amount}',
    'label.bucket.subagent': '子会话',
    // The ranking's marker for a session spawned outside the GUI (a CLI one-shot
    // run): a parenthetical appended to the title, so a ranking entry the
    // session list does not carry is explainable at a glance.
    'mark.cli': '（CLI）',
    'stat.none': '暂无消耗记录',
    // The OTHER kind of empty: usage was measured but matched no pricing row at
    // all, so nothing could be billed. It looks identical to `stat.none` in a raw
    // figure (¥0), and claiming "no usage" here is exactly what hid the
    // MiMo-V2.6 gap — naming the difference is this key's whole purpose.
    'stat.unpricedOnly': '有消耗，但未匹配到费率',
    // Named offenders: the wire models today's fold could not price, so the gap
    // is actionable instead of just suspicious.
    'notice.unpriced': '未计价用量：{models}（无匹配费率）',
    'stat.untitled': '未命名',
    'state.unavailable': '额度不可用',
    // The panel's failure row: a SHORT statement of what to do, not the Remote's
    // transport text. That message is English prose naming HTTP statuses and the
    // credential seams (`check DEEPSEEK_API_KEY` / `sign in again`), which reads
    // as noise in a 336px panel; the things a reader can act on are the API key
    // and the signed-in DeepSeek account (the host falls back to the account
    // credential when no API key resolves), so the card names both. The verbatim
    // message stays on the chip's own accessible name and in the host log.
    'notice.unavailable': '额度不可用，请检查 API key 或登录账号',
    // The OTHER unavailable: the API answered, so nothing is broken, but it names
    // no spendable balance (`is_available: false` / no line). It needs no error
    // text and no alarm tone — merely why the headline above reads `—`.
    'notice.none': '当前账号没有可用余额',
    'action.refresh': '刷新',
    'info.aria': '花费说明',
    // The hint rides a DSH `HoverCard`, which renders each `\n`-separated line as
    // its own row: the card is 300px wide, floats over the transcript and does not
    // scroll, so a long notice grows a slab that hides the conversation behind it.
    // Keep this SHORT — the full rate schedule lives in the package READMEs. The lines follow the panel top
    // to bottom: the pricing estimate, the amount rider (today's consumption from
    // the balance series itself, with the caliber that produces it), and what a
    // conversation's amount covers (its own spend; the subagent sessions it
    // delegated are listed after it with a ` · ` rider, and the ranking rows merge
    // them); the version stays the last line, flush with the bubble's left edge, with no
    // blank line before it.
    'info.hint': '估算：仅 DeepSeek 与 MiMo 模型，按每条消息自身时刻的峰谷官方单价计价（高峰：工作日 9:00–12:00、14:00–18:00）。\nAPI 剩余金额后的数字为今日消费：今日首次查询余额 − 当前余额 + 今日充值（充值按 10 元步进识别）。\n会话花费为主会话自身；子代理会话在后单列，今日排行合并计入。\nv{version}',
    'badge.aria': 'DeepSeek 额度：{amount}',
    'panel.aria': 'DeepSeek 额度详情',
    'label.sessionRanking': '今日会话花费',
    'label.sessionRanking.more': '…还有 {count} 个会话',
};
/** English dictionary, key-identical to the Chinese source of truth. */
export const en = {
    // As in the Chinese dictionary: the trigger's balance line is the panel's
    // label without the "API" prefix, and its spend line IS the panel's today
    // label (both render the same account-level figure).
    'trigger.balance': 'Balance: {amount}',
    'label.amount': 'API balance: {amount}',
    // Amount only, as in the Chinese dictionary: the API-balance rider is the
    // day's consumption from the balance series itself, named by the info hint.
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': 'Today spend: {amount}',
    'label.todayTokens': 'Today tokens: {count}',
    // As in the Chinese dictionary: the day's cache-hit share rides the token
    // figure, percentage only, no parentheses, formatted by DSH's own hit-rate rule.
    'label.todayTokens.hit': ' {percent}%',
    // As in the Chinese dictionary: DSH's own ` tok` unit, appended to the value
    // only (a placeholder stays a bare `—`).
    'unit.tokens': '{count} tok',
    // DSH's own bucket wording, as in the Chinese dictionary (and in DSH's row order).
    'label.cost.input': 'Uncached input {amount}',
    'label.cost.cacheRead': 'Cached input {amount}',
    'label.cost.output': 'Output {amount}',
    // Same key set as the Chinese dictionary; the row labels mirror DSH's
    // token-card wording (Uncached input / Cached input / Output). A leading row
    // is the delegated-subagent subtotal, when there is one (see the Chinese
    // dictionary note).
    'card.title': 'Spend',
    'card.aria': 'This conversation’s spend: {amount}',
    // As in the Chinese dictionary: the bare bucket names, shared by the panel's
    // today-bucket rows and the composer card's rows.
    'label.bucket.input': 'Uncached input',
    'label.bucket.cacheRead': 'Cached input',
    'label.bucket.output': 'Output',
    // As in the Chinese dictionary: the pill's subagent rider (the same ` · `
    // dot separation the official composer pill uses) and the card's leading row
    // label, hidden while the conversation delegated nothing priced.
    'label.subagent': 'Subagents {amount}',
    'label.bucket.subagent': 'Subagents',
    // As in the Chinese dictionary: the ranking's marker for a CLI-spawned
    // session, appended parenthetically to the title.
    'mark.cli': ' (CLI)',
    'stat.none': 'No usage recorded',
    // The other kind of empty (see the Chinese dictionary): usage measured, but
    // no rate row matched it, so nothing could be billed.
    'stat.unpricedOnly': 'Recorded, but no rate matched',
    'notice.unpriced': 'Unpriced usage: {models} (no rate matched)',
    'stat.untitled': 'Untitled',
    'state.unavailable': 'Balance unavailable',
    // The panel's failure row (see the Chinese dictionary): the short actionable
    // sentence, not the Remote's own English transport message. Kept <= 40
    // characters like its Chinese counterpart.
    'notice.unavailable': 'Balance unavailable — sign in or add key',
    // The other unavailable (see the Chinese dictionary): the API answered but
    // names no spendable balance, so the row only explains the `—` above it.
    'notice.none': 'No spendable balance on this account',
    'action.refresh': 'Refresh',
    'info.aria': 'About this spend',
    // Keep the hint short (see the Chinese dictionary note): the card is 300px
    // wide and never scrolls. The lines mirror the Chinese dictionary —
    // the estimate, the amount rider and the caliber behind it, and what a
    // conversation's amount covers — with the version as the last line.
    'info.hint': 'Estimate: DeepSeek and MiMo models only, each message priced at the official peak/off-peak rate of its own time (peak: weekdays 09:00–12:00, 14:00–18:00).\nThe figure after the API balance is today\'s consumption: the day\'s first queried balance minus the current one, plus today\'s top-ups (identified in ¥10 steps).\nA conversation\'s amount is its own spend; its subagents are listed after it, while the today ranking merges them in.\nv{version}',
    'badge.aria': 'DeepSeek balance {amount}',
    'panel.aria': 'DeepSeek balance details',
    'label.sessionRanking': 'Today session spend',
    'label.sessionRanking.more': '…{count} more sessions',
};
/** Japanese dictionary, key-identical to the Chinese source of truth. */
export const ja = {
    'trigger.balance': '残高：{amount}',
    'label.amount': 'API 残高：{amount}',
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': '本日の支出：{amount}',
    'label.todayTokens': '本日のトークン：{count}',
    'label.todayTokens.hit': ' {percent}%',
    'unit.tokens': '{count} tok',
    'label.cost.input': '未キャッシュ入力 {amount}',
    'label.cost.cacheRead': 'キャッシュ読み取り {amount}',
    'label.cost.output': '出力 {amount}',
    'card.title': '支出',
    'card.aria': 'この会話の支出：{amount}',
    'label.bucket.input': '未キャッシュ入力',
    'label.bucket.cacheRead': 'キャッシュ読み取り',
    'label.bucket.output': '出力',
    'label.subagent': 'サブエージェント {amount}',
    'label.bucket.subagent': 'サブエージェント',
    'mark.cli': '（CLI）',
    'stat.none': '使用記録なし',
    'stat.unpricedOnly': '記録はあるが料金表に一致なし',
    'notice.unpriced': '未課金の使用量：{models}（料金表に一致なし）',
    'stat.untitled': '無題',
    'state.unavailable': '残高を利用できません',
    'notice.unavailable': '残高を利用できません。API キーまたはログインを確認',
    'notice.none': 'このアカウントに利用可能な残高はありません',
    'action.refresh': '更新',
    'info.aria': '支出について',
    'info.hint': '推定：DeepSeek と MiMo モデルのみ、各メッセージの時刻における公式のピーク/オフピーク単価で計算します（ピーク：平日 9:00–12:00、14:00–18:00）。\nAPI 残高の後の数字は本日の消費額です：本日の最初の残高 − 現在の残高 + 本日のチャージ（10 元単位で識別）。\n会話の金額はメイン会話自体の支出です。サブエージェントは後に別記され、本日のランキングでは合算されます。\nv{version}',
    'badge.aria': 'DeepSeek 残高 {amount}',
    'panel.aria': 'DeepSeek 残高の詳細',
    'label.sessionRanking': '本日のセッション支出',
    'label.sessionRanking.more': '…ほか {count} 件のセッション',
};
/** Spanish dictionary, key-identical to the Chinese source of truth. */
export const es = {
    'trigger.balance': 'Saldo: {amount}',
    'label.amount': 'Saldo de API: {amount}',
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': 'Gasto de hoy: {amount}',
    'label.todayTokens': 'Tokens de hoy: {count}',
    'label.todayTokens.hit': ' {percent}%',
    'unit.tokens': '{count} tok',
    'label.cost.input': 'Entrada sin caché {amount}',
    'label.cost.cacheRead': 'Entrada en caché {amount}',
    'label.cost.output': 'Salida {amount}',
    'card.title': 'Gasto',
    'card.aria': 'Gasto de esta conversación: {amount}',
    'label.bucket.input': 'Entrada sin caché',
    'label.bucket.cacheRead': 'Entrada en caché',
    'label.bucket.output': 'Salida',
    'label.subagent': 'Subagentes {amount}',
    'label.bucket.subagent': 'Subagentes',
    'mark.cli': ' (CLI)',
    'stat.none': 'Sin uso registrado',
    'stat.unpricedOnly': 'Registrado, pero sin tarifa coincidente',
    'notice.unpriced': 'Uso sin precio: {models} (sin tarifa coincidente)',
    'stat.untitled': 'Sin título',
    'state.unavailable': 'Saldo no disponible',
    'notice.unavailable': 'Saldo no disponible: inicia sesión o añade una clave',
    'notice.none': 'Esta cuenta no tiene saldo disponible',
    'action.refresh': 'Actualizar',
    'info.aria': 'Acerca de este gasto',
    'info.hint': 'Estimación: solo modelos DeepSeek y MiMo, cada mensaje al precio oficial de hora punta/valle de su momento (punta: días laborables 09:00–12:00, 14:00–18:00).\nLa cifra tras el saldo de API es el consumo de hoy: primer saldo consultado del día menos el actual, más las recargas de hoy (identificadas en pasos de ¥10).\nEl importe de una conversación es su propio gasto; sus subagentes se listan después y la clasificación diaria los suma.\nv{version}',
    'badge.aria': 'Saldo de DeepSeek {amount}',
    'panel.aria': 'Detalles del saldo de DeepSeek',
    'label.sessionRanking': 'Gasto de sesiones de hoy',
    'label.sessionRanking.more': '…{count} sesiones más',
};
/** French dictionary, key-identical to the Chinese source of truth. */
export const fr = {
    'trigger.balance': 'Solde : {amount}',
    'label.amount': 'Solde API : {amount}',
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': 'Dépenses du jour : {amount}',
    'label.todayTokens': 'Jetons du jour : {count}',
    'label.todayTokens.hit': ' {percent}%',
    'unit.tokens': '{count} tok',
    'label.cost.input': 'Entrée non mise en cache {amount}',
    'label.cost.cacheRead': 'Entrée en cache {amount}',
    'label.cost.output': 'Sortie {amount}',
    'card.title': 'Dépenses',
    'card.aria': 'Dépenses de cette conversation : {amount}',
    'label.bucket.input': 'Entrée non mise en cache',
    'label.bucket.cacheRead': 'Entrée en cache',
    'label.bucket.output': 'Sortie',
    'label.subagent': 'Sous-agents {amount}',
    'label.bucket.subagent': 'Sous-agents',
    'mark.cli': ' (CLI)',
    'stat.none': 'Aucune utilisation enregistrée',
    'stat.unpricedOnly': 'Enregistré, mais aucun tarif correspondant',
    'notice.unpriced': 'Utilisation non tarifée : {models} (aucun tarif correspondant)',
    'stat.untitled': 'Sans titre',
    'state.unavailable': 'Solde indisponible',
    'notice.unavailable': 'Solde indisponible : connectez-vous ou ajoutez une clé',
    'notice.none': 'Ce compte n’a aucun solde disponible',
    'action.refresh': 'Actualiser',
    'info.aria': 'À propos de cette dépense',
    'info.hint': 'Estimation : modèles DeepSeek et MiMo uniquement, chaque message facturé au tarif officiel heures pleines/heures creuses de son moment (heures pleines : jours ouvrés 09:00–12:00, 14:00–18:00).\nLe chiffre après le solde API correspond à la consommation du jour : premier solde interrogé du jour moins le solde actuel, plus les recharges du jour (détectées par pas de 10 ¥).\nLe montant d’une conversation est sa propre dépense ; ses sous-agents sont listés après, et le classement du jour les fusionne.\nv{version}',
    'badge.aria': 'Solde DeepSeek {amount}',
    'panel.aria': 'Détails du solde DeepSeek',
    'label.sessionRanking': 'Dépenses de session du jour',
    'label.sessionRanking.more': '…{count} autres sessions',
};
/** German dictionary, key-identical to the Chinese source of truth. */
export const de = {
    'trigger.balance': 'Guthaben: {amount}',
    'label.amount': 'API-Guthaben: {amount}',
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': 'Heutige Ausgaben: {amount}',
    'label.todayTokens': 'Heutige Tokens: {count}',
    'label.todayTokens.hit': ' {percent}%',
    'unit.tokens': '{count} tok',
    'label.cost.input': 'Nicht gecachte Eingabe {amount}',
    'label.cost.cacheRead': 'Gecachte Eingabe {amount}',
    'label.cost.output': 'Ausgabe {amount}',
    'card.title': 'Ausgaben',
    'card.aria': 'Ausgaben dieses Gesprächs: {amount}',
    'label.bucket.input': 'Nicht gecachte Eingabe',
    'label.bucket.cacheRead': 'Gecachte Eingabe',
    'label.bucket.output': 'Ausgabe',
    'label.subagent': 'Subagenten {amount}',
    'label.bucket.subagent': 'Subagenten',
    'mark.cli': ' (CLI)',
    'stat.none': 'Keine Nutzung erfasst',
    'stat.unpricedOnly': 'Erfasst, aber kein Tarif gefunden',
    'notice.unpriced': 'Unbepreiste Nutzung: {models} (kein Tarif gefunden)',
    'stat.untitled': 'Ohne Titel',
    'state.unavailable': 'Guthaben nicht verfügbar',
    'notice.unavailable': 'Guthaben nicht verfügbar – anmelden oder Schlüssel hinzufügen',
    'notice.none': 'Auf diesem Konto ist kein nutzbares Guthaben vorhanden',
    'action.refresh': 'Aktualisieren',
    'info.aria': 'Über diese Ausgaben',
    'info.hint': 'Schätzung: nur DeepSeek- und MiMo-Modelle, jede Nachricht zum offiziellen Spitzen- oder Nebentarif ihres Zeitpunkts bepreist (Spitze: Werktage 09:00–12:00, 14:00–18:00).\nDie Zahl nach dem API-Guthaben sind die heutigen Ausgaben: erstes heutiges Guthaben minus aktuelles Guthaben plus heutige Aufladungen (erkannt in 10-¥-Schritten).\nDer Betrag eines Gesprächs ist dessen eigener Verbrauch; Subagenten stehen danach, in der Tagesrangliste werden sie zusammengeführt.\nv{version}',
    'badge.aria': 'DeepSeek-Guthaben {amount}',
    'panel.aria': 'DeepSeek-Guthabendetails',
    'label.sessionRanking': 'Heutige Sitzungsausgaben',
    'label.sessionRanking.more': '…{count} weitere Sitzungen',
};
/** Russian dictionary, key-identical to the Chinese source of truth. */
export const ru = {
    'trigger.balance': 'Баланс: {amount}',
    'label.amount': 'Баланс API: {amount}',
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': 'Расходы за сегодня: {amount}',
    'label.todayTokens': 'Токены за сегодня: {count}',
    'label.todayTokens.hit': ' {percent}%',
    'unit.tokens': '{count} tok',
    'label.cost.input': 'Вход без кеша {amount}',
    'label.cost.cacheRead': 'Вход из кеша {amount}',
    'label.cost.output': 'Выход {amount}',
    'card.title': 'Расходы',
    'card.aria': 'Расходы этого диалога: {amount}',
    'label.bucket.input': 'Вход без кеша',
    'label.bucket.cacheRead': 'Вход из кеша',
    'label.bucket.output': 'Выход',
    'label.subagent': 'Субагенты {amount}',
    'label.bucket.subagent': 'Субагенты',
    'mark.cli': ' (CLI)',
    'stat.none': 'Нет записанного использования',
    'stat.unpricedOnly': 'Есть использование, но тариф не найден',
    'notice.unpriced': 'Использование без тарифа: {models} (тариф не найден)',
    'stat.untitled': 'Без названия',
    'state.unavailable': 'Баланс недоступен',
    'notice.unavailable': 'Баланс недоступен — войдите или добавьте ключ',
    'notice.none': 'На этом аккаунте нет доступного баланса',
    'action.refresh': 'Обновить',
    'info.aria': 'О расходах',
    'info.hint': 'Оценка: только модели DeepSeek и MiMo, каждое сообщение по официальной ставке пик/непик на его момент (пик: будни 09:00–12:00, 14:00–18:00).\nЧисло после баланса API — расход за сегодня: первый запрошенный баланс за день минус текущий плюс пополнения за сегодня (распознаются шагами по 10 ¥).\nСумма диалога — его собственный расход; субагенты указаны отдельно после неё, в рейтинге за сегодня они объединены.\nv{version}',
    'badge.aria': 'Баланс DeepSeek {amount}',
    'panel.aria': 'Подробности баланса DeepSeek',
    'label.sessionRanking': 'Расходы сессий за сегодня',
    'label.sessionRanking.more': '…ещё {count} сессий',
};
/** Portuguese dictionary, key-identical to the Chinese source of truth. */
export const pt = {
    'trigger.balance': 'Saldo: {amount}',
    'label.amount': 'Saldo da API: {amount}',
    'label.amount.todaySpend': ' {amount}',
    'label.todaySpend': 'Gastos de hoje: {amount}',
    'label.todayTokens': 'Tokens de hoje: {count}',
    'label.todayTokens.hit': ' {percent}%',
    'unit.tokens': '{count} tok',
    'label.cost.input': 'Entrada não armazenada em cache {amount}',
    'label.cost.cacheRead': 'Entrada em cache {amount}',
    'label.cost.output': 'Saída {amount}',
    'card.title': 'Gasto',
    'card.aria': 'Gastos desta conversa: {amount}',
    'label.bucket.input': 'Entrada não armazenada em cache',
    'label.bucket.cacheRead': 'Entrada em cache',
    'label.bucket.output': 'Saída',
    'label.subagent': 'Subagentes {amount}',
    'label.bucket.subagent': 'Subagentes',
    'mark.cli': ' (CLI)',
    'stat.none': 'Nenhum uso registrado',
    'stat.unpricedOnly': 'Registrado, mas sem tarifa correspondente',
    'notice.unpriced': 'Uso sem preço: {models} (sem tarifa correspondente)',
    'stat.untitled': 'Sem título',
    'state.unavailable': 'Saldo indisponível',
    'notice.unavailable': 'Saldo indisponível — entre ou adicione uma chave',
    'notice.none': 'Esta conta não tem saldo disponível',
    'action.refresh': 'Atualizar',
    'info.aria': 'Sobre estes gastos',
    'info.hint': 'Estimativa: apenas modelos DeepSeek e MiMo, cada mensagem precificada pela tarifa oficial de pico/fora de pico do seu horário (pico: dias úteis 09:00–12:00, 14:00–18:00).\nO número após o saldo da API é o consumo de hoje: primeiro saldo consultado do dia menos o atual, mais as recargas de hoje (identificadas em passos de ¥10).\nO valor de uma conversa é o gasto dela mesma; os subagentes são listados depois, e o ranking de hoje os soma.\nv{version}',
    'badge.aria': 'Saldo DeepSeek {amount}',
    'panel.aria': 'Detalhes do saldo DeepSeek',
    'label.sessionRanking': 'Gastos de sessões de hoje',
    'label.sessionRanking.more': '…mais {count} sessões',
};
//# sourceMappingURL=locales.js.map