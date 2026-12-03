import { IconProps } from './type'

const BoltIcon = ({ className = 'size-5', ...props }: IconProps) => {
  return (
    <svg className={className} fill='none' stroke='currentColor' strokeWidth={2} viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' {...props}>
      <path d='M13 10V3L4 14h7v7l9-11h-7z' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

export default BoltIcon
