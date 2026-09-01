"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Job = {
  id: string;
  title: string;
  organization: string | null;
  qualification: string | null;
  location: string | null;
  category: string | null;
  state: string | null;
  salary: string | null;
  vacancy_count: number | null;
  start_date: string | null;
  last_date: string | null;
  official_url: string | null;
  apply_url: string | null;
  description: string | null;
  source: string | null;
  status: string | null;
  created_at: string;
};

type FormState = {
  title: string;
  organization: string;
  qualification: string;
  location: string;
  category: string;
  state: string;
  salary: string;
  vacancy_count: string;
  start_date: string;
  last_date: string;
  official_url: string;
  apply_url: string;
  description: string;
  source: string;
  status: string;
};

const initialFormState: FormState = {
  title: "",
  organization: "",
  qualification: "",
  location: "",
  category: "",
  state: "",
  salary: "",
  vacancy_count: "",
  start_date: "",
  last_date: "",
  official_url: "",
  apply_url: "",
  description: "",
  source: "",
  status: "published",
};

export default function AdminPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState<FormState>(initialFormState);

  const [loading, setLoading] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  // =========================
  // CHECK ADMIN LOGIN
  // =========================
  useEffect(() => {
    let mounted = true;

    async function checkAdmin() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (!session) {
          window.location.replace("/admin/login");
          return;
        }

        setCheckingAuth(false);
        await loadJobs();
      } catch (error) {
        console.error("AUTH ERROR:", error);

        if (mounted) {
          setMessage("❌ Admin login check mein problem hui.");
          setCheckingAuth(false);
          setLoadingJobs(false);
        }
      }
    }

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, []);

  // =========================
  // LOAD JOBS
  // =========================
  async function loadJobs() {
    setLoadingJobs(true);

    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("LOAD JOBS ERROR:", error);
      setMessage("❌ Jobs load nahi hui: " + error.message);
      setLoadingJobs(false);
      return;
    }

    setJobs((data || []) as Job[]);
    setLoadingJobs(false);
  }

  // =========================
  // FORM CHANGE
  // =========================
  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // =========================
  // SAVE / UPDATE JOB
  // =========================
  async function saveJob(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim()) {
      setMessage("❌ Job Title zaroori hai.");
      return;
    }

    setLoading(true);
    setMessage("");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setLoading(false);
      window.location.replace("/admin/login");
      return;
    }

    const jobData = {
      title: form.title.trim(),
      organization: form.organization.trim() || null,
      qualification: form.qualification.trim() || null,
      location: form.location.trim() || null,
      category: form.category || null,
      state: form.state.trim() || null,
      salary: form.salary.trim() || null,

      vacancy_count: form.vacancy_count
        ? Number(form.vacancy_count)
        : null,

      start_date: form.start_date || null,
      last_date: form.last_date || null,

      official_url: form.official_url.trim() || null,
      apply_url: form.apply_url.trim() || null,

      description: form.description.trim() || null,
      source: form.source.trim() || null,

      status: form.status || "published",
    };

    try {
      let error = null;

      if (editingId) {
        const result = await supabase
          .from("jobs")
          .update(jobData)
          .eq("id", editingId);

        error = result.error;
      } else {
        const result = await supabase
          .from("jobs")
          .insert(jobData);

        error = result.error;
      }

      if (error) {
        setMessage("❌ Job save nahi hui: " + error.message);
        return;
      }

      setMessage(
        editingId
          ? "✅ Job successfully update ho gayi!"
          : "✅ Job successfully save ho gayi!"
      );

      setForm(initialFormState);
      setEditingId(null);

      await loadJobs();
    } catch (error) {
      console.error(error);
      setMessage("❌ Job save karte waqt error aa gaya.");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // PUBLISH JOB
  // =========================
  async function publishJob(id: string) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      window.location.replace("/admin/login");
      return;
    }

    const confirmPublish = window.confirm(
      "Kya aap is job ko JobKhojo par publish karna chahte hain?"
    );

    if (!confirmPublish) return;

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("jobs")
        .update({
          status: "published",
        })
        .eq("id", id);

      if (error) {
        setMessage("❌ Job publish nahi hui: " + error.message);
        return;
      }

      setMessage("✅ Job successfully publish ho gayi!");
      await loadJobs();
    } catch (error) {
      console.error("PUBLISH ERROR:", error);
      setMessage("❌ Job publish karte waqt error aa gaya.");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // EDIT
  // =========================
  function handleEdit(job: Job) {
    setEditingId(job.id);

    setForm({
      title: job.title || "",
      organization: job.organization || "",
      qualification: job.qualification || "",
      location: job.location || "",
      category: job.category || "",
      state: job.state || "",
      salary: job.salary || "",

      vacancy_count:
        job.vacancy_count !== null
          ? String(job.vacancy_count)
          : "",

      start_date: job.start_date || "",
      last_date: job.last_date || "",

      official_url: job.official_url || "",
      apply_url: job.apply_url || "",

      description: job.description || "",
      source: job.source || "",

      status: job.status || "pending",
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialFormState);
    setMessage("");
  }

  // =========================
  // DELETE
  // =========================
  async function deleteJob(id: string) {
    const confirmDelete = window.confirm(
      "Kya aap ye job delete karna chahte hain?"
    );

    if (!confirmDelete) return;

    setLoading(true);

    try {
      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", id);

      if (error) {
        setMessage("❌ Job delete nahi hui: " + error.message);
        return;
      }

      setMessage("✅ Job delete ho gayi!");

      if (editingId === id) {
        cancelEdit();
      }

      await loadJobs();
    } catch (error) {
      console.error(error);
      setMessage("❌ Delete karte waqt error aa gaya.");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // LOGOUT
  // =========================
  async function logout() {
    await supabase.auth.signOut();
    window.location.replace("/admin/login");
  }

  // =========================
  // COUNTS
  // =========================
  const totalJobs = jobs.length;

  const publishedJobs = jobs.filter(
    (job) => job.status === "published"
  ).length;

  const pendingJobs = jobs.filter(
    (job) => job.status === "pending"
  ).length;

  const draftJobs = jobs.filter(
    (job) => job.status === "draft"
  ).length;

  // =========================
  // SEARCH + FILTER
  // =========================
  const filteredJobs = jobs.filter((job) => {
    if (filter !== "all" && job.status !== filter) {
      return false;
    }

    const text = `
      ${job.title || ""}
      ${job.organization || ""}
      ${job.category || ""}
      ${job.location || ""}
      ${job.state || ""}
      ${job.qualification || ""}
      ${job.source || ""}
    `.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="bg-white border rounded-2xl p-8 shadow-sm text-center">
          <div className="text-4xl mb-4">🔐</div>

          <h1 className="text-xl font-bold">
            Checking Admin Access...
          </h1>

          <p className="text-slate-500 mt-2">
            Please wait
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-blue-700">
              JobKhojo Admin Dashboard
            </h1>

            <p className="text-slate-500 mt-2">
              Automatic jobs review aur publish karein
            </p>
          </div>

          <button
            onClick={logout}
            className="bg-red-600 text-white px-5 py-3 rounded-lg font-semibold"
          >
            🚪 Logout
          </button>
        </div>

        {message && (
          <div className="mb-6 bg-white border p-4 rounded-xl">
            {message}
          </div>
        )}

        {/* STATISTICS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

          <div className="bg-white p-5 rounded-xl border">
            <p className="text-slate-500">Total Jobs</p>
            <p className="text-3xl font-bold">{totalJobs}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border">
            <p className="text-slate-500">Pending</p>
            <p className="text-3xl font-bold text-orange-500">
              {pendingJobs}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border">
            <p className="text-slate-500">Published</p>
            <p className="text-3xl font-bold text-green-600">
              {publishedJobs}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border">
            <p className="text-slate-500">Draft</p>
            <p className="text-3xl font-bold">
              {draftJobs}
            </p>
          </div>

        </div>

        {/* ADD / EDIT FORM */}
        <form
          onSubmit={saveJob}
          className="bg-white border rounded-2xl p-6 mb-10"
        >
          <div className="flex justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {editingId ? "✏️ Edit Job" : "➕ Add New Job"}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-slate-200 px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-5">

            <div className="md:col-span-2">
              <label className="block mb-2 font-medium">
                Job Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            <input
              name="organization"
              value={form.organization}
              onChange={handleChange}
              placeholder="Organization"
              className="border rounded-lg px-4 py-3"
            />

            <input
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
              placeholder="Qualification"
              className="border rounded-lg px-4 py-3"
            />

            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Location"
              className="border rounded-lg px-4 py-3"
            />

            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="Category"
              className="border rounded-lg px-4 py-3"
            />

            <input
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="State"
              className="border rounded-lg px-4 py-3"
            />

            <input
              name="salary"
              value={form.salary}
              onChange={handleChange}
              placeholder="Salary"
              className="border rounded-lg px-4 py-3"
            />

            <input
              type="number"
              name="vacancy_count"
              value={form.vacancy_count}
              onChange={handleChange}
              placeholder="Vacancy Count"
              className="border rounded-lg px-4 py-3"
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="border rounded-lg px-4 py-3"
            >
              <option value="published">Published</option>
              <option value="pending">Pending</option>
              <option value="draft">Draft</option>
            </select>

            <input
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              className="border rounded-lg px-4 py-3"
            />

            <input
              type="date"
              name="last_date"
              value={form.last_date}
              onChange={handleChange}
              className="border rounded-lg px-4 py-3"
            />

            <input
              type="url"
              name="official_url"
              value={form.official_url}
              onChange={handleChange}
              placeholder="Official URL"
              className="border rounded-lg px-4 py-3"
            />

            <input
              type="url"
              name="apply_url"
              value={form.apply_url}
              onChange={handleChange}
              placeholder="Apply URL"
              className="border rounded-lg px-4 py-3"
            />

            <input
              name="source"
              value={form.source}
              onChange={handleChange}
              placeholder="Source"
              className="border rounded-lg px-4 py-3 md:col-span-2"
            />

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Job Description"
              rows={5}
              className="border rounded-lg px-4 py-3 md:col-span-2"
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-blue-600 text-white py-4 rounded-lg font-bold disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : editingId
              ? "✏️ Update Job"
              : "💾 Save Job"}
          </button>
        </form>

        {/* JOB LIST */}
        <section className="bg-white border rounded-2xl p-6">

          <div className="flex flex-col md:flex-row justify-between gap-4 mb-5">
            <div>
              <h2 className="text-2xl font-bold">
                📋 Jobs Review
              </h2>

              <p className="text-slate-500 text-sm">
                Pending jobs check karke publish karein
              </p>
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔎 Search jobs..."
              className="border rounded-lg px-4 py-3"
            />
          </div>

          {/* FILTERS */}
          <div className="flex flex-wrap gap-2 mb-6">

            {["all", "pending", "published", "draft"].map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    filter === item
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item === "all"
                    ? `All (${totalJobs})`
                    : item === "pending"
                    ? `Pending (${pendingJobs})`
                    : item === "published"
                    ? `Published (${publishedJobs})`
                    : `Draft (${draftJobs})`}
                </button>
              )
            )}

          </div>

          {loadingJobs ? (
            <div className="text-center py-10">
              Jobs load ho rahi hain...
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              Koi job nahi mili.
            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full text-sm">

                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-4">Job</th>
                    <th className="text-left p-4">Organization</th>
                    <th className="text-left p-4">Source</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredJobs.map((job) => (
                    <tr
                      key={job.id}
                      className="border-t hover:bg-slate-50"
                    >

                      <td className="p-4">
                        <p className="font-semibold">
                          {job.title}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          {job.location || "-"}
                        </p>
                      </td>

                      <td className="p-4">
                        {job.organization || "-"}
                      </td>

                      <td className="p-4">
                        {job.source || "-"}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            job.status === "published"
                              ? "bg-green-100 text-green-700"
                              : job.status === "pending"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {job.status || "unknown"}
                        </span>
                      </td>

                      <td className="p-4 whitespace-nowrap">

                        {job.status !== "published" && (
                          <button
                            type="button"
                            onClick={() => publishJob(job.id)}
                            disabled={loading}
                            className="bg-green-600 text-white px-3 py-2 rounded-lg font-semibold mr-2 disabled:opacity-50"
                          >
                            ✓ Publish
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleEdit(job)}
                          className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg font-semibold mr-2"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteJob(job.id)}
                          disabled={loading}
                          className="bg-red-100 text-red-700 px-3 py-2 rounded-lg font-semibold disabled:opacity-50"
                        >
                          Delete
                        </button>

                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>

      </div>
    </main>
  );
}