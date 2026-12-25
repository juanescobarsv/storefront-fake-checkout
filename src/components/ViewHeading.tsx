import { useEffect, useRef, type ReactNode } from "react";

/** Heading of a view that replaces the shop. It takes focus so keyboard and screen reader users land on the new content. */
const ViewHeading = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return (
    <h1
      ref={ref}
      id="view-heading"
      tabIndex={-1}
      className="text-3xl font-bold text-amber-950 mb-6 focus:outline-none"
    >
      {children}
    </h1>
  );
};

export default ViewHeading;
