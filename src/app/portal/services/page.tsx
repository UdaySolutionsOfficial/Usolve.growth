'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Layers,
  Search,
  Filter,
  DollarSign,
  CheckCircle2,
  Globe,
  Code2,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Megaphone,
  FileText,
  Briefcase,
  Layout,
  ArrowRight,
  Sparkles,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Service, PricingTier, ServiceTierPrice } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const ICON_MAP: Record<string, React.ElementType> = {
  Globe,
  ShoppingBag,
  Layout,
  Code2,
  Smartphone,
  TrendingUp,
  Megaphone,
  FileText,
  Briefcase,
  Layers,
};

export default function PortalServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [tiers, setTiers] = useState<PricingTier[]>([]);
  const [prices, setPrices] = useState<ServiceTierPrice[]>([]);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const [servicesRes, tiersRes, pricesRes] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('pricing_tiers')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('service_tier_prices')
          .select('*')
          .eq('is_active', true),
      ]);

      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (tiersRes.data) setTiers(tiersRes.data as PricingTier[]);
      if (pricesRes.data) setPrices(pricesRes.data as ServiceTierPrice[]);
    } catch (err) {
      console.error('Failed to load associate pricing catalogue:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredServices = services.filter((svc) => {
    const matchesSearch =
      svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.short_description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.deliverables?.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || svc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getPriceForTier = (serviceId: string, tierId: string) => {
    return prices.find(
      (p) => p.service_id === serviceId && p.tier_id === tierId && p.currency === currency
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services & Standard Pricing Kit"
        description="Official USolve service offerings, scope deliverables, and standard client package pricing. Use this reference when pitching prospective customers."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'Services & Pricing' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {/* Market Currency Toggle */}
            <div className="flex items-center gap-1.5 bg-card border border-border p-1 rounded-lg text-xs">
              <span className="text-muted-foreground px-2 font-medium">Pricing Market:</span>
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                  currency === 'INR' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                  currency === 'USD' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                $ USD
              </button>
            </div>
            <Button asChild size="sm" className="gap-1.5 text-xs shadow-sm">
              <Link href="/portal/prospects">
                <Sparkles className="h-4 w-4" />
                Submit Referral
              </Link>
            </Button>
          </div>
        }
      />

      {/* Associate Guidance Notice */}
      <div className="rounded-xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 text-xs text-muted-foreground leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <HelpCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-foreground">How To Use This Pricing Kit: </span>
            Share standard packages with interested business owners to establish estimated budgets. For complex bespoke enterprise projects, select the &quot;Customized&quot; tier in your prospect submission and USolve will prepare an exact proposal.
          </div>
        </div>
        <div className="text-[11px] font-mono text-primary font-semibold shrink-0">
          Weekly settlements on qualifying clients
        </div>
      </div>

      {/* Search & Category Filter */}
      <Card className="border-border/80">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search services or capabilities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-48 rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="all">All Service Categories</option>
                <option value="web">Web & E-Commerce</option>
                <option value="software">Custom Software & SaaS</option>
                <option value="mobile">Mobile Apps (iOS & Android)</option>
                <option value="marketing">Digital Marketing</option>
                <option value="content">Content & Visuals</option>
                <option value="enterprise">Enterprise Systems</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services Grid with Pricing Cards */}
      {isLoading ? (
        <div className="py-16 text-center text-muted-foreground">
          <div className="inline-flex items-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin text-primary" />
            <span>Loading active services and package rate cards...</span>
          </div>
        </div>
      ) : filteredServices.length === 0 ? (
        <Card className="border-border/80 p-12 text-center text-muted-foreground">
          <p className="text-sm font-semibold text-foreground">No services found matching your filters.</p>
          <p className="text-xs mt-1">Try searching for a different keyword or category.</p>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredServices.map((svc) => {
            const IconComponent = ICON_MAP[svc.icon_name || 'Layers'] || Layers;

            return (
              <Card key={svc.id} className="border-border/80 flex flex-col justify-between overflow-hidden hover:border-primary/40 transition-all shadow-sm">
                <div>
                  <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-base font-bold text-foreground">
                            {svc.name}
                          </CardTitle>
                          <Badge variant="outline" className="text-[10px] capitalize mt-0.5">
                            {svc.category}
                          </Badge>
                        </div>
                      </div>

                      <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 text-[11px] whitespace-nowrap shrink-0">
                        <Link href={`/portal/prospects?service=${svc.slug}`} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <span>Pitch This</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                    <CardDescription className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      {svc.short_description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-4">
                    {/* Deliverables tags */}
                    <div>
                      <div className="text-[11px] font-semibold text-foreground uppercase tracking-wider mb-1.5">
                        Scope Deliverables:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {svc.deliverables?.map((del, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            {del}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Standard Pricing Tiers */}
                    <div>
                      <div className="text-[11px] font-semibold text-foreground uppercase tracking-wider mb-2">
                        Standard Package Rates ({currency === 'INR' ? '₹ INR' : '$ USD'}):
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {tiers.map((tier) => {
                          const priceRecord = getPriceForTier(svc.id, tier.id);
                          const isCustom = tier.is_custom_quote || !priceRecord?.amount;

                          return (
                            <div
                              key={tier.id}
                              className="rounded-lg border border-border/60 bg-card p-2.5 text-xs flex flex-col justify-between"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-foreground text-[11px]">{tier.name}</span>
                                {tier.is_custom_quote && (
                                  <Badge variant="secondary" className="text-[9px] py-0 px-1">
                                    Quote
                                  </Badge>
                                )}
                              </div>

                              <div className="mt-1.5">
                                {!isCustom && priceRecord?.amount ? (
                                  <div className="text-sm font-bold font-mono text-primary">
                                    {currency === 'INR' ? '₹' : '$'}
                                    {Number(priceRecord.amount).toLocaleString()}
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-muted-foreground font-medium">
                                    {priceRecord?.custom_quote_label || 'Custom quote'}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </div>

                <div className="p-3 bg-muted/30 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between">
                  <span>Refer a client for {svc.name}</span>
                  <Link
                    href={`/portal/prospects?service=${svc.slug}`}
                    className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Create Prospect <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
