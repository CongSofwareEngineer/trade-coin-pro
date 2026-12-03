import { IconProps } from './type'

const CopyIcon = ({ className = 'size-4', ...props }: IconProps) => {
  return (
    <svg className={className} fill='none' stroke='currentColor' strokeWidth={2} viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' {...props}>
      <path
        d='M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  )
}

export default CopyIcon
