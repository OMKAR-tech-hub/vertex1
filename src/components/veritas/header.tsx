import { ShieldCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="mb-8 text-center">
      <div className="flex items-center justify-center gap-3 mb-4">
        <ShieldCheck className="w-12 h-12 text-primary" />
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
          Veritas
        </h1>
      </div>
      <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
        Check the truth behind the news instantly. AI-powered fake news detection to help you distinguish fact from fiction.
      </p>
    </header>
  );
}
