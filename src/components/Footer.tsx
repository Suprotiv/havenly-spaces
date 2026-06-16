const Footer = () => (
  <footer className="border-t border-border bg-foreground pb-20 md:pb-0">
    <div className="container py-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-display font-bold text-sm">S</span>
          </div>
          <span className="font-display font-bold text-lg text-background">StayNest</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-background/50">
          <a href="#" className="hover:text-teal transition-colors">About</a>
          <a href="#" className="hover:text-teal transition-colors">Help</a>
          <a href="#" className="hover:text-teal transition-colors">Privacy</a>
          <a href="#" className="hover:text-teal transition-colors">Terms</a>
        </div>
        <p className="text-xs text-background/40">© 2026 StayNest. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
