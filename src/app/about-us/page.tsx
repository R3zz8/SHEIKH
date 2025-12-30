'use client';

import { motion } from 'framer-motion';
import { Mail, Sparkles, Code, Database, Palette } from 'lucide-react';
import Image from 'next/image';

const skills = [
  { name: 'Next.js', icon: Code, color: 'from-blue-500 to-cyan-500' },
  { name: 'React', icon: Code, color: 'from-cyan-400 to-blue-500' },
  { name: 'Tailwind CSS', icon: Palette, color: 'from-teal-400 to-cyan-500' },
  { name: 'Node.js', color: 'from-green-500 to-emerald-500' },
  { name: 'Prisma', icon: Database, color: 'from-purple-500 to-pink-500' },
  { name: 'PostgreSQL', icon: Database, color: 'from-blue-600 to-indigo-600' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  },
};

const imageVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  },
};

export default function AboutUsPage() {
  const handleContact = () => {
    window.location.href = 'mailto:reza@example.com?subject=Project Inquiry&body=Hello Reza, I would like to discuss a project with you.';
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-6 py-16">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Profile Image */}
          <motion.div
            className="mb-12"
            variants={imageVariants}
          >
            <div className="relative inline-block">
              <div className="relative">
                <Image
                  src="/Reza.jpg"
                  alt="Reza Dehghani - Full-Stack Web Developer"
                  width={280}
                  height={280}
                  className="rounded-2xl shadow-2xl shadow-primary/20 border-2 border-primary/30 object-cover"
                  priority
                />
              </div>
            </div>
          </motion.div>

          {/* Name */}
          <motion.h1
            className="text-5xl md:text-7xl font-bold text-foreground mb-4 tracking-tight"
            variants={itemVariants}
          >
            REZA DEHGHANI
            </motion.h1>

          {/* Title */}
          <motion.div
            className="mb-8"
            variants={itemVariants}
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-card rounded-full border border-border">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                Full-Stack Next.js Web Designer & Exporter
              </h2>
            </div>
          </motion.div>

          {/* Skills Section */}
          <motion.div
            className="mb-12"
            variants={itemVariants}
          >
            <div className="flex flex-wrap justify-center gap-3">
              {skills.map((skill, index) => (
                <motion.div
                  key={skill.name}
                  className="group relative"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.5 }}
                >
                  <div className="px-4 py-2 bg-card border border-border rounded-lg hover:border-primary/50 transition-all duration-300 group-hover:bg-secondary">
                    <div className="flex items-center gap-2">
                      {skill.icon && <skill.icon className="w-4 h-4 text-primary" />}
                      <span className="text-foreground font-medium text-sm">{skill.name}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Description */}
          <motion.div
            className="mb-12 max-w-3xl mx-auto space-y-6"
            variants={itemVariants}
          >
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              As a company engaged in both ecommerce website development and export sales, we possess deep insights into our client&apos;s requirements.
            </p>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              I am a full-stack web designer and exporter who not only builds conversion-focused ecommerce platforms but also understands how to drive real business results through design.
            </p>
          </motion.div>

          {/* CTA Button */}
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <button
              onClick={handleContact}
              className="group relative inline-flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-lg rounded-xl shadow-2xl shadow-primary/20 hover:shadow-primary/30 transition-all duration-300 transform hover:-translate-y-1"
            >
              <Mail className="w-5 h-5" />
              <span>Contact Me</span>
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
