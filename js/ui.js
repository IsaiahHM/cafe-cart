// UI Controller for Café Venture: HUD, Supplies, Recipes, Investments, Live Prices, P&L & Charts

import {
  TOTAL_DAYS,
  STARTING_CASH,
  INGREDIENTS,
  MENU_ITEMS,
  MENU_ORDER,
  UPGRADES
} from './data.js?v=3';
import { sound } from './sound.js';

const LEADERBOARD_KEY = 'cafe_venture_leaderboard_v1';

export class UIController {
  constructor(engine) {
    this.engine = engine;
    this.prepTab = 'inventory'; // 'inventory' | 'recipes' during morning prep
    this.selectedRecipeItem = 'coffee';
    this.scoreSavedForRun = false;
    this.tutorialStep = 0; // 0..5 during Day 1 prep only; -1 when finished/skipped
    this.tutorialModalOpen = true; // true = full-screen step shown; false = student doing interactive action

    this.bindStaticEvents();
  }

  bindStaticEvents() {
    // Start button
    document.getElementById('btn-start-game').addEventListener('click', () => {
      document.getElementById('start-overlay').classList.add('hidden');
      this.engine.startGame();
      this.tutorialStep = 0;
      this.tutorialModalOpen = true;
      this.renderAll();
    });

    // Tutorial Primary CTA button (Next Step / Try It Now / Start Day 1!)
    document.getElementById('btn-tut-next').addEventListener('click', () => {
      if (this.tutorialStep < 0) return;
      // Interactive steps (1: Buy Cups, 2: Buy Beans/Milk/Sugar, 4: Click Menu Tab) close the full-screen modal so the student does the action!
      if (this.tutorialStep === 1 || this.tutorialStep === 2 || this.tutorialStep === 4) {
        this.tutorialModalOpen = false;
        this.renderTutorial();
      } else if (this.tutorialStep === 5) {
        // Final step finished — dismiss tutorial and let student click Open Shop for Day 1!
        this.tutorialStep = -1;
        this.tutorialModalOpen = false;
        this.clearTutorialHighlights();
        this.renderTutorial();
      } else {
        // Info steps (0: Weather, 3: Upgrades) advance directly to the next full-screen step!
        this.tutorialStep++;
        this.tutorialModalOpen = true;
        this.renderAll();
      }
    });

    const skipTutorial = () => {
      this.tutorialStep = -1;
      this.tutorialModalOpen = false;
      this.clearTutorialHighlights();
      this.renderTutorial();
    };
    document.getElementById('btn-tut-skip').addEventListener('click', skipTutorial);
    document.getElementById('btn-tut-skip-mini').addEventListener('click', skipTutorial);

    // Prep tabs (Supplies / Menu before day starts)
    document.querySelectorAll('#prep-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.engine.phase === 'open') return;
        this.prepTab = btn.dataset.tab;
        if (this.tutorialStep === 4 && this.prepTab === 'recipes') {
          this.tutorialStep = 5;
          this.tutorialModalOpen = true;
        }
        this.renderControlColumn();
        this.renderTutorial();
      });
    });

    // Open shop
    document.getElementById('btn-open-shop').addEventListener('click', () => {
      if (this.engine.phase !== 'prep') return;
      this.engine.openShop();
      this.renderAll();
    });

    // Speed buttons
    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const speed = Number(btn.dataset.speed);
        this.engine.setSpeed(speed);
        document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Skip day
    document.getElementById('btn-skip-day').addEventListener('click', () => {
      if (this.engine.phase === 'open') {
        this.engine.skipDay();
        this.renderAll();
      }
    });

    // Next day from EOD modal
    document.getElementById('btn-next-day').addEventListener('click', () => {
      document.getElementById('eod-modal').classList.add('hidden');
      this.engine.advanceToNextDay();
      if (this.engine.phase === 'gameover') {
        this.showGameOverModal();
      } else {
        this.prepTab = 'inventory';
        this.renderAll();
        if (this.engine.todayDisaster) {
          this.showDisasterModal(this.engine.todayDisaster);
        }
      }
    });

    // Disaster alert modal close
    document.getElementById('btn-close-disaster').addEventListener('click', () => {
      document.getElementById('disaster-modal').classList.add('hidden');
    });

    // Play again
    document.getElementById('btn-play-again').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      this.engine.reset();
      this.engine.startGame();
      this.scoreSavedForRun = false;
      this.prepTab = 'inventory';
      this.selectedRecipeItem = 'coffee';
      this.tutorialStep = 0;
      this.tutorialModalOpen = true;
      this.renderAll();
    });

    // Save score to leaderboard
    document.getElementById('btn-save-score').addEventListener('click', () => {
      if (this.scoreSavedForRun) return;
      const input = document.getElementById('lb-name-input');
      const name = (input.value || '').trim() || 'Student Entrepreneur';
      this.saveLeaderboardEntry(name);
      this.scoreSavedForRun = true;
      document.getElementById('lb-save-row').classList.add('hidden');
      this.renderLeaderboardInto('go-leaderboard-list', 5);
    });

    // Copy & Print Report
    document.getElementById('btn-copy-report').addEventListener('click', async () => {
      const btn = document.getElementById('btn-copy-report');
      const text = this.buildTextReport();
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = '✅ Copied!';
      } catch {
        // Fallback for non-HTTPS or restricted clipboard
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        btn.textContent = '✅ Copied!';
      }
      setTimeout(() => {
        btn.textContent = '📋 Copy Report';
      }, 2200);
    });

    document.getElementById('btn-print-report').addEventListener('click', () => {
      window.print();
    });

    // Leaderboard modal
    const lbModal = document.getElementById('leaderboard-modal');
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      this.renderLeaderboardInto('modal-leaderboard-list', 10);
      lbModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-lb').addEventListener('click', () => {
      lbModal.classList.add('hidden');
    });
    document.getElementById('btn-close-lb-2').addEventListener('click', () => {
      lbModal.classList.add('hidden');
    });
    document.getElementById('btn-clear-lb').addEventListener('click', () => {
      if (confirm('Clear all saved high scores on this browser?')) {
        localStorage.removeItem(LEADERBOARD_KEY);
        this.renderLeaderboardInto('modal-leaderboard-list', 10);
      }
    });

    // Sound toggle
    const btnSound = document.getElementById('btn-sound');
    btnSound.addEventListener('click', () => {
      sound.enabled = !sound.enabled;
      btnSound.textContent = sound.enabled ? '🔊' : '🔇';
    });

    // Help modal
    const helpModal = document.getElementById('help-modal');
    document.getElementById('btn-help').addEventListener('click', () => {
      helpModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-help').addEventListener('click', () => {
      helpModal.classList.add('hidden');
    });
    document.getElementById('btn-close-help-2').addEventListener('click', () => {
      helpModal.classList.add('hidden');
    });

    // Restart button
    document.getElementById('btn-restart').addEventListener('click', () => {
      if (this.engine.phase === 'start' || confirm('Restart the 14-day challenge from Day 1?')) {
        document.getElementById('eod-modal').classList.add('hidden');
        document.getElementById('gameover-modal').classList.add('hidden');
        document.getElementById('start-overlay').classList.add('hidden');
        this.engine.reset();
        this.engine.startGame();
        this.prepTab = 'inventory';
        this.selectedRecipeItem = 'coffee';
        this.tutorialStep = 0;
        this.tutorialModalOpen = true;
        this.renderAll();
      }
    });
  }

  renderAll() {
    this.renderHud();
    this.renderForecast();
    this.renderControlColumn();
    this.renderReadiness();
    this.renderTutorial();

    if (this.engine.phase === 'eod') {
      this.showEodModal();
    }
  }

  clearTutorialHighlights() {
    document.querySelectorAll('.tut-highlight').forEach((el) => {
      el.classList.remove('tut-highlight');
    });
  }

  renderTutorial() {
    const overlay = document.getElementById('tutorial-overlay');
    const miniBanner = document.getElementById('tut-action-banner');
    if (!overlay || !miniBanner) return;
    this.clearTutorialHighlights();

    // Tutorial ONLY runs on Day 1 during the prep phase (before Day 1 opens)
    if (this.engine.day !== 1 || this.engine.phase !== 'prep' || this.tutorialStep < 0) {
      this.tutorialStep = -1;
      this.tutorialModalOpen = false;
      overlay.classList.add('hidden');
      miniBanner.classList.add('hidden');
      return;
    }

    // Auto-advance interactive steps and pop up the NEXT full-screen instruction step!
    const inv = this.engine.inventory;
    if (this.tutorialStep === 1 && inv.cups > 0) {
      this.tutorialStep = 2;
      this.tutorialModalOpen = true;
    }
    if (this.tutorialStep === 2 && this.engine.getMaxServings('coffee') >= 1) {
      this.tutorialStep = 3;
      this.tutorialModalOpen = true;
    }
    if (this.tutorialStep === 4 && this.prepTab === 'recipes') {
      this.tutorialStep = 5;
      this.tutorialModalOpen = true;
    }

    const weather = this.engine.getTodayWeather();
    const steps = [
      {
        emoji: weather.icon,
        title: 'Check Today’s Weather!',
        body: `Today is ${weather.name} (${weather.temp}°C). Weather decides what customers crave! On cooler days, people want hot Coffee & Toasties. On warmer days, people want Sandwiches & Milkshakes.`,
        tip: '💡 Always check the weather at the top of the screen before buying supplies!',
        btnLabel: 'Got It! Next Step →'
      },
      {
        emoji: '🥤',
        title: 'Buy Your First Coffee Cups',
        body: 'You need supplies to serve customers. Bigger packs cost less per cup, and if you change your mind you can press ↩ Undo anytime before opening shop!',
        tip: '🎯 Your Turn: Click "Try It Now", then buy a pack of Coffee Cups on the right.',
        btnLabel: 'Try It Now →',
        actionPrompt: '🎯 Step 2: Buy a pack of Coffee Cups on the right!',
        highlightSelector: '#inventory-list .inv-card:first-of-type'
      },
      {
        emoji: '🫘',
        title: 'Stock Up on Beans, Milk & Sugar',
        body: 'Awesome! Now buy Coffee Beans (g), Fresh Milk (L), and Sugar (g) so you can brew Coffee. Watch for the ❄️ tag — 50% of leftover Fresh Milk spoils overnight, so don’t buy too much!',
        tip: '🎯 Your Turn: Buy at least 1 pack of Coffee Beans, Fresh Milk, and Sugar.',
        btnLabel: 'Try It Now →',
        actionPrompt: '🎯 Step 3: Buy Coffee Beans, Fresh Milk, and Sugar!',
        checklist: [
          { label: '🥤 Cups', done: inv.cups > 0 },
          { label: '🫘 Beans', done: inv.coffee > 0 },
          { label: '🥛 Milk', done: inv.milk > 0 },
          { label: '🧂 Sugar', done: inv.sugar > 0 }
        ],
        highlightIds: ['inventory-list']
      },
      {
        emoji: '⭐',
        title: 'Grow Your Café with Upgrades',
        body: 'Nice job — your Coffee is ready to sell! As you earn more money over the 14 days, scroll to the bottom of Supplies under ⭐ Upgrades to unlock Milkshakes ($30), Toasties ($50), Sandwiches ($50), and the Commercial Fridge ($30).',
        tip: '💡 Watch customer thought bubbles to see which foods people want on hot vs. cold days!',
        btnLabel: 'Got It! Next Step →'
      },
      {
        emoji: '🍽️',
        title: 'Check Your Recipe & Selling Price',
        body: 'Before you open, you can open the 🍽️ Menu tab to adjust your Coffee’s Strength, Creaminess, Sweetness, and Selling Price (in 5¢ steps or by typing any price up to $10). Lower prices help more people buy when your Reputation is low!',
        tip: '🎯 Your Turn: Click "Try It Now", then click the 🍽️ Menu tab on the right.',
        btnLabel: 'Try It Now →',
        actionPrompt: '🎯 Step 5: Click the 🍽️ Menu tab on the right!',
        highlightSelector: '#prep-tabs .tab-btn[data-tab="recipes"]'
      },
      {
        emoji: '🚀',
        title: 'You’re Ready for Day 1!',
        body: 'Tweak your Coffee recipe or price if you want, then click "🚀 Open Shop for Day 1"! While open, watch customer thought bubbles — and if you sell out, the day will automatically fast-forward to closing time.',
        tip: '🏆 Goal: Grow your Reputation and earn the most money possible in 14 days!',
        btnLabel: 'Let’s Open Day 1! →'
      }
    ];

    const cur = steps[this.tutorialStep];

    if (this.tutorialModalOpen) {
      // Full-screen instruction modal (just like the Welcome intro page!)
      overlay.classList.remove('hidden');
      miniBanner.classList.add('hidden');

      document.getElementById('tut-step-badge').textContent = `🎓 Day 1 Guide · Step ${this.tutorialStep + 1} of ${steps.length}`;
      document.getElementById('tut-big-emoji').textContent = cur.emoji;
      document.getElementById('tut-title').textContent = cur.title;
      document.getElementById('tut-body').textContent = cur.body;

      const tipBox = document.getElementById('tut-tip-box');
      if (cur.tip) {
        tipBox.classList.remove('hidden');
        tipBox.textContent = cur.tip;
      } else {
        tipBox.classList.add('hidden');
      }

      document.getElementById('tut-dots').innerHTML = steps
        .map((_, i) => `<span class="tut-dot ${i < this.tutorialStep ? 'done' : i === this.tutorialStep ? 'active' : ''}"></span>`)
        .join('');

      document.getElementById('btn-tut-next').textContent = cur.btnLabel;
    } else {
      // Student is performing the interactive action — hide full-screen modal, show compact banner + highlight
      overlay.classList.add('hidden');
      miniBanner.classList.remove('hidden');
      document.getElementById('tut-action-text').textContent = cur.actionPrompt || cur.title;

      const clEl = document.getElementById('tut-checklist');
      if (cur.checklist) {
        clEl.classList.remove('hidden');
        clEl.innerHTML = cur.checklist
          .map((c) => `<span class="tut-pill ${c.done ? 'done' : ''}">${c.done ? '✅' : '⬜'} ${c.label}</span>`)
          .join('');
      } else {
        clEl.classList.add('hidden');
        clEl.innerHTML = '';
      }

      if (cur.highlightIds) {
        cur.highlightIds.forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.classList.add('tut-highlight');
        });
      }
      if (cur.highlightSelector) {
        const el = document.querySelector(cur.highlightSelector);
        if (el) el.classList.add('tut-highlight');
      }
    }
  }

  renderLiveFrame() {
    // Lightweight per-frame HUD update during open day
    const cashStr = `$${this.engine.cash.toFixed(2)}`;
    document.getElementById('hud-cash').textContent = cashStr;
    const mCash = document.getElementById('m-hud-cash');
    if (mCash) mCash.textContent = cashStr;
    const rep = Math.round(this.engine.reputation);
    document.getElementById('hud-rep').textContent = `${rep}%`;
    document.getElementById('hud-rep-bar').style.width = `${rep}%`;
    document.getElementById('sim-clock').textContent = this.engine.getFormattedClock();

    document.getElementById('live-sold').textContent = this.engine.dailyStats.totalSold;
    document.getElementById('live-rev').textContent = `$${this.engine.dailyStats.totalRevenue.toFixed(2)}`;
    document.getElementById('live-missed').textContent = this.engine.dailyStats.totalMissed;

    // Update live stock counts & sold-out fast-forward banner during open day
    if (this.engine.phase === 'open') {
      if (this.engine.soldOutFastForward) {
        document.getElementById('sim-status-text').textContent =
          `DAY ${this.engine.day} — SOLD OUT! Fast-forwarding to close ⏩`;
      }
      for (const id of this.engine.getUnlockedItemIds()) {
        const left = this.engine.getMaxServings(id);
        const chipStock = document.getElementById(`menu-chip-stock-${id}`);
        if (chipStock) {
          chipStock.textContent = left > 0 ? `${left} ready` : 'SOLD OUT';
          chipStock.className = left === 0 ? 'warn' : '';
        }
      }
      const selBadge = document.getElementById('selected-servings-badge');
      if (selBadge) {
        const left = this.engine.getMaxServings(this.selectedRecipeItem);
        selBadge.textContent = left > 0 ? `${left} servings ready` : 'SOLD OUT';
        selBadge.className = `servings-badge ${left === 0 ? 'empty' : 'ok'}`;
      }
    }
  }

  renderHud() {
    const e = this.engine;
    const weather = e.getTodayWeather();
    const cashStr = `$${e.cash.toFixed(2)}`;
    document.getElementById('hud-day').textContent = `${e.day} / ${TOTAL_DAYS}`;
    document.getElementById('hud-cash').textContent = cashStr;
    const mCash = document.getElementById('m-hud-cash');
    if (mCash) mCash.textContent = cashStr;
    const mDay = document.getElementById('m-hud-day');
    if (mDay) mDay.textContent = `Day ${e.day}/${TOTAL_DAYS}`;
    const mWeather = document.getElementById('m-hud-weather');
    if (mWeather) mWeather.textContent = `${weather.icon} ${weather.temp}°C`;
    const rep = Math.round(e.reputation);
    document.getElementById('hud-rep').textContent = `${rep}%`;
    document.getElementById('hud-rep-bar').style.width = `${rep}%`;

    document.getElementById('hud-weather-icon').textContent = weather.icon;
    document.getElementById('hud-weather-desc').textContent = weather.name;
    document.getElementById('hud-temp').textContent = `${weather.temp}°C`;

    document.getElementById('sim-clock').textContent = e.getFormattedClock();
    const dot = document.getElementById('open-dot');
    const statusText = document.getElementById('sim-status-text');
    const skipBtn = document.getElementById('btn-skip-day');

    if (e.phase === 'open') {
      dot.classList.add('open');
      statusText.textContent = `DAY ${e.day} — SHOP OPEN!`;
      skipBtn.disabled = false;
    } else {
      dot.classList.remove('open');
      statusText.textContent = `DAY ${e.day} PREP — Stock up & open when ready`;
      skipBtn.disabled = true;
    }

    document.getElementById('live-sold').textContent = e.dailyStats.totalSold;
    document.getElementById('live-rev').textContent = `$${e.dailyStats.totalRevenue.toFixed(2)}`;
    document.getElementById('live-missed').textContent = e.dailyStats.totalMissed;
  }

  renderForecast() {
    const today = this.engine.getTodayWeather();
    const tomorrow = this.engine.getTomorrowWeather();
    document.getElementById('morning-brief-text').textContent = today.brief;

    const ev = this.engine.getTodayEvent();
    const disaster = this.engine.todayDisaster;
    const banner = document.getElementById('morning-event-banner');
    if (disaster) {
      banner.classList.remove('hidden');
      banner.classList.add('disaster');
      banner.innerHTML = `<strong>${disaster.icon} OH NO — ${disaster.title}</strong> ${disaster.desc} (Lost ~$${disaster.totalLossValue.toFixed(2)} of stored stock!)`;
    } else if (ev) {
      banner.classList.remove('hidden');
      banner.classList.remove('disaster');
      banner.innerHTML = `<strong>${ev.icon} BREAKING NEWS — ${ev.title}</strong> ${ev.desc}`;
    } else {
      banner.classList.add('hidden');
      banner.classList.remove('disaster');
      banner.innerHTML = '';
    }

    if (this.engine.day >= TOTAL_DAYS) {
      document.getElementById('tomorrow-forecast').textContent = '🏁 Final Day!';
    } else {
      document.getElementById('tomorrow-forecast').textContent =
        `${tomorrow.icon} ${tomorrow.name} (${tomorrow.temp}°C)`;
    }
  }

  renderControlColumn() {
    const isOpen = this.engine.phase === 'open';
    const isPrep = this.engine.phase === 'prep';
    const prepTabs = document.getElementById('prep-tabs');
    const openHeader = document.getElementById('open-menu-header');
    const invPanel = document.getElementById('tab-inventory');
    const menuPanel = document.getElementById('tab-recipes');

    if (isOpen) {
      // Once shop opens: show ONLY the Menu page
      prepTabs.style.display = 'none';
      openHeader.style.display = 'flex';
      invPanel.classList.remove('active');
      menuPanel.classList.add('active');
      this.renderRecipesTab();
    } else {
      // Before day starts: allow switching between Supplies and Menu
      prepTabs.style.display = 'grid';
      openHeader.style.display = 'none';
      document.querySelectorAll('#prep-tabs .tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.tab === this.prepTab);
      });

      if (this.prepTab === 'recipes') {
        invPanel.classList.remove('active');
        menuPanel.classList.add('active');
        this.renderRecipesTab();
      } else {
        menuPanel.classList.remove('active');
        invPanel.classList.add('active');
        this.renderInventoryTab(isPrep);
      }
    }
  }

  renderInventoryTab(isPrep) {
    const invIntro = document.querySelector('#tab-inventory .panel-intro');
    if (invIntro) {
      invIntro.innerHTML = `<span>Stock up before opening Day <strong id="inv-day-num">${this.engine.day}</strong>. Purchases aren't final until you open shop!</span>`;
    }

    const unlocked = this.engine.getUnlockedItemIds();
    const listEl = document.getElementById('inventory-list');

    // Group supplies by unlocked menu item: Coffee first, then any unlocked Toasties/Sandwiches/Milkshakes right underneath
    const supplySectionsHtml = unlocked
      .map((itemId) => {
        const menuMeta = MENU_ITEMS[itemId];
        const limitInfo = this.engine.getLimitingIngredient(itemId);
        const ingList = Object.values(INGREDIENTS).filter((ing) => ing.item === itemId);
        const cardsHtml = ingList
          .map((ing) => {
            const qty = this.engine.inventory[ing.id];
            const isBottleneck = ing.id === limitInfo.ingredientId;
            const qtyStr =
              ing.unit === 'L'
                ? +qty.toFixed(2)
                : Number.isInteger(qty)
                  ? qty
                  : qty.toFixed(1);

            const packBtns = ing.packs
              .map((pack, idx) => {
                const finalPrice = this.engine.getPackPrice(ing.id, idx);
                const isDiscounted = finalPrice < pack.price - 0.001;
                const canAfford = isPrep && this.engine.cash >= finalPrice - 0.001;
                const qtyLabel =
                  ing.unit === 'g'
                    ? `+${pack.qty}g`
                    : ing.unit === 'L'
                      ? `+${pack.qty}L`
                      : `+${pack.qty}`;
                const unitLabel =
                  ing.unit === 'g'
                    ? `$${((finalPrice / pack.qty) * 100).toFixed(2)}/100g`
                    : ing.unit === 'L'
                      ? `$${(finalPrice / pack.qty).toFixed(2)}/L`
                      : `$${(finalPrice / pack.qty).toFixed(2)}/ea`;
                return `
                  <button class="pack-btn ${isDiscounted ? 'on-sale' : ''}" data-ing="${ing.id}" data-pack="${idx}" ${canAfford ? '' : 'disabled'}>
                    <span class="pack-qty">${qtyLabel}</span>
                    <span class="pack-price">
                      ${isDiscounted ? `<s class="old-price">$${pack.price.toFixed(2)}</s> ` : ''}$${finalPrice.toFixed(2)}
                    </span>
                    <span class="pack-unit">${unitLabel}</span>
                  </button>
                `;
              })
              .join('');

            const undoCount = this.engine.getMorningPurchaseCount('ingredient', ing.id);

            return `
              <div class="inv-card ${isBottleneck ? 'bottleneck-card' : ''}">
                <div class="inv-top">
                  <div class="inv-title">
                    <span class="inv-icon">${ing.icon}</span>
                    <div>
                      <strong>${ing.name}</strong>
                      <span class="inv-meta">
                        ${ing.perishable ? `<span class="perish-pill" title="Part of leftovers spoil overnight">❄️ ${this.engine.upgrades.fridge ? '20%' : '50%'} spoils overnight</span>` : 'Non-perishable'}
                        ${isBottleneck ? '<span class="limit-pill">⬆ Buy to make more</span>' : ''}
                      </span>
                    </div>
                  </div>
                  <div class="inv-right-group">
                    ${undoCount > 0 ? `<button class="item-undo-btn" data-undo-type="ingredient" data-undo-id="${ing.id}" title="Undo last ${ing.name} pack bought today">↩ Undo${undoCount > 1 ? ` (${undoCount})` : ''}</button>` : ''}
                    <div class="inv-stock ${qty <= 0 ? 'zero' : ''}">
                      ${qtyStr} <small>${ing.unit}</small>
                    </div>
                  </div>
                </div>
                <div class="pack-row">${packBtns}</div>
              </div>
            `;
          })
          .join('');

        return `
          <div class="supply-category-title">
            <span>${menuMeta.icon} ${menuMeta.name} Supplies</span>
            <span class="cat-limit-hint">
              ${limitInfo.servings} ready · Need ${limitInfo.icon} ${limitInfo.name}
            </span>
          </div>
          ${cardsHtml}
        `;
      })
      .join('');

    // Upgrades category at the bottom of Supplies: Toasties, Sandwiches, Milkshakes, and Commercial Fridge
    const menuUnlockCards = MENU_ORDER.filter((id) => !MENU_ITEMS[id].unlockedByDefault)
      .map((id) => {
        const item = MENU_ITEMS[id];
        const owned = this.engine.unlockedItems[id];
        const canUndoUnlock = this.engine.getMorningPurchaseCount('menu', id) > 0;
        const canAfford = isPrep && !owned && this.engine.cash >= item.unlockCost - 0.001;
        return `
          <div class="invest-card ${owned ? 'owned' : ''}">
            <div class="invest-head">
              <div class="invest-icon-lg">${item.icon}</div>
              <div>
                <span class="invest-tag">UNLOCK MENU ITEM</span>
                <h4>${item.name} — ${item.unlockTitle}</h4>
              </div>
              <div class="invest-cost">${owned ? '✅ Owned' : `$${item.unlockCost}`}</div>
            </div>
            <p>${item.unlockPitch}</p>
            <div class="upgrade-btn-row">
              <button
                class="invest-btn"
                data-type="menu"
                data-id="${id}"
                ${canAfford ? '' : 'disabled'}
              >
                ${owned ? 'Unlocked (Supplies Added Above)' : canAfford ? `Unlock ${item.name} ($${item.unlockCost})` : `Need $${item.unlockCost} Cash`}
              </button>
              ${canUndoUnlock ? `<button class="item-undo-btn" data-undo-type="menu" data-undo-id="${id}" title="Undo unlocking ${item.name}">↩ Undo</button>` : ''}
            </div>
          </div>
        `;
      })
      .join('');

    const fridgeUpg = UPGRADES.find((u) => u.id === 'fridge');
    const fridgeOwned = this.engine.upgrades.fridge;
    const canUndoFridge = this.engine.getMorningPurchaseCount('upgrade', 'fridge') > 0;
    const fridgeCanAfford = isPrep && !fridgeOwned && this.engine.cash >= fridgeUpg.cost - 0.001;
    const fridgeCardHtml = `
      <div class="invest-card upgrade-card ${fridgeOwned ? 'owned' : ''}">
        <div class="invest-head">
          <div class="invest-icon-lg">${fridgeUpg.icon}</div>
          <div>
            <span class="invest-tag upg">EQUIPMENT UPGRADE</span>
            <h4>${fridgeUpg.name}</h4>
          </div>
          <div class="invest-cost">${fridgeOwned ? '✅ Active' : `$${fridgeUpg.cost}`}</div>
        </div>
        <p>${fridgeUpg.description}</p>
        <div class="upgrade-btn-row">
          <button
            class="invest-btn"
            data-type="upgrade"
            data-id="fridge"
            ${fridgeCanAfford ? '' : 'disabled'}
          >
            ${fridgeOwned ? 'Installed' : fridgeCanAfford ? `Buy ${fridgeUpg.name} ($${fridgeUpg.cost})` : `Need $${fridgeUpg.cost} Cash`}
          </button>
          ${canUndoFridge ? `<button class="item-undo-btn" data-undo-type="upgrade" data-undo-id="fridge" title="Undo Commercial Fridge">↩ Undo</button>` : ''}
        </div>
      </div>
    `;

    listEl.innerHTML = `
      ${supplySectionsHtml}
      <div class="supply-category-title upgrades-title">⭐ Upgrades</div>
      ${menuUnlockCards}
      ${fridgeCardHtml}
    `;

    listEl.querySelectorAll('.pack-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ingId = btn.dataset.ing;
        const packIdx = Number(btn.dataset.pack);
        if (this.engine.buyIngredient(ingId, packIdx)) {
          this.renderAll();
        }
      });
    });

    listEl.querySelectorAll('.invest-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        const id = btn.dataset.id;
        const ok =
          type === 'menu'
            ? this.engine.unlockMenuItem(id)
            : this.engine.buyUpgrade(id);
        if (ok) {
          this.renderAll();
        }
      });
    });

    listEl.querySelectorAll('.item-undo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.undoType;
        const id = btn.dataset.undoId;
        let ok = false;
        if (type === 'ingredient') ok = this.engine.undoIngredientPurchase(id);
        else if (type === 'menu') ok = this.engine.undoUnlockPurchase(id);
        else if (type === 'upgrade') ok = this.engine.undoUpgradePurchase(id);
        if (ok) {
          this.renderAll();
        }
      });
    });
  }

  renderRecipesTab() {
    const unlocked = this.engine.getUnlockedItemIds();
    if (!unlocked.includes(this.selectedRecipeItem)) {
      this.selectedRecipeItem = unlocked[0];
    }

    const selWrap = document.getElementById('recipe-menu-selector');
    selWrap.innerHTML = unlocked
      .map((id) => {
        const m = MENU_ITEMS[id];
        const servings = this.engine.getMaxServings(id);
        return `
          <button class="menu-chip ${this.selectedRecipeItem === id ? 'active' : ''}" data-item="${id}">
            <span>${m.icon} ${m.name}</span>
            <small id="menu-chip-stock-${id}" class="${servings === 0 ? 'warn' : ''}">${servings > 0 ? `${servings} ready` : 'SOLD OUT'}</small>
          </button>
        `;
      })
      .join('');

    selWrap.querySelectorAll('.menu-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedRecipeItem = btn.dataset.item;
        this.renderRecipesTab();
      });
    });

    const itemId = this.selectedRecipeItem;
    const item = MENU_ITEMS[itemId];
    const recipe = this.engine.recipes[itemId];
    const price = this.engine.prices[itemId];
    const unitCost = this.engine.getItemUnitCost(itemId);
    const profit = price - unitCost;
    const marginPct = price > 0 ? Math.round((profit / price) * 100) : 0;
    const limitInfo = this.engine.getLimitingIngredient(itemId);
    const servings = limitInfo.servings;

    const slidersHtml = item.sliders
      .map((s) => {
        const val = recipe[s.key];
        const ing = INGREDIENTS[s.ingredient];
        const stock = this.engine.inventory[s.ingredient];
        const stockStr = ing.unit === 'L' ? +stock.toFixed(2) : Number.isInteger(stock) ? stock : stock.toFixed(1);
        return `
          <div class="slider-card">
            <div class="slider-header">
              <label>${ing.icon} ${s.label}</label>
              <span class="slider-val" id="val-${itemId}-${s.key}">${val} ${ing.unit}</span>
            </div>
            <input
              type="range"
              class="recipe-slider"
              data-item="${itemId}"
              data-key="${s.key}"
              min="${s.min}"
              max="${s.max}"
              step="${s.step}"
              value="${val}"
            />
            <div class="slider-sub">
              <span>Light (${s.min} ${ing.unit})</span>
              <span>In stock: ${stockStr} ${ing.unit}</span>
              <span>Heavy (${s.max} ${ing.unit})</span>
            </div>
          </div>
        `;
      })
      .join('');

    const editor = document.getElementById('recipe-editor');
    editor.innerHTML = `
      <div class="recipe-summary-card">
        <div class="recipe-item-head">
          <div>
            <h3>${item.icon} ${item.name}</h3>
            <p>${item.description}</p>
            <div class="menu-limit-note" id="menu-limit-note">
              Need more <strong>${limitInfo.icon} ${limitInfo.name}</strong> to make more ${item.name}
            </div>
          </div>
          <span id="selected-servings-badge" class="servings-badge ${servings === 0 ? 'empty' : 'ok'}">
            ${servings > 0 ? `${servings} servings ready` : 'SOLD OUT'}
          </span>
        </div>

        <div class="price-control-box">
          <div class="price-row">
            <label>Selling Price <small class="muted">(max $10.00)</small></label>
            <div class="price-input-wrap">
              <span class="dollar-prefix">$</span>
              <input
                type="number"
                id="recipe-price-input"
                class="price-number-input"
                min="${item.minPrice}"
                max="${item.maxPrice}"
                step="0.05"
                value="${price.toFixed(2)}"
              />
            </div>
          </div>
          <div class="price-step-row">
            <button class="step-btn wide" id="price-minus-50">−50¢</button>
            <button class="step-btn wide" id="price-minus-05">−5¢</button>
            <button class="step-btn wide" id="price-plus-05">+5¢</button>
            <button class="step-btn wide" id="price-plus-50">+50¢</button>
          </div>
          <input
            type="range"
            id="recipe-price-slider"
            min="${item.minPrice}"
            max="${item.maxPrice}"
            step="0.05"
            value="${price}"
          />
        </div>

        <div class="economics-strip">
          <div class="econ-cell">
            <span>Cost to Make</span>
            <strong id="econ-cost">$${unitCost.toFixed(2)}</strong>
          </div>
          <div class="econ-cell">
            <span>You Keep</span>
            <strong id="econ-profit" class="${profit >= 0 ? 'pos' : 'neg'}">${profit >= 0 ? '+' : ''}$${profit.toFixed(2)}</strong>
          </div>
          <div class="econ-cell">
            <span>Profit %</span>
            <strong id="econ-margin" class="${marginPct >= 30 ? 'pos' : 'neg'}">${marginPct}%</strong>
          </div>
        </div>
      </div>

      <div class="sliders-stack">
        ${slidersHtml}
      </div>
    `;

    // Bind price controls (5¢ / 50¢ buttons, typeable input, and 5¢ slider — max $10)
    const updateEconPreview = (skipInputSync = false) => {
      const p = this.engine.prices[itemId];
      const c = this.engine.getItemUnitCost(itemId);
      const pr = p - c;
      const mg = p > 0 ? Math.round((pr / p) * 100) : 0;
      if (!skipInputSync) {
        document.getElementById('recipe-price-input').value = p.toFixed(2);
      }
      document.getElementById('recipe-price-slider').value = p;
      document.getElementById('econ-cost').textContent = `$${c.toFixed(2)}`;
      const prEl = document.getElementById('econ-profit');
      prEl.textContent = `${pr >= 0 ? '+' : ''}$${pr.toFixed(2)}`;
      prEl.className = pr >= 0 ? 'pos' : 'neg';
      const mgEl = document.getElementById('econ-margin');
      mgEl.textContent = `${mg}%`;
      mgEl.className = mg >= 30 ? 'pos' : 'neg';
      this.renderReadiness();
    };

    document.getElementById('price-minus-50').addEventListener('click', () => {
      this.engine.setPrice(itemId, this.engine.prices[itemId] - 0.50);
      updateEconPreview();
    });
    document.getElementById('price-minus-05').addEventListener('click', () => {
      this.engine.setPrice(itemId, this.engine.prices[itemId] - 0.05);
      updateEconPreview();
    });
    document.getElementById('price-plus-05').addEventListener('click', () => {
      this.engine.setPrice(itemId, this.engine.prices[itemId] + 0.05);
      updateEconPreview();
    });
    document.getElementById('price-plus-50').addEventListener('click', () => {
      this.engine.setPrice(itemId, this.engine.prices[itemId] + 0.50);
      updateEconPreview();
    });
    document.getElementById('recipe-price-slider').addEventListener('input', (ev) => {
      this.engine.setPrice(itemId, ev.target.value);
      updateEconPreview();
    });

    const priceInput = document.getElementById('recipe-price-input');
    priceInput.addEventListener('input', (ev) => {
      const parsed = parseFloat(ev.target.value);
      if (!Number.isNaN(parsed)) {
        this.engine.setPrice(itemId, parsed);
        updateEconPreview(true);
      }
    });
    priceInput.addEventListener('blur', () => {
      const parsed = parseFloat(priceInput.value);
      if (!Number.isNaN(parsed)) {
        this.engine.setPrice(itemId, parsed);
      }
      updateEconPreview(false);
    });

    // Bind recipe sliders
    editor.querySelectorAll('.recipe-slider').forEach((slider) => {
      slider.addEventListener('input', (ev) => {
        const key = slider.dataset.key;
        const val = Number(ev.target.value);
        this.engine.setRecipeValue(itemId, key, val);
        const sMeta = item.sliders.find((s) => s.key === key);
        const ing = INGREDIENTS[sMeta.ingredient];
        document.getElementById(`val-${itemId}-${key}`).textContent = `${val} ${ing.unit}`;
        // Refresh servings badge, limiting ingredient note & economics
        const newLimit = this.engine.getLimitingIngredient(itemId);
        const badge = editor.querySelector('.servings-badge');
        badge.textContent = newLimit.servings > 0 ? `${newLimit.servings} servings ready` : 'SOLD OUT';
        badge.className = `servings-badge ${newLimit.servings === 0 ? 'empty' : 'ok'}`;
        const limitNote = document.getElementById('menu-limit-note');
        if (limitNote) {
          limitNote.innerHTML = `Need more <strong>${newLimit.icon} ${newLimit.name}</strong> to make more ${item.name}`;
        }
        updateEconPreview();
      });
    });
  }

  renderInvestTab(isPrep) {
    const listEl = document.getElementById('invest-list');
    const menuCards = MENU_ORDER.filter((id) => !MENU_ITEMS[id].unlockedByDefault)
      .map((id) => {
        const item = MENU_ITEMS[id];
        const owned = this.engine.unlockedItems[id];
        const canAfford = isPrep && !owned && this.engine.cash >= item.unlockCost - 0.001;
        return `
          <div class="invest-card ${owned ? 'owned' : ''}">
            <div class="invest-head">
              <div class="invest-icon-lg">${item.icon}</div>
              <div>
                <span class="invest-tag">NEW MENU ITEM</span>
                <h4>${item.unlockTitle}</h4>
              </div>
              <div class="invest-cost">${owned ? '✅ Owned' : `$${item.unlockCost}`}</div>
            </div>
            <p>${item.unlockPitch}</p>
            <button
              class="invest-btn"
              data-type="menu"
              data-id="${id}"
              ${canAfford ? '' : 'disabled'}
            >
              ${owned ? 'Unlocked on Menu' : canAfford ? `Invest $${item.unlockCost} → Unlock ${item.name}` : `Need $${item.unlockCost} Cash`}
            </button>
          </div>
        `;
      })
      .join('');

    const upgradeCards = UPGRADES.map((upg) => {
      const owned = this.engine.upgrades[upg.id];
      const canAfford = isPrep && !owned && this.engine.cash >= upg.cost - 0.001;
      return `
        <div class="invest-card upgrade-card ${owned ? 'owned' : ''}">
          <div class="invest-head">
            <div class="invest-icon-lg">${upg.icon}</div>
            <div>
              <span class="invest-tag upg">BUSINESS UPGRADE</span>
              <h4>${upg.name}</h4>
            </div>
            <div class="invest-cost">${owned ? '✅ Active' : `$${upg.cost}`}</div>
          </div>
          <p>${upg.description}</p>
          <button
            class="invest-btn"
            data-type="upgrade"
            data-id="${upg.id}"
            ${canAfford ? '' : 'disabled'}
          >
            ${owned ? 'Installed' : canAfford ? `Invest $${upg.cost} → Install` : `Need $${upg.cost} Cash`}
          </button>
        </div>
      `;
    }).join('');

    listEl.innerHTML = menuCards + upgradeCards;

    listEl.querySelectorAll('.invest-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        const id = btn.dataset.id;
        const ok =
          type === 'menu'
            ? this.engine.unlockMenuItem(id)
            : this.engine.buyUpgrade(id);
        if (ok) {
          if (type === 'menu') {
            this.selectedRecipeItem = id;
          }
          this.renderAll();
        }
      });
    });
  }

  renderMiddayControls() {
    const card = document.getElementById('midday-prices-card');
    if (this.engine.phase !== 'open') {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');

    const grid = document.getElementById('midday-price-grid');
    const unlocked = this.engine.getUnlockedItemIds();
    grid.innerHTML = unlocked
      .map((id) => {
        const item = MENU_ITEMS[id];
        const price = this.engine.prices[id];
        const left = this.engine.getMaxServings(id);
        return `
          <div class="midday-item">
            <div class="midday-item-top">
              <strong>${item.icon} ${item.name}</strong>
              <span id="midday-stock-${id}" class="stock-pill ${left === 0 ? 'empty' : left <= 4 ? 'low' : 'ok'}">
                ${left > 0 ? `${left} left` : 'SOLD OUT'}
              </span>
            </div>
            <div class="midday-stepper">
              <button class="step-btn sm" data-mid-item="${id}" data-delta="-0.25">−</button>
              <span class="midday-price-val" id="midday-val-${id}">$${price.toFixed(2)}</span>
              <button class="step-btn sm" data-mid-item="${id}" data-delta="0.25">+</button>
            </div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('button[data-mid-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.midItem;
        const delta = Number(btn.dataset.delta);
        this.engine.setPrice(id, this.engine.prices[id] + delta);
        document.getElementById(`midday-val-${id}`).textContent = `$${this.engine.prices[id].toFixed(2)}`;
      });
    });
  }

  renderReadiness() {
    const btn = document.getElementById('btn-open-shop');
    const checkEl = document.getElementById('readiness-check');

    if (this.engine.phase === 'open') {
      btn.disabled = true;
      btn.textContent = `☕ Day ${this.engine.day} In Progress...`;
      checkEl.innerHTML = `<span class="ready-ok">Serving customers! Adjust prices &amp; recipes in Menu above.</span>`;
      return;
    }

    const unlocked = this.engine.getUnlockedItemIds();
    const summary = unlocked
      .map((id) => {
        const m = MENU_ITEMS[id];
        const s = this.engine.getMaxServings(id);
        return `<span class="ready-chip ${s === 0 ? 'warn' : 'ok'}">${m.icon} ${s}</span>`;
      })
      .join('');

    const totalServings = unlocked.reduce((acc, id) => acc + this.engine.getMaxServings(id), 0);
    if (totalServings === 0) {
      checkEl.innerHTML = `<span class="ready-warn">⚠️ Buy supplies (cups & ingredients) before opening!</span>`;
    } else {
      checkEl.innerHTML = `<span>Stock Ready:</span> ${summary}`;
    }

    btn.disabled = this.engine.phase !== 'prep';
    btn.textContent = `🚀 Open Shop for Day ${this.engine.day}`;
  }

  showDisasterModal(disaster) {
    const modal = document.getElementById('disaster-modal');
    if (!modal) return;
    document.getElementById('dis-emoji').textContent = disaster.icon;
    document.getElementById('dis-title').textContent = disaster.title;
    document.getElementById('dis-desc').textContent = disaster.desc;
    document.getElementById('dis-list').innerHTML = disaster.lostItems
      .map((item) => `<span class="dis-chip">${item.icon} −${item.qty} ${item.unit} ${item.name}</span>`)
      .join('');
    document.getElementById('dis-total').textContent =
      `Estimated stock lost: $${disaster.totalLossValue.toFixed(2)}. Restock before opening Day ${this.engine.day}!`;
    modal.classList.remove('hidden');
  }

  showEodModal() {
    const report = this.engine.lastEodReport;
    if (!report) return;

    const modal = document.getElementById('eod-modal');
    modal.classList.remove('hidden');

    document.getElementById('eod-title').textContent = `Day ${report.day} Summary`;
    const profitBadge = document.getElementById('eod-profit-badge');
    const gained = report.netOperatingProfit >= 0;
    profitBadge.textContent = gained
      ? `Made +$${report.netOperatingProfit.toFixed(2)}!`
      : `Lost -$${Math.abs(report.netOperatingProfit).toFixed(2)}`;
    profitBadge.className = `eod-profit-badge ${gained ? 'pos' : 'neg'}`;

    // P&L Table
    const tbody = document.getElementById('eod-pnl-body');
    const unlocked = this.engine.getUnlockedItemIds();
    tbody.innerHTML = unlocked
      .map((id) => {
        const item = MENU_ITEMS[id];
        const st = report.stats.byItem[id];
        const gross = st.revenue - st.cogs;
        return `
          <tr>
            <td>${item.icon} ${item.name}</td>
            <td>${st.sold}</td>
            <td>$${st.revenue.toFixed(2)}</td>
            <td>$${st.cogs.toFixed(2)}</td>
            <td class="${gross >= 0 ? 'pos' : 'neg'}">${gross >= 0 ? '+' : ''}$${gross.toFixed(2)}</td>
          </tr>
        `;
      })
      .join('');

    const repSign = report.repDelta >= 0 ? '+' : '';
    document.getElementById('eod-pnl-summary').innerHTML = `
      <div class="sum-row"><span>Money Earned from Sales</span><strong class="pos">+$${report.stats.totalRevenue.toFixed(2)}</strong></div>
      <div class="sum-row"><span>Cost of Ingredients Used</span><strong class="neg">−$${report.stats.totalCogs.toFixed(2)}</strong></div>
      <div class="sum-row"><span>Thrown Out (Spoiled Food)</span><strong class="${report.stats.spoilageLoss > 0 ? 'neg' : ''}">−$${report.stats.spoilageLoss.toFixed(2)}</strong></div>
      <div class="sum-row total"><span>Money You Have Now</span><strong>$${report.endCash.toFixed(2)}</strong></div>
      <div class="sum-row"><span>Reputation Change</span><strong class="${report.repDelta >= 0 ? 'pos' : 'neg'}">${repSign}${report.repDelta.toFixed(1)}% (Now ${Math.round(report.endRep)}%)</strong></div>
    `;

    // Customer Feedback
    const fbEntries = Object.entries(report.stats.feedbackCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const fbEl = document.getElementById('eod-feedback');
    if (fbEntries.length === 0) {
      fbEl.innerHTML = `<div class="muted">No customers served today.</div>`;
    } else {
      fbEl.innerHTML = fbEntries
        .map(([msg, count]) => {
          const isGood = msg.includes('Loved it') || msg.includes('Combo');
          return `<div class="fb-row ${isGood ? 'good' : 'bad'}"><span>${msg}</span><strong>×${count}</strong></div>`;
        })
        .join('');
    }

    // Spoilage
    const spEl = document.getElementById('eod-spoilage');
    if (report.stats.spoilage.length === 0) {
      spEl.innerHTML = `<span class="pos">✨ Zero waste! No perishables spoiled overnight.</span>`;
    } else {
      spEl.innerHTML = report.stats.spoilage
        .map((s) => `<span>${s.icon} ${s.qty} ${s.unit} ${s.name} (−$${s.loss.toFixed(2)})</span>`)
        .join(' · ');
    }

    // Lesson
    document.getElementById('eod-lesson').textContent = report.lesson;

    // Button label
    const nextBtn = document.getElementById('btn-next-day');
    nextBtn.textContent =
      report.day >= TOTAL_DAYS ? '🏆 View 14-Day Final Results →' : `Continue to Day ${report.day + 1} →`;

    // Draw cash & reputation history charts
    this.drawCashChart(document.getElementById('cash-chart'), this.engine.cashHistory);
    this.drawReputationBarChart(document.getElementById('rep-chart'), this.engine.repHistory);
  }

  showGameOverModal() {
    const e = this.engine;
    const modal = document.getElementById('gameover-modal');
    modal.classList.remove('hidden');

    const finalCash = e.cash;
    const roiPct = Math.round(((finalCash - STARTING_CASH) / STARTING_CASH) * 100);
    const unlockedCount = e.getUnlockedItemIds().length;

    let rank = 'Neighborhood Startup';
    let trophy = '☕';
    if (finalCash >= 600) {
      rank = 'Legendary Café Tycoon!';
      trophy = '👑';
    } else if (finalCash >= 350) {
      rank = 'Master Restaurateur!';
      trophy = '🏆';
    } else if (finalCash >= 180) {
      rank = 'Profitable Café Owner!';
      trophy = '🥇';
    } else if (finalCash >= 80) {
      rank = 'Growing Entrepreneur!';
      trophy = '🌟';
    }

    document.getElementById('go-trophy').textContent = trophy;
    document.getElementById('go-rank').textContent = rank;
    document.getElementById('go-subtitle').textContent =
      `You turned $${STARTING_CASH.toFixed(2)} into $${finalCash.toFixed(2)} (${roiPct >= 0 ? '+' : ''}${roiPct}% return) in 14 days!`;

    document.getElementById('go-stats-grid').innerHTML = `
      <div class="go-stat"><span>Money Left</span><strong>$${finalCash.toFixed(2)}</strong></div>
      <div class="go-stat"><span>Total Money Made</span><strong>$${e.totalRevenue.toFixed(2)}</strong></div>
      <div class="go-stat"><span>Items Sold</span><strong>${e.totalUnitsSold}</strong></div>
      <div class="go-stat"><span>Meal Combos</span><strong>${e.totalCombos}</strong></div>
      <div class="go-stat"><span>Best Reputation</span><strong>${Math.round(e.peakReputation)}%</strong></div>
      <div class="go-stat"><span>Spoiled Food Lost</span><strong>$${e.totalSpoilageLoss.toFixed(2)}</strong></div>
    `;

    this.drawCashChart(document.getElementById('final-chart'), e.cashHistory);
    this.drawReputationBarChart(document.getElementById('final-rep-chart'), e.repHistory);

    const lessons = [];
    if (unlockedCount >= 3) {
      lessons.push('✅ Great diversification! Expanding your menu protected revenue across changing weather.');
    } else {
      lessons.push('💡 Next time, try reinvesting early profits into Toasties, Sandwiches, and Milkshakes to multiply daily revenue.');
    }
    if (e.totalCombos >= 5) {
      lessons.push(`🎉 Smart cross-selling! You served ${e.totalCombos} Meal Combos (Coffee+Toastie / Sandwich+Milkshake).`);
    }
    if (e.totalSpoilageLoss > 15) {
      lessons.push(`❄️ Watch inventory waste: $${e.totalSpoilageLoss.toFixed(2)} in perishables spoiled over 14 days.`);
    } else {
      lessons.push('✅ Lean inventory management! You kept perishable spoilage impressively low.');
    }
    if (e.peakReputation >= 80) {
      lessons.push('⭐ Strong brand building! Reaching 80%+ reputation lets you command premium prices.');
    } else {
      lessons.push('📈 Try pricing slightly lower in Week 1 to push Reputation past 80%, then raise prices in Week 2.');
    }

    document.getElementById('go-lessons').innerHTML = `
      <h4>🎓 Real-World Business Takeaways</h4>
      <ul>${lessons.map((l) => `<li>${l}</li>`).join('')}</ul>
    `;

    // Leaderboard save row & preview
    this.scoreSavedForRun = false;
    const saveRow = document.getElementById('lb-save-row');
    saveRow.classList.remove('hidden');
    document.getElementById('lb-name-input').value = '';
    this.renderLeaderboardInto('go-leaderboard-list', 5);
  }

  getLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  saveLeaderboardEntry(name) {
    const e = this.engine;
    const list = this.getLeaderboard();
    list.push({
      name,
      cash: +e.cash.toFixed(2),
      revenue: +e.totalRevenue.toFixed(2),
      itemsUnlocked: e.getUnlockedItemIds().length,
      peakRep: Math.round(e.peakReputation),
      date: new Date().toLocaleDateString()
    });
    list.sort((a, b) => b.cash - a.cash);
    const trimmed = list.slice(0, 15);
    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage quota errors
    }
  }

  renderLeaderboardInto(elementId, limit = 10) {
    const container = document.getElementById(elementId);
    if (!container) return;
    const list = this.getLeaderboard().slice(0, limit);
    if (list.length === 0) {
      container.innerHTML = `<p class="muted" style="text-align:center; margin:8px 0;">No scores saved yet. Complete a 14-day run to claim #1!</p>`;
      return;
    }
    container.innerHTML = `
      <table class="pnl-table lb-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Entrepreneur</th>
            <th>Final Cash</th>
            <th>Menu</th>
            <th>Peak Rep</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map(
              (row, i) => `
            <tr>
              <td><strong>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</strong></td>
              <td><strong>${row.name}</strong></td>
              <td class="pos"><strong>$${row.cash.toFixed(2)}</strong></td>
              <td>${row.itemsUnlocked}/4</td>
              <td>${row.peakRep}%</td>
              <td class="muted">${row.date}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  buildTextReport() {
    const e = this.engine;
    const roiPct = Math.round(((e.cash - STARTING_CASH) / STARTING_CASH) * 100);
    const nameInput = document.getElementById('lb-name-input');
    const studentName = (nameInput && nameInput.value.trim()) || 'Student Entrepreneur';
    const unlockedNames = e.getUnlockedItemIds().map((id) => MENU_ITEMS[id].name).join(', ');
    const ownedUpgrades = UPGRADES.filter((u) => e.upgrades[u.id]).map((u) => u.name).join(', ') || 'None';

    return [
      '=== CAFE CART — 14-DAY BUSINESS REPORT CARD ===',
      `Student: ${studentName}`,
      `Date: ${new Date().toLocaleDateString()}`,
      `Starting Cash: $${STARTING_CASH.toFixed(2)}`,
      `Final Cash Balance: $${e.cash.toFixed(2)} (${roiPct >= 0 ? '+' : ''}${roiPct}% return)`,
      `Total Revenue: $${e.totalRevenue.toFixed(2)}`,
      `Total Cost of Goods Sold (COGS): $${e.totalCogs.toFixed(2)}`,
      `Total Perishable Waste: $${e.totalSpoilageLoss.toFixed(2)}`,
      `Total Items Sold: ${e.totalUnitsSold} (including ${e.totalCombos} Meal Combos)`,
      `Peak Reputation: ${Math.round(e.peakReputation)}%`,
      `Menu Unlocked (${e.getUnlockedItemIds().length}/4): ${unlockedNames}`,
      `Upgrades Invested: ${ownedUpgrades}`,
      '=================================================='
    ].join('\n');
  }

  drawCashChart(canvas, history) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 48;
    const padR = 16;
    const padT = 14;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxCash = Math.max(50, ...history.map((p) => p.cash)) * 1.1;

    // Grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 3; i++) {
      const val = (maxCash / 3) * i;
      const y = padT + plotH - (val / maxCash) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`$${Math.round(val)}`, padL - 6, y + 3);
    }

    if (history.length < 2) return;

    const xFor = (idx) => padL + (idx / Math.max(1, TOTAL_DAYS)) * plotW;
    const yFor = (val) => padT + plotH - (val / maxCash) * plotH;

    // Area fill
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, 'rgba(217, 119, 6, 0.28)');
    grad.addColorStop(1, 'rgba(217, 119, 6, 0.02)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(xFor(0), padT + plotH);
    history.forEach((pt, i) => ctx.lineTo(xFor(i), yFor(pt.cash)));
    ctx.lineTo(xFor(history.length - 1), padT + plotH);
    ctx.closePath();
    ctx.fill();

    // Line
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    history.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(xFor(i), yFor(pt.cash));
      else ctx.lineTo(xFor(i), yFor(pt.cash));
    });
    ctx.stroke();

    // Points & Day labels
    ctx.textAlign = 'center';
    history.forEach((pt, i) => {
      const x = xFor(i);
      const y = yFor(pt.cash);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (i === 0 || i === history.length - 1 || i % 2 === 0) {
        ctx.fillStyle = '#64748b';
        ctx.fillText(i === 0 ? 'Start' : `D${pt.day}`, x, h - 6);
      }
    });
  }

  drawReputationBarChart(canvas, history) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 36;
    const padR = 12;
    const padT = 18;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Horizontal gridlines (0%, 50%, 100%)
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';

    for (const pct of [0, 50, 100]) {
      const y = padT + plotH - (pct / 100) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`${pct}%`, padL - 5, y + 3);
    }

    if (!history || history.length === 0) return;

    // Show slots for Start + Days 1..14 so students see progression across the 14-day challenge
    const totalSlots = TOTAL_DAYS + 1;
    const slotW = plotW / totalSlots;
    const barW = Math.max(8, Math.min(18, slotW * 0.68));

    ctx.textAlign = 'center';
    history.forEach((pt, i) => {
      const cx = padL + slotW * (i + 0.5);
      const barH = Math.max(2, (pt.rep / 100) * plotH);
      const bx = cx - barW / 2;
      const by = padT + plotH - barH;

      // Color bar: green if growing vs yesterday, red if dropped, amber on Start/unchanged
      let color = '#f59e0b';
      if (i > 0) {
        const prev = history[i - 1].rep;
        if (pt.rep > prev) color = '#16a34a';
        else if (pt.rep < prev) color = '#dc2626';
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, [4, 4, 0, 0]);
      ctx.fill();

      // Value label above the latest bar (or all bars when <= 5)
      if (i === history.length - 1 || history.length <= 5) {
        ctx.fillStyle = '#2b1d14';
        ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${pt.rep}%`, cx, by - 4);
      }

      // X-axis label
      if (i === 0 || i === history.length - 1 || i % 2 === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(i === 0 ? 'S' : `D${pt.day}`, cx, h - 6);
      }
    });
  }
}
