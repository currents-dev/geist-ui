import React, { MouseEvent, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { useButtonGroupContext } from '../button-group/button-group-context'
import useClasses from '../use-classes'
import useScale, { withScale } from '../use-scale'
import useTheme from '../use-theme'
import { ButtonTypes } from '../utils/prop-types'
import ButtonLoading from './button-loading'
import ButtonDrip from './button.drip'
import {
  getButtonColors,
  getButtonCursor,
  getButtonDripColor,
  getButtonHoverColors,
} from './styles'
import { filterPropsWithGroup, getButtonChildrenWithIcon } from './utils'

interface Props {
  type?: ButtonTypes
  ghost?: boolean
  loading?: boolean
  shadow?: boolean
  auto?: boolean
  effect?: boolean
  disabled?: boolean
  htmlType?: React.ButtonHTMLAttributes<any>['type']
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  className?: string
}

type NativeAttrs = Omit<React.ButtonHTMLAttributes<any>, keyof Props>
export type ButtonProps = Props & NativeAttrs

const ButtonComponent = React.forwardRef<
  HTMLButtonElement,
  React.PropsWithChildren<ButtonProps>
>(
  (
    {
      children,
      disabled = false,
      type = 'default' as ButtonTypes,
      loading = false,
      shadow = false,
      ghost = false,
      effect = true,
      onClick,
      auto = false,
      icon,
      htmlType = 'button' as React.ButtonHTMLAttributes<any>['type'],
      iconRight,
      className = '',
      ...props
    }: ButtonProps,
    ref: React.Ref<HTMLButtonElement | null>,
  ) => {
    const theme = useTheme()
    const { SCALES } = useScale()
    const buttonRef = useRef<HTMLButtonElement>(null)
    useImperativeHandle(ref, () => buttonRef.current!)

    const [dripShow, setDripShow] = useState<boolean>(false)
    const [dripX, setDripX] = useState<number>(0)
    const [dripY, setDripY] = useState<number>(0)
    const groupConfig = useButtonGroupContext()
    const btnProps = {
      children,
      disabled,
      type,
      loading,
      shadow,
      ghost,
      effect,
      onClick,
      auto,
      icon,
      htmlType,
      iconRight,
      className,
      ...props,
    } as React.PropsWithChildren<ButtonProps>
    const filteredProps = filterPropsWithGroup(btnProps, groupConfig)
    /* eslint-disable @typescript-eslint/no-unused-vars */
    const {
      className: _className,
      children: _children,
      disabled: _disabled,
      type: _type,
      loading: _loading,
      shadow: _shadow,
      ghost: _ghost,
      effect: _effect,
      onClick: _onClick,
      auto: _auto,
      icon: _icon,
      htmlType: _htmlType,
      iconRight: _iconRight,
      ...restProps
    } = filteredProps
    /* eslint-enable @typescript-eslint/no-unused-vars */

    const { bg, border, color } = useMemo(
      () => getButtonColors(theme.palette, filteredProps),
      [theme.palette, filteredProps],
    )
    const hover = useMemo(
      () => getButtonHoverColors(theme.palette, filteredProps),
      [theme.palette, filteredProps],
    )
    const { cursor, events } = useMemo(
      () =>
        getButtonCursor(filteredProps.disabled || false, filteredProps.loading || false),
      [filteredProps.disabled, filteredProps.loading],
    )

    const dripColor = useMemo(
      () => getButtonDripColor(theme.palette, filteredProps),
      [theme.palette, filteredProps],
    )

    /* istanbul ignore next */
    const dripCompletedHandle = () => {
      setDripShow(false)
      setDripX(0)
      setDripY(0)
    }

    const clickHandler = (event: MouseEvent<HTMLButtonElement>) => {
      if (filteredProps.disabled || filteredProps.loading) return
      const showDrip =
        !filteredProps.shadow && !filteredProps.ghost && filteredProps.effect
      /* istanbul ignore next */
      if (showDrip && buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect()
        setDripShow(true)
        setDripX(event.clientX - rect.left)
        setDripY(event.clientY - rect.top)
      }

      filteredProps.onClick && filteredProps.onClick(event)
    }

    const childrenWithIcon = useMemo(
      () =>
        getButtonChildrenWithIcon(filteredProps.auto || false, filteredProps.children, {
          icon: filteredProps.icon,
          iconRight: filteredProps.iconRight,
        }),
      [
        filteredProps.auto,
        filteredProps.children,
        filteredProps.icon,
        filteredProps.iconRight,
      ],
    )
    const [paddingLeft, paddingRight] = [
      filteredProps.auto ? SCALES.pl(1.15) : SCALES.pl(1.375),
      filteredProps.auto ? SCALES.pr(1.15) : SCALES.pr(1.375),
    ]

    return (
      <button
        ref={buttonRef}
        type={filteredProps.htmlType}
        className={useClasses('btn', filteredProps.className || '')}
        disabled={filteredProps.disabled}
        onClick={clickHandler}
        {...restProps}>
        {loading && <ButtonLoading color={color} />}
        {childrenWithIcon}
        {dripShow && (
          <ButtonDrip
            x={dripX}
            y={dripY}
            color={dripColor}
            onCompleted={dripCompletedHandle}
          />
        )}
        <style jsx>{`
          .btn {
            box-sizing: border-box;
            display: inline-block;
            line-height: ${SCALES.height(2.5)};
            border-radius: ${theme.layout.radius};
            font-size: ${SCALES.font(0.875)};
            user-select: none;
            outline: none;
            text-transform: capitalize;
            justify-content: center;
            text-align: center;
            white-space: nowrap;
            position: relative;
            overflow: hidden;
            color: ${color};
            background-color: ${bg};
            border: 1px solid ${border};
            cursor: ${cursor};
            pointer-events: ${events};

            --geist-ui-button-icon-padding: ${SCALES.pl(0.727)};
            --geist-ui-button-height: ${SCALES.height(2.5)};
            --geist-ui-button-color: ${color};
            --geist-ui-button-bg: ${bg};
            min-width: ${auto ? 'min-content' : SCALES.width(10.5)};
            width: ${auto ? 'auto' : 'initial'};
            height: ${SCALES.height(2.5)};
            padding: ${SCALES.pt(0)} ${paddingRight} ${SCALES.pb(0)} ${paddingLeft};
            margin: ${SCALES.mt(0)} ${SCALES.mr(0)} ${SCALES.mb(0)} ${SCALES.ml(0)};
            letter-spacing: var(--geist-interactive-letter-spacing);
            font-weight: var(--geist-interactive-font-weight);
            transition: transform 0.1s ease-in-out, box-shadow 0.1s ease-in-out;
          }

          .btn:hover {
            color: ${hover.color};
            --geist-ui-button-color: ${hover.color};
            background-color: ${hover.bg};
            border-color: ${hover.border};
            cursor: ${cursor};
            pointer-events: ${events};
            box-shadow: ${shadow ? theme.expressiveness.shadowMedium : 'none'};
            transform: translate3d(0px, ${shadow ? '-1px' : '0px'}, 0px);
          }

          .btn:active {
            transform: translate3d(0px, ${shadow ? '1px' : '0px'}, 0px);
          }

          .btn :global(.text) {
            position: relative;
            z-index: 1;
            display: inline-flex;
            justify-content: center;
            align-items: center;
            text-align: center;
            line-height: inherit;
            top: -1px;
            letter-spacing: var(--geist-interactive-letter-spacing);
            font-weight: var(--geist-interactive-font-weight);
          }

          .btn :global(.text p),
          .btn :global(.text pre),
          .btn :global(.text div) {
            margin: 0;
          }
        `}</style>
      </button>
    )
  },
)

ButtonComponent.displayName = 'GeistButton'
const Button = withScale(ButtonComponent)
export default Button
