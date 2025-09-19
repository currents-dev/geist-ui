'use client'

import * as React from 'react'
// import { Check, ChevronDown, GripVertical, X } from 'lucide-react'
import cn from 'clsx'
// import { Badge } from '@/components/ui/badge'
// import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import Button from '../button'
import Badge from '../badge'
import { CheckCircle, ChevronDown, MoreVertical, X } from '@geist-ui/icons'
import Checkbox from 'components/checkbox'

export interface Option {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
}

export interface MultiSelectDragDropProps {
  options: Option[]
  value?: string[]
  onValueChange?: (value: string[]) => void
  onOptionsReorder?: (options: Option[]) => void // Added callback for option reordering
  placeholder?: string
  maxCount?: number
  modalPopover?: boolean
  asChild?: boolean
  className?: string
}

export function MultiSelectDragDrop({
  options,
  value = [],
  onValueChange,
  onOptionsReorder, // Added onOptionsReorder prop
  placeholder = 'Select items...',
  maxCount = 3,
  modalPopover = false,
  asChild = false,
  className,
}: MultiSelectDragDropProps) {
  const [open, setOpen] = React.useState(false)
  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null)
  const [optionDraggedIndex, setOptionDraggedIndex] = React.useState<number | null>(null)
  const [optionDragOverIndex, setOptionDragOverIndex] = React.useState<number | null>(
    null,
  )

  const handleUnselect = React.useCallback(
    (item: string) => {
      onValueChange?.(value.filter(i => i !== item))
    },
    [onValueChange, value],
  )

  const handleSelect = React.useCallback(
    (item: string) => {
      onValueChange?.(
        value.includes(item) ? value.filter(i => i !== item) : [...value, item],
      )
    },
    [onValueChange, value],
  )

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverIndex(index)
  }

  const handleDragLeave = () => {
    setDragOverIndex(null)
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null)
      setDragOverIndex(null)
      return
    }

    const newValue = [...value]
    const draggedItem = newValue[draggedIndex]

    // Remove the dragged item
    newValue.splice(draggedIndex, 1)

    // Insert at the new position
    const insertIndex = draggedIndex < dropIndex ? dropIndex - 1 : dropIndex
    newValue.splice(insertIndex, 0, draggedItem)

    onValueChange?.(newValue)

    if (onOptionsReorder) {
      const newOptions = [...options]
      const selectedOptions = newValue
        .map(val => options.find(opt => opt.value === val)!)
        .filter(Boolean)
      const unselectedOptions = options.filter(opt => !newValue.includes(opt.value))

      // Reorder options to match selected items order, followed by unselected items
      const syncedOptions = [...selectedOptions, ...unselectedOptions]
      onOptionsReorder(syncedOptions)
    }

    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleOptionDragStart = (e: React.DragEvent, index: number) => {
    setOptionDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleOptionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setOptionDragOverIndex(index)
  }

  const handleOptionDragLeave = () => {
    setOptionDragOverIndex(null)
  }

  const handleOptionDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()

    if (optionDraggedIndex === null || optionDraggedIndex === dropIndex) {
      setOptionDraggedIndex(null)
      setOptionDragOverIndex(null)
      return
    }

    const newOptions = [...options]
    const draggedOption = newOptions[optionDraggedIndex]

    // Remove the dragged option
    newOptions.splice(optionDraggedIndex, 1)

    // Insert at the new position
    const insertIndex = optionDraggedIndex < dropIndex ? dropIndex - 1 : dropIndex
    newOptions.splice(insertIndex, 0, draggedOption)

    onOptionsReorder?.(newOptions)

    if (onValueChange && value.length > 0) {
      const newSelectedOrder = newOptions
        .filter(opt => value.includes(opt.value))
        .map(opt => opt.value)
      onValueChange(newSelectedOrder)
    }

    setOptionDraggedIndex(null)
    setOptionDragOverIndex(null)
  }

  const handleOptionDragEnd = () => {
    setOptionDraggedIndex(null)
    setOptionDragOverIndex(null)
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={modalPopover}>
      <PopoverTrigger asChild>
        <Button
          type="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('w-full justify-between text-left font-normal', className)}
          onClick={() => setOpen(!open)}>
          <div
            className="flex flex-wrap gap-1"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
            {value && value.length > 0 ? (
              <>
                {value.slice(0, maxCount).map((item, index) => {
                  const option = options.find(option => option.value === item)
                  const IconComponent = option?.icon
                  return (
                    <Badge
                      type="secondary"
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        paddingRight: '4px',
                      }}
                      className={cn(
                        'flex items-center gap-1 pr-0.5 hover:bg-secondary/80 cursor-move',
                        draggedIndex === index && 'opacity-50',
                        dragOverIndex === index && 'bg-accent',
                      )}
                      draggable
                      onDragStart={e => handleDragStart(e, index)}
                      onDragOver={e => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={e => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}>
                      <MoreVertical size={10} className="h-3 w-3 text-muted-foreground" />
                      {IconComponent && <IconComponent className="h-3 w-3" />}
                      {option?.label}
                      <button
                        className="ml-1 rounded-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            handleUnselect(item)
                          }
                        }}
                        onMouseDown={e => {
                          e.preventDefault()
                          e.stopPropagation()
                        }}
                        onClick={e => {
                          e.preventDefault()
                          e.stopPropagation()
                          handleUnselect(item)
                        }}>
                        <X
                          size={10}
                          className="h-3 w-3 text-muted-foreground hover:text-foreground"
                        />
                      </button>
                    </Badge>
                  )
                })}
                {value.length > maxCount && (
                  <Badge
                    variant="secondary"
                    className="border-foreground/1 text-muted-foreground hover:bg-transparent">
                    {`+ ${value.length - maxCount} more`}
                  </Badge>
                )}
              </>
            ) : (
              placeholder
            )}
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option, index) => {
                const isSelected = value.includes(option.value)
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
                    className={cn(
                      'flex items-center cursor-pointer',
                      optionDraggedIndex === index && 'opacity-50',
                      optionDragOverIndex === index && 'bg-accent',
                    )}
                    draggable
                    onDragStart={e => handleOptionDragStart(e, index)}
                    onDragOver={e => handleOptionDragOver(e, index)}
                    onDragLeave={handleOptionDragLeave}
                    onDrop={e => handleOptionDrop(e, index)}
                    onDragEnd={handleOptionDragEnd}>
                    <div
                      className="flex items-center gap-2"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        justifyContent: 'space-between',
                        padding: '4px',
                      }}>
                      <div>
                        <MoreVertical
                          size={10}
                          className="mr-2 h-4 w-4 text-muted-foreground cursor-move"
                        />

                        {option.icon && (
                          <option.icon className="mr-2 h-4 w-4 text-muted-foreground" />
                        )}
                        <span>{option.label}</span>
                      </div>
                      <Checkbox checked={isSelected} />
                    </div>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
