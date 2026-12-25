import { base44 } from "@/api/base44Client";

export const signedUrl = async (file_uri) =>
  (await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 3600 })).signed_url;

export const signedUrlQuery = (file_uri) => ({
  queryKey: ["signed-url", file_uri],
  queryFn: () => signedUrl(file_uri),
  staleTime: 50 * 60 * 1000,
  gcTime: 50 * 60 * 1000,
});
