window.__ModuleLoader__.load({
  id: '@local/model-picker',
  factory(require) {
    const React = require('react');
    const P = require('@deepseek-ai/dsh-client-ui-primitives');
    const h = React.createElement;
    const { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;

    const NS = 'modelPicker';

    const en = {
      'dialog.title': 'Choose a model',
      'dialog.close': 'Close',
      'trigger.fallback': 'Select model',
      'trigger.loading': 'Loading models…',
      'trigger.aria': 'Select model, current {model}',
      'provider.account': 'DeepSeek Account',
      'provider.heading': 'Choose a provider',
      'provider.count': '{count} models',
      'provider.inUse': 'In use: {model}',
      'model.heading': 'Models from {provider}',
      'model.back': 'All providers',
      'model.noDescription': 'No description provided.',
      'search.placeholder': 'Search models…',
      'search.empty': 'No matching models.',
      'empty.models': 'No models available.',
      'effort.label': 'Reasoning effort',
      'effort.providerDefault': 'Default',
      'status.loading': 'Refreshing model list…',
      'error.action': 'Model operation failed: {message}',
      'error.sessionInUse': 'This session is already in use, possibly by another running DSH instance. Quit other running DSH instances and try again.',
      'warning.groupLoad': '{name} failed to load: {message}',
      retry: 'Retry',
      // Teamwork switch — wording mirrors the shipped agent-team options entry verbatim.
      'team.label': 'Enable agent teamwork',
      'team.description': 'Coordinate work and progress across agents with a shared task board for better results on complex tasks, with correspondingly higher token costs.',
      'team.failed': 'Could not confirm the agent teamwork setting was saved. Try again: {message}',
      'team.disableTitle': 'Disable agent teamwork?',
      'team.disableDescription': 'Disabling agent teamwork during a conversation stops the use of shared task tools and team coordination instructions.',
      'team.disableWarning': 'Disabling it may affect cache reuse, increase subsequent token usage and costs, and affect collaboration on the current task.',
      'team.disableCancel': 'Cancel',
      'team.disableConfirm': 'Disable',
      'team.disableClose': 'Close',
    };

    const zh = {
      'dialog.title': '选择模型',
      'dialog.close': '关闭',
      'trigger.fallback': '请选择模型',
      'trigger.loading': '正在加载模型…',
      'trigger.aria': '选择模型，当前 {model}',
      'provider.account': 'DeepSeek 账号',
      'provider.heading': '选择提供方',
      'provider.count': '{count} 个模型',
      'provider.inUse': '使用中：{model}',
      'model.heading': '{provider} 的模型',
      'model.back': '所有提供方',
      'model.noDescription': '暂无描述。',
      'search.placeholder': '搜索模型…',
      'search.empty': '没有匹配的模型。',
      'empty.models': '暂无可用模型',
      'effort.label': '推理等级',
      'effort.providerDefault': '默认',
      'status.loading': '正在刷新模型列表…',
      'error.action': '模型操作失败：{message}',
      'error.sessionInUse': '当前会话已被占用，可能是其他正在运行的 DSH 导致的，请退出其他 DSH 后重试。',
      'warning.groupLoad': '{name} 加载失败：{message}',
      retry: '重试',
      'team.label': '启用智能体团队协作',
      'team.description': '通过共享任务板协调多个智能体的分工与进度，复杂任务表现更佳，token 开销也相应更高。',
      'team.failed': '无法确认智能体团队协作设置已保存，请重试：{message}',
      'team.disableTitle': '确认停用智能体团队协作？',
      'team.disableDescription': '对话过程中停用智能体团队协作，将停止共享任务工具和团队协调指令。',
      'team.disableWarning': '停用后可能影响缓存复用、增加后续 token 用量与开销，并影响当前任务的协作效果。',
      'team.disableCancel': '取消',
      'team.disableConfirm': '确认停用',
      'team.disableClose': '关闭',
    };

    const de = {
      'dialog.title': 'Modell auswählen',
      'dialog.close': 'Schließen',
      'trigger.fallback': 'Modell auswählen',
      'trigger.loading': 'Modelle werden geladen…',
      'trigger.aria': 'Modell auswählen, aktuell {model}',
      'provider.account': 'DeepSeek-Konto',
      'provider.heading': 'Anbieter wählen',
      'provider.count': '{count} Modelle',
      'provider.inUse': 'In Benutzung: {model}',
      'model.heading': 'Modelle von {provider}',
      'model.back': 'Alle Anbieter',
      'model.noDescription': 'Keine Beschreibung vorhanden.',
      'search.placeholder': 'Modelle suchen…',
      'search.empty': 'Keine passenden Modelle.',
      'empty.models': 'Keine Modelle verfügbar.',
      'effort.label': 'Denkaufwand',
      'effort.providerDefault': 'Standard',
      'status.loading': 'Modellliste wird aktualisiert…',
      'error.action': 'Modellvorgang fehlgeschlagen: {message}',
      'error.sessionInUse': 'Diese Sitzung wird bereits verwendet, möglicherweise von einer anderen DSH-Instanz. Beenden Sie andere DSH-Instanzen und versuchen Sie es erneut.',
      'warning.groupLoad': '{name} konnte nicht geladen werden: {message}',
      retry: 'Erneut versuchen',
      'team.label': 'Agentenzusammenarbeit aktivieren',
      'team.description': 'Koordiniert die Arbeitsteilung und den Fortschritt mehrerer Agenten über eine gemeinsame Aufgabenübersicht. Erzielt bessere Ergebnisse bei komplexen Aufgaben, bei entsprechend höheren Tokenkosten.',
      'team.failed': 'Das Speichern der Einstellung zur Agentenzusammenarbeit konnte nicht bestätigt werden. Erneut versuchen: {message}',
      'team.disableTitle': 'Agentenzusammenarbeit deaktivieren?',
      'team.disableDescription': 'Wenn Sie die Agentenzusammenarbeit während eines Gesprächs deaktivieren, werden die Werkzeuge für gemeinsame Aufgaben und die Anweisungen zur Teamkoordination nicht mehr verwendet.',
      'team.disableWarning': 'Die Deaktivierung kann die Wiederverwendung des Caches beeinträchtigen, den späteren Tokenverbrauch und die Kosten erhöhen und die Zusammenarbeit bei der aktuellen Aufgabe beeinträchtigen.',
      'team.disableCancel': 'Abbrechen',
      'team.disableConfirm': 'Deaktivierung bestätigen',
      'team.disableClose': 'Schließen',
    };

    const CSS = `
.mp-root{position:relative;min-width:0}
.mp-trigger{display:flex;align-items:center;gap:4px;min-width:0;max-width:360px;height:28px;padding:0 4px 0 8px;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;font-weight:400;cursor:pointer}
@media (hover:hover){.mp-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}
.mp-trigger:focus-visible{outline:none;box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}
.mp-trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.mp-trigger-icon{display:var(--dsh-composer-model-icon-display,none);flex:0 0 auto}
.mp-trigger-label,.mp-trigger-effort{display:var(--dsh-composer-model-text-display,block);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mp-trigger-effort{flex-shrink:1000;color:var(--dsw-alias-label-caption)}
.mp-chevron{flex:0 0 auto;color:var(--dsw-alias-label-caption)}
.mp-dialog.mp-dialog{width:min(560px,calc(100vw - 32px))}
.mp-body{display:flex;flex-direction:column;gap:4px;max-height:min(460px,calc(100dvh - 240px));overflow-x:hidden;overflow-y:auto;min-height:0}
.mp-body>*{flex:0 0 auto}
.mp-heading{display:flex;align-items:center;gap:8px;margin:0 0 4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.mp-back{display:inline-flex;align-items:center;gap:2px;padding:2px 6px 2px 2px;border:none;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;cursor:pointer}
.mp-back:hover,.mp-back:focus-visible{outline:none;background:var(--dsw-alias-interactive-bg-hover)}
.mp-row{box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 10px;border:none;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);text-align:left;font:inherit;cursor:pointer}
.mp-row:hover:not(:disabled),.mp-row:focus-visible{outline:none;background:var(--dsw-alias-interactive-bg-hover)}
.mp-row:disabled{cursor:default;opacity:.6}
.mp-row[aria-checked="true"],.mp-row[aria-current="true"]{background:var(--dsw-alias-interactive-bg-hover)}
.mp-copy{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0}
.mp-name{font-size:13px;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mp-desc{font-size:12px;line-height:17px;color:var(--dsw-alias-label-tertiary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mp-meta2{font-size:11px;line-height:16px;color:var(--dsw-alias-label-caption);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mp-meta{font-size:12px;line-height:17px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mp-end{flex:0 0 auto;display:inline-flex;align-items:center;color:var(--dsw-alias-label-caption)}
.mp-efforts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:2px 10px 8px}
.mp-efforts-label{font-size:12px;color:var(--dsw-alias-label-tertiary)}
.mp-chip{padding:3px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;cursor:pointer}
.mp-chip:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.mp-chip[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);font-weight:600}
.mp-chip:disabled{opacity:.6;cursor:default}
.mp-note{padding:8px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.mp-error,.mp-warning{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:var(--dsw-radius-md);font-size:12px;line-height:17px}
.mp-error{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}
.mp-warning{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-state-warn-label)}
.mp-retry{border:none;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer;padding:0}
.mp-search{margin:0 0 4px}
.mp-seatrow{display:flex;align-items:center;gap:6px;min-width:0}
.mp-team{display:flex;align-items:center;gap:6px;flex:none;height:28px;padding:0 8px 0 4px;border-radius:var(--dsw-radius-sm)}
.mp-team-label{font-size:11px;line-height:16px;color:var(--dsw-alias-label-caption);white-space:nowrap;user-select:none}
.mp-confirm-text{margin:0 0 8px;font-size:13px;line-height:19px;color:var(--dsw-alias-label-secondary)}
.mp-confirm-footer{display:flex;justify-content:flex-end;gap:8px}
.mp-btn{padding:5px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer}
.mp-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.mp-btn-primary{background:var(--dsw-alias-state-error-primary, #c94040);border-color:transparent;color:#fff}
.mp-btn-primary:hover{filter:brightness(1.1);background:var(--dsw-alias-state-error-primary, #c94040)}
/* Touch devices: no hover exists, so the tooltip card can never open — show the
   full description and a wrapped meta strip inline instead, and keep the search
   input at 16px so iOS Safari does not zoom-focus it (shipped-picker rule). */
@media (pointer:coarse){
  .mp-search input{font-size:16px}
  .mp-desc{-webkit-line-clamp:unset;display:block}
  .mp-meta2{white-space:normal;text-overflow:clip}
}
`;

    /** Account and official providers first; every other relative order is kept. */
    function orderProviders(groups) {
      const rank = (g) => (g.id === 'deepseek-account' ? 0 : g.id === 'deepseek-official' ? 1 : 2);
      return groups.slice().sort((a, b) => rank(a) - rank(b));
    }

    // ---- metadata from GET /model-picker/meta (host route; server-side fetches only) ----
    const META_TTL_MS = 15 * 60 * 1000;
    let metaState = { value: null, at: 0 };
    const metaListeners = new Set();
    const metaStore = {
      subscribe(fn) { metaListeners.add(fn); return () => { metaListeners.delete(fn); }; },
      getSnapshot: () => metaState.value,
    };

    async function refreshMeta() {
      if (metaState.value !== null && Date.now() - metaState.at < META_TTL_MS) return;
      try {
        const res = await fetch('/model-picker/meta', {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
        });
        if (!res.ok) return;
        const body = await res.json();
        if (body && body.ok === true) {
          metaState = { value: body, at: Date.now() };
          metaListeners.forEach((fn) => fn());
        }
      } catch {
        /* route unreachable — rows render catalog-only */
      }
    }

    /** Flatten one meta table into a lookup on lowercased full id and bare id. */
    function indexTable(table) {
      const map = new Map();
      if (!table || typeof table !== 'object') return map;
      for (const [key, value] of Object.entries(table)) {
        const norm = String(key).toLowerCase().trim();
        const bare = norm.split('/').pop();
        if (!map.has(norm)) map.set(norm, value);
        if (bare && !map.has(bare)) map.set(bare, value);
      }
      return map;
    }

    const fmtUsd = (n) => `$${n % 1 === 0 ? String(n) : n.toFixed(2)}`;
    const fmtTokens = (n) => (n >= 1e6
      ? (Number.isInteger(n / 1e6) ? `${n / 1e6}M` : `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`)
      : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
    const fmtGb = (bytes) => {
      const g = bytes / 1024 ** 3;
      return g >= 10 ? `${g.toFixed(1)} GB` : `${g.toFixed(2)} GB`;
    };

    /** Short label for the bundled benchmark metric ('Artificial Analysis …' -> 'AA'). */
    function rankLabelOf(cloudBench) {
      const hay = `${cloudBench.source || ''} ${cloudBench.metric || ''}`;
      if (/artificial analysis/i.test(hay)) return 'AA';
      if (/lmarena|arena/i.test(hay)) return 'arena';
      return String(cloudBench.metric || 'bench').split(/\s+/)[0];
    }

    /** Join key fold: benchmark catalogs spell dots as hyphens (`v4.1` -> `v4-1`),
     * drop OpenRouter variant tags (`model:free` -> `model`) and free-tier suffixes. */
    const foldKey = (s) => String(s).toLowerCase()
      .replace(/\s*\([^)]*\)\s*$/g, '')
      .replace(/:[^:/]*$/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-free$/, '');

    // Agent-team teamwork switch next to the picker: the same remote the shipped
    // model-menu options entry drives. Resolved lazily — without the agent-team
    // plugin the bridge stays null and the switch simply does not render.
    let teamBridge = null;

    function ModelPicker(props) {
      const { locked, available, directory, load, select, resolveText, t, setTeamMode } = props;
      const state = useSyncExternalStore(
        (fn) => directory.subscribe(fn),
        () => directory.getSnapshot(),
      );
      const [open, setOpen] = useState(false);
      const [providerId, setProviderId] = useState(null);
      const [query, setQuery] = useState('');
      const [error, setError] = useState(null);
      // Teamwork switch — all hooks sit before the availability early-return.
      const [teamPending, setTeamPending] = useState(false);
      const [teamConfirm, setTeamConfirm] = useState(false);
      const useProjection = typeof props.useProjection === 'function' ? props.useProjection : null;
      const teamMode = useProjection === null ? undefined : useProjection('agentTeam');
      const modelSelection = useProjection === null ? undefined : useProjection('modelSelection');
      // Host-route metadata (prices, context, benchmark rank, local size/bench).
      const meta = useSyncExternalStore(metaStore.subscribe, metaStore.getSnapshot);

      const groups = useMemo(
        () => orderProviders(state.groups).map((g) => ({
          ...g,
          label: g.id === 'deepseek-account' ? t('provider.account') : g.name,
        })),
        [state.groups, t],
      );

      const lookups = useMemo(() => ({
        prices: indexTable(meta && meta.prices),
        openrouter: indexTable(meta && meta.openrouter),
        local: indexTable(meta && meta.local),
        bench: indexTable(meta && meta.bench),
        rank: indexTable(meta && meta.cloudBench && meta.cloudBench.models),
      }), [meta]);
      const cloudBench = meta && meta.cloudBench ? meta.cloudBench : null;

      // Escape steps back from the model list to the provider list before the Modal layer can
      // close the dialog. A document-level capture listener is required: picking a provider
      // unmounts the focused row, focus falls back to <body>, and a React handler on the dialog
      // would never see the key. The Modal layer ignores events that are already defaultPrevented.
      useEffect(() => {
        if (!open || providerId === null) return undefined;
        const onKey = (event) => {
          if (event.key !== 'Escape' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
          event.preventDefault();
          event.stopPropagation();
          setProviderId(null);
          setQuery('');
        };
        document.addEventListener('keydown', onKey, true);
        return () => { document.removeEventListener('keydown', onKey, true); };
      }, [open, providerId]);

      // Keyboard hand-off between panes: the Modal layer only focuses on OPEN, so a pane
      // switch would leave focus on <body> and typing would go nowhere. Model list → search
      // (or first row); provider list → the back control.
      const bodyRef = useRef(null);
      useEffect(() => {
        if (!open) return undefined;
        const root = bodyRef.current;
        if (root === null) return undefined;
        const target = providerId !== null
          ? (root.querySelector('.mp-search input') ?? root.querySelector('.mp-row'))
          : (root.querySelector('.mp-back') ?? root.querySelector('.mp-row'));
        target?.focus();
        return undefined;
      }, [open, providerId]);

      // ↑/↓ walk the visible rows (and effort chips) so the list is fully keyboard-drivable;
      // Tab/Enter already work natively. Single-line inputs don't use these keys for caret moves.
      const onBodyKeyDown = (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        const root = bodyRef.current;
        if (root === null) return;
        const items = Array.from(root.querySelectorAll('.mp-row, .mp-chip'));
        if (items.length === 0) return;
        const index = items.indexOf(document.activeElement);
        event.preventDefault();
        if (index === -1) {
          items[event.key === 'ArrowDown' ? 0 : items.length - 1].focus();
          return;
        }
        const step = event.key === 'ArrowDown' ? 1 : -1;
        items[(index + step + items.length) % items.length].focus();
      };

      if (!available) return null;

      const current = state.current;
      const currentGroup = current === null ? undefined : groups.find((g) => g.id === current.provider);
      const currentModel = currentGroup === undefined ? undefined : currentGroup.models.find((m) => m.id === current.model);
      const reasoning = currentModel === undefined ? undefined : currentModel.reasoning;
      const effectiveEffort = current === null ? undefined : (current.reasoningEffort !== undefined ? current.reasoningEffort : (reasoning ? reasoning.defaultEffort : undefined));
      const effortLabel = currentModel === undefined
        ? undefined
        : reasoning === undefined
          ? state.retainedEffort
          : effectiveEffort === undefined
            ? t('effort.providerDefault')
            : ((reasoning.efforts.find((l) => l.id === effectiveEffort) || {}).name || effectiveEffort);

      const waiting = currentModel === undefined && state.status === 'loading';
      const modelLabel = waiting ? t('trigger.loading') : currentModel ? currentModel.name : t('trigger.fallback');
      const busy = state.pending !== null;
      const activeGroup = providerId === null ? undefined : groups.find((g) => g.id === providerId);

      const renderName = (group, model, placement) => h(
        'span',
        { 'data-provider-id': group.id, 'data-model-id': model.id },
        model.badge === undefined
          ? model.name
          : h(
            Fragment,
            null,
            placement === 'trigger' ? h(P.Tag, { tone: model.badge.tone }, resolveText(model.badge.text)) : null,
            placement === 'trigger' ? ' ' : null,
            model.name,
            placement === 'trigger' ? null : ' ',
            placement === 'trigger' ? null : h(P.Tag, { tone: model.badge.tone }, resolveText(model.badge.text)),
          ),
      );

const openDialog = () => {
        setProviderId(null);
        setQuery('');
        setError(null);
        setOpen(true);
        load();
        refreshMeta();
      };

      // One model row's extra copy: catalog description (or the openrouter fallback)
      // plus a single meta strip — cost · context · benchmark rank · local size/bench.
      const enrich = (model) => {
        const lookup = (table) => {
          const norm = String(model.id || '').toLowerCase().trim();
          const bare = norm.split('/').pop();
          return table.get(norm) || table.get(bare) || table.get(foldKey(norm)) || table.get(foldKey(bare)) || null;
        };
        const price = lookup(lookups.prices);
        const openrouter = lookup(lookups.openrouter);
        const local = lookup(lookups.local);
        const bench = lookup(lookups.bench);
        const rank = lookup(lookups.rank);
        const desc = model.description
          || (price && price.description)
          || (openrouter && openrouter.description)
          || null;
        // Modality vocabulary: the strip shows "Vision", users search "image".
        const modalityStr = String((price && price.modalities) || (openrouter && openrouter.modality) || '').toLowerCase();
        // Cost: models.dev first, OpenRouter's own pricing second ("Free" for 0/0).
        const costIn = (price && price.input) ?? (openrouter && openrouter.pricing ? openrouter.pricing.input : null);
        const costOut = (price && price.output) ?? (openrouter && openrouter.pricing ? openrouter.pricing.output : null);
        const isFree = costIn === 0 && costOut === 0;
        const parts = [];
        if (costIn != null && costOut != null) {
          parts.push(isFree ? 'Free' : `${fmtUsd(costIn)}·${fmtUsd(costOut)}/1M`);
        }
        const ctxN = (price && price.ctx) || (openrouter && openrouter.ctx) || null;
        if (ctxN) parts.push(`${fmtTokens(ctxN)} ctx`);
        if (modalityStr.includes('image')) {
          parts.push('Vision');
        }
        if (price && price.reasoning === true) parts.push('Reasoning');
        if (rank && typeof rank.rank === 'number' && cloudBench) {
          parts.push(`#${rank.rank} ${rankLabelOf(cloudBench)}`);
        }
        if (local && local.size) {
          parts.push(fmtGb(local.size) + (local.quant ? ` · ${local.quant}` : ''));
        }
        if (bench) {
          const bits = [];
          if (bench.overall != null) bits.push(`bench ${bench.overall}`);
          if (bench.tokPerSec != null) bits.push(`${Math.round(bench.tokPerSec)} t/s`);
          if (bits.length) parts.push(bits.join(' · '));
          if (bench.bestFor) parts.push(`best: ${bench.bestFor}`);
        }
        if (!desc && parts.length === 0) parts.push(t('model.noDescription'));
        const modalityWords = [];
        if (modalityStr.includes('image')) modalityWords.push('image images picture photo vision');
        if (modalityStr.includes('audio')) modalityWords.push('audio voice speech');
        if (modalityStr.includes('video')) modalityWords.push('video');
        if (modalityStr.includes('pdf')) modalityWords.push('pdf document');
        // Hover copy: every fact with its source (single line — the Tooltip wraps it).
        const titles = [];
        if (costIn != null && costOut != null) {
          titles.push(isFree
            ? 'Free (0 USD per 1M tokens)'
            : `List price /1M: ${fmtUsd(costIn)} input · ${fmtUsd(costOut)} output`);
        }
        if (ctxN) titles.push(`Context window: ${fmtTokens(ctxN)} tokens`);
        if (modalityStr.includes('image')) {
          titles.push('Image input supported');
        }
        if (price && price.reasoning === true) titles.push('Reasoning model');
        if (price && price.toolCall === true) titles.push('Tool calling');
        if (price && price.openWeights === true) titles.push('Open weights');
        if (price && price.knowledge) titles.push(`Knowledge cutoff ${price.knowledge}`);
        if (price && price.status && price.status !== 'active') titles.push(`Status: ${price.status}`);
        if (rank && cloudBench) {
          titles.push(`${cloudBench.metric}: #${rank.rank}`
            + (rank.score != null ? ` (score ${rank.score})` : '')
            + ` — ${cloudBench.source}`);
        }
        if (local && local.size) {
          titles.push(`On disk (Ollama): ${fmtGb(local.size)}`
            + (local.quant ? ` · ${local.quant}` : '')
            + (local.params ? ` · ${local.params}` : ''));
        }
        if (bench) {
          const bits = [];
          if (bench.overall != null) bits.push(`overall ${bench.overall}`);
          if (bench.quality != null) bits.push(`quality ${bench.quality}`);
          if (bench.tokPerSec != null) bits.push(`${Math.round(bench.tokPerSec)} tok/s`);
          if (bench.bestFor) bits.push(`best for ${bench.bestFor}`);
          titles.push(`local-bench${bench.suite ? ` (${bench.suite})` : ''}: ${bits.join(', ')}`
            + (bench.at ? ` — run ${bench.at.slice(0, 10)}` : ''));
        }
        if (desc) titles.unshift(`About: ${desc}`);
        const extraWords = [
          modalityWords.join(' '),
          isFree ? 'free open no cost' : '',
          price && price.reasoning === true ? 'reasoning thinking' : '',
        ].filter(Boolean).join(' ');
        return {
          desc,
          metaLine: parts.join('  ·  '),
          metaTitle: titles.join(' · ') || parts.join('  ·  '),
          // What the search box matches besides the model name — titles included so
          // terms like "intelligence" (benchmark metric) or "cutoff" still hit.
          searchText: [model.name, model.id, desc, parts.join(' '), extraWords, titles.join(' ')]
            .join('\n').toLowerCase(),
        };
      };
      const closeDialog = () => { setOpen(false); };

      // One pane's filtered list: name matches ranked first, then rows whose
      // description/meta satisfy EVERY token of the query ("free nemotron").
      const filterModels = (group, rawQuery) => {
        const q = rawQuery.trim();
        if (group.models.length <= 6 || q === '') return group.models;
        const nameHits = P.rankByName(group.models, q);
        const hitIds = new Set(nameHits.map((m) => m.id));
        const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
        const extras = group.models.filter((m) => {
          if (hitIds.has(m.id)) return false;
          const hay = enrich(m).searchText;
          return tokens.every((token) => hay.includes(token));
        });
        return [...nameHits, ...extras];
      };

      const settle = (result) => {
        if (result === undefined) return;
        if (result.ok) { closeDialog(); return; }
        setError(result.error.code === 'session/writer-held'
          ? t('error.sessionInUse')
          : t('error.action', { message: `${result.error.code}: ${result.error.message}` }));
      };

      const chooseModel = (group, model) => {
        if (current !== null && current.provider === group.id && current.model === model.id) {
          closeDialog();
          return;
        }
        setError(null);
        const effort = model.reasoning ? model.reasoning.defaultEffort : undefined;
        select({
          provider: group.id,
          model: model.id,
          ...(effort === undefined ? {} : { reasoningEffort: effort }),
        }).then(settle);
      };

      const chooseEffort = (effort) => {
        if (current === null || effectiveEffort === effort) return;
        setError(null);
        select({
          provider: current.provider,
          model: current.model,
          ...(effort === undefined ? {} : { reasoningEffort: effort }),
        }).then(settle);
      };

      // Teamwork toggle — mirrors the shipped TeamModeToggle: turning it OFF after the
      // session already sent model requests asks first (their confirmation overlay is fed
      // by an unreachable closure, so this seat owns an equivalent dialog).
      const applyTeam = (enabled) => {
        setTeamConfirm(false);
        if (typeof setTeamMode !== 'function') return;
        setTeamPending(true);
        setTeamMode(enabled).then(
          (failure) => { if (failure !== null) setError(t('team.failed', { message: failure })); },
          (err) => { setError(t('team.failed', { message: err instanceof Error ? err.message : String(err) })); },
        ).finally(() => { setTeamPending(false); });
      };
      const toggleTeam = (checked) => {
        if (!checked && modelSelection !== undefined && modelSelection !== null && modelSelection.lastUsed !== null) {
          setTeamConfirm(true);
          return;
        }
        applyTeam(checked);
      };

      const pendingFor = (group, model) => state.pending !== null
        && state.pending.provider === group.id && state.pending.model === model.id;

      const effortChips = () => {
        if (!reasoning) return null;
        const levels = [
          ...(reasoning.defaultEffort === undefined ? [{ id: undefined, name: t('effort.providerDefault') }] : []),
          ...reasoning.efforts,
        ];
        return h(
          'div',
          { className: 'mp-efforts', role: 'group', 'aria-label': t('effort.label') },
          h('span', { className: 'mp-efforts-label' }, t('effort.label')),
          levels.map((level) => h(
            'button',
            {
              key: String(level.id),
              type: 'button',
              className: 'mp-chip',
              'aria-pressed': effectiveEffort === level.id,
              disabled: busy,
              onClick: () => { chooseEffort(level.id); },
            },
            level.name,
          )),
        );
      };

      const statusNodes = [
        state.status === 'loading' ? h('div', { key: 'loading', className: 'mp-note' }, t('status.loading')) : null,
        state.error !== null ? h(
          'div',
          { key: 'load-error', className: 'mp-error' },
          h('span', null, t('error.action', { message: state.error })),
          h('button', { type: 'button', className: 'mp-retry', onClick: load }, t('retry')),
        ) : null,
        ...state.failures.map((f) => h(
          'div',
          { key: `fail-${f.id}`, className: 'mp-warning' },
          h('span', null, t('warning.groupLoad', { name: f.id === 'deepseek-account' ? t('provider.account') : f.name, message: f.message })),
          h('button', { type: 'button', className: 'mp-retry', onClick: load }, t('retry')),
        )),
        error !== null ? h('div', { key: 'action-error', className: 'mp-error', role: 'alert' }, h('span', null, error)) : null,
      ];

      const providerStep = () => h(
        Fragment,
        null,
        h('div', { className: 'mp-heading' }, t('provider.heading')),
        statusNodes,
        groups.length === 0 && state.status === 'ready'
          ? h('div', { className: 'mp-note', role: 'status' }, t('empty.models'))
          : null,
        groups.map((group) => {
          const inUse = current !== null && current.provider === group.id && currentModel !== undefined;
          return h(
            'button',
            {
              key: group.id,
              type: 'button',
              className: 'mp-row',
              'aria-current': inUse,
              onClick: () => { setProviderId(group.id); setQuery(''); },
            },
            h(
              'span',
              { className: 'mp-copy' },
              h('span', { className: 'mp-name' }, group.label),
              h(
                'span',
                { className: 'mp-meta' },
                inUse
                  ? `${t('provider.count', { count: group.models.length })} · ${t('provider.inUse', { model: currentModel.name })}`
                  : t('provider.count', { count: group.models.length }),
              ),
            ),
            h('span', { className: 'mp-end' }, h(P.IconChevronRightOutlineRegular, { size: 16 })),
          );
        }),
      );

      const modelStep = (group) => {
        const showSearch = group.models.length > 6;
        const models = filterModels(group, query);
        return h(
          Fragment,
          null,
          h(
            'div',
            { className: 'mp-heading' },
            h(
              'button',
              { type: 'button', className: 'mp-back', onClick: () => { setProviderId(null); setQuery(''); } },
              h(P.IconChevronLeftOutlineRegular, { size: 14 }),
              t('model.back'),
            ),
            h('span', null, t('model.heading', { provider: group.label })),
          ),
          showSearch ? h(P.Input, {
            className: 'mp-search',
            type: 'text',
            role: 'searchbox',
            'aria-label': t('search.placeholder'),
            placeholder: t('search.placeholder'),
            value: query,
            readOnly: busy,
            'data-modal-autofocus': '',
            onChange: (event) => { setQuery(event.target.value); },
            // Enter settles the first visible result — the keyboard twin of clicking it.
            onKeyDown: (event) => {
              if (event.key !== 'Enter' || busy) return;
              const target = filterModels(group, query)[0];
              if (target === undefined) return;
              event.preventDefault();
              event.stopPropagation();
              chooseModel(group, target);
            },
          }) : null,
          statusNodes,
          models.length === 0
            ? h('div', { className: 'mp-note', role: 'status' }, t(group.models.length === 0 ? 'empty.models' : 'search.empty'))
            : models.map((model) => {
              const selected = current !== null && current.provider === group.id && current.model === model.id;
              const e = enrich(model);
              return h(
                Fragment,
                { key: model.id },
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'menuitemradio',
                    className: 'mp-row',
                    'aria-checked': selected,
                    disabled: busy,
                    // No `title` here: the Tooltip card owns row hover — a native title
                    // on the button would stack a second bubble over it.
                    onClick: () => { chooseModel(group, model); },
                  },
                  h(
                    'span',
                    { className: 'mp-copy' },
                    h('span', { className: 'mp-name' }, renderName(group, model, 'option')),
                    e.desc
                      ? h(
                        P.Tooltip,
                        { label: e.metaTitle, side: 'top', portal: true, maxWidth: 480 },
                        h('span', { className: 'mp-desc' }, e.desc),
                      )
                      : null,
                    e.metaLine
                      ? h(
                        P.Tooltip,
                        { label: e.metaTitle, side: 'top', portal: true, maxWidth: 480 },
                        h('span', { className: 'mp-meta2' }, e.metaLine),
                      )
                      : null,
                  ),
                  h(
                    'span',
                    { className: 'mp-end' },
                    pendingFor(group, model)
                      ? h(P.StateDot, { state: 'ongoing' })
                      : selected ? h(P.IconCheckOutlineRegular, { size: 16 }) : null,
                  ),
                ),
                selected ? effortChips() : null,
              );
            }),
        );
      };

      const teamToggle = teamMode === undefined ? null : h(
        'div',
        { className: 'mp-team' },
        h(
          P.Tooltip,
          { label: t('team.description'), side: 'top', delayMs: 300, maxWidth: 320, portal: true },
          h('span', { className: 'mp-team-label' }, t('team.label')),
        ),
        h(P.Switch, {
          checked: teamMode.enabled === true,
          disabled: locked || busy || teamPending || modelSelection === undefined,
          label: t('team.label'),
          onChange: toggleTeam,
        }),
      );

      const trigger = h(
        'button',
        {
          type: 'button',
          className: 'mp-trigger',
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-busy': busy,
          'aria-label': waiting || currentModel === undefined
            ? modelLabel
            : t('trigger.aria', { model: modelLabel }),
          title: effortLabel === undefined ? modelLabel : `${modelLabel} · ${effortLabel}`,
          disabled: locked,
          onClick: openDialog,
        },
        h(P.IconDataOutlineRegular, { className: 'mp-trigger-icon', size: 16 }),
        h(
          'span',
          { className: 'mp-trigger-label' },
          currentModel === undefined ? modelLabel : renderName(currentGroup, currentModel, 'trigger'),
        ),
        effortLabel === undefined ? null : h('span', { className: 'mp-trigger-effort' }, effortLabel),
        busy ? h(P.StateDot, { state: 'ongoing' }) : h(P.IconChevronDownOutlineRegular, { className: 'mp-chevron' }),
      );

      return h(
        'div',
        { className: 'mp-root' },
        h('style', null, CSS),
        h('div', { className: 'mp-seatrow' }, trigger, teamToggle),
        h(
          P.Modal,
          {
            open,
            onClose: closeDialog,
            title: t('dialog.title'),
            closeLabel: t('dialog.close'),
            className: 'mp-dialog',
          },
          h('div', { className: 'mp-body', ref: bodyRef, onKeyDown: onBodyKeyDown }, activeGroup === undefined ? providerStep() : modelStep(activeGroup)),
        ),
        h(
          P.Modal,
          {
            open: teamConfirm,
            onClose: () => { setTeamConfirm(false); },
            title: t('team.disableTitle'),
            closeLabel: t('team.disableClose'),
            className: 'mp-dialog',
            footer: h(
              'div',
              { className: 'mp-confirm-footer' },
              h('button', { type: 'button', className: 'mp-btn', onClick: () => { setTeamConfirm(false); } }, t('team.disableCancel')),
              h('button', { type: 'button', className: 'mp-btn mp-btn-primary', onClick: () => { applyTeam(false); } }, t('team.disableConfirm')),
            ),
          },
          h('p', { className: 'mp-confirm-text' }, t('team.disableDescription')),
          h('p', { className: 'mp-confirm-text' }, t('team.disableWarning')),
        ),
      );
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'modelDirectories'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en, de }), 'model-picker: dictionaries');
        refreshMeta();
        // Teamwork switch beside the picker: same remote as the shipped options entry.
        // Absent agent-team plugin → the nested inject never fires → switch stays hidden.
        ctx.inject(['remote', 'remote.agentTeams'], (scope) => {
          teamBridge = (sessionId, enabled) => scope.remote.agentTeams
            .setEnabled(sessionId, enabled)
            .then((r) => (r && r.ok ? null : String((r && r.error && r.error.message) || 'unknown error')));
        });
        const models = ctx.modelDirectories;
        const sessions = ctx.sessions;
        ctx.slots.inject('conversation.input.model', () => ctx.slots.register({
          name: 'conversation.input.model',
          // Lowest priority renders in a single slot; the shipped seat sits at 0. Verified
          // in the browser: without this the registration is refused as a priority clash.
          priority: -1,
          locale: NS,
          // No `children`: the shipped seat already declares the label/options child slots and a
          // second declaration is refused by the slot core. The name and badge render directly.
          inject: (sessionId) => {
            const directory = models.directoryFor(sessionId);
            const available = sessions.subagentAddress(sessionId) === undefined;
            return {
              available,
              directory: directory.store,
              load: () => {
                if (available) directory.load().catch(() => { /* surfaced on the store */ });
              },
              resolveText: (text) => ctx.locale.resolveText(text),
              select: (selection) => (available ? directory.select(selection) : Promise.resolve(undefined)),
              setTeamMode: (enabled) => (teamBridge
                ? teamBridge(sessionId, enabled)
                : Promise.resolve('agent teamwork is unavailable')),
            };
          },
        }, ModelPicker));
      },
    };
  },
});
