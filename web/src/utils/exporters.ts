import { Canvg } from 'canvg'

function downloadBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  URL.revokeObjectURL(url)
}

export function exportJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  downloadBlob(filename, blob)
}

export function exportSvg(filename: string, svgElement: SVGSVGElement) {
  const source = new XMLSerializer().serializeToString(svgElement)
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
  downloadBlob(filename, blob)
}

export async function exportPng(filename: string, svgElement: SVGSVGElement) {
  const source = new XMLSerializer().serializeToString(svgElement)
  const { width, height } = svgElement.viewBox.baseVal
  const canvas = document.createElement('canvas')
  canvas.width = width || 1024
  canvas.height = height || 1024
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create canvas context.')
  const renderer = Canvg.fromString(context, source)
  await renderer.render()
  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(filename, blob)
      resolve()
    }, 'image/png')
  })
}
