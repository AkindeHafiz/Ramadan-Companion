import React from 'react';

import { PageShell } from '@/components/PageShell';
import { SettingsCard } from '@/components/SettingsCard';

export default function SettingsScreen() {
  return (
    <PageShell
      eyebrow="SETTINGS"
      title="Reminders & backup"
      lead="Choose when to be reminded, and keep a copy of your progress."
    >
      <SettingsCard />
    </PageShell>
  );
}
