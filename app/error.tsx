"use client";
export default function ErrorPage({ reset }: any) {
  return (
    <button className="btn" onClick={reset}>
      Unable to load. Try again
    </button>
  );
}
