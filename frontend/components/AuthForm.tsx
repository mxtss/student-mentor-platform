
"use client";
import { useState } from "react";
import { supabase } from "@/lib/client";

export default function AuthForm({ onSignedIn }: { onSignedIn: () => Promise<void> }) {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [fullName, setFullName] = useState("");
  const [expertise, setExpertise] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [profileLink, setProfileLink] = useState("");
  const [motivation, setMotivation] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote("");

    try {
      const { data, error } = signup
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                role,
                full_name: role === "mentor" ? fullName : null,
                application_details: role === "mentor"
                  ? JSON.stringify({
                      expertise,
                      experience,
                      education,
                      profileLink,
                      motivation,
                    })
                  : null,
              },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;

      if (data.session) {
        await onSignedIn();
      } else {
        setNote("Check your email to confirm your account, then sign in.");
      }
    } catch (err) {
      setNote((err as Error).message);
    }

    setBusy(false);
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-center gap-8 bg-slate-900 p-14 text-white lg:flex">
        <h1 className="max-w-md text-4xl font-bold leading-tight">
          Learn to code with your mentor beside you.
        </h1>
        <pre className="rounded-lg border border-slate-700 bg-slate-950 p-5 text-sm leading-7">
          <span className="text-slate-400"># Mentor: what if the list is empty?</span>{"\n"}
          {"def average(scores):\n    if not scores:\n        return 0\n    return sum(scores) / len(scores)"}
        </pre>
        <p className="text-slate-300">
          A shared editor, chat and video in one private room.
        </p>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <h2 className="text-2xl font-bold">
            {signup ? "Create your account" : "Sign in to Mentor Room"}
          </h2>

          {note && (
            <p role="alert" className="rounded bg-amber-100 p-3 text-sm text-amber-900">
              {note}
            </p>
          )}

          <label className="block text-sm font-medium">
            Email
            <input
              className="field mt-1"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              className="field mt-1"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {signup && (
            <>
              <label className="block text-sm font-medium">
                I am a
                <select
                  className="field mt-1"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="student">Student</option>
                  <option value="mentor">Mentor</option>
                </select>
              </label>

              {role === "mentor" && (
                <div className="space-y-3 rounded-lg border border-slate-200 p-4">
                  <h3 className="font-semibold">Mentor application</h3>
                  <p className="text-xs text-slate-500">
                    Your application will be reviewed before you can create sessions.
                  </p>

                  <label className="block text-sm font-medium">
                    Full name
                    <input
                      className="field mt-1"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      maxLength={120}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Area of expertise
                    <input
                      className="field mt-1"
                      required
                      placeholder="e.g. Python, React, Data Science"
                      value={expertise}
                      onChange={(e) => setExpertise(e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Years of experience
                    <input
                      className="field mt-1"
                      required
                      type="number"
                      min="0"
                      max="60"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Education / qualifications
                    <textarea
                      className="field mt-1"
                      required
                      rows={2}
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    LinkedIn / GitHub profile (optional)
                    <input
                      className="field mt-1"
                      type="url"
                      placeholder="https://..."
                      value={profileLink}
                      onChange={(e) => setProfileLink(e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Why do you want to become a mentor?
                    <textarea
                      className="field mt-1"
                      required
                      rows={3}
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                    />
                  </label>
                </div>
              )}
            </>
          )}

          <button className="btn w-full" disabled={busy}>
            {busy ? "Please wait" : signup ? "Create account" : "Sign in"}
          </button>

          <button
            type="button"
            className="text-sm text-indigo-700 underline"
            onClick={() => {
              setSignup(!signup);
              setNote("");
            }}
          >
            {signup ? "I already have an account" : "Create a new account"}
          </button>
        </form>
      </section>
    </main>
  );
}
