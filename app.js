(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 37;

  /* ========================================================================
     Application State
     ======================================================================== */

  const state = {
    activeTab: 'home',
    activeScope: 'shared',
    activityFilter: 'all',
    balanceHidden: false,
    activeSheet: null,
    txMode: 'transfer',
    selectedContact: 'Sasksia',
    selectedCategory: 'Groceries',
    selectedPartner: 'maya',
    balances: {
      shared: { amount: 14820.5, delta: 1240, label: 'Joint household balance', mayaPart: 8003, leoPart: 6817.5 },
      maya: { amount: 4610.25, delta: 420, label: "Esa's personal pocket" },
      leo: { amount: 3890.75, delta: 310, label: "Sasksia's personal pocket" }
    },
    goal: {
      name: 'Liburan ke Yerusolo',
      target: 8000,
      maya: 3200,
      leo: 2720
    },
    transactions: [
      {
        id: 'tx-1',
        type: 'payment',
        title: 'Whole Foods Market',
        category: 'Groceries',
        partner: 'maya',
        amount: -84.2,
        dateLabel: 'Today',
        timeLabel: '9:12 AM',
        note: 'Weekly produce and matcha'
      },
      {
        id: 'tx-2',
        type: 'transfer',
        title: 'Elena (Rent)',
        category: 'Housing',
        partner: 'shared',
        amount: -1450.0,
        dateLabel: 'Yesterday',
        timeLabel: '4:05 PM',
        note: 'December apartment rent split'
      },
      {
        id: 'tx-3',
        type: 'income',
        title: 'Design Retainer',
        category: 'Freelance',
        partner: 'leo',
        amount: 2800.0,
        dateLabel: 'Dec 12',
        timeLabel: '11:30 AM',
        note: 'Brand sprint milestone'
      },
      {
        id: 'tx-4',
        type: 'goal_topup',
        title: 'Liburan ke Yerusolo',
        category: 'Shared goal',
        partner: 'shared',
        amount: -400.0,
        dateLabel: 'Dec 10',
        timeLabel: '8:00 AM',
        note: 'Monthly auto-save'
      },
      {
        id: 'tx-5',
        type: 'payment',
        title: 'Blue Bottle Coffee',
        category: 'Dining',
        partner: 'maya',
        amount: -14.5,
        dateLabel: 'Dec 9',
        timeLabel: '8:42 AM',
        note: 'Two iced oat lattes'
      }
    ]
  };

  const TX_MODES = {
    transfer: {
      title: 'Transfer money',
      subtitle: 'Send to partner or someone you trust',
      submit: 'Send transfer',
      whoLabel: 'Sent by',
      showContacts: true,
      categories: [],
      isPositive: false,
      placeholder: 'Rent share, dinner split...'
    },
    payment: {
      title: 'Log a payment',
      subtitle: 'Record a bill or shared purchase',
      submit: 'Record payment',
      whoLabel: 'Paid by',
      showContacts: false,
      categoryLabel: 'Spending category',
      categories: ['Groceries', 'Dining', 'Utilities', 'Home', 'Date night', 'Transit'],
      isPositive: false,
      placeholder: 'Trader Joe’s, electricity bill...'
    },
    income: {
      title: 'Add income',
      subtitle: 'Deposit earnings into your shared pot',
      submit: 'Add income',
      whoLabel: 'Earned by',
      showContacts: false,
      categoryLabel: 'Income source',
      categories: ['Salary', 'Freelance', 'Refund', 'Bonus', 'Gift'],
      isPositive: true,
      placeholder: 'Paycheck, client invoice...'
    },
    goal_topup: {
      title: 'Top up Yerusolo',
      subtitle: 'Move money from joint balance to your goal',
      submit: 'Add to goal',
      whoLabel: 'Contributed by',
      showContacts: false,
      categoryLabel: 'Contribution note',
      categories: ['Flights', 'Hotel stay', 'Transport', 'Food fund'],
      isPositive: false,
      placeholder: 'Extra savings boost...'
    },
    split_bill: {
      title: 'Split a bill',
      subtitle: 'Shared 50/50 between Esa & Sasksia',
      submit: 'Save split',
      whoLabel: 'Split mode',
      showContacts: false,
      categoryLabel: 'Bill category',
      categories: ['Dinner', 'Groceries', 'Travel', 'Streaming', 'Utilities'],
      isPositive: false,
      placeholder: 'Sushi night, internet bill...'
    },
    recurring: {
      title: 'Recurring bill',
      subtitle: 'Log a monthly household commitment',
      submit: 'Log recurring',
      whoLabel: 'Paid by',
      showContacts: false,
      categoryLabel: 'Bill type',
      categories: ['Rent', 'Internet', 'Electricity', 'Insurance', 'Gym'],
      isPositive: false,
      placeholder: 'Monthly fiber internet...'
    },
    cash: {
      title: 'Cash expense',
      subtitle: 'Keep pocket spending visible together',
      submit: 'Save cash expense',
      whoLabel: 'Spent by',
      showContacts: false,
      categoryLabel: 'Category',
      categories: ['Farmers market', 'Coffee', 'Tips', 'Parking', 'Snacks'],
      isPositive: false,
      placeholder: 'Sunday farmers market...'
    }
  };

  /* ========================================================================
     DOM References
     ======================================================================== */

  const el = {
    statusTime: document.getElementById('statusTime'),
    dynamicIsland: document.getElementById('dynamicIsland'),
    islandText: document.getElementById('islandText'),
    mobileToast: document.getElementById('mobileToast'),
    mobileToastText: document.getElementById('mobileToastText'),
    appViewport: document.getElementById('appViewport'),

    vaultCard: document.getElementById('vaultCard'),
    scopeThumb: document.getElementById('scopeThumb'),
    scopeBtns: Array.from(document.querySelectorAll('.scope-btn')),
    privacyBtn: document.getElementById('privacyBtn'),
    vaultLabel: document.getElementById('vaultLabel'),
    vaultAmount: document.getElementById('vaultAmount'),
    vaultDelta: document.getElementById('vaultDelta'),
    vaultDeltaText: document.getElementById('vaultDeltaText'),
    partnerSplitMeter: document.getElementById('partnerSplitMeter'),
    splitBarMaya: document.getElementById('splitBarMaya'),
    splitBarLeo: document.getElementById('splitBarLeo'),
    mayaShareText: document.getElementById('mayaShareText'),
    leoShareText: document.getElementById('leoShareText'),

    goalCard: document.getElementById('goalCard'),
    confettiLayer: document.getElementById('confettiLayer'),
    goalArcMaya: document.getElementById('goalArcMaya'),
    goalArcLeo: document.getElementById('goalArcLeo'),
    goalPct: document.getElementById('goalPct'),
    goalSaved: document.getElementById('goalSaved'),
    goalMayaAmt: document.getElementById('goalMayaAmt'),
    goalLeoAmt: document.getElementById('goalLeoAmt'),
    goalRemaining: document.getElementById('goalRemaining'),
    goalPace: document.getElementById('goalPace'),
    quickBoostBtn: document.getElementById('quickBoostBtn'),
    goalsTabKyoto: document.getElementById('goalsTabKyoto'),

    txList: document.getElementById('txList'),
    fullTxList: document.getElementById('fullTxList'),
    activityFilterPills: Array.from(document.querySelectorAll('#activityFilterPills .filter-chip')),

    navIndicator: document.getElementById('navIndicator'),
    navItems: Array.from(document.querySelectorAll('.nav-item')),
    tabScreens: Array.from(document.querySelectorAll('.tab-screen')),

    sheetBackdrop: document.getElementById('sheetBackdrop'),
    txSheet: document.getElementById('txSheet'),
    othersSheet: document.getElementById('othersSheet'),
    detailSheet: document.getElementById('detailSheet'),
    alertsSheet: document.getElementById('alertsSheet'),
    detailBody: document.getElementById('detailBody'),

    sheetTitle: document.getElementById('sheetTitle'),
    sheetSubtitle: document.getElementById('sheetSubtitle'),
    txForm: document.getElementById('txForm'),
    txAmountInput: document.getElementById('txAmountInput'),
    quickAmountBtns: Array.from(document.querySelectorAll('.chip-amount')),
    recipientGroup: document.getElementById('recipientGroup'),
    contactChips: Array.from(document.querySelectorAll('.contact-chip')),
    categoryGroup: document.getElementById('categoryGroup'),
    categoryLabel: document.getElementById('categoryLabel'),
    categoryGrid: document.getElementById('categoryGrid'),
    whoLabel: document.getElementById('whoLabel'),
    partnerOpts: Array.from(document.querySelectorAll('.partner-opt')),
    txNoteInput: document.getElementById('txNoteInput'),
    txError: document.getElementById('txError'),
    txSubmitBtn: document.getElementById('txSubmitBtn'),
    txSubmitLabel: document.getElementById('txSubmitLabel'),

    notifyBtn: document.getElementById('notifyBtn'),
    unreadDot: document.getElementById('unreadDot')
  };

  /* ========================================================================
     Formatting & Smooth Number Animation Helpers
     ======================================================================== */

  const formatMoney = (value, showCents = true) => {
    const abs = Math.abs(value);
    return '$' + abs.toLocaleString('en-US', {
      minimumFractionDigits: showCents ? 2 : 0,
      maximumFractionDigits: showCents ? 2 : 0
    });
  };

  const activeCounters = new WeakMap();

  function animateNumber(node, from, to, formatter, duration = 560) {
    if (prefersReducedMotion || Math.abs(to - from) < 0.005) {
      node.textContent = formatter(to);
      return;
    }

    const prevRaf = activeCounters.get(node);
    if (prevRaf) cancelAnimationFrame(prevRaf);

    const start = performance.now();
    const step = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = elapsed === 1 ? 1 : 1 - Math.pow(2, -10 * elapsed);
      const current = from + (to - from) * eased;
      node.textContent = formatter(current);
      if (elapsed < 1) {
        const id = requestAnimationFrame(step);
        activeCounters.set(node, id);
      } else {
        activeCounters.delete(node);
      }
    };
    activeCounters.set(node, requestAnimationFrame(step));
  }

  let islandTimer = null;
  function showIslandNotice(text, tone = 'positive') {
    clearTimeout(islandTimer);
    el.islandText.textContent = text;
    el.mobileToastText.textContent = text;
    el.dynamicIsland.classList.toggle('is-expense', tone === 'expense');
    el.mobileToast.classList.toggle('is-expense', tone === 'expense');
    el.dynamicIsland.classList.add('is-expanded');
    el.mobileToast.classList.add('is-expanded');

    islandTimer = setTimeout(() => {
      el.dynamicIsland.classList.remove('is-expanded');
      el.mobileToast.classList.remove('is-expanded');
    }, 2600);
  }

  /* ========================================================================
     Balance Vault Rendering
     ======================================================================== */

  let displayedBalance = state.balances.shared.amount;

  function renderVault({ animate = true } = {}) {
    const scope = state.activeScope;
    const data = state.balances[scope];
    const scopeIndex = ['shared', 'maya', 'leo'].indexOf(scope);

    el.scopeThumb.style.transform = `translateX(${scopeIndex * 100}%)`;
    el.scopeBtns.forEach((btn) => {
      const selected = btn.dataset.scope === scope;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-selected', String(selected));
    });

    el.vaultLabel.textContent = data.label;

    const targetAmt = data.amount;
    if (animate) {
      animateNumber(el.vaultAmount, displayedBalance, targetAmt, (v) => formatMoney(v, true), 520);
    } else {
      el.vaultAmount.textContent = formatMoney(targetAmt, true);
    }
    displayedBalance = targetAmt;

    const sign = data.delta >= 0 ? '+' : '-';
    el.vaultDeltaText.textContent = `${sign}${formatMoney(data.delta, false)} this month`;
    el.vaultDelta.classList.toggle('is-negative', data.delta < 0);

    // Dual-partner split meter updates based on shared pot contributions
    const shared = state.balances.shared;
    const total = Math.max(shared.mayaPart + shared.leoPart, 1);
    const mayaPct = Math.round((shared.mayaPart / total) * 100);
    const leoPct = 100 - mayaPct;

    el.splitBarMaya.style.width = `${mayaPct}%`;
    el.splitBarLeo.style.width = `${leoPct}%`;
    el.mayaShareText.textContent = `Esa ${mayaPct}%`;
    el.leoShareText.textContent = `Sasksia ${leoPct}%`;
    el.partnerSplitMeter.style.opacity = scope === 'shared' ? '1' : '0.45';
  }

  function pulseVault() {
    el.vaultCard.classList.remove('is-pulsing');
    void el.vaultCard.offsetWidth;
    el.vaultCard.classList.add('is-pulsing');
  }

  /* ========================================================================
     Dual-Partner Goal Ring & Celebration
     ======================================================================== */

  let displayedGoalSaved = state.goal.maya + state.goal.leo;
  let displayedGoalPct = Math.round((displayedGoalSaved / state.goal.target) * 100);

  function renderGoal({ animate = true, fromZero = false } = {}) {
    const { maya, leo, target } = state.goal;
    const saved = Math.min(maya + leo, target);
    const totalSaved = maya + leo;
    const pct = Math.min(Math.round((totalSaved / target) * 100), 100);
    const remaining = Math.max(target - totalSaved, 0);

    const mayaFrac = Math.min(maya / target, 1);
    const leoFrac = Math.min(Math.max(saved / target - mayaFrac, 0), 1 - mayaFrac);

    const gap = mayaFrac > 0 && leoFrac > 0 ? 12 : 0;
    const mayaLen = Math.max(mayaFrac * RING_CIRCUMFERENCE - gap / 2, 0);
    const leoLen = Math.max(leoFrac * RING_CIRCUMFERENCE - gap / 2, 0);

    if (fromZero && !prefersReducedMotion) {
      el.goalArcMaya.style.strokeDasharray = `0 ${RING_CIRCUMFERENCE}`;
      el.goalArcLeo.style.strokeDasharray = `0 ${RING_CIRCUMFERENCE}`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.goalArcMaya.style.strokeDasharray = `${mayaLen} ${RING_CIRCUMFERENCE}`;
          el.goalArcMaya.style.strokeDashoffset = '0';
          el.goalArcLeo.style.strokeDasharray = `${leoLen} ${RING_CIRCUMFERENCE}`;
          el.goalArcLeo.style.strokeDashoffset = `${-(mayaLen + gap)}`;
        });
      });
    } else {
      el.goalArcMaya.style.strokeDasharray = `${mayaLen} ${RING_CIRCUMFERENCE}`;
      el.goalArcMaya.style.strokeDashoffset = '0';
      el.goalArcLeo.style.strokeDasharray = `${leoLen} ${RING_CIRCUMFERENCE}`;
      el.goalArcLeo.style.strokeDashoffset = `${-(mayaLen + gap)}`;
    }

    if (animate) {
      animateNumber(el.goalSaved, fromZero ? totalSaved * 0.85 : displayedGoalSaved, totalSaved, (v) => formatMoney(v, false), 560);
      animateNumber(el.goalPct, fromZero ? 0 : displayedGoalPct, pct, (v) => `${Math.round(v)}%`, 620);
    } else {
      el.goalSaved.textContent = formatMoney(totalSaved, false);
      el.goalPct.textContent = `${pct}%`;
    }

    displayedGoalSaved = totalSaved;
    displayedGoalPct = pct;

    el.goalMayaAmt.textContent = formatMoney(maya, false);
    el.goalLeoAmt.textContent = formatMoney(leo, false);
    el.goalsTabKyoto.textContent = `${formatMoney(totalSaved, false)} of ${formatMoney(target, false)} saved`;

    if (remaining === 0) {
      el.goalRemaining.textContent = 'Target reached. Ready for Yerusolo!';
      el.goalPace.textContent = 'Funded';
    } else {
      el.goalRemaining.textContent = `${formatMoney(remaining, false)} left until October`;
      el.goalPace.textContent = pct >= 80 ? 'Ahead' : 'On track';
    }
  }

  function triggerGoalConfetti() {
    el.goalCard.classList.remove('is-celebrating');
    void el.goalCard.offsetWidth;
    el.goalCard.classList.add('is-celebrating');

    if (prefersReducedMotion) return;

    el.confettiLayer.innerHTML = '';
    const colors = ['#4EE1A0', '#4C67F2', '#E58D27', '#145042', '#7A92FF'];
    for (let i = 0; i < 16; i += 1) {
      const bit = document.createElement('span');
      bit.className = 'confetti-bit';
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
      const dist = 38 + Math.random() * 54;
      bit.style.left = '58px';
      bit.style.top = '58px';
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      bit.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      bit.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 320)}deg`);
      bit.style.animationDelay = `${Math.random() * 80}ms`;
      el.confettiLayer.appendChild(bit);
    }

    setTimeout(() => {
      el.confettiLayer.innerHTML = '';
    }, 1050);
  }

  /* ========================================================================
     Transaction Lists
     ======================================================================== */

  function getTxVisual(tx) {
    if (tx.type === 'income') return { icon: '↙', tone: 'tone-income' };
    if (tx.type === 'transfer') return { icon: '↗', tone: 'tone-transfer' };
    if (tx.type === 'goal_topup') return { icon: '✦', tone: 'tone-income' };
    return { icon: '◈', tone: 'tone-payment' };
  }

  function getPartnerMeta(partner) {
    if (partner === 'maya') return { initial: 'E', cls: 'is-maya', label: 'Esa' };
    if (partner === 'leo') return { initial: 'S', cls: 'is-leo', label: 'Sasksia' };
    return { initial: '2', cls: 'is-shared', label: 'Shared' };
  }

  function createTxRow(tx, isNew = false) {
    const li = document.createElement('li');
    li.className = `tx-row${isNew ? ' is-new' : ''}`;
    li.dataset.txId = tx.id;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');

    const visual = getTxVisual(tx);
    const partner = getPartnerMeta(tx.partner);
    const isPos = tx.amount >= 0;
    const formattedAmt = `${isPos ? '+' : '-'}${formatMoney(tx.amount, true)}`;

    li.innerHTML = `
      <span class="tx-icon-box ${visual.tone}" aria-hidden="true">
        <span>${visual.icon}</span>
        <span class="tx-partner-badge ${partner.cls}">${partner.initial}</span>
      </span>
      <div class="tx-main">
        <p class="tx-title"></p>
        <p class="tx-sub"></p>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${isPos ? 'is-positive' : 'is-negative'}">${formattedAmt}</span>
        <span class="tx-date"></span>
      </div>
    `;

    li.querySelector('.tx-title').textContent = tx.title;
    li.querySelector('.tx-sub').textContent = `${tx.category}, ${partner.label}`;
    li.querySelector('.tx-date').textContent = tx.dateLabel;

    const openDetail = () => openTransactionDetail(tx);
    li.addEventListener('click', openDetail);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail();
      }
    });

    return li;
  }

  function renderTransactions(highlightId = null) {
    el.txList.innerHTML = '';
    state.transactions.slice(0, 5).forEach((tx) => {
      el.txList.appendChild(createTxRow(tx, tx.id === highlightId));
    });

    renderFullActivity();
  }

  function renderFullActivity() {
    el.fullTxList.innerHTML = '';
    const filtered = state.transactions.filter((tx) => {
      if (state.activityFilter === 'all') return true;
      if (state.activityFilter === 'income') return tx.amount > 0;
      return tx.partner === state.activityFilter;
    });

    filtered.forEach((tx) => {
      el.fullTxList.appendChild(createTxRow(tx, false));
    });
  }

  /* ========================================================================
     Tab Navigation
     ======================================================================== */

  function switchTab(tabName) {
    const tabOrder = ['home', 'activity', 'goals', 'insights', 'us'];
    const idx = tabOrder.indexOf(tabName);
    if (idx === -1) return;

    state.activeTab = tabName;
    el.navIndicator.style.transform = `translateX(${idx * 100}%)`;

    el.navItems.forEach((btn) => {
      const active = btn.dataset.tabTarget === tabName;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    el.tabScreens.forEach((screen) => {
      screen.classList.toggle('is-active', screen.dataset.tab === tabName);
    });

    el.appViewport.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  /* ========================================================================
     Bottom Sheets & Drag-to-Dismiss Physics
     ======================================================================== */

  function openSheet(sheetEl) {
    closeAllSheets(false);
    state.activeSheet = sheetEl;
    el.sheetBackdrop.classList.add('is-open');
    el.sheetBackdrop.setAttribute('aria-hidden', 'false');
    sheetEl.classList.add('is-open');
    sheetEl.setAttribute('aria-hidden', 'false');
    sheetEl.style.transform = '';
  }

  function closeAllSheets(clearBackdrop = true) {
    [el.txSheet, el.othersSheet, el.detailSheet, el.alertsSheet].forEach((sheet) => {
      sheet.classList.remove('is-open', 'is-dragging');
      sheet.setAttribute('aria-hidden', 'true');
      sheet.style.transform = '';
    });
    if (clearBackdrop) {
      el.sheetBackdrop.classList.remove('is-open');
      el.sheetBackdrop.setAttribute('aria-hidden', 'true');
      state.activeSheet = null;
    }
  }

  function attachSheetDrag(handleEl, sheetEl) {
    let startY = 0;
    let deltaY = 0;
    let dragging = false;

    const onMove = (clientY) => {
      if (!dragging) return;
      deltaY = Math.max(0, clientY - startY);
      sheetEl.style.transform = `translateY(${deltaY}px)`;
    };

    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      sheetEl.classList.remove('is-dragging');
      if (deltaY > 75) {
        closeAllSheets();
      } else {
        sheetEl.style.transform = '';
      }
      deltaY = 0;
    };

    handleEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      sheetEl.classList.add('is-dragging');
      handleEl.setPointerCapture(e.pointerId);
    });

    handleEl.addEventListener('pointermove', (e) => onMove(e.clientY));
    handleEl.addEventListener('pointerup', onEnd);
    handleEl.addEventListener('pointercancel', onEnd);
  }

  /* ========================================================================
     Configure & Submit Transaction Flows
     ======================================================================== */

  function openTransactionSheet(mode) {
    const cfg = TX_MODES[mode] || TX_MODES.transfer;
    state.txMode = mode;

    el.sheetTitle.textContent = cfg.title;
    el.sheetSubtitle.textContent = cfg.subtitle;
    el.txSubmitLabel.textContent = cfg.submit;
    el.whoLabel.textContent = cfg.whoLabel;
    el.txNoteInput.placeholder = cfg.placeholder;
    el.txNoteInput.value = '';
    el.txAmountInput.value = '';
    el.txError.textContent = '';
    el.txSubmitBtn.classList.remove('is-confirmed');
    el.quickAmountBtns.forEach((b) => b.classList.remove('is-picked'));

    // Default split_bill to Joint 50/50
    const defaultPartner = mode === 'split_bill' ? 'shared' : 'maya';
    selectPartner(defaultPartner);

    // Toggle Contacts vs Categories
    if (cfg.showContacts) {
      el.recipientGroup.classList.remove('is-hidden');
      el.categoryGroup.classList.add('is-hidden');
    } else {
      el.recipientGroup.classList.add('is-hidden');
      el.categoryGroup.classList.remove('is-hidden');
      el.categoryLabel.textContent = cfg.categoryLabel;
      el.categoryGrid.innerHTML = '';
      state.selectedCategory = cfg.categories[0];

      cfg.categories.forEach((cat, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cat-pill${idx === 0 ? ' is-selected' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          state.selectedCategory = cat;
          el.categoryGrid.querySelectorAll('.cat-pill').forEach((c) => c.classList.remove('is-selected'));
          btn.classList.add('is-selected');
        });
        el.categoryGrid.appendChild(btn);
      });
    }

    openSheet(el.txSheet);
    setTimeout(() => el.txAmountInput.focus(), 260);
  }

  function selectPartner(partnerKey) {
    state.selectedPartner = partnerKey;
    el.partnerOpts.forEach((opt) => {
      opt.classList.toggle('is-selected', opt.dataset.partner === partnerKey);
    });
  }

  function applyTransaction({ mode, amount, partner, title, category, note }) {
    const cfg = TX_MODES[mode];
    const signedAmount = cfg.isPositive ? amount : -amount;

    // Update balance state cleanly
    const shared = state.balances.shared;
    shared.amount = Math.max(0, shared.amount + signedAmount);
    shared.delta += signedAmount;

    if (cfg.isPositive) {
      if (partner === 'maya') {
        shared.mayaPart += amount;
        state.balances.maya.amount += amount * 0.25;
        state.balances.maya.delta += amount * 0.25;
      } else if (partner === 'leo') {
        shared.leoPart += amount;
        state.balances.leo.amount += amount * 0.25;
        state.balances.leo.delta += amount * 0.25;
      } else {
        shared.mayaPart += amount / 2;
        shared.leoPart += amount / 2;
      }
    }

    // If topping up the Kyoto goal, credit the goal too!
    if (mode === 'goal_topup') {
      if (partner === 'maya') {
        state.goal.maya += amount;
      } else if (partner === 'leo') {
        state.goal.leo += amount;
      } else {
        state.goal.maya += amount / 2;
        state.goal.leo += amount / 2;
      }
    }

    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    const newTx = {
      id: `tx-${Date.now()}`,
      type: mode,
      title,
      category,
      partner,
      amount: signedAmount,
      dateLabel: 'Just now',
      timeLabel,
      note: note || `${category} logged on Duet`
    };

    state.transactions.unshift(newTx);

    renderVault({ animate: true });
    pulseVault();
    renderTransactions(newTx.id);

    if (mode === 'goal_topup') {
      renderGoal({ animate: true });
      triggerGoalConfetti();
      showIslandNotice(`+${formatMoney(amount, false)} to Liburan ke Yerusolo`, 'positive');
    } else if (cfg.isPositive) {
      showIslandNotice(`+${formatMoney(amount, true)} added`, 'positive');
    } else {
      showIslandNotice(`-${formatMoney(amount, true)} · ${title}`.replace(' · ', ' to '), 'expense');
    }
  }

  function openTransactionDetail(tx) {
    const partner = getPartnerMeta(tx.partner);
    const isPos = tx.amount >= 0;
    const amtText = `${isPos ? '+' : '-'}${formatMoney(tx.amount, true)}`;

    el.detailBody.innerHTML = `
      <div class="detail-hero">
        <h2 class="sheet-title" id="detailTitle"></h2>
        <div class="detail-amount ${isPos ? 'is-positive' : ''}" style="color:${isPos ? 'var(--income)' : 'var(--ink-primary)'}">${amtText}</div>
        <p class="sheet-subtitle"></p>
      </div>
      <div class="detail-meta-rows">
        <div class="detail-row"><span>Category</span><strong id="dCat"></strong></div>
        <div class="detail-row"><span>Recorded by</span><strong id="dPartner"></strong></div>
        <div class="detail-row"><span>When</span><strong id="dWhen"></strong></div>
        <div class="detail-row"><span>Note</span><strong id="dNote"></strong></div>
      </div>
      <button type="button" class="ghost-return-btn" id="closeDetailBtn">Done</button>
    `;

    el.detailBody.querySelector('#detailTitle').textContent = tx.title;
    el.detailBody.querySelector('.sheet-subtitle').textContent = isPos ? 'Incoming to joint account' : 'Paid from joint account';
    el.detailBody.querySelector('#dCat').textContent = tx.category;
    el.detailBody.querySelector('#dPartner').textContent = partner.label;
    el.detailBody.querySelector('#dWhen').textContent = `${tx.dateLabel}, ${tx.timeLabel}`;
    el.detailBody.querySelector('#dNote').textContent = tx.note;
    el.detailBody.querySelector('#closeDetailBtn').addEventListener('click', () => closeAllSheets());

    openSheet(el.detailSheet);
  }

  /* ========================================================================
     Event Bindings
     ======================================================================== */

  function bindEvents() {
    // Balance Scope Switcher
    el.scopeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.activeScope === btn.dataset.scope) return;
        state.activeScope = btn.dataset.scope;
        renderVault({ animate: true });
      });
    });

    // Privacy Mask Toggle
    el.privacyBtn.addEventListener('click', () => {
      state.balanceHidden = !state.balanceHidden;
      el.vaultAmount.classList.toggle('is-masked', state.balanceHidden);
      el.privacyBtn.setAttribute('aria-pressed', String(state.balanceHidden));
      el.privacyBtn.setAttribute('aria-label', state.balanceHidden ? 'Show balance' : 'Hide balance');
    });

    // Quick Action Buttons
    document.querySelectorAll('[data-open-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.openAction;
        if (action === 'others') {
          openSheet(el.othersSheet);
        } else {
          openTransactionSheet(action);
        }
      });
    });

    // "Others" Drawer Sub-Actions
    document.querySelectorAll('[data-other-type]').forEach((card) => {
      card.addEventListener('click', () => {
        const type = card.dataset.otherType;
        openTransactionSheet(type);
      });
    });

    // One-Tap "+ Add $100" Goal Boost
    el.quickBoostBtn.addEventListener('click', () => {
      applyTransaction({
        mode: 'goal_topup',
        amount: 100,
        partner: 'shared',
        title: 'Liburan ke Yerusolo',
        category: 'Shared goal',
        note: 'Quick $100 couple boost'
      });
    });

    // Quick Amount Chips
    el.quickAmountBtns.forEach((chip) => {
      chip.addEventListener('click', () => {
        el.txAmountInput.value = chip.dataset.amt;
        el.txError.textContent = '';
        el.quickAmountBtns.forEach((b) => b.classList.toggle('is-picked', b === chip));
      });
    });

    // Clean decimal input formatting
    el.txAmountInput.addEventListener('input', () => {
      const cleaned = el.txAmountInput.value.replace(/[^0-9.]/g, '');
      const parts = cleaned.split('.');
      el.txAmountInput.value = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
      el.txError.textContent = '';
      el.quickAmountBtns.forEach((b) => b.classList.remove('is-picked'));
    });

    // Transfer Contacts
    el.contactChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        state.selectedContact = chip.dataset.contact;
        el.contactChips.forEach((c) => c.classList.toggle('is-selected', c === chip));
      });
    });

    // Partner Picker
    el.partnerOpts.forEach((opt) => {
      opt.addEventListener('click', () => selectPartner(opt.dataset.partner));
    });

    // Submit Transaction Form with Morphing Checkmark Confirmation
    el.txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = parseFloat(el.txAmountInput.value);
      if (!Number.isFinite(raw) || raw <= 0) {
        el.txError.textContent = 'Enter an amount greater than $0.';
        el.txAmountInput.focus();
        return;
      }

      const mode = state.txMode;
      const cfg = TX_MODES[mode];
      const note = el.txNoteInput.value.trim();

      let title;
      let category;
      if (mode === 'transfer') {
        title = state.selectedContact;
        category = 'Transfer';
      } else if (mode === 'goal_topup') {
        title = state.goal.name;
        category = state.selectedCategory || 'Shared goal';
      } else {
        title = note || state.selectedCategory;
        category = state.selectedCategory;
      }

      el.txSubmitBtn.classList.add('is-confirmed');

      setTimeout(() => {
        closeAllSheets();
        applyTransaction({
          mode,
          amount: Math.round(raw * 100) / 100,
          partner: state.selectedPartner,
          title,
          category,
          note
        });
        setTimeout(() => el.txSubmitBtn.classList.remove('is-confirmed'), 300);
      }, 420);
    });

    // Bottom Navigation & Jump Links
    el.navItems.forEach((item) => {
      item.addEventListener('click', () => switchTab(item.dataset.tabTarget));
    });

    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab));
    });

    // Activity Filters
    el.activityFilterPills.forEach((chip) => {
      chip.addEventListener('click', () => {
        state.activityFilter = chip.dataset.filter;
        el.activityFilterPills.forEach((c) => c.classList.toggle('is-active', c === chip));
        renderFullActivity();
      });
    });

    // Notifications Sheet
    el.notifyBtn.addEventListener('click', () => {
      el.unreadDot.classList.add('is-read');
      openSheet(el.alertsSheet);
    });

    // Sheet Close Controls
    document.getElementById('closeTxSheet').addEventListener('click', () => closeAllSheets());
    document.getElementById('closeOthersSheet').addEventListener('click', () => closeAllSheets());
    document.getElementById('closeAlertsSheet').addEventListener('click', () => closeAllSheets());
    el.sheetBackdrop.addEventListener('click', () => closeAllSheets());

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.activeSheet) {
        closeAllSheets();
      }
    });

    // Drag-to-dismiss on all bottom sheets
    attachSheetDrag(document.getElementById('txSheetHandle'), el.txSheet);
    attachSheetDrag(document.getElementById('othersSheetHandle'), el.othersSheet);
    attachSheetDrag(document.getElementById('detailSheetHandle'), el.detailSheet);
    attachSheetDrag(document.getElementById('alertsSheetHandle'), el.alertsSheet);
  }

  /* ========================================================================
     Clock & Initial Choreographed Entrance
     ======================================================================== */

  function updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const hour12 = h % 12 || 12;
    el.statusTime.textContent = `${hour12}:${m}`;
  }

  function init() {
    updateClock();
    setInterval(updateClock, 30000);

    bindEvents();
    renderTransactions();

    // Coordinated entrance: balance rolls up gently, dual goal ring draws in
    displayedBalance = state.balances.shared.amount * 0.92;
    renderVault({ animate: true });
    renderGoal({ animate: true, fromZero: true });
  }

  init();
})();
