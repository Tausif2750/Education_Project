import AppData from '../models/AppData.js'

const allowedKey = /^[a-zA-Z0-9:_-]{1,120}$/

export async function getData(req, res) {
  if (!allowedKey.test(req.params.key)) return res.status(400).json({ message: 'Invalid data key' })
  const document = await AppData.findOne({ ownerId: req.userRecord._id, key: req.params.key }).lean()
  return res.json({ key: req.params.key, value: document?.value ?? null })
}

export async function saveData(req, res) {
  if (!allowedKey.test(req.params.key)) return res.status(400).json({ message: 'Invalid data key' })
  if (!Object.hasOwn(req.body, 'value')) return res.status(400).json({ message: 'A value is required' })
  try {
    const document = await AppData.findOneAndUpdate(
      { ownerId: req.userRecord._id, key: req.params.key },
      { $set: { value: req.body.value } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )
    return res.json({ key: document.key, value: document.value, updatedAt: document.updatedAt })
  } catch (error) {
    console.error(error)
    return res.status(400).json({ message: 'Unable to save this data' })
  }
}
