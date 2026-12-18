export const VALID_APP_PAGES = [
  'home',
  'attendance',
  'cgpa',
  'cgpa-percent',
  'marks-needed',
  'percentage',
  'countdown',
  'more-tools',
  'word-counter',
  'scientific-calc',
  'pomodoro',
  'stopwatch',
  'study-timer',
  'study-planner',
  'password-gen',
  'qr-generator',
  'unit-converter',
  'age-calc',
  'base64',
  'json-formatter',
  'color-picker',
  'gpa-calc',
  'average-calc',
  'fraction-calc',
  'ratio-calc',
  'about',
  'privacy',
  'terms',
  'disclaimer',
  'contact',
  'blog',
] as const;

export type AppPageId = (typeof VALID_APP_PAGES)[number];

export const VALID_BLOG_SLUGS = [
  'how-to-calculate-cgpa',
  'why-75-attendance-matters',
  'pomodoro-technique-study-guide',
  'how-to-calculate-marks-needed',
  'best-free-online-student-tools',
  'understanding-gpa-scales',
  'how-to-improve-study-productivity',
] as const;

export type BlogSlug = (typeof VALID_BLOG_SLUGS)[number];

export interface InitialRouteResolution {
  view: 'landing' | 'app';
  pageId: AppPageId;
  blogSlug?: BlogSlug;
  shouldReplaceHash?: string;
}

export function resolveInitialRoute(hash: string, search: string): InitialRouteResolution {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const cleanHash = hash.replace(/^#/, '').trim();

  if (cleanHash.startsWith('blog/')) {
    const slug = cleanHash.slice(5);
    if (VALID_BLOG_SLUGS.includes(slug as BlogSlug)) {
      return { view: 'app', pageId: 'blog', blogSlug: slug as BlogSlug };
    }
    return { view: 'app', pageId: 'blog' };
  }

  if (params.get('autostart') === '1') {
    const targetPage = VALID_APP_PAGES.includes(cleanHash as AppPageId)
      ? (cleanHash as AppPageId)
      : 'home';
    return { view: 'app', pageId: targetPage, shouldReplaceHash: `#${targetPage}` };
  }

  if (cleanHash && cleanHash !== 'landing' && VALID_APP_PAGES.includes(cleanHash as AppPageId)) {
    return { view: 'app', pageId: cleanHash as AppPageId };
  }

  return { view: 'landing', pageId: 'home' };
}

export interface AttendanceResult {
  currentPct: number;
  missed: number;
  isAboveTarget: boolean;
  classesCount: number;
  impossible100: boolean;
}

export function calculateAttendanceMetrics(
  total: number,
  attended: number,
  target: number
): AttendanceResult {
  const currentPct = (attended / total) * 100;
  const missed = total - attended;

  if (target >= 100) {
    if (attended === total) {
      return {
        currentPct,
        missed,
        isAboveTarget: true,
        classesCount: 0,
        impossible100: false,
      };
    }
    return {
      currentPct,
      missed,
      isAboveTarget: false,
      classesCount: 0,
      impossible100: true,
    };
  }

  if (currentPct >= target) {
    const canSkip = Math.floor((attended - (target / 100) * total) / (target / 100));
    return {
      currentPct,
      missed,
      isAboveTarget: true,
      classesCount: Math.max(0, canSkip),
      impossible100: false,
    };
  }

  const needed = Math.ceil((target * total - 100 * attended) / (100 - target));
  return {
    currentPct,
    missed,
    isAboveTarget: false,
    classesCount: Math.max(0, needed),
    impossible100: false,
  };
}

export function calculateCGPA(entries: Array<{ credits: number; gradePoint: number }>): {
  cgpa: number;
  totalCredits: number;
  totalPoints: number;
} {
  let totalCredits = 0;
  let totalPoints = 0;
  for (const entry of entries) {
    totalCredits += entry.credits;
    totalPoints += entry.credits * entry.gradePoint;
  }
  return {
    cgpa: totalCredits > 0 ? totalPoints / totalCredits : 0,
    totalCredits,
    totalPoints,
  };
}

export function calculateMarksNeeded(
  total: number,
  obtained: number,
  completed: number,
  targetPct: number
): {
  targetMarks: number;
  remaining: number;
  needed: number;
  reqPct: number;
} {
  const targetMarks = (targetPct / 100) * total;
  const remaining = total - completed;
  const needed = targetMarks - obtained;
  const reqPct = remaining > 0 ? (needed / remaining) * 100 : needed <= 0 ? 0 : Infinity;
  return { targetMarks, remaining, needed, reqPct };
}
