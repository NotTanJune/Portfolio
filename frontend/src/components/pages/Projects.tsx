import React, { useState, useEffect, useMemo } from 'react';
import { useIsMobile } from '../../utils/useIsMobile';
import { hoverStyleHandlers } from '../../utils/styleHelpers';
import { GitHubIcon, ExternalLinkIcon, XIcon } from '../Icons';
import { colors, CARD_RADIUS, AnimatedSection } from '../../App';
import AnimatedContent from '../AnimatedContent';
import ProjectLot from '../../city/ProjectLot';
import { useCityData } from '../../city/useCityData';
import { PARK_COUNT } from '../../city/parks';

interface ProjectItem {
  title: string;
  description: string;
  tech: string[];
  category: string | string[];
  featured: boolean;
  GitHub?: string;
  LiveDemo?: string;
  LiveDemoLabel?: string;
  Twitter?: string;
}

const FILTERS = ['All', 'Web App', 'iOS App', 'macOS App', 'ML Model', 'C++ Project', 'Robotics Project', 'Rust Project', 'CLI Tool', 'Deep Learning Model', 'LLM'];

const PROJECT_IMAGES: Record<string, string> = {
  'RoomGraph': '/images/projects/RoomGraph.webp',
  'CitePatch': '/images/projects/CitePatch.webp',
  'Murmur': '/images/projects/Murmur.webp',
  'Locator (lctr)': '/images/projects/lctr.webp',
  'Branch To the Future (bttf)': '/images/projects/bttf.webp',
  'LatentSDF': '/images/projects/latent.webp',
  'Social Media AI Detector': '/images/projects/LLM.webp',
  'DevDéx': '/images/projects/DevDex.webp',
  'Profile Quest': '/images/projects/ProfileQuest.webp',
  'Every Round': '/images/projects/Every-Round.webp',
  'Anglerfish': '/images/projects/AnglerFish.webp',
  'SentiStock': '/images/projects/SentiStock.webp',
  'Vehicle Remix Studio': '/images/projects/VehicleRemixStudio.webp',
  'StrAIt': '/images/projects/strait.webp',
  'Grab a Degree': '/images/projects/GrabADegree.webp',
  'Portfolio Website': '/images/projects/Portfolio.webp',
  'Book My Ticket': '/images/projects/BMT.webp',
  'Harbour': '/images/projects/Harbour.webp',
  'Remote Control Robot': '/images/projects/RPi.webp',
  'Binary Classification ML Model': '/images/projects/MLModel.webp',
};

const PROJECTS: ProjectItem[] = [
    {
      title: 'RoomGraph',
      description: 'Multi-photo AI room analyzer powered by Gemini. Drop 1–8 photos of a room to draft a measured 2D architectural floorplan and interactive Three.js 3D model, rearrange furniture by hand or by asking in plain English, and render photoreal views. Runs 100% client-side with your own Gemini API key.',
      tech: ['TypeScript', 'React', 'Three.js', 'Gemini API', 'IndexedDB', 'Bun'],
      category: ['Web App', 'LLM'],
      featured: true,
      GitHub: 'https://github.com/NotTanJune/RoomGraph',
      LiveDemo: 'https://roomgraph-three.vercel.app',
      LiveDemoLabel: 'RoomGraph live demo'
    },
    {
      title: 'Murmur',
      description: 'Push-to-talk dictation for Mac and iPhone. Hold a key on the Mac or tap the Murmur keyboard on the iPhone, and the cleaned-up text is typed into the app you are in. Speech recognition and cleanup run on device.',
      tech: ['Swift', 'SwiftUI', 'Core ML', 'FluidAudio', 'MLX', 'WebKit'],
      category: ['macOS App', 'iOS App'],
      featured: true,
      GitHub: 'https://github.com/NotTanJune/murmur',
    },
    {
      title: 'Locator (lctr)',
      description: '"lctr" is a Rust-built local metadata search CLI/TUI. It stores local SQLite indexes for filenames, paths, file kinds, sizes, and dates.',
      tech: ['Rust', 'ratatui', 'SQLite'],
      category: ['Rust Project', 'CLI Tool'],
      featured: true,
      GitHub: 'https://github.com/NotTanJune/locator',
    },
    {
      title: 'CitePatch',
      description: 'Open-source, self-hosted AI citation audit and patch agent powered by Gemini. Paste any URL to see where AI assistants skip your site, generate a grounded multi-file git patch, and verify Before vs After citation lift on 10 locked questions.',
      tech: ['TypeScript', 'React', 'Hono', 'Gemini API', 'Bun'],
      category: ['Web App', 'LLM'],
      featured: false,
      GitHub: 'https://github.com/NotTanJune/citepatch'
    },
    {
      title: 'Branch To the Future (bttf)',
      description: 'Branch to the Future is a terminal-native change impact simulator. You describe a planned code change, it scans a the directory for a structured impact-radius analysis.',
      tech: ['Rust', 'ratatui', 'OpenAI'],
      category: ['Rust Project', 'CLI Tool'],
      featured: false,
      GitHub: 'https://github.com/NotTanJune/branch-to-the-future',
    },
    {
      title: 'LatentSDF',
      description: 'A 3D Deep Learning project for training DeepSDF latent spaces on ShapeNet-style data, evaluating reconstruction and latent-space structure, and exploring generated shapes using webGL.',
      tech: ['Python', 'PyTorch', 'webGL', 'three.js', 'Atlas', 'DeepSDF'],
      category: ['Deep Learning Model', 'Web App'],
      featured: false,
      GitHub: 'https://github.com/NotTanJune/AI6131-3D-Deep-Learning',
      LiveDemo: 'https://latentsdf-explorer.vercel.app'
    },
    {
      title: 'Social Media AI Detector',
      description: 'A system that classifies whether a social media post was written by a human or generated by AI, combining retrieval-augmented generation (RAG) with fine-tuned LLMs.',
      tech: ['Python', 'RAG', 'LLM', 'Streamlit'],
      category: 'LLM',
      featured: false,
      GitHub: 'https://github.com/Adigo10/Social-AI-Detector',
    },
    {
      title: 'DevDéx',
      description: 'A CLI tool that scans a project codebase, runs a short interactive interview, and generates a complete deployment-ready launch kit',
      tech: ['Python', 'CLI', 'HTML'],
      category: 'CLI Tool',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/DevDex',
    },
    {
      title: 'Anglerfish',
      description: 'Autonomous web agent that scrapes any URL, classifies dark patterns with GPT-4o, and renders results as a cinematic 3D deep-sea descent.',
      tech: ["TypeScript", "Three.js", "React", "OpenAI GPT-4o", "TinyFish API", "Vercel"],
      category: 'Web App',
      featured: false,
      LiveDemo: 'https://tiny-fish-two.vercel.app/',
      GitHub: 'https://github.com/NotTanJune/anglerfish',
    },
    {
      title: 'Every Round',
      description: 'AI-Powered Mock Interview Coach - Built for ARM',
      tech: ['Swift', 'SwiftUI', 'Supabase', 'Groq', 'ARM'],
      category: 'iOS App',
      featured: true,
      LiveDemo: 'https://everyround.live',
      LiveDemoLabel: 'Every Round live site'
    },
    {
      title: 'Profile Quest',
      description: 'AI-powered career gamification platform built with React, Groq, and Gemini - complete quests, earn XP, level up.',
      tech: ['React', 'Groq', 'Gemini', 'TypeScript', 'React', 'Framer Motion', 'MongoDB'],
      category: 'Web App',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/ProfileQuest',
      LiveDemo: 'https://profile-quest-puce.vercel.app/'
    },
    {
      title: 'SentiStock',
      description: 'AI-powered financial news analysis platform using deep learning for sentiment prediction, keyphrase extraction, and intelligent article ranking.',
      tech: ['TypeScript', 'Tailwind CSS', 'Groq', 'FinnHub API', 'FlanT5', "DeepSeek API"],
      category: 'Web App',
      featured: true,
      GitHub: 'https://github.com/Adigo10/stock_market_sentiment_analyzer',
    },
    {
      title: 'Vehicle Remix Studio',
      description: 'AI-powered image editing pipeline combining semantic segmentation with generative AI to independently transform backgrounds and foreground elements for creative content and product photography.',
      tech: ['JavaScript', 'FAST API', 'CUDA', 'Generative AI', 'Stable Diffusion', 'UNET Segmentation'],
      category: 'ML Model',
      featured: false,
      GitHub: 'https://github.com/Adigo10/GenAI-for-Visual-Synthesis'
    },
    {
      title: 'StrAIt',
      description: 'MERN application devloped for PSA Hackathon 2025, that provides a chat interface with data, shows insights and trends, and gives predicitons for causality, downtime, and resource managament.',
      tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'Groq', 'Heroku'],
      category: 'Web App',
      featured: false
    },
    {
      title: 'Grab a Degree',
      description: 'College application tracker and AI SOP analysis tool.',
      tech: ['HTML', 'CSS', 'Django', 'Supabase', 'Bootstrap'],
      category: 'Web App',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/GrAD',
      LiveDemo: 'https://grad-app.fly.dev/'
    },
    {
      title: 'Binary Classification ML Model',
      description: 'A machine learning model for binary classification to differentiate between cracked and un-cracked images for cell tower bases using TensorFlow and scikit-learn.',
      tech: ['Python', 'TensorFlow', 'scikit-learn', 'Django'],
      category: 'ML Model',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/crack-detection',
      LiveDemo: 'https://huggingface.co/spaces/nottanjune/crack-detection-gradio',
      LiveDemoLabel: 'Binary Classification ML Model demo on Hugging Face'
    },
    {
      title: 'Book My Ticket',
      description: 'A C++ project that simulated movie booking and admin management system.',
      tech: ['C++', 'OOP', 'Data Structures'],
      category: 'C++ Project',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/BookMyTicket'
    },
    {
      title: 'Harbour',
      description: 'This website was created for the Creatica Hackathon 2022 with the theme of gender equality and inclusivity.',
      tech: ['HTML', 'CSS', 'JavaScript', 'Bootstrap'],
      category: 'Web App',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/Harbour',
      LiveDemo: 'https://nottanjune.github.io/Harbour/'
    },
    {
      title: 'Remote Control Robot',
      description: 'A robotics project that involved building a remote-controlled robot using a Raspberry Pi, 2 DC motors and a L293D motor driver.',
      tech: ['Python', 'Raspberry Pi', 'Electronics'],
      category: 'Robotics Project',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/RemoteControlRobot'
    },
    {
      title: 'Portfolio Website',
      description: 'Personal portfolio showcasing projects and skills with modern design.',
      tech: ['React', 'TypeScript', 'CSS3', 'Framer Motion', 'MongoDB'],
      category: 'Web App',
      featured: false,
      GitHub: 'https://github.com/NotTanJune/Portfolio'
    },
];

// Matches on the repo name whatever the owner, so the owner's fork
// `GenAI-for-Visual-Synthesis` finds the card that links to its upstream.
const repoKey = (project: { GitHub?: string }) => {
  const m = project.GitHub && project.GitHub.match(/github\.com\/[^/]+\/([^/#?]+)/i);
  return m ? m[1].toLowerCase() : null;
};

const Projects: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const isMobile = useIsMobile();
  const city = useCityData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // What every project shows on its card: its repo's building, or a park. Worked out over the full list,
  // not the filtered one, so a card keeps its park when the filter changes.
  const lots = useMemo(() => {
    const inCity: Record<string, boolean> = {};
    city.repos.forEach(r => { inCity[r.name.toLowerCase()] = true; });
    let nextPark = 0;
    const map: Record<string, { repoName: string | null; park: number }> = {};
    PROJECTS.forEach(p => {
      const key = repoKey(p);
      map[p.title] = key && inCity[key]
        ? { repoName: key, park: 0 }
        : { repoName: null, park: nextPark++ % PARK_COUNT };
    });
    return map;
  }, [city.repos]);

  const filteredProjects = useMemo(() => (
    filter === 'All'
      ? PROJECTS
      : PROJECTS.filter(project => {
        const categories = Array.isArray(project.category) ? project.category : [project.category];
        return categories.includes(filter);
      })
  ), [filter]);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: colors.mainBg,
      color: colors.primaryText,
      paddingTop: isMobile ? '100px' : '120px',
      width: '100%',
      overflowX: 'clip'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: isMobile ? '0 20px' : '0 40px',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <AnimatedSection direction="up" delay={200}>
          <div style={{ textAlign: 'center', marginBottom: isMobile ? '60px' : '80px' }}>
            <h1 style={{
              fontSize: isMobile ? '2.2rem' : '3rem',
              color: colors.primaryText,
              fontWeight: '700',
              marginBottom: '20px'
            }}>
              My Projects
            </h1>
            <p style={{
              fontSize: isMobile ? '1rem' : '1.2rem',
              fontWeight: '400',
              color: colors.secondaryText,
              maxWidth: isMobile ? '350px' : '600px',
              margin: '0 auto',
              marginBottom: '-40px',
              padding: isMobile ? '0 10px' : '0'
            }}>
              A collection of projects that showcase my skills in web development, and software engineering.
            </p>
          </div>
        </AnimatedSection>

        {/* Filter Buttons */}
        <AnimatedSection direction="up" delay={400}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: isMobile ? '8px' : '12px',
            marginBottom: isMobile ? '50px' : '60px',
            flexWrap: 'wrap',
            padding: isMobile ? '0 10px' : '0'
          }}>
          {FILTERS.map((filterItem) => (
            <button
              key={filterItem}
              type="button"
              aria-pressed={filter === filterItem}
              onClick={() => setFilter(filterItem)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                fontSize: isMobile ? '0.8rem' : '0.875rem',
                fontWeight: '500',
                transition: 'background-color 0.2s ease, color 0.2s ease',
                padding: isMobile ? '0 12px' : '0 16px',
                height: '36px',
                borderRadius: '6px',
                backgroundColor: filter === filterItem ? colors.buttonPrimary : colors.mainBg,
                color: filter === filterItem ? colors.white : colors.primaryText,
                border: `1px solid ${colors.borderColor}`,
                cursor: 'pointer',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
              }}
              onMouseEnter={(e) => {
                if (filter !== filterItem) {
                  (e.target as HTMLElement).style.backgroundColor = colors.accentHover;
                  (e.target as HTMLElement).style.color = colors.primaryText;
                }
              }}
              onMouseLeave={(e) => {
                if (filter !== filterItem) {
                  (e.target as HTMLElement).style.backgroundColor = 'transparent';
                  (e.target as HTMLElement).style.color = colors.primaryText;
                }
              }}
            >
              {filterItem}
            </button>
          ))}
        </div>
        </AnimatedSection>

        {/* Projects Grid */}
        <AnimatedContent>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(min(350px, 100%), 1fr))',
            gap: isMobile ? '20px' : '24px',
            marginBottom: isMobile ? '60px' : '80px'
          }}>
          {filteredProjects.map((project, index) => (
            <div key={index} data-project-card="" style={{
              backgroundColor: colors.mainBg,
              border: `2px solid ${colors.borderColor}`,
              borderRadius: CARD_RADIUS,
              padding: isMobile ? '20px' : '24px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              transition: 'border-color 0.2s ease',
              contain: 'layout style',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.accentText;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.borderColor;
            }}>

              {/* Image */}
              <div style={{
                aspectRatio: '16 / 9',
                overflow: 'hidden',
                marginBottom: '16px',
                borderRadius: CARD_RADIUS
              }}>
                <img
                  src={PROJECT_IMAGES[project.title] ?? '/images/projects/Portfolio.webp'}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    objectPosition: 'center',
                    borderRadius: CARD_RADIUS,
                    display: 'block'
                  }}
                />
              </div>

              {/* Header */}
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  lineHeight: '1',
                  color: colors.primaryText,
                  marginBottom: '8px'
                }}>
                  {project.title}
                </h3>
                <p style={{
                  fontSize: '0.875rem',
                  fontWeight: '400',
                  color: colors.secondaryText,
                  lineHeight: '1.4'
                }}>
                  {project.description}
                </p>
              </div>

              {/* Content */}
              <div style={{ flex: 1, marginBottom: '16px' }}>
                {/* Tech badges */}
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  {project.tech.map((tech, techIndex) => (
                    <span key={techIndex} style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '0.75rem',
                      fontWeight: '30',
                      whiteSpace: 'nowrap',
                      backgroundColor: colors.techBg,
                      color: colors.primaryText
                    }}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '8px'
              }}>

                <ProjectLot
                  repos={city.repos}
                  repoName={lots[project.title].repoName}
                  park={lots[project.title].park}
                  seed={project.title}
                />

                <div style={{ flex: 1 }}></div>

                {project.GitHub && (
                  <a
                    href={project.GitHub}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} source code on GitHub`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      whiteSpace: 'nowrap',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      transition: 'all 0.3s ease',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: colors.primaryText,
                      width: '36px',
                      height: '36px',
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    {...hoverStyleHandlers(
                      { backgroundColor: colors.accentHover },
                      { backgroundColor: 'transparent' }
                    )}
                  >
                    <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                      <GitHubIcon size={16} />
                    </span>
                  </a>
                )}

                {project.LiveDemo && (
                  <a
                    href={project.LiveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={project.LiveDemoLabel ?? `${project.title} live demo`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      whiteSpace: 'nowrap',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      transition: 'all 0.3s ease',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: colors.primaryText,
                      width: '36px',
                      height: '36px',
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    {...hoverStyleHandlers(
                      { backgroundColor: colors.accentHover },
                      { backgroundColor: 'transparent' }
                    )}
                  >
                    <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                      <ExternalLinkIcon size={16} />
                    </span>
                  </a>
                )}

                {project.Twitter && (
                  <a
                    href={project.Twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} announcement on X`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      whiteSpace: 'nowrap',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      transition: 'all 0.3s ease',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: colors.primaryText,
                      width: '36px',
                      height: '36px',
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    {...hoverStyleHandlers(
                      { backgroundColor: colors.accentHover },
                      { backgroundColor: 'transparent' }
                    )}
                  >
                    <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                      <XIcon size={14} />
                    </span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        </AnimatedContent>
      </div>
    </div>
  );
};

export default Projects;
