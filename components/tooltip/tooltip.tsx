import { Tooltip as TooltipRadix } from 'radix-ui'
import React from 'react'
import { Placement, SnippetTypes, TriggerTypes } from '../utils/prop-types'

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

const Tooltip = ({ children, text }: { children: React.ReactNode; text: string }) => {
  return (
    <TooltipRadix.Provider>
      <TooltipRadix.Root>
        <TooltipRadix.Trigger asChild>
          <span>{children}</span>
        </TooltipRadix.Trigger>
        <TooltipRadix.Portal>
          <TooltipRadix.Content className="Content" sideOffset={5}>
            {text}
            <TooltipRadix.Arrow className="Arrow" />
          </TooltipRadix.Content>
        </TooltipRadix.Portal>
      </TooltipRadix.Root>
      <style jsx global>{`
        .Content {
          border-radius: 4px;
          padding: 10px 15px;
          font-size: 15px;
          line-height: 1;
          color: #000;
          background-color: white;
          box-shadow: hsl(206 22% 7% / 35%) 0px 10px 38px -10px,
            hsl(206 22% 7% / 20%) 0px 10px 20px -15px;
          user-select: none;
          animation-duration: 400ms;
          animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
          will-change: transform, opacity;
        }

        .Content[data-state='delayed-open'][data-side='top'] {
          animation-name: slideDownAndFade;
        }
        .Content[data-state='delayed-open'][data-side='right'] {
          animation-name: slideLeftAndFade;
        }
        .Content[data-state='delayed-open'][data-side='bottom'] {
          animation-name: slideUpAndFade;
        }
        .Content[data-state='delayed-open'][data-side='left'] {
          animation-name: slideRightAndFade;
        }

        .Arrow {
          fill: white;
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
        }
        .IconButton:hover {
          background-color: var(--violet-3);
        }
        .IconButton:focus {
          box-shadow: 0 0 0 2px black;
        }

        @keyframes slideUpAndFade {
          from {
            opacity: 0;
            transform: translateY(2px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideRightAndFade {
          from {
            opacity: 0;
            transform: translateX(-2px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideDownAndFade {
          from {
            opacity: 0;
            transform: translateY(-2px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideLeftAndFade {
          from {
            opacity: 0;
            transform: translateX(2px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </TooltipRadix.Provider>
  )
}

export default Tooltip
