import { ShieldCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="mb-8 text-center">
      <div className="flex items-center justify-center gap-3 mb-2">
        <ShieldCheck className="w-10 h-10 text-primary" />
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
          Veritas
        </h1>
      </div>
      <p className="text-lg text-muted-foreground">
        AI-Powered Fake News Detector &amp; Educator
      </p>
    </header>
  );
}
