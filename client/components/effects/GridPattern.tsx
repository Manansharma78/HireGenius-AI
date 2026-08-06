export default function GridPattern() {
  return (
    <div
      className="
        absolute inset-0 -z-10
        opacity-[0.05]
        bg-size-[50px_50px]
        [background-image:
        linear-gradient(to_right,#64748b_1px,transparent_1px),
        linear-gradient(to_bottom,#64748b_1px,transparent_1px)]
      "
    />
  );
}
