'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  Plus,
  Search,
  Filter,
  DollarSign,
  Edit2,
  CheckCircle2,
  XCircle,
  Eye,
  Globe,
  Code2,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Megaphone,
  FileText,
  Briefcase,
  Layout,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Service, PricingTier, ServiceCategory } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { ServiceFormModal } from '@/features/services/components/service-form-modal';
import { PricingMatrixModal } from '@/features/services/components/pricing-matrix-modal';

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

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [tiers, setTiers] = useState<PricingTier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedServiceForEdit, setSelectedServiceForEdit] = useState<Service | null>(null);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedServiceForPricing, setSelectedServiceForPricing] = useState<Service | null>(null);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const [servicesRes, tiersRes] = await Promise.all([
        supabase.from('services').select('*').order('display_order', { ascending: true }),
        supabase.from('pricing_tiers').select('*').order('display_order', { ascending: true }),
      ]);

      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (tiersRes.data) setTiers(tiersRes.data as PricingTier[]);
    } catch (err) {
      console.error('Failed to load services data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleActive = async (service: Service) => {
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const { error } = await supabase
        .from('services')
        .update({ is_active: !service.is_active, updated_at: new Date().toISOString() })
        .eq('id', service.id);

      if (error) throw error;
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, is_active: !s.is_active } : s))
      );
    } catch (err) {
      console.error('Failed to update service status:', err);
    }
  };

  const filteredServices = services.filter((svc) => {
    const matchesSearch =
      svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.short_description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.slug.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || svc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalActive = services.filter((s) => s.is_active).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services & Pricing Administration"
        description="Configure official company offerings, scope deliverables, dynamic multi-currency pricing tiers (INR/USD), and associate sales pitch kits."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Services & Pricing' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={isLoading}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSelectedServiceForEdit(null);
                setIsServiceModalOpen(true);
              }}
              className="gap-1.5 text-xs shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add New Service
            </Button>
          </div>
        }
      />

      {/* Metrics Overview Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Services
            </CardTitle>
            <Layers className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{services.length}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Catalogued core offerings</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active in Catalogue
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {totalActive}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Visible to associates & leads</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Standard Package Tiers
            </CardTitle>
            <DollarSign className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{tiers.length}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Essential, Dynamic, Advanced, Custom</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Billing Currencies
            </CardTitle>
            <Globe className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">INR & USD</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Domestic (₹) and Global ($)</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter Toolbar */}
      <Card className="border-border/80">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search services by name or deliverables..."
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
                <option value="all">All Categories</option>
                <option value="web">Web & E-Commerce</option>
                <option value="software">Custom Software & SaaS</option>
                <option value="mobile">Mobile Applications</option>
                <option value="marketing">Digital Marketing</option>
                <option value="content">Content Creation</option>
                <option value="enterprise">Enterprise Systems</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services Table */}
      <Card className="border-border/80">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border/80 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3 px-4">Service Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Deliverables</th>
                  <th className="py-3 px-4 text-center">Order</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                        <span>Loading official service offerings...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      No services match your search filters.
                    </td>
                  </tr>
                ) : (
                  filteredServices.map((svc) => {
                    const IconComponent = ICON_MAP[svc.icon_name || 'Layers'] || Layers;

                    return (
                      <tr key={svc.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                              <IconComponent className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="font-semibold text-foreground text-sm">{svc.name}</div>
                              <div className="text-[11px] text-muted-foreground line-clamp-1 max-w-sm">
                                {svc.short_description}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {svc.category}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {svc.deliverables?.slice(0, 3).map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center rounded bg-muted/60 px-1.5 py-0.5 text-[10px] text-muted-foreground"
                              >
                                {item}
                              </span>
                            ))}
                            {(svc.deliverables?.length || 0) > 3 && (
                              <span className="text-[10px] text-muted-foreground self-center">
                                +{(svc.deliverables?.length || 0) - 3} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono text-[11px] text-muted-foreground">
                          {svc.display_order}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(svc)}
                            className="inline-flex items-center"
                          >
                            <Badge
                              variant={svc.is_active ? 'success' : 'secondary'}
                              className="text-[10px] cursor-pointer hover:opacity-80"
                            >
                              {svc.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedServiceForPricing(svc);
                                setIsPricingModalOpen(true);
                              }}
                              className="h-8 gap-1 text-[11px]"
                              title="Configure Tier Pricing"
                            >
                              <DollarSign className="h-3.5 w-3.5 text-amber-500" />
                              Pricing
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedServiceForEdit(svc);
                                setIsServiceModalOpen(true);
                              }}
                              className="h-8 w-8 p-0"
                              title="Edit Service Details"
                            >
                              <Edit2 className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Service Add/Edit Modal */}
      <ServiceFormModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        service={selectedServiceForEdit}
        onSuccess={fetchData}
      />

      {/* Pricing Matrix Modal */}
      {selectedServiceForPricing && (
        <PricingMatrixModal
          isOpen={isPricingModalOpen}
          onClose={() => {
            setIsPricingModalOpen(false);
            setSelectedServiceForPricing(null);
          }}
          service={selectedServiceForPricing}
          tiers={tiers}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
}
