
"use client";

import { signOut, useSession } from "next-auth/react";
import { MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

const navigation = [
  {
    name: "Overview",
    href: "/dashboard",
    key: "overview",
    icon: "/sidebar/overview.png",
  },
  {
    name: "Workspaces",
    href: "/workspaces",
    key: "workspaces",
    icon: "/sidebar/workspaces.png",
  },
  {
    name: "My tasks",
    href: "/tasks",
    key: "tasks",
    icon: "/sidebar/tasks.png",
  },
  {
    name: "Team",
    href: "/team",
    key: "team",
    icon: "/sidebar/teams.png",
  },
  {
    name: "Global Chat",
    href: "/chat",
    key: "chat",
    iconComponent: MessageCircle,
  },
  {
    name: "Projects",
    href: "/projects",
    key: "projects",
    icon: "/sidebar/projects.png",
  },
];

const Sidebarmob = ({ active }) => {
  const router = useRouter();

  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/login",
    });
  };

  const userName = session?.user?.name || "User";
  const profileImage =
    session?.user?.avatarUrl ||
    session?.user?.image ||
    null;
  const initials = userName
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex h-dvh w-[76px] shrink-0 flex-col justify-between border-r border-white/10 bg-[#0F172A] px-2 py-4 shadow-xl lg:hidden">

      {/* Top section */}
     <section className="flex min-h-0 flex-1 flex-col scrollbar-hide">
        {/* Logo */}
        <Link
          href="/"
          aria-label="TaskFlow dashboard"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <Image
            src="/icon.png"
            alt="TaskFlow"
            width={42}
            height={42}
            priority
            className="h-10 w-10 rounded-xl object-contain"
          />
        </Link>

        {/* Divider */}
        <div className="mx-2 my-5 h-px bg-white/10" />

       {/* Scrollable Navigation */}
<nav
  aria-label="Main navigation"
  className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
>
  <ul className="flex flex-col items-center gap-3 pb-2">
    {navigation.map((item) => {
      const isActive = active === item.key;
      const Icon = item.iconComponent;

      return (
        <li key={item.key} className="w-full shrink-0">
          <Link
            href={item.href}
            aria-label={item.name}
            aria-current={isActive ? "page" : undefined}
            title={item.name}
            className={`group relative flex h-12 w-full items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              isActive
                ? "bg-blue-500/20 text-white shadow-inner shadow-blue-500/10"
                : "text-slate-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            {isActive && (
              <span className="absolute -left-2 h-7 w-1 rounded-r-full bg-blue-400" />
            )}

            {Icon ? (
              <Icon
                size={21}
                strokeWidth={2}
                className={
                  isActive
                    ? "text-white"
                    : "text-slate-400 group-hover:text-white"
                }
                aria-hidden="true"
              />
            ) : (
              <Image
                src={item.icon}
                alt=""
                width={21}
                height={21}
                className={`h-[21px] w-[21px] object-contain invert ${
                  isActive
                    ? "opacity-100"
                    : "opacity-65 group-hover:opacity-100"
                }`}
              />
            )}
          </Link>
        </li>
      );
    })}
  </ul>
</nav>
      </section>

      {/* Bottom section */}
      <section className="flex flex-col items-center gap-3">

        {/* User profile */}
        <Link
          href="/setting"
          title={userName}
          aria-label="Open profile settings"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:bg-white/10"
        >
          {profileImage ? (
            <Image
              src={profileImage}
              alt="Profile"
              width={38}
              height={38}
              unoptimized
              className="h-[38px] w-[38px] rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
              {initials}
            </div>
          )}
        </Link>

        {/* Divider */}
        <div className="mx-2 h-px w-10 bg-white/10" />

        {/* Sign out */}
        <button
          type="button"
          onClick={handleSignOut}
          title="Sign out"
          aria-label="Sign out"
          className="flex h-12 w-12 items-center justify-center rounded-xl text-slate-400 transition-all duration-200 hover:bg-red-500/15 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 active:scale-95"
        >
          <Image
            src="/sidebar/exit.png"
            alt=""
            width={19}
            height={19}
            className="h-[19px] w-[19px] object-contain invert opacity-75"
          />
        </button>
      </section>
    </aside>
  );
};

export default Sidebarmob;
