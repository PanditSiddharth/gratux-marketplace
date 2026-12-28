import Link from "next/link";

export default function ProLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="container">
        <div className="notice warn" style={{ marginTop: 16 }}>
          Gratux Pro is in alpha and still being worked on. Expect bugs and changes. For daily use, get <Link href="/">Gratux</Link>.
        </div>
      </div>
      {children}
    </>
  );
}
