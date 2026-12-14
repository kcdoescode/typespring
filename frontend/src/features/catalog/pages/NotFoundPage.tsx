import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="rounded-md border border-[#b9bdc7] bg-white p-8 text-center">
      <h1 className="text-xl font-semibold text-[#1f0104]">Page not found</h1>
      <p className="mt-2 text-sm text-[#1f0104]/75">
        The requested TypeSpring page does not exist.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex items-center rounded-md bg-[#ea940c] px-4 py-2 text-sm font-medium text-white hover:bg-[#ea940c]/90"
      >
        Back to Tracks
      </Link>
    </div>
  )
}
