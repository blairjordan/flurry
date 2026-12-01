import Image from "next/image"
import Link from "next/link"

export const Footer = () => {
  return (
    <footer className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="flex flex-col-reverse md:grid md:grid-cols-2 gap-8">
          {/* Left side - Logo and Copyright */}
          <div className="flex flex-col gap-6">
            <Image
              src="/logo.png"
              alt="Flurry Logo"
              width={48}
              height={48}
              className="h-12 w-12"
            />
            <div className="flex flex-col gap-4">
              <p className="text-sm leading-5 text-gray-500">
                &copy; {new Date().getFullYear()} Flurry. All rights reserved.
              </p>
            </div>
          </div>

          {/* Right side - Product Links */}
          <div className="flex flex-col items-start md:items-end gap-6 md:gap-4">
            <div className="flex flex-col items-start md:items-end gap-2">
              <Link
                href="https://github.com/blairjordan/worktrail"
                className="text-sm leading-5 text-gray-500 hover:text-gray-900"
              >
                Worktrail
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
