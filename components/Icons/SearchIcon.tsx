import { IconProps } from './type'

const SearchIcon = ({ className = 'size-4', ...props }: IconProps) => {
  return (
    <svg className={className} fill='none' stroke='currentColor' strokeWidth={2} viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' {...props}>
      <path d='M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

export default SearchIcon
