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

const initialFormState = {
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
  const [loading, setLoading] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState(initialFormState);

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

  useEffect(() => {
    loadJobs();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function saveJob(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const jobData = {
      title: form.title,
      organization: form.organization || null,
      qualification: form.qualification || null,
      location: form.location || null,
      category: form.category || null,
      state: form.state || null,
      salary: form.salary || null,
      vacancy_count: form.vacancy_count
        ? Number(form.vacancy_count)
        : null,
      start_date: form.start_date || null,
      last_date: form.last_date || null,
      official_url: form.official_url || null,
      apply_url: form.apply_url || null,
      description: form.description || null,
      source: form.source || null,
      status: form.status || "published",
    };

    let error;

    if (editingId) {
      // Update existing job
      const res = await supabase
        .from("jobs")
        .update(jobData)
        .eq("id", editingId);
      error = res.error;
    } else {
      // Insert new job
      const res = await supabase
        .from("jobs")
        .insert(jobData);
      error = res.error;
    }

    if (error) {
      console.error(
        "SUPABASE SAVE ERROR:",
        JSON.stringify(error, null, 2)
      );

      setMessage(
        "❌ Job save nahi hui: " +
          (error.message ||
            error.details ||
            error.hint ||
            JSON.stringify(error))
      );

      setLoading(false);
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
    setLoading(false);
  }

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
      vacancy_count: job.vacancy_count ? String(job.vacancy_count) : "",
      start_date: job.start_date || "",
      last_date: job.last_date || "",
      official_url: job.official_url || "",
      apply_url: job.apply_url || "",
      description: job.description || "",
      source: job.source || "",
      status: job.status || "published",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialFormState);
    setMessage("");
  }

  async function deleteJob(id: string) {
    const confirmDelete = window.confirm(
      "Kya aap ye job delete karna chahte hain?"
    );

    if (!confirmDelete) return;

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
    await loadJobs();
  }

  const filteredJobs = jobs.filter((job) => {
    const text = `
      ${job.title || ""}
      ${job.organization || ""}
      ${job.category || ""}
      ${job.location || ""}
      ${job.state || ""}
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

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-700">
            JobKhojo Admin Dashboard
          </h1>
          <p className="text-slate-500 mt-2">
            Jobs manage aur publish karein
          </p>
        </div>

        {/* Statistics */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          <div className="bg-white border rounded-xl p-6">
            <p className="text-slate-500 text-sm">Total Jobs</p>
            <p className="text-3xl font-bold mt-2">{totalJobs}</p>
          </div>

          <div className="bg-white border rounded-xl p-6">
            <p className="text-slate-500 text-sm">Published Jobs</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {publishedJobs}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-6">
            <p className="text-slate-500 text-sm">Draft Jobs</p>
            <p className="text-3xl font-bold text-orange-500 mt-2">
              {draftJobs}
            </p>
          </div>
        </div>

        {/* Add / Edit Job Form */}
        <form
          onSubmit={saveJob}
          className="bg-white border rounded-2xl p-6 md:p-8 shadow-sm"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              {editingId ? "✏️ Edit Job" : "➕ Add New Job"}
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

            {/* Title */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">Job Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Railway Technician Recruitment 2026"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Organization */}
            <div>
              <label className="block font-medium mb-2">Organization</label>
              <input
                name="organization"
                value={form.organization}
                onChange={handleChange}
                placeholder="Indian Railways"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Qualification */}
            <div>
              <label className="block font-medium mb-2">Qualification</label>
              <input
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                placeholder="10th / ITI"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block font-medium mb-2">Location</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="All India"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block font-medium mb-2">Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
              >
                <option value="">Select Category</option>
                <option>Government Jobs</option>
                <option>Private Jobs</option>
                <option>10th Pass Jobs</option>
                <option>12th Pass Jobs</option>
                <option>Graduate Jobs</option>
                <option>Diploma Jobs</option>
                <option>Railway Jobs</option>
                <option>Banking Jobs</option>
                <option>Police / Defence</option>
                <option>Teaching Jobs</option>
                <option>Work From Home</option>
              </select>
            </div>

            {/* State */}
            <div>
              <label className="block font-medium mb-2">State</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Madhya Pradesh"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block font-medium mb-2">Salary</label>
              <input
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="As per notification"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Vacancy */}
            <div>
              <label className="block font-medium mb-2">Vacancy Count</label>
              <input
                name="vacancy_count"
                type="number"
                value={form.vacancy_count}
                onChange={handleChange}
                placeholder="100"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block font-medium mb-2">Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 bg-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            {/* Start Date */}
            <div>
              <label className="block font-medium mb-2">Start Date</label>
              <input
                name="start_date"
                type="date"
                value={form.start_date}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Last Date */}
            <div>
              <label className="block font-medium mb-2">Last Date</label>
              <input
                name="last_date"
                type="date"
                value={form.last_date}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Official URL */}
            <div>
              <label className="block font-medium mb-2">Official Website</label>
              <input
                name="official_url"
                type="url"
                value={form.official_url}
                onChange={handleChange}
                placeholder="https://example.gov.in"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Apply URL */}
            <div>
              <label className="block font-medium mb-2">Apply URL</label>
              <input
                name="apply_url"
                type="url"
                value={form.apply_url}
                onChange={handleChange}
                placeholder="https://example.gov.in/apply"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Source */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">Source</label>
              <input
                name="source"
                value={form.source}
                onChange={handleChange}
                placeholder="Official Website"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">Job Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                placeholder="Job ki complete information..."
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

          </div>

          {/* Message */}
          {message && (
            <div className="mt-6 p-4 rounded-lg bg-slate-50 border">
              {message}
            </div>
          )}

          {/* Submit Button */}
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

        {/* All Jobs */}
        <section className="mt-10 bg-white border rounded-2xl p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">📋 All Jobs</h2>
              <p className="text-slate-500 text-sm mt-1">
                Published aur draft dono jobs
              </p>
            </div>

            <input
              type="text"
              placeholder="🔎 Search jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg px-4 py-3 w-full md:w-80"
            />
          </div>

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
                    <th className="text-left p-4">Job</th>
                    <th className="text-left p-4">Organization</th>
                    <th className="text-left p-4">Category</th>
                    <th className="text-left p-4">Location</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="border-t">
                      <td className="p-4 font-semibold">{job.title}</td>
                      <td className="p-4">{job.organization || "-"}</td>
                      <td className="p-4">{job.category || "-"}</td>
                      <td className="p-4">{job.location || "-"}</td>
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

                      <td className="p-4 space-x-2">
                        <button
                          onClick={() => handleEdit(job)}
                          className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg font-semibold hover:bg-blue-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteJob(job.id)}
                          className="bg-red-100 text-red-700 px-3 py-2 rounded-lg font-semibold hover:bg-red-200"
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