import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { PERSONALITY_AVATARS } from '../constants/avatars'

export default function PersonalitySection() {
  return (
    <section className="bg-[#F7F7F2] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full border-2 border-[#171717] bg-white px-4 py-1 text-xs font-extrabold uppercase">
            12 Characters &amp; Themes
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-5xl">
            Productivity, your way.
          </h2>
          <p className="mt-3 text-base font-medium text-[#525252]">
            Personalize your PlanIt profile with a playful character that fits
            your style, and switch between Light, Dark, or System themes anytime.
          </p>
        </motion.div>

        {/* Playful Horizontal Avatar Arrangement */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          {PERSONALITY_AVATARS.map((av, idx) => (
            <motion.div
              key={av.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.03 }}
              whileHover={{ y: -6, scale: 1.06, rotate: idx % 2 === 0 ? -3 : 3 }}
              className={`flex w-28 flex-col items-center rounded-2xl border-2 border-[#171717] bg-white p-3 text-center shadow-[0_4px_0_#171717] cursor-default sm:w-32`}
            >
              <div
                className={`mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#171717] ${av.pastelBg}`}
              >
                <span className="text-2xl">{av.emoji}</span>
              </div>
              <p className="text-xs font-extrabold text-[#171717]">{av.name}</p>
              <p className="mt-0.5 text-[10px] font-medium text-[#737373]">
                {av.character}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/profile"
            className="inline-flex items-center rounded-full border-2 border-[#171717] bg-[#FDE047] px-6 py-2.5 text-xs font-extrabold text-[#171717] shadow-[0_4px_0_#171717] transition hover:bg-white"
          >
            Customize Your Profile
          </Link>
        </div>
      </div>
    </section>
  )
}
