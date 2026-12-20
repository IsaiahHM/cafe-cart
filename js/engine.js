// Core business simulation engine for Café Venture

import {
  TOTAL_DAYS,
  STARTING_CASH,
  STARTING_REPUTATION,
  WEATHER_TYPES,
  INGREDIENTS,
  MENU_ITEMS,
  MENU_ORDER,
  UPGRADES,
  MORNING_EVENTS,
  STOCK_DISASTERS,
  COMBO_PAIRS,
  getMidUnitCost
} from './data.js?v=3';
import { sound } from './sound.js';

const SHIRT_COLORS = [
  '#e06d53', '#4b7bec', '#3b9a72', '#826aed',
  '#eab543', '#d96b8a', '#38969e', '#576574', '#d65a4f', '#f3a683'
];
const JACKET_COLORS = [
  '#c95d4b', '#3a4f66', '#4a3f3a', '#d98a6c', '#587860', '#8d5b68', '#c8a97e'
];
const PANTS_COLORS = ['#2f3640', '#3d4c63', '#4b5563', '#6b5344', '#c9b79c', '#35455c'];
const HAIR_COLORS = ['#231a15', '#4e3121', '#b87d3b', '#1c2430', '#8a3a26', '#6b7280'];
const SKIN_TONES = ['#f5cfb3', '#e5b28a', '#c6895b', '#8f5932', '#f0c49a'];
const HAIR_STYLES = ['short', 'long', 'bob', 'ponytail', 'cap'];

export class GameEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.day = 1;
    this.phase = 'start'; // 'start' | 'prep' | 'open' | 'eod' | 'gameover'
    this.cash = STARTING_CASH;
    this.reputation = STARTING_REPUTATION;
    this.speed = 1;

    this.unlockedItems = {
      coffee: true,
      toasties: false,
      sandwiches: false,
      milkshakes: false
    };

    this.upgrades = {
      fridge: false
    };

    // Inventory & weighted average unit cost
    this.inventory = {};
    this.avgCost = {};
    for (const id of Object.keys(INGREDIENTS)) {
      this.inventory[id] = 0;
      this.avgCost[id] = getMidUnitCost(id);
    }

    // Recipes & Prices
    this.recipes = {};
    this.prices = {};
    for (const itemId of MENU_ORDER) {
      const item = MENU_ITEMS[itemId];
      this.prices[itemId] = item.basePrice;
      this.recipes[itemId] = {};
      for (const s of item.sliders) {
        this.recipes[itemId][s.key] = s.defaultVal;
      }
    }

    // Generate 14-day weather schedule (+1 extra for tomorrow preview)
    this.weatherSchedule = this.generateWeatherSchedule();
    this.eventSchedule = this.generateEventSchedule();

    // History tracking
    this.cashHistory = [{ day: 0, cash: STARTING_CASH }];
    this.repHistory = [{ day: 0, rep: STARTING_REPUTATION }];
    this.totalRevenue = 0;
    this.totalCogs = 0;
    this.totalSpoilageLoss = 0;
    this.totalInvested = 0;
    this.totalUnitsSold = 0;
    this.totalCombos = 0;
    this.peakReputation = STARTING_REPUTATION;

    // Daily simulation state
    this.dayTime = 0; // 0 to 720 minutes (7:00 AM to 7:00 PM)
    this.dayDurationMin = 720;
    this.pedestrians = [];
    this.floatingTexts = [];
    this.spawnTimer = 0;
    this.morningPurchases = this.createEmptyMorningPurchases();
    this.disasterOccurred = false;
    this.todayDisaster = null;
    // Exact 10% chance per 14-day game that a Morning Stock Disaster occurs (on a random morning Day 7-13, max once)
    this.scheduledDisasterDay = Math.random() < 0.1 ? 7 + Math.floor(Math.random() * 7) : null;
    this.dailyStats = this.createEmptyDayStats();
    this.lastEodReport = null;
  }

  createEmptyMorningPurchases() {
    return { ingredients: {}, unlocks: {}, upgrades: {} };
  }

  generateWeatherSchedule() {
    const schedule = [];
    // Day 1 is always cold or mild so Coffee sells nicely
    const day1Pool = [WEATHER_TYPES[1], WEATHER_TYPES[2]];
    const pickWeather = (wt) => {
      const temp = Math.floor(
        wt.tempRange[0] + Math.random() * (wt.tempRange[1] - wt.tempRange[0] + 1)
      );
      return { ...wt, temp };
    };

    schedule.push(pickWeather(day1Pool[Math.floor(Math.random() * day1Pool.length)]));

    // Ensure varied weather over the 14 days (including warm/hot days in week 2)
    for (let d = 2; d <= TOTAL_DAYS + 1; d++) {
      let weights;
      if (d <= 4) {
        // Early game: slightly cooler/mild bias
        weights = [0.22, 0.22, 0.34, 0.16, 0.06];
      } else {
        // Mid/late game: full variety including heatwaves!
        weights = [0.16, 0.16, 0.26, 0.24, 0.18];
      }
      const r = Math.random();
      let acc = 0;
      let chosen = WEATHER_TYPES[2];
      for (let i = 0; i < WEATHER_TYPES.length; i++) {
        acc += weights[i];
        if (r <= acc) {
          chosen = WEATHER_TYPES[i];
          break;
        }
      }
      schedule.push(pickWeather(chosen));
    }
    return schedule;
  }

  generateEventSchedule() {
    // Pick 4 distinct days between Day 3 and Day 13 for fun Morning News Events
    const schedule = {};
    const candidateDays = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    // Shuffle candidates
    for (let i = candidateDays.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidateDays[i], candidateDays[j]] = [candidateDays[j], candidateDays[i]];
    }
    const chosenDays = candidateDays.slice(0, 4);
    const shuffledEvents = [...MORNING_EVENTS].sort(() => Math.random() - 0.5);
    chosenDays.forEach((d, idx) => {
      schedule[d] = shuffledEvents[idx % shuffledEvents.length];
    });
    return schedule;
  }

  getTodayEvent() {
    return this.eventSchedule[this.day] || null;
  }

  getTodayWeather() {
    return this.weatherSchedule[this.day - 1];
  }

  getTomorrowWeather() {
    return this.weatherSchedule[this.day] || this.weatherSchedule[this.weatherSchedule.length - 1];
  }

  createEmptyDayStats() {
    const byItem = {};
    for (const id of MENU_ORDER) {
      byItem[id] = { sold: 0, revenue: 0, cogs: 0, stockouts: 0, tooExpensive: 0 };
    }
    return {
      startCash: this.cash,
      startRep: this.reputation,
      spentOnStock: 0,
      spentOnInvest: 0,
      byItem,
      totalSold: 0,
      totalRevenue: 0,
      totalCogs: 0,
      totalMissed: 0,
      combos: 0,
      feedbackCounts: {},
      spoilage: [],
      spoilageLoss: 0
    };
  }

  // Economy Helpers
  getSupplyDiscountMultiplier() {
    let mult = 1.0;
    if (this.upgrades.supplierDeal) mult *= 0.85;
    const ev = this.getTodayEvent();
    if (ev && ev.supplyDiscount) mult *= 1 - ev.supplyDiscount;
    return mult;
  }

  getPackPrice(ingId, packIndex) {
    const ing = INGREDIENTS[ingId];
    const pack = ing.packs[packIndex];
    if (!pack) return 0;
    return +(pack.price * this.getSupplyDiscountMultiplier()).toFixed(2);
  }

  // Per-item morning purchase undo (finalized when Open Shop is clicked)
  getMorningPurchaseCount(type, id) {
    if (this.phase !== 'prep') return 0;
    if (type === 'ingredient') {
      return (this.morningPurchases.ingredients[id] || []).length;
    }
    if (type === 'menu') {
      return this.morningPurchases.unlocks[id] ? 1 : 0;
    }
    if (type === 'upgrade') {
      return this.morningPurchases.upgrades[id] ? 1 : 0;
    }
    return 0;
  }

  undoIngredientPurchase(ingId) {
    if (this.phase !== 'prep') return false;
    const list = this.morningPurchases.ingredients[ingId];
    if (!list || list.length === 0) return false;

    const last = list.pop();
    this.inventory[ingId] = Math.max(0, +(this.inventory[ingId] - last.qty).toFixed(4));
    this.avgCost[ingId] = last.prevAvgCost;
    this.cash = +(this.cash + last.price).toFixed(2);
    this.dailyStats.spentOnStock = Math.max(0, +(this.dailyStats.spentOnStock - last.price).toFixed(2));
    sound.buyStock();
    return true;
  }

  undoUnlockPurchase(itemId) {
    if (this.phase !== 'prep') return false;
    const cost = this.morningPurchases.unlocks[itemId];
    if (!cost) return false;

    // Also refund any supplies bought this morning for this menu item
    for (const ing of Object.values(INGREDIENTS)) {
      if (ing.item === itemId) {
        while (this.getMorningPurchaseCount('ingredient', ing.id) > 0) {
          this.undoIngredientPurchase(ing.id);
        }
      }
    }

    delete this.morningPurchases.unlocks[itemId];
    this.unlockedItems[itemId] = false;
    this.cash = +(this.cash + cost).toFixed(2);
    this.dailyStats.spentOnInvest = Math.max(0, +(this.dailyStats.spentOnInvest - cost).toFixed(2));
    this.totalInvested = Math.max(0, +(this.totalInvested - cost).toFixed(2));
    sound.buyStock();
    return true;
  }

  undoUpgradePurchase(upgradeId) {
    if (this.phase !== 'prep') return false;
    const cost = this.morningPurchases.upgrades[upgradeId];
    if (!cost) return false;

    delete this.morningPurchases.upgrades[upgradeId];
    this.upgrades[upgradeId] = false;
    this.cash = +(this.cash + cost).toFixed(2);
    this.dailyStats.spentOnInvest = Math.max(0, +(this.dailyStats.spentOnInvest - cost).toFixed(2));
    this.totalInvested = Math.max(0, +(this.totalInvested - cost).toFixed(2));
    sound.buyStock();
    return true;
  }

  buyIngredient(ingId, packIndex) {
    if (this.phase !== 'prep') return false;
    const ing = INGREDIENTS[ingId];
    const pack = ing.packs[packIndex];
    if (!pack) return false;
    const finalPrice = this.getPackPrice(ingId, packIndex);
    if (this.cash < finalPrice - 0.001) return false;

    const oldQty = this.inventory[ingId];
    const prevAvgCost = this.avgCost[ingId];
    const oldVal = oldQty * prevAvgCost;
    const newQty = +(oldQty + pack.qty).toFixed(4);
    this.avgCost[ingId] = (oldVal + finalPrice) / newQty;
    this.inventory[ingId] = newQty;

    if (!this.morningPurchases.ingredients[ingId]) {
      this.morningPurchases.ingredients[ingId] = [];
    }
    this.morningPurchases.ingredients[ingId].push({
      qty: pack.qty,
      price: finalPrice,
      prevAvgCost
    });

    this.cash = Math.max(0, +(this.cash - finalPrice).toFixed(2));
    this.dailyStats.spentOnStock += finalPrice;
    sound.buyStock();
    return true;
  }

  unlockMenuItem(itemId) {
    if (this.phase !== 'prep') return false;
    const item = MENU_ITEMS[itemId];
    if (!item || this.unlockedItems[itemId]) return false;
    if (this.cash < item.unlockCost - 0.001) return false;

    this.morningPurchases.unlocks[itemId] = item.unlockCost;
    this.cash = +(this.cash - item.unlockCost).toFixed(2);
    this.unlockedItems[itemId] = true;
    this.dailyStats.spentOnInvest += item.unlockCost;
    this.totalInvested += item.unlockCost;
    sound.unlock();
    return true;
  }

  buyUpgrade(upgradeId) {
    if (this.phase !== 'prep') return false;
    const upg = UPGRADES.find((u) => u.id === upgradeId);
    if (!upg || this.upgrades[upgradeId]) return false;
    if (this.cash < upg.cost - 0.001) return false;

    this.morningPurchases.upgrades[upgradeId] = upg.cost;
    this.cash = +(this.cash - upg.cost).toFixed(2);
    this.upgrades[upgradeId] = true;
    this.dailyStats.spentOnInvest += upg.cost;
    this.totalInvested += upg.cost;
    sound.unlock();
    return true;
  }

  setRecipeValue(itemId, key, val) {
    this.recipes[itemId][key] = Number(val);
  }

  setPrice(itemId, val) {
    const item = MENU_ITEMS[itemId];
    const clamped = Math.max(item.minPrice, Math.min(item.maxPrice, Number(val)));
    this.prices[itemId] = +clamped.toFixed(2);
  }

  getItemUnitCost(itemId) {
    const item = MENU_ITEMS[itemId];
    const recipe = this.recipes[itemId];
    let cost = this.avgCost[item.packaging] * 1;
    if (item.fixedIngredients) {
      for (const fi of item.fixedIngredients) {
        cost += this.avgCost[fi.ingredient] * fi.qty;
      }
    }
    for (const s of item.sliders) {
      cost += this.avgCost[s.ingredient] * recipe[s.key];
    }
    return cost;
  }

  getLimitingIngredient(itemId) {
    const item = MENU_ITEMS[itemId];
    const recipe = this.recipes[itemId];
    const candidates = [
      {
        id: item.packaging,
        servings: Math.floor((this.inventory[item.packaging] + 1e-6) / 1)
      }
    ];

    if (item.fixedIngredients) {
      for (const fi of item.fixedIngredients) {
        candidates.push({
          id: fi.ingredient,
          servings: Math.floor((this.inventory[fi.ingredient] + 1e-6) / fi.qty)
        });
      }
    }
    for (const s of item.sliders) {
      const req = recipe[s.key];
      if (req > 0) {
        candidates.push({
          id: s.ingredient,
          servings: Math.floor((this.inventory[s.ingredient] + 1e-6) / req)
        });
      }
    }

    candidates.sort((a, b) => a.servings - b.servings);
    const worst = candidates[0];
    const ing = INGREDIENTS[worst.id];
    return {
      servings: Math.max(0, worst.servings),
      ingredientId: worst.id,
      name: ing.name,
      icon: ing.icon
    };
  }

  getMaxServings(itemId) {
    return this.getLimitingIngredient(itemId).servings;
  }

  canMakeItem(itemId) {
    return this.getMaxServings(itemId) >= 1;
  }

  consumeIngredients(itemId) {
    const item = MENU_ITEMS[itemId];
    const recipe = this.recipes[itemId];
    this.inventory[item.packaging] = Math.max(0, +(this.inventory[item.packaging] - 1).toFixed(4));
    if (item.fixedIngredients) {
      for (const fi of item.fixedIngredients) {
        this.inventory[fi.ingredient] = Math.max(0, +(this.inventory[fi.ingredient] - fi.qty).toFixed(4));
      }
    }
    for (const s of item.sliders) {
      this.inventory[s.ingredient] = Math.max(0, +(this.inventory[s.ingredient] - recipe[s.key]).toFixed(4));
    }
  }

  getUnlockedItemIds() {
    return MENU_ORDER.filter((id) => this.unlockedItems[id]);
  }

  hasAnyAffordedInvestment() {
    for (const id of MENU_ORDER) {
      if (!this.unlockedItems[id] && this.cash >= MENU_ITEMS[id].unlockCost) return true;
    }
    for (const u of UPGRADES) {
      if (!this.upgrades[u.id] && this.cash >= u.cost) return true;
    }
    return false;
  }

  // Day Lifecycle
  startGame() {
    this.phase = 'prep';
  }

  openShop() {
    if (this.phase !== 'prep') return;
    // Finalize all morning purchases once the shop opens!
    this.morningPurchases = this.createEmptyMorningPurchases();
    this.phase = 'open';
    this.dayTime = 0;
    this.pedestrians = [];
    this.floatingTexts = [];
    this.spawnTimer = 0.4;
    this.soldOutFastForward = false;
    this.soldOutDelay = 0;
    sound.dayStart();
  }

  isCompletelySoldOut() {
    const unlocked = this.getUnlockedItemIds();
    return unlocked.every((id) => this.getMaxServings(id) === 0);
  }

  setSpeed(mult) {
    this.speed = mult;
  }

  // Fast-forward remainder of the day deterministically
  skipDay() {
    if (this.phase !== 'open') return;
    const stepDt = 0.2;
    let safety = 0;
    while (this.phase === 'open' && safety < 4000) {
      this.update(stepDt, true);
      safety++;
    }
  }

  update(dt, silent = false) {
    if (this.phase !== 'open') return;

    // Detect when all unlocked menu items are completely sold out
    if (!this.soldOutFastForward && this.isCompletelySoldOut()) {
      this.soldOutDelay += dt;
      if (this.soldOutDelay >= 0.7 || silent) {
        this.soldOutFastForward = true;
      }
    }

    // 1 hour (60 sim minutes) per 6 real seconds at 1x speed = 10 sim min/sec (72s per 12h day)
    // When sold out, automatically fast-forward to closing time!
    const simMinutesPerSec = 10;
    const activeSpeed = this.soldOutFastForward ? Math.max(this.speed, 18) : this.speed;
    const effDt = dt * (silent ? 1 : activeSpeed);
    this.dayTime += simMinutesPerSec * effDt;

    // Spawn pedestrians (stop spawning once sold out and fast-forwarding)
    if (!this.soldOutFastForward) {
      this.spawnTimer -= effDt;
      if (this.spawnTimer <= 0 && this.dayTime < this.dayDurationMin - 25) {
        this.spawnPedestrian();
        const weather = this.getTodayWeather();
        const ev = this.getTodayEvent();
        const unlockedCount = this.getUnlockedItemIds().length;
        const repFactor = 0.78 + (this.reputation / 100) * 0.72;
        const varietyFactor = 1 + (unlockedCount - 1) * 0.24;
        const signFactor = this.upgrades.sign ? 1.25 : 1.0;
        const socialFactor = this.upgrades.social ? 1.25 : 1.0;
        const eventFactor = ev && ev.trafficMult ? ev.trafficMult : 1.0;

        // Average interval in real-seconds (at 1x): 1.5x more pedestrians walking through each day!
        const baseInterval = 2.4;
        const interval =
          baseInterval / (weather.trafficMult * repFactor * varietyFactor * signFactor * socialFactor * eventFactor);
        this.spawnTimer = Math.max(0.4, interval * (0.65 + Math.random() * 0.7));
      }
    }

    // Update pedestrians
    for (let i = this.pedestrians.length - 1; i >= 0; i--) {
      const p = this.pedestrians[i];
      p.bobPhase += effDt * (p.speed * 0.085);

      if (p.bubbleTimer > 0) {
        p.bubbleTimer -= effDt;
      }

      if (p.state === 'walking_to_shop') {
        p.x += p.dir * p.speed * effDt;
        const reached = p.dir > 0 ? p.x >= p.stopX : p.x <= p.stopX;
        if (reached) {
          p.x = p.stopX;
          p.state = 'deciding';
          p.waitTimer = 0.65;
        }
      } else if (p.state === 'deciding') {
        p.waitTimer -= effDt;
        if (p.waitTimer <= 0) {
          this.processCustomerDecision(p, silent);
          p.state = 'leaving';
        }
      } else {
        // Walking past or leaving
        p.x += p.dir * p.speed * effDt;
      }

      if (p.x < -60 || p.x > 900) {
        this.pedestrians.splice(i, 1);
      }
    }

    // Update floating money texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 28 * effDt;
      ft.life -= effDt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // End of day check
    if (this.dayTime >= this.dayDurationMin && this.pedestrians.length === 0) {
      this.finishDay(silent);
    } else if (this.dayTime >= this.dayDurationMin + 60) {
      // Force finish if someone is lingering
      this.finishDay(silent);
    }
  }

  spawnPedestrian() {
    const fromLeft = Math.random() < 0.5;
    const dir = fromLeft ? 1 : -1;
    const startX = fromLeft ? -35 : 875;
    const laneY = 300 + Math.random() * 52;
    const weather = this.getTodayWeather();
    const unlocked = this.getUnlockedItemIds();

    // Progression factor: early days heavily favor Coffee; non-coffee demand grows day-by-day
    // and jumps higher once an item is unlocked!
    const dayProgress = (this.day - 1) / Math.max(1, TOTAL_DAYS - 1);
    const lockedNonCoffeeMult = 0.12 + dayProgress * 0.88; // 0.12 on Day 1 -> 1.00 on Day 14

    const calcWeight = (id) => {
      let w = weather.itemDemand[id] || 1.0;

      if (id === 'coffee') {
        // On especially cold/snowy days, keep the majority of customers wanting Coffee
        if (weather.id === 'snow') w *= 2.1;
        else if (weather.id === 'cold') w *= 1.75;
        // Early-game coffee boost so Days 1-3 focus mainly on Coffee
        if (this.day <= 3 && weather.id === 'warm') w *= 2.2;
      } else {
        if (this.unlockedItems[id]) {
          // Unlocking an item immediately increases customer demand for it
          const unlockedMult = Math.max(0.9, lockedNonCoffeeMult * 1.55);
          w *= Math.min(1.2, unlockedMult);
        } else {
          // Locked items start rare on Day 1 and gradually grow over the 14 days
          w *= lockedNonCoffeeMult;
        }
      }

      if ((id === 'coffee' || id === 'toasties') && this.dayTime < 240) w *= 1.25;
      if (id === 'sandwiches' && this.dayTime >= 240 && this.dayTime <= 450) w *= 1.4;
      if (id === 'milkshakes' && this.dayTime >= 300) w *= 1.25;
      return w;
    };

    const pickWeighted = (ids) => {
      const weights = ids.map((id) => ({ id, w: calcWeight(id) }));
      const totalW = weights.reduce((s, x) => s + x.w, 0);
      let r = Math.random() * totalW;
      for (const item of weights) {
        r -= item.w;
        if (r <= 0) return { id: item.id, avgW: totalW / ids.length };
      }
      return { id: ids[0], avgW: totalW / ids.length };
    };

    // Pick what the pedestrian truly craves across ALL menu items (so players see unmet demand!)
    const allPick = pickWeighted(MENU_ORDER);
    const cravedItem = allPick.id;
    const isCravedUnlocked = this.unlockedItems[cravedItem];

    // If they crave an unlocked item in stock, they may stop for it;
    // if locked (or out of stock), there's a chance they still buy an in-stock item —
    // much more likely if that in-stock item fits today's weather!
    const inStockUnlocked = unlocked.filter((id) => this.canMakeItem(id));
    let desiredItem = cravedItem;
    let willStop = false;

    if (isCravedUnlocked && this.canMakeItem(cravedItem)) {
      const unlockedPick = pickWeighted(unlocked);
      // Lower reputation makes it harder to attract buyers; higher reputation draws big crowds!
      const repStopFactor = (this.reputation / 100) * 0.56;
      const stopChance = Math.max(
        0.2,
        Math.min(0.90, 0.22 + repStopFactor + (unlockedPick.avgW - 1) * 0.14)
      );
      willStop = Math.random() < stopChance;
    } else if (inStockUnlocked.length > 0) {
      // Pick the best weather-fitting item currently in stock
      const altPick = pickWeighted(inStockUnlocked);
      const weatherFit = weather.itemDemand[altPick.id] || 1.0;
      const repMod = 0.75 + (this.reputation / 100) * 0.45;
      // Modest chance (~16%) if it doesn't fit today's weather, up to ~60% if it fits great!
      const switchChance = Math.max(0.16, Math.min(0.60, (0.20 + (weatherFit - 0.3) * 0.22) * repMod));
      if (Math.random() < switchChance) {
        desiredItem = altPick.id;
        willStop = true;
      } else {
        willStop = false;
      }
    } else if (isCravedUnlocked) {
      // Unlocked but sold out: occasionally walk up to show "Sold out!"
      willStop = Math.random() < 0.3;
    }

    // Show a craving thought bubble above most (~80%) pedestrians as they walk through
    const showCraving = Math.random() < 0.82;
    const shownItemMeta = MENU_ITEMS[willStop ? desiredItem : cravedItem];
    const cravingText = showCraving
      ? (!willStop && !isCravedUnlocked
          ? `${shownItemMeta.icon} ${shownItemMeta.name}?`
          : `${shownItemMeta.icon} ${shownItemMeta.name}`)
      : null;

    this.pedestrians.push({
      x: startX,
      y: laneY,
      dir,
      speed: 75 + Math.random() * 42,
      stopX: 350 + Math.random() * 140,
      state: willStop ? 'walking_to_shop' : 'passing',
      waitTimer: 0,
      desiredItem,
      cravingText,
      cravingLocked: !willStop && !isCravedUnlocked,
      shirtColor: SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)],
      hasJacket: Math.random() < 0.45,
      jacketColor: JACKET_COLORS[Math.floor(Math.random() * JACKET_COLORS.length)],
      pantsColor: PANTS_COLORS[Math.floor(Math.random() * PANTS_COLORS.length)],
      hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
      hairStyle: HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)],
      hasBeard: Math.random() < 0.24,
      skinTone: SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)],
      hasBag: Math.random() < 0.38,
      heightScale: 0.94 + Math.random() * 0.12,
      bobPhase: Math.random() * Math.PI * 2,
      blinkOffset: Math.random() * 6,
      walkBlend: 1,
      bubbleText: null,
      bubbleType: null, // 'good' | 'bad' | 'neutral'
      bubbleTimer: 0,
      holdingItem: null
    });
  }

  recordFeedback(msg) {
    this.dailyStats.feedbackCounts[msg] = (this.dailyStats.feedbackCounts[msg] || 0) + 1;
  }

  getRecipeGenerosityFactor(itemId) {
    const item = MENU_ITEMS[itemId];
    const recipe = this.recipes[itemId];
    let sumNorm = 0;
    for (const s of item.sliders) {
      const span = Math.max(0.0001, s.max - s.min);
      const norm = Math.max(0, Math.min(1, (recipe[s.key] - s.min) / span));
      sumNorm += norm;
    }
    const avgFill = sumNorm / item.sliders.length; // 0.0 (skimpy) -> ~0.5 (default) -> 1.0 (loaded)
    return {
      avgFill,
      buyMult: 0.55 + avgFill * 1.05,   // 0.55x when skimpy -> ~1.08x default -> 1.60x when loaded!
      priceMult: 0.82 + avgFill * 0.40  // 0.82x when skimpy -> ~1.02x default -> 1.22x when loaded!
    };
  }

  getMaxWillingPrice(itemId) {
    const item = MENU_ITEMS[itemId];
    const weather = this.getTodayWeather();
    const ev = this.getTodayEvent();
    const demandMult = weather.itemDemand[itemId] || 1.0;
    const gen = this.getRecipeGenerosityFactor(itemId);
    // Steeper curve: low reputation keeps willingness-to-pay low; high reputation unlocks premium pricing!
    const repRatio = Math.pow(this.reputation / 100, 1.65);
    const weatherPriceBonus = Math.max(-0.22, Math.min(0.32, (demandMult - 1) * 0.25));
    const eventPriceBonus = ev && ev.priceBonus ? ev.priceBonus : 0;
    const personalVariance = 0.90 + Math.random() * 0.20;
    return (
      (item.fairBasePrice + repRatio * item.maxRepPriceBonus) *
      (1 + weatherPriceBonus + eventPriceBonus) *
      gen.priceMult *
      personalVariance
    );
  }

  processCustomerDecision(p, silent) {
    const itemId = p.desiredItem;
    const item = MENU_ITEMS[itemId];
    const weather = this.getTodayWeather();
    const price = this.prices[itemId];

    // 1. Check willingness to pay: steep drop-off when expensive, especially at low reputation,
    //    and influenced by how generous the recipe ingredients are!
    const maxWilling = this.getMaxWillingPrice(itemId);
    const priceRatio = price / Math.max(0.01, maxWilling);
    const gen = this.getRecipeGenerosityFactor(itemId);

    let buyChance = 1.0;
    if (priceRatio > 1.0) {
      buyChance = 0;
    } else if (priceRatio > 0.58) {
      const excess = (priceRatio - 0.58) / 0.42; // 0 to 1
      // Low rep makes customers much harsher on high prices; high rep gives strong trust
      const repTrust = 0.45 + 0.55 * (this.reputation / 100);
      buyChance = Math.max(0.05, Math.pow(1 - excess, 1.8) * repTrust);
    }

    // Apply ingredient generosity: more ingredients -> more likely to buy; skimpy -> less likely!
    if (buyChance > 0) {
      buyChance = Math.min(1.0, buyChance * gen.buyMult);
    }

    if (Math.random() > buyChance) {
      p.bubbleText = `${item.icon} Too expensive!`;
      p.bubbleType = 'bad';
      p.bubbleTimer = 2.4;
      this.dailyStats.byItem[itemId].tooExpensive++;
      this.dailyStats.totalMissed++;
      this.recordFeedback(`${item.name}: Too expensive!`);
      if (price > maxWilling * 1.3) {
        this.adjustReputation(-0.9);
      } else if (price > maxWilling * 1.1) {
        this.adjustReputation(-0.45);
      }
      return;
    }

    // 2. Check stock availability
    if (!this.canMakeItem(itemId)) {
      p.bubbleText = `${item.icon} Sold out!`;
      p.bubbleType = 'bad';
      p.bubbleTimer = 2.4;
      this.dailyStats.byItem[itemId].stockouts++;
      this.dailyStats.totalMissed++;
      this.recordFeedback(`${item.name}: Sold out!`);
      this.adjustReputation(-1.0);
      if (!silent) sound.negative();
      return;
    }

    // 3. Complete primary sale!
    const unitCost = this.getItemUnitCost(itemId);
    this.consumeIngredients(itemId);

    this.cash = +(this.cash + price).toFixed(2);
    this.dailyStats.byItem[itemId].sold++;
    this.dailyStats.byItem[itemId].revenue += price;
    this.dailyStats.byItem[itemId].cogs += unitCost;
    this.dailyStats.totalSold++;
    this.dailyStats.totalRevenue += price;
    this.dailyStats.totalCogs += unitCost;

    this.totalRevenue += price;
    this.totalCogs += unitCost;
    this.totalUnitsSold++;

    // 3b. Check for Meal Combo add-on (Coffee + Toastie on cooler days, Sandwich + Milkshake on warmer days)!
    let comboPartner = null;
    let totalSalePrice = price;
    const matchingCombo = COMBO_PAIRS.find(
      (c) => c.items.includes(itemId) && c.weatherIds.includes(weather.id)
    );
    if (matchingCombo) {
      const partnerId = matchingCombo.items.find((id) => id !== itemId);
      const comboChance = weather.id === 'mild' ? 0.28 : 0.48;
      if (
        this.unlockedItems[partnerId] &&
        this.canMakeItem(partnerId) &&
        Math.random() < comboChance
      ) {
        const partnerPrice = this.prices[partnerId];
        if (partnerPrice <= this.getMaxWillingPrice(partnerId) * 1.05) {
          const partnerCost = this.getItemUnitCost(partnerId);
          this.consumeIngredients(partnerId);
          this.cash = +(this.cash + partnerPrice).toFixed(2);
          this.dailyStats.byItem[partnerId].sold++;
          this.dailyStats.byItem[partnerId].revenue += partnerPrice;
          this.dailyStats.byItem[partnerId].cogs += partnerCost;
          this.dailyStats.totalSold++;
          this.dailyStats.totalRevenue += partnerPrice;
          this.dailyStats.totalCogs += partnerCost;
          this.dailyStats.combos++;

          this.totalRevenue += partnerPrice;
          this.totalCogs += partnerCost;
          this.totalUnitsSold++;
          this.totalCombos++;

          comboPartner = MENU_ITEMS[partnerId];
          totalSalePrice += partnerPrice;
          this.recordFeedback(`${item.icon}+${comboPartner.icon} Meal Combo! 🎉`);
        }
      }
    }

    p.holdingItem = item.icon;
    if (!silent) {
      sound.cashRegister();
      this.floatingTexts.push({
        x: p.x,
        y: p.y - 54,
        text: comboPartner
          ? `+$${totalSalePrice.toFixed(2)} COMBO!`
          : `+$${totalSalePrice.toFixed(2)}`,
        color: comboPartner ? '#b45309' : '#15803d',
        life: 1.5
      });
    }

    // 4. Evaluate recipe satisfaction:
    //    - More balanced ingredients = customers love it more (all-max = zero dislikes, best sales!)
    //    - "Too much" ONLY triggers when ONE ingredient is significantly higher than the others
    //    - "Too little" triggers when an ingredient is skimpy/below taste threshold
    const recipe = this.recipes[itemId];
    const norms = item.sliders.map((s) => {
      const span = Math.max(0.0001, s.max - s.min);
      return Math.max(0, Math.min(1, (recipe[s.key] - s.min) / span));
    });

    let worstDiff = 0;
    let worstComplaint = null;

    for (let i = 0; i < item.sliders.length; i++) {
      const s = item.sliders[i];
      const val = recipe[s.key];
      const myNorm = norms[i];

      // Check "too much" ONLY if this ingredient is high (>= 72%) AND significantly above the others (> +38%)
      const otherNorms = norms.filter((_, idx) => idx !== i);
      const otherAvg = otherNorms.reduce((a, b) => a + b, 0) / Math.max(1, otherNorms.length);
      const imbalance = myNorm - otherAvg;
      const personalImbalanceTol = 0.36 + (Math.random() - 0.5) * 0.08;

      if (myNorm >= 0.72 && imbalance > personalImbalanceTol) {
        const sev = (imbalance - personalImbalanceTol) / 0.35 + 1;
        if (sev > worstDiff) {
          worstDiff = sev;
          worstComplaint = s.highMsg;
        }
        continue;
      }

      // Check "too little" when an ingredient is skimpy/low
      const personalIdeal = s.ideal + (Math.random() - 0.5) * (s.tolerance * 0.65);
      const deficit = personalIdeal - val;
      if (deficit > s.tolerance) {
        const sev = deficit / Math.max(0.001, s.tolerance);
        if (sev > worstDiff) {
          worstDiff = sev;
          worstComplaint = s.lowMsg;
        }
      }
    }

    if (!worstComplaint) {
      if (comboPartner) {
        p.bubbleText = `${item.icon}+${comboPartner.icon} Combo! ⭐`;
      } else if (gen.avgFill >= 0.72) {
        const richPraises = ['So rich & tasty! 🌟', 'Amazing! 😍', 'Best ever! ⭐', 'Loaded & yum! 🔥'];
        p.bubbleText = `${item.icon} ${richPraises[Math.floor(Math.random() * richPraises.length)]}`;
      } else {
        const praises = ['Delicious! ⭐', 'So good! 😋', 'Love it! ❤️', 'Perfect! ✨'];
        p.bubbleText = `${item.icon} ${praises[Math.floor(Math.random() * praises.length)]}`;
      }
      p.bubbleType = 'good';
      p.bubbleTimer = 2.5;
      this.recordFeedback(`${item.name}: Loved it! ⭐`);

      // Reputation gain: higher ingredient amounts earn more customer enjoyment & reputation!
      const valueBonus = price <= maxWilling * 0.65 ? 1.3 : 1.0;
      const comboMult = comboPartner ? 1.2 : 1.0;
      const enjoymentBonus = 0.8 + gen.avgFill * 0.6; // 0.80x skimpy -> 1.10x mid -> 1.40x rich!
      let topDiminish = 1.0;
      if (this.reputation >= 90) topDiminish = 0.22;
      else if (this.reputation >= 75) topDiminish = 0.4;
      else if (this.reputation >= 55) topDiminish = 0.65;
      this.adjustReputation(0.42 * valueBonus * comboMult * enjoymentBonus * topDiminish);
    } else {
      p.bubbleText = `${item.icon} ${worstComplaint}`;
      p.bubbleType = 'bad';
      p.bubbleTimer = 2.6;
      this.recordFeedback(`${item.name}: ${worstComplaint}`);
      const penalty = worstDiff > 1.8 ? -1.8 : -0.8;
      this.adjustReputation(penalty);
    }
  }

  adjustReputation(delta) {
    const ev = this.getTodayEvent();
    const mult = ev && ev.repMult ? ev.repMult : 1.0;
    let nextRep = this.reputation + delta * mult;

    // Tight daily positive cap + early ceiling so hitting 100% takes sustained great play (Day 8+)
    if (delta > 0) {
      const maxGainToday = this.day <= 6 ? 9 : 11;
      const dayCap = Math.min(100, this.dailyStats.startRep + maxGainToday);
      const hardEarlyCap = this.day < 8 ? Math.min(92, STARTING_REPUTATION + this.day * 9.5) : 100;
      nextRep = Math.min(nextRep, dayCap, hardEarlyCap);
    }

    this.reputation = Math.max(0, Math.min(100, nextRep));
    if (this.reputation > this.peakReputation) {
      this.peakReputation = this.reputation;
    }
  }

  finishDay(silent = false) {
    if (this.phase !== 'open') return;
    if (!silent) sound.dayEnd();

    // Overnight perishable spoilage: 50% default, 20% with Commercial Fridge
    const spoilageRate = this.upgrades.fridge ? 0.2 : 0.5;
    const spoiledList = [];
    let spoilageLoss = 0;

    for (const [ingId, ing] of Object.entries(INGREDIENTS)) {
      if (ing.perishable && this.inventory[ingId] > 0) {
        const qtyBefore = this.inventory[ingId];
        const rawSpoiled = qtyBefore * spoilageRate;
        const spoiledQty = ing.unit === 'g'
          ? Math.round(rawSpoiled)
          : ing.unit === 'L'
            ? +rawSpoiled.toFixed(2)
            : +rawSpoiled.toFixed(1);
        const keptQty = Math.max(0, +(qtyBefore - spoiledQty).toFixed(ing.unit === 'L' ? 3 : 1));
        const lossVal = spoiledQty * this.avgCost[ingId];

        this.inventory[ingId] = keptQty;
        if (spoiledQty > 0) {
          spoiledList.push({
            id: ingId,
            name: ing.name,
            icon: ing.icon,
            qty: spoiledQty,
            unit: ing.unit,
            loss: lossVal
          });
          spoilageLoss += lossVal;
        }
      }
    }

    this.dailyStats.spoilage = spoiledList;
    this.dailyStats.spoilageLoss = spoilageLoss;
    this.totalSpoilageLoss += spoilageLoss;

    const netOperatingProfit = this.dailyStats.totalRevenue - this.dailyStats.totalCogs - spoilageLoss;
    const repDelta = this.reputation - this.dailyStats.startRep;

    this.cashHistory.push({ day: this.day, cash: this.cash });
    this.repHistory.push({ day: this.day, rep: Math.round(this.reputation) });

    this.lastEodReport = {
      day: this.day,
      stats: this.dailyStats,
      netOperatingProfit,
      repDelta,
      endCash: this.cash,
      endRep: this.reputation,
      lesson: this.generateDailyLesson(netOperatingProfit, spoilageLoss)
    };

    this.phase = 'eod';
  }

  generateDailyLesson(netProfit, spoilageLoss) {
    const s = this.dailyStats;
    const totalStockouts = Object.values(s.byItem).reduce((a, b) => a + b.stockouts, 0);
    const totalExpensive = Object.values(s.byItem).reduce((a, b) => a + b.tooExpensive, 0);

    if (totalStockouts >= 4) {
      return `📦 Ran Out of Stock: ${totalStockouts} customers walked away because you ran out! Buy a bit more next morning.`;
    }
    if (spoilageLoss >= 2.5) {
      return `❄️ Spoiled Food: $${spoilageLoss.toFixed(2)} of fresh food went bad overnight. Buy closer to what you sell, or get the Commercial Fridge!`;
    }
    if (totalExpensive >= 5 && this.reputation < 75) {
      return `💸 Price Tip: ${totalExpensive} people thought prices were too high. Keep prices fair early on to grow your Reputation above 75%!`;
    }
    if (this.day < TOTAL_DAYS - 2) {
      for (const id of ['toasties', 'sandwiches', 'milkshakes']) {
        if (!this.unlockedItems[id] && this.cash >= MENU_ITEMS[id].unlockCost + 12) {
          return `⭐ Upgrade Tip: You have $${this.cash.toFixed(2)}! Try unlocking ${MENU_ITEMS[id].name} ($${MENU_ITEMS[id].unlockCost}) under Upgrades on the Supplies page.`;
        }
      }
    }
    if (netProfit > 25) {
      return `🌟 Awesome Day! You kept a lot of money today—use your extra cash to buy bigger packs or unlock new menu items!`;
    }
    return `💡 Tip: Check tomorrow's weather! Cold days are best for Coffee & Toasties, and warm days are best for Sandwiches & Milkshakes.`;
  }

  advanceToNextDay() {
    if (this.day >= TOTAL_DAYS) {
      this.phase = 'gameover';
      return;
    }
    this.day++;
    this.phase = 'prep';
    this.dayTime = 0;
    this.pedestrians = [];
    this.floatingTexts = [];
    this.morningPurchases = this.createEmptyMorningPurchases();
    this.todayDisaster = null;
    this.dailyStats = this.createEmptyDayStats();

    // Possible Stock Disaster (80% stock loss) ONLY before a day starts between Days 7 and 13
    this.maybeTriggerMorningDisaster();
  }

  maybeTriggerMorningDisaster() {
    if (this.disasterOccurred || this.day !== this.scheduledDisasterDay) return;

    // Only trigger if the player actually has stored stock to lose
    const stockedEntries = Object.entries(this.inventory).filter(([, qty]) => qty > 0);
    if (stockedEntries.length === 0) return;

    const disaster = STOCK_DISASTERS[Math.floor(Math.random() * STOCK_DISASTERS.length)];
    const lostItems = [];
    let totalLossValue = 0;

    for (const [ingId, qtyBefore] of stockedEntries) {
      const ing = INGREDIENTS[ingId];
      const rawLost = qtyBefore * disaster.lossRate;
      const lostQty =
        ing.unit === 'g'
          ? Math.round(rawLost)
          : ing.unit === 'L'
            ? +rawLost.toFixed(2)
            : Math.floor(rawLost);
      if (lostQty > 0) {
        this.inventory[ingId] = Math.max(0, +(qtyBefore - lostQty).toFixed(ing.unit === 'L' ? 3 : 1));
        const val = lostQty * this.avgCost[ingId];
        totalLossValue += val;
        lostItems.push({
          icon: ing.icon,
          name: ing.name,
          qty: lostQty,
          unit: ing.unit,
          loss: val
        });
      }
    }

    if (lostItems.length > 0) {
      this.disasterOccurred = true;
      this.totalSpoilageLoss += totalLossValue;
      this.todayDisaster = {
        ...disaster,
        lostItems,
        totalLossValue
      };
      sound.negative();
    }
  }

  getFormattedClock() {
    const totalMinutes = 7 * 60 + Math.floor(Math.min(this.dayTime, this.dayDurationMin));
    let hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`;
  }
}
