import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { formatDate } from '@/lib/utils/formatters';
import type { AuditLogResponse } from '../types';

interface AuditLogDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  log: AuditLogResponse | null;
}

export const AuditLogDetailModal: React.FC<AuditLogDetailModalProps> = ({
  isOpen,
  onClose,
  log,
}) => {
  if (!log) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Audit Trail Record Details"
      size="lg"
    >
      <div className="space-y-4">
        <Alert variant="info" title="Immutable System Audit Trail">
          This record is stored in the append-only system audit log. Sensitive fields such
          as credentials, tokens, and private claimant documents are permanently sanitized
          and excluded from audit storage.
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg bg-[var(--bg-secondary)]/70 p-4 border border-[var(--border-subtle)] text-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Action Name
            </span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--text-primary)]">
              {log.action}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Event Outcome
            </span>
            <div className="mt-0.5">
              <Badge variant={log.outcome === 'SUCCESS' ? 'success' : 'danger'}>
                {log.outcome}
              </Badge>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Actor Identity
            </span>
            <p className="mt-0.5 font-medium text-[var(--text-primary)]">
              {log.actorEmail || 'System Process'}
            </p>
            {log.actorRole && (
              <span className="text-xs text-[var(--text-secondary)] font-mono">
                Role: {log.actorRole}
              </span>
            )}
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Target Entity
            </span>
            <p className="mt-0.5 font-medium text-[var(--text-primary)]">
              {log.entityType}{' '}
              {log.entityId && (
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  (ID: {log.entityId})
                </span>
              )}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Timestamp (UTC / Local)
            </span>
            <p className="mt-0.5 text-xs text-[var(--text-primary)]">
              {formatDate(log.createdAt)}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Client IP Address
            </span>
            <p className="mt-0.5 font-mono text-xs text-[var(--text-primary)]">
              {log.ipAddress || 'Internal / N/A'}
            </p>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
            Audit Metadata & Details
          </span>
          <div className="rounded-md border border-[var(--border-subtle)] bg-slate-900 p-3.5 text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre-wrap max-h-48">
            {log.metadata || 'No additional metadata recorded.'}
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
