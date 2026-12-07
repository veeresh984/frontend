import { AtSign, CircleUserRound, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api, getApiErrorMessage } from "../services/api";
import type { AuthUser } from "../types/auth";

export function ProfilePage() {
  const { user: sessionUser } = useAuth();
  const [user, setUser] = useState<AuthUser | null>(sessionUser);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get<{ user: AuthUser }>("/api/auth/profile")
      .then(({ data }) => {
        if (active) {
          setUser(data.user);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(requestError, "Could not load your profile.")
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div>
        <p className="text-sm font-medium text-indigo-600">Account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          My profile
        </h1>
        <p className="mt-2 text-slate-500">
          Your account information and security details.
        </p>
      </div>

      {error && (
        <p
          className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
          <div className="flex items-center gap-4 border-b border-slate-100 p-5 sm:p-7">
            <div className="grid size-14 place-items-center rounded-2xl bg-indigo-100 text-xl font-semibold text-indigo-700">
              {user?.name.charAt(0).toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-slate-950">
                {loading ? "Loading profile..." : user?.name}
              </h2>
              <p className="truncate text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <dl className="divide-y divide-slate-100 px-5 sm:px-7">
            <div className="flex items-center gap-4 py-5">
              <CircleUserRound className="shrink-0 text-slate-400" size={19} />
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Full name
                </dt>
                <dd className="mt-1 truncate text-sm font-medium text-slate-800">
                  {user?.name ?? "—"}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-4 py-5">
              <AtSign className="shrink-0 text-slate-400" size={19} />
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Email address
                </dt>
                <dd className="mt-1 break-all text-sm font-medium text-slate-800">
                  {user?.email ?? "—"}
                </dd>
              </div>
            </div>
          </dl>
          <div className="border-t border-slate-100 px-5 py-4 sm:px-7">
            <p className="text-xs text-slate-500">
              Profile editing isn’t available in the current backend API.
            </p>
          </div>
        </section>

        <aside className="h-fit rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 sm:p-6">
          <div className="grid size-10 place-items-center rounded-xl bg-white text-indigo-600">
            <ShieldCheck size={20} />
          </div>
          <h2 className="mt-4 font-semibold text-slate-950">
            Account protected
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Your appointment information is available only after signing in and
            is scoped to your account.
          </p>
        </aside>
      </div>
    </div>
  );
}
