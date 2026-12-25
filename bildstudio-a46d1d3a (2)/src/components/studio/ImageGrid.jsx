import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Images, Loader2 } from "lucide-react";
import ImageViewer from "@/components/studio/ImageViewer";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { listImages } from "@/lib/server-fns";

export default function ImageGrid({ pending = 0 }) {
  const [selected, setSelected] = useState(null);
  const query = useInfiniteQuery({
    queryKey: ["images"],
    queryFn: ({ pageParam }) => listImages({ data: { cursor: pageParam } }),
    initialPageParam: undefined,
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  const images = query.data?.pages.flatMap((page) => page.items) ?? [];

  if (query.isError) return <p className="py-16 text-center text-sm text-muted-foreground">Bilder konnten nicht geladen werden. <button type="button" className="text-primary underline" onClick={() => query.refetch()}>Nochmal</button></p>;
  if (!query.isPending && !images.length && !pending) {
    return <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground"><Images className="h-8 w-8 text-primary" />Hier erscheinen deine Bilder.</div>;
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {Array.from({ length: pending }, (_, index) => (
          <div key={index} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border bg-secondary text-sm text-primary"><Loader2 className="animate-spin" />Wird gemacht …</div>
        ))}
        {images.map((image) => (
          <button key={image.id} type="button" onClick={() => setSelected(image)} className="overflow-hidden rounded-xl border transition hover:border-primary">
            <SignedImage image={image} className="aspect-square w-full object-cover" />
          </button>
        ))}
      </div>
      {query.hasNextPage && <Button variant="outline" className="mt-4 h-11 w-full" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Mehr laden</Button>}
      <ImageViewer image={selected} onClose={() => setSelected(null)} />
    </>
  );
}
