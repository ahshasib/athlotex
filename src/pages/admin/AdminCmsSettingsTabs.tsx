import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Plus, Trash2, Upload } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest } from '../../lib/api';
import type {
  HomepageContent,
  MediaAsset,
  PaginationMeta,
  PartnerLogo,
  WebsiteSettings,
} from '../../types';

export const AdminCmsTab: React.FC<{
  homepage: HomepageContent;
  onSave: (next: HomepageContent) => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ homepage, onSave, showToast }) => {
  const [draft, setDraft] = useState<HomepageContent>(() => ({
    ...homepage,
    partnerLogos: homepage.partnerLogos || [],
    apparelCampaign: homepage.apparelCampaign || {
      kickerEn: 'ACTIVEWEAR DIVISION',
      kickerAr: 'قسم الملابس الرياضية',
      headlineEn: 'MADE TO MOVE.',
      headlineAr: 'صُنعت لتتحرك.',
      descriptionEn: '',
      descriptionAr: '',
      ctaEn: 'SHOP ACTIVEWEAR',
      ctaAr: 'تسوق الملابس الرياضية',
      ctaLink: '/apparel',
      videoUrl: '/assets/aistudio/clear_video_32c9c1bd.mp4',
      posterImageUrl: '',
    },
    supplementCampaign: homepage.supplementCampaign || {
      kickerEn: 'GYM SUPPLEMENTS DIVISION',
      kickerAr: 'قسم المكملات الرياضية',
      headlineEn: 'FUEL YOUR NEXT LEVEL.',
      headlineAr: 'زوّد أداءك للمستوى التالي.',
      descriptionEn: '',
      descriptionAr: '',
      ctaEn: 'SHOP SUPPLEMENTS',
      ctaAr: 'تسوق المكملات',
      ctaLink: '/supplements',
      videoUrl: '',
      posterImageUrl: '',
    },
  }));
  const [uploading, setUploading] = useState(false);

  const uploadMediaField = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'heroVideo' | 'heroImage' | 'apparelVideo' | 'supplementPoster' | 'storyImage'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', `CMS ${field}`);
      const res = await apiRequest<{ asset: { url: string } }>('/api/admin/media/upload', {
        method: 'POST',
        body: fd,
      });
      if (field === 'heroVideo') {
        setDraft({
          ...draft,
          hero: { ...draft.hero, videoUrl: res.asset.url },
        });
      } else if (field === 'heroImage') {
        setDraft({
          ...draft,
          hero: { ...draft.hero, heroImageUrl: res.asset.url, posterImageUrl: res.asset.url },
        });
      } else if (field === 'apparelVideo') {
        setDraft({
          ...draft,
          apparelCampaign: { ...draft.apparelCampaign!, videoUrl: res.asset.url },
        });
      } else if (field === 'supplementPoster') {
        setDraft({
          ...draft,
          supplementCampaign: { ...draft.supplementCampaign!, posterImageUrl: res.asset.url },
        });
      } else {
        setDraft({ ...draft, story: { ...draft.story, imageUrl: res.asset.url } });
      }
      showToast('Media added to homepage draft. Click Save Homepage Content to publish.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const addPartnerLogo = () => {
    const next: PartnerLogo = {
      id: `partner-${Date.now()}`,
      name: 'NEW DOHA GYM PARTNER',
      subtitle: 'Doha Partner Club',
      imageUrl: '',
      href: '/gym-collaboration',
    };
    setDraft({
      ...draft,
      partnerLogos: [...(draft.partnerLogos || []), next],
    });
  };

  return (
    <div className="space-y-8 text-xs text-[#111310]">
      {/* Hero Campaign Video, Poster & Text */}
      <div className="bg-white border border-[#111310]/15 p-6 space-y-5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
          Hero Campaign Video, Tagline & Announcement Bar
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">Hero Kicker (EN)</label>
            <input
              type="text"
              value={draft.hero.kickerEn || ''}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, kickerEn: e.target.value } })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Kicker (AR)</label>
            <input
              type="text"
              dir="rtl"
              value={draft.hero.kickerAr || ''}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, kickerAr: e.target.value } })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Headline (EN)</label>
            <input
              type="text"
              value={draft.hero.headlineEn}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, headlineEn: e.target.value } })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Headline (AR)</label>
            <input
              type="text"
              dir="rtl"
              value={draft.hero.headlineAr}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, headlineAr: e.target.value } })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Supporting Statement (EN)</label>
            <textarea
              rows={2}
              value={draft.hero.subtitleEn}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, subtitleEn: e.target.value } })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Supporting Statement (AR)</label>
            <textarea
              rows={2}
              dir="rtl"
              value={draft.hero.subtitleAr}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, subtitleAr: e.target.value } })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-[#111310]/15">
          <div className="space-y-2">
            <label className="block font-semibold">Hero Muted Loop Video URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.hero.videoUrl || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hero: { ...draft.hero, videoUrl: e.target.value },
                  })
                }
                className="flex-1 px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE] font-mono"
              />
              <label className="px-3 py-2 border border-[#111310]/20 bg-[#E9EAE4] cursor-pointer inline-flex items-center gap-1 hover:bg-[#C7F36B]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? '...' : 'Upload Video'}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => uploadMediaField(e, 'heroVideo')}
                />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-semibold">Hero Poster / Fallback Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.hero.posterImageUrl || draft.hero.heroImageUrl || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hero: {
                      ...draft.hero,
                      heroImageUrl: e.target.value,
                      posterImageUrl: e.target.value,
                    },
                  })
                }
                className="flex-1 px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE] font-mono"
              />
              <label className="px-3 py-2 border border-[#111310]/20 bg-[#E9EAE4] cursor-pointer inline-flex items-center gap-1 hover:bg-[#C7F36B]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? '...' : 'Replace Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => uploadMediaField(e, 'heroImage')}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.promoBanner.enabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promoBanner: { ...draft.promoBanner, enabled: e.target.checked },
                })
              }
              className="accent-[#111310]"
            />
            <span>Enable Top Announcement Bar</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Promo Banner (EN)"
            value={draft.promoBanner.textEn}
            onChange={(e) =>
              setDraft({
                ...draft,
                promoBanner: { ...draft.promoBanner, textEn: e.target.value },
              })
            }
            className="px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
          <input
            type="text"
            dir="rtl"
            placeholder="Promo Banner (AR)"
            value={draft.promoBanner.textAr}
            onChange={(e) =>
              setDraft({
                ...draft,
                promoBanner: { ...draft.promoBanner, textAr: e.target.value },
              })
            }
            className="px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
      </div>

      {/* Apparel & Supplement Video Campaign Sections */}
      <div className="bg-white border border-[#111310]/15 p-6 space-y-5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
          Homepage Promotional Campaign Film Sections
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-4 border border-[#111310]/15 bg-[#E9EAE4] space-y-3">
            <p className="font-mono font-bold uppercase tracking-wider text-[#111310]">
              01 · Activewear Campaign Film
            </p>
            <div>
              <label className="block font-semibold mb-1">Headline (EN)</label>
              <input
                type="text"
                value={draft.apparelCampaign?.headlineEn || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    apparelCampaign: { ...draft.apparelCampaign!, headlineEn: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Activewear Video URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft.apparelCampaign?.videoUrl || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      apparelCampaign: { ...draft.apparelCampaign!, videoUrl: e.target.value },
                    })
                  }
                  className="flex-1 px-3 py-2 border border-[#111310]/20 bg-white font-mono"
                />
                <label className="px-3 py-2 border border-[#111310]/20 bg-white cursor-pointer inline-flex items-center gap-1 hover:bg-[#C7F36B]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Replace</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => uploadMediaField(e, 'apparelVideo')}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="p-4 border border-[#111310]/15 bg-[#E9EAE4] space-y-3">
            <p className="font-mono font-bold uppercase tracking-wider text-[#111310]">
              02 · Gym Supplements Campaign Showcase
            </p>
            <div>
              <label className="block font-semibold mb-1">Headline (EN)</label>
              <input
                type="text"
                value={draft.supplementCampaign?.headlineEn || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    supplementCampaign: {
                      ...draft.supplementCampaign!,
                      headlineEn: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Lead Supplement Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft.supplementCampaign?.posterImageUrl || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      supplementCampaign: {
                        ...draft.supplementCampaign!,
                        posterImageUrl: e.target.value,
                      },
                    })
                  }
                  className="flex-1 px-3 py-2 border border-[#111310]/20 bg-white font-mono"
                />
                <label className="px-3 py-2 border border-[#111310]/20 bg-white cursor-pointer inline-flex items-center gap-1 hover:bg-[#C7F36B]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Replace</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => uploadMediaField(e, 'supplementPoster')}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Partner Logos Marquee Editor */}
      <div className="bg-white border border-[#111310]/15 p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
              Partner Marquee Strip (&quot;TOGETHER WE RYSE ABOVE&quot;)
            </h3>
            <p className="text-[#858B82] mt-0.5">
              Manage gym & nutrition partner brands displayed in the infinite marquee strip.
            </p>
          </div>
          <button
            type="button"
            onClick={addPartnerLogo}
            className="px-3.5 py-2 bg-[#E9EAE4] border border-[#111310]/20 hover:bg-[#C7F36B] font-display font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Partner</span>
          </button>
        </div>

        <div className="space-y-3">
          {(draft.partnerLogos || []).map((partner, idx) => (
            <div
              key={partner.id}
              className="p-3 bg-[#F4F3EE] border border-[#111310]/15 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
            >
              <input
                type="text"
                placeholder="Partner Name"
                value={partner.name}
                onChange={(e) => {
                  const next = [...(draft.partnerLogos || [])];
                  next[idx] = { ...partner, name: e.target.value };
                  setDraft({ ...draft, partnerLogos: next });
                }}
                className="px-2.5 py-2 border border-[#111310]/20 bg-white font-semibold"
              />
              <input
                type="text"
                placeholder="Subtitle (e.g. Official Partner)"
                value={partner.subtitle || ''}
                onChange={(e) => {
                  const next = [...(draft.partnerLogos || [])];
                  next[idx] = { ...partner, subtitle: e.target.value };
                  setDraft({ ...draft, partnerLogos: next });
                }}
                className="px-2.5 py-2 border border-[#111310]/20 bg-white"
              />
              <input
                type="text"
                placeholder="Logo Image URL (optional)"
                value={partner.imageUrl || ''}
                onChange={(e) => {
                  const next = [...(draft.partnerLogos || [])];
                  next[idx] = { ...partner, imageUrl: e.target.value };
                  setDraft({ ...draft, partnerLogos: next });
                }}
                className="px-2.5 py-2 border border-[#111310]/20 bg-white font-mono"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Target Link"
                  value={partner.href || ''}
                  onChange={(e) => {
                    const next = [...(draft.partnerLogos || [])];
                    next[idx] = { ...partner, href: e.target.value };
                    setDraft({ ...draft, partnerLogos: next });
                  }}
                  className="flex-1 px-2.5 py-2 border border-[#111310]/20 bg-white font-mono"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      partnerLogos: (draft.partnerLogos || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 border border-[#111310]/15 bg-white hover:bg-[#111310] hover:text-[#F4F3EE]"
                  title="Remove Partner"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editorial Brand Statement */}
      <div className="bg-white border border-[#111310]/15 p-6 space-y-4">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
          Editorial Brand Statement
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Statement Title (EN)"
            value={draft.story.titleEn}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, titleEn: e.target.value } })
            }
            className="px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
          <input
            type="text"
            dir="rtl"
            placeholder="Statement Title (AR)"
            value={draft.story.titleAr}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, titleAr: e.target.value } })
            }
            className="px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
          <textarea
            rows={3}
            placeholder="Statement Body (EN)"
            value={draft.story.bodyEn}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, bodyEn: e.target.value } })
            }
            className="px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
          <textarea
            rows={3}
            dir="rtl"
            placeholder="Statement Body (AR)"
            value={draft.story.bodyAr}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, bodyAr: e.target.value } })
            }
            className="px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="px-7 py-3.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-widest transition-colors"
        >
          Save Homepage Content
        </button>
      </div>
    </div>
  );
};

export const AdminMediaLibraryTab: React.FC<{
  media: { assets: MediaAsset[]; cloudinaryConfigured: boolean };
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ media, onRefresh, showToast }) => {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      await apiRequest('/api/admin/media/upload', { method: 'POST', body: fd });
      showToast('File uploaded to Media Library.');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 text-xs text-[#111310]">
      <div className="bg-white border border-[#111310]/15 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
            ATHLOTEX Media Library
          </h3>
          <p className="text-[#858B82] mt-1">
            Storage mode:{' '}
            <strong className="text-[#111310]">
              Browser LocalStorage Demo Mode — Static Assets Ready for Netlify Deployment
            </strong>
          </p>
        </div>

        <label className="px-5 py-2.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] font-display font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 transition-colors">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Image or Video'}</span>
          <input
            type="file"
            accept="image/*,video/mp4,video/webm"
            className="hidden"
            onChange={handleUpload}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {media.assets.map((asset) => (
          <div key={asset.id} className="bg-white border border-[#111310]/15 overflow-hidden">
            <div className="aspect-square bg-[#E9EAE4]">
              {asset.media_type === 'video' ? (
                <video src={asset.url} controls className="w-full h-full object-cover" />
              ) : (
                <img src={asset.url} alt={asset.title} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-3 space-y-2">
              <p className="font-semibold text-[#111310] truncate">{asset.title}</p>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(asset.url);
                    showToast('URL copied to clipboard.');
                  }}
                  className="px-2.5 py-1 border border-[#111310]/20 inline-flex items-center gap-1 hover:bg-[#C7F36B] transition-colors"
                >
                  <Copy className="w-3 h-3" /> Copy URL
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/media/${asset.id}`, { method: 'DELETE' });
                    await onRefresh();
                  }}
                  className="p-1.5 text-[#858B82] hover:bg-[#111310] hover:text-[#F4F3EE] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminSettingsTab: React.FC<{
  settings: WebsiteSettings;
  onSave: (next: WebsiteSettings) => Promise<void>;
}> = ({ settings, onSave }) => {
  const [draft, setDraft] = useState<WebsiteSettings>(settings);
  const [messages, setMessages] = useState<
    Array<{
      id: number;
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      created_at: string;
    }>
  >([]);
  const [msgPage, setMsgPage] = useState(1);
  const [msgPagination, setMsgPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const loadMessages = useCallback(async () => {
    try {
      const res = await apiRequest<{
        messages: typeof messages;
        pagination: PaginationMeta;
      }>(`/api/admin/messages?page=${msgPage}&limit=10`);
      setMessages(res.messages);
      if (res.pagination) setMsgPagination(res.pagination);
    } catch {
      // ignore
    }
  }, [msgPage]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  return (
    <div className="space-y-8 text-xs text-[#111310]">
      <div className="bg-white border border-[#111310]/15 p-6 space-y-5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
          Website, Doha Contact & Payment Settings
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">WhatsApp URL</label>
            <input
              type="text"
              value={draft.whatsappLink}
              onChange={(e) => setDraft({ ...draft, whatsappLink: e.target.value })}
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Instagram URL</label>
            <input
              type="text"
              value={draft.instagramUrl}
              onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Facebook URL</label>
            <input
              type="text"
              value={draft.facebookUrl}
              onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Shipping Fee (QAR)</label>
            <input
              type="number"
              value={draft.shippingFeeQar}
              onChange={(e) => setDraft({ ...draft, shippingFeeQar: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE] tabular-nums"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Free Shipping Threshold (QAR)</label>
            <input
              type="number"
              value={draft.freeShippingThresholdQar}
              onChange={(e) =>
                setDraft({ ...draft, freeShippingThresholdQar: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE] tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Gym Partnership Hero Image URL</label>
            <input
              type="text"
              value={draft.gymHeroImageUrl || ''}
              onChange={(e) => setDraft({ ...draft, gymHeroImageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE] font-mono"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-[#111310]/15 space-y-3">
          <p className="font-mono font-bold uppercase tracking-wider">Enabled Payment Methods</p>
          <div className="flex flex-wrap gap-6">
            {(['apple_pay', 'visa', 'mastercard', 'cod'] as const).map((pm) => (
              <label key={pm} className="flex items-center gap-2 uppercase font-mono">
                <input
                  type="checkbox"
                  checked={draft.paymentMethods[pm]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentMethods: { ...draft.paymentMethods, [pm]: e.target.checked },
                    })
                  }
                  className="accent-[#111310]"
                />
                <span>{pm.replace('_', ' ')}</span>
              </label>
            ))}
          </div>

          <label className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              checked={draft.storeAvailable}
              onChange={(e) => setDraft({ ...draft, storeAvailable: e.target.checked })}
              className="accent-[#111310]"
            />
            <span>Storefront Checkout Active (uncheck to pause orders temporarily)</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => onSave(draft)}
          className="px-7 py-3.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] font-display font-bold uppercase tracking-widest transition-colors"
        >
          Save Website Settings
        </button>
      </div>

      <div className="bg-white border border-[#111310]/15 p-6">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-4">
          Contact Form Inquiries ({msgPagination.total})
        </h3>
        {messages.length === 0 ? (
          <p className="text-[#858B82]">No contact inquiries yet.</p>
        ) : (
          <>
            <div className="divide-y divide-[#111310]/10">
              {messages.map((m) => (
                <div key={m.id} className="py-3 space-y-1">
                  <div className="flex justify-between">
                    <strong>
                      {m.name} ({m.email})
                    </strong>
                    <span className="text-[#858B82] font-mono">{m.created_at}</span>
                  </div>
                  <p className="font-semibold text-[#111310]">{m.subject}</p>
                  <p className="text-[#111310]/75">{m.message}</p>
                </div>
              ))}
            </div>
            <Pagination pagination={msgPagination} onPageChange={(p) => setMsgPage(p)} />
          </>
        )}
      </div>
    </div>
  );
};
