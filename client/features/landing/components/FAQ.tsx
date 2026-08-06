"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    question: "Is HireGenius free to use?",
    answer:
      "Yes. You can use the Free plan with limited AI Resume Builder, ATS Resume Scanner, AI Career Roadmaps and AI Job Matching every month.",
  },
  {
    question: "What does Premium include?",
    answer:
      "Premium unlocks unlimited AI Resume Builder, ATS Resume Scanner, Career Roadmaps, AI Job Matching, Resume Analytics, Priority AI Processing and unlimited applications.",
  },
  {
    question: "Can recruiters contact me through HireGenius?",
    answer:
      "Yes. After you apply for a job, recruiters can review your profile, shortlist you, schedule interviews and notify you through email.",
  },
  {
    question: "Is my resume and personal data secure?",
    answer:
      "Absolutely. Your resumes and personal information are securely stored and are only shared with recruiters when you apply for a job.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-32">
      <div className="mx-auto max-w-4xl px-6">
        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
          <h2 className="text-5xl font-black text-slate-900">
            Frequently Asked Questions
          </h2>

          <p className="mt-6 text-xl text-slate-500">
            Everything you need to know before getting started.
          </p>
        </motion.div>

        {/* FAQ Cards */}

        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: index * 0.1,
              }}
              viewport={{ once: true }}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg"
            >
              <button
                onClick={() => setOpen(open === index ? null : index)}
                className="flex w-full items-center justify-between px-8 py-6 text-left"
              >
                <h3 className="text-lg font-semibold text-slate-900">
                  {faq.question}
                </h3>

                {open === index ? (
                  <Minus className="text-blue-600" size={22} />
                ) : (
                  <Plus className="text-slate-500" size={22} />
                )}
              </button>

              <AnimatePresence>
                {open === index && (
                  <motion.div
                    initial={{
                      height: 0,
                      opacity: 0,
                    }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                    }}
                    transition={{
                      duration: 0.3,
                    }}
                  >
                    <div className="px-8 pb-8 leading-8 text-slate-600">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
