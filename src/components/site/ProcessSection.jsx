const STEPS = [
  { title: "Idea", body: "You send the video idea. I find the one moment that sells it." },
  { title: "Sketch", body: "You see the layout before I build anything." },
  { title: "Build", body: "I pose and shoot the scene in Minecraft." },
  { title: "Finish", body: "Shading, light and color, then it's ready to upload." },
];

export default function ProcessSection() {
  return (
    <section id="process" className="scroll-mt-8 pt-28 lg:pt-36">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Process</h2>

      <ol className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => (
          <li key={step.title}>
            <h3 className="text-2xl font-semibold">{step.title}</h3>
            <p className="mt-2 max-w-[30ch] text-lg leading-relaxed text-muted-foreground">
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
