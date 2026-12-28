import { Battle, Challenge } from "./types";
import { getArc, getArcsByTrack } from "./arcs";
import { generatedBattles } from "./generatedRegistry";

// Re-export for convenience
export { getTrack, getAllTracks } from "./tracks";
export { getArc, getArcsByTrack, getAllArcs } from "./arcs";

// ============================================
// BATTLE REGISTRY (Formerly Challenge Registry)
// ============================================

type BattleLoader = () => Promise<{ default: Battle } | Battle>;

interface BattleEntry {
  id: string;
  trackId: string;
  arcId: string;
  order: number;
  loader: BattleLoader;
}

/**
 * Battle registry with dynamic imports for code splitting.
 * Each battle belongs to a Track and Arc in the curriculum hierarchy.
 */
const battleRegistry: BattleEntry[] = [
  // =============================================
  // TRACK: Frontend Debugging
  // ARC 1: Debugging Foundations
  // =============================================
  {
    id: "broken-counter",
    trackId: "frontend-debugging",
    arcId: "debugging-foundations",
    order: 1,
    loader: () =>
      import("./challenges/broken-counter").then((m) => m.brokenCounterBattle),
  },
  {
    id: "test-assertion-mismatch",
    trackId: "frontend-debugging",
    arcId: "debugging-foundations",
    order: 2,
    loader: () =>
      import("./challenges/test-assertion-mismatch").then(
        (m) => m.testAssertionMismatchBattle
      ),
  },
  {
    id: "console-error-production",
    trackId: "frontend-debugging",
    arcId: "debugging-foundations",
    order: 3,
    loader: () =>
      import("./challenges/console-error-production").then(
        (m) => m.consoleErrorProductionBattle
      ),
  },
  {
    id: "network-silent-failure",
    trackId: "frontend-debugging",
    arcId: "debugging-foundations",
    order: 4,
    loader: () =>
      import("./challenges/network-silent-failure").then(
        (m) => m.networkSilentFailureBattle
      ),
  },
  {
    id: "lighthouse-performance",
    trackId: "frontend-debugging",
    arcId: "debugging-foundations",
    order: 5,
    loader: () =>
      import("./challenges/lighthouse-performance").then(
        (m) => m.lighthousePerformanceBattle
      ),
  },
  // =============================================
  // TRACK: Frontend Debugging
  // ARC 2: JavaScript Logic & State Bugs
  // =============================================
  {
    id: "button-disabled-incorrectly",
    trackId: "frontend-debugging",
    arcId: "js-logic-and-state",
    order: 1,
    loader: () =>
      import("./challenges/button-disabled").then(
        (m) => m.buttonDisabledBattle
      ),
  },
  {
    id: "shopping-cart-bug",
    trackId: "frontend-debugging",
    arcId: "js-logic-and-state",
    order: 2,
    loader: () =>
      import("./challenges/shopping-cart").then((m) => m.shoppingCartBattle),
  },
  {
    id: "filter-not-working",
    trackId: "frontend-debugging",
    arcId: "js-logic-and-state",
    order: 3,
    loader: () =>
      import("./challenges/filter-not-working").then(
        (m) => m.filterNotWorkingBattle
      ),
  },
  {
    id: "total-calculator-off",
    trackId: "frontend-debugging",
    arcId: "js-logic-and-state",
    order: 4,
    loader: () =>
      import("./challenges/total-calculator-off").then(
        (m) => m.totalCalculatorOffBattle
      ),
  },
  {
    id: "state-sync-broken",
    trackId: "frontend-debugging",
    arcId: "js-logic-and-state",
    order: 5,
    loader: () =>
      import("./challenges/state-sync-broken").then(
        (m) => m.stateSyncBrokenBattle
      ),
  },
  {
    id: "mutation-surprise",
    trackId: "frontend-debugging",
    arcId: "js-logic-and-state",
    order: 6,
    loader: () =>
      import("./challenges/mutation-surprise").then(
        (m) => m.mutationSurpriseBattle
      ),
  },
  // =============================================
  // TRACK: Frontend Debugging
  // ARC 3: React & Component Bugs
  // =============================================
  {
    id: "list-rendering-mismatch",
    trackId: "frontend-debugging",
    arcId: "react-and-components",
    order: 1,
    loader: () =>
      import("./challenges/list-rendering").then((m) => m.listRenderingBattle),
  },
  // =============================================
  // TRACK: Frontend Debugging
  // ARC 4: Async, Network & Side Effects
  // =============================================
  {
    id: "login-spinner-bug",
    trackId: "frontend-debugging",
    arcId: "async-network-and-effects",
    order: 1,
    loader: () =>
      import("./challenges/login-bug").then((m) => m.loginBugBattle),
  },
  {
    id: "stale-search-results",
    trackId: "frontend-debugging",
    arcId: "async-network-and-effects",
    order: 2,
    loader: () =>
      import("./challenges/stale-search").then(
        (m) => m.staleSearchResultsBattle
      ),
  },
  // =============================================
  // TRACK: Frontend Debugging
  // ARC 5: Browser & DOM Debugging
  // (No battles yet - reserved for future content)
  // =============================================

  // =============================================
  // TRACK: Frontend Debugging
  // ARC 6: Performance & Memory Issues
  // =============================================
  {
    id: "slow-render",
    trackId: "frontend-debugging",
    arcId: "performance-and-memory",
    order: 1,
    loader: () =>
      import("./challenges/slow-render").then((m) => m.slowRenderBattle),
  },
  // =============================================
  // TRACK: Frontend Debugging
  // ARC 7: Production-Grade Debugging (Boss Level)
  // (No battles yet - reserved for future content)
  // =============================================

  // =============================================
  // TRACK: Machine Learning
  // =============================================
  {
    id: "ml-feature-scaling",
    trackId: "machine-learning",
    arcId: "ml-data",
    order: 1,
    loader: () => import("./ml/ml-feature-scaling").then((m) => m.mlFeatureScalingBattle),
  },
  {
    id: "ml-train-test-leak",
    trackId: "machine-learning",
    arcId: "ml-data",
    order: 2,
    loader: () => import("./ml/ml-train-test-leak").then((m) => m.mlTrainTestLeakBattle),
  },
  {
    id: "ml-loss-cancels-out",
    trackId: "machine-learning",
    arcId: "ml-regression",
    order: 1,
    loader: () => import("./ml/ml-loss-cancels-out").then((m) => m.mlLossCancelsOutBattle),
  },
  {
    id: "ml-gradient-uphill",
    trackId: "machine-learning",
    arcId: "ml-regression",
    order: 2,
    loader: () => import("./ml/ml-gradient-uphill").then((m) => m.mlGradientUphillBattle),
  },
  {
    id: "ml-knn-far-neighbours",
    trackId: "machine-learning",
    arcId: "ml-classification",
    order: 1,
    loader: () => import("./ml/ml-knn-far-neighbours").then((m) => m.mlKnnFarNeighboursBattle),
  },
  {
    id: "ml-precision-recall",
    trackId: "machine-learning",
    arcId: "ml-classification",
    order: 2,
    loader: () => import("./ml/ml-precision-recall").then((m) => m.mlPrecisionRecallBattle),
  },
  {
    id: "ml-kmeans-stuck",
    trackId: "machine-learning",
    arcId: "ml-clustering",
    order: 1,
    loader: () => import("./ml/ml-kmeans-stuck").then((m) => m.mlKmeansStuckBattle),
  },
  {
    id: "ml-perceptron-bias",
    trackId: "machine-learning",
    arcId: "ml-neural-networks",
    order: 1,
    loader: () => import("./ml/ml-perceptron-bias").then((m) => m.mlPerceptronBiasBattle),
  },
  {
    id: "ml-softmax-nan",
    trackId: "machine-learning",
    arcId: "ml-neural-networks",
    order: 2,
    loader: () => import("./ml/ml-softmax-nan").then((m) => m.mlSoftmaxNanBattle),
  },
  {
    id: "ml-backprop-chain-rule",
    trackId: "machine-learning",
    arcId: "ml-neural-networks",
    order: 3,
    loader: () => import("./ml/ml-backprop-chain-rule").then((m) => m.mlBackpropChainRuleBattle),
  },

  // =============================================
  // TRACK: Web Fundamentals
  // =============================================
  {
    id: "html-unlinked-labels",
    trackId: "web-fundamentals",
    arcId: "html-structure",
    order: 1,
    loader: () => import("./web/html-unlinked-labels").then((m) => m.htmlUnlinkedLabelsBattle),
  },
  {
    id: "html-form-reloads",
    trackId: "web-fundamentals",
    arcId: "html-structure",
    order: 2,
    loader: () => import("./web/html-form-reloads").then((m) => m.htmlFormReloadsBattle),
  },
  {
    id: "css-specificity-war",
    trackId: "web-fundamentals",
    arcId: "css-layout-and-cascade",
    order: 1,
    loader: () => import("./web/css-specificity-war").then((m) => m.cssSpecificityWarBattle),
  },
  {
    id: "css-centre-the-card",
    trackId: "web-fundamentals",
    arcId: "css-layout-and-cascade",
    order: 2,
    loader: () => import("./web/css-centre-the-card").then((m) => m.cssCentreTheCardBattle),
  },
  {
    id: "js-sorting-numbers",
    trackId: "web-fundamentals",
    arcId: "javascript-essentials",
    order: 1,
    loader: () => import("./web/js-sorting-numbers").then((m) => m.jsSortingNumbersBattle),
  },
  {
    id: "js-foreach-await",
    trackId: "web-fundamentals",
    arcId: "javascript-essentials",
    order: 2,
    loader: () => import("./web/js-foreach-await").then((m) => m.jsForeachAwaitBattle),
  },
  {
    id: "js-shared-state",
    trackId: "web-fundamentals",
    arcId: "javascript-essentials",
    order: 3,
    loader: () => import("./web/js-shared-state").then((m) => m.jsSharedStateBattle),
  },

  // =============================================
  // TRACK: Security & Exploit Reasoning
  // =============================================
  {
    id: "sec-comment-xss",
    trackId: "security-exploit-reasoning",
    arcId: "input-sanitization",
    order: 1,
    loader: () => import("./security/sec-comment-xss").then((m) => m.secCommentXssBattle),
  },
  {
    id: "sec-sql-injection",
    trackId: "security-exploit-reasoning",
    arcId: "input-sanitization",
    order: 2,
    loader: () => import("./security/sec-sql-injection").then((m) => m.secSqlInjectionBattle),
  },
  {
    id: "sec-open-redirect",
    trackId: "security-exploit-reasoning",
    arcId: "input-sanitization",
    order: 3,
    loader: () => import("./security/sec-open-redirect").then((m) => m.secOpenRedirectBattle),
  },

  // AI-authored battles (verified via scripts/author-challenge.ts)
  ...generatedBattles,
];

// Cache for loaded battles
const battleCache = new Map<string, Battle>();

// ============================================
// HIERARCHICAL HELPER FUNCTIONS
// ============================================

/**
 * Get all battles metadata (lightweight, no file content loaded)
 */
export const getAllBattlesMeta = (): {
  id: string;
  trackId: string;
  arcId: string;
  order: number;
}[] => {
  return battleRegistry.map(({ id, trackId, arcId, order }) => ({
    id,
    trackId,
    arcId,
    order,
  }));
};

/**
 * Get battles for a specific arc (sorted by order)
 */
export const getBattlesByArc = async (arcId: string): Promise<Battle[]> => {
  const entries = battleRegistry.filter((b) => b.arcId === arcId);
  const battles = await Promise.all(
    entries.map(async (entry) => {
      if (battleCache.has(entry.id)) {
        return battleCache.get(entry.id)!;
      }
      const battle = await entry.loader();
      battleCache.set(entry.id, battle as Battle);
      return battle as Battle;
    })
  );
  return battles.sort((a, b) => a.order - b.order);
};

/**
 * Get battles for a specific track (across all arcs, sorted)
 */
export const getBattlesByTrack = async (trackId: string): Promise<Battle[]> => {
  const entries = battleRegistry.filter((b) => b.trackId === trackId);
  const battles = await Promise.all(
    entries.map(async (entry) => {
      if (battleCache.has(entry.id)) {
        return battleCache.get(entry.id)!;
      }
      const battle = await entry.loader();
      battleCache.set(entry.id, battle as Battle);
      return battle as Battle;
    })
  );
  return battles;
};

/**
 * Get a specific battle by ID (lazy loaded)
 */
export const getBattle = async (id: string): Promise<Battle | null> => {
  if (battleCache.has(id)) {
    return battleCache.get(id)!;
  }

  const entry = battleRegistry.find((b) => b.id === id);
  if (!entry) return null;

  const battle = await entry.loader();
  battleCache.set(id, battle as Battle);
  return battle as Battle;
};

/**
 * Get the next battle in the same arc
 */
export const getNextBattleInArc = (
  currentId: string
): { id: string; arcId: string } | null => {
  const current = battleRegistry.find((b) => b.id === currentId);
  if (!current) return null;

  const next = battleRegistry.find(
    (b) => b.arcId === current.arcId && b.order === current.order + 1
  );
  return next ? { id: next.id, arcId: next.arcId } : null;
};

/**
 * Get the first battle of the next arc in the same track
 */
export const getNextArcFirstBattle = (
  currentId: string
): { id: string; arcId: string } | null => {
  const current = battleRegistry.find((b) => b.id === currentId);
  if (!current) return null;

  const currentArc = getArc(current.arcId);
  if (!currentArc) return null;

  // Arcs without battles yet are skipped
  const firstBattle = getArcsByTrack(current.trackId)
    .filter((arc) => arc.order > currentArc.order)
    .map((arc) => battleRegistry.find((b) => b.arcId === arc.id && b.order === 1))
    .find((battle) => battle !== undefined);
  return firstBattle ? { id: firstBattle.id, arcId: firstBattle.arcId } : null;
};

// ============================================
// BACKWARD COMPATIBILITY (Deprecated)
// ============================================

/** @deprecated Use getAllBattlesMeta instead */
export const getAllChallengesMeta = (): { id: string; order: number }[] => {
  return battleRegistry
    .map(({ id, order }) => ({ id, order }))
    .sort((a, b) => a.order - b.order);
};

/** @deprecated Use getBattle instead */
export const getChallenge = async (id: string): Promise<Challenge | null> => {
  return getBattle(id);
};

/** @deprecated Use getAllBattles instead */
export const getAllChallenges = async (): Promise<Challenge[]> => {
  const battles = await Promise.all(
    battleRegistry.map(async (entry) => {
      if (battleCache.has(entry.id)) {
        return battleCache.get(entry.id)!;
      }
      const battle = await entry.loader();
      battleCache.set(entry.id, battle as Battle);
      return battle as Battle;
    })
  );
  return battles.sort((a, b) => a.order - b.order);
};

/** @deprecated Use getNextBattleInArc instead */
export const getNextChallengeId = (currentId: string): string | null => {
  const next = getNextBattleInArc(currentId);
  if (next) return next.id;

  // Try next arc
  const nextArc = getNextArcFirstBattle(currentId);
  return nextArc ? nextArc.id : null;
};
