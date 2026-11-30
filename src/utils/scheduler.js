// Constraint-Based Dynamic Cause-List Scheduling Engine for Odisha's District Courts
// Prioritizes urgency, vulnerable groups (custody/women/seniors), courtroom specialization,
// and hard session bounds (10:30-13:30 morning, 14:00-16:30 afternoon).

const URGENCY_WEIGHTS = {
  critical: 100,
  high: 60,
  standard: 25,
};

const VULNERABILITY_WEIGHTS = {
  custody: 35,
  women: 28,
  senior: 22,
  general: 0,
};

const COURT_HALLS = [
  {
    id: 'Hall 1 · Criminal & Urgent Bail',
    preferredCategories: ['Criminal / FIR', 'Bail & Custody', 'Cyber Crime'],
  },
  {
    id: 'Hall 2 · Women & Family Protection',
    preferredCategories: ['Women Safety / DV', 'Maintenance & Custody', 'POSH / Harassment'],
  },
  {
    id: 'Hall 3 · Tenancy, Labour & Civil Aid',
    preferredCategories: ['Tenant & Housing', 'Labour & Wages', 'Consumer / Civil Aid'],
  },
];

function minutesToTime(totalMins) {
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function computePriorityScore(caseItem) {
  const uScore = URGENCY_WEIGHTS[caseItem.urgencyLevel] || 25;
  const vScore = VULNERABILITY_WEIGHTS[caseItem.vulnerableGroup] || 0;
  return uScore + vScore;
}

export function runConstraintScheduler(cases, activeHallsCount = 3) {
  const halls = COURT_HALLS.slice(0, Math.max(1, Math.min(3, activeHallsCount))).map((hall) => ({
    ...hall,
    currentMinute: 10 * 60 + 30, // 10:30 AM start
    lunchTaken: false,
    assigned: [],
  }));

  const MORNING_END = 13 * 60 + 30; // 13:30
  const AFTERNOON_START = 14 * 60; // 14:00
  const DAY_END = 16 * 60 + 30; // 16:30

  // Sort active (non-heard) cases by constraint priority descending, then shorter duration first (SJF tie-breaker)
  const sortable = [...cases]
    .filter((c) => c.status !== 'heard')
    .map((c) => ({
      ...c,
      priorityScore: computePriorityScore(c),
    }))
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      return (a.durationMinutes || 20) - (b.durationMinutes || 20);
    });

  const scheduledCases = [];
  const overflowCases = [];

  for (const item of sortable) {
    const duration = Math.max(10, Math.min(90, Number(item.durationMinutes) || 20));

    // Rank halls: specialized match first, then earliest available slot
    const rankedHalls = [...halls].sort((h1, h2) => {
      const m1 = h1.preferredCategories.some((cat) =>
        (item.caseCategory || '').toLowerCase().includes(cat.split(' ')[0].toLowerCase())
      )
        ? 0
        : 1;
      const m2 = h2.preferredCategories.some((cat) =>
        (item.caseCategory || '').toLowerCase().includes(cat.split(' ')[0].toLowerCase())
      )
        ? 0
        : 1;
      if (m1 !== m2) return m1 - m2;
      return h1.currentMinute - h2.currentMinute;
    });

    let placed = false;
    for (const hall of rankedHalls) {
      let startMin = hall.currentMinute;

      // Enforce lunch break constraint (13:30 to 14:00)
      if (!hall.lunchTaken && startMin + duration > MORNING_END) {
        startMin = Math.max(startMin, AFTERNOON_START);
        hall.lunchTaken = true;
      }

      if (startMin + duration <= DAY_END) {
        const endMin = startMin + duration;
        const slotLabel = `${minutesToTime(startMin)} - ${minutesToTime(endMin)}`;
        hall.currentMinute = endMin + 5; // 5-min courtroom changeover buffer
        const updated = {
          ...item,
          courtHall: hall.id,
          scheduledSlot: slotLabel,
          status: 'scheduled',
          rationale: `Score ${item.priorityScore} (${item.urgencyLevel} · ${item.vulnerableGroup})`,
        };
        hall.assigned.push(updated);
        scheduledCases.push(updated);
        placed = true;
        break;
      }
    }

    if (!placed) {
      overflowCases.push({
        ...item,
        courtHall: 'Next Day Priority Queue',
        scheduledSlot: 'Deferred (Capacity Full)',
        status: 'queued',
        rationale: `Score ${item.priorityScore} · Deferred due to 16:30 court limit`,
      });
    }
  }

  return {
    scheduledCases,
    overflowCases,
    hallUtilization: halls.map((h) => ({
      hallName: h.id,
      caseCount: h.assigned.length,
      lastSlotEnd: minutesToTime(Math.max(10 * 60 + 30, h.currentMinute - 5)),
    })),
  };
}
