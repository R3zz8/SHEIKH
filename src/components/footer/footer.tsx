import {
  Mail,
  MapPin,
  Phone,
  Youtube,
  Twitter,
  Instagram,
  MessageCircle,
  Sparkles,
  Crown,
  Shield,
  Heart,
  Star,
  ShoppingBag,
  HelpCircle,
  Users,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

export default function Footer() {
  return (
    <footer className="relative w-full bg-background border-t border-border">
      {/* Consultation CTA Section */}
      <div className="relative bg-secondary/50">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-semibold text-foreground">Need Investment Consultation?</h3>
              </div>
              <p className="text-muted-foreground text-sm">
                Experience personalized guidance from our cryptocurrency experts
              </p>
            </div>
            <Button
              className={cn(
                'bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-md',
                'hover:bg-primary/90 transition-all duration-300',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              )}
            >
              <Crown className="w-4 h-4 mr-2" />
              Get Consultation
            </Button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <Crown className="w-8 h-8 text-primary" />
              <h3 className="text-2xl font-bold text-foreground">
                Crypto Vault
              </h3>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Your trusted partner for secure cryptocurrency investments. Join the future of digital finance with Crypto Vault.
            </p>
            <div className="flex items-center gap-2 text-primary text-sm">
              <Shield className="w-4 h-4" />
              <span>Secure Investments Guaranteed</span>
            </div>
          </div>

          {/* Shop Section */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <ShoppingBag className="w-5 h-5 text-primary" />
              <h4 className="text-lg font-semibold text-foreground">Invest</h4>
            </div>
            <ul className="space-y-3">
              {[
                { name: 'Invest in TRON', href: '/invest/tron' },
                { name: 'USDT Wallet', href: '/invest/usdt' },
                { name: 'Dogecoin Investments', href: '/invest/dogecoin' },
                { name: 'Shiba Inu Portfolio', href: '/invest/shiba-inu' },
                { name: 'All Assets', href: '/invest' },
              ].map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-muted-foreground hover:text-primary transition-colors duration-300 text-sm flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Help & Support */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <HelpCircle className="w-5 h-5 text-primary" />
              <h4 className="text-lg font-semibold text-foreground">Help & Support</h4>
            </div>
            <ul className="space-y-3">
              {[
                { name: 'Customer Service', href: '#' },
                { name: 'Transaction Information', href: '#' },
                { name: 'Returns & Exchanges', href: '#' },
                { name: 'Wallet Guide', href: '#' },
                { name: 'FAQ', href: '/faq' },
              ].map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-muted-foreground hover:text-primary transition-colors duration-300 text-sm flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Contact */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Users className="w-5 h-5 text-primary" />
              <h4 className="text-lg font-semibold text-foreground">Company</h4>
            </div>
            <ul className="space-y-3 mb-8">
              {[
                { name: 'About Us', href: '/about-us' },
                { name: 'Our Mission', href: '#' },
                { name: 'Security', href: '#' },
                { name: 'Careers', href: '#' },
                { name: 'Press', href: '#' },
              ].map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-muted-foreground hover:text-primary transition-colors duration-300 text-sm flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Phone className="w-4 h-4 text-primary" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span>support@cryptovault.com</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <MapPin className="w-4 h-4 text-primary" />
                <span>Crypto Valley, Digital City</span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media & Newsletter */}
        <div className="border-t border-border pt-8 mb-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Social Media */}
            <div className="flex items-center gap-4">
              <span className="text-muted-foreground text-sm font-medium">Follow us:</span>
              <div className="flex items-center gap-3">
                {[
                  { icon: Instagram, href: '#', label: 'Instagram', hoverColor: 'hover:text-pink-400' },
                  { icon: Twitter, href: '#', label: 'Twitter', hoverColor: 'hover:text-blue-400' },
                  { icon: Youtube, href: '#', label: 'YouTube', hoverColor: 'hover:text-red-400' },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className={cn(
                      'w-9 h-9 rounded-full bg-secondary',
                      'flex items-center justify-center text-muted-foreground transition-all duration-300',
                      'hover:bg-primary/20 hover:text-primary',
                    )}
                  >
                    <social.icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <form className="flex items-center gap-2 w-full max-w-sm">
              <input
                type="email"
                placeholder="Your email for crypto insights"
                className="bg-secondary border border-border text-foreground text-sm rounded-md w-full px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none"
              />
              <Button
                type="submit"
                variant="outline"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md"
              >
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-muted-foreground text-sm">
              &copy; {new Date().getFullYear()} Crypto Vault. All rights reserved.
            </div>
            <div className="flex items-center gap-4 text-muted-foreground text-sm">
              <a href="#" className="hover:text-primary transition-colors duration-300">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors duration-300">Terms of Service</a>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Shield className="w-4 h-4 text-primary" />
              <span>Secure & Trusted</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
