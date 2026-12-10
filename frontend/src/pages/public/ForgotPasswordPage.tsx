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
      <Card className="w-full max-w-md shadow-bento rounded-2xl border-slate-200/80 dark:border-slate-800">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40 mb-3 shadow-2xs">
            <KeyRound className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl text-slate-900 dark:text-white">Password Recovery</CardTitle>
          <CardDescription className="dark:text-slate-400">
            Institutional Account Access & Credential Assistance
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          <Alert variant="warning" title="Self-Service Recovery Pending">
            Online self-service password reset is currently pending backend service integration.
            The production Spring Boot backend does not currently expose automated password reset endpoints.
          </Alert>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">In-Person Assistance</p>
                <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-400">
                  Visit the Central Security Office with your physical University Student ID card to request an administrative password reset.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
              <Mail className="h-4 w-4 text-fern-600 dark:text-fern-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Administrative Support</p>
                <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-400">
                  Email the system administrators from your official university account to verify your identity.
                </p>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-2 pt-2">
          <Link to={ROUTES.PUBLIC.LOGIN} className="w-full">
            <Button variant="primary" size="md" className="w-full shadow-fern-md" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Login
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;