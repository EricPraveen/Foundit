import React, { useState } from 'react';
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
  GitBranch,
  History,
  CheckCircle2,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAdminSystemConfig, type WorkflowMode } from '@/features/admin';
import { useWorkflowMode } from '@/features/workflow';
import { ROUTES } from '@/routes/paths';

const DEFAULT_MODE_OPTIONS: { mode: WorkflowMode; title: string; description: string }[] = [
  {
    mode: 'SECURITY_MANAGED',
    title: 'Mode 1 – Security-Managed',
    description:
      'Security Officers verify item handovers, review ownership claims and confirm physical collection through CampusFind.',
  },
  {
    mode: 'STUDENT_REPORTED_SECURITY_COLLECTION',
    title: 'Mode 2 – Student-Reported, Security-Office Collection',
    description:
      'Students report found items and confirm physical handover. Owners submit claims and confirm collection. The University Security Team handles physical verification and collection independently, without using the CampusFind website.',
  },
];

export const AdminSystemConfigPage: React.FC = () => {
  const {
    data: config,
    workflowConfig,
    workflowHistory,
    isLoading,
    isSwitchingMode,
    isError,
    error,
    switchWorkflowMode,
  } = useAdminSystemConfig();
  const { refreshMode } = useWorkflowMode();

  const [pendingMode, setPendingMode] = useState<WorkflowMode | null>(null);
  const [switchReason, setSwitchReason] = useState('');
  const [switchFeedback, setSwitchFeedback] = useState<{ type: 'success' | 'danger'; message: string } | null>(null);
  const [reasonError, setReasonError] = useState<string | null>(null);

  const activeMode: WorkflowMode =
    workflowConfig?.activeMode || config?.activeWorkflowMode || 'SECURITY_MANAGED';
  const modeOptions = workflowConfig?.availableModes?.length
    ? workflowConfig.availableModes
    : DEFAULT_MODE_OPTIONS;

  const openSwitchModal = (mode: WorkflowMode) => {
    if (mode === activeMode) return;
    setPendingMode(mode);
    setSwitchReason('');
    setReasonError(null);
  };

  const handleConfirmSwitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingMode) return;
    const trimmed = switchReason.trim();
    if (trimmed.length < 3) {
      setReasonError('Please provide a reason (at least 3 characters) for switching the operating mode.');
      return;
    }

    try {
      const updated = await switchWorkflowMode({
        workflowMode: pendingMode,
        reason: trimmed,
      });
      await refreshMode();
      setSwitchFeedback({
        type: 'success',
        message: `Active operating mode switched to ${updated.modeTitle}. New reports will follow this workflow while existing reports continue under their original mode.`,
      });
      setPendingMode(null);
      setSwitchReason('');
    } catch (err) {
      setSwitchFeedback({
        type: 'danger',
        message: err instanceof Error ? err.message : 'Failed to switch workflow mode.',
      });
    }
  };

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
            Configure the active Lost &amp; Found operating mode, unclaimed escalation thresholds, and notification settings.
          </p>
        </div>
      </div>

      {isError && (
        <Alert variant="danger" title="Error Loading Configuration" className="mb-6">
          {error || 'Failed to retrieve system operational configuration.'}
        </Alert>
      )}

      {switchFeedback && (
        <Alert
          variant={switchFeedback.type}
          title={switchFeedback.type === 'success' ? 'Workflow Mode Updated' : 'Mode Update Failed'}
          onClose={() => setSwitchFeedback(null)}
          className="mb-6"
        >
          {switchFeedback.message}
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
          {/* Active Lost & Found Operating Mode Configuration */}
          <Card className="border-[var(--accent-orange)]/40">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-[var(--accent-orange)] shrink-0" />
                <div>
                  <CardTitle className="text-base">Lost &amp; Found Operating Workflow Mode</CardTitle>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Select how new Lost &amp; Found reports are handled. Existing records remain bound to the mode active when created.
                  </p>
                </div>
              </div>
              <Badge variant="brand" size="sm">
                Active: {activeMode === 'STUDENT_REPORTED_SECURITY_COLLECTION' ? 'Mode 2' : 'Mode 1'}
              </Badge>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {modeOptions.map((option) => {
                  const isActive = option.mode === activeMode;
                  return (
                    <div
                      key={option.mode}
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all ${
                        isActive
                          ? 'border-[var(--accent-orange)] bg-[var(--accent-orange)]/5 ring-1 ring-[var(--accent-orange)]/30'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[var(--text-primary)]">{option.title}</h3>
                          {isActive && (
                            <Badge variant="success" size="sm">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Active
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {option.description}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                        <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                          {option.mode}
                        </span>
                        <Button
                          type="button"
                          variant={isActive ? 'outline' : 'primary'}
                          size="sm"
                          disabled={isActive || isSwitchingMode}
                          onClick={() => openSwitchModal(option.mode)}
                        >
                          {isActive ? 'Currently Active' : 'Switch to This Mode'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {workflowHistory.length > 0 && (
                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] mb-2.5">
                    <History className="h-4 w-4 text-[var(--accent-orange)]" />
                    Recent Workflow Mode Changes
                  </div>
                  <div className="space-y-2">
                    {workflowHistory.slice(0, 5).map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl bg-[var(--bg-secondary)]/60 border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                      >
                        <div>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {entry.previousMode || 'NONE'} &rarr; {entry.newMode}
                          </span>
                          {entry.reason && (
                            <p className="text-[var(--text-secondary)] mt-0.5">Reason: {entry.reason}</p>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] shrink-0">
                          {entry.changedByName} &bull; {new Date(entry.changedAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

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
                  to physically hand over the item to the Central Security Office. Mode 1 items remain PENDING_HANDOVER until verified; Mode 2 WITH_FINDER items transition to OVERDUE after 7 days.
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

      {/* Switch Mode Confirmation Dialog */}
      <Modal
        isOpen={pendingMode !== null}
        onClose={() => !isSwitchingMode && setPendingMode(null)}
        title="Confirm Workflow Mode Switch"
        description="This change takes effect immediately for newly created Lost Reports, Found Reports, and Claims."
        size="md"
      >
        <form onSubmit={handleConfirmSwitch} className="space-y-4">
          <Alert variant="warning" title="Existing Records Snapshot Protection">
            Switching the active mode will <strong>not</strong> alter existing reports, claims, or in-progress items. Each existing record continues following the workflow mode it was created under.
          </Alert>

          <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3 text-xs space-y-1">
            <p className="text-[var(--text-secondary)]">Target Operating Mode:</p>
            <p className="font-bold text-[var(--text-primary)]">
              {modeOptions.find((o) => o.mode === pendingMode)?.title}
            </p>
          </div>

          <div>
            <label htmlFor="switch-reason" className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              Audit Reason *
            </label>
            <textarea
              id="switch-reason"
              rows={3}
              value={switchReason}
              onChange={(e) => {
                setSwitchReason(e.target.value);
                if (reasonError) setReasonError(null);
              }}
              placeholder="e.g., Transitioning to Mode 2 while Security Office handles counter verification offline"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/30"
              required
            />
            {reasonError && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium">{reasonError}</p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSwitchingMode}
              onClick={() => setPendingMode(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSwitchingMode}>
              Confirm Mode Switch
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};

export default AdminSystemConfigPage;
