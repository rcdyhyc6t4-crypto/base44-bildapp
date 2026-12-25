import { useQuery } from "@tanstack/react-query";
import { signedUrlQuery } from "@/lib/signedUrl";
import { cn } from "@/lib/utils";

export default function SignedImage({ image, className }) {
  const { data: url } = useQuery(signedUrlQuery(image.file_uri));
  if (!url) return <div className={cn("animate-pulse bg-muted", className)} />;
  return <img src={url} alt={image.prompt || "Bild"} loading="lazy" className={cn("checkerboard", className)} />;
}
