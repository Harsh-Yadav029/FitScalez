import React, { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  BarChart3,
  Briefcase,
  Check,
  CreditCard,
  Download,
  FileText,
  Layers,
  Lock,
  LogOut,
  Monitor,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  BlogPost,
  PricingPlan,
  ProcessStep,
  ProjectItem,
  ServiceItem,
  StatItem,
  TeamMember,
  TestimonialItem,
} from '../data/atlasData';
import type { AtlasPortfolioPayload } from '../hooks/useAtlasQueries';
import {
  createBlogApi,
  createProjectApi,
  deleteBlogApi,
  deleteCareerApplication,
  deleteLead,
  deleteProjectApi,
  fetchAllContentFromApi,
  fetchAnalyticsSummary,
  fetchCareerApplications,
  fetchCurrentAdmin,
  fetchDeviceDossier,
  fetchLeads,
  loginAdmin,
  logoutAdmin,
  updateBlogApi,
  updateCareerApplicationStatus,
  updateLeadStatus,
  updateProjectApi,
  updateSiteSectionApi,
  type AnalyticsSummaryResponse,
  type CareerApplicationRecord,
  type DeviceDossierResponse,
  type LeadRecord,
  type LeadsResponse,
} from '../utils/api';

type DashboardTab =
  | 'leads'
  | 'analytics'
  | 'careers'
  | 'projects'
  | 'blogs'
  | 'services'
  | 'pricing'
  | 'team'
  | 'stats';

const STATUS_BADGE: Record<LeadRecord['status'], string> = {
  new: 'bg-[#FF3D00]/15 text-[#FF3D00] border-[#FF3D00]/30',
  contacted: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  closed: 'bg-white/10 text-white/60 border-white/15',
};

const INPUT_CLASS =
  'w-full h-10 px-3 bg-[#0C0E12] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#FF3D00]';
const TEXTAREA_CLASS =
  'w-full p-3 bg-[#0C0E12] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#FF3D00]';

export function LeadDashboardPage() {
  const queryClient = useQueryClient();

  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState<{ username: string; email: string } | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<DashboardTab>('leads');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [leadsData, setLeadsData] = useState<LeadsResponse | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsSummaryResponse | null>(null);
  const [selectedDossier, setSelectedDossier] = useState<DeviceDossierResponse | null>(null);
  const [content, setContent] = useState<AtlasPortfolioPayload | null>(null);
  const [careerApps, setCareerApps] = useState<CareerApplicationRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  // Quick-create state for Projects & Blogs
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectCategory, setNewProjectCategory] =
    useState<ProjectItem['category']>('Web Design');
  const [newProjectMetric, setNewProjectMetric] = useState('+120% Growth');
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCategory, setNewBlogCategory] = useState('Web design');

  const notifySaved = (msg: string) => {
    setSaveNotice(msg);
    window.setTimeout(() => setSaveNotice(''), 2800);
  };

  const syncFrontendCache = async () => {
    await queryClient.invalidateQueries({ queryKey: ['atlas-studio-content'] });
  };

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    try {
      const [leadsRes, analyticsRes, allContent, appsRes] = await Promise.all([
        fetchLeads(statusFilter, searchQuery),
        fetchAnalyticsSummary(),
        fetchAllContentFromApi<AtlasPortfolioPayload>(),
        fetchCareerApplications(),
      ]);
      setLeadsData(leadsRes);
      setAnalyticsData(analyticsRes);
      setContent(allContent);
      setCareerApps(appsRes);
    } catch {
      // Keep previous state on transient fetch error
    } finally {
      setLoadingData(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchCurrentAdmin()
      .then((user) => setAdminUser(user))
      .catch(() => setAdminUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (adminUser) {
      loadDashboard();
    }
  }, [adminUser, loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await loginAdmin(username, password);
      setAdminUser(res.user);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin().catch(() => {});
    setAdminUser(null);
    setLeadsData(null);
    setAnalyticsData(null);
    setContent(null);
    setSelectedDossier(null);
  };

  const handleStatusChange = async (id: string, nextStatus: LeadRecord['status']) => {
    await updateLeadStatus(id, nextStatus);
    loadDashboard();
  };

  const handleDeleteLead = async (id: string) => {
    await deleteLead(id);
    loadDashboard();
  };

  const handleInspectDevice = async (deviceId: string) => {
    if (!deviceId) return;
    const dossier = await fetchDeviceDossier(deviceId);
    setSelectedDossier(dossier);
    setActiveTab('analytics');
  };

  const handleSaveSection = async (
    key: 'services' | 'process' | 'pricing' | 'team' | 'testimonials' | 'stats',
    items: unknown[],
    label: string
  ) => {
    await updateSiteSectionApi(key, items);
    await syncFrontendCache();
    notifySaved(`${label} saved to MongoDB`);
  };

  const handleSaveProject = async (project: ProjectItem) => {
    await updateProjectApi(project.slug, {
      title: project.title,
      category: project.category,
      heroMetric: project.heroMetric,
      summary: project.summary,
      client: project.client,
    });
    await syncFrontendCache();
    notifySaved(`Updated project "${project.title}"`);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;
    const slug = newProjectTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    await createProjectApi({
      id: `${slug}-${Date.now()}`,
      slug,
      title: newProjectTitle.trim(),
      category: newProjectCategory,
      metrics: [newProjectMetric.trim(), 'Custom Build'],
      outcomeMetrics: [newProjectMetric.trim(), 'Faster UX', 'Higher ROI'],
      heroMetric: newProjectMetric.trim(),
      image: '/src/assets/images/project_cloudl_phone_1795797355891.jpg',
      galleryImages: [
        {
          src: '/src/assets/images/project_nexa_macbook_1795797359629.jpg',
          alt: newProjectTitle.trim(),
        },
        {
          src: '/src/assets/images/about_studio_team_1795797355460.jpg',
          alt: newProjectTitle.trim(),
        },
      ],
      client: newProjectTitle.trim(),
      industry: 'Digital',
      date: 'Nov 2026',
      year: '2026',
      summary: `Case study for ${newProjectTitle.trim()}.`,
      overview: `Case study for ${newProjectTitle.trim()}.`,
      order: content?.projects.length ?? 0,
    });
    setNewProjectTitle('');
    await Promise.all([loadDashboard(), syncFrontendCache()]);
    notifySaved('New project added to MongoDB');
  };

  const handleDeleteProject = async (slug: string) => {
    await deleteProjectApi(slug);
    await Promise.all([loadDashboard(), syncFrontendCache()]);
    notifySaved('Project deleted');
  };

  const handleSaveBlog = async (post: BlogPost) => {
    await updateBlogApi(post.slug, {
      title: post.title,
      category: post.category,
      author: post.author,
      date: post.date,
      excerpt: post.excerpt,
    });
    await syncFrontendCache();
    notifySaved(`Updated article "${post.title}"`);
  };

  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlogTitle.trim()) return;
    const slug = newBlogTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    await createBlogApi({
      id: `${slug}-${Date.now()}`,
      slug,
      title: newBlogTitle.trim(),
      category: newBlogCategory.trim() || 'Web design',
      date: 'Nov 28, 2026',
      author: 'Fitscalez Editorial',
      subtitle: 'Fresh insights from Fitscalez.',
      readTime: '4 min read',
      image: '/src/assets/images/blog_editorial_crimson_1795797365861.jpg',
      inlineImage: '/src/assets/images/blog_crimson_particles_1795797367099.jpg',
      inlineImageAlt: newBlogTitle.trim(),
      excerpt: `Read ${newBlogTitle.trim()} on Fitscalez.`,
      leadStatement: newBlogTitle.trim(),
      introParagraphs: [`Published from the Fitscalez Control Center.`],
      sections: [],
      paragraphs: [`Published from the Fitscalez Control Center.`],
      order: content?.blogs.length ?? 0,
    });
    setNewBlogTitle('');
    await Promise.all([loadDashboard(), syncFrontendCache()]);
    notifySaved('New blog post added to MongoDB');
  };

  const handleDeleteBlog = async (slug: string) => {
    await deleteBlogApi(slug);
    await Promise.all([loadDashboard(), syncFrontendCache()]);
    notifySaved('Blog post deleted');
  };

  if (!authChecked) {
    return (
      <section className="min-h-[85vh] pt-32 pb-24 flex items-center justify-center bg-[#0A0A0D]">
        <div className="text-sm text-white/60">Checking session...</div>
      </section>
    );
  }

  if (!adminUser) {
    return (
      <section className="min-h-[85vh] pt-32 pb-24 flex items-center justify-center bg-[#0A0A0D] px-4">
        <div className="w-full max-w-[420px] bg-[#111318] border border-white/[0.08] p-8">
          <div className="w-12 h-12 rounded-full bg-[#FF3D00]/15 border border-[#FF3D00]/30 flex items-center justify-center text-[#FF3D00] mb-5">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-medium tracking-[-0.03em] text-white mb-1.5">
            Fitscalez Control Center
          </h1>
          <p className="text-sm text-white/60 mb-6">
            Sign in to manage inquiries, analytics, and all site sections.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="lead-username" className="block text-xs text-white/60 mb-1.5">
                Username or Email
              </label>
              <input
                id="lead-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin@fitscalez.com"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="lead-password" className="block text-xs text-white/60 mb-1.5">
                Password
              </label>
              <input
                id="lead-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={INPUT_CLASS}
              />
            </div>

            {loginError && <p className="text-xs text-[#FF3D00]">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-11 bg-[#FF3D00] hover:bg-[#FF521B] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'leads', label: `Inquiries (${leadsData?.counts.total ?? 0})`, icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: `Analytics (${analyticsData?.uniqueDevices ?? 0})`, icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'careers', label: `Careers (${careerApps.length})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'projects', label: `Projects (${content?.projects.length ?? 0})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'blogs', label: `Blogs (${content?.blogs.length ?? 0})`, icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'services', label: 'Services & Process', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'pricing', label: 'Pricing', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { id: 'team', label: 'Team & Reviews', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'stats', label: 'Stats', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  return (
    <section className="min-h-screen pt-28 pb-24 bg-[#0A0A0D]">
      <div className="atlas-container space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div>
            <span className="atlas-kicker block mb-2">[CONTROL CENTER]</span>
            <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-white">
              Fitscalez Database &amp; CMS
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {saveNotice && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                <Check className="w-3.5 h-3.5" />
                {saveNotice}
              </span>
            )}
            <a
              href="/api/v1/leads/export"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#14161B] hover:border-[#FF3D00]/50 border border-white/[0.1] text-white/80 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>

        {/* Navigation Tabs across all MongoDB collections */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#FF3D00] border-[#FF3D00] text-white'
                  : 'bg-[#111318] border-white/[0.08] text-white/70 hover:text-white'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: LEADS */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Leads', value: leadsData?.counts.total ?? 0 },
                { label: 'New', value: leadsData?.counts.new ?? 0 },
                { label: 'Contacted', value: leadsData?.counts.contacted ?? 0 },
                { label: 'Closed', value: leadsData?.counts.closed ?? 0 },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-[#111318] border border-white/[0.08] p-5">
                  <div className="text-xs text-white/55 mb-1">{kpi.label}</div>
                  <div className="font-display text-3xl font-medium text-white tabular-nums">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, company, or device ID..."
                  className="w-full h-10 pl-10 pr-4 bg-[#111318] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#FF3D00]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3.5 bg-[#111318] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#FF3D00]"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {loadingData && !leadsData ? (
              <div className="text-sm text-white/55">Loading inquiries...</div>
            ) : leadsData?.leads.length ? (
              <div className="space-y-4">
                {leadsData.leads.map((lead) => (
                  <div
                    key={lead._id}
                    className="bg-[#111318] border border-white/[0.08] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <h2 className="font-display text-lg font-medium text-white">
                            {lead.name}
                          </h2>
                          {lead.company && (
                            <span className="text-xs px-2 py-0.5 bg-white/[0.06] text-white/75">
                              {lead.company}
                            </span>
                          )}
                          <span
                            className={`text-[11px] px-2.5 py-0.5 border uppercase tracking-wider ${STATUS_BADGE[lead.status]}`}
                          >
                            {lead.status}
                          </span>
                        </div>
                        <div className="text-xs text-white/55 mt-1 flex flex-wrap gap-3">
                          <span>{lead.email}</span>
                          <span>•</span>
                          <span>{lead.service}</span>
                          {(lead.location?.city || lead.location?.country) && (
                            <>
                              <span>•</span>
                              <span>
                                {[lead.location.city, lead.location.country]
                                  .filter(Boolean)
                                  .join(', ')}
                              </span>
                            </>
                          )}
                          <span>•</span>
                          <span>{new Date(lead.createdAt).toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {lead.deviceId && (
                          <button
                            type="button"
                            onClick={() => handleInspectDevice(lead.deviceId!)}
                            className="px-2.5 py-1.5 text-xs font-mono bg-[#171A21] border border-white/[0.08] text-white/80 hover:border-[#FF3D00] cursor-pointer"
                          >
                            {lead.deviceId}
                          </button>
                        )}
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(lead._id, e.target.value as LeadRecord['status'])
                          }
                          className="h-8 px-2.5 bg-[#0C0E12] border border-white/[0.1] text-xs text-white"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead._id)}
                          aria-label={`Delete lead from ${lead.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center bg-[#0C0E12] border border-white/[0.1] text-white/60 hover:text-[#FF3D00] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-white/80 bg-[#0C0E12] border border-white/[0.05] p-3.5">
                      {lead.message}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#111318] border border-white/[0.08] p-10 text-center text-sm text-white/55">
                No inquiries recorded yet.
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Page Views', value: analyticsData?.totalViews ?? 0 },
                { label: 'Unique Devices', value: analyticsData?.uniqueDevices ?? 0 },
                { label: 'Sessions', value: analyticsData?.totalSessions ?? 0 },
                { label: 'Converted Leads', value: analyticsData?.totalLeads ?? 0 },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#111318] border border-white/[0.08] p-5">
                  <div className="text-xs text-white/55 mb-1">{stat.label}</div>
                  <div className="font-display text-3xl font-medium text-white tabular-nums">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#111318] border border-white/[0.08] p-6">
                <h2 className="font-display text-base font-medium text-white mb-4">Top Pages</h2>
                <div className="space-y-2.5">
                  {analyticsData?.topPages.map((row) => (
                    <div
                      key={row.path}
                      className="flex items-center justify-between text-sm py-1.5 border-b border-white/[0.05]"
                    >
                      <span className="text-white/80 font-mono text-xs">{row.path}</span>
                      <span className="text-white font-medium tabular-nums">{row.views}</span>
                    </div>
                  ))}
                  {!analyticsData?.topPages.length && (
                    <div className="text-xs text-white/50">No page views recorded yet.</div>
                  )}
                </div>
              </div>

              <div className="bg-[#111318] border border-white/[0.08] p-6">
                <h2 className="font-display text-base font-medium text-white mb-4">
                  Recent Visitor Devices
                </h2>
                <div className="space-y-2.5">
                  {analyticsData?.recentDevices.map((dev) => (
                    <button
                      key={dev._id}
                      type="button"
                      onClick={() => handleInspectDevice(dev.deviceId)}
                      className="w-full flex items-center justify-between text-left py-2 px-2.5 bg-[#0C0E12] hover:border-[#FF3D00]/50 border border-white/[0.05] cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Monitor className="w-4 h-4 text-[#FF3D00]" />
                        <div>
                          <div className="text-xs font-mono text-white">{dev.deviceId}</div>
                          <div className="text-[11px] text-white/55">
                            {dev.os} • {dev.browser} • {dev.lastPath}
                            {dev.location?.city ? ` • ${dev.location.city}` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-white/70 tabular-nums">
                        {dev.visitCount} visits
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {selectedDossier && (
              <div className="bg-[#111318] border border-[#FF3D00]/30 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-medium text-white">
                    Device Dossier: {selectedDossier.device.deviceId}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedDossier(null)}
                    className="text-xs text-white/60 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="text-xs text-white/70">
                  {selectedDossier.device.os} / {selectedDossier.device.browser} (
                  {selectedDossier.device.screenResolution || 'unknown'}) —{' '}
                  {selectedDossier.device.visitCount} total views
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {selectedDossier.views.map((v) => (
                    <div
                      key={v._id}
                      className="flex items-center justify-between text-xs text-white/75 py-1 border-b border-white/[0.04]"
                    >
                      <span className="font-mono">{v.path}</span>
                      <span className="text-white/45">
                        {new Date(v.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2B: CAREERS APPLICATIONS */}
        {activeTab === 'careers' && (
          <div className="space-y-4">
            {careerApps.length ? (
              careerApps.map((app) => (
                <div
                  key={app._id}
                  className="bg-[#111318] border border-white/[0.08] p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="font-display text-lg font-medium text-white">{app.name}</h2>
                        <span className="text-xs px-2.5 py-0.5 bg-[#FF3D00]/15 border border-[#FF3D00]/30 text-[#FF3D00]">
                          {app.role}
                        </span>
                      </div>
                      <div className="text-xs text-white/55 mt-1 flex flex-wrap gap-3">
                        <span>{app.email}</span>
                        <span>•</span>
                        <span>{app.phone}</span>
                        {app.portfolioUrl && (
                          <>
                            <span>•</span>
                            <a
                              href={app.portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#FF3D00] hover:underline"
                            >
                              Portfolio / LinkedIn
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={async (e) => {
                          await updateCareerApplicationStatus(
                            app._id,
                            e.target.value as CareerApplicationRecord['status']
                          );
                          loadDashboard();
                        }}
                        className="h-8 px-2.5 bg-[#0C0E12] border border-white/[0.1] text-xs text-white"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteCareerApplication(app._id);
                          loadDashboard();
                        }}
                        className="w-8 h-8 inline-flex items-center justify-center bg-[#0C0E12] border border-white/[0.1] text-white/60 hover:text-[#FF3D00] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-white/80 bg-[#0C0E12] border border-white/[0.05] p-3.5">
                    {app.coverNote}
                  </p>
                </div>
              ))
            ) : (
              <div className="bg-[#111318] border border-white/[0.08] p-10 text-center text-sm text-white/55">
                No career applications yet.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROJECTS */}
        {activeTab === 'projects' && content && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateProject}
              className="bg-[#111318] border border-white/[0.08] p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs text-white/55 mb-1">New Project Title</label>
                <input
                  type="text"
                  value={newProjectTitle}
                  onChange={(e) => setNewProjectTitle(e.target.value)}
                  placeholder="e.g. Nova Fintech Redesign"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs text-white/55 mb-1">Category</label>
                <select
                  value={newProjectCategory}
                  onChange={(e) =>
                    setNewProjectCategory(e.target.value as ProjectItem['category'])
                  }
                  className={INPUT_CLASS}
                >
                  <option value="Web Design">Web Design</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="Search Growth">Search Growth</option>
                  <option value="Branding">Branding</option>
                  <option value="Digital Platforms">Digital Platforms</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/55 mb-1">Hero Metric</label>
                <input
                  type="text"
                  value={newProjectMetric}
                  onChange={(e) => setNewProjectMetric(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <button
                type="submit"
                className="h-10 px-4 bg-[#FF3D00] hover:bg-[#FF521B] text-white text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Project
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {content.projects.map((proj, idx) => (
                <div
                  key={proj.slug}
                  className="bg-[#111318] border border-white/[0.08] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-white/50">/{proj.slug}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveProject(proj)}
                        className="px-3 py-1.5 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3 h-3" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.slug)}
                        className="p-1.5 bg-[#0C0E12] border border-white/[0.1] text-white/60 hover:text-[#FF3D00] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => {
                      const next = [...content.projects];
                      next[idx] = { ...proj, title: e.target.value };
                      setContent({ ...content, projects: next });
                    }}
                    className={INPUT_CLASS}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={proj.category}
                      onChange={(e) => {
                        const next = [...content.projects];
                        next[idx] = {
                          ...proj,
                          category: e.target.value as ProjectItem['category'],
                        };
                        setContent({ ...content, projects: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={proj.heroMetric}
                      onChange={(e) => {
                        const next = [...content.projects];
                        next[idx] = { ...proj, heroMetric: e.target.value };
                        setContent({ ...content, projects: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={proj.summary}
                    onChange={(e) => {
                      const next = [...content.projects];
                      next[idx] = { ...proj, summary: e.target.value };
                      setContent({ ...content, projects: next });
                    }}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BLOGS */}
        {activeTab === 'blogs' && content && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateBlog}
              className="bg-[#111318] border border-white/[0.08] p-5 grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="block text-xs text-white/55 mb-1">New Article Title</label>
                <input
                  type="text"
                  value={newBlogTitle}
                  onChange={(e) => setNewBlogTitle(e.target.value)}
                  placeholder="e.g. SEO Trends for 2027"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs text-white/55 mb-1">Category</label>
                <input
                  type="text"
                  value={newBlogCategory}
                  onChange={(e) => setNewBlogCategory(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <button
                type="submit"
                className="h-10 px-4 bg-[#FF3D00] hover:bg-[#FF521B] text-white text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Blog Post
              </button>
            </form>

            <div className="space-y-4">
              {content.blogs.map((post, idx) => (
                <div
                  key={post.slug}
                  className="bg-[#111318] border border-white/[0.08] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-white/50">/blogs/{post.slug}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveBlog(post)}
                        className="px-3 py-1.5 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3 h-3" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlog(post.slug)}
                        className="p-1.5 bg-[#0C0E12] border border-white/[0.1] text-white/60 hover:text-[#FF3D00] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={post.title}
                    onChange={(e) => {
                      const next = [...content.blogs];
                      next[idx] = { ...post, title: e.target.value };
                      setContent({ ...content, blogs: next });
                    }}
                    className={INPUT_CLASS}
                  />
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={post.category}
                      onChange={(e) => {
                        const next = [...content.blogs];
                        next[idx] = { ...post, category: e.target.value };
                        setContent({ ...content, blogs: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={post.author}
                      onChange={(e) => {
                        const next = [...content.blogs];
                        next[idx] = { ...post, author: e.target.value };
                        setContent({ ...content, blogs: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={post.date}
                      onChange={(e) => {
                        const next = [...content.blogs];
                        next[idx] = { ...post, date: e.target.value };
                        setContent({ ...content, blogs: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={post.excerpt}
                    onChange={(e) => {
                      const next = [...content.blogs];
                      next[idx] = { ...post, excerpt: e.target.value };
                      setContent({ ...content, blogs: next });
                    }}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SERVICES & PROCESS */}
        {activeTab === 'services' && content && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium text-white">
                  Services ({content.services.length})
                </h2>
                <button
                  type="button"
                  onClick={() => handleSaveSection('services', content.services, 'Services')}
                  className="px-4 py-2 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save All Services
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {content.services.map((srv: ServiceItem, idx) => (
                  <div
                    key={srv.id}
                    className="bg-[#111318] border border-white/[0.08] p-5 space-y-3"
                  >
                    <div className="text-xs font-mono text-[#FF3D00]">{srv.indexLabel}</div>
                    <input
                      type="text"
                      value={srv.title}
                      onChange={(e) => {
                        const next = [...content.services];
                        next[idx] = { ...srv, title: e.target.value };
                        setContent({ ...content, services: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) => {
                        const next = [...content.services];
                        next[idx] = { ...srv, description: e.target.value };
                        setContent({ ...content, services: next });
                      }}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium text-white">
                  Process Steps ({content.process.length})
                </h2>
                <button
                  type="button"
                  onClick={() => handleSaveSection('process', content.process, 'Process')}
                  className="px-4 py-2 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Process
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {content.process.map((step: ProcessStep, idx) => (
                  <div
                    key={step.id}
                    className="bg-[#111318] border border-white/[0.08] p-5 space-y-3"
                  >
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const next = [...content.process];
                        next[idx] = { ...step, title: e.target.value };
                        setContent({ ...content, process: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={3}
                      value={step.description}
                      onChange={(e) => {
                        const next = [...content.process];
                        next[idx] = { ...step, description: e.target.value };
                        setContent({ ...content, process: next });
                      }}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PRICING */}
        {activeTab === 'pricing' && content && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-white">
                Pricing Plans ({content.pricing.length})
              </h2>
              <button
                type="button"
                onClick={() => handleSaveSection('pricing', content.pricing, 'Pricing')}
                className="px-4 py-2 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Pricing
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {content.pricing.map((plan: PricingPlan, idx) => (
                <div
                  key={plan.id}
                  className="bg-[#111318] border border-white/[0.08] p-5 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={plan.name}
                      onChange={(e) => {
                        const next = [...content.pricing];
                        next[idx] = { ...plan, name: e.target.value };
                        setContent({ ...content, pricing: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={plan.price}
                      onChange={(e) => {
                        const next = [...content.pricing];
                        next[idx] = { ...plan, price: e.target.value };
                        setContent({ ...content, pricing: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <input
                    type="text"
                    value={plan.subtitle}
                    onChange={(e) => {
                      const next = [...content.pricing];
                      next[idx] = { ...plan, subtitle: e.target.value };
                      setContent({ ...content, pricing: next });
                    }}
                    className={INPUT_CLASS}
                  />
                  <label className="block text-xs text-white/55">
                    Features (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={plan.features.join('\n')}
                    onChange={(e) => {
                      const next = [...content.pricing];
                      next[idx] = {
                        ...plan,
                        features: e.target.value.split('\n').filter(Boolean),
                      };
                      setContent({ ...content, pricing: next });
                    }}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: TEAM & TESTIMONIALS */}
        {activeTab === 'team' && content && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium text-white">
                  Team Members ({content.team.length})
                </h2>
                <button
                  type="button"
                  onClick={() => handleSaveSection('team', content.team, 'Team')}
                  className="px-4 py-2 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Team
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {content.team.map((member: TeamMember, idx) => (
                  <div
                    key={member.id}
                    className="bg-[#111318] border border-white/[0.08] p-4 space-y-2.5"
                  >
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) => {
                        const next = [...content.team];
                        next[idx] = { ...member, name: e.target.value };
                        setContent({ ...content, team: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={member.role}
                      onChange={(e) => {
                        const next = [...content.team];
                        next[idx] = { ...member, role: e.target.value };
                        setContent({ ...content, team: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium text-white">
                  Testimonials ({content.testimonials.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSection('testimonials', content.testimonials, 'Testimonials')
                  }
                  className="px-4 py-2 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Testimonials
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {content.testimonials.map((t: TestimonialItem, idx) => (
                  <div
                    key={t.id}
                    className="bg-[#111318] border border-white/[0.08] p-4 space-y-2.5"
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={t.author}
                        onChange={(e) => {
                          const next = [...content.testimonials];
                          next[idx] = { ...t, author: e.target.value };
                          setContent({ ...content, testimonials: next });
                        }}
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={t.role}
                        onChange={(e) => {
                          const next = [...content.testimonials];
                          next[idx] = { ...t, role: e.target.value };
                          setContent({ ...content, testimonials: next });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={t.quote}
                      onChange={(e) => {
                        const next = [...content.testimonials];
                        next[idx] = { ...t, quote: e.target.value };
                        setContent({ ...content, testimonials: next });
                      }}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: STATS */}
        {activeTab === 'stats' && content && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-white">
                Agency Metrics ({content.stats.length})
              </h2>
              <button
                type="button"
                onClick={() => handleSaveSection('stats', content.stats, 'Stats')}
                className="px-4 py-2 text-xs bg-[#FF3D00] text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Stats
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {content.stats.map((st: StatItem, idx) => (
                <div
                  key={st.id}
                  className="bg-[#111318] border border-white/[0.08] p-5 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      value={st.target}
                      onChange={(e) => {
                        const next = [...content.stats];
                        next[idx] = { ...st, target: Number(e.target.value) || 0 };
                        setContent({ ...content, stats: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={st.suffix}
                      onChange={(e) => {
                        const next = [...content.stats];
                        next[idx] = { ...st, suffix: e.target.value };
                        setContent({ ...content, stats: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={st.description}
                    onChange={(e) => {
                      const next = [...content.stats];
                      next[idx] = { ...st, description: e.target.value };
                      setContent({ ...content, stats: next });
                    }}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
