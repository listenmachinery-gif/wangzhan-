// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MediaLibrary, type MediaLibraryItem } from "@/components/admin/media/MediaLibrary";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function mediaItem(id: string, originalName: string): MediaLibraryItem {
  return {
    id,
    originalName,
    mimeType: "image/webp",
    byteSize: 1024,
    altText: originalName,
    category: "products",
    previewUrl: `/api/media/${id}`,
    _count: { references: 0 },
  };
}

describe("MediaLibrary", () => {
  it("allows SVG files to be selected for upload", () => {
    render(
      <MediaLibrary
        initialItems={[]}
        initialNextCursor={null}
        canDelete={false}
      />,
    );

    expect(screen.getByLabelText("选择媒体文件")).toHaveAttribute(
      "accept",
      expect.stringContaining("image/svg+xml"),
    );
  });

  it("loads older pages so every uploaded media asset can be viewed", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({
      items: [mediaItem("older", "older-machine.webp")],
      nextCursor: null,
    })));
    const user = userEvent.setup();

    render(
      <MediaLibrary
        initialItems={[mediaItem("newer", "newer-machine.webp")]}
        initialNextCursor="older-cursor"
        canDelete={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "加载更多媒体资源" }));

    expect(await screen.findByText("older-machine.webp")).toBeInTheDocument();
    expect(screen.getByText("newer-machine.webp")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain("cursor=older-cursor");
    await waitFor(() => expect(screen.queryByRole("button", { name: "加载更多媒体资源" })).not.toBeInTheDocument());
    expect(screen.getByText("已显示全部 2 项媒体资源")).toBeInTheDocument();
  });
});
