import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getDiaryEntriesForCalendar } from "@/app/_actions/diary";
import DiaryContent from "@/app/_components/diaryContent";
import { dateToDateKeyUtc, isValidDateKey } from "@/app/_lib/dateKey";

export default async function DiaryPage({
  searchParams,
}: {
  searchParams?: { date?: string };
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return redirect("/");
  }

  const entries = await getDiaryEntriesForCalendar();
  const serverTodayKey = dateToDateKeyUtc(new Date());

  const requestedDate =
    typeof searchParams?.date === "string" ? searchParams.date : "";
  const hasExplicitInitialDate =
    Boolean(requestedDate) &&
    isValidDateKey(requestedDate) &&
    requestedDate <= serverTodayKey;

  const initialDateKey = hasExplicitInitialDate
    ? requestedDate
    : serverTodayKey;

  return (
    <DiaryContent
      entries={entries}
      initialDateKey={initialDateKey}
      serverTodayKey={serverTodayKey}
      hasExplicitInitialDate={hasExplicitInitialDate}
    />
  );
}
