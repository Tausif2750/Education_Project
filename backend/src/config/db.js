import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.DB_URI || process.env.MONGODB_URI
  if (!uri) {
    throw new Error('DB_URI is required (MONGODB_URI is also supported)')
  }

  await mongoose.connect(uri)
  try {
    const payments = mongoose.connection.collection('payments')
    const indexes = await payments.indexes()
    const oldOrderIndex = indexes.find((index) => {
      const fields = Object.keys(index.key || {})
      return fields.length === 1 && fields[0].toLowerCase().endsWith('orderid')
    })
    if (oldOrderIndex) await payments.dropIndex(oldOrderIndex.name)
  } catch (error) {
    if (error.code !== 26 && error.codeName !== 'NamespaceNotFound') throw error
  }
  console.log(`MongoDB connected to ${mongoose.connection.name}`)
}
