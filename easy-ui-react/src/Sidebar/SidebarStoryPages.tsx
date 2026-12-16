import React from "react";
import { useStoryPage } from "../utilities/storybook";
import { Sidebar } from "./index";
import type { SidebarGroupProps, SidebarItemProps } from "./index";

/**
 * A `<Sidebar.Item />` that's the current page while the story's fake router
 * is on its `href`, so following it in a story works as it would in an app.
 * For stories only.
 */
export function PageItem(props: SidebarItemProps) {
  const page = useStoryPage();
  return (
    <Sidebar.Item
      {...props}
      isCurrent={props.href !== undefined && props.href === page}
    />
  );
}

/**
 * A `<Sidebar.Group />` whose own page, if it has one, is current while the
 * story's fake router is on it. For stories only.
 */
export function PageGroup(props: SidebarGroupProps) {
  const page = useStoryPage();
  return (
    <Sidebar.Group
      {...props}
      isCurrent={props.href !== undefined && props.href === page}
    />
  );
}
