import Link from "next/link";

export default function NobodyHere() {
  return (
    <div className="m-narrow">
      <h1>Nobody here by that name</h1>
      <p className="m-soft mt-2">The page may have moved to another @handle, or been taken down. <Link href="/leaderboard" className="m-link">See who is on the leaderboard</Link></p>
    </div>
  );
}
