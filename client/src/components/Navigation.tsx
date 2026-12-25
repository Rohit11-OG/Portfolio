import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Box, Moon, Sun, Menu, X } from "lucide-react";
import { readEnv, roomAllowed } from "@/lib/canRunRoom";
import { fadeTo } from "@/lib/fadeTo";
import { useTheme } from "./ThemeProvider";

interface NavigationProps {
  className?: string;
}

export default function Navigation({ className = "" }: NavigationProps) {
  const { theme, setTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [path, navigate] = useLocation();
  const [canRunRoom] = useState(() => roomAllowed(readEnv()));

  const navItems = [
    { href: "#about", label: "About" },
    { href: "#education", label: "Education" },
    { href: "#experience", label: "Experience" },
    { href: "#skills", label: "Skills" },
    { href: "#projects", label: "Projects" },
    { href: "#contact", label: "Contact" },
  ];

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 glass-nav ${className}`}>
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-pulse">RM.</div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-8">
            {navItems.map((item, index) => (
              <button
                key={item.href}
                onClick={() => scrollToSection(item.href)}
                className={`text-muted-foreground hover:text-primary transition-all duration-500 hover-elevate px-3 py-2 rounded-md magnetic-button relative overflow-hidden group animate-fade-in-scale stagger-${Math.min(index + 1, 10)}`}
                data-testid={`link-${item.label.toLowerCase()}`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md"></div>
                <span className="relative z-10">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            {/* On "/" this page only shows because the room could not run, so a link to it would do nothing. */}
            {canRunRoom && path === "/classic" && (
              <Button asChild size="sm" variant="outline" className="magnetic-button border-primary/30">
                <Link href="/" onClick={fadeTo(navigate, "/")} aria-label="Enter 3D workspace" data-testid="link-3d-workspace">
                  <Box /> <span className="hidden lg:inline">Enter 3D workspace</span>
                </Link>
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="magnetic-button animate-float relative overflow-hidden group rounded-full border border-transparent hover:border-primary/30 transition-all duration-500"
              data-testid="button-theme-toggle"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></div>
              {theme === "light" ? 
                <Moon className="h-4 w-4 relative z-10 transition-transform duration-300 group-hover:scale-110 animate-pulse" /> : 
                <Sun className="h-4 w-4 relative z-10 transition-transform duration-300 group-hover:scale-110 animate-pulse" />
              }
            </Button>

            {/* Mobile Menu Button */}
            <Button
              size="icon"
              variant="ghost"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t border-border">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  onClick={() => scrollToSection(item.href)}
                  className="text-left text-muted-foreground hover:text-foreground transition-colors hover-elevate px-3 py-2 rounded-md"
                  data-testid={`link-mobile-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}