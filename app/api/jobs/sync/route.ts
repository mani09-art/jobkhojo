import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import * as cheerio from "cheerio";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const SOURCE_URL = "https://www.yojnaportal.com/latest-jobs/";
const SOURCE_NAME = "YojnaPortal";
const MAX_JOBS = 25;

type Job = {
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
  official_url: string;
  apply_url: string | null;
  description: string | null;
  source: string;
  status: string;
  image_url: string | null;
};

// ======================================
// FETCH HTML
// ======================================

async function fetchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `${response.status} ${response.statusText} - ${url}`
    );
  }

  return response.text();
}

// ======================================
// HELPERS
// ======================================

function cleanText(value?: string | null) {
  if (!value) return null;

  const cleaned = value
    .replace(/\s+/g, " ")
    .replace(/\u00a0/g, " ")
    .trim();

  return cleaned || null;
}

function absoluteUrl(
  url: string | null | undefined,
  baseUrl: string
) {
  if (!url) return null;

  try {
    return new URL(url, baseUrl).href;
  } catch {
    return null;
  }
}

function parseDate(text: string | null) {
  if (!text) return null;

  const match = text.match(
    /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/
  );

  if (!match) return null;

  const [, d, m, y] = match;

  const day = d.padStart(2, "0");
  const month = m.padStart(2, "0");

  return `${y}-${month}-${day}`;
}

function findDateAfterLabel(
  body: string,
  labels: string[]
) {
  for (const label of labels) {
    const regex = new RegExp(
      `${label}[^0-9]{0,50}(\\d{1,2}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{4})`,
      "i"
    );

    const match = body.match(regex);

    if (match) {
      return parseDate(match[1]);
    }
  }

  return null;
}

function extractVacancyCount(text: string) {
  const patterns = [
    /total\s+(?:post|posts|vacancy|vacancies)\D{0,20}(\d{1,6})/i,
    /(?:post|posts|vacancy|vacancies)\D{0,10}(\d{1,6})/i,
    /(\d{1,6})\s+(?:post|posts|vacancy|vacancies)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      const number = Number(match[1]);

      if (Number.isFinite(number)) {
        return number;
      }
    }
  }

  return null;
}

function detectQualification(text: string) {
  const qualifications = [
    "10th Pass",
    "12th Pass",
    "Graduate",
    "Graduation",
    "Post Graduate",
    "ITI",
    "Diploma",
    "B.Tech",
    "B.E.",
    "Bachelor Degree",
    "Master Degree",
  ];

  for (const item of qualifications) {
    if (
      text
        .toLowerCase()
        .includes(item.toLowerCase())
    ) {
      return item;
    }
  }

  return null;
}

function detectState(text: string) {
  const states = [
    "Madhya Pradesh",
    "Uttar Pradesh",
    "Rajasthan",
    "Bihar",
    "Jharkhand",
    "Delhi",
    "Maharashtra",
    "Gujarat",
    "Punjab",
    "Haryana",
    "Uttarakhand",
    "Chhattisgarh",
    "Odisha",
    "West Bengal",
    "Karnataka",
    "Tamil Nadu",
    "Kerala",
    "Telangana",
    "Andhra Pradesh",
  ];

  for (const state of states) {
    if (
      text
        .toLowerCase()
        .includes(state.toLowerCase())
    ) {
      return state;
    }
  }

  return "All India";
}

function detectCategory(title: string) {
  const t = title.toLowerCase();

  if (
    t.includes("bank") ||
    t.includes("sbi") ||
    t.includes("ibps") ||
    t.includes("boi")
  ) {
    return "Bank Jobs";
  }

  if (
    t.includes("railway") ||
    t.includes("rrb") ||
    t.includes("rcf") ||
    t.includes("icf")
  ) {
    return "Railway Jobs";
  }

  if (t.includes("police")) {
    return "Police Jobs";
  }

  if (
    t.includes("teacher") ||
    t.includes("teaching") ||
    t.includes("professor")
  ) {
    return "Teaching Jobs";
  }

  if (t.includes("upsc")) {
    return "UPSC Jobs";
  }

  if (t.includes("ssc")) {
    return "SSC Jobs";
  }

  if (t.includes("apprentice")) {
    return "Apprentice Jobs";
  }

  return "Government Jobs";
}

function detectOrganization(title: string) {
  const known = [
    "UPSC",
    "SSC",
    "SBI",
    "IBPS",
    "ISRO",
    "India Post",
    "MPESB",
    "UPPSC",
    "UPSSSC",
    "BPSC",
    "RSSB",
    "RRB",
    "CSIR",
    "AAI",
    "RCF",
    "Bank of Baroda",
    "Indian Overseas Bank",
  ];

  for (const org of known) {
    if (
      title
        .toLowerCase()
        .includes(org.toLowerCase())
    ) {
      return org;
    }
  }

  return null;
}

// ======================================
// GET LATEST JOB LINKS
// ======================================

async function getLatestJobLinks() {
  const html = await fetchHtml(SOURCE_URL);

  const $ = cheerio.load(html);

  const links = new Set<string>();

  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    const text = cleanText($(element).text());

    if (!href || !text) return;

    const fullUrl = absoluteUrl(
      href,
      SOURCE_URL
    );

    if (!fullUrl) return;

    if (
      !fullUrl.includes("yojnaportal.com")
    ) {
      return;
    }

    if (fullUrl === SOURCE_URL) {
      return;
    }

    const lower = fullUrl.toLowerCase();

    const ignored = [
      "/latest-jobs",
      "/latest-update",
      "/admit-card",
      "/result",
      "/answer-key",
      "/syllabus",
      "/admission",
      "/yojana",
      "/notification",
      "/last-date",
      "/contact",
      "/about",
      "/privacy",
    ];

    if (
      ignored.some((item) =>
        lower.includes(item)
      )
    ) {
      return;
    }

    const textLower =
      text.toLowerCase();

    const looksLikeJob =
      textLower.includes("vacancy") ||
      textLower.includes("recruitment") ||
      textLower.includes("bharti") ||
      textLower.includes("online form") ||
      textLower.includes("apprentice") ||
      textLower.includes("job");

    if (!looksLikeJob) return;

    links.add(
      fullUrl.split("#")[0]
    );
  });

  return [...links].slice(
    0,
    MAX_JOBS
  );
}

// ======================================
// PARSE JOB PAGE
// ======================================

async function parseJobPage(
  url: string
): Promise<Job | null> {
  try {
    const html =
      await fetchHtml(url);

    const $ = cheerio.load(html);

    $(
      "script, style, noscript"
    ).remove();

    const title =
      cleanText(
        $("h1").first().text()
      ) ||
      cleanText(
        $("title").first().text()
      );

    if (!title) {
      return null;
    }

    const body =
      cleanText(
        $("body").text()
      ) || "";

    const startDate =
      findDateAfterLabel(body, [
        "Application Start",
        "Application Begin",
        "Apply Start",
        "Start Date",
        "Form Start",
      ]);

    const lastDate =
      findDateAfterLabel(body, [
        "Last Date",
        "Application Last Date",
        "Apply Last Date",
        "Closing Date",
        "Form Last Date",
      ]);

    const qualification =
      detectQualification(body);

    const vacancyCount =
      extractVacancyCount(body);

    // Apply URL
    let applyUrl: string | null =
      null;

    $("a[href]").each(
      (_, element) => {
        if (applyUrl) return;

        const anchorText =
          cleanText(
            $(element).text()
          ) || "";

        const lowerText =
          anchorText.toLowerCase();

        if (
          lowerText.includes(
            "apply online"
          ) ||
          lowerText.includes(
            "online apply"
          ) ||
          lowerText.includes(
            "application form"
          ) ||
          lowerText === "apply"
        ) {
          applyUrl = absoluteUrl(
            $(element).attr("href"),
            url
          );
        }
      }
    );

    // Image
    let imageUrl: string | null =
      null;

    $("img").each(
      (_, element) => {
        if (imageUrl) return;

        const src =
          $(element).attr(
            "data-src"
          ) ||
          $(element).attr(
            "data-lazy-src"
          ) ||
          $(element).attr("src");

        if (!src) return;

        const full = absoluteUrl(
          src,
          url
        );

        if (!full) return;

        const lower =
          full.toLowerCase();

        if (
          lower.includes("logo") ||
          lower.includes("icon") ||
          lower.includes(
            "avatar"
          ) ||
          lower.includes("emoji")
        ) {
          return;
        }

        imageUrl = full;
      }
    );

    const description =
      cleanText(
        $("article")
          .first()
          .text()
      ) ||
      cleanText(
        $("main")
          .first()
          .text()
      ) ||
      body.slice(0, 1500);

    return {
      title,
      organization:
        detectOrganization(title),

      qualification,

      location:
        detectState(body),

      category:
        detectCategory(title),

      state:
        detectState(body),

      salary: null,

      vacancy_count:
        vacancyCount,

      start_date:
        startDate,

      last_date:
        lastDate,

      official_url: url,

      apply_url:
        applyUrl,

      description:
        description?.slice(
          0,
          2000
        ) || null,

      source:
        SOURCE_NAME,

      // Automatic jobs admin review ke liye
      status: "pending",

      image_url:
        imageUrl,
    };
  } catch (error) {
    console.error(
      `Parse failed: ${url}`,
      error
    );

    return null;
  }
}

// ======================================
// API ROUTE
// ======================================

export async function GET(
  request: Request
) {
  try {
    // -----------------------------
    // SECURITY CHECK
    // -----------------------------

    const cronSecret =
      process.env.CRON_SECRET;

    const authHeader =
      request.headers.get(
        "authorization"
      );

    if (!cronSecret) {
      console.error(
        "CRON_SECRET missing"
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Server configuration error",
        },
        {
          status: 500,
        }
      );
    }

    if (
      authHeader !==
      `Bearer ${cronSecret}`
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // -----------------------------
    // SUPABASE CHECK
    // -----------------------------

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env
        .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Supabase environment variables missing",
        },
        {
          status: 500,
        }
      );
    }

    // Client GET ke andar bana rahe hain,
    // taaki build time par env missing
    // hone se route crash na ho.
    const supabase =
      createClient(
        supabaseUrl,
        supabaseKey
      );

    // -----------------------------
    // GET LINKS
    // -----------------------------

    const links =
      await getLatestJobLinks();

    let saved = 0;
    let duplicate = 0;
    let failed = 0;

    // -----------------------------
    // PROCESS JOBS
    // -----------------------------

    for (const link of links) {
      const job =
        await parseJobPage(link);

      if (!job) {
        failed++;
        continue;
      }

      // Duplicate check
      const {
        data: existing,
        error:
          duplicateError,
      } = await supabase
        .from("jobs")
        .select("id")
        .eq(
          "official_url",
          job.official_url
        )
        .limit(1);

      if (duplicateError) {
        console.error(
          "Duplicate check error:",
          duplicateError.message
        );

        failed++;
        continue;
      }

      if (
        existing &&
        existing.length > 0
      ) {
        duplicate++;
        continue;
      }

      // Save job
      const { error: saveError } =
        await supabase
          .from("jobs")
          .insert(job);

      if (saveError) {
        console.error(
          `Save failed: ${job.title}`,
          saveError.message
        );

        failed++;
        continue;
      }

      saved++;

      // Source ko unnecessary
      // fast requests se bachane ke liye
      await new Promise(
        (resolve) =>
          setTimeout(
            resolve,
            500
          )
      );
    }

    // -----------------------------
    // SUCCESS RESPONSE
    // -----------------------------

    return NextResponse.json({
      success: true,
      source: SOURCE_NAME,
      checked: links.length,
      saved,
      duplicate,
      failed,
    });
  } catch (error) {
    console.error(
      "SYNC ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown sync error",
      },
      {
        status: 500,
      }
    );
  }
}