import {
  Mail,
  MapPin,
  Phone,
  Youtube,
  Twitter,
  Instagram,
  Sparkles,
  Crown,
  Shield,
  ShoppingBag,
  HelpCircle,
  Users,
  ArrowRight,
  ChevronDown,
  Lock,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../ui/accordion';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    invest: [
      { name: 'Invest in TRON', href: '/invest/tron' },
      { name: 'USDT Wallet', href: '/invest/usdt' },
      { name: 'Dogecoin Investments', href: '/invest/dogecoin' },
      { name: 'Shiba Inu Portfolio', href: '/invest/shiba-inu' },
      { name: 'All Assets', href: '/invest' },
    ],
    support: [
      { name: 'Customer Service', href: '#' },
      { name: 'Transaction Information', href: '#' },
      { name: 'Returns & Exchanges', href: '#' },
      { name: 'Wallet Guide', href: '#' },
      { name: 'FAQ', href: '/faq' },
    ],
    company: [
      { name: 'About Us', href: '/about-us' },
      { name: 'Our Mission', href: '#' },
      { name: 'Security', href: '#' },
      { name: 'Careers', href: '#' },
      { name: 'Press', href: '#' },
    ],
  };

  return (
    <footer className="relative w-full bg-background border-t border-border overflow-hidden">
      {/* --- DESKTOP VIEW --- */}
      <div className="hidden md:block">
        {/* Consultation CTA Section */}
        <div className="relative bg-secondary/50">
          <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-row items-center justify-between gap-6">
              <div className="text-left">
                <div className="flex items-center justify-start gap-2 mb-2">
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 mb-12">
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
                {footerLinks.invest.map((item) => (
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
                {footerLinks.support.map((item) => (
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
                {footerLinks.company.map((item) => (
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
            <div className="flex flex-row items-center justify-between gap-6">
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
                        social.hoverColor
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
                  className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md whitespace-nowrap"
                >
                  Subscribe
                </Button>
              </form>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-border pt-8">
            <div className="flex flex-row items-center justify-between gap-4">
              <div className="text-muted-foreground text-sm">
                &copy; {currentYear} Crypto Vault. All rights reserved.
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
      </div>

      {/* --- MOBILE VIEW --- */}
      <div className="md:hidden flex flex-col">
        {/* Mobile Consultation CTA */}
        <div className="bg-secondary/30 p-6 text-center border-b border-border">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">Expert Consultation</h3>
          <p className="text-muted-foreground text-xs mb-4 max-w-[250px] mx-auto">
            Get personalized guidance from our top cryptocurrency analysts.
          </p>
          <Button className="w-full bg-primary text-primary-foreground font-bold py-6 rounded-xl shadow-lg shadow-primary/20">
            <Crown className="w-4 h-4 mr-2" />
            Book a Session
          </Button>
        </div>

        {/* Brand & Trust Section */}
        <div className="p-6 pb-2 border-b border-border">
          <div className="flex items-center gap-3 mb-4">
            <Crown className="w-7 h-7 text-primary" />
            <span className="text-xl font-bold tracking-tight">Crypto Vault</span>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-2 py-4 border-y border-border/50 mb-4">
            <div className="flex flex-col items-center gap-1 text-center">
              <Lock className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Secure</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center border-x border-border/50">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Verified</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center">
              <Globe className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Global</span>
            </div>
          </div>
        </div>

        {/* Mobile Accordions */}
        <div className="px-6">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="invest" className="border-border/50">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline py-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-primary" />
                  Invest
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200" />
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-3 pb-2">
                  {footerLinks.invest.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-muted-foreground text-sm flex items-center justify-between group py-1">
                        {item.name}
                        <ArrowRight className="w-3 h-3 text-primary opacity-50" />
                      </a>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="support" className="border-border/50">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline py-4">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-primary" />
                  Support
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200" />
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-3 pb-2">
                  {footerLinks.support.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-muted-foreground text-sm flex items-center justify-between group py-1">
                        {item.name}
                        <ArrowRight className="w-3 h-3 text-primary opacity-50" />
                      </a>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="company" className="border-border/50">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline py-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Company
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200" />
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-3 pb-2">
                  {footerLinks.company.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-muted-foreground text-sm flex items-center justify-between group py-1">
                        {item.name}
                        <ArrowRight className="w-3 h-3 text-primary opacity-50" />
                      </a>
                    </li>
                  ))}
                </ul>
                {/* Contact details inside Company accordion or below */}
                <div className="mt-4 pt-4 border-t border-border/30 space-y-3 pb-2">
                  <div className="flex items-center gap-3 text-muted-foreground text-xs">
                    <Phone className="w-3 h-3 text-primary" />
                    <span>+1 (555) 123-4567</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground text-xs">
                    <Mail className="w-3 h-3 text-primary" />
                    <span>support@cryptovault.com</span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Mobile Newsletter & Social */}
        <div className="p-6 bg-secondary/10">
          <h4 className="text-sm font-bold mb-3">Crypto Insights</h4>
          <p className="text-xs text-muted-foreground mb-4">
            Join 50k+ investors receiving weekly market updates.
          </p>
          <form className="flex flex-col gap-2 mb-6">
            <input
              type="email"
              placeholder="Your email"
              className="bg-background border border-border text-foreground text-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <Button className="bg-primary text-primary-foreground font-semibold py-3 rounded-lg">
              Subscribe
            </Button>
          </form>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Stay Connected</span>
            <div className="flex gap-4">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="p-2 bg-background rounded-full border border-border text-muted-foreground">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Transparency Note */}
        <div className="px-6 py-4 bg-primary/5 text-center">
          <p className="text-[10px] text-muted-foreground leading-relaxed italic">
            "Blockchain transparency: Every transaction is cryptographically secured and verifiable on the public ledger."
          </p>
        </div>

        {/* Mobile Bottom Bar */}
        <div className="p-6 border-t border-border mb-16"> {/* mb-16 to avoid clashing with MobileFooter sticky bar */}
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex gap-4 text-xs font-medium text-muted-foreground">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </div>
            <div className="text-[11px] text-muted-foreground opacity-70">
              &copy; {currentYear} Crypto Vault. Premium Digital Assets.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
