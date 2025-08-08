'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 18 } },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function HomeContent({ bannerBlock, firstGridGroup, remainingGridGroups }) {
  const bannerImage = bannerBlock?.items?.[0]?.image || '';
  const bannerAlt = bannerBlock?.metadata?.alt?.en || 'Main Banner';
  const bannerBg = bannerBlock?.metadata?.backgroundColor || '#f3f4f6';

  return (
    <main className="flex flex-col items-center bg-gradient-to-b from-gray-50 to-gray-100 pt-[64px]">
      {/* Banner */}
      <div className="relative w-full max-w-[1400px] h-[520px] overflow-visible z-0">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative w-full h-full rounded-xl shadow-[0_10px_35px_rgba(0,0,0,0.12)]"
          style={{ backgroundColor: bannerBg }}
        >
          {Boolean(bannerImage) && (
            <Image
              src={bannerImage}
              alt={bannerAlt}
              fill
              className="object-cover object-top rounded-xl"
              priority
            />
          )}

          {/* Subtle vignette */}
          <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-black/5 via-transparent to-black/10" />

          {/* Bottom gradient to help floating grid pop */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-gray-100 rounded-b-xl z-[5]" />

          {/* Floating Grid: first grid group */}
          {firstGridGroup && (
            <div className="absolute bottom-[-170px] left-0 w-full flex justify-center z-10">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-[1400px] px-4"
              >
                {firstGridGroup.blocks.map((block, blockIdx) => (
                  <motion.div
                    key={block.id || blockIdx}
                    variants={cardVariants}
                    whileHover={{ y: -4 }}
                    className="bg-white/90 backdrop-blur rounded-xl shadow-lg overflow-hidden border border-gray-200"
                  >
                    <div className="px-4 pt-4 pb-2 font-semibold text-lg text-gray-800">
                      {block.title?.en || 'Title'}
                    </div>
                    <div className="grid grid-cols-2 gap-2 p-4">
                      {(block.items || []).slice(0, 4).map((item, idx) => (
                        <a
                          key={idx}
                          href={item.href || '#'}
                          className="relative w-full h-[110px] rounded-lg overflow-hidden group"
                        >
                          {item?.image && (
                            <Image
                              src={item.image}
                              alt={item.alt || `Grid item ${idx + 1}`}
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                          <div className="absolute inset-0 ring-1 ring-inset ring-black/5" />
                        </a>
                      ))}
                    </div>
                    <div className="px-4 pb-4">
                      <a
                        href={block.cta_link || '#'}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        See all deals
                      </a>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom Spacer to prevent overlap */}
      {firstGridGroup && <div className="h-[210px]" />}

      {/* Remaining grid groups rendered as sections below */}
      {remainingGridGroups.map((group, groupIdx) => (
        <motion.section
          key={group.prefix}
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ delay: Math.min(groupIdx * 0.05, 0.2) }}
          className="w-full flex justify-center py-8"
        >
          <div className="w-full max-w-[1400px] px-4">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {group.blocks.map((block, idx) => (
                <motion.div
                  key={block.id || `${group.prefix}-${idx}`}
                  variants={cardVariants}
                  whileHover={{ y: -3 }}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-gray-200"
                >
                  <div className="px-4 pt-4 pb-2 font-semibold text-lg text-gray-800">
                    {block.title?.en || 'Title'}
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-4">
                    {(block.items || []).slice(0, 4).map((item, itemIdx) => (
                      <a
                        key={itemIdx}
                        href={item.href || '#'}
                        className="relative w-full h-[110px] rounded-lg overflow-hidden group"
                      >
                        {item?.image && (
                          <Image
                            src={item.image}
                            alt={item.alt || `Grid item ${itemIdx + 1}`}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 ring-1 ring-inset ring-black/5" />
                      </a>
                    ))}
                  </div>
                  <div className="px-4 pb-4">
                    <a
                      href={block.cta_link || '#'}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      See all deals
                    </a>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.section>
      ))}
    </main>
  );
}

