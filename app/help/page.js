
import Navbar from "../component/Navbar";
import HelpCenter from "./HelpCenter";
import FloatingBackground from "../component/FloatingBackground";

export const metadata = {
  title: "Help Center | TaskFlow",
  description:
    "Practical guides for setting up workspaces, managing projects and tasks, inviting teammates, and using TaskFlow.",
};

export default function HelpPage() {
  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#f7f8fc] text-slate-800">
    
      <div className="hidden shrink-0 lg:block">
       <Navbar/>
      </div>

      <section className="ml-[76px] flex min-w-0 flex-1 flex-col overflow-hidden lg:ml-0">
        <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide sm:px-7 lg:px-9 lg:py-8 mt-20">
    <FloatingBackground />
          <HelpCenter />
        </div>
      </section>
    </main>
  );
}
