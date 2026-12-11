import React, { useMemo } from 'react';

import { DeedDashboard } from '@/components/DeedDashboard';
import { PageShell } from '@/components/PageShell';
import { RamadanSummary } from '@/components/RamadanSummary';
import { SectionTitle } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { formatCalendarDatePair } from '@/lib/calendar-date';
import { ramadanInfo, seasonMode } from '@/lib/ramadan';

export default function DashboardScreen() {
  const { todayKey } = useApp();
  const mode = useMemo(() => seasonMode(ramadanInfo(todayKey)), [todayKey]);
  const datePair = useMemo(() => formatCalendarDatePair(todayKey), [todayKey]);

  return (
    <PageShell
      eyebrow="YOUR PROGRESS"
      title="Dashboard"
      lead="Compare today with yesterday and every other day."
    >
      <SectionTitle
        title="Daily Dashboard"
        subtitle={`Hijri (Umm al-Qura): ${datePair.hijri} · Gregorian: ${datePair.gregorian}`}
      />
      <DeedDashboard />
      <SectionTitle title={mode === 'ramadan' ? 'Ramadan Summary' : 'Last Ramadan'} />
      <RamadanSummary />
    </PageShell>
  );
}
