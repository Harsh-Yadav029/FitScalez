import React from 'react';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import type { ProjectItem } from '../data/atlasData';

interface HeroProps {
  projects: ProjectItem[];
  onOpenContact: (defaultPlan?: string) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function Hero({ projects, onOpenContact, onSelectProject }: HeroProps) {
  const handleSeeWork = () => {
    const el = document.querySelector('#projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (projects[0]) {
      onSelectProject(projects[0]);
    }
  };

  return <ModernHeroSection onOpenContact={onOpenContact} onSeeWork={handleSeeWork} />;
}
