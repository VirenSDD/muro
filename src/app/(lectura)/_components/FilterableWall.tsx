"use client";

import { useState } from "react";
import type { PostSummaryView } from "@/modules/publishing/application/views/PostViews";
import { EmptyWall, PostWall, WallFilters, type WallFilter } from "@/ui/posts/PostWall";

export function FilterableWall({ posts }: { posts: PostSummaryView[] }) {
  const [filter, setFilter] = useState<WallFilter>("all");
  const visiblePosts = filter === "all" ? posts : posts.filter((post) => post.pieceTypes.includes(filter));
  return (
    <>
      <WallFilters selected={filter} onSelect={setFilter} />
      {visiblePosts.length > 0 ? (
        <PostWall posts={visiblePosts} hrefFor={(post) => `/entradas/${post.slug}`} />
      ) : (
        <EmptyWall>Todavía no hay piezas de este tipo en el muro.</EmptyWall>
      )}
    </>
  );
}
