import { FITSCALEZ_BLOGS } from './fitscalezBlogs';
import { FITSCALEZ_PROJECTS } from './fitscalezProjects';

export interface ProjectTestimonial {
  quote: string;
  author: string;
  role: string;
}

export interface ProjectGalleryImage {
  src: string;
  alt: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: 'Web Design' | 'Digital Marketing' | 'Search Growth' | 'Branding' | 'Digital Platforms';
  metrics: [string, string];
  outcomeMetrics: [string, string, string];
  heroMetric: string;
  image: string;
  galleryImages: [ProjectGalleryImage, ProjectGalleryImage];
  client: string;
  industry: string;
  date: string;
  year: string;
  testimonial: ProjectTestimonial;
  summary: string;
  overview: string;
  problemParagraphs: string[];
  whatWeDidParagraphs: string[];
  outcomeParagraphs: string[];
  challenge: string;
  solution: string;
  deliverables: string[];
  accentHex: string;
}

export interface ServiceItem {
  id: string;
  indexLabel: string;
  title: string;
  shortLabel: string;
  description: string;
  tags: string[];
  image: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  icon: 'planet' | 'layers' | 'rocket';
  highlighted: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  cadence: string;
  popular?: boolean;
  icon: 'target' | 'layers';
  features: string[];
  twoColumnFeatures?: boolean;
  ctaVariant: 'white' | 'orange';
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  socialType: 'x' | 'instagram' | 'linkedin' | 'dribbble';
  socialUrl: string;
  staggerOffset: boolean;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  avatar: string;
}

export interface BlogArticleSection {
  heading?: string;
  headingLevel?: 2 | 3;
  paragraphs?: string[];
  bullets?: string[];
}

export interface BlogPost {
  id: string;
  slug: string;
  date: string;
  category: string;
  author: string;
  title: string;
  subtitle: string;
  readTime: string;
  image: string;
  inlineImage: string;
  inlineImageAlt: string;
  excerpt: string;
  leadStatement: string;
  introParagraphs: string[];
  sections: BlogArticleSection[];
  paragraphs: string[];
}

export interface StatItem {
  id: string;
  target: number;
  suffix: string;
  description: string;
}

export const DISCIPLINES = [
  'MARKETING',
  'SEO',
  'WEB DESIGN',
  'WEB DEVELOPMENT',
] as const;

export const ABOUT_IMAGE = '/src/assets/images/about_studio_team_1795797355460.jpg';
export const TEAM_BANNER_IMAGE = '/src/assets/images/team_banner_fellows_1795797362143.jpg';

export const REVIEW_AVATARS = [
  '/src/assets/images/team_portrait_olivia_1795797361352.jpg',
  '/src/assets/images/team_portrait_ethan_1795797363269.jpg',
  '/src/assets/images/team_portrait_noah_1795797362806.jpg',
  '/src/assets/images/team_portrait_liam_1795797364185.jpg',
];

export const STATS_DATA: StatItem[] = [
  {
    id: 'projects-delivered',
    target: 150,
    suffix: '+',
    description:
      'Websites Launched. Custom MERN apps, business websites, and digital growth platforms delivered.',
  },
  {
    id: 'traffic-growth',
    target: 300,
    suffix: '%',
    description:
      'Avg Traffic Growth. Helping clients scale visibility through strategic SEO & performance marketing.',
  },
  {
    id: 'businesses-supported',
    target: 80,
    suffix: '+',
    description:
      'Active Clients. Trusted by startups, D2C brands, and growing enterprises across India.',
  },
];

export const PROJECTS_DATA: ProjectItem[] = FITSCALEZ_PROJECTS;

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'mern-development',
    indexLabel: '[01]',
    title: 'MERN Development',
    shortLabel: 'MERN Stack',
    description:
      'Full-stack web applications engineered with React.js, Node.js, Express.js, and MongoDB for speed, security, and scale.',
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
    image: '/src/assets/images/project_premiere_laptop_1795797357661.jpg',
  },
  {
    id: 'web-design',
    indexLabel: '[02]',
    title: 'Web Design & UI/UX',
    shortLabel: 'Web Design',
    description:
      'Bespoke, conversion-focused responsive websites and design systems crafted to turn visitors into qualified leads.',
    tags: ['UI/UX Design', 'Responsive Web', 'Landing Pages', 'Design Systems', 'CRO'],
    image: '/src/assets/images/project_nexa_macbook_1795797359629.jpg',
  },
  {
    id: 'search-optimization',
    indexLabel: '[03]',
    title: 'Search Optimization',
    shortLabel: 'SEO & Rankings',
    description:
      'Technical, on-page, and local SEO strategies with Schema.org markup that push your business to #1 rankings.',
    tags: ['Technical SEO', 'Local SEO', 'Core Web Vitals', 'Schema Markup', 'Link Building'],
    image: '/src/assets/images/project_cloudl_phone_1795797355891.jpg',
  },
  {
    id: 'digital-marketing',
    indexLabel: '[04]',
    title: 'Paid Ads & Marketing',
    shortLabel: 'Performance Marketing',
    description:
      'ROI-driven Google Ads, Meta Ads, and social media campaigns built to lower acquisition cost and scale leads.',
    tags: ['Google Ads', 'Meta Ads', 'Social Media', 'Lead Funnels', 'Analytics'],
    image: '/src/assets/images/project_stratus_red_1795797358087.jpg',
  },
  {
    id: 'video-content',
    indexLabel: '[05]',
    title: 'Video & Brand Content',
    shortLabel: 'Creative Production',
    description:
      'High-impact corporate brand films, short-form reels, and e-commerce product shoots that elevate brand trust.',
    tags: ['Brand Films', 'Reels & Shorts', 'Product Shoots', 'Motion Graphics', 'Storytelling'],
    image: '/src/assets/images/service_branding_tote_1795797367900.jpg',
  },
];

export const PROCESS_DATA: ProcessStep[] = [
  {
    id: 'discover',
    title: 'Discovery & Strategy',
    description:
      'We analyze your business, audience, competitors, and goals to map a clear digital growth and engineering plan.',
    icon: 'planet',
    highlighted: false,
  },
  {
    id: 'design-build',
    title: 'Design & Build',
    description:
      'Our team crafts modern UI/UX and builds fast, scalable MERN stack websites and apps tailored for conversion.',
    icon: 'layers',
    highlighted: true,
  },
  {
    id: 'launch-grow',
    title: 'Launch & Scale',
    description:
      'After launch, we drive continuous growth through SEO, Google & Meta Ads, analytics, and ongoing optimization.',
    icon: 'rocket',
    highlighted: false,
  },
];

export const PRICING_DATA: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter Website',
    subtitle: 'Perfect for startups and small businesses',
    price: '₹25,000',
    cadence: '/ one-time',
    icon: 'target',
    features: [
      '5–7 Responsive Web Pages',
      'Bespoke Modern UI/UX Design',
      'On-Page Technical SEO Setup',
      'Contact Form & Lead Capture',
      'Google Analytics & Search Console',
      '1 Month Complimentary Support',
    ],
    twoColumnFeatures: false,
    ctaVariant: 'white',
  },
  {
    id: 'growth',
    name: 'MERN App & Growth',
    subtitle: 'For growing businesses scaling with custom web apps, SEO & marketing',
    price: '₹49,000',
    cadence: '/ starting',
    popular: true,
    icon: 'layers',
    features: [
      'Bespoke React.js Frontend',
      'Node.js & Express.js API',
      'Scalable MongoDB Database',
      'Auth & Role-Based Access',
      'Custom Admin Dashboard',
      'Razorpay / Stripe Integration',
      'Technical & Local SEO Setup',
      'Google & Meta Ads Ready',
      '95+ PageSpeed Optimization',
      'Priority Cloud Deployment',
    ],
    twoColumnFeatures: true,
    ctaVariant: 'orange',
  },
];

export const TEAM_DATA: TeamMember[] = [
  {
    id: 'hariom',
    name: 'Mr. Hariom Saini',
    role: 'Founder & CEO',
    image: '',
    socialType: 'linkedin',
    socialUrl: '#contact',
    staggerOffset: false,
  },
  {
    id: 'divyansh',
    name: 'Divyansh',
    role: 'Lead Web Developer & Architect',
    image: '',
    socialType: 'x',
    socialUrl: '#contact',
    staggerOffset: true,
  },
  {
    id: 'anshul',
    name: 'Ms. Anshul Sharma',
    role: 'Partner & Strategy Director',
    image: '',
    socialType: 'instagram',
    socialUrl: '#contact',
    staggerOffset: false,
  },
  {
    id: 'harsh',
    name: 'Harsh Kumar Yadav',
    role: 'Web Developer & Testing',
    image: '',
    socialType: 'linkedin',
    socialUrl: '#contact',
    staggerOffset: true,
  },
  {
    id: 'rohan',
    name: 'Rohan Verma',
    role: 'SEO & Performance Lead',
    image: '',
    socialType: 'dribbble',
    socialUrl: '#contact',
    staggerOffset: false,
  },
  {
    id: 'ananya',
    name: 'Ananya Gupta',
    role: 'Creative & Video Director',
    image: '',
    socialType: 'instagram',
    socialUrl: '#contact',
    staggerOffset: true,
  },
];

export const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    id: 'rahul',
    quote:
      '"The custom MERN e-commerce platform and Razorpay integration transformed our online store. Managing 5,000+ products is effortless and our conversion rate jumped immediately."',
    author: 'Rahul Sharma',
    role: 'CEO, FashionWave India',
    avatar: '/src/assets/images/team_portrait_ethan_1795797363269.jpg',
  },
  {
    id: 'priya',
    quote:
      '"Our corporate brand film and digital strategy elevated MedCare’s perception across the board. The team understood our vision and delivered on schedule."',
    author: 'Priya Kapoor',
    role: 'Founder, MedCare Solutions',
    avatar: '/src/assets/images/team_portrait_olivia_1795797361352.jpg',
  },
  {
    id: 'amit',
    quote:
      '"Their social media and performance marketing engine grew our Instagram from 2K to 50K followers in 4 months and tripled our brand awareness."',
    author: 'Amit Gupta',
    role: 'Marketing Head, GreenLeaf Organics',
    avatar: '/src/assets/images/team_portrait_noah_1795797362806.jpg',
  },
  {
    id: 'walktheplan',
    quote:
      '"Building India’s first 1:1 blueprint projection booking platform required precision engineering and seamless Razorpay checkout—the execution exceeded every expectation."',
    author: 'Walk The Plan Team',
    role: '1:1 Blueprint Projection Studio',
    avatar: '/src/assets/images/team_portrait_liam_1795797364185.jpg',
  },
];
export const BLOG_DATA: BlogPost[] = FITSCALEZ_BLOGS;
