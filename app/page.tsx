import { supabase } from "@/lib/supabase";
import JobSearch from "@/components/JobSearch";
const categories = [
  { name: "Government Jobs", icon: "🏛️" },
  { name: "Private Jobs", icon: "🏢" },
  { name: "10th Pass Jobs", icon: "🎓" },
  { name: "12th Pass Jobs", icon: "🎓" },
  { name: "Graduate Jobs", icon: "🎓" },
  { name: "Diploma Jobs", icon: "📜" },
  { name: "Railway Jobs", icon: "🚆" },
  { name: "Banking Jobs", icon: "🏦" },
  { name: "Police / Defence", icon: "👮" },
  { name: "Teaching Jobs", icon: "👨‍🏫" },
  { name: "Work From Home", icon: "💻" },
  { name: "State Wise Jobs", icon: "📍" },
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

export default async function Home() {
  const { data: latestJobs, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(6);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* HEADER */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <a href="/" className="block">
              <h1 className="text-2xl font-bold text-blue-700">
                JobKhojo
              </h1>

              <p className="text-xs text-slate-500">
                Latest Government & Private Jobs
              </p>
            </a>
          </div>

          <nav className="hidden md:flex gap-6 text-sm font-medium">
            <a href="/" className="hover:text-blue-600">
              Home
            </a>

            <a href="#latest-jobs" className="hover:text-blue-600">
              Latest Jobs
            </a>

            <a href="#categories" className="hover:text-blue-600">
              Government Jobs
            </a>

            <a href="#categories" className="hover:text-blue-600">
              Private Jobs
            </a>
          </nav>

          <button className="md:hidden text-2xl">
            ☰
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="bg-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-14 text-center">
          <h2 className="text-3xl md:text-5xl font-bold">
            Find Your Dream Job
          </h2>

          <p className="mt-4 text-blue-100 text-lg">
            Latest Government & Private Job Vacancies in India
          </p>

          <div className="max-w-3xl mx-auto mt-8 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search Railway, SSC, Police, Banking..."
              className="flex-1 rounded-lg px-5 py-4 text-slate-900 outline-none"
            />

            <button
              type="button"
              className="bg-orange-500 hover:bg-orange-600 rounded-lg px-8 py-4 font-bold"
            >
              🔍 Search Jobs
            </button>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section
        id="categories"
        className="max-w-7xl mx-auto px-4 py-10"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">
            Job Categories
          </h2>

          <a
            href="#categories"
            className="text-blue-600 text-sm font-medium"
          >
            View All
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <a
              key={category.name}
              href="#latest-jobs"
              className="bg-white border rounded-xl p-5 text-center hover:shadow-md hover:border-blue-300 transition"
            >
              <div className="text-3xl">
                {category.icon}
              </div>

              <div className="mt-3 text-sm font-semibold">
                {category.name}
              </div>
            </a>
          ))}
        </div>
      </section>

    {/* JOB SEARCH + LATEST JOBS */}
<JobSearch jobs={(latestJobs || []) as any[]} />
      <section
        id="latest-jobs"
        className="max-w-7xl mx-auto px-4 pb-12"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">
              🆕 Latest Jobs
            </h2>

            <p className="text-slate-500 text-sm mt-1">
              Recently added job vacancies
            </p>
          </div>

          <a
            href="#latest-jobs"
            className="text-blue-600 font-medium text-sm"
          >
            View All Jobs →
          </a>
        </div>

        {/* SUPABASE ERROR */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700">
            <p className="font-semibold">
              Jobs load nahi ho pa rahi hain.
            </p>

            <p className="text-sm mt-1">
              Supabase connection ya database permissions
              check karein.
            </p>
          </div>
        ) : latestJobs && latestJobs.length > 0 ? (
          /* JOB CARDS */
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {latestJobs.map((job) => (
              <article
                key={job.id}
                className="bg-white border rounded-xl p-5 hover:shadow-lg transition"
              >
                <span className="inline-block bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                  NEW
                </span>

                <h3 className="text-lg font-bold mt-3">
                  {job.title}
                </h3>

                <p className="text-blue-600 font-medium mt-2">
                  {job.organization ||
                    "Organization not specified"}
                </p>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p>
                    🎓 Qualification:{" "}
                    {job.qualification ||
                      "Not specified"}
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
                    {job.last_date
                      ? new Date(
                          job.last_date
                        ).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )
                      : "Not specified"}
                  </p>
                </div>

                {/* IMPORTANT */}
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
          <div className="bg-white border rounded-xl p-8 text-center text-slate-500">
            <div className="text-4xl">
              📭
            </div>

            <p className="mt-3 font-medium">
              Abhi koi published job available nahi hai.
            </p>

            <p className="text-sm mt-1">
              Admin panel se published job add karein.
            </p>
          </div>
        )}
      </section>

      {/* CLOSING SOON */}
      <section className="bg-orange-50 border-y">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <h2 className="text-2xl font-bold">
            🔥 Closing Soon
          </h2>

          <p className="text-slate-600 mt-2">
            Jobs whose application deadlines are approaching.
          </p>

          <div className="mt-6 grid md:grid-cols-3 gap-4">
            <div className="bg-white border rounded-xl p-5">
              <h3 className="font-bold">
                Government Recruitment
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Check latest deadlines
              </p>
            </div>

            <div className="bg-white border rounded-xl p-5">
              <h3 className="font-bold">
                Banking Recruitment
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Check latest deadlines
              </p>
            </div>

            <div className="bg-white border rounded-xl p-5">
              <h3 className="font-bold">
                Railway Recruitment
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Check latest deadlines
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATES */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold">
          📍 State-wise Jobs
        </h2>

        <div className="mt-6 flex flex-wrap gap-3">
          {states.map((state) => (
            <a
              key={state}
              href="#latest-jobs"
              className="bg-white border rounded-lg px-4 py-3 text-sm font-medium hover:border-blue-400 hover:text-blue-600 transition"
            >
              {state}
            </a>
          ))}
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 text-sm text-yellow-900">
          <strong>Important:</strong>{" "}
          Apply karne se pehle official notification
          aur official website par eligibility, dates,
          fees aur application details zaroor verify karein.
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h2 className="text-xl font-bold text-white">
                JobKhojo
              </h2>

              <p className="mt-3 text-sm">
                Government and private job vacancies
                in India.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                Important Links
              </h3>

              <div className="mt-3 space-y-2 text-sm">
                <a
                  href="#latest-jobs"
                  className="block hover:text-white"
                >
                  Latest Jobs
                </a>

                <a
                  href="#categories"
                  className="block hover:text-white"
                >
                  Government Jobs
                </a>

                <a
                  href="#categories"
                  className="block hover:text-white"
                >
                  Private Jobs
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                Disclaimer
              </h3>

              <p className="mt-3 text-sm">
                Always verify recruitment information
                from the official source before applying.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-700 mt-8 pt-5 text-sm text-center">
            © 2026 JobKhojo. All Rights Reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}