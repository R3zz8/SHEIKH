'use client';

import { motion } from 'framer-motion';
import { Shield, Zap, Gem, Users, TrendingUp, Lock } from 'lucide-react';
import Image from 'next/image';

const teamMembers = [
  { name: 'John Doe', role: 'Founder & CEO', image: '/team/john-doe.jpg' },
  { name: 'Jane Smith', role: 'Lead Blockchain Developer', image: '/team/jane-smith.jpg' },
  { name: 'Peter Jones', role: 'Chief Security Officer', image: '/team/peter-jones.jpg' },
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

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-6 py-16">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Title */}
          <motion.h1
            className="text-5xl md:text-7xl font-bold text-foreground mb-4 tracking-tight"
            variants={itemVariants}
          >
            About Crypto Vault
          </motion.h1>

          {/* Subtitle */}
          <motion.div
            className="mb-12"
            variants={itemVariants}
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-card rounded-full border border-border">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                Your Trusted Partner in Digital Asset Investment
              </h2>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div
            className="mb-12 max-w-3xl mx-auto space-y-6"
            variants={itemVariants}
          >
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Crypto Vault was founded with a simple mission: to make cryptocurrency investment secure, accessible, and straightforward for everyone. We believe in the future of digital finance and are dedicated to building the tools and platforms that empower our users to invest with confidence.
            </p>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Our team of experts in blockchain technology, cybersecurity, and financial markets works tirelessly to ensure the highest level of security and performance for our platform.
            </p>
          </motion.div>
        </motion.div>

        {/* Core Values Section */}
        <motion.div
          className="my-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="max-w-5xl mx-auto text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div className="bg-card p-8 rounded-lg text-center border border-border" variants={itemVariants}>
              <div className="mx-auto mb-4 flex items-center justify-center rounded-full bg-primary/10 w-16 h-16">
                <Lock className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Security First</h3>
              <p className="text-muted-foreground text-sm">
                We prioritize the security of your assets with industry-leading practices and technologies.
              </p>
            </motion.div>
            <motion.div className="bg-card p-8 rounded-lg text-center border border-border" variants={itemVariants}>
              <div className="mx-auto mb-4 flex items-center justify-center rounded-full bg-primary/10 w-16 h-16">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">User Empowerment</h3>
              <p className="text-muted-foreground text-sm">
                We provide the tools and insights to help you make informed investment decisions.
              </p>
            </motion.div>
            <motion.div className="bg-card p-8 rounded-lg text-center border border-border" variants={itemVariants}>
              <div className="mx-auto mb-4 flex items-center justify-center rounded-full bg-primary/10 w-16 h-16">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Community Trust</h3>
              <p className="text-muted-foreground text-sm">
                We are committed to transparency and building a trusted relationship with our community.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Team Section */}
        <motion.div
          className="my-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Meet Our Team</h2>
            <p className="text-muted-foreground mt-4">
              The experts dedicated to safeguarding your digital assets.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.name}
                className="group relative text-center"
                whileHover={{ scale: 1.05 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.5 }}
              >
                <div className="relative inline-block">
                  <div
                    className="w-[150px] h-[150px] rounded-full bg-secondary border-2 border-primary/30"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mt-4">{member.name}</h3>
                <p className="text-muted-foreground text-sm">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
