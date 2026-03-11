"use client"

import Script from "next/script"
import { motion } from "framer-motion"

export default function GoogleReviews() {
  return (
    <section className="py-20 bg-gray-50/50">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-4">
            Avis Google
          </h2>
          <div className="w-16 h-1 bg-brand mx-auto rounded-full" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex justify-center"
        >
          <div className="w-full max-w-4xl">
            <Script
              src="https://static.elfsight.com/platform/platform.js"
              strategy="afterInteractive"
            />
            <div className="elfsight-app-TON_WIDGET_ID" data-elfsight-app-lazy />
          </div>
        </motion.div>
      </div>
    </section>
  )
}