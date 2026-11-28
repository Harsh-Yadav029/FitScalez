import { useQuery } from '@tanstack/react-query';
import {
  PROJECTS_DATA,
  SERVICES_DATA,
  PROCESS_DATA,
  PRICING_DATA,
  TEAM_DATA,
  TESTIMONIALS_DATA,
  BLOG_DATA,
  STATS_DATA,
  type BlogPost,
  type ProjectItem,
} from '../data/atlasData';
import { fetchAllContentFromApi } from '../utils/api';

export interface AtlasPortfolioPayload {
  projects: ProjectItem[];
  services: typeof SERVICES_DATA;
  process: typeof PROCESS_DATA;
  pricing: typeof PRICING_DATA;
  team: typeof TEAM_DATA;
  testimonials: typeof TESTIMONIALS_DATA;
  blogs: BlogPost[];
  stats: typeof STATS_DATA;
}

const INITIAL_PAYLOAD: AtlasPortfolioPayload = {
  projects: PROJECTS_DATA,
  services: SERVICES_DATA,
  process: PROCESS_DATA,
  pricing: PRICING_DATA,
  team: TEAM_DATA,
  testimonials: TESTIMONIALS_DATA,
  blogs: BLOG_DATA,
  stats: STATS_DATA,
};

async function fetchAtlasStudioContent(): Promise<AtlasPortfolioPayload> {
  try {
    const remote = await fetchAllContentFromApi<Partial<AtlasPortfolioPayload>>();
    return {
      projects: remote.projects?.length ? remote.projects : PROJECTS_DATA,
      blogs: remote.blogs?.length ? remote.blogs : BLOG_DATA,
      services: remote.services?.length ? remote.services : SERVICES_DATA,
      process: remote.process?.length ? remote.process : PROCESS_DATA,
      pricing: remote.pricing?.length ? remote.pricing : PRICING_DATA,
      team: remote.team?.length ? remote.team : TEAM_DATA,
      testimonials: remote.testimonials?.length ? remote.testimonials : TESTIMONIALS_DATA,
      stats: remote.stats?.length ? remote.stats : STATS_DATA,
    };
  } catch {
    return INITIAL_PAYLOAD;
  }
}

export function useAtlasContent() {
  return useQuery({
    queryKey: ['atlas-studio-content'],
    queryFn: fetchAtlasStudioContent,
    initialData: INITIAL_PAYLOAD,
    staleTime: 1000 * 60 * 5,
  });
}
