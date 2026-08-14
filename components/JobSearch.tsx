"use client";

import { useMemo, useState } from "react";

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

type Props = {
  jobs: Job[];
};

const categories = [
  "Government Jobs",
  "Private Jobs",
  "10th Pass Jobs",
  "12th Pass Jobs",
  "Graduate Jobs",
  "Diploma Jobs",
  "Railway Jobs",
  "Banking Jobs",
  "Police / Defence",
  "Teaching Jobs",
  "Work From Home",
];

const states = [
  "Madhya Pradesh",
  "Uttar Pradesh",
  "Rajasthan",
  "Maharashtra",
  "Gujarat",
  "Bihar",
  "Delhi",
  "Chhattisgarh",
  "Jharkhand",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Kerala",
  "Odisha",
  "Punjab",
  "Haryana",
];

const qualifications = [
  "10th",
  "12th",
  "ITI",
  "Diploma",
  "Graduate",
  "Post Graduate",
];

function formatDate(date: string | null) {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function JobSearch({ jobs }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [qualification, setQualification] = useState("");

  const filteredJobs = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const searchableText = `
        ${job.title || ""}
        ${job.organization || ""}
        ${job.category || ""}
        ${job.location || ""}
        ${job.state || ""}
        ${job.qualification || ""}
        ${job.description || ""}
      `.toLowerCase();

      const matchesSearch =
        !searchText || searchableText.includes(searchText);

      const matchesCategory =
        !category || job.category === category;

      const matchesState =
        !state ||
        (job.state || "").toLowerCase() === state.toLowerCase();

      const matchesQualification =
        !qualification ||
        (job.qualification || "")
          .toLowerCase()
          .includes(qualification.toLowerCase());

      return (
        matchesSearch &&
        matchesCategory &&
        matchesState &&
        matchesQualification
      );
    });
  }, [jobs, search, category, state, qualification]);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setState("");
    setQualification("");
  }

  return (
    <section
      id="latest-jobs"
      className="max-w-7xl mx-auto px-4 pb-12"
    >
      {/* SEARCH BOX */}
      <div className="bg-white border rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔎 Search jobs..."
            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-blue-500"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-lg px-4 py-3 bg-white outline-none focus:border-blue-500"
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full border rounded-lg px-4 py-3 bg-white outline-none focus:border-blue-500"
          >
            <option value="">All States</option>

            {states.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="w-full border rounded-lg px-4 py-3 bg-white outline-none focus:border-blue-500"
          >
            <option value="">All Qualifications</option>

            {qualifications.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-800">
              {filteredJobs.length}
            </span>{" "}
            jobs found
          </p>

          {(search || category || state || qualification) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* JOB HEADING */}
      <div className="flex items-center justify-between mt-8 mb-6">
        <div>
          <h2 className="text-2xl font-bold">
            🆕 Latest Jobs
          </h2>

          <p className="text-slate-500 text-sm mt-1">
            Search and filter latest job vacancies
          </p>
        </div>
      </div>

      {/* JOB CARDS */}
      {filteredJobs.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredJobs.map((job) => (
            <article
              key={job.id}
              className="bg-white border rounded-xl p-5 hover:shadow-lg hover:border-blue-300 transition"
            >
              <span className="inline-block bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                NEW
              </span>

              <h3 className="text-lg font-bold mt-3">
                {job.title}
              </h3>

              <p className="text-blue-600 font-medium mt-2">
                {job.organization || "Organization not specified"}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p>
                  🎓 Qualification:{" "}
                  {job.qualification || "Not specified"}
                </p>

                <p>
                  📍 Location:{" "}
                  {job.location || "All India"}
                </p>

                <p>
                  📂 Category:{" "}
                  {job.category || "Not specified"}
                </p>

                <p>
                  📅 Last Date:{" "}
                  {formatDate(job.last_date)}
                </p>

                {job.vacancy_count && (
                  <p>
                    👥 Vacancies: {job.vacancy_count}
                  </p>
                )}

                {job.salary && (
                  <p>
                    💰 Salary: {job.salary}
                  </p>
                )}
              </div>

              <a
                href={`/jobs/${job.id}`}
                className="block w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-center transition"
              >
                View Details →
              </a>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border rounded-xl p-10 text-center">
          <div className="text-5xl">🔍</div>

          <h3 className="text-xl font-bold mt-4">
            No Jobs Found
          </h3>

          <p className="text-slate-500 mt-2">
            Search ya filters change karke dobara try karein.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Clear Filters
          </button>
        </div>
      )}
    </section>
  );
}