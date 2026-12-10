import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldX, Home, LogIn } from 'lucide-react';
import { ROUTES } from '@/routes/paths';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-bento rounded-2xl border-rose-200/80 dark:border-rose-900/60">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/40 mb-3 shadow-2xs">
            <ShieldX className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl text-slate-900 dark:text-white">403 — Access Restricted</CardTitle>
          <CardDescription className="dark:text-slate-400">
            You do not have the required role or authorization to access this area of CampusFind.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/40 p-4 text-xs text-rose-800 dark:text-rose-300 leading-relaxed">
            Operations under Security Office or Super Admin governance require designated university staff privileges.
            If you believe this is an error, please contact the Central Security Office or the system administrator.
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-3">
          <Link to={ROUTES.PUBLIC.HOME} className="w-full">
            <Button variant="outline" size="sm" className="w-full rounded-xl" leftIcon={<Home className="h-4 w-4" />}>
              Back to Home
            </Button>
          </Link>
          <Link to={ROUTES.PUBLIC.LOGIN} className="w-full">
            <Button variant="primary" size="sm" className="w-full shadow-fern-md" leftIcon={<LogIn className="h-4 w-4" />}>
              Switch Account
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
};
export default UnauthorizedPage;