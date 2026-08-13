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

  // ================================
  // CHECK ADMIN LOGIN
  // ================================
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
        console.error("AUTH CHECK ERROR:", error);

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

  // ================================
  // LOAD JOBS
  // ================================
  async function loadJobs() {
    setLoadingJobs(true);

    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("LOAD JOBS ERROR:", error);

      setMessage(
        "❌ Jobs load nahi hui: " +
          (error.message || JSON.stringify(error))
      );

      setLoadingJobs(false);
      return;
    }

    setJobs((data || []) as Job[]);
    setLoadingJobs(false);
  }

  // ================================
  // HANDLE FORM CHANGE
  // ================================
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

  // ================================
  // SAVE / UPDATE JOB
  // ================================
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
        console.error("SUPABASE SAVE ERROR:", error);

        setMessage(
          "❌ Job save nahi hui: " +
            (error.message ||
              error.details ||
              error.hint ||
              JSON.stringify(error))
        );

        return;
      }

      setMessage(
        editingId
          ? "✅ Job successfully update ho gayi!"
          : "✅ Job successfully publish ho gayi!"
      );

      setForm(initialFormState);
      setEditingId(null);

      await loadJobs();
    } catch (error) {
      console.error("SAVE JOB ERROR:", error);

      setMessage("❌ Job save karte waqt error aa gaya.");
    } finally {
      setLoading(false);
    }
  }

  // ================================
  // EDIT JOB
  // ================================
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

      status: job.status || "published",
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ================================
  // CANCEL EDIT
  // ================================
  function cancelEdit() {
    setEditingId(null);
    setForm(initialFormState);
    setMessage("");
  }

  // ================================
  // DELETE JOB
  // ================================
  async function deleteJob(id: string) {
    const confirmDelete = window.confirm(
      "Kya aap ye job delete karna chahte hain?"
    );

    if (!confirmDelete) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      window.location.replace("/admin/login");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("DELETE ERROR:", error);

        setMessage(
          "❌ Job delete nahi hui: " +
            (error.message || JSON.stringify(error))
        );

        return;
      }

      setMessage("✅ Job delete ho gayi!");

      if (editingId === id) {
        cancelEdit();
      }

      await loadJobs();
    } catch (error) {
      console.error("DELETE JOB ERROR:", error);
      setMessage("❌ Job delete karte waqt error aa gaya.");
    } finally {
      setLoading(false);
    }
  }

  // ================================
  // LOGOUT
  // ================================
  async function logout() {
    await supabase.auth.signOut();
    window.location.replace("/admin/login");
  }

  // ================================
  // SEARCH
  // ================================
  const filteredJobs = jobs.filter((job) => {
    const text = `
      ${job.title || ""}
      ${job.organization || ""}
      ${job.category || ""}
      ${job.location || ""}
      ${job.state || ""}
      ${job.qualification || ""}
    `.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  const totalJobs = jobs.length;

  const publishedJobs = jobs.filter(
    (job) => job.status === "published"
  ).length;

  const draftJobs = jobs.filter(
    (job) => job.status === "draft"
  ).length;

  // ================================
  // AUTH CHECK SCREEN
  // ================================
  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white border rounded-2xl p-8 text-center shadow-sm">
          <div className="text-4xl mb-4">🔐</div>

          <h1 className="text-xl font-bold text-slate-800">
            Checking Admin Access...
          </h1>

          <p className="text-slate-500 mt-2">
            Please wait
          </p>
        </div>
      </main>
    );
  }

  // ================================
  // ADMIN DASHBOARD
  // ================================
  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-blue-700">
              JobKhojo Admin Dashboard
            </h1>

            <p className="text-slate-500 mt-2">
              Jobs manage aur publish karein
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-lg font-semibold"
          >
            🚪 Logout
          </button>
        </div>

        {/* MESSAGE */}
        {message && (
          <div className="mb-6 p-4 rounded-xl bg-white border shadow-sm">
            {message}
          </div>
        )}

        {/* STATISTICS */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-slate-500 text-sm">
              Total Jobs
            </p>

            <p className="text-3xl font-bold mt-2">
              {totalJobs}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-slate-500 text-sm">
              Published Jobs
            </p>

            <p className="text-3xl font-bold text-green-600 mt-2">
              {publishedJobs}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-slate-500 text-sm">
              Draft Jobs
            </p>

            <p className="text-3xl font-bold text-orange-500 mt-2">
              {draftJobs}
            </p>
          </div>

        </div>

        {/* ADD / EDIT FORM */}
        <form
          onSubmit={saveJob}
          className="bg-white border rounded-2xl p-6 md:p-8 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">

            <h2 className="text-2xl font-bold">
              {editingId
                ? "✏️ Edit Job"
                : "➕ Add New Job"}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold"
              >
                Cancel Edit
              </button>
            )}

          </div>

          <div className="grid md:grid-cols-2 gap-5">

            {/* TITLE */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">
                Job Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Railway Technician Recruitment 2026"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* ORGANIZATION */}
            <div>
              <label className="block font-medium mb-2">
                Organization
              </label>

              <input
                name="organization"
                value={form.organization}
                onChange={handleChange}
                placeholder="Indian Railways"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* QUALIFICATION */}
            <div>
              <label className="block font-medium mb-2">
                Qualification
              </label>

              <input
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                placeholder="10th / ITI"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* LOCATION */}
            <div>
              <label className="block font-medium mb-2">
                Location
              </label>

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="All India"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* CATEGORY */}
            <div>
              <label className="block font-medium mb-2">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">
                  Select Category
                </option>

                <option value="Government Jobs">
                  Government Jobs
                </option>

                <option value="Private Jobs">
                  Private Jobs
                </option>

                <option value="10th Pass Jobs">
                  10th Pass Jobs
                </option>

                <option value="12th Pass Jobs">
                  12th Pass Jobs
                </option>

                <option value="Graduate Jobs">
                  Graduate Jobs
                </option>

                <option value="Diploma Jobs">
                  Diploma Jobs
                </option>

                <option value="Railway Jobs">
                  Railway Jobs
                </option>

                <option value="Banking Jobs">
                  Banking Jobs
                </option>

                <option value="Police / Defence">
                  Police / Defence
                </option>

                <option value="Teaching Jobs">
                  Teaching Jobs
                </option>

                <option value="Work From Home">
                  Work From Home
                </option>
              </select>
            </div>

            {/* STATE */}
            <div>
              <label className="block font-medium mb-2">
                State
              </label>

              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Madhya Pradesh"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* SALARY */}
            <div>
              <label className="block font-medium mb-2">
                Salary
              </label>

              <input
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="As per notification"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* VACANCY */}
            <div>
              <label className="block font-medium mb-2">
                Vacancy Count
              </label>

              <input
                name="vacancy_count"
                type="number"
                min="0"
                value={form.vacancy_count}
                onChange={handleChange}
                placeholder="100"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* STATUS */}
            <div>
              <label className="block font-medium mb-2">
                Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="published">
                  Published
                </option>

                <option value="draft">
                  Draft
                </option>
              </select>
            </div>

            {/* START DATE */}
            <div>
              <label className="block font-medium mb-2">
                Start Date
              </label>

              <input
                name="start_date"
                type="date"
                value={form.start_date}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* LAST DATE */}
            <div>
              <label className="block font-medium mb-2">
                Last Date
              </label>

              <input
                name="last_date"
                type="date"
                value={form.last_date}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* OFFICIAL URL */}
            <div>
              <label className="block font-medium mb-2">
                Official Website
              </label>

              <input
                name="official_url"
                type="url"
                value={form.official_url}
                onChange={handleChange}
                placeholder="https://example.gov.in"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* APPLY URL */}
            <div>
              <label className="block font-medium mb-2">
                Apply URL
              </label>

              <input
                name="apply_url"
                type="url"
                value={form.apply_url}
                onChange={handleChange}
                placeholder="https://example.gov.in/apply"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* SOURCE */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">
                Source
              </label>

              <input
                name="source"
                value={form.source}
                onChange={handleChange}
                placeholder="Official Website"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">
                Job Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                placeholder="Job ki complete information..."
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

          </div>

          {/* SAVE BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-4 rounded-lg font-bold"
          >
            {loading
              ? "Saving..."
              : editingId
              ? "✏️ Update Job"
              : "🚀 Publish Job"}
          </button>

        </form>

        {/* ALL JOBS */}
        <section className="mt-10 bg-white border rounded-2xl p-6 shadow-sm">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>
              <h2 className="text-2xl font-bold">
                📋 All Jobs
              </h2>

              <p className="text-slate-500 text-sm mt-1">
                Published aur draft dono jobs
              </p>
            </div>

            <input
              type="text"
              placeholder="🔎 Search jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg px-4 py-3 w-full md:w-80 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

          {/* LOADING */}
          {loadingJobs ? (
            <div className="text-center py-10 text-slate-500">
              Jobs load ho rahi hain...
            </div>

          ) : filteredJobs.length === 0 ? (

            <div className="text-center py-10 text-slate-500">
              Koi job nahi mili.
            </div>

          ) : (

            <div className="overflow-x-auto mt-6">

              <table className="w-full text-sm">

                <thead className="bg-slate-50">

                  <tr>
                    <th className="text-left p-4">
                      Job
                    </th>

                    <th className="text-left p-4">
                      Organization
                    </th>

                    <th className="text-left p-4">
                      Category
                    </th>

                    <th className="text-left p-4">
                      Location
                    </th>

                    <th className="text-left p-4">
                      Status
                    </th>

                    <th className="text-left p-4">
                      Actions
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {filteredJobs.map((job) => (
                    <tr
                      key={job.id}
                      className="border-t hover:bg-slate-50"
                    >

                      <td className="p-4 font-semibold">
                        {job.title}
                      </td>

                      <td className="p-4">
                        {job.organization || "-"}
                      </td>

                      <td className="p-4">
                        {job.category || "-"}
                      </td>

                      <td className="p-4">
                        {job.location || "-"}
                      </td>

                      <td className="p-4">

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            job.status === "published"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {job.status || "unknown"}
                        </span>

                      </td>

                      <td className="p-4 whitespace-nowrap">

                        <button
                          type="button"
                          onClick={() => handleEdit(job)}
                          className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg font-semibold hover:bg-blue-200 mr-2"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteJob(job.id)}
                          disabled={loading}
                          className="bg-red-100 text-red-700 px-3 py-2 rounded-lg font-semibold hover:bg-red-200 disabled:opacity-50"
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