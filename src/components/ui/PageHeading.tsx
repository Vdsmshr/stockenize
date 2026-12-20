export function PageHeading({ title, description }: { title: string; description: string }) {
  return <header>
    <h1 className="text-headline-lg-mobile font-bold">{title}</h1>
    <p className="mt-space-xs text-body-md text-on-surface-variant">{description}</p>
  </header>
}
