import { Heart } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);
  return (
    <footer className="bg-foreground text-primary-foreground/80 py-10 mt-auto">
      <div className="container max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-display font-bold text-xs">
                S
              </span>
            </div>
            <span className="font-display text-lg font-bold text-white">
              Shop<span className="text-accent">Ease</span>
            </span>
          </div>
          <p className="text-sm text-white/50 flex items-center gap-1">
            © {year}. Built with{" "}
            <Heart className="w-3.5 h-3.5 fill-accent stroke-accent" /> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-accent/80 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
