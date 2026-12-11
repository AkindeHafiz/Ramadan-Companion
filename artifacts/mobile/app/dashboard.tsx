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
      lead="Review today's habits and your Ramadan progress in one place."
    >
      <SectionTitle
        title="My Daily Scorecard"
        subtitle={`Hijri (Umm al-Qura): ${datePair.hijri} · Gregorian: ${datePair.gregorian}`}
      />
      <DeedDashboard />
      <SectionTitle
        title={
          mode === 'preparing'
            ? 'My Ramadan Readiness Level'
            : 'My Ramadan Scorecard'
        }
        subtitle={
          mode === 'ramadan'
            ? 'Your fasting, deeds, consistency and Qur’an progress so far.'
            : mode === 'preparing'
              ? 'Track your preparation progress toward the upcoming Ramadan.'
              : 'A recap of your most recent Ramadan, with fasting, deeds and Qur’an progress.'
        }
      />
      <RamadanSummary />
    </PageShell>
  );
}
