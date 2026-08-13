import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function JobDetailsPage({ params }: Props) {
  const { id } = await params;

  const { data: job, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .single();

  if (error || !job) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-3xl mx-auto text-center py-20">
          <h1 className="text-4xl font-bold">
            Job Not Found
          </h1>

          <p className="text-slate-500 mt-3">
            Ye job available nahi hai.
          </p>

          <Link
            href="/"
            className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg"
          >
            ← Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-blue-700"
          >
            JobKhojo
          </Link>
        </div>
      </header>

      <section className="bg-blue-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <span className="bg-green-500 px-3 py-1 rounded-full text-xs font-bold">
            PUBLISHED
          </span>

          <h1 className="text-3xl md:text-4xl font-bold mt-4">
            {job.title}
          </h1>

          <p className="text-blue-100 text-lg mt-3">
            {job.organization || "Organization not specified"}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2">

            <div className="bg-white border rounded-2xl p-6">
              <h2 className="text-2xl font-bold">
                Job Details
              </h2>

              <div className="grid sm:grid-cols-2 gap-4 mt-6">

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    Qualification
                  </p>
                  <p className="font-semibold mt-1">
                    {job.qualification || "Not specified"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    Location
                  </p>
                  <p className="font-semibold mt-1">
                    {job.location || "All India"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    Category
                  </p>
                  <p className="font-semibold mt-1">
                    {job.category || "Not specified"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    State
                  </p>
                  <p className="font-semibold mt-1">
                    {job.state || "All India"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    Salary
                  </p>
                  <p className="font-semibold mt-1">
                    {job.salary || "As per notification"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    Vacancies
                  </p>
                  <p className="font-semibold mt-1">
                    {job.vacancy_count || "Not specified"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">
                    Start Date
                  </p>
                  <p className="font-semibold mt-1">
                    {job.start_date || "Not specified"}
                  </p>
                </div>

                <div className="bg-red-50 p-4 rounded-xl">
                  <p className="text-sm text-red-600">
                    Last Date
                  </p>
                  <p className="font-semibold mt-1 text-red-700">
                    {job.last_date || "Not specified"}
                  </p>
                </div>

              </div>
            </div>

            <div className="bg-white border rounded-2xl p-6 mt-6">
              <h2 className="text-2xl font-bold">
                Job Description
              </h2>

              <p className="mt-5 text-slate-700 leading-7 whitespace-pre-line">
                {job.description ||
                  "Job description official notification mein available hai."}
              </p>
            </div>

            <div className="bg-white border rounded-2xl p-6 mt-6">
              <h2 className="text-xl font-bold">
                Official Information
              </h2>

              <p className="text-sm text-slate-500 mt-3">
                Apply karne se pehle official website par
                information verify karein.
              </p>

              {job.official_url && (
                <a
                  href={job.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-5 border border-blue-600 text-blue-600 px-5 py-3 rounded-lg font-semibold"
                >
                  Official Website ↗
                </a>
              )}
            </div>

          </div>

          <div>
            <div className="bg-white border rounded-2xl p-6 sticky top-6">

              <h2 className="text-xl font-bold">
                Apply for this Job
              </h2>

              <p className="text-sm text-slate-500 mt-3">
                Application ke liye official website ka use karein.
              </p>

              {job.apply_url ? (
                <a
                  href={job.apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-6 bg-orange-500 hover:bg-orange-600 text-white text-center py-4 rounded-lg font-bold"
                >
                  Apply Now →
                </a>
              ) : job.official_url ? (
                <a
                  href={job.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-6 bg-blue-600 hover:bg-blue-700 text-white text-center py-4 rounded-lg font-bold"
                >
                  Official Website →
                </a>
              ) : (
                <p className="mt-6 bg-yellow-50 p-4 rounded-lg text-sm">
                  Apply link available nahi hai.
                </p>
              )}

              <Link
                href="/"
                className="block text-center mt-5 text-blue-600"
              >
                ← Back to Jobs
              </Link>

            </div>
          </div>

        </div>
      </section>

      <footer className="bg-slate-900 text-white mt-10">
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <h2 className="font-bold text-xl">
            JobKhojo
          </h2>

          <p className="text-slate-400 text-sm mt-2">
            Latest Government & Private Jobs in India
          </p>
        </div>
      </footer>
    </main>
  );
}