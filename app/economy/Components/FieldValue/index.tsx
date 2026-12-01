'use client'
import { DiscussionField, DiscussionItem } from '@/types/economy'
import { splitTags, statusTone, valueOf } from '@/utils/economy'
import { cn } from '@/utils/functions'

const BULLET = /^\s*[-*•]\s+/
const SUB = /^\s*\+\s*/
const URL_REGEX = /(https?:\/\/[^\s]+)/g

type LineKind = 'bullet' | 'sub' | 'text'

type Line = { text: string; kind: LineKind }

const kindOf = (raw: string): LineKind => {
  if (BULLET.test(raw)) return 'bullet'
  if (SUB.test(raw)) return 'sub'

  return 'text'
}

/** Cells in this sheet are written as "- item" lines with "+ detail" sub-lines, so render them as a real list. */
const parseLines = (value: string): Line[] =>
  value
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((raw) => ({ text: raw.replace(BULLET, '').replace(SUB, '').trim(), kind: kindOf(raw) }))
    .filter((line) => line.text.length > 0)

type Entry = { text: string; subs: string[] }

type Group = { kind: 'list'; items: Entry[] } | { kind: 'text'; entry: Entry }

const groupLines = (lines: Line[]) =>
  lines.reduce<Group[]>((groups, line) => {
    const last = groups[groups.length - 1]

    // "+ ..." belongs to the line right above it (bullet item or plain text)
    if (line.kind === 'sub') {
      if (last?.kind === 'list') last.items[last.items.length - 1].subs.push(line.text)
      else if (last?.kind === 'text') last.entry.subs.push(line.text)
      else groups.push({ kind: 'text', entry: { text: '', subs: [line.text] } })

      return groups
    }

    if (line.kind === 'bullet') {
      if (last?.kind === 'list') last.items.push({ text: line.text, subs: [] })
      else groups.push({ kind: 'list', items: [{ text: line.text, subs: [] }] })

      return groups
    }

    groups.push({ kind: 'text', entry: { text: line.text, subs: [] } })

    return groups
  }, [])

/** Turn every "https://..." inside a line into a link that opens in a new tab. */
const Linkify = ({ text }: { text: string }) => (
  <>
    {text.split(URL_REGEX).map((part, index) =>
      /^https?:\/\//.test(part) ? (
        <a
          key={index}
          className='break-all text-blue-400 underline underline-offset-4 hover:text-blue-300'
          href={part}
          rel='noopener noreferrer'
          target='_blank'
        >
          Link
        </a>
      ) : (
        part
      )
    )}
  </>
)

const SubLines = ({ subs }: { subs: string[] }) => {
  if (!subs.length) return null

  return (
    <ul className='flex flex-col gap-1 mt-1 pl-2 text-[0.9em] text-gray-400'>
      {subs.map((text, index) => (
        <li key={index} className='flex gap-2'>
          <span className='shrink-0 text-blue-400'>+</span>
          <span className='min-w-0'>
            <Linkify text={text} />
          </span>
        </li>
      ))}
    </ul>
  )
}

type Props = {
  item: DiscussionItem
  field: DiscussionField
  activeTag?: string
  onTagClick?: (tag: string) => void
}

/** One cell, rendered the way its column's role deserves. Shared by the table and the mobile list. */
const FieldValue = ({ item, field, activeTag = '', onTagClick }: Props) => {
  const value = valueOf(item, field)

  if (!value) return <span className='text-gray-600'>—</span>

  if (field.role === 'status') {
    return <span className={cn('inline-block px-2.5 py-1 border rounded-full text-[11px] uppercase', statusTone(value))}>{value}</span>
  }

  if (field.role === 'tags') {
    return (
      <span className='flex flex-wrap gap-1.5'>
        {splitTags(value).map((tag) => (
          <button
            key={tag}
            className={cn(
              'px-2 py-0.5 border rounded-full text-[11px] transition-colors',
              activeTag === tag ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
            )}
            type='button'
            onClick={() => onTagClick?.(activeTag === tag ? '' : tag)}
          >
            #{tag}
          </button>
        ))}
      </span>
    )
  }

  if (field.role === 'link' && /^https?:\/\//.test(value)) {
    return (
      <a className='break-all text-blue-400 underline underline-offset-4 hover:text-blue-300' href={value} rel='noopener noreferrer' target='_blank'>
        {value.replace(/^https?:\/\//, '')}
      </a>
    )
  }

  const groups = groupLines(parseLines(value))

  return (
    <div className='flex flex-col gap-2 leading-relaxed'>
      {groups.map((group, index) =>
        group.kind === 'list' ? (
          <ul key={index} className='flex flex-col gap-1.5 list-disc pl-5'>
            {group.items.map((entry, itemIndex) => (
              <li key={itemIndex} className='marker:text-blue-400'>
                <Linkify text={entry.text} />
                <SubLines subs={entry.subs} />
              </li>
            ))}
          </ul>
        ) : (
          <div key={index}>
            {group.entry.text && (
              <p>
                <Linkify text={group.entry.text} />
              </p>
            )}
            <SubLines subs={group.entry.subs} />
          </div>
        )
      )}
    </div>
  )
}

export default FieldValue
