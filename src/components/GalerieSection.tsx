import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
// Import main images directly
import projetOlembeImg from "@/assets/projet-olembe-main.jpeg";
import projetFotoImg from "@/assets/projet-foto-main.jpeg";
import projetDzonImg from "@/assets/projet-dzon-main.jpeg";

const GalerieSection = () => {
  const [projects, setProjects] = useState([
    { slug: 'foto', name: 'Villa Duplex — Foto', img: projetFotoImg },
    { slug: 'dzon', name: 'Villa Duplex — Dzong', img: projetDzonImg },
    { slug: 'olembe', name: 'Imameau R+4 — Olembe', img: projetOlembeImg },
  ]);
  
  useEffect(() => {
    // Images are already loaded from direct imports
  }, []);

  if (projects.length === 0) return <div className="text-center py-20">Loading projects...</div>;
  return (
    <section id="galerie" className="section-padding py-20 bg-background/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="font-heading font-black text-4xl md:text-5xl lg:text-6xl text-foreground mb-6">
            Nos Projets
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Découvrez notre portfolio de réalisations exceptionnelles
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group cursor-pointer"
            >
              <Link to={`/galerie?project=${project.slug}`} className="block">
                <div className="relative rounded-2xl overflow-hidden bg-muted h-64 lg:h-80 group-hover:scale-[1.02] transition-all duration-500">
                  <img 
                    src={project.img} 
                    alt={project.name}
                    className="w-full h-full object-cover group-hover:brightness-110 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="font-heading font-bold text-2xl text-white drop-shadow-lg">
                      {project.name}
                    </h3>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GalerieSection;
