import React, { useMemo } from 'react';

import { DeedDashboard } from '@/components/DeedDashboard';
import { PageShell } from '@/components/PageShell';
import { RamadanSummary } from '@/components/RamadanSummary';
import { SectionTitle } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { ramadanInfo, seasonMode } from '@/lib/ramadan';

export default function DashboardScreen() {
  const { todayKey } = useApp();
  const mode = useMemo(() => seasonMode(ramadanInfo(todayKey)), [todayKey]);
  const datePair = useMemo(() => {
    const [year, month, day] = todayKey.split('-').map(Number);
    const date = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
    const hijriDate = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    const gregorianDate = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    return `Hijri (Umm al-Qura): ${hijriDate} · Gregorian: ${gregorianDate}`;
  }, [todayKey]);

  return (
    <PageShell
      eyebrow="YOUR PROGRESS"
      title="Dashboard"
      lead="Compare today with yesterday and every other day."
    >
      <SectionTitle title="Daily Dashboard" subtitle={datePair} />
      <DeedDashboard />
      <SectionTitle title={mode === 'ramadan' ? 'Ramadan Summary' : 'Last Ramadan'} />
      <RamadanSummary />
    </PageShell>
  );
}
