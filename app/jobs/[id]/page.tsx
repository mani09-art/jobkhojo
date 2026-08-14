import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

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
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">

        <a
          href="/"
          className="text-blue-600 font-semibold"
        >
          ← Back to Jobs
        </a>

        <article className="bg-white border rounded-2xl p-6 md:p-8 mt-6 shadow-sm">

          <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
            PUBLISHED
          </span>

          <h1 className="text-3xl md:text-4xl font-bold mt-4">
            {job.title}
          </h1>

          <p className="text-xl text-blue-600 font-semibold mt-3">
            {job.organization || "Organization not specified"}
          </p>

          <div className="grid md:grid-cols-2 gap-4 mt-8">

            <Info
              label="Qualification"
              value={job.qualification}
            />

            <Info
              label="Location"
              value={job.location}
            />

            <Info
              label="Category"
              value={job.category}
            />

            <Info
              label="State"
              value={job.state}
            />

            <Info
              label="Vacancies"
              value={
                job.vacancy_count
                  ? String(job.vacancy_count)
                  : null
              }
            />

            <Info
              label="Salary"
              value={job.salary}
            />

            <Info
              label="Start Date"
              value={job.start_date}
            />

            <Info
              label="Last Date"
              value={job.last_date}
            />

          </div>

          {job.description && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-3">
                Job Description
              </h2>

              <div className="bg-slate-50 border rounded-xl p-5 whitespace-pre-wrap leading-7">
                {job.description}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 mt-8">

            {job.apply_url && (
              <a
                href={job.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-4 rounded-xl font-bold"
              >
                🚀 Apply Now
              </a>
            )}

            {job.official_url && (
              <a
                href={job.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-slate-800 hover:bg-slate-900 text-white text-center py-4 rounded-xl font-bold"
              >
                🌐 Official Website
              </a>
            )}

          </div>

          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-5 text-sm">
            <strong>Important:</strong>{" "}
            Apply karne se pehle official notification aur
            official website par eligibility, dates, fees aur
            application details verify karein.
          </div>

        </article>
      </div>
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="border rounded-xl p-4">
      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p className="font-semibold mt-1">
        {value || "Not specified"}
      </p>
    </div>
  );
}
