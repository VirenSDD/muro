import { notFound } from "next/navigation";
import { container } from "@/composition/serverContainer";
import { requireAuthor } from "../../../_server/session";
import { PostEditor } from "./_components/PostEditor";

export default async function EditPostPage({ params }: { params: Promise<{ postId: string }> }) {
  await requireAuthor();
  const { postId } = await params;
  const post = await container()
    .publishing.findPostForEditing.execute({ postId })
    .catch(() => null);
  if (!post) {
    notFound();
  }
  return <PostEditor post={post} />;
}
