import { usePortfolio } from "../hooks/usePortfolio";

// A thin bar fixed to the bottom of the screen, like the status bar of a code editor.
export default function StatusBar() {
  const { profile, skills } = usePortfolio();
  const stack = skills.categories[0]?.items.slice(0, 3).join(", ");
  const right = [profile.location, stack, "UTF-8"].filter(Boolean).join("   ·   ");

  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-40 flex h-7 items-center justify-between gap-6 border-t border-white/10 bg-[#0a0a0a]/90 px-(--page-pad) font-mono text-[0.7rem] text-neutral-400 backdrop-blur-md"
    >
      <p className="flex min-w-0 items-center gap-2">
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
        <span className="truncate">
          Open to roles{profile.workRights ? ` · ${profile.workRights}` : ""}
        </span>
      </p>
      <p aria-hidden className="hidden shrink-0 whitespace-pre sm:block">{right}</p>
    </div>
  );
}
