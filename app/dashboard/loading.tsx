// Skeleton na lumalabas habang naglo-load ang dashboard (shimmer effect).
const shimmer =
  "rounded-2xl bg-[linear-gradient(90deg,#171717_25%,#262626_50%,#171717_75%)] bg-[length:200%_100%] animate-shimmer";

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-8" aria-busy="true" aria-label="Loading">
      <div className={`${shimmer} h-24`} />
      <div className={`${shimmer} h-44`} />
      <div className="grid gap-4 md:grid-cols-3">
        <div className={`${shimmer} h-24`} />
        <div className={`${shimmer} h-24`} />
        <div className={`${shimmer} h-24`} />
      </div>
      <div className={`${shimmer} h-64`} />
    </div>
  );
}