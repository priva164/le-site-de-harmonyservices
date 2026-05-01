import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import Lightbox from '../components/Lightbox';

const Galerie = () => {
  const [searchParams] = useSearchParams();
  const projectSlug = searchParams.get('project');
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxInitialIndex, setLightboxInitialIndex] = useState(0);

  useEffect(() => {
    const loadAllProjects = async () => {
      const imageModules = import.meta.glob('../assets/project/**/*.{png,jpg,jpeg,mp4}', { eager: false, import: 'default' });
      const txtModules = import.meta.glob('../assets/project/**/*.txt', { eager: false, import: 'default' });
      
      // Get all unique folders
      const allKeys = [...Object.keys(imageModules), ...Object.keys(txtModules)];
      const folders = [...new Set(allKeys.map(key => {
        const match = key.match(/project\/([^\/]+)/);
        return match ? match[1] : null;
      }).filter(Boolean))];

      const folderNames = {
        'plans': 'Bureau d\'Études & Conceptions',
        'Projet-Odza R+3  avec Terrasse': 'Résidence Panoramique R+3 — Odza',
        'projet bonabery': 'Immeuble R+3 — Bonabéri',
        'projet dzon': 'Villa Duplex avec Dépendance — Dzong',
        'projet foto': 'Villa Duplex — Foto',
        'projet meyo': 'Villa R+1 avec Sous-sol — Meyo',
        'projet olembe': 'Imameau R+4 — Olembe'
      };

      const projectData = await Promise.all(
        folders.map(async (folder) => {
          const imageKeys = Object.keys(imageModules).filter(key => key.includes(folder));
          const txtKey = Object.keys(txtModules).find(key => key.includes(folder));

          let projectName = folderNames[folder] || folder.replace('projet ', '').replace(/[-]/g, ' ').trim().replace(/\b\w/g, l => l.toUpperCase());
          let description = '';
          let status = 'En cours';
          let location = '';

          if (txtKey) {
            const txtMod = await txtModules[txtKey]();
            const content = txtMod.default || '';
            const lines = content.split('\n');
            projectName = lines[0].trim();
            const locMatch = content.match(/Localisation\s*:\s*(.+)/i);
            location = locMatch ? locMatch[1].trim() : '';
            // Check for Terminer or terminé anywhere in content for finished projects
            const normalizedContent = content.toLowerCase().replace(/\s/g, '');
            if (normalizedContent.includes('terminer') || normalizedContent.includes('terminé')) {
              status = 'Terminé';
            } else {
              status = 'En cours';
            }
            // Extract description - only keep the Description line
            const descLine = lines.find(l => l.toLowerCase().includes('description'));
            description = descLine ? descLine.replace(/^description\s*:\s*/i, '') : '';
          }

          // Sort images numeric - handle special names like "1(image principal)"
          const sortedImageKeys = imageKeys.sort((a, b) => {
            const numA = parseInt(a.match(/(\d+)/)?.[1] || '0');
            const numB = parseInt(b.match(/(\d+)/)?.[1] || '0');
            return numA - numB;
          });

          const images = await Promise.all(
            sortedImageKeys.slice(0, 36).map(async (key) => {
              try {
                const mod = await imageModules[key]();
                return (mod as any).default || mod;
              } catch {
                console.warn(`Failed to load ${key}`);
                return null;
              }
            })
          );

          const mainImg = images.find(img => img && img !== '') || images[0] || null;

          return {
            slug: folder.toLowerCase().replace(/[^a-z]/g, ''),
            name: projectName,
            mainImg,
            images: images.filter(img => img),
            status,
            location,
            description,
            folder
          };
        })
      );

      setProjects(projectData);
      setLoading(false);
    };
    loadAllProjects();
  }, []);

  const currentProject = projects.find(p => p.slug.includes(projectSlug)) || null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-background">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-[#1E40AF]/30 border-t-[#1E40AF] rounded-full"
          />
        </div>
        <Lightbox 
          isOpen={lightboxOpen} 
          images={lightboxImages} 
          initialIndex={lightboxInitialIndex}
          onClose={() => setLightboxOpen(false)}
        />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] pt-24 pb-20">
        <div className="container mx-auto px-4 lg:px-8">
          <header className="text-center mb-20">
            <Link 
              to="/" 
              className="group inline-flex items-center gap-2 text-[#1E40AF] hover:text-[#1E3A8A] font-medium text-lg transition-colors mb-8 underline decoration-2 underline-offset-8"
            >
              ← Retour à l'accueil
              <motion.span 
                className="w-4 h-4 rounded-full bg-[#1E40AF] -translate-x-1 group-hover:translate-x-0 transition-transform"
                initial={{ x: 0 }}
                animate={{ x: 8 }}
              />
            </Link>
            <h1 className="font-heading font-normal text-4xl lg:text-5xl text-[#1E40AF] mb-6">
              Nos Réalisations
            </h1>
            {!currentProject && (
              <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
                Toutes nos réalisations de A à Z avec tous les plans, rendus et avancées de chantier.
              </p>
            )}
          </header>

          {currentProject ? (
            <article className="max-w-7xl mx-auto">
              <header className="mb-16 text-left">
                <h2 className="font-heading font-normal text-3xl lg:text-4xl text-foreground mb-4">
                  {currentProject.name}
                </h2>
                <div className="flex gap-4 mb-8 text-sm">
                  <span className="px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium">
                    {currentProject.location}
                  </span>
                  <span className={`px-4 py-2 rounded-lg font-medium ${
                    currentProject.status === 'Terminé' 
                      ? 'bg-green-100 text-green-800 border border-green-200' 
                      : 'bg-orange-100 text-orange-800 border border-orange-200'
                  }`}>
                    {currentProject.status}
                  </span>
                </div>
                {currentProject.description && (
                  <div className="prose prose-lg max-w-none bg-card/50 backdrop-blur-sm p-8 rounded-2xl border border-border/50 text-muted-foreground mb-8">
                    <p>{currentProject.description}</p>
                  </div>
                )}
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
                {currentProject.images.map((imgSrc, i) => (
                  <motion.div 
                    key={i}
                    className="group relative cursor-zoom-in"
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxImages(currentProject.images);
                      setLightboxInitialIndex(i);
                      setLightboxOpen(true);
                    }}
                  >
                    <div className="relative overflow-hidden rounded-2xl aspect-square lg:aspect-video shadow-lg hover:shadow-xl transition-all duration-500 bg-muted">
                      <img 
                        src={imgSrc}
                        alt={`Photo ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-black/15 flex items-center justify-center pointer-events-none z-20">
                        <span className="text-4xl lg:text-6xl font-black text-white/25 drop-shadow-2xl tracking-widest">HS</span>
                      </div>
                    </div>
                    <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 bg-card text-center px-6 py-3 rounded-2xl shadow-lg border border-border/50 z-30 bg-opacity-95 backdrop-blur-sm">
                      <span className="font-medium text-muted-foreground text-sm">Photo {i + 1}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </article>
          ) : (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {projects.map((project, index) => (
                <motion.article 
                  key={project.slug}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/galerie?project=${project.slug}`} className="group block">
                    <div className="relative overflow-hidden rounded-3xl aspect-[4/3] shadow-2xl hover:shadow-3xl transition-all duration-700 hover:-translate-y-4 bg-gradient-to-br from-card/50 to-muted/50">
                      {project.mainImg && project.mainImg.toString().endsWith('.mp4') ? (
                        <video 
                          src={project.mainImg}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                          muted
                          autoPlay
                          loop
                          playsInline
                        />
                      ) : (
                        <img 
                          src={project.mainImg || '/placeholder.svg'}
                          alt={project.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none z-20">
                        <span className="text-6xl font-black text-white/25 drop-shadow-4xl tracking-widest rotate-[-5deg]">HS</span>
                      </div>
                    </div>
                    <div className="mt-8 p-8 bg-card rounded-3xl shadow-xl border border-border/50 hover:shadow-2xl transition-all duration-500">
                      <h3 className="font-heading font-normal text-xl lg:text-2xl text-foreground mb-4 leading-tight">
                        {project.name}
                      </h3>
                      <div className="flex gap-4 mb-6 text-sm">
                        <span className="px-4 py-2 bg-muted text-muted-foreground rounded-xl font-medium">
                          {project.location}
                        </span>
                        <span className={`px-4 py-2 rounded-xl font-medium ${
                          project.status === 'Terminé' 
                            ? 'bg-green-100 text-green-800 border border-green-200/50' 
                            : 'bg-orange-100 text-orange-800 border border-orange-200/50'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                      <p className="text-[#1E40AF] text-sm mb-6 leading-relaxed">
                        {project.description || <span className="italic">{project.folder}</span>}
                      </p>
                      <p className="text-muted-foreground text-xs mb-4">
                        {project.images.length} photo{project.images.length !== 1 ? 's' : ''}
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="text-[#1E40AF] font-medium text-lg hover:text-[#1E3A8A] transition-colors group-hover:translate-x-2">
                          Voir le projet
                        </span>
                        <motion.div 
                          className="w-6 h-6 border-2 border-[#1E40AF] rounded-full flex items-center justify-center bg-[#1E40AF] text-white text-xs font-bold"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          →
                        </motion.div>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Galerie;
