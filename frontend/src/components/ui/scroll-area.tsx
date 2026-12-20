
import * as React from "react"
import { cn } from "cn"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"

/** Track styles shared with get-started upload (primary green gutter). */
export const SCROLL_AREA_PRIMARY_SCROLLBAR =
  "right-0.5 border-l-primary/20 bg-primary/5"

/** Thumb styles shared with get-started upload. */
export const SCROLL_AREA_PRIMARY_THUMB =
  "bg-primary/35 hover:bg-primary/55 dark:bg-primary/40 dark:hover:bg-primary/60"

type ScrollAreaProps = React.ComponentProps<typeof ScrollAreaPrimitive.Root> & {
  scrollbarClassName?: string
  thumbClassName?: string
  /**
   * When true (default), pads scrollable content on the right so the thumb
   * does not cover row actions or badges.
   */
  contentGutter?: boolean
}

type ScrollBarProps = React.ComponentProps<
  typeof ScrollAreaPrimitive.Scrollbar
> & {
  thumbClassName?: string
}

function ScrollArea({
  className,
  children,
  scrollbarClassName,
  thumbClassName,
  contentGutter = true,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className={cn(
          "size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 [&>div]:!block [&>div]:min-h-0",
          contentGutter && "[&>div]:pr-3.5"
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>

      <ScrollBar
        className={cn(SCROLL_AREA_PRIMARY_SCROLLBAR, scrollbarClassName)}
        thumbClassName={cn(SCROLL_AREA_PRIMARY_THUMB, thumbClassName)}
      />

      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  thumbClassName,
  orientation = "vertical",
  ...props
}: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      forceMount
      className={cn(
        "flex touch-none select-none transition-colors",
        orientation === "vertical" &&
          "absolute top-0 z-10 h-full w-2.5 border-l border-l-transparent p-[1px]",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent p-[1px]",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative flex-1 rounded-full bg-muted-foreground/50 hover:bg-muted-foreground/70",
          thumbClassName
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }