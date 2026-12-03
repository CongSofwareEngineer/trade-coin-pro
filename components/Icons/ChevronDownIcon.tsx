import { IconProps } from './type'

const ChevronDownIcon = ({ className = 'size-4', ...props }: IconProps) => {
  return (
    <svg
      aria-hidden
      className={className}
      fill='none'
      stroke='currentColor'
      strokeWidth={2.2}
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      {...props}
    >
      <path d='M6 9l6 6 6-6' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

export default ChevronDownIcon
