import { VIEW_MODES } from '../../helpers'
import { VIEW_MODE } from '../../type'

import { cn } from '@/utils/functions'

const ViewModeToggle = ({ mode, onChange }: { mode: VIEW_MODE; onChange: (mode: VIEW_MODE) => void }) => {
  return (
    <div className='flex flex-wrap gap-1 bg-gray-800 border border-gray-700 rounded-lg p-1'>
      {VIEW_MODES.map((item) => (
        <button
          key={item.key}
          className={cn(
            'px-3 py-1.5 rounded-md text-xs transition-colors',
            mode === item.key ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
          )}
          type='button'
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

export default ViewModeToggle
