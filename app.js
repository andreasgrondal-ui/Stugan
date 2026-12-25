(function () {
  'use strict';

  const CONFIG = window.STUGA_CONFIG;
  if (!CONFIG) {
    console.error('STUGA_CONFIG saknas.');
    return;
  }

  const STORAGE_KEY = 'stugan_hub_state_v1';
  const THEME_KEY = 'stugan_theme_v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CURRENT_VIEWBOX_KEY = `${CONFIG.map.viewBoxWidth}x${CONFIG.map.viewBoxHeight}`;

  const PRIORITY_META = {
    high: { label: 'Hög', rank: 0 },
    medium: { label: 'Normal', rank: 1 },
    low: { label: 'Låg', rank: 2 }
  };

  const INVENTORY_META = {
    out: { label: 'Slut – köp nytt', shortLabel: 'Slut', rank: 0 },
    low: { label: 'Snart slut', shortLabel: 'Snart slut', rank: 1 },
    in_stock: { label: 'Finns i lager', shortLabel: 'Finns', rank: 2 }
  };

  // =========================================================================
  // Applikationens tillstånd (State)
  // =========================================================================
  let state = loadState();

  const ui = {
    activeTab: 'shutdown',       // 'shutdown' | 'todo'
    categoryFilter: 'all',       // 'all' | 'water' | 'other'
    phaseFilter: 'all',          // 'all' | 'runda1' | 'runda2'
    shutdownSubView: 'map',      // 'map' | 'remaining'
    filterDrawerOpen: false,
    remainingGroupBy: 'department', // 'department' | 'building' | 'phase'
    showOptionalInRemaining: false,
    remainingCheckedOpen: false,
    calibrationMode: false,
    calibrationBuildingId: CONFIG.buildings[0].id,
    openHouseId: null,
    houseInnerTab: 'checklist',  // 'checklist' | 'floorplan'
    houseCategoryFilter: 'all',
    housePhaseFilter: 'all',
    housePhaseDrawerOpen: false,
    houseCheckedOpen: false,
    todoSubView: 'inventory',    // 'inventory' | 'tasks'
    invFilter: 'all',            // 'all' | 'buy' | 'in_stock'
    todoStatusFilter: 'open',    // 'open' | 'done' | 'all'
    todoTagFilter: 'all'
  };

  let toastTimer = null;

  // =========================================================================
  // Lagring (localStorage)
  // =========================================================================
  function createDefaultState() {
    return {
      version: 2,
      shutdown: {
        items: {},    // itemId: { checked: bool, na: bool }
        handoffs: {}  // sourceItemId: true (när nästa-steg-raden bockats av)
      },
      calibrationViewBox: CURRENT_VIEWBOX_KEY,
      calibration: {}, // buildingId: { cx, cy, w, h, angle }
      inventory: (CONFIG.defaultInventory || []).map((item) => ({ ...item })),
      todos: (CONFIG.defaultTodos || []).map((t) => ({ ...t }))
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const sameViewBox = parsed.calibrationViewBox === CURRENT_VIEWBOX_KEY;
      return {
        version: 2,
        shutdown: {
          items: (parsed.shutdown && parsed.shutdown.items) ? parsed.shutdown.items : {},
          handoffs: (parsed.shutdown && parsed.shutdown.handoffs) ? parsed.shutdown.handoffs : {}
        },
        calibrationViewBox: CURRENT_VIEWBOX_KEY,
        calibration: sameViewBox && parsed.calibration ? parsed.calibration : {},
        inventory: Array.isArray(parsed.inventory)
          ? parsed.inventory
          : (CONFIG.defaultInventory || []).map((item) => ({ ...item })),
        todos: Array.isArray(parsed.todos) ? parsed.todos : []
      };
    } catch (err) {
      console.warn('Kunde inte läsa sparad data, använder standard:', err);
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Kunde inte spara till localStorage:', err);
      showToast('Kunde inte spara lokalt (fullt lagringsutrymme?)');
    }
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  function applyTheme(theme, persist) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    const meta = document.getElementById('themeColorMeta');
    if (meta) {
      meta.setAttribute('content', next === 'dark' ? '#14171A' : '#F3F6F3');
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }

    const btn = document.getElementById('toggleThemeBtn');
    const iconWrap = document.getElementById('themeIconWrap');
    if (btn && iconWrap) {
      const isDark = next === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.title = isDark ? 'Byt till ljust läge (normal)' : 'Byt till mörkt läge';
      btn.setAttribute('aria-label', btn.title);
      iconWrap.innerHTML = isDark
        ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }

    document.querySelectorAll('#themeChoiceBar .seg-btn').forEach((choiceBtn) => {
      const active = choiceBtn.dataset.themeChoice === next;
      choiceBtn.classList.toggle('is-active', active);
      choiceBtn.setAttribute('aria-selected', String(active));
    });
  }

  // =========================================================================
  // Hjälpfunktioner för hus, status och taggar
  // =========================================================================
  function getBuildingById(id) {
    return CONFIG.buildings.find((b) => b.id === id) || null;
  }

  function getBuildingRect(building) {
    const custom = state.calibration[building.id];
    const base = building.mapRect;
    return {
      cx: custom && typeof custom.cx === 'number' ? custom.cx : base.cx,
      cy: custom && typeof custom.cy === 'number' ? custom.cy : base.cy,
      w: custom && typeof custom.w === 'number' ? custom.w : base.w,
      h: custom && typeof custom.h === 'number' ? custom.h : base.h,
      angle: custom && typeof custom.angle === 'number' ? custom.angle : base.angle
    };
  }

  function getItemState(itemId) {
    const entry = state.shutdown.items[itemId];
    return {
      checked: Boolean(entry && entry.checked),
      na: Boolean(entry && entry.na)
    };
  }

  function setItemState(itemId, next) {
    const clean = {
      checked: Boolean(next.checked),
      na: Boolean(next.na)
    };
    if (!clean.checked && !clean.na) {
      delete state.shutdown.items[itemId];
    } else {
      state.shutdown.items[itemId] = clean;
    }
    if (!clean.checked && state.shutdown.handoffs) {
      delete state.shutdown.handoffs[itemId];
    }
    saveState();
  }

  function isHandoffDone(itemId) {
    return Boolean(state.shutdown.handoffs && state.shutdown.handoffs[itemId]);
  }

  function markHandoffDone(itemId, label) {
    if (!state.shutdown.handoffs) state.shutdown.handoffs = {};
    state.shutdown.handoffs[itemId] = true;
    saveState();
    renderAll();
    if (label) showToast(`${label} markerad som klar`);
  }

  function toggleItemChecked(itemId) {
    const current = getItemState(itemId);
    if (current.na) {
      // Om punkten var markerad Ej aktuellt, återställ den som aktiv punkt
      setItemState(itemId, { checked: false, na: false });
    } else {
      setItemState(itemId, { checked: !current.checked, na: false });
    }
    renderAll();
  }

  function toggleItemNa(itemId) {
    const current = getItemState(itemId);
    const nextNa = !current.na;
    setItemState(itemId, { checked: false, na: nextNa });
    renderAll();
    showToast(nextNa ? 'Markerad som ej aktuell denna gång' : 'Återställd som aktiv punkt');
  }

  function getPhaseLabel(phaseId) {
    const found = CONFIG.phases.find((p) => p.id === phaseId);
    return found ? found.label : phaseId;
  }

  function getPhaseShortLabel(phaseId) {
    const found = CONFIG.phases.find((p) => p.id === phaseId);
    return found ? found.shortLabel : phaseId;
  }

  function getCategoryLabel(catId) {
    if (catId === 'water') return 'Vatten';
    if (catId === 'other') return 'Övrigt';
    return 'Alla';
  }

  function getDepartments() {
    if (Array.isArray(CONFIG.departments) && CONFIG.departments.length > 0) {
      return CONFIG.departments;
    }
    return [
      { id: 'vatten', label: 'Vatten & avlopp', category: 'water', iconSvg: '' },
      { id: 'el_las', label: 'Övrigt', category: 'other', iconSvg: '' }
    ];
  }

  function getItemDepartmentId(item) {
    if (item && item.department) return item.department;
    return (item && item.category === 'water') ? 'vatten' : 'el_las';
  }

  function getDepartmentMeta(deptId) {
    const depts = getDepartments();
    const found = depts.find((d) => d.id === deptId);
    if (found) return found;
    return {
      id: deptId || 'el_las',
      label: 'Övrigt',
      category: 'other',
      iconSvg: depts[depts.length - 1] ? depts[depts.length - 1].iconSvg : ''
    };
  }

  function createDepartmentSectionCard(dept, countLabel) {
    const groupEl = document.createElement('section');
    groupEl.className = 'checklist-group';
    groupEl.innerHTML = `
      <div class="checklist-group-header">
        <h3 class="checklist-group-title">
          <span class="dept-icon-badge dept-${escapeHtml(dept.id)}" aria-hidden="true">${dept.iconSvg || ''}</span>
          <span class="checklist-group-title-text">${escapeHtml(dept.label)}</span>
        </h3>
        <span class="checklist-group-meta">${escapeHtml(countLabel)}</span>
      </div>
    `;
    return groupEl;
  }

  function getFilteredChecklist(building, phaseFilter, categoryFilter) {
    return building.checklist.filter((item) => {
      if (phaseFilter && phaseFilter !== 'all' && item.phase !== phaseFilter) {
        return false;
      }
      if (categoryFilter && categoryFilter !== 'all') {
        const itemCat = item.category || 'other';
        if (itemCat !== categoryFilter) return false;
      }
      return true;
    });
  }

  function getBuildingStats(building, phaseFilter, categoryFilter) {
    const items = getFilteredChecklist(building, phaseFilter, categoryFilter);
    let requiredTotal = 0;
    let requiredDone = 0;
    let optionalTotal = 0;
    let optionalDone = 0;
    let naCount = 0;

    for (const item of items) {
      const st = getItemState(item.id);
      if (st.na) {
        naCount += 1;
        continue;
      }
      if (item.optional) {
        optionalTotal += 1;
        if (st.checked) optionalDone += 1;
      } else {
        requiredTotal += 1;
        if (st.checked) requiredDone += 1;
      }
    }

    const anyActivity = requiredDone > 0 || optionalDone > 0 || naCount > 0;
    let status = 'red';
    let statusText = 'Ej påbörjad';

    if (requiredTotal > 0 && requiredDone === requiredTotal) {
      status = 'green';
      statusText = 'Klar';
    } else if (requiredTotal === 0 && items.length > 0 && anyActivity) {
      status = 'green';
      statusText = 'Klar';
    } else if (anyActivity) {
      status = 'yellow';
      statusText = 'Påbörjad';
    }

    return {
      requiredTotal,
      requiredDone,
      requiredRemaining: Math.max(0, requiredTotal - requiredDone),
      optionalTotal,
      optionalDone,
      naCount,
      status,
      statusText
    };
  }

  function getAllTodoTags() {
    const tags = CONFIG.buildings.map((b) => ({ id: b.id, label: b.name }));
    for (const extra of (CONFIG.extraTodoTags || [])) {
      tags.push(extra);
    }
    return tags;
  }

  function getTagLabel(tagId) {
    const found = getAllTodoTags().find((t) => t.id === tagId);
    return found ? found.label : 'Tomt / Allmänt';
  }

  // =========================================================================
  // Toast & Modaler
  // =========================================================================
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2400);
  }

  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.remove('is-open');
    if (modalId === 'houseModal') {
      ui.openHouseId = null;
    }
    const anyOpen = document.querySelector('.modal-backdrop.is-open');
    if (!anyOpen) {
      document.body.style.overflow = '';
    }
  }

  // =========================================================================
  // Rendering: Toppbar, Bottennavigering & Sammanfattning
  // =========================================================================
  function renderChrome() {
    const titleEl = document.getElementById('topbarTitle');
    const subEl = document.getElementById('topbarSubtitle');

    if (ui.activeTab === 'shutdown') {
      titleEl.textContent = 'Stugan';
      subEl.textContent = `Avstängning • ${CONFIG.buildings.length} byggnader`;
    } else {
      titleEl.textContent = 'To-Do';
      const outCount = state.inventory.filter((i) => i.status === 'out').length;
      const inStockCount = state.inventory.filter((i) => i.status === 'in_stock' || i.status === 'low').length;
      const openCount = state.todos.filter((t) => !t.done).length;
      if (ui.todoSubView === 'inventory') {
        subEl.textContent = outCount > 0
          ? `${outCount} slut – köp nytt • ${inStockCount} finns`
          : `${inStockCount} i lager • Allt finns`;
      } else {
        subEl.textContent = openCount === 0
          ? 'Inga öppna uppgifter'
          : `${openCount} ${openCount === 1 ? 'öppen uppgift' : 'öppna uppgifter'}`;
      }
    }

    // Flikpaneler
    document.getElementById('panelShutdown').classList.toggle('is-active', ui.activeTab === 'shutdown');
    document.getElementById('panelTodo').classList.toggle('is-active', ui.activeTab === 'todo');

    // Bottenflikar
    document.querySelectorAll('.nav-tab[data-tab]').forEach((btn) => {
      const active = btn.dataset.tab === ui.activeTab;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    // Badges på bottennavigering
    let totalRemainingAllPhases = 0;
    for (const b of CONFIG.buildings) {
      totalRemainingAllPhases += getBuildingStats(b, 'all').requiredRemaining;
    }
    const navShutdownBadge = document.getElementById('navShutdownBadge');
    navShutdownBadge.textContent = String(totalRemainingAllPhases);
    navShutdownBadge.style.display = totalRemainingAllPhases > 0 ? 'inline-flex' : 'none';

    const openTodos = state.todos.filter((t) => !t.done).length;
    const outItems = state.inventory.filter((i) => i.status === 'out').length;
    const todoBadgeTotal = openTodos + outItems;
    const navTodoBadge = document.getElementById('navTodoBadge');
    navTodoBadge.textContent = String(todoBadgeTotal);
    navTodoBadge.style.display = todoBadgeTotal > 0 ? 'inline-flex' : 'none';
  }

  function renderShutdownControlsAndSummary() {
    // Snabbfilter (Alla | Vatten | Övrigt)
    document.querySelectorAll('#categoryFilterBar .quick-pill').forEach((btn) => {
      const active = btn.dataset.category === ui.categoryFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    // Fasfilter inne i filterpanelen
    document.querySelectorAll('#phaseFilterBar .mini-chip').forEach((btn) => {
      const active = btn.dataset.phase === ui.phaseFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    // Subview switcher
    document.querySelectorAll('#shutdownSubViewBar .seg-btn').forEach((btn) => {
      const active = btn.dataset.subview === ui.shutdownSubView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const isRemaining = ui.shutdownSubView === 'remaining';
    document.getElementById('mapSubView').style.display = isRemaining ? 'none' : 'flex';
    document.getElementById('remainingSubView').style.display = isRemaining ? 'flex' : 'none';

    // Infällbar filterpanel (stängd som standard)
    const drawer = document.getElementById('shutdownFilterDrawer');
    if (drawer) {
      drawer.style.display = ui.filterDrawerOpen ? 'flex' : 'none';
    }
    const groupRow = document.getElementById('remainingGroupRow');
    if (groupRow) groupRow.style.display = isRemaining ? 'flex' : 'none';
    const optRow = document.getElementById('remainingOptionalRow');
    if (optRow) optRow.style.display = isRemaining ? 'flex' : 'none';

    // Aktiv-indikator på Filter-knappen
    const activeExtras = [];
    if (ui.phaseFilter !== 'all') activeExtras.push(getPhaseShortLabel(ui.phaseFilter));
    if (isRemaining && ui.remainingGroupBy !== 'department') {
      activeExtras.push(ui.remainingGroupBy === 'building' ? 'Per hus' : 'Per fas');
    }
    if (isRemaining && ui.showOptionalInRemaining) activeExtras.push('Valfria');

    const toggleBtn = document.getElementById('toggleFilterDrawerBtn');
    const toggleLabel = document.getElementById('filterDrawerBtnLabel');
    if (toggleBtn && toggleLabel) {
      toggleBtn.classList.toggle('is-open', ui.filterDrawerOpen);
      toggleBtn.classList.toggle('has-active', activeExtras.length > 0);
      toggleBtn.setAttribute('aria-expanded', String(ui.filterDrawerOpen));
      if (activeExtras.length === 1) {
        toggleLabel.textContent = activeExtras[0];
      } else if (activeExtras.length > 1) {
        toggleLabel.textContent = `Filter (${activeExtras.length})`;
      } else {
        toggleLabel.textContent = 'Filter';
      }
    }

    // Total progress för aktivt kategori- & fasfilter
    let totalReq = 0;
    let totalDone = 0;
    let housesDone = 0;

    for (const b of CONFIG.buildings) {
      const stats = getBuildingStats(b, ui.phaseFilter, ui.categoryFilter);
      totalReq += stats.requiredTotal;
      totalDone += stats.requiredDone;
      if (stats.status === 'green') housesDone += 1;
    }

    const remaining = Math.max(0, totalReq - totalDone);

    const housesDoneEl = document.getElementById('housesDoneSummary');
    if (housesDoneEl) {
      housesDoneEl.textContent = `${housesDone}/${CONFIG.buildings.length} klara`;
    }

    const remPill = document.getElementById('remainingCountPill');
    remPill.textContent = String(remaining);
    remPill.classList.toggle('is-done', remaining === 0);
  }

  // =========================================================================
  // Rendering: Interaktiv SVG-tomtkarta & Kalibrering
  // =========================================================================
  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, String(v));
      }
    }
    return el;
  }

  function renderMap() {
    const svg = document.getElementById('propertyMapSvg');
    svg.setAttribute('viewBox', `0 0 ${CONFIG.map.viewBoxWidth} ${CONFIG.map.viewBoxHeight}`);
    svg.classList.toggle('is-calibrating', ui.calibrationMode);
    svg.innerHTML = '';

    for (const building of CONFIG.buildings) {
      const rect = getBuildingRect(building);
      const stats = getBuildingStats(building, ui.phaseFilter, ui.categoryFilter);
      const isSelectedCal = ui.calibrationMode && ui.calibrationBuildingId === building.id;

      const g = createSvgEl('g', {
        class: `building-group status-${stats.status}${isSelectedCal ? ' is-selected-cal' : ''}`,
        'data-building-id': building.id,
        role: 'button',
        tabindex: '0',
        'aria-label': `${building.name}: ${stats.statusText} (${stats.requiredDone} av ${stats.requiredTotal})`
      });

      // Roterad takzon + generös träffyta för tummen
      const roofWrap = createSvgEl('g', {
        transform: `translate(${rect.cx}, ${rect.cy}) rotate(${rect.angle})`
      });

      const hitPad = 24;
      roofWrap.appendChild(createSvgEl('rect', {
        class: 'building-hit-area',
        x: -(rect.w / 2 + hitPad),
        y: -(rect.h / 2 + hitPad),
        width: rect.w + hitPad * 2,
        height: rect.h + hitPad * 2,
        rx: 18
      }));

      roofWrap.appendChild(createSvgEl('rect', {
        class: 'building-rect',
        x: -(rect.w / 2),
        y: -(rect.h / 2),
        width: rect.w,
        height: rect.h,
        rx: 10
      }));

      g.appendChild(roofWrap);

      // Upprätt etikett-pill över byggnaden (hålls alltid inom kartans gränser)
      const labelText = building.shortName || building.name;
      const statText = stats.status === 'green'
        ? '✓ Klar'
        : `${stats.requiredDone}/${stats.requiredTotal}`;

      const pillW = Math.max(128, labelText.length * 14.5 + 30);
      const pillH = 60;

      let badgeX = rect.cx + (building.labelOffset ? building.labelOffset.dx : 0);
      let badgeY = rect.cy + (building.labelOffset ? building.labelOffset.dy : 0);

      // Säkerställ att etiketten aldrig klipps i kanterna av viewBox
      const margin = 12;
      badgeX = Math.max(pillW / 2 + margin, Math.min(CONFIG.map.viewBoxWidth - pillW / 2 - margin, badgeX));
      badgeY = Math.max(pillH / 2 + margin, Math.min(CONFIG.map.viewBoxHeight - pillH / 2 - margin, badgeY));

      const badgeGroup = createSvgEl('g', {
        transform: `translate(${badgeX}, ${badgeY})`
      });

      badgeGroup.appendChild(createSvgEl('rect', {
        class: 'building-badge-bg',
        x: -pillW / 2,
        y: -pillH / 2,
        width: pillW,
        height: pillH,
        rx: 15
      }));

      const nameEl = createSvgEl('text', {
        class: 'building-badge-name',
        x: 0,
        y: -11
      });
      nameEl.textContent = labelText;
      badgeGroup.appendChild(nameEl);

      const statEl = createSvgEl('text', {
        class: 'building-badge-stat',
        x: 0,
        y: 13
      });
      statEl.textContent = statText;
      badgeGroup.appendChild(statEl);

      g.appendChild(badgeGroup);

      // Klick på byggnad i normalt läge öppnar husvyn
      g.addEventListener('click', (e) => {
        if (ui.calibrationMode) {
          // I kalibreringsläge hanterar SVG-elementets klicklyssnare placeringen av valt hus
          return;
        }
        e.stopPropagation();
        openHouseModal(building.id);
      });

      g.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !ui.calibrationMode) {
          e.preventDefault();
          openHouseModal(building.id);
        }
      });

      svg.appendChild(g);
    }

    renderQuickBuildingCards();
    renderCalibrationPanel();
  }

  function renderQuickBuildingCards() {
    const grid = document.getElementById('buildingQuickGrid');
    grid.innerHTML = '';

    CONFIG.buildings.forEach((building, index) => {
      const stats = getBuildingStats(building, ui.phaseFilter, ui.categoryFilter);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `building-quick-card${index === 0 ? ' full-span' : ''}`;
      card.setAttribute('data-open-building', building.id);

      const statLabel = stats.status === 'green'
        ? '✓ Klar'
        : `${stats.requiredDone}/${stats.requiredTotal}`;

      card.innerHTML = `
        <div class="building-quick-left">
          <span class="status-dot ${stats.status}" aria-hidden="true"></span>
          <div style="min-width:0;">
            <div class="building-quick-name">${escapeHtml(building.name)}</div>
            <div class="building-quick-sub">${escapeHtml(building.subtitle)}</div>
          </div>
        </div>
        <span class="building-quick-stat ${stats.status}">${statLabel}</span>
      `;

      card.addEventListener('click', () => {
        if (ui.calibrationMode) {
          ui.calibrationBuildingId = building.id;
          renderMap();
          showToast(`Valde ${building.name} för kalibrering`);
        } else {
          openHouseModal(building.id);
        }
      });

      grid.appendChild(card);
    });
  }

  function renderCalibrationPanel() {
    const panel = document.getElementById('calibrationPanel');
    const shouldShow = ui.calibrationMode && ui.activeTab === 'shutdown' && ui.shutdownSubView === 'map';
    panel.style.display = shouldShow ? 'flex' : 'none';
    if (!shouldShow) return;

    const pillsWrap = document.getElementById('calBuildingPills');
    pillsWrap.innerHTML = '';
    for (const b of CONFIG.buildings) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cal-pill${b.id === ui.calibrationBuildingId ? ' is-active' : ''}`;
      btn.textContent = b.name;
      btn.addEventListener('click', () => {
        ui.calibrationBuildingId = b.id;
        renderMap();
      });
      pillsWrap.appendChild(btn);
    }

    const activeBuilding = getBuildingById(ui.calibrationBuildingId) || CONFIG.buildings[0];
    const r = getBuildingRect(activeBuilding);

    document.getElementById('calCoordReadout').textContent =
      `${activeBuilding.id}: { cx: ${Math.round(r.cx)}, cy: ${Math.round(r.cy)}, w: ${Math.round(r.w)}, h: ${Math.round(r.h)}, angle: ${Math.round(r.angle)} }`;

    document.getElementById('calWSlider').value = String(Math.round(r.w));
    document.getElementById('calWVal').textContent = String(Math.round(r.w));
    document.getElementById('calHSlider').value = String(Math.round(r.h));
    document.getElementById('calHVal').textContent = String(Math.round(r.h));
    document.getElementById('calAngleSlider').value = String(Math.round(r.angle));
    document.getElementById('calAngleVal').textContent = `${Math.round(r.angle)}°`;

    // Byt plats-dropdown
    const swapSelect = document.getElementById('calSwapSelect');
    const currentVal = swapSelect.value;
    swapSelect.innerHTML = '<option value="">Byt plats med...</option>';
    for (const b of CONFIG.buildings) {
      if (b.id === activeBuilding.id) continue;
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = b.name;
      if (b.id === currentVal) opt.selected = true;
      swapSelect.appendChild(opt);
    }
  }

  function updateCalibrationRect(buildingId, partial) {
    const building = getBuildingById(buildingId);
    if (!building) return;
    const current = getBuildingRect(building);
    const next = {
      cx: clamp(Math.round(partial.cx !== undefined ? partial.cx : current.cx), 20, CONFIG.map.viewBoxWidth - 20),
      cy: clamp(Math.round(partial.cy !== undefined ? partial.cy : current.cy), 20, CONFIG.map.viewBoxHeight - 20),
      w: clamp(Math.round(partial.w !== undefined ? partial.w : current.w), 40, 280),
      h: clamp(Math.round(partial.h !== undefined ? partial.h : current.h), 40, 220),
      angle: clamp(Math.round(partial.angle !== undefined ? partial.angle : current.angle), -45, 45)
    };
    state.calibration[buildingId] = next;
    saveState();
    renderMap();
  }

  function handleMapCalibrationClick(event) {
    if (!ui.calibrationMode) return;
    const svg = document.getElementById('propertyMapSvg');
    const pt = svg.createSVGPoint();
    pt.x = event.clientX;
    pt.y = event.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const svgPt = pt.matrixTransform(ctm.inverse());
    updateCalibrationRect(ui.calibrationBuildingId, {
      cx: svgPt.x,
      cy: svgPt.y
    });
  }

  // =========================================================================
  // Rendering: Husvy-modal (Checklista + Planlösning)
  // =========================================================================
  function openHouseModal(buildingId) {
    ui.openHouseId = buildingId;
    ui.houseInnerTab = 'checklist';
    ui.houseCategoryFilter = ui.categoryFilter;
    ui.housePhaseFilter = ui.phaseFilter;
    ui.housePhaseDrawerOpen = false;
    ui.houseCheckedOpen = false;
    renderHouseModal();
    openModal('houseModal');
  }

  function renderHouseModal() {
    if (!ui.openHouseId) return;
    const building = getBuildingById(ui.openHouseId);
    if (!building) return;

    document.getElementById('houseModalTitle').textContent = building.name;
    document.getElementById('houseModalSubtitle').textContent = building.subtitle;

    const stats = getBuildingStats(building, ui.housePhaseFilter, ui.houseCategoryFilter);
    const statusDot = document.getElementById('houseStatusDot');
    if (statusDot) statusDot.className = `status-dot ${stats.status}`;
    const countPill = document.getElementById('houseStatusCount');
    if (countPill) {
      countPill.textContent = `${stats.requiredDone}/${stats.requiredTotal}`;
      countPill.className = `house-count-pill ${stats.status}`;
    }

    // Planlösning-knapp i modalens header
    const isFloorplan = ui.houseInnerTab === 'floorplan';
    const fpBtn = document.getElementById('toggleHouseFloorplanBtn');
    if (fpBtn) {
      fpBtn.textContent = isFloorplan ? 'Checklista' : 'Planlösning';
      fpBtn.classList.toggle('is-active', isFloorplan);
      fpBtn.setAttribute('aria-pressed', String(isFloorplan));
    }
    document.getElementById('houseChecklistPanel').style.display = isFloorplan ? 'none' : 'flex';
    document.getElementById('houseFloorplanPanel').style.display = isFloorplan ? 'block' : 'none';

    // Kategorifilter inne i husmodalen
    document.querySelectorAll('#houseCategoryFilterBar .quick-pill').forEach((btn) => {
      const active = btn.dataset.houseCategory === ui.houseCategoryFilter;
      btn.classList.toggle('is-active', active);
    });

    // Infällbart fasfilter inne i husmodalen
    document.querySelectorAll('#housePhaseFilterBar .mini-chip').forEach((btn) => {
      const active = btn.dataset.housePhase === ui.housePhaseFilter;
      btn.classList.toggle('is-active', active);
    });

    const housePhaseDrawer = document.getElementById('housePhaseDrawer');
    if (housePhaseDrawer) {
      housePhaseDrawer.style.display = ui.housePhaseDrawerOpen ? 'flex' : 'none';
    }
    const housePhaseBtn = document.getElementById('toggleHousePhaseBtn');
    const housePhaseLabel = document.getElementById('housePhaseBtnLabel');
    if (housePhaseBtn && housePhaseLabel) {
      const hasPhase = ui.housePhaseFilter !== 'all';
      housePhaseBtn.classList.toggle('is-open', ui.housePhaseDrawerOpen);
      housePhaseBtn.classList.toggle('has-active', hasPhase);
      housePhaseBtn.setAttribute('aria-expanded', String(ui.housePhaseDrawerOpen));
      housePhaseLabel.textContent = hasPhase ? getPhaseShortLabel(ui.housePhaseFilter) : 'Fas';
    }

    if (!isFloorplan) {
      renderHouseChecklist(building);
      const houseHasProgress = building.checklist.some((i) => {
        const st = getItemState(i.id);
        return st.checked || st.na;
      });
      const resetHouseBtn = document.getElementById('resetHouseBtn');
      if (resetHouseBtn) {
        resetHouseBtn.classList.toggle('has-progress', houseHasProgress);
      }
    } else {
      renderHouseFloorplan(building);
    }
  }

  function renderCheckedSectionInto(targetEl, checkedEntries, isOpen, onToggleOpen, rowOpts) {
    targetEl.innerHTML = '';
    if (!checkedEntries || checkedEntries.length === 0) return;

    const section = document.createElement('section');
    section.className = 'checked-section';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'checked-toggle-bar';
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.innerHTML = `
      <span class="checked-toggle-left">
        <span>Avbockade aktiviteter</span>
        <span class="checked-count-badge">${checkedEntries.length}</span>
      </span>
      <span class="checked-chevron" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </span>
    `;
    toggleBtn.addEventListener('click', onToggleOpen);
    section.appendChild(toggleBtn);

    if (isOpen) {
      const body = document.createElement('div');
      body.className = 'checked-body';
      body.innerHTML = '<div class="checked-hint-bar">Tryck på en aktivitet för att återställa den</div>';
      const ul = document.createElement('ul');
      ul.className = 'checklist-items';
      for (const entry of checkedEntries) {
        ul.appendChild(buildChecklistRow(entry.item, {
          showBuilding: Boolean(rowOpts && rowOpts.showBuilding),
          buildingName: entry.buildingName || '',
          showDepartment: Boolean(rowOpts && rowOpts.showDepartment),
          showZone: Boolean(rowOpts && rowOpts.showZone),
          showPhase: Boolean(rowOpts && rowOpts.showPhase)
        }));
      }
      body.appendChild(ul);
      section.appendChild(body);
    }

    targetEl.appendChild(section);
  }

  function buildHandoffRow(item) {
    if (!item || !item.handoff || !Array.isArray(item.handoff.targets)) return null;
    if (isHandoffDone(item.id)) return null;

    const targets = item.handoff.targets
      .map((id) => getBuildingById(id))
      .filter(Boolean);
    if (targets.length === 0) return null;

    const targetInfos = targets.map((b) => {
      const st = getBuildingStats(b, 'runda1', 'water');
      return {
        building: b,
        remaining: st.requiredRemaining,
        done: st.requiredTotal > 0 && st.requiredRemaining === 0
      };
    });

    // Dölj automatiskt när alla målstugor redan är tömda
    if (targetInfos.every((t) => t.done)) return null;

    const li = document.createElement('li');
    li.className = 'flow-handoff-row is-promoted';

    const targetNames = targetInfos.map((t) => t.building.name).join(' & ');

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'check-box-btn';
    checkBtn.setAttribute('aria-pressed', 'false');
    checkBtn.setAttribute('aria-label', `Markera klar: ${targetNames}`);
    checkBtn.title = `Bocka av när du är klar med ${targetNames}`;
    checkBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    checkBtn.addEventListener('click', () => {
      markHandoffDone(item.id, targetNames);
    });
    li.appendChild(checkBtn);

    const content = document.createElement('div');
    content.className = 'flow-handoff-content';

    const labelText = item.handoff.doneLabel || 'Gå vidare till';
    const labelEl = document.createElement('div');
    labelEl.className = 'flow-handoff-label';
    labelEl.textContent = labelText;
    content.appendChild(labelEl);

    const linksWrap = document.createElement('div');
    linksWrap.className = 'flow-handoff-links';

    for (const info of targetInfos) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `flow-jump-btn${info.done ? ' is-done' : ''}`;
      if (info.done) {
        btn.innerHTML = `<span>✓ ${escapeHtml(info.building.name)}</span><span class="flow-jump-meta">Klar</span>`;
      } else {
        btn.innerHTML = `<span>${escapeHtml(info.building.name)}</span><span class="flow-jump-meta">${info.remaining} kvar →</span>`;
      }
      btn.addEventListener('click', () => {
        openHouseModal(info.building.id);
      });
      linksWrap.appendChild(btn);
    }

    content.appendChild(linksWrap);
    li.appendChild(content);
    return li;
  }

  function renderHouseChecklist(building) {
    const container = document.getElementById('houseChecklistContainer');
    const checkedContainer = document.getElementById('houseCheckedContainer');
    container.innerHTML = '';
    checkedContainer.innerHTML = '';

    const items = getFilteredChecklist(building, ui.housePhaseFilter, ui.houseCategoryFilter);
    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Inga punkter i valt filter</h3>
          <p>Byt filter för kategori eller fas ovan för att se övriga punkter för ${escapeHtml(building.name)}.</p>
        </div>
      `;
      return;
    }

    // Separera aktiva (kvar) från avbockade / Ej aktuellt (som flyttar ner till egen lista)
    const activeItems = [];
    const checkedEntries = [];
    for (const item of items) {
      const st = getItemState(item.id);
      if (st.checked || st.na) {
        checkedEntries.push({ item });
      } else {
        activeItems.push(item);
      }
    }

    if (activeItems.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-state-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <h3>Allt klart i ${escapeHtml(building.name)}!</h3>
          <p>Alla aktiviteter i valt filter är avbockade. Öppna listan nedan om du vill se eller återställa någon punkt.</p>
        </div>
      `;
    } else {
      // Gruppera efter avdelningar/kategorier i fast ordning (som i Matlistan)
      const deptOrder = getDepartments().map((d) => d.id);
      const deptMap = new Map();
      for (const item of activeItems) {
        const dId = getItemDepartmentId(item);
        if (!deptMap.has(dId)) {
          deptMap.set(dId, []);
          if (!deptOrder.includes(dId)) deptOrder.push(dId);
        }
        deptMap.get(dId).push(item);
      }

      for (const dId of deptOrder) {
        const deptItems = deptMap.get(dId);
        if (!deptItems || deptItems.length === 0) continue;

        const dept = getDepartmentMeta(dId);
        const groupEl = createDepartmentSectionCard(dept, `${deptItems.length} kvar`);

        const ul = document.createElement('ul');
        ul.className = 'checklist-items';

        // När en punkt med nästa-steg-koppling bockats av (t.ex. ballofixkranen) ersätts den på sin plats
        // av en avbockningsbar rad för att gå vidare till Bastu och Joakims stuga
        for (const entry of checkedEntries) {
          const st = getItemState(entry.item.id);
          if (st.checked && entry.item.handoff && getItemDepartmentId(entry.item) === dId) {
            const handoffRow = buildHandoffRow(entry.item);
            if (handoffRow) ul.appendChild(handoffRow);
          }
        }

        for (const item of deptItems) {
          ul.appendChild(buildChecklistRow(item, {
            showBuilding: false,
            showDepartment: false,
            showZone: true,
            showPhase: ui.housePhaseFilter === 'all'
          }));
        }
        groupEl.appendChild(ul);
        container.appendChild(groupEl);
      }
    }

    // Ihopfällbar sektion längst ner för avbockade / Ej aktuellt (samma mönster som Matlistan)
    renderCheckedSectionInto(
      checkedContainer,
      checkedEntries,
      ui.houseCheckedOpen,
      () => {
        ui.houseCheckedOpen = !ui.houseCheckedOpen;
        renderHouseChecklist(building);
      },
      { showBuilding: false, showDepartment: true, showZone: true, showPhase: false }
    );
  }

  function renderHouseFloorplan(building) {
    const box = document.getElementById('houseFloorplanContent');
    if (building.floorplanImage) {
      box.innerHTML = `
        <img src="${escapeHtml(building.floorplanImage)}" alt="Planlösning för ${escapeHtml(building.name)}" />
        <p class="floorplan-note">${escapeHtml(building.subtitle)}</p>
      `;
    } else {
      box.innerHTML = `
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 10h11v11" />
          <path d="M14 10h7" />
          <path d="M9 10v4" />
        </svg>
        <strong style="font-size:0.98rem;">Planlösning för ${escapeHtml(building.name)}</strong>
        <p class="floorplan-note">${escapeHtml(building.floorplanNote || 'Ingen planlösningsbild inlagd ännu.')}</p>
        <code class="floorplan-code">floorplanImage: 'assets/plan-${escapeHtml(building.id)}.png'</code>
      `;
    }
  }

  function buildChecklistRow(item, options) {
    const st = getItemState(item.id);
    const li = document.createElement('li');
    li.className = `check-row${st.checked ? ' is-done' : ''}${st.na ? ' is-na' : ''}`;

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'check-box-btn';
    checkBtn.setAttribute('aria-pressed', String(st.checked));
    checkBtn.setAttribute('aria-label', st.checked ? `Avmarkera: ${item.text}` : `Markera klar: ${item.text}`);
    checkBtn.innerHTML = st.na
      ? '<span style="font-size:0.8rem;font-weight:800;">–</span>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    checkBtn.addEventListener('click', () => toggleItemChecked(item.id));

    const main = document.createElement('div');
    main.className = 'check-main';
    main.addEventListener('click', () => toggleItemChecked(item.id));

    const subParts = [];
    if (options && options.showBuilding && options.buildingName) {
      subParts.push(escapeHtml(options.buildingName));
    }
    if (options && options.showDepartment) {
      const dept = getDepartmentMeta(getItemDepartmentId(item));
      subParts.push(escapeHtml(dept.label));
    }
    if (options && options.showZone && item.zone && item.zone !== 'Allmänt') {
      subParts.push(escapeHtml(item.zone));
    }
    if (options && options.showPhase) {
      subParts.push(`<span style="white-space:nowrap;">${escapeHtml(getPhaseShortLabel(item.phase))}</span>`);
    }
    if (item.optional) {
      subParts.push('<span class="check-sub-opt">Valfri</span>');
    }
    if (st.na) {
      subParts.push('<span class="check-sub-na">Ej aktuellt</span>');
    }

    const showNaBtn = !st.checked;
    const hasSubRow = subParts.length > 0 || showNaBtn;

    main.innerHTML = `
      <div class="check-text">${escapeHtml(item.text)}</div>
      ${hasSubRow ? `<div class="check-sub-row"><span class="check-sub-text">${subParts.join(' · ')}</span></div>` : ''}
    `;

    if (showNaBtn) {
      const naBtn = document.createElement('button');
      naBtn.type = 'button';
      naBtn.className = `na-toggle-btn${st.na ? ' is-active' : ''}`;
      naBtn.textContent = st.na ? 'Aktivera' : 'Ej aktuellt';
      naBtn.title = st.na ? 'Gör punkten aktiv igen' : 'Markera som ej aktuell denna gång';
      naBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleItemNa(item.id);
      });
      main.querySelector('.check-sub-row').appendChild(naBtn);
    }

    li.appendChild(checkBtn);
    li.appendChild(main);
    return li;
  }

  // =========================================================================
  // Rendering: "Kvar att göra"-vy
  // =========================================================================
  function renderRemainingView() {
    document.querySelectorAll('[data-rem-group]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.remGroup === ui.remainingGroupBy);
    });
    const optBtn = document.getElementById('toggleRemainingOptionalBtn');
    optBtn.classList.toggle('is-active', ui.showOptionalInRemaining);
    optBtn.setAttribute('aria-pressed', String(ui.showOptionalInRemaining));

    const container = document.getElementById('remainingListContainer');
    const checkedContainer = document.getElementById('remainingCheckedContainer');
    container.innerHTML = '';
    checkedContainer.innerHTML = '';

    const entries = [];
    const checkedEntries = [];
    for (const building of CONFIG.buildings) {
      const items = getFilteredChecklist(building, ui.phaseFilter, ui.categoryFilter);
      for (const item of items) {
        const st = getItemState(item.id);
        if (st.checked || st.na) {
          checkedEntries.push({ building, buildingName: building.name, item });
          continue;
        }
        if (item.optional && !ui.showOptionalInRemaining) continue;
        entries.push({ building, item });
      }
    }

    if (entries.length === 0) {
      const filterDesc = [
        ui.categoryFilter === 'all' ? '' : getCategoryLabel(ui.categoryFilter),
        ui.phaseFilter === 'all' ? '' : getPhaseLabel(ui.phaseFilter)
      ].filter(Boolean).join(' • ') || 'stugavstängningen';

      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-state-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <h3>Allt klart i vald vy!</h3>
          <p>Det finns inga återstående ${ui.showOptionalInRemaining ? '' : 'obligatoriska '}punkter kvar för ${escapeHtml(filterDesc)}.</p>
        </div>
      `;
    } else if (ui.remainingGroupBy === 'department') {
      // Standardvy: uppdelat efter avdelningar/kategorier (samma känsla som Matlistan)
      const deptOrder = getDepartments().map((d) => d.id);
      const deptMap = new Map();
      for (const entry of entries) {
        const dId = getItemDepartmentId(entry.item);
        if (!deptMap.has(dId)) {
          deptMap.set(dId, []);
          if (!deptOrder.includes(dId)) deptOrder.push(dId);
        }
        deptMap.get(dId).push(entry);
      }

      for (const dId of deptOrder) {
        const dEntries = deptMap.get(dId);
        if (!dEntries || dEntries.length === 0) continue;

        dEntries.sort((a, b) => {
          const oa = typeof a.item.order === 'number' ? a.item.order : (a.item.phase === 'runda2' ? 90 : 50);
          const ob = typeof b.item.order === 'number' ? b.item.order : (b.item.phase === 'runda2' ? 90 : 50);
          return oa - ob;
        });

        const dept = getDepartmentMeta(dId);
        const groupEl = createDepartmentSectionCard(dept, `${dEntries.length} kvar`);

        const ul = document.createElement('ul');
        ul.className = 'checklist-items';
        for (const { building, item } of dEntries) {
          ul.appendChild(buildChecklistRow(item, {
            showBuilding: true,
            buildingName: building.name,
            showDepartment: false,
            showZone: true,
            showPhase: ui.phaseFilter === 'all'
          }));
        }
        groupEl.appendChild(ul);
        container.appendChild(groupEl);
      }
    } else if (ui.remainingGroupBy === 'building') {
      for (const building of CONFIG.buildings) {
        const bEntries = entries.filter((e) => e.building.id === building.id);
        if (bEntries.length === 0) continue;

        const stats = getBuildingStats(building, ui.phaseFilter, ui.categoryFilter);
        const groupEl = document.createElement('section');
        groupEl.className = 'checklist-group';

        const header = document.createElement('div');
        header.className = 'checklist-group-header';
        header.innerHTML = `
          <h3 class="checklist-group-title">
            <span class="status-dot ${stats.status}" aria-hidden="true"></span>
            <span class="checklist-group-title-text">${escapeHtml(building.name)}</span>
          </h3>
          <button type="button" class="btn btn-sm btn-secondary" style="min-height:30px;padding:0 10px;font-size:0.76rem;flex-shrink:0;">
            Öppna hus (${bEntries.length})
          </button>
        `;
        header.querySelector('button').addEventListener('click', () => openHouseModal(building.id));
        groupEl.appendChild(header);

        const ul = document.createElement('ul');
        ul.className = 'checklist-items';
        for (const { item } of bEntries) {
          ul.appendChild(buildChecklistRow(item, {
            showBuilding: false,
            showDepartment: true,
            showZone: true,
            showPhase: ui.phaseFilter === 'all'
          }));
        }
        groupEl.appendChild(ul);
        container.appendChild(groupEl);
      }
    } else {
      const phaseIds = ui.phaseFilter === 'all' ? ['runda1', 'runda2'] : [ui.phaseFilter];
      for (const pId of phaseIds) {
        const pEntries = entries.filter((e) => e.item.phase === pId);
        if (pEntries.length === 0) continue;

        const groupEl = document.createElement('section');
        groupEl.className = 'checklist-group';
        groupEl.innerHTML = `
          <div class="checklist-group-header">
            <h3 class="checklist-group-title">
              <span class="checklist-group-title-text">${escapeHtml(getPhaseLabel(pId))}</span>
            </h3>
            <span class="checklist-group-meta">${pEntries.length} kvar</span>
          </div>
        `;

        const ul = document.createElement('ul');
        ul.className = 'checklist-items';
        for (const { building, item } of pEntries) {
          ul.appendChild(buildChecklistRow(item, {
            showBuilding: true,
            buildingName: building.name,
            showDepartment: true,
            showZone: true,
            showPhase: false
          }));
        }
        groupEl.appendChild(ul);
        container.appendChild(groupEl);
      }
    }

    // Ihopfällbar sektion för avbockade aktiviteter i Kvar att göra-vyn
    renderCheckedSectionInto(
      checkedContainer,
      checkedEntries,
      ui.remainingCheckedOpen,
      () => {
        ui.remainingCheckedOpen = !ui.remainingCheckedOpen;
        renderRemainingView();
      },
      { showBuilding: true, showDepartment: true, showZone: false, showPhase: false }
    );
  }

  // =========================================================================
  // Rendering: To-Do-fliken (I lager + Att göra)
  // =========================================================================
  function populateTodoTagSelects() {
    const tags = getAllTodoTags();
    ['todoTagSelect', 'editTodoTag', 'invTagSelect', 'editInvTag'].forEach((selectId) => {
      const sel = document.getElementById(selectId);
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = '';
      for (const tag of tags) {
        const opt = document.createElement('option');
        opt.value = tag.id;
        opt.textContent = tag.label;
        sel.appendChild(opt);
      }
      if (prev && tags.some((t) => t.id === prev)) {
        sel.value = prev;
      } else if (selectId === 'todoTagSelect') {
        sel.value = 'allmant';
      } else if (selectId === 'invTagSelect') {
        sel.value = 'forrad';
      }
    });
  }

  function renderInventoryView() {
    // Filter-knappar
    document.querySelectorAll('#invFilterBar .seg-btn').forEach((btn) => {
      const active = btn.dataset.invFilter === ui.invFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const outItems = state.inventory.filter((i) => i.status === 'out');
    const lowItems = state.inventory.filter((i) => i.status === 'low');
    const needRestock = [...outItems, ...lowItems];

    // Badge på "I lager"-fliken
    const restockPill = document.getElementById('invRestockPill');
    if (outItems.length > 0) {
      restockPill.textContent = `${outItems.length} slut`;
      restockPill.classList.add('is-alert');
      restockPill.style.display = 'inline-flex';
    } else if (lowItems.length > 0) {
      restockPill.textContent = `${lowItems.length} låg`;
      restockPill.classList.remove('is-alert');
      restockPill.style.display = 'inline-flex';
    } else {
      restockPill.style.display = 'none';
    }

    // Banner överst när något är slut eller snart slut
    const banner = document.getElementById('restockBanner');
    if (needRestock.length > 0) {
      banner.style.display = 'flex';
      banner.classList.toggle('is-warn', outItems.length === 0);
      document.getElementById('restockBannerTitle').textContent = outItems.length > 0
        ? `Dags att köpa nytt (${outItems.length} slut${lowItems.length > 0 ? `, ${lowItems.length} snart slut` : ''})`
        : `Snart slut (${lowItems.length})`;
      document.getElementById('restockBannerSub').textContent = needRestock.map((i) => i.name).join(', ');
    } else {
      banner.style.display = 'none';
    }

    // Filtrera & sortera (Slut överst -> Snart slut -> Finns i lager)
    const filtered = state.inventory.filter((item) => {
      if (ui.invFilter === 'buy') return item.status === 'out' || item.status === 'low';
      if (ui.invFilter === 'in_stock') return item.status === 'in_stock';
      return true;
    });

    filtered.sort((a, b) => {
      const ra = (INVENTORY_META[a.status] || INVENTORY_META.in_stock).rank;
      const rb = (INVENTORY_META[b.status] || INVENTORY_META.in_stock).rank;
      if (ra !== rb) return ra - rb;
      return (a.name || '').localeCompare(b.name || '', 'sv');
    });

    const listEl = document.getElementById('inventoryList');
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <li class="empty-state">
          <h3>${ui.invFilter === 'buy' ? 'Inget behöver köpas just nu' : 'Inga varor i denna vy'}</h3>
          <p>${ui.invFilter === 'buy'
            ? 'Allt i lagret är markerat som tillgängligt. Markera en vara som Slut när den tar slut.'
            : 'Lägg till sådant ni har i lager i stugan ovan.'}</p>
        </li>
      `;
      return;
    }

    for (const item of filtered) {
      const meta = INVENTORY_META[item.status] || INVENTORY_META.in_stock;
      const li = document.createElement('li');
      li.className = `inv-card status-${item.status}`;

      const top = document.createElement('div');
      top.className = 'inv-card-top';

      const info = document.createElement('div');
      info.className = 'inv-card-info';
      info.innerHTML = `
        <div class="inv-title-row">
          <span class="inv-name">${escapeHtml(item.name)}</span>
          ${item.amount ? `<span class="inv-amount">${escapeHtml(item.amount)}</span>` : ''}
        </div>
        ${item.notes ? `<p class="todo-notes">${escapeHtml(item.notes)}</p>` : ''}
        <div class="check-meta-row">
          <span class="inv-status-pill ${escapeHtml(item.status)}">${escapeHtml(meta.label)}</span>
          <span class="meta-pill">${escapeHtml(getTagLabel(item.tag))}</span>
        </div>
      `;

      const actions = document.createElement('div');
      actions.className = 'todo-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'small-icon-btn';
      editBtn.title = 'Redigera lagervara';
      editBtn.setAttribute('aria-label', `Redigera ${item.name}`);
      editBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
      editBtn.addEventListener('click', () => openInvEditModal(item));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'small-icon-btn danger';
      delBtn.title = 'Ta bort lagervara';
      delBtn.setAttribute('aria-label', `Ta bort ${item.name}`);
      delBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
      delBtn.addEventListener('click', () => {
        state.inventory = state.inventory.filter((x) => x.id !== item.id);
        saveState();
        renderAll();
        showToast(`${item.name} borttagen från lagret`);
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      top.appendChild(info);
      top.appendChild(actions);

      // 3-stegs snabbväxlare direkt på kortet: Finns | Snart slut | Slut (köp nytt)
      const switcher = document.createElement('div');
      switcher.className = 'inv-status-switch';
      switcher.setAttribute('role', 'group');
      switcher.setAttribute('aria-label', `Lagerstatus för ${item.name}`);

      const options = [
        { id: 'in_stock', label: 'Finns' },
        { id: 'low', label: 'Snart slut' },
        { id: 'out', label: 'Slut – köp nytt' }
      ];
      for (const opt of options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `inv-state-btn ${opt.id}${item.status === opt.id ? ' is-active' : ''}`;
        btn.setAttribute('aria-pressed', String(item.status === opt.id));
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          if (item.status === opt.id) return;
          item.status = opt.id;
          item.updatedAt = Date.now();
          saveState();
          renderAll();
          if (opt.id === 'out') {
            showToast(`${item.name}: Slut – dags att köpa nytt`);
          } else if (opt.id === 'in_stock') {
            showToast(`${item.name}: Påfyllt i lager`);
          } else {
            showToast(`${item.name}: Markerad snart slut`);
          }
        });
        switcher.appendChild(btn);
      }

      li.appendChild(top);
      li.appendChild(switcher);
      listEl.appendChild(li);
    }
  }

  function openInvEditModal(item) {
    document.getElementById('editInvId').value = item.id;
    document.getElementById('editInvName').value = item.name;
    document.getElementById('editInvAmount').value = item.amount || '';
    document.getElementById('editInvTag').value = item.tag || 'forrad';
    document.getElementById('editInvStatus').value = item.status || 'in_stock';
    document.getElementById('editInvNotes').value = item.notes || '';
    openModal('invEditModal');
  }

  function renderTodoView() {
    // Subview switcher (I lager | Att göra)
    document.querySelectorAll('#todoSubViewBar .seg-btn').forEach((btn) => {
      const active = btn.dataset.todoSubview === ui.todoSubView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('inventorySubView').style.display = ui.todoSubView === 'inventory' ? 'flex' : 'none';
    document.getElementById('tasksSubView').style.display = ui.todoSubView === 'tasks' ? 'flex' : 'none';

    const openTasksCount = state.todos.filter((t) => !t.done).length;
    const tasksPill = document.getElementById('tasksOpenPill');
    tasksPill.textContent = String(openTasksCount);
    tasksPill.classList.toggle('is-done', openTasksCount === 0);

    renderInventoryView();

    // Statusfilter (Att göra)
    document.querySelectorAll('#todoStatusFilterBar .seg-btn').forEach((btn) => {
      const active = btn.dataset.todoStatus === ui.todoStatusFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    // Taggfilter
    const tagRow = document.getElementById('todoTagFilterRow');
    tagRow.innerHTML = '';
    const allTags = [{ id: 'all', label: 'Alla' }, ...getAllTodoTags()];
    for (const tag of allTags) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-chip${ui.todoTagFilter === tag.id ? ' is-active' : ''}`;
      btn.textContent = tag.label;
      btn.addEventListener('click', () => {
        ui.todoTagFilter = tag.id;
        renderTodoView();
      });
      tagRow.appendChild(btn);
    }

    // Filtrera & sortera uppgifter
    const filtered = state.todos.filter((todo) => {
      if (ui.todoStatusFilter === 'open' && todo.done) return false;
      if (ui.todoStatusFilter === 'done' && !todo.done) return false;
      if (ui.todoTagFilter !== 'all' && todo.tag !== ui.todoTagFilter) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      const ra = (PRIORITY_META[a.priority] || PRIORITY_META.medium).rank;
      const rb = (PRIORITY_META[b.priority] || PRIORITY_META.medium).rank;
      if (ra !== rb) return ra - rb;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    const listEl = document.getElementById('todoList');
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <li class="empty-state">
          <h3>Inga uppgifter matchar filtret</h3>
          <p>Lägg till en ny underhållspunkt ovan eller ändra filter för hus och status.</p>
        </li>
      `;
      return;
    }

    for (const todo of filtered) {
      const li = document.createElement('li');
      li.className = `todo-card${todo.done ? ' is-done' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'check-box-btn';
      checkBtn.setAttribute('aria-pressed', String(todo.done));
      checkBtn.setAttribute('aria-label', todo.done ? `Återöppna: ${todo.title}` : `Markera klar: ${todo.title}`);
      checkBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
      if (todo.done) {
        checkBtn.style.background = 'var(--status-green-strong)';
        checkBtn.style.borderColor = 'var(--status-green-strong)';
        checkBtn.style.color = 'var(--check-done-icon)';
      }
      checkBtn.addEventListener('click', () => {
        todo.done = !todo.done;
        saveState();
        renderAll();
      });

      const prio = PRIORITY_META[todo.priority] || PRIORITY_META.medium;
      const body = document.createElement('div');
      body.className = 'todo-body';
      body.innerHTML = `
        <div class="todo-title">${escapeHtml(todo.title)}</div>
        ${todo.notes ? `<p class="todo-notes">${escapeHtml(todo.notes)}</p>` : ''}
        <div class="check-meta-row">
          <span class="meta-pill">${escapeHtml(getTagLabel(todo.tag))}</span>
          <span class="prio-pill ${escapeHtml(todo.priority || 'medium')}">${escapeHtml(prio.label)}</span>
        </div>
      `;

      const actions = document.createElement('div');
      actions.className = 'todo-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'small-icon-btn';
      editBtn.title = 'Redigera uppgift';
      editBtn.setAttribute('aria-label', `Redigera ${todo.title}`);
      editBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
      editBtn.addEventListener('click', () => openTodoEditModal(todo));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'small-icon-btn danger';
      delBtn.title = 'Ta bort uppgift';
      delBtn.setAttribute('aria-label', `Ta bort ${todo.title}`);
      delBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
      delBtn.addEventListener('click', () => {
        state.todos = state.todos.filter((t) => t.id !== todo.id);
        saveState();
        renderAll();
        showToast('Uppgift borttagen');
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(checkBtn);
      li.appendChild(body);
      li.appendChild(actions);
      listEl.appendChild(li);
    }
  }

  function openTodoEditModal(todo) {
    document.getElementById('editTodoId').value = todo.id;
    document.getElementById('editTodoTitle').value = todo.title;
    document.getElementById('editTodoNotes').value = todo.notes || '';
    document.getElementById('editTodoTag').value = todo.tag || 'allmant';
    document.getElementById('editTodoPriority').value = todo.priority || 'medium';
    openModal('todoEditModal');
  }

  // =========================================================================
  // Backup (Export / Import JSON) & Säsongsåterställning
  // =========================================================================
  function exportBackup() {
    const payload = {
      app: 'Stugan',
      appVersion: CONFIG.appVersion,
      exportedAt: new Date().toISOString(),
      state
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `stugan-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup exporterad som JSON');
  }

  function importBackupFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.state || parsed;
        if (!incoming || typeof incoming !== 'object') {
          throw new Error('Ogiltigt format');
        }
        state = {
          version: 1,
          shutdown: {
            items: (incoming.shutdown && incoming.shutdown.items) ? incoming.shutdown.items : {}
          },
          calibration: incoming.calibration || {},
          todos: Array.isArray(incoming.todos) ? incoming.todos : []
        };
        saveState();
        renderAll();
        closeModal('settingsModal');
        showToast('Backup importerad!');
      } catch (err) {
        console.error(err);
        showToast('Kunde inte läsa JSON-filen');
      }
    };
    reader.readAsText(file);
  }

  function openResetConfirmModal(buildingId) {
    ui.pendingResetBuildingId = buildingId || null;
    const titleEl = document.getElementById('resetSeasonModalTitle');
    const leadEl = document.getElementById('resetConfirmLead');
    const subEl = document.getElementById('resetConfirmSub');
    const confirmBtn = document.getElementById('confirmResetSeasonBtn');

    if (ui.pendingResetBuildingId) {
      const b = getBuildingById(ui.pendingResetBuildingId);
      if (!b) return;
      const markedCount = b.checklist.filter((i) => {
        const st = getItemState(i.id);
        return st.checked || st.na;
      }).length;
      titleEl.textContent = `Nollställa ${b.name}?`;
      leadEl.innerHTML = markedCount > 0
        ? `Detta rensar <strong>${markedCount} ${markedCount === 1 ? 'markering' : 'markeringar'}</strong> i <strong>${escapeHtml(b.name)}</strong> så att huset återställs till rött.`
        : `<strong>${escapeHtml(b.name)}</strong> är redan nollställt (0 avbockningar).`;
      subEl.textContent = 'Övriga hus, ditt lager och din To-Do-lista påverkas inte.';
      confirmBtn.textContent = 'Ja, nollställ huset';
    } else {
      const totalMarked = Object.keys(state.shutdown.items).length;
      titleEl.textContent = 'Nollställa hela avstängningen?';
      leadEl.innerHTML = totalMarked > 0
        ? `Detta rensar <strong>alla avbockningar och "Ej aktuellt"-markeringar (${totalMarked} st)</strong> för samtliga fem hus så att alla hus återställs till rött inför nästa säsong.`
        : 'Alla fem hus är redan nollställda (0 avbockningar).';
      subEl.textContent = 'Ditt lager, din To-Do-lista och eventuella kalibrerade kartkoordinater påverkas inte.';
      confirmBtn.textContent = 'Ja, nollställ allt';
    }
    openModal('resetSeasonModal');
  }

  function executeReset() {
    if (ui.pendingResetBuildingId) {
      const b = getBuildingById(ui.pendingResetBuildingId);
      if (b) {
        for (const item of b.checklist) {
          delete state.shutdown.items[item.id];
          if (state.shutdown.handoffs) delete state.shutdown.handoffs[item.id];
        }
        saveState();
        closeModal('resetSeasonModal');
        renderAll();
        showToast(`${b.name} är nollställt`);
      }
      ui.pendingResetBuildingId = null;
      return;
    }

    state.shutdown.items = {};
    state.shutdown.handoffs = {};
    saveState();
    closeModal('resetSeasonModal');
    closeModal('settingsModal');
    renderAll();
    showToast('Avstängningen är nollställd inför nästa säsong');
  }

  // =========================================================================
  // Master render & Händelselyssnare
  // =========================================================================
  function renderAll() {
    renderChrome();
    renderShutdownControlsAndSummary();
    renderMap();
    renderRemainingView();
    renderTodoView();
    if (ui.openHouseId) {
      renderHouseModal();
    }
  }

  function bindEvents() {
    // Bottennavigering
    document.querySelectorAll('.nav-tab[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.activeTab = btn.dataset.tab;
        if (ui.activeTab !== 'shutdown') {
          ui.calibrationMode = false;
        }
        renderAll();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    // Snabbfilter (Alla | Vatten | Övrigt)
    document.querySelectorAll('#categoryFilterBar .quick-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.categoryFilter = btn.dataset.category;
        renderAll();
      });
    });

    // Infällbar filterpanel (huvudvy)
    document.getElementById('toggleFilterDrawerBtn').addEventListener('click', () => {
      ui.filterDrawerOpen = !ui.filterDrawerOpen;
      renderShutdownControlsAndSummary();
    });

    // Fasfilter (i filterpanelen)
    document.querySelectorAll('#phaseFilterBar .mini-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.phaseFilter = btn.dataset.phase;
        renderAll();
      });
    });

    // Vyväljare: Tomtkarta | Kvar att göra
    document.querySelectorAll('#shutdownSubViewBar .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.shutdownSubView = btn.dataset.subview;
        if (ui.shutdownSubView !== 'map') {
          ui.calibrationMode = false;
        }
        renderAll();
      });
    });

    // Kvar att göra – gruppering & valfria
    document.querySelectorAll('[data-rem-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.remainingGroupBy = btn.dataset.remGroup;
        renderShutdownControlsAndSummary();
        renderRemainingView();
      });
    });

    document.getElementById('toggleRemainingOptionalBtn').addEventListener('click', () => {
      ui.showOptionalInRemaining = !ui.showOptionalInRemaining;
      renderShutdownControlsAndSummary();
      renderRemainingView();
    });

    // Kalibreringsläge (öppnas från Inställningar)
    document.getElementById('openCalibrationFromSettingsBtn').addEventListener('click', () => {
      ui.activeTab = 'shutdown';
      ui.shutdownSubView = 'map';
      ui.calibrationMode = true;
      closeModal('settingsModal');
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Kalibreringsläge aktivt');
    });

    document.getElementById('closeCalibrationBtn').addEventListener('click', () => {
      ui.calibrationMode = false;
      renderAll();
    });

    // Klick på SVG-kartan i kalibreringsläge
    document.getElementById('propertyMapSvg').addEventListener('click', handleMapCalibrationClick);

    // Finjustering (nudge)
    document.querySelectorAll('.cal-nudge-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dx, dy] = btn.dataset.nudge.split(',').map(Number);
        const b = getBuildingById(ui.calibrationBuildingId);
        if (!b) return;
        const r = getBuildingRect(b);
        updateCalibrationRect(b.id, { cx: r.cx + dx, cy: r.cy + dy });
      });
    });

    // Sliders (Bredd, Höjd, Vinkel)
    document.getElementById('calWSlider').addEventListener('input', (e) => {
      updateCalibrationRect(ui.calibrationBuildingId, { w: Number(e.target.value) });
    });
    document.getElementById('calHSlider').addEventListener('input', (e) => {
      updateCalibrationRect(ui.calibrationBuildingId, { h: Number(e.target.value) });
    });
    document.getElementById('calAngleSlider').addEventListener('input', (e) => {
      updateCalibrationRect(ui.calibrationBuildingId, { angle: Number(e.target.value) });
    });

    // Byt kartplats mellan två hus
    document.getElementById('calSwapBtn').addEventListener('click', () => {
      const otherId = document.getElementById('calSwapSelect').value;
      if (!otherId) {
        showToast('Välj först vilket hus du vill byta plats med');
        return;
      }
      const b1 = getBuildingById(ui.calibrationBuildingId);
      const b2 = getBuildingById(otherId);
      if (!b1 || !b2) return;
      const r1 = getBuildingRect(b1);
      const r2 = getBuildingRect(b2);
      state.calibration[b1.id] = { ...r2 };
      state.calibration[b2.id] = { ...r1 };
      saveState();
      renderMap();
      showToast(`Bytte plats på ${b1.name} och ${b2.name}`);
    });

    // Kopiera koordinater för config.js
    document.getElementById('copyCalConfigBtn').addEventListener('click', async () => {
      const lines = CONFIG.buildings.map((b) => {
        const r = getBuildingRect(b);
        return `// ${b.name}\nmapRect: { cx: ${Math.round(r.cx)}, cy: ${Math.round(r.cy)}, w: ${Math.round(r.w)}, h: ${Math.round(r.h)}, angle: ${Math.round(r.angle)} }`;
      });
      const text = lines.join('\n\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast('Koordinater kopierade till urklipp!');
      } catch {
        window.prompt('Kopiera koordinaterna nedan:', text);
      }
    });

    // Återställ standardkoordinater
    document.getElementById('resetCalCoordsBtn').addEventListener('click', () => {
      state.calibration = {};
      saveState();
      renderMap();
      showToast('Kartpositioner återställda till standard');
    });

    // Husmodalens Planlösning-knapp, snabbfilter & infällbara fasfilter
    document.getElementById('toggleHouseFloorplanBtn').addEventListener('click', () => {
      ui.houseInnerTab = ui.houseInnerTab === 'floorplan' ? 'checklist' : 'floorplan';
      renderHouseModal();
    });

    document.querySelectorAll('#houseCategoryFilterBar .quick-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.houseCategoryFilter = btn.dataset.houseCategory;
        renderHouseModal();
      });
    });

    document.getElementById('toggleHousePhaseBtn').addEventListener('click', () => {
      ui.housePhaseDrawerOpen = !ui.housePhaseDrawerOpen;
      renderHouseModal();
    });

    document.querySelectorAll('#housePhaseFilterBar .mini-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.housePhaseFilter = btn.dataset.housePhase;
        ui.housePhaseDrawerOpen = false;
        renderHouseModal();
      });
    });

    // To-Do: Vyväljare (I lager | Att göra)
    document.querySelectorAll('#todoSubViewBar .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.todoSubView = btn.dataset.todoSubview;
        renderAll();
      });
    });

    // Lager: Lägg till vara som finns hemma
    document.getElementById('addInventoryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('invNameInput');
      const amountInput = document.getElementById('invAmountInput');
      const notesInput = document.getElementById('invNotesInput');
      const tagSelect = document.getElementById('invTagSelect');

      const name = nameInput.value.trim();
      if (!name) return;

      state.inventory.unshift({
        id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        amount: amountInput.value.trim(),
        notes: notesInput.value.trim(),
        tag: tagSelect.value || 'forrad',
        status: 'in_stock',
        updatedAt: Date.now()
      });
      saveState();
      nameInput.value = '';
      amountInput.value = '';
      notesInput.value = '';
      if (ui.invFilter === 'buy') {
        ui.invFilter = 'all';
      }
      renderAll();
      showToast(`${name} tillagd i lagret`);
    });

    // Lager: Filter
    document.querySelectorAll('#invFilterBar .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.invFilter = btn.dataset.invFilter;
        renderInventoryView();
      });
    });

    // Lager: Kopiera lista över det som är slut / snart slut
    document.getElementById('copyRestockListBtn').addEventListener('click', async () => {
      const items = state.inventory.filter((i) => i.status === 'out' || i.status === 'low');
      if (items.length === 0) return;
      const text = items
        .map((i) => `${i.name}${i.status === 'low' ? ' (snart slut)' : ''}`)
        .join('\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast('Inköpslista kopierad till urklipp!');
      } catch {
        window.prompt('Kopiera listan nedan:', text);
      }
    });

    // Lager: Spara redigering
    document.getElementById('invEditForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editInvId').value;
      const item = state.inventory.find((x) => x.id === id);
      if (!item) return;
      const nextName = document.getElementById('editInvName').value.trim();
      if (!nextName) return;

      item.name = nextName;
      item.amount = document.getElementById('editInvAmount').value.trim();
      item.tag = document.getElementById('editInvTag').value;
      item.status = document.getElementById('editInvStatus').value;
      item.notes = document.getElementById('editInvNotes').value.trim();
      item.updatedAt = Date.now();

      saveState();
      closeModal('invEditModal');
      renderAll();
      showToast('Lagervara uppdaterad');
    });

    // To-Do: Lägg till
    document.getElementById('addTodoForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('todoTitleInput');
      const notesInput = document.getElementById('todoNotesInput');
      const tagSelect = document.getElementById('todoTagSelect');
      const prioSelect = document.getElementById('todoPrioritySelect');

      const title = titleInput.value.trim();
      if (!title) return;

      state.todos.unshift({
        id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        notes: notesInput.value.trim(),
        tag: tagSelect.value || 'allmant',
        priority: prioSelect.value || 'medium',
        done: false,
        createdAt: Date.now()
      });
      saveState();
      titleInput.value = '';
      notesInput.value = '';
      if (ui.todoStatusFilter === 'done') {
        ui.todoStatusFilter = 'open';
      }
      renderAll();
      showToast('Uppgift tillagd');
    });

    // To-Do: Statusfilter
    document.querySelectorAll('#todoStatusFilterBar .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.todoStatusFilter = btn.dataset.todoStatus;
        renderTodoView();
      });
    });

    // To-Do: Spara redigering
    document.getElementById('todoEditForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editTodoId').value;
      const todo = state.todos.find((t) => t.id === id);
      if (!todo) return;
      const nextTitle = document.getElementById('editTodoTitle').value.trim();
      if (!nextTitle) return;

      todo.title = nextTitle;
      todo.notes = document.getElementById('editTodoNotes').value.trim();
      todo.tag = document.getElementById('editTodoTag').value;
      todo.priority = document.getElementById('editTodoPriority').value;

      saveState();
      closeModal('todoEditModal');
      renderAll();
      showToast('Uppgift uppdaterad');
    });

    // Inställningar, tema & Backup
    document.getElementById('toggleThemeBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      showToast(next === 'dark' ? 'Mörkt läge aktiverat' : 'Ljust läge (normal) aktiverat');
    });

    document.querySelectorAll('#themeChoiceBar .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themeChoice, true);
      });
    });

    document.getElementById('openSettingsBtn').addEventListener('click', () => {
      document.getElementById('settingsVersionText').textContent =
        `Stugan v${CONFIG.appVersion} • Lägg till på hemskärmen i Safari/Chrome för egen stugikon.`;
      openModal('settingsModal');
    });

    document.getElementById('exportBackupBtn').addEventListener('click', exportBackup);

    const fileInput = document.getElementById('importBackupFile');
    document.getElementById('importBackupBtn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      importBackupFile(file);
      fileInput.value = '';
    });

    // Säsongsåterställning & nollställning av enskilt hus
    document.getElementById('openResetSeasonBtn').addEventListener('click', () => openResetConfirmModal(null));
    document.getElementById('settingsResetSeasonBtn').addEventListener('click', () => openResetConfirmModal(null));
    document.getElementById('resetHouseBtn').addEventListener('click', () => {
      if (ui.openHouseId) openResetConfirmModal(ui.openHouseId);
    });
    document.getElementById('confirmResetSeasonBtn').addEventListener('click', executeReset);

    // Stäng modaler (knapp, bakgrundsklick & Escape)
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModals = Array.from(document.querySelectorAll('.modal-backdrop.is-open'));
        if (openModals.length > 0) {
          closeModal(openModals[openModals.length - 1].id);
        }
      }
    });
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // Initiering
  // =========================================================================
  applyTheme(getSavedTheme(), false);
  populateTodoTagSelects();
  bindEvents();
  renderAll();
})();
