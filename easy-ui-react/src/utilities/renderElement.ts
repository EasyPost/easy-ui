import {
  ReactElement,
  Ref,
  cloneElement,
  createElement,
  isValidElement,
} from "react";
import { mergeProps, mergeRefs } from "react-aria";

/**
 * Lets a part render through an element of the app's choosing, such as its
 * own link component.
 *
 * Pass an element, and the part's props are merged onto it: class names are
 * joined, handlers chained, and the element's own props win otherwise. Pass a
 * function, and it receives the part's props to spread wherever it likes.
 *
 * @example
 * ```tsx
 * <Sidebar.Item render={<NextLink href="/shipments" />}>Shipments</Sidebar.Item>
 * <Sidebar.Item render={(props) => <NextLink {...props} href="/shipments" />}>
 *   Shipments
 * </Sidebar.Item>
 * ```
 */
export type RenderProp<P = ElementProps> =
  ReactElement | ((props: P) => ReactElement);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ElementProps = Record<string, any> & { ref?: Ref<any> };

/**
 * Renders `defaultTag` with `props`, or the app's own element in its place.
 */
export function renderElement(
  defaultTag: string,
  props: ElementProps,
  render?: RenderProp,
): ReactElement {
  if (typeof render === "function") {
    return render(props);
  }
  if (isValidElement(render)) {
    const { ref, ...rest } = props;
    const ownProps = render.props as ElementProps;
    // React 19 keeps an element's ref in its props, earlier versions beside them
    const ownRef =
      ownProps.ref ?? (render as unknown as { ref?: Ref<unknown> }).ref;
    return cloneElement(render, {
      ...mergeProps(rest, ownProps),
      ref: ref && ownRef ? mergeRefs(ref, ownRef) : (ref ?? ownRef),
    } as ElementProps);
  }
  return createElement(defaultTag, props);
}
