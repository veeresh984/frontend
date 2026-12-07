import { ArrowUpRight, CalendarCheck2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Brand } from "./Brand";

export function AuthLayout({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(400px,0.9fr)]">
      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
        <Brand />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold text-indigo-600">
              Welcome to Slotly
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-7 text-slate-500">
              {description}
            </p>
          </div>
          {children}
          <div className="mt-7 text-sm text-slate-500">{footer}</div>
        </div>
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Slotly. Your time, well managed.
        </p>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-36 -top-32 size-[520px] rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="absolute -bottom-36 -left-32 size-[460px] rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative z-10">
          <Brand light />
        </div>
        <div className="relative z-10 max-w-xl">
          <div className="mb-6 grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/10 text-indigo-200">
            <CalendarCheck2 size={26} />
          </div>
          <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            A calmer way to plan the moments that matter.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
            Find a time that works, keep your plans organized, and make every
            appointment easier to manage.
          </p>
          <div className="mt-9 grid gap-4 text-sm text-slate-200 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-indigo-300" size={19} />
              Secure personal bookings
            </div>
            <div className="flex items-center gap-3">
              <ArrowUpRight className="text-indigo-300" size={19} />
              Simple, clear scheduling
            </div>
          </div>
        </div>
        <p className="relative z-10 text-sm text-slate-400">
          Thoughtful scheduling, without the back and forth.
        </p>
      </aside>
    </main>
  );
}
