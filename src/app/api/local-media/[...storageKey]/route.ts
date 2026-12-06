import { container } from "@/composition/serverContainer";

type RouteContext = { params: Promise<{ storageKey: string[] }> };

const signedRequestFrom = async (request: Request, context: RouteContext, action: "upload" | "download") => {
  const { storageKey } = await context.params;
  const query = new URL(request.url).searchParams;
  const signedRequest = {
    storageKey: storageKey.join("/"),
    action,
    expiresAt: Number(query.get("expires")),
    signature: query.get("signature") ?? "",
  };
  const localMedia = container().localMedia;
  const isAuthorized = localMedia !== null && query.get("action") === action && localMedia.authorizes(signedRequest);
  return { localMedia: isAuthorized ? localMedia : null, storageKey: signedRequest.storageKey, query };
};

export async function PUT(request: Request, context: RouteContext) {
  const { localMedia, storageKey } = await signedRequestFrom(request, context, "upload");
  if (!localMedia) {
    return new Response(null, { status: 403 });
  }
  await localMedia.write(storageKey, new Uint8Array(await request.arrayBuffer()));
  return new Response(null, { status: 200 });
}

export async function GET(request: Request, context: RouteContext) {
  const { localMedia, storageKey, query } = await signedRequestFrom(request, context, "download");
  if (!localMedia) {
    return new Response(null, { status: 403 });
  }
  const bytes = await localMedia.read(storageKey);
  return new Response(new Blob([new Uint8Array(bytes)]), {
    headers: {
      "Content-Type": query.get("type") ?? "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
