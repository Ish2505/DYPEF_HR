import { motion } from 'framer-motion'

export function FadeInUp({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function SectionHeader({ eyebrow, title, description, align = 'center', light = false }) {
  const alignment = align === 'left' ? 'text-left' : 'text-center mx-auto'
  return (
    <FadeInUp className={`max-w-3xl ${alignment} mb-12`}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full mb-3 ${
            light
              ? 'bg-white/15 text-white border border-white/25'
              : 'bg-[#EEF0FA] text-[#3E4095]'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${light ? 'bg-white' : 'bg-[#DF292E]'}`} />
          {eyebrow}
        </span>
      )}
      <h2
        className={`text-3xl sm:text-4xl font-bold tracking-tight leading-tight ${
          light ? 'text-white' : 'text-slate-900'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base sm:text-lg leading-relaxed ${light ? 'text-slate-200' : 'text-slate-600'}`}>
          {description}
        </p>
      )}
    </FadeInUp>
  )
}
