import { useEffect, useRef } from 'react'
import { BigNumber } from 'bignumber.js'
import { CategoryScale, Chart, Filler, LinearScale, LineController, LineElement, Plugin, PointElement, ScriptableContext, Tooltip } from 'chart.js'

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip)

export type ChartBand = {
  from: number
  to: number
  color: string
}

type Props = {
  data: number[]
  labels?: string[]
  bands?: ChartBand[]
  color?: string
  height?: number
  min?: number
  max?: number
  gridValues?: number[]
  highlightIndex?: number
  highlightLabel?: string
  formatValue?: (value: number) => string
}

type OverlayOptions = Pick<Props, 'bands' | 'gridValues' | 'highlightIndex' | 'highlightLabel'>

// '#rrggbb' | '#rgb' → rgba(...) để làm gradient
const withAlpha = (color: string, alpha: number) => {
  const hex = color.replace('#', '')
  const full = hex.length === 3 ? hex.replace(/./g, (char) => char + char) : hex
  const value = parseInt(full.slice(0, 6), 16)

  if (Number.isNaN(value)) return color

  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

// Vẽ vùng màu (bands), vạch ngang (gridValues), vạch đánh dấu (highlight) và vạch hover
const overlayPlugin: Plugin<'line'> = {
  id: 'lineChartOverlay',
  beforeDatasetsDraw: (chart) => {
    const { bands = [], gridValues = [] } = ((chart.options.plugins as any)?.lineChartOverlay || {}) as OverlayOptions
    const { ctx, chartArea, scales } = chart
    const y = scales.y

    ctx.save()

    bands.forEach((band) => {
      const yTop = y.getPixelForValue(Math.min(band.to, y.max))
      const yBottom = y.getPixelForValue(Math.max(band.from, y.min))

      if (yBottom <= yTop) return

      ctx.globalAlpha = 0.12
      ctx.fillStyle = band.color
      ctx.fillRect(chartArea.left, yTop, chartArea.right - chartArea.left, yBottom - yTop)
    })

    ctx.globalAlpha = 0.6
    ctx.strokeStyle = '#4b5563'
    ctx.lineWidth = 1
    ctx.setLineDash([6, 6])

    gridValues.forEach((value) => {
      if (value < y.min || value > y.max) return

      const yPixel = y.getPixelForValue(value)

      ctx.beginPath()
      ctx.moveTo(chartArea.left, yPixel)
      ctx.lineTo(chartArea.right, yPixel)
      ctx.stroke()
    })

    ctx.restore()
  },
  afterDatasetsDraw: (chart) => {
    const { highlightIndex, highlightLabel } = ((chart.options.plugins as any)?.lineChartOverlay || {}) as OverlayOptions
    const { ctx, chartArea, scales } = chart
    const x = scales.x
    const values = chart.data.datasets[0]?.data || []

    ctx.save()

    if (highlightIndex !== undefined && !!values[highlightIndex]) {
      const xPixel = x.getPixelForValue(highlightIndex)

      ctx.strokeStyle = '#facc15'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(xPixel, chartArea.top)
      ctx.lineTo(xPixel, chartArea.bottom)
      ctx.stroke()

      if (highlightLabel) {
        ctx.setLineDash([])
        ctx.font = '10px Arial'

        const width = ctx.measureText(highlightLabel).width + 8
        const left = Math.min(Math.max(xPixel - width / 2, chartArea.left), chartArea.right - width)

        ctx.fillStyle = 'rgba(17, 24, 39, 0.8)'
        ctx.fillRect(left, chartArea.top, width, 14)
        ctx.fillStyle = '#facc15'
        ctx.textBaseline = 'middle'
        ctx.fillText(highlightLabel, left + 4, chartArea.top + 7)
      }
    }

    const active = chart.tooltip?.getActiveElements() || []

    if (active.length > 0) {
      const xPixel = active[0].element.x

      ctx.setLineDash([])
      ctx.globalAlpha = 0.6
      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(xPixel, chartArea.top)
      ctx.lineTo(xPixel, chartArea.bottom)
      ctx.stroke()
    }

    ctx.restore()
  },
}

const LineChart = ({
  data,
  labels = [],
  bands = [],
  color = '#60a5fa',
  height = 160,
  min,
  max,
  gridValues = [],
  highlightIndex,
  highlightLabel,
  formatValue = (value: number) => BigNumber(value).decimalPlaces(2).toFormat(),
}: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart<'line'> | null>(null)
  const formatValueRef = useRef(formatValue)
  const labelsRef = useRef(labels)

  formatValueRef.current = formatValue
  labelsRef.current = labels

  const hasData = data.length > 0
  const overlayKey = JSON.stringify({ bands, gridValues, highlightIndex, highlightLabel })

  useEffect(() => {
    if (!canvasRef.current || !hasData) return

    const chart = new Chart(canvasRef.current, {
      type: 'line',
      data: { labels: [], datasets: [{ data: [] }] },
      plugins: [overlayPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: { padding: 0 },
        interaction: { mode: 'index', intersect: false },
        events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],
        scales: {
          x: { display: false },
          y: { display: false },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            backgroundColor: '#111827',
            borderColor: '#4b5563',
            borderWidth: 1,
            padding: 6,
            caretSize: 0,
            titleFont: { size: 11, weight: 'bold' },
            bodyFont: { size: 11 },
            bodyColor: '#9ca3af',
            callbacks: {
              // Giữ thứ tự cũ: giá trị (đậm) ở trên, nhãn thời gian ở dưới
              title: (items) => (items[0] ? formatValueRef.current(Number(items[0].raw)) : ''),
              label: (item) => labelsRef.current[item.dataIndex] || '',
            },
          },
        },
      },
    })

    chartRef.current = chart

    return () => {
      chart.destroy()
      chartRef.current = null
    }
  }, [hasData])

  useEffect(() => {
    const chart = chartRef.current

    if (!chart) return

    const overlay = JSON.parse(overlayKey) as OverlayOptions

    chart.data.labels = data.map((_, index) => labels[index] || String(index))
    chart.data.datasets = [
      {
        data,
        borderColor: color,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 3,
        pointHoverBackgroundColor: color,
        tension: 0,
        fill: 'start',
        backgroundColor: (context: ScriptableContext<'line'>) => {
          const { chartArea, ctx } = context.chart

          if (!chartArea) return withAlpha(color, 0.2)

          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)

          gradient.addColorStop(0, withAlpha(color, 0.35))
          gradient.addColorStop(1, withAlpha(color, 0))

          return gradient
        },
      },
    ]

    const scaleY = chart.options.scales?.y as any

    scaleY.min = min !== undefined ? min : Math.min(...data)
    scaleY.max = max !== undefined ? max : Math.max(...data)

    if (scaleY.min === scaleY.max) {
      scaleY.min -= 1
      scaleY.max += 1
    }

    ;(chart.options.plugins as any).lineChartOverlay = overlay
    chart.update('none')
  }, [data, labels, color, min, max, overlayKey])

  if (data.length === 0) return <div className='text-xs text-gray-400'>No chart data</div>

  return (
    <div className='w-full'>
      <div className='relative w-full touch-pan-y' style={{ height }}>
        <canvas ref={canvasRef} />
      </div>

      <div className='mt-1 flex justify-between text-[10px] text-gray-500'>
        <span>{labels[0] || ''}</span>
        <span>{labels[labels.length - 1] || ''}</span>
      </div>
    </div>
  )
}

export default LineChart
