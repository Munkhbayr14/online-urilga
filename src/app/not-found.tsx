import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-neutral-950 px-6 text-center text-white">
      <div>
        <p className="font-serif text-6xl">404</p>
        <h1 className="mt-4 text-xl font-semibold">Урилга олдсонгүй</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/60">
          Холбоос буруу эсвэл урилга хараахан нийтлэгдээгүй байна. Урилга илгээсэн хүнээсээ холбоосоо дахин асуугаарай.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-neutral-950 transition hover:bg-white/90"
        >
          Нүүр хуудас руу
        </Link>
      </div>
    </main>
  );
}
