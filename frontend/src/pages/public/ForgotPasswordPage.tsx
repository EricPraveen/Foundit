import React from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ShieldAlert, ArrowLeft, Mail } from 'lucide-react';
import { ROUTES } from '@/routes/paths';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';

export const ForgotPasswordPage: React.FC = () => {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
      <Card variant="bento" className="w-full max-w-md shadow-bento">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 mb-3">
            <KeyRound className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Password Recovery</CardTitle>
          <CardDescription>
            Need help signing in to your university account?
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          <Alert variant="warning" title="Online Reset Unavailable">
            Online password reset is not available right now. Please use one of the options below to reset your password.
          </Alert>

          <div className="rounded-xl bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] p-4 space-y-3.5 text-xs text-[var(--text-secondary)]">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">In-Person Assistance</p>
                <p className="mt-0.5 leading-relaxed">
                  Visit the Central Security Office with your Student ID card to request a password reset.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <Mail className="h-4 w-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Administrative Support</p>
                <p className="mt-0.5 leading-relaxed">
                  Email campus support from your @uom.lk university account for help recovering access.
                </p>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-2 pt-2">
          <Link to={ROUTES.PUBLIC.LOGIN} className="w-full">
            <Button variant="primary" size="md" className="w-full" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Login
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;