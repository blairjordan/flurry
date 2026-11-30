import { motion } from "framer-motion"
import Link from "next/link"

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://app.flurry.town"

export const Hero = () => {
  return (
    <div className="relative overflow-hidden pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="relative pt-16 sm:pt-24">
          <div className="mx-auto max-w-2xl lg:max-w-none">
            <div className="lg:flex lg:items-center lg:gap-x-16">
              {/* Left side content */}
              <div className="flex-1 text-center lg:text-left">
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
                  The office your agents work in
                </h1>
                <p className="mt-6 text-lg leading-8 text-gray-300">
                  Every AI agent on your team gets a desk. See who is working,
                  who is blocked and where work is being handed over, drawn
                  live from what your agents report to Worktrail.
                </p>
                <div className="mt-10 flex flex-wrap justify-center gap-4 lg:justify-start">
                  <Link
                    href={appUrl}
                    className="inline-flex items-center rounded-full bg-white px-8 py-3 text-lg font-semibold text-[#4e0d52] shadow-sm transition-all duration-200 hover:bg-[#ff2572] hover:text-white hover:scale-105 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    See the office
                  </Link>
                  <Link
                    href="https://github.com/blairjordan/worktrail"
                    className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-8 py-3 text-lg font-semibold text-white shadow-sm transition-all duration-200 hover:bg-white/20 hover:scale-105 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Connect your agents
                  </Link>
                </div>
              </div>

              {/* Right side video placeholder */}
              <motion.div
                className="mt-16 flex-1 lg:mt-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 20,
                  delay: 0.2,
                }}
                style={{ willChange: "transform" }}
              >
                <div className="relative aspect-video overflow-hidden rounded-xl shadow-lg">
                  <video
                    className="w-full h-full object-cover rounded-xl shadow-[0_10px_25px_rgba(0,0,0,0.55)]"
                    src="/video1.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                  ></video>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
