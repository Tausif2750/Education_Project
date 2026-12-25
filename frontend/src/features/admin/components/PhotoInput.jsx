import { useState } from 'react'

export default function PhotoInput({ label, value, onChange, portrait = false }) {
  const [message, setMessage] = useState('')
  async function choose(event) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    input.setCustomValidity('Please wait for the image preview.')
    setMessage('Preparing preview…')
    try {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)
        throw new Error('Choose a JPG, PNG or WebP up to 8 MB.')
      const bitmap = await createImageBitmap(file)
      const scale = Math.min(1, (portrait ? 320 : 960) / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const image = canvas.toDataURL('image/jpeg', 0.8)
      if (image.length > (portrait ? 160000 : 700000)) throw new Error('Choose a smaller picture.')
      if (input.isConnected) onChange(image)
      setMessage('')
    } catch (e) { setMessage(e.message || 'Unable to read this image.') }
    finally { input.setCustomValidity('') }
  }
  return <div className="space-y-2">
    <label className="block text-sm font-semibold">{label}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose}
        className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:bg-blue-50 file:px-3 file:py-2 file:text-blue-800"/>
    </label>
    {message && <p role="status" className="text-sm">{message}</p>}
    {value && <div className="flex items-center gap-3">
      <img src={value} alt={label + ' preview'} className={portrait ? 'size-16 rounded-full object-cover' : 'h-20 w-36 rounded-lg object-cover'} />
      <button type="button" className="text-sm font-semibold text-red-700" onClick={() => onChange('')}>Remove photo</button>
    </div>}
  </div>
}
