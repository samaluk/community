import * as React from "react"
import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb as SliderThumbPrimitive,
  SliderTrack,
} from "@ui-sdk/react/slider"
import { cn } from "@/lib/utils"

function Slider({
  className,
  children,
  min = 0,
  max = 100,
  ...props
}: Omit<React.ComponentProps<typeof SliderRoot<number[]>>, "children"> & {
  children: React.ReactNode
}) {
  return (
    <SliderRoot
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderTrack className="relative grow overflow-hidden rounded-full bg-muted select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1">
          <SliderIndicator className="bg-primary select-none data-horizontal:h-full data-vertical:w-full" />
        </SliderTrack>
        {children}
      </SliderControl>
    </SliderRoot>
  )
}

function SliderThumb({
  className,
  ...props
}: React.ComponentProps<typeof SliderThumbPrimitive>) {
  return (
    <SliderThumbPrimitive
      className={cn(
        "relative block size-3 shrink-0 rounded-full border border-ring bg-white ring-ring/50 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Slider, SliderThumb }
