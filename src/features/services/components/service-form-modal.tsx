'use client';

import React, { useState, useEffect } from 'react';
import { X, Layers, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Service, ServiceCategory } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface ServiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  service?: Service | null;
  onSuccess: () => void;
}

const CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: 'web', label: 'Web & E-Commerce' },
  { value: 'software', label: 'Custom Software & SaaS' },
  { value: 'mobile', label: 'Mobile Apps (iOS & Android)' },
  { value: 'marketing', label: 'Digital Marketing & Ads' },
  { value: 'content', label: 'Content & Visuals' },
  { value: 'enterprise', label: 'Enterprise Systems' },
];

export function ServiceFormModal({
  isOpen,
  onClose,
  service,
  onSuccess,
}: ServiceFormModalProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('web');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [deliverables, setDeliverables] = useState<string[]>([]);
  const [newDeliverable, setNewDeliverable] = useState('');
  const [iconName, setIconName] = useState('Layers');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (service) {
      setName(service.name);
      setSlug(service.slug);
      setCategory(service.category);
      setShortDesc(service.short_description);
      setFullDesc(service.full_description || '');
      setDeliverables(service.deliverables || []);
      setIconName(service.icon_name || 'Layers');
      setDisplayOrder(service.display_order);
      setIsActive(service.is_active);
    } else {
      setName('');
      setSlug('');
      setCategory('web');
      setShortDesc('');
      setFullDesc('');
      setDeliverables([]);
      setIconName('Layers');
      setDisplayOrder(1);
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [service, isOpen]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!service) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      );
    }
  };

  const handleAddDeliverable = () => {
    if (newDeliverable.trim() && !deliverables.includes(newDeliverable.trim())) {
      setDeliverables([...deliverables, newDeliverable.trim()]);
      setNewDeliverable('');
    }
  };

  const handleRemoveDeliverable = (item: string) => {
    setDeliverables(deliverables.filter((d) => d !== item));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !slug.trim() || !shortDesc.trim()) {
      setErrorMsg('Please fill in service name, unique slug, and short description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client not configured.');

      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        category,
        short_description: shortDesc.trim(),
        full_description: fullDesc.trim() || null,
        deliverables,
        icon_name: iconName.trim() || 'Layers',
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      };

      if (service) {
        const { error } = await supabase
          .from('services')
          .update(payload)
          .eq('id', service.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('services').insert(payload);
        if (error) throw error;
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save service.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {service ? 'Edit Service' : 'Add New Service'}
              </h2>
              <p className="text-xs text-muted-foreground">
                Configure official USolve service offerings, scope deliverables, and visibility.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-foreground">Service Name *</label>
              <Input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Website Development"
                className="mt-1 text-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Slug (URL / Unique ID) *</label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. website-development"
                className="mt-1 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-foreground">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Display Order</label>
              <Input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)}
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Icon Identifier</label>
              <Input
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                placeholder="Globe, Code2, etc."
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Short Description (Cards & Pitches) *</label>
            <Input
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="High-impact 1-line description for associates and client brochures"
              className="mt-1 text-xs"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Detailed Description</label>
            <textarea
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              rows={3}
              placeholder="Comprehensive technical scope, architecture details, and client value proposition"
              className="mt-1 w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Key Deliverables & Inclusions</label>
            <div className="flex gap-2 mt-1">
              <Input
                value={newDeliverable}
                onChange={(e) => setNewDeliverable(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddDeliverable();
                  }
                }}
                placeholder="e.g. Responsive Design, SEO Setup, Speed Optimization"
                className="text-xs"
              />
              <Button type="button" onClick={handleAddDeliverable} size="sm" variant="outline" className="text-xs">
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>
            {deliverables.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5 p-2.5 rounded-lg border border-border/60 bg-muted/30">
                {deliverables.map((item) => (
                  <Badge key={item} variant="secondary" className="text-[11px] gap-1 pr-1.5 py-0.5">
                    {item}
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliverable(item)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
              />
              Active in Public and Associate Catalogues
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} size="sm">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} size="sm" className="gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              {isSubmitting ? 'Saving...' : service ? 'Update Service' : 'Create Service'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
