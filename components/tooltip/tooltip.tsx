import React, { useEffect, useMemo, useRef, useState } from 'react'
import TooltipContent, { TooltipIconOffset } from './tooltip-content'
import useClickAway from '../use-click-away'
import { TriggerTypes, Placement, SnippetTypes } from '../utils/prop-types'
import { withScale } from '../use-scale'
import useTheme from '../use-theme'
import { getRect } from './helper'
import useClasses from '../use-classes'

import { Tooltip as RadixTooltip } from 'radix-ui'

export type TooltipOnVisibleChange = (visible: boolean) => void
export type TooltipTypes = SnippetTypes
export type TooltipTriggers = TriggerTypes
export type TooltipPlacement = Placement
interface Props {
  text: string | React.ReactNode
  type?: TooltipTypes
  placement?: TooltipPlacement
  visible?: boolean
  initialVisible?: boolean
  hideArrow?: boolean
  trigger?: TooltipTriggers
  enterDelay?: number
  leaveDelay?: number
  offset?: number
  className?: string
  portalClassName?: string
  onVisibleChange?: TooltipOnVisibleChange
}

type NativeAttrs = Omit<React.HTMLAttributes<any>, keyof Props>
export type TooltipProps = Props & NativeAttrs

const TooltipComponent: React.FC<React.PropsWithChildren<TooltipProps>> = ({
  children,
  initialVisible = false,
  text,
  offset = 12,
  placement = 'top',
  portalClassName = '',
  enterDelay = 100,
  leaveDelay = 150,
  trigger = 'hover',
  type = 'default',
  className = '',
  onVisibleChange = (() => {}) as TooltipOnVisibleChange,
  hideArrow = false,
  visible: customVisible = false,
  ...props
}: React.PropsWithChildren<TooltipProps>) => {
  const timer = useRef<number | undefined>(undefined)
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState<boolean>(initialVisible)
  const iconOffset = useMemo<TooltipIconOffset>(() => {
    if (!ref?.current) return { x: '0.75em', y: '0.75em' }
    const rect = getRect(ref)
    return {
      x: `${rect.width ? rect.width / 2 : 0}px`,
      y: `${rect.height ? rect.height / 2 : 0}px`,
    }
  }, [ref?.current])
  const contentProps = {
    type,
    visible,
    offset,
    placement,
    hideArrow,
    iconOffset,
    parent: ref,
    className: portalClassName,
  }

  const changeVisible = (nextState: boolean) => {
    const clear = () => {
      clearTimeout(timer.current)
      timer.current = undefined
    }
    const handler = (nextState: boolean) => {
      setVisible(nextState)
      onVisibleChange(nextState)
      clear()
    }
    clear()
    if (nextState) {
      timer.current = window.setTimeout(() => handler(true), enterDelay)
      return
    }
    const leaveDelayWithoutClick = trigger === 'click' ? 0 : leaveDelay
    timer.current = window.setTimeout(() => handler(false), leaveDelayWithoutClick)
  }

  const mouseEventHandler = (next: boolean) => trigger === 'hover' && changeVisible(next)
  const clickEventHandler = () => trigger === 'click' && changeVisible(!visible)

  useClickAway(ref, () => trigger === 'click' && changeVisible(false))
  useEffect(() => {
    if (customVisible === undefined) return
    changeVisible(customVisible)
  }, [customVisible])

  return (
    <div
      ref={ref}
      className={useClasses('tooltip', className)}
      onClick={clickEventHandler}
      onMouseEnter={() => mouseEventHandler(true)}
      onMouseLeave={() => mouseEventHandler(false)}
      {...props}>
      {children}
      <TooltipContent {...contentProps}>{text}</TooltipContent>
      <style jsx>{`
        .tooltip {
          width: max-content;
          display: inline-block;
        }
      `}</style>
    </div>
  )
}

TooltipComponent.displayName = 'GeistTooltip'

const Tooltip = ({ text }: { text: string }) => {
  const theme = useTheme()
  return (
    <RadixTooltip.Provider>
      <RadixTooltip.Root delayDuration={100}>
        <RadixTooltip.Trigger asChild className="IconButton">
          <button className="">+</button>
        </RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content className="Content" sideOffset={5}>
            {text}
            <RadixTooltip.Arrow className="Arrow" />
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
      <style jsx>{`
        @keyframes slideUpAndFade {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideRightAndFade {
          from {
            opacity: 0;
            transform: translateX(-4px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideDownAndFade {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideLeftAndFade {
          from {
            opacity: 0;
            transform: translateX(4px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        :global(div[data-radix-popper-content-wrapper]) {
          :global(.Content) {
            border-radius: 4px;
            padding: 10px 15px;
            font-size: 15px;
            line-height: 1;
            color: ${theme.palette.foreground};
            background-color: ${theme.palette.background};
            border: 1px solid ${theme.palette.border};
            box-shadow: hsl(206 22% 7% / 35%) 0px 10px 38px -10px,
              hsl(206 22% 7% / 20%) 0px 10px 20px -15px;
            user-select: none;
            animation-duration: 200ms;
            animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
            will-change: transform, opacity;
            animation-name: slideDownAndFade;
          }

          :global(& .Arrow) {
            fill: ${theme.palette.background};
            stroke: ${theme.palette.border};
            stroke-width: 2px;
          }

          :global(&[data-side='top']) {
            animation-name: slideDownAndFade;
          }
          :global(&[data-side='right']) {
            animation-name: slideLeftAndFade;
          }
          :global(&[data-side='bottom']) {
            animation-name: slideUpAndFade;
          }
          :global(&[data-side='left']) {
            animation-name: slideRightAndFade;
          }
        }

        .IconButton {
          all: unset;
          font-family: inherit;
          border-radius: 100%;
          height: 35px;
          width: 35px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--violet-11);
          background-color: white;
          box-shadow: 0 2px 10px var(--black-a7);
          user-select: none;
          &:hover {
            background-color: var(--violet-3);
          }
          &:focus {
            box-shadow: 0 0 0 2px black;
          }
        }
      `}</style>
    </RadixTooltip.Provider>
  )
}

Tooltip.displayName = 'RadixTooltip'
export default Tooltip
