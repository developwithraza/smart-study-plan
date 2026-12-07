const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')

let mongod

async function connect() {
  process.env.JWT_SECRET = 'test-secret'
  mongod = await MongoMemoryServer.create()
  await mongoose.connect(mongod.getUri())
  // make sure unique indexes exist before duplicate tests
  await Promise.all(Object.values(mongoose.models).map(m => m.init()))
}

async function clear() {
  const cols = await mongoose.connection.db.collections()
  await Promise.all(cols.map(c => c.deleteMany({})))
}

async function close() {
  await mongoose.disconnect()
  if (mongod) await mongod.stop()
}

module.exports = { connect, clear, close }
