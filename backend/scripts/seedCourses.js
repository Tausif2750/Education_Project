import 'dotenv/config'
import { connectDatabase } from '../src/config/db.js'
import Course from '../src/models/Course.js'
import { courses } from '../../src/data/courses.js'

try {
  await connectDatabase()
  const existingCount = await Course.countDocuments()
  if (existingCount > 0) {
    console.log(`Course seed skipped; MongoDB already has ${existingCount} courses.`)
  } else {
    const documents = courses.map((course) => {
      const document = { ...course, priceInPaise: Math.round(course.price * 100), published: true }
      delete document.id
      delete document.price
      delete document.priceLabel
      return document
    })
    await Course.insertMany(documents)
    console.log(`Seeded ${documents.length} courses.`)
  }
} catch (error) {
  console.error('Course seed failed:', error.message)
  process.exitCode = 1
} finally {
  const mongoose = await import('mongoose')
  await mongoose.default.disconnect()
}
