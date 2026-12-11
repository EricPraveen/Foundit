import React from 'react';
import { Link } from 'react-router-dom';
import {
  Settings,
  AlertTriangle,
  Clock,
  Mail,
  Award,
  HardDrive,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAdminSystemConfig } from '@/features/admin';
import { ROUTES } from '@/routes/paths';

export const AdminSystemConfigPage: React.FC = () => {
  const { data: config, isLoading, isError, error } = useAdminSystemConfig();

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="pb-6 mb-6 border-b border-[var(--border-subtle)] flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Settings className="h-[18px] w-[18px] text-[var(--accent-orange)]" />
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-semibold">
              System Administration
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            System Configuration &amp; Policies
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Inspect active operational policy parameters, unclaimed escalation thresholds, and notification settings.
          </p>
        </div>
      </div>

      {isError && (
        <Alert variant="danger" title="Error Loading Configuration" className="mb-6">
          {error || 'Failed to retrieve system operational configuration.'}
        </Alert>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-[20px]" />
          ))}
        </div>
      ) : config ? (
        <div className="space-y-6">
          {/* Policy Governance Banner */}
          <Alert variant="info" title="Operational Policy Governance">
            <p className="text-xs leading-relaxed">
              {config.notice}
            </p>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Unclaimed Items Escalation Policy */}
            <Card className="border-rose-300/70 dark:border-rose-800/60">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <CardTitle className="text-base">Unclaimed Item Policy</CardTitle>
                </div>
                <Badge variant={config.unclaimedEscalationEnabled ? 'success' : 'default'}>
                  {config.unclaimedEscalationEnabled ? 'Escalation Active' : 'Automated Escalation Inactive'}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-xs text-[var(--text-secondary)]">Escalation Threshold</span>
                  <span className="font-bold text-[var(--text-primary)] text-sm tabular-nums">
                    {config.unclaimedThresholdDays} Days
                  </span>
                </div>

                <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 p-3.5 border border-rose-200/80 dark:border-rose-800/50 text-xs text-rose-900 dark:text-rose-200 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                    University Property &amp; Custody Regulation:
                  </div>
                  <p className="leading-relaxed opacity-95">
                    Found items unclaimed past the configured threshold ({config.unclaimedThresholdDays} days)
                    transition to UNCLAIMED status for administrative review. Items are never
                    automatically disposed of or deleted. Final handling follows university property policy.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Handover & Reminder Schedule */}
            <Card className="border-amber-300/70 dark:border-amber-800/60">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <Clock className="h-5 w-5 shrink-0" />
                  <CardTitle className="text-base">Handover Reminders</CardTitle>
                </div>
                <Badge variant="info">Automated</Badge>
              </CardHeader>
              <CardContent className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-xs text-[var(--text-secondary)]">Reminder Interval</span>
                  <span className="font-bold text-[var(--text-primary)] text-sm tabular-nums">
                    Every {config.handoverReminderIntervalHours} Hours
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Students who submit a found report receive automated reminders every {config.handoverReminderIntervalHours} hours
                  to physically hand over the item to the Central Security Office. Items remain PENDING_HANDOVER until verified.
                </p>
              </CardContent>
            </Card>

            {/* Email Dispatch & Notification Parameters */}
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-[var(--accent-orange)]" />
                  <CardTitle className="text-base">Notification Delivery</CardTitle>
                </div>
                <Badge variant={config.emailNotificationsEnabled ? 'success' : 'default'}>
                  {config.emailNotificationsEnabled ? 'Email Active' : 'Email Disabled'}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Max Delivery Retries</span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {config.maxEmailRetries} attempts
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Retry Delay</span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {config.emailRetryDelaySeconds} seconds
                  </span>
                </div>

                <p className="text-[var(--text-secondary)] pt-1 leading-relaxed">
                  Email delivery logs track transient dispatch errors without rolling back transactional business events.
                </p>
              </CardContent>
            </Card>

            {/* Reputation Points Defaults */}
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[var(--accent-orange)]" />
                  <CardTitle className="text-base">Reputation Baseline</CardTitle>
                </div>
                <Link
                  to={ROUTES.ADMIN.REPUTATION_RULES}
                  className="text-xs font-semibold text-[var(--accent-orange)] hover:underline flex items-center gap-1"
                >
                  Configure Rules <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Default Handover Reward</span>
                  <span className="font-bold text-[var(--text-primary)] tabular-nums">
                    +{config.defaultHandoverPoints} pts
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Default Collection Reward</span>
                  <span className="font-bold text-[var(--text-primary)] tabular-nums">
                    +{config.defaultCollectionPoints} pts
                  </span>
                </div>

                <p className="text-[var(--text-secondary)] pt-1 leading-relaxed">
                  Category-specific rules override these defaults when configured in the Reputation Rules module.
                </p>
              </CardContent>
            </Card>

            {/* Infrastructure & Application Settings */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <HardDrive className="h-5 w-5 text-[var(--accent-orange)]" />
                  Infrastructure &amp; Environment
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-2xl bg-[var(--bg-secondary)]/70 p-4 border border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider block mb-1.5">
                    Attachment Storage Provider
                  </span>
                  <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {config.storageProvider.toUpperCase()}
                  </span>
                  <p className="mt-1.5 text-[var(--text-secondary)]">
                    Manages found item photos and confidential claim proof files.
                  </p>
                </div>

                <div className="rounded-2xl bg-[var(--bg-secondary)]/70 p-4 border border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)] font-semibold uppercase tracking-wider block mb-1.5">
                    Frontend Base URL
                  </span>
                  <span className="font-mono text-xs text-[var(--text-primary)] block truncate">
                    {config.appBaseUrl}
                  </span>
                  <p className="mt-1.5 text-[var(--text-secondary)]">
                    Used for routing institutional links and notifications.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </PageContainer>
  );
};

export default AdminSystemConfigPage;
